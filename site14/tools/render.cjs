// node site14/tools/render.cjs shot|check|record [URL asas]
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18764/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), FPS = 60, DUR = 10, N = FPS * DUR;
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--disable-partial-raster', '--disable-lcd-text', '--font-render-hinting=none', '--num-raster-threads=1', '--disable-checker-imaging', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars', '--use-gl=angle', '--use-angle=swiftshader', '--enable-unsafe-swiftshader']});
  const errs = [], gpu = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { const t = e.text(); if (/GPU stall due to ReadPixels/.test(t)) { gpu.push(t); return; }   // nota pemacu SwiftShader semasa tangkapan skrin, bukan ralat halaman
      if (e.type() === 'error' || e.type() === 'warning') errs.push(`${w} console ${e.type()}: ${t}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'}); await p.evaluate(() => window.ready); return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s14/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,.7,.9,1.1,1.3,1.6,2.2,2.4,2.6,2.9,3.3,4').split(',').map(Number), [w, h] = (process.env.SIZE || '1600x1000').split('x').map(Number);
      const p = await page(w, h, '?capture'); for (const t of T) { await seek(p, t); await p.screenshot({path: `${dir}/${w}-${t.toFixed(2)}.png`}); } console.log('→', dir);
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), dir = path.join(root, 'rec'), out = path.join(dir, 'site14-60.mp4'); fs.mkdirSync(dir, {recursive: true});
      const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit');
      for (let i = 0; i < N; i++) { await seek(p, i / FPS); const d = await p.screenshot({type: 'png'}); if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); if (i % 100 === 0) console.log('bingkai', i); }
      ff.stdin.end(); if ((await done)[0] !== 0) throw Error('encode gagal');
      const s = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${s.width}x${s.height} ${s.avg_frame_rate} ${s.nb_read_frames} bingkai ${s.duration}s`);
      if (s.width !== 1600 || s.height !== 1000 || s.nb_read_frames !== String(N) || Math.abs(s.duration - DUR) > .001 || s.avg_frame_rate !== '60/1') throw Error('format tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture');
        const hs = []; for (const t of [1.1, 5.2, 1.1, 9.9, 0, 1.1]) { await seek(p, t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[5] || hs[0] === hs[1]) throw Error('seek tidak idempoten ' + hs);
        console.log(`${w}: seek idempoten (${hs[0].slice(0, 8)} ×3)`); await p.close();
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {}), st = () => q.evaluate(() => deckState()), cdp = await q.context().newCDPSession(q);
        const settle = async () => { for (let i = 0; i < 120; i++) { if ((await st()).tidur) return; await q.waitForTimeout(250); } throw Error('tidak tenang'); };
        const shot = async n => { const f = path.join(dir, `${w}-${n}.png`), d = await q.screenshot({path: f}); return md5(d); };
        const touch = (type, x, y) => cdp.send('Input.dispatchTouchEvent', {type, touchPoints: type === 'touchEnd' ? [] : [{x, y}]});
        const swipe = async (x0, y0, x1, y1, mid) => { if (w < 700) { await touch('touchStart', x0, y0); for (let i = 1; i <= 8; i++) { await touch('touchMove', x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await q.waitForTimeout(25); } if (mid) await shot(mid); await touch('touchEnd'); }
          else { await q.mouse.move(x0, y0); await q.mouse.down(); for (let i = 1; i <= 8; i++) { await q.mouse.move(x0 + (x1 - x0) * i / 8, y0 + (y1 - y0) * i / 8); await q.waitForTimeout(25); } if (mid) await shot(mid); await q.mouse.up(); } };
        await settle(); const a = await st(), A = await shot('a-rehat');
        // skrol sebenar
        if (w < 700) await swipe(w / 2, h * .62, w / 2, h * .42); else { await q.mouse.move(w / 2, h / 2); await q.mouse.wheel(0, 120); }
        await q.waitForTimeout(350); const M = await shot('b-tengah-skrol'); await q.waitForTimeout(400); await settle();
        const c = await st(), B = await shot('c-lepas-skrol'); if (c.koleksi !== a.koleksi + 1 || new Set([A, M, B]).size !== 3) throw Error('deck tak bergerak bila skrol ' + JSON.stringify([a, c]));
        await swipe(w * .6, h / 2, w * .6 - Math.min(w * .5, 380), h / 2 + 10, 'd-tengah-drag'); await settle();
        const d = await st(), D = await shot('e-lepas-drag'); if (d.kad !== 1 || D === B) throw Error('drag gagal ' + JSON.stringify(d));
        await q.locator('#stage').focus(); await q.keyboard.press('ArrowLeft'); await settle(); if ((await st()).kad !== 0) throw Error('← gagal');
        await q.keyboard.press('ArrowUp'); await settle(); if ((await st()).koleksi !== a.koleksi) throw Error('↑ gagal');
        await q.locator('#tabs button').nth(2).click(); await q.waitForTimeout(400); await settle(); const tb = await st(); if (await q.locator('#tabs button[aria-current=true]').textContent() !== await q.locator('#tabs button').nth(2).textContent()) throw Error('tab gagal');
        await q.locator('.name', {hasText: 'Putrajaya'}).click(); await settle(); if ((await st()).koleksi !== 5) throw Error('klik nama gagal');
        await q.locator('#mesh').click(); await q.waitForTimeout(300); await shot('f-jaring'); await q.locator('#mesh').click();
        const ov = await q.evaluate(() => document.documentElement.scrollWidth > innerWidth); if (ov) throw Error('limpah mendatar');
        console.log(`${w}: skrol ${a.koleksi}→${c.koleksi}, drag kad 0→${d.kad}, ←, ↑, tab→${tb.koleksi}, klik nama, jaring OK; md5 rehat/tengah/lepas ${[A, M, B].map(x => x.slice(0, 6))}`); await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n')); console.log('ralat konsol/halaman/HTTP: 0' + (gpu.length ? ` (diabai: ${gpu.length} nota "GPU stall due to ReadPixels" dari SwiftShader)` : ''));
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
