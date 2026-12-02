// node site13/tools/render.cjs shot|check|record [base URL]
// shot:   ?capture pada masa tertentu → /tmp/s13/cmp/ (SIZE=1600x1000, TIMES=...)
// check:  1440×900 & 390×844 — tangkapan capture + seek idempotent + interaksi sebenar + 0 ralat konsol → site13/verify/
// record: ?capture + window.seek(i/60), 720 bingkai 1600×1000 → site13/rec/site13-60.mp4 (bukan recordVideo)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18763/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const FPS = 60, DUR = 12, N = FPS * DUR;
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--disable-checker-imaging', '--hide-scrollbars']});
  const errs = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (e.type() === 'error' || e.type() === 'warning') errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'});
    await p.evaluate(() => window.ready);
    if (q === '?capture') for (const t of [2.0, 5.0, 8.5, 10.5, 0]) { await p.evaluate(t => window.seek(t), t); await p.screenshot(); }  // pemanasan cache raster
    return p;
  };
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s13/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,0.6,1.5,2.3,3.1,3.9,4.7,5.4,6.0,6.6,7.3,8.0,8.7,9.2,9.6,10.1,10.6,11.1,11.6,12').split(',').map(Number);
      const [w, h] = (process.env.SIZE || '1600x1000').split('x').map(Number);
      const p = await page(w, h, '?capture');
      for (const t of T) { await p.evaluate(t => window.seek(t), t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
      console.log('tangkapan →', dir);
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
      const dir = path.join(root, 'rec'); fs.mkdirSync(dir, {recursive: true});
      const out = path.join(dir, 'site13-60.mp4');
      const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264',
        '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit');
      for (let i = 0; i < N; i++) {
        await seek(i / FPS);
        const d = await p.screenshot({type: 'png'});
        if (!ff.stdin.write(d)) await once(ff.stdin, 'drain');
        if (i % 120 === 0) console.log('bingkai', i);
      }
      ff.stdin.end();
      if ((await done)[0] !== 0) throw Error('encode gagal');
      const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${info.width}x${info.height} ${info.avg_frame_rate} ${info.nb_read_frames} bingkai ${info.duration}s`);
      if (info.width !== 1600 || info.height !== 1000 || info.nb_read_frames !== String(N) || Math.abs(Number(info.duration) - DUR) > .001 || info.avg_frame_rate !== '60/1') throw Error('format tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,2.3,4.7,6.1,7.6,8.7,9.6,10.5,11.2').split(',').map(Number);
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
        for (const t of T) { await seek(t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
        const hs = [];
        for (const t of [10.4, 3.0, 10.4, 7.9, 10.4]) { await seek(t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[4] || hs[0] === hs[1]) throw Error('seek tidak idempotent ' + hs);
        console.log(`${w}x${h}: ${T.length} tangkapan, seek idempotent (${hs[0].slice(0, 8)})`);
        await p.close();
        // interaksi sebenar (mod biasa)
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {});
        const big = async () => (await q.locator('#bignum .n0').textContent()).replace(/\s/g, '');
        const n0 = await big();
        if (w >= 700) { await q.mouse.move(w / 2, h / 2); for (let i = 0; i < 6; i++) { await q.mouse.wheel(0, 200); await q.waitForTimeout(60); } }
        else { await q.locator('#idxStage').focus(); await q.keyboard.press('ArrowDown'); await q.waitForTimeout(900); await q.keyboard.press('ArrowDown'); }
        await q.waitForTimeout(1400);
        const n1 = await big();
        if (n1 === n0) throw Error('indeks tidak bergerak (' + n0 + ')');
        await q.screenshot({path: path.join(dir, `${w}-live-idx.png`)});
        await q.locator('#rail button').nth(4).click(); await q.waitForTimeout(1600);
        const n2 = await big();
        if (n2 !== '05') throw Error('rel angka gagal: ' + n2);
        if (await q.evaluate(() => document.body.className) !== 'light') throw Error('tema tidak bertukar cerah');
        await q.screenshot({path: path.join(dir, `${w}-live-rail05.png`)});
        // klik poster tengah → graf + panel
        await q.locator('.card').nth(4).click(); await q.waitForTimeout(2400);
        if (await q.locator('#panel').isHidden()) throw Error('panel tidak dibuka dari indeks');
        if (!(await q.locator('#panelTitle').textContent()).includes('Poster 5')) throw Error('panel salah poster');
        await q.screenshot({path: path.join(dir, `${w}-live-panel5.png`)});
        await q.locator('#panelClose').click(); await q.waitForTimeout(700);
        if (!(await q.locator('#panel').isHidden())) throw Error('panel tidak tertutup');
        // klik thumbnail dalam sfera
        // klik thumbnail yang betul-betul paling atas pada titik tengahnya (sfera berputar, thumbnail bertindih)
        const hit = await q.evaluate(() => { for (const [i, t] of [...document.querySelectorAll('.thumb')].entries()) {
          const r = t.getBoundingClientRect(), x = r.left + r.width / 2, y = r.top + r.height / 2;
          if (x > 0 && y > 0 && x < innerWidth && y < innerHeight && document.elementFromPoint(x, y)?.closest('.thumb') === t) return {i, x, y}; } return null; });
        if (!hit) throw Error('tiada thumbnail boleh diklik');
        await q.mouse.click(hit.x, hit.y); await q.waitForTimeout(800);
        { const tt = await q.locator('#panelTitle').textContent(); if (!tt.includes('Poster ' + (hit.i + 1))) throw Error('klik thumbnail gagal: ' + tt + ' jangka ' + (hit.i + 1)); }
        await q.screenshot({path: path.join(dir, `${w}-live-thumb.png`)});
        await q.keyboard.press('Escape'); await q.waitForTimeout(700);
        if (!(await q.locator('#panel').isHidden())) throw Error('Escape tidak menutup panel');
        // skrol ke awal graf → sfera kecil; kembang semula
        await q.evaluate(() => scrollTo(0, document.querySelector('#graf').offsetTop + 2)); await q.waitForTimeout(400);
        await q.locator('#replay').click(); await q.waitForTimeout(3700);
        await q.screenshot({path: path.join(dir, `${w}-live-replay.png`)});
        console.log(`${w}x${h}: interaksi sebenar OK (${n0} → ${n1} → rel ${n2}, panel indeks→graf, thumbnail ${hit.i + 1}, Escape, kembang semula)`);
        await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n'));
    console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
