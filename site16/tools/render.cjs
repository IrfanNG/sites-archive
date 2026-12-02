// node site16/tools/render.cjs shot|check|record [URL asas]
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18766/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), FPS = 60, DUR = 10, N = FPS * DUR;
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--disable-partial-raster', '--disable-lcd-text', '--font-render-hinting=none', '--num-raster-threads=1', '--disable-checker-imaging', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars']});
  const errs = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (['error', 'warning'].includes(e.type())) errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'}); await p.evaluate(() => window.ready); return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const st = p => p.evaluate(() => window.state());
  const idle = async p => { for (let i = 0; i < 400; i++) { const s = await st(p); if (!s.moving) { await p.waitForTimeout(120); return s; } await p.waitForTimeout(50); } throw Error('tak rehat'); };
  const restT = [[0, 0], [.6, 0], [1.2, 0], [2.65, 1], [3.2, 1], [3.85, 1], [5.3, 2], [7, 2], [9.983, 2]];
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s16/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,1.5,1.7,1.9,2.1,2.3').split(',').map(Number), [w, h] = (process.env.SIZE || '1440x915').split('x').map(Number);
      const p = await page(w, h, '?capture'); let i = 0; for (const t of T) { const t0 = Date.now(), s = await seek(p, t); await p.screenshot({path: `${dir}/${w}-${String(i++).padStart(2, '0')}.png`}); console.log(t, JSON.stringify(s), Date.now() - t0 + 'ms'); }
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), dir = path.join(root, 'rec'), out = path.join(dir, 'site16-60.mp4');
      const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit'), H = [], S = [];
      for (let i = 0; i < N; i++) { const s = await seek(p, i / FPS); S.push(s); const d = await p.screenshot({type: 'png'}); H.push(md5(d)); if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); if (i % 60 === 0) console.log('bingkai', i, JSON.stringify(s)); }
      ff.stdin.end(); if ((await done)[0] !== 0) throw Error('encode gagal');
      fs.writeFileSync(path.join(dir, 'frames.md5'), H.map((h, i) => `${h}  ${i}  pos=${S[i].pos.toFixed(5)} mot=${S[i].mot.toFixed(4)}`).join('\n') + '\n');
      const isRest = s => s.mot === 0 && Number.isInteger(s.pos), g = [0, 1, 2].map(k => new Set(H.filter((_, i) => isRest(S[i]) && S[i].pos === k)));
      const mv = H.filter((_, i) => !isRest(S[i])); console.log('rehat: md5 unik per slide', g.map(x => x.size).join('/'), '| bingkai gerak', mv.length, 'unik', new Set(mv).size);
      const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${v.width}x${v.height} ${v.avg_frame_rate} ${v.nb_read_frames} bingkai ${v.duration}s`);
      if (g.some(x => x.size !== 1) || new Set(mv).size !== mv.length || v.width !== 1600 || v.height !== 1000 || v.nb_read_frames !== String(N) || v.avg_frame_rate !== '60/1' || Math.abs(v.duration - DUR) > .001) throw Error('rakaman tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true}); const only = process.env.ONLY;
      // 1) bingkai rehat rakaman = halaman biasa yang ditukar slide dengan klik sebenar
      { const c = await page(1600, 1000, '?capture'), n = await page(1600, 1000, ''), lines = []; let cur = 0, shotN = md5(await n.screenshot({path: path.join(dir, '1600-rehat-01.png')}));
        for (const [t, k] of restT) {
          if (k !== cur) { await n.mouse.click(1300, 500); await n.mouse.move(3, 3); const s = await idle(n); cur = s.slide; shotN = md5(await n.screenshot({path: path.join(dir, `1600-rehat-0${k + 1}.png`)})); }
          await seek(c, t); const A = md5(await c.screenshot()), rec = fs.existsSync(path.join(root, 'rec/frames.md5')) ? fs.readFileSync(path.join(root, 'rec/frames.md5'), 'utf8').split('\n')[Math.min(N - 1, Math.ceil(t * FPS - 1e-6))].slice(0, 32) : '-';
          const ok = A === shotN && (rec === '-' || rec === A); lines.push(`t=${t} slide ${k + 1} rakaman ${rec} capture ${A} biasa ${shotN} ${ok ? 'SAMA' : 'BEZA'}`); if (!ok) errs.push('rehat beza t=' + t);
        }
        console.log(lines.join('\n')); fs.writeFileSync(path.join(dir, 'rehat-md5.txt'), lines.join('\n') + '\n'); await c.close(); await n.close(); }
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture'), seen = {};
        for (const t of [1.7, 0, 4.4, 1.7, 9, 2.0, 4.4, 0, 2.0, 1.7, 9]) { await seek(p, t); const m = md5(await p.screenshot()); if (seen[t] && seen[t] !== m) errs.push(`${w} seek tak idempoten t=${t}`); seen[t] = m; }
        if (new Set(Object.values(seen)).size !== 5) errs.push('bingkai sama'); await p.close();
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {}), cdp = await q.context().newCDPSession(q);
        const shot = async k => md5(await q.screenshot({path: path.join(dir, `${w}-${k}.png`)}));
        const r0 = await shot('1-rehat'), log = [], expect = (what, s, k) => { log.push(`${what}→${s.slide + 1}`); if (s.slide !== k || s.mot !== 0) errs.push(`${w} ${what}: dapat ${JSON.stringify(s)} jangka ${k}`); };
        // transisi sebenar, dua tangkapan masa bergerak
        await (w < 700 ? q.touchscreen.tap(330, 420) : q.mouse.click(1300, 450)); await q.waitForTimeout(430); const s1 = await st(q), m1 = await shot('2-transisi-a'); await q.waitForTimeout(60); const s2 = await st(q), m2 = await shot('3-transisi-b');
        console.log(`${w}: transisi pos ${s1.pos.toFixed(3)} → ${s2.pos.toFixed(3)}; md5 ${m1} vs ${m2}`);
        if (!s1.moving || !s2.moving || m1 === m2 || m1 === r0 || m2 === r0) errs.push(`${w} transisi tak terbukti`);
        expect('klik kanan', await idle(q), 1);
        await (w < 700 ? q.touchscreen.tap(60, 420) : q.mouse.click(100, 450)); expect('klik kiri', await idle(q), 0);
        if (w >= 700) {
          await q.mouse.wheel(0, 120); expect('roda', await idle(q), 1); await q.waitForTimeout(800); await q.mouse.wheel(0, -120); expect('roda balik', await idle(q), 0);
          await q.mouse.move(900, 450); await q.mouse.down(); await q.mouse.move(780, 450, {steps: 5}); await q.mouse.move(500, 450, {steps: 8}); const sd = await st(q); await shot('4-seret'); await q.mouse.up(); if (!(sd.pos > .2)) errs.push('seret tak ikut ' + JSON.stringify(sd)); expect('seret', await idle(q), 1);
          await q.keyboard.press('ArrowRight'); expect('kekunci', await idle(q), 2);
        } else {
          const T = (type, x) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: x == null ? [] : [{x, y: 400}]});
          await T('touchStart', 300); for (let x = 290; x >= 110; x -= 20) { await T('touchMove', x); await q.waitForTimeout(16); } await shot('4-seret'); await T('touchEnd'); expect('leret', await idle(q), 1);
        }
        await q.locator('.dots button').nth(4).click(); await idle(q).then(s => expect('titik 5', s, 4)); await q.mouse.move(3, 3);
        const dot = await q.evaluate(() => [...document.querySelectorAll('.dots button')].findIndex(b => b.hasAttribute('aria-current')) + '|' + document.querySelector('#num').textContent); if (dot !== '4|05/12') errs.push('penanda ' + dot); await shot('5-slide5');
        await q.locator('.dots button').nth(0).click(); expect('titik 1', await idle(q), 0); await q.evaluate(() => document.activeElement.blur()); if (w >= 700) await q.mouse.move(3, 3); if (await shot('6-balik-rehat') !== r0) errs.push(`${w} balik rehat tak sama`);
        if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push(`${w} limpah`);
        console.log(`${w}: ${log.join(', ')}; penanda ${dot}`); await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n')); console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
