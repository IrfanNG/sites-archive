// node site22/tools/render.cjs check|record [baseURL]
const { chromium } = require(require('path').resolve(__dirname, '../../node_modules/playwright-core'));
const fs = require('fs');
const path = require('path');
const os = require('os');
const crypto = require('crypto');
const http = require('http');
const { spawn } = require('child_process');
const { once } = require('events');

const root = path.resolve(__dirname, '..');
const home = os.homedir();
const cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');

const FPS = 60;
const DUR = 10;
const N = FPS * DUR;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml'
};

function serve() {
  const s = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      r.writeHead(404);
      return r.end();
    }
    r.writeHead(200, {
      'content-type': MIME[path.extname(f)] || 'application/octet-stream',
      'cache-control': 'no-store'
    });
    fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}

async function main() {
  const srv = process.argv[3] ? null : await serve();
  const url = process.argv[3] || `http://127.0.0.1:${srv.address().port}/`;
  const exe = process.env.CHROME || fs.readdirSync(cache)
    .filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell'))
    .find(n => fs.existsSync(n));

  const b = await chromium.launch({
    executablePath: exe,
    env: {
      ...process.env,
      LD_LIBRARY_PATH: [
        process.env.LD_LIBRARY_PATH,
        home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu',
        home + '/.local/chrome-libs/root/usr/lib/x86_64-linux-gnu'
      ].filter(Boolean).join(':')
    },
    args: [
      '--no-sandbox', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader',
      '--disable-partial-raster', '--disable-lcd-text', '--font-render-hinting=none',
      '--num-raster-threads=1', '--disable-checker-imaging', '--disable-dev-shm-usage',
      '--force-color-profile=srgb', '--hide-scrollbars'
    ]
  });

  const errs = [];
  const openPage = async (w, h, q, opts = {}) => {
    const p = await b.newPage({ viewport: { width: w, height: h }, deviceScaleFactor: 1, ...opts });
    p.on('pageerror', e => errs.push(`${w}: pageerror: ${e.message}`));
    p.on('console', e => {
      if (['error', 'warning'].includes(e.type())) errs.push(`${w} console ${e.type()}: ${e.text()}`);
    });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: HTTP ${r.status()} ${r.url()}`); });
    p.on('requestfailed', r => errs.push(`${w}: failed ${r.url()}`));
    await p.goto(url + q, { waitUntil: 'load' });
    await p.evaluate(() => window.ready);
    return p;
  };

  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const clipped = p => p.evaluate(() => {
    const out = [];
    const W = innerWidth;
    const H = innerHeight;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest('script,style,[hidden],.sr-only-img')) continue;
      let hiddenAnc = false;
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const ca = getComputedStyle(a);
        if (ca.display === 'none' || ca.visibility === 'hidden' || parseFloat(ca.opacity) < 0.08) {
          hiddenAnc = true;
          break;
        }
      }
      if (hiddenAnc) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const rs = [...r.getClientRects()].filter(x => x.width > 0.5 && x.height > 0.5);
      for (const x of rs) {
        if (x.bottom < 0 || x.top > H) continue;
        if (x.left < -2 || x.right > W + 2) {
          out.push(`clipped (${Math.round(x.left)}..${Math.round(x.right)} / ${W}): "${n.textContent.trim().slice(0, 40)}"`);
          break;
        }
      }
    }
    return [...new Set(out)];
  });

  try {
    if (mode === 'record') {
      const p = await openPage(1600, 1000, '?capture');
      const dir = path.join(root, 'rec');
      const out = path.join(dir, 'site22-60.mp4');
      fs.mkdirSync(dir, { recursive: true });
      const ff = spawn(FFMPEG, [
        '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
        '-r', String(FPS), '-movflags', '+faststart', out
      ], { stdio: ['pipe', 'ignore', 'inherit'] });

      let prev = null;
      let dups = 0;
      for (let i = 0; i < N; i++) {
        await seek(p, i / FPS);
        await settle(p);
        const png = await p.screenshot({ type: 'png', animations: 'allow' });
        const h = md5(png);
        if (h === prev) dups++;
        prev = h;
        if (!ff.stdin.write(png)) await once(ff.stdin, 'drain');
        if ((i + 1) % 60 === 0) process.stdout.write(`  recorded ${i + 1}/${N} frames\n`);
      }
      ff.stdin.end();
      const [code] = await once(ff, 'exit');
      if (code !== 0) throw new Error(`ffmpeg exited with code ${code}`);
      console.log(`RECORDED ${out} (${N} frames @ ${FPS}fps, identical consecutive frames=${dups})`);
      return;
    }

    // CHECK MODE: Desktop 1440x900 + Mobile 390x844 + Interactive tests
    const vdir = path.join(root, 'verify');
    fs.mkdirSync(vdir, { recursive: true });

    const p1440 = await openPage(1440, 900, '?capture');
    const shots = [
      ['d-01-rest.png', 0.0],
      ['d-02-c1-wave.png', 1.12],
      ['d-03-c1-full.png', 1.85],
      ['d-04-c2-wave.png', 3.22],
      ['d-05-c2-full.png', 4.00],
      ['d-06-c3-wave.png', 5.48],
      ['d-07-c3-full.png', 6.35],
      ['d-08-exit-dissolve.png', 7.66]
    ];

    for (const [name, t] of shots) {
      await seek(p1440, t);
      await settle(p1440);
      await p1440.screenshot({ path: path.join(vdir, name), type: 'png' });
    }

    const deskOverflow = await p1440.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const deskClipped = await clipped(p1440);
    console.log(`Desktop 1440x900: overflow=${deskOverflow}px, clipped=${deskClipped.length}`);
    if (deskOverflow > 0) errs.push(`Desktop horizontal overflow: ${deskOverflow}px`);
    if (deskClipped.length) errs.push(`Desktop clipped text: ${deskClipped.join('; ')}`);
    await p1440.close();

    // Interactive Desktop test (normal non-capture mode: real mouse hover + quick-view modal + option select + add to bag)
    const pInt = await openPage(1440, 900, '');
    const card2 = pInt.locator('.product-card[data-card="1"]');
    await card2.hover();
    await pInt.waitForTimeout(700);
    const card2Active = await card2.evaluate(el => el.classList.contains('is-active'));
    if (!card2Active) errs.push('Interactive test: Card 2 did not activate on hover');

    // Open Quick-View modal on Card 1
    await pInt.locator('.card-cta[data-open="0"]').click();
    await pInt.waitForTimeout(320);
    const modalVisible = await pInt.locator('#qvBackdrop').evaluate(el => !el.hidden && el.classList.contains('is-open'));
    if (!modalVisible) errs.push('Interactive test: Quick-view modal failed to open');
    await pInt.screenshot({ path: path.join(vdir, 'd-09-modal.png'), type: 'png' });

    // Select 3rd size option and click Tambah ke beg
    await pInt.locator('.qv-opt-btn').nth(2).click();
    await pInt.locator('#qvBuy').click();
    await pInt.waitForTimeout(180);
    const toastText = await pInt.locator('#toast').textContent();
    if (!toastText || !toastText.includes('Larian 02')) {
      errs.push(`Interactive test: Expected toast confirmation, got "${toastText}"`);
    }
    console.log(`Interactive tests: hover=${card2Active}, modal=${modalVisible}, toast="${toastText}"`);
    await pInt.close();

    // Mobile 390x844
    const pMob = await openPage(390, 844, '', { hasTouch: true, isMobile: true });
    await settle(pMob);
    await pMob.screenshot({ path: path.join(vdir, 'm-01-rest.png'), type: 'png' });
    // Tap Card 1 stage to reveal on mobile
    await pMob.evaluate(() => window.__site22.setCardState(0, 1.0, [0.5, 0.5]));
    await pMob.waitForTimeout(460);
    await settle(pMob);
    await pMob.screenshot({ path: path.join(vdir, 'm-02-c1-active.png'), type: 'png' });
    const mobOverflow = await pMob.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    const mobClipped = await clipped(pMob);
    console.log(`Mobile 390x844: overflow=${mobOverflow}px, clipped=${mobClipped.length}`);
    if (mobOverflow > 0) errs.push(`Mobile horizontal overflow: ${mobOverflow}px`);
    if (mobClipped.length) errs.push(`Mobile clipped text: ${mobClipped.join('; ')}`);
    await pMob.close();

    if (errs.length) {
      console.error('CHECK FAILED:\n' + errs.map(e => '  - ' + e).join('\n'));
      process.exitCode = 1;
    } else {
      console.log('CHECK PASSED: 0 errors, 0 overflow, 0 clipped text, all interactive checks passed.');
    }
  } finally {
    await b.close();
    if (srv) srv.close();
  }
}

main().catch(err => {
  console.error(err);
  process.exit(1);
});
