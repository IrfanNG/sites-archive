// node site5/shot.js [t1 t2 ...]
//  site5/shot.png : 1440x900, normal mode after the intro (live page, real time)
//  site5/rec/check-<t>.png : 1600x1000 capture-mode frames at the given times (for layout checks)
const path = require('path'), os = require('os'), fs = require('fs');
const { chromium } = require('playwright-core');
const URL = process.env.SITE_URL || 'http://127.0.0.1:8124/cosmetic/index.html';
(async () => {
  const b = await chromium.launch({
    executablePath: path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  const p = await b.newPage({ viewport: { width: 1440, height: 900 } });
  const errs = []; p.on('pageerror', e => errs.push(e.message));
  await p.goto(URL, { waitUntil: 'networkidle' });
  await p.waitForTimeout(2200);
  await p.screenshot({ path: path.join(__dirname, 'shot.png') });
  const broken = await p.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && (!i.complete || !i.naturalWidth)).map(i => i.getAttribute('src')));
  console.log('shot.png  broken:', [...new Set(broken)].join(',') || 'none', '| errors:', errs.join('; ') || 'none');
  const times = process.argv.slice(2).map(Number);
  if (times.length) {
    fs.mkdirSync(path.join(__dirname, 'rec'), { recursive: true });
    const c = await b.newPage({ viewport: { width: 1600, height: 1000 } });
    await c.goto(URL + '?capture', { waitUntil: 'networkidle' });
    for (const t of times) {
      const st = await c.evaluate(t => window.seek(t), t);
      await c.screenshot({ path: path.join(__dirname, 'rec', `check-${t}.png`) });
      console.log(`check-${t}`, JSON.stringify(st));
    }
  }
  await b.close();
})();
