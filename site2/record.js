// Rakam desktop view site2 (9s) untuk dimasukkan dalam video.
//   node site2/record.js
// Output: site2/rec/raw/*.webm, site2/rec/site2-desktop.mp4 (H.264 yuv420p 30fps crf 20), site2/rec/poster.png (t=3.0s)
//
// Timeline: 0-2s idle orbit · 2-4.5s cursor ke ring + drag 180° perlahan · 4.5-7s release, inersia · 7-9s hover satu tile (label keluar)
const fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright-core');

const FFMPEG = '/home/hermes/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg';
const W = 1600, H = 1000, DUR = 9;
const dir = __dirname, rawDir = path.join(dir, 'rec/raw');
fs.mkdirSync(rawDir, { recursive: true });

const missing = Array.from({ length: 10 }, (_, i) => `tiles/${String(i + 1).padStart(2, '0')}.jpg`).filter(f => !fs.existsSync(path.join(dir, f)));
if (missing.length) console.warn('! foto tiada (tile akan kosong):', missing.join(', '), '\n  jalankan dulu: bash site2/fetch-tiles.sh');

// cursor sendiri: recordVideo tak rakam cursor sistem
const CURSOR = () => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;' +
      'background:rgba(20,20,18,.45);box-shadow:0 0 0 1.5px rgba(255,255,255,.9),0 0 0 7px rgba(20,20,18,.14);' +
      'pointer-events:none;z-index:2147483647;transition:transform .12s,background .12s;opacity:0';
    document.body.appendChild(c);
    addEventListener('mousemove', e => { c.style.opacity = 1; c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
    addEventListener('mousedown', () => { c.style.transform = 'scale(.75)'; c.style.background = 'rgba(20,20,18,.7)'; }, true);
    addEventListener('mouseup', () => { c.style.transform = ''; c.style.background = 'rgba(20,20,18,.45)'; }, true);
  });
};

const sleep = ms => new Promise(r => setTimeout(r, ms));

(async () => {
  const browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  const ctxStart = Date.now();
  const ctx = await browser.newContext({ viewport: { width: W, height: H }, deviceScaleFactor: 1, recordVideo: { dir: rawDir, size: { width: W, height: H } } });
  const page = await ctx.newPage();
  await page.addInitScript(CURSOR);
  await page.goto('file://' + path.join(dir, 'index.html'), { waitUntil: 'networkidle', timeout: 20000 }).catch(e => console.log('goto:', e.message.split('\n')[0]));
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]));
  await sleep(300);

  const t0 = Date.now();                       // saat 0 rakaman akhir
  const offset = (t0 - ctxStart) / 1000;
  const at = s => t0 + s * 1000;
  const until = async s => { const d = at(s) - Date.now(); if (d > 0) await sleep(d); };
  const cx = W / 2, cy = H / 2, R = Math.min(W, H) * 0.405;
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  async function glide(x0, y0, x1, y1, s0, s1) {          // gerak cursor ikut masa sebenar
    while (Date.now() < at(s1)) {
      const k = ease(Math.min(1, (Date.now() - at(s0)) / ((s1 - s0) * 1000)));
      await page.mouse.move(x0 + (x1 - x0) * k, y0 + (y1 - y0) * k);
      await sleep(16);
    }
    await page.mouse.move(x1, y1);
  }

  // 0-2s: idle (cursor masuk perlahan dari bawah kanan supaya nampak)
  await page.mouse.move(1380, 900);
  await glide(1380, 900, 1300, 760, 0.6, 2.0);
  // 2-2.6s: ke ring (sudut 0 = kanan)
  const sx = cx + R, sy = cy;
  await glide(1300, 760, sx, sy, 2.0, 2.6);
  await page.mouse.down();
  // 2.6-4.5s: drag 180° ikut arah jam (kanan -> bawah -> kiri)
  while (Date.now() < at(4.5)) {
    const k = ease(Math.min(1, (Date.now() - at(2.6)) / 1900));
    const a = Math.PI * k;
    await page.mouse.move(cx + Math.cos(a) * R, cy + Math.sin(a) * R);
    await sleep(16);
  }
  await page.mouse.move(cx - R, cy);
  await page.mouse.up();
  // 4.5-7s: inersia, cursor beredar ke kawasan kosong
  await glide(cx - R, cy, cx - R * 0.45, cy + R * 0.62, 4.6, 6.2);
  await until(7.0);
  // 7-9s: hover tile paling dekat bahagian atas-kanan, cursor ikut tile supaya label kekal
  const idx = await page.evaluate(() => {
    const els = [...document.querySelectorAll('.tile')];
    let best = 0, bd = 1e9;
    els.forEach((e, i) => { const r = e.getBoundingClientRect(); const d = Math.hypot(r.x + r.width / 2 - 1080, r.y + r.height / 2 - 180); if (d < bd) { bd = d; best = i; } });
    return best;
  });
  const centre = () => page.evaluate(i => { const r = document.querySelectorAll('.tile')[i].getBoundingClientRect(); return [r.x + r.width / 2, r.y + r.height / 2]; }, idx);
  let [hx, hy] = await centre();
  const p0 = [cx - R * 0.45, cy + R * 0.62];
  while (Date.now() < at(7.7)) {
    const k = ease(Math.min(1, (Date.now() - at(7.0)) / 700));
    [hx, hy] = await centre();
    await page.mouse.move(p0[0] + (hx - p0[0]) * k, p0[1] + (hy - p0[1]) * k);
    await sleep(16);
  }
  while (Date.now() < at(DUR + 0.3)) { [hx, hy] = await centre(); await page.mouse.move(hx, hy); await sleep(16); }

  const vid = page.video();
  await ctx.close();
  const webm = await vid.path();
  await browser.close();
  console.log('raw:', webm, `(trim mula ${offset.toFixed(2)}s)`);

  const mp4 = path.join(dir, 'rec/site2-desktop.mp4');
  let r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', offset.toFixed(3), '-i', webm, '-t', String(DUR),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg mp4 gagal');
  r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', '3.0', '-i', mp4, '-frames:v', '1', path.join(dir, 'rec/poster.png')], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg poster gagal');
  console.log('done ->', mp4, '+ rec/poster.png');
})().catch(e => { console.error(e); process.exit(1); });
