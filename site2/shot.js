// node site2/shot.js  -> assets/site2.png (1600x1000) + out/site2-drag.png (mid-drag, shows stretch)
const path = require('path'), os = require('os');
const { chromium } = require('playwright-core');
const root = path.join(__dirname, '..');
(async () => {
  const b = await chromium.launch({
    executablePath: path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  const p = await b.newPage({ viewport: { width: 1600, height: 1000 } });
  await p.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'networkidle', timeout: 20000 }).catch(e => console.log('goto:', e.message.split('\n')[0]));
  await p.evaluate(() => document.fonts.ready);
  console.log('Newsreader loaded:', await p.evaluate(() => document.fonts.check('40px Newsreader')));
  await p.waitForTimeout(1200);
  await p.screenshot({ path: path.join(root, 'assets/site2.png') });
  await p.mouse.move(1300, 500); await p.mouse.down();
  for (let i = 0; i < 6; i++) await p.mouse.move(1300 - i * 40, 500 + i * 70);
  await p.mouse.up(); await p.waitForTimeout(120);
  await p.screenshot({ path: path.join(root, 'out/site2-drag.png') });
  await b.close();
})();
