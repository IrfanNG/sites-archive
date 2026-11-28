// Rakam desktop view site3 "Warisan Kopi" (10s) untuk dimasukkan dalam video.
//   node site3/record.js            (server mesti hidup di http://127.0.0.1:8124/index.html)
// Output: site3/rec/raw/*.webm, site3/rec/site3-desktop.mp4 (H.264 yuv420p 30fps crf 20), site3/rec/poster.png (t=3.0s)
//
// Timeline:
//  0–2.2  carousel, digerakkan perlahan dengan scroll roda (site tiada auto-motion), cursor masuk dari kanan bawah
//  2.2–3.4 hover tile slide 2, klik → detail (FLIP)
//  3.4–6.4 klik "+" kanan dua kali: slide 2 → 3 → 4 (caption crossfade, thumb aktif bergerak)
//  6.4–8.0 hover filmstrip, klik thumbnail ke-7 (lompat slide, counter roll)
//  8.0–10  Esc → carousel, cursor keluar
const fs = require('fs'), path = require('path'), os = require('os');
const { spawnSync } = require('child_process');
const { chromium } = require('playwright-core');

const URL = process.env.SITE_URL || 'http://127.0.0.1:8124/index.html';
const FFMPEG = '/home/hermes/.hermes/tools/ffmpeg-9.0.1-linux-x64/bin/ffmpeg';
const W = 1600, H = 1000, DUR = 10;
const dir = __dirname, recDir = path.join(dir, 'rec'), rawDir = path.join(recDir, 'raw');
fs.mkdirSync(rawDir, { recursive: true });

// cursor sendiri (recordVideo tak rakam cursor sistem) — sama gaya site2
const CURSOR = () => {
  addEventListener('DOMContentLoaded', () => {
    const c = document.createElement('div');
    c.id = '__cur';
    c.style.cssText = 'position:fixed;left:0;top:0;width:20px;height:20px;margin:-10px 0 0 -10px;border-radius:50%;' +
      'background:rgba(20,20,18,.45);box-shadow:0 0 0 1.5px rgba(255,255,255,.9),0 0 0 7px rgba(20,20,18,.14);' +
      'pointer-events:none;z-index:2147483647;transition:transform .12s,background .12s,opacity .3s;opacity:0';
    document.body.appendChild(c);
    addEventListener('mousemove', e => { if (!c.dataset.gone) c.style.opacity = 1; c.style.left = e.clientX + 'px'; c.style.top = e.clientY + 'px'; }, true);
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
  const log = [];
  await page.addInitScript(CURSOR);
  await page.goto(URL, { waitUntil: 'networkidle', timeout: 20000 });
  await page.evaluate(() => Promise.all([document.fonts.ready, ...[...document.images].filter(i => i.getAttribute('src'))
    .map(i => i.complete ? 0 : new Promise(r => { i.onload = i.onerror = r; }))]));
  await sleep(400);

  const t0 = Date.now(), offset = (t0 - ctxStart) / 1000;
  const at = s => t0 + s * 1000;
  const until = async s => { const d = at(s) - Date.now(); if (d > 0) await sleep(d); };
  const ease = k => k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
  let cx = 1580, cy = 980;
  // glide cursor to a target (target may be a function -> re-measured every step, follows moving elements)
  async function glide(target, s0, s1) {
    const x0 = cx, y0 = cy;
    while (Date.now() < at(s1)) {
      const k = ease(Math.min(1, Math.max(0, (Date.now() - at(s0)) / ((s1 - s0) * 1000))));
      const [tx, ty] = typeof target === 'function' ? await target() : target;
      cx = x0 + (tx - x0) * k; cy = y0 + (ty - y0) * k;
      await page.mouse.move(cx, cy); await sleep(16);
    }
    const [tx, ty] = typeof target === 'function' ? await target() : target;
    cx = tx; cy = ty; await page.mouse.move(cx, cy);
  }
  async function click() { await page.mouse.down(); await sleep(90); await page.mouse.up(); }
  const centre = sel => async () => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return [r.left + r.width / 2, r.top + r.height / 2]; }, sel);
  const state = () => page.evaluate(() => ({ mode: document.body.className, n: document.querySelector('#num i:last-child').textContent,
    cap: (document.querySelector('.cap .line.in') || document.querySelector('.ccap span.on'))?.textContent }));

  // 0–2.2: cursor enters from bottom right; carousel drifts with gentle wheel ticks
  await page.mouse.move(cx, cy);
  const wheel = (async () => { for (let i = 0; i < 9; i++) { await until(0.3 + i * 0.17); await page.mouse.wheel(0, 70); } })();
  await glide([1260, 780], 0.2, 2.0);
  await wheel;
  // 2.2–3.4: hover slide-2 tile (follows it while it settles), click at 3.0 → detail
  await until(2.2);
  await glide(centre('.tile[data-i="1"]'), 2.2, 2.8);
  await until(3.0); await click(); log.push(['3.0 click tile 2', await state()]);
  // 3.4–6.4: "+" right twice (after the 1s open has finished)
  await glide(centre('#next'), 3.6, 4.2);
  await until(4.4); await click(); await sleep(150); log.push(['4.4 +', await state()]);
  await until(5.4); await click(); await sleep(150); log.push(['5.4 +', await state()]);
  // 6.4–8.0: over the filmstrip, click thumb 7
  await glide(centre('.strip button[data-i="6"]'), 6.4, 7.0);
  await until(7.2); await click(); await sleep(150); log.push(['7.2 thumb 7', await state()]);
  // 8.0–10: Esc → carousel, cursor leaves
  await until(8.0); await page.keyboard.press('Escape');
  await glide([1596, 996], 8.4, 9.4);
  await page.evaluate(() => { const c = document.getElementById('__cur'); c.dataset.gone = 1; c.style.opacity = 0; });
  await until(9.4); log.push(['9.4', await state()]);
  await until(DUR + 0.3);

  const vid = page.video();
  await ctx.close();
  const webm = await vid.path();
  await browser.close();
  log.forEach(([k, v]) => console.log(k.padEnd(16), JSON.stringify(v)));
  console.log('raw:', webm, `(trim mula ${offset.toFixed(2)}s)`);

  const mp4 = path.join(recDir, 'site3-desktop.mp4');
  let r = spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', offset.toFixed(3), '-i', webm, '-t', String(DUR),
    '-vf', 'fps=30,format=yuv420p', '-c:v', 'libx264', '-crf', '20', '-preset', 'slow', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', mp4], { stdio: 'inherit' });
  if (r.status !== 0) throw new Error('ffmpeg mp4 gagal');
  const still = (t, name) => spawnSync(FFMPEG, ['-y', '-loglevel', 'error', '-ss', String(t), '-i', mp4, '-frames:v', '1', path.join(recDir, name)], { stdio: 'inherit' });
  still(3.0, 'poster.png');
  for (const t of [1.5, 5.0, 7.0]) still(t, `still-${t.toFixed(1)}.png`);
  console.log('done ->', mp4, '+ poster.png + still-1.5/5.0/7.0.png');
})().catch(e => { console.error(e); process.exit(1); });
