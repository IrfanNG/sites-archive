// Deterministic capture of site7 / JALANAN (16s @ 60fps = 960 frames) via index.html?capture + window.seek(t).
//   node site7/capture.js   (preview: http://127.0.0.1:8124/jln2/ ; override with SITE_URL)
// Output: site7/rec/site7-60.mp4 (libx264 crf 20, yuv420p, 60fps, +faststart) + stills
const path = require('path'), os = require('os'), fs = require('fs');
const { spawn, spawnSync } = require('child_process');
const { chromium } = require('playwright-core');

const URL = (process.env.SITE_URL || 'http://127.0.0.1:8124/jln2/index.html') + '?capture';
const FFMPEG = '/home/hermes/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg';
const FPS = 60, FRAMES = 960;
const recDir = path.join(__dirname, 'rec'), out = path.join(recDir, 'site7-60.mp4');
fs.mkdirSync(recDir, { recursive: true });

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForFunction(() => typeof window.seek === 'function');
  await page.evaluate(() => window.ready);

  // idempotency: same t twice, and after jumping elsewhere, must give identical pixels
  await page.evaluate(() => window.seek(8.0)); const A = await page.screenshot({ type: 'png' });
  await page.evaluate(() => window.seek(8.0)); const B = await page.screenshot({ type: 'png' });
  await page.evaluate(() => window.seek(12.5)); await page.evaluate(() => window.seek(8.0)); const C = await page.screenshot({ type: 'png' });
  console.log('idempotent seek(8.0) x2:', A.equals(B), '| after 12.5 -> 8.0:', A.equals(C));

  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',
    '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c))));
  const t0 = Date.now(), marks = [];
  for (let i = 0; i < FRAMES; i++) {
    const st = await page.evaluate(t => window.seek(t), i / FPS);
    if (i % 60 === 0) marks.push(st);
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\rframe ${i}/${FRAMES}`);
  }
  ff.stdin.end(); await done; await browser.close();
  console.log(`\rdone ${FRAMES} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`);
  marks.forEach(m => console.log('  ', JSON.stringify(m)));
  for (const t of [1.2, 3.0, 4.0, 5.2, 6.3, 7.6, 8.0, 9.2, 10.6, 12.5, 14.0, 15.9]) spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', String(t), '-i', out, '-frames:v', '1', path.join(recDir, `still-${t.toFixed(1)}.png`)]);
  console.log('page errors:', errs.length ? errs : 'none');
})().catch(e => { console.error(e); process.exit(1); });
