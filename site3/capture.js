// Deterministic capture of site3 (10s @ 60fps = 600 frames) via index.html?capture + window.seek(t).
//   node site3/capture.js            (server: http://127.0.0.1:8124/index.html)
// Output: site3/rec/site3-desktop-60.mp4 (libx264 crf 18, yuv420p, 60fps, +faststart)
const path = require('path'), os = require('os');
const { spawn } = require('child_process');
const { chromium } = require('playwright-core');

const URL = (process.env.SITE_URL || 'http://127.0.0.1:8124/index.html') + '?capture';
const FFMPEG = '/home/hermes/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg';
const FPS = 60, FRAMES = 600;
const out = path.join(__dirname, 'rec', 'site3-desktop-60.mp4');

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  const page = await browser.newPage({ viewport: { width: 1600, height: 1000 }, deviceScaleFactor: 1 });
  const errs = []; page.on('pageerror', e => errs.push(e.message));
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 20000 });
  await page.waitForFunction(() => typeof window.seek === 'function');

  // idempotency check: seek(3.0) twice, and seek(3.0) after jumping elsewhere, must give identical pixels
  const a = await page.evaluate(() => window.seek(3.0)); const shotA = await page.screenshot({ type: 'png' });
  await page.evaluate(() => window.seek(3.0)); const shotB = await page.screenshot({ type: 'png' });
  await page.evaluate(() => window.seek(6.0)); await page.evaluate(() => window.seek(3.0)); const shotC = await page.screenshot({ type: 'png' });
  console.log('idempotent seek(3.0) x2:', shotA.equals(shotB), '| after 6.0 -> 3.0:', shotA.equals(shotC), JSON.stringify(a));

  const ff = spawn(FFMPEG, ['-y', '-loglevel', 'error', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'mjpeg', '-i', '-',
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p',           // JPEG is full-range; deliver standard yuv420p
    '-c:v', 'libx264', '-crf', '18', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out],
    { stdio: ['pipe', 'inherit', 'inherit'] });
  const done = new Promise((res, rej) => ff.on('close', c => c === 0 ? res() : rej(new Error('ffmpeg exit ' + c))));
  const t0 = Date.now(), marks = {};
  for (let i = 0; i < FRAMES; i++) {
    const st = await page.evaluate(t => window.seek(t), i / FPS);
    if ([90, 180, 300, 420, 540].includes(i)) marks[(i / FPS).toFixed(1)] = st;
    const buf = await page.screenshot({ type: 'jpeg', quality: 95 });
    if (!ff.stdin.write(buf)) await new Promise(r => ff.stdin.once('drain', r));
    if (i % 60 === 0) process.stdout.write(`\rframe ${i}/${FRAMES}`);
  }
  ff.stdin.end(); await done; await browser.close();
  console.log(`\rdone ${FRAMES} frames in ${((Date.now() - t0) / 1000).toFixed(0)}s -> ${out}`);
  Object.entries(marks).forEach(([t, s]) => console.log(`  t=${t}s`, JSON.stringify(s)));
  console.log('page errors:', errs.length ? errs : 'none');
})().catch(e => { console.error(e); process.exit(1); });
