// node site12/tools/render.cjs shot|check|record [base URL]
// shot:   ?capture 1600×1000 pada masa bingkai rujukan → /tmp/s12/cmp/ (untuk banding sisi-ke-sisi)
// check:  tangkapan 1440×900 & 390×844, seek idempotent, interaksi sebenar, 0 ralat konsol → site12/verify/
// record: ?capture + window.seek(i/60), 480 bingkai 1600×1000 → site12/rec/site12-60.mp4 (bukan recordVideo)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18752/site12/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const FPS = 60, DUR = 8, N = FPS * DUR;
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
    if (q === '?capture') for (const t of [2.0, 4.0, 6.5, 0]) { await p.evaluate(t => window.seek(t), t); await p.screenshot(); }  // pemanasan cache raster
    return p;
  };
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s12/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,1.4,1.8,2.2,2.6,3.0,3.4,3.8,4.2,4.6,5.0,6.4,6.7,7.2,8.0').split(',').map(Number);
      const [w, h] = (process.env.SIZE || '1600x1000').split('x').map(Number);
      const p = await page(w, h, '?capture');
      for (const t of T) { await p.evaluate(t => window.seek(t), t); await p.screenshot({path: path.join(dir, `s-${t}.png`)}); }
      console.log('tangkapan →', dir);
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
      const dir = path.join(root, 'rec'); fs.mkdirSync(dir, {recursive: true});
      const out = path.join(dir, 'site12-60.mp4');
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
      const T = (process.env.TIMES || '0,1.6,2.3,3.5,4.1,5.2,6.6,7.9').split(',').map(Number);
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
        for (const t of T) { await seek(t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
        const hs = [];
        for (const t of [5.2, 2.1, 5.2, 7.5, 5.2]) { await seek(t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[4] || hs[0] === hs[1]) throw Error('seek tidak idempotent ' + hs);
        console.log(`${w}x${h}: ${T.length} tangkapan, seek idempotent (${hs[0].slice(0, 8)})`);
        await p.close();
        // interaksi sebenar (mod biasa)
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {});
        const name = () => q.locator('#caption .name').textContent();
        const n0 = await name();
        await q.locator('#stage').hover({position: {x: w * .5, y: h * .45}});
        if (w >= 700) { for (let i = 0; i < 4; i++) { await q.mouse.wheel(0, 120); await q.waitForTimeout(40); } }
        else { await q.locator('#stage').focus(); await q.keyboard.press('ArrowRight'); await q.keyboard.press('ArrowRight'); }
        await q.waitForTimeout(2600);
        const n1 = await name();
        if (n1 === n0) throw Error('karusel tidak berpusing (' + n0 + ')');
        await q.screenshot({path: path.join(dir, `${w}-live-spun.png`)});
        await q.locator('#stage').focus(); await q.keyboard.press('ArrowLeft'); await q.waitForTimeout(1800);
        const n2 = await name();
        if (n2 === n1) throw Error('kekunci anak panah gagal');
        await q.locator('#bw').click(); await q.waitForTimeout(600);
        if (await q.locator('#bw').getAttribute('aria-pressed') !== 'true') throw Error('togol hitam putih gagal');
        await q.screenshot({path: path.join(dir, `${w}-live-bw.png`)});
        await q.locator('#bw').click(); await q.waitForTimeout(500);
        if (await q.locator('#bw').getAttribute('aria-pressed') !== 'false') throw Error('togol balik gagal');
        console.log(`${w}x${h}: interaksi sebenar OK (${n0} → ${n1} → ${n2}, hitam putih buka/tutup)`);
        await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n'));
    console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
