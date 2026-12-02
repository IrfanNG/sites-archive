// node site11/tools/render.cjs shot|check|record [base URL]
// shot:   ?capture 1600×1000 pada masa bingkai rujukan → /tmp/s11/cmp/ (untuk banding sisi-ke-sisi)
// check:  tangkapan 1440×900 & 390×844, seek idempotent, interaksi sebenar, 0 ralat konsol → site11/verify/
// record: ?capture + window.seek(i/60), 780 bingkai 1600×1000 → site11/rec/site11-60.mp4 (bukan recordVideo)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18751/site11/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const FPS = 60, DUR = 13, N = FPS * DUR;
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
    if (q === '?capture') for (const t of [2.8, 6.5, 10, 0]) { await p.evaluate(t => window.seek(t), t); await p.screenshot(); }  // pemanasan cache raster
    return p;
  };
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s11/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,1.2,1.75,2.0,2.8,3.75,4.0,4.8,5.75,6.5,6.8,7.5,8.9,9.0,10,11.75,12.5').split(',').map(Number);
      const [w, h] = (process.env.SIZE || '1600x1000').split('x').map(Number);
      const p = await page(w, h, '?capture');
      for (const t of T) { await p.evaluate(t => window.seek(t), t); await p.screenshot({path: path.join(dir, `s-${t}.png`)}); }
      console.log('tangkapan →', dir);
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
      const dir = path.join(root, 'rec'); fs.mkdirSync(dir, {recursive: true});
      const out = path.join(dir, 'site11-60.mp4');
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
      const T = (process.env.TIMES || '0,1.2,2.0,2.8,4.8,6.8,9.0,10,12.5').split(',').map(Number);
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
        for (const t of T) { await seek(t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
        const hs = [];
        for (const t of [6.5, 1.9, 6.5, 10, 6.5]) { await seek(t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[4] || hs[0] === hs[1]) throw Error('seek tidak idempotent ' + hs);
        console.log(`${w}x${h}: ${T.length} tangkapan, seek idempotent (${hs[0].slice(0, 8)})`);
        await p.close();
        // interaksi sebenar (mod biasa)
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {});
        const open = () => q.evaluate(() => document.querySelector('#detail').classList.contains('open'));
        const dark = () => q.evaluate(() => document.querySelector('#toggle').getAttribute('aria-pressed'));
        await q.locator('.card').nth(2).click(); await q.waitForTimeout(900);
        if (!await open()) throw Error('kad tidak terbuka');
        const nm = await q.locator('#dname').textContent();
        await q.screenshot({path: path.join(dir, `${w}-live-open.png`)});
        await q.locator('#back').click(); await q.waitForTimeout(800);
        if (await open()) throw Error('butang balik gagal');
        await q.locator('#toggle').click(); await q.waitForTimeout(800);
        if (await dark() !== 'true') throw Error('togol gelap gagal');
        await q.screenshot({path: path.join(dir, `${w}-live-dark.png`)});
        await q.locator('.card').nth(0).focus(); await q.keyboard.press('Enter'); await q.waitForTimeout(900);
        if (!await open()) throw Error('kekunci Enter gagal');
        await q.keyboard.press('Escape'); await q.waitForTimeout(800);
        if (await open()) throw Error('Escape gagal');
        await q.locator('#toggle').click(); await q.waitForTimeout(800);
        if (await dark() !== 'false') throw Error('togol terang gagal');
        console.log(`${w}x${h}: interaksi sebenar OK (klik kad → "${nm}", balik, gelap, Enter, Escape, terang)`);
        await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n'));
    console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
