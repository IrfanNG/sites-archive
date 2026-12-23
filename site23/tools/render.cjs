// node site23/tools/render.cjs check|record [baseURL]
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
const DUR = 12;
const N = FPS * DUR;

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.png': 'image/png',
  '.woff2': 'font/woff2',
  '.svg': 'image/svg+xml',
  '.glb': 'model/gltf-binary',
  '.gltf': 'model/gltf+json',
  '.bin': 'application/octet-stream',
  '.hdr': 'application/octet-stream'
};

function serve() {
  const s = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname));
    if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      r.writeHead(404);
      return r.end();
    }
    const st = fs.statSync(f);
    r.writeHead(200, {
      'content-type': MIME[path.extname(f)] || 'application/octet-stream',
      'content-length': st.size,
      'cache-control': 'no-cache'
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
      if (!el || el.closest('script,style,[hidden]')) continue;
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
    if (mode === 'record' || mode === 'record-c') {
      const isC = mode === 'record-c';
      const w = isC ? 1280 : 1600;
      const h = isC ? 800 : 1000;
      const p = await openPage(w, h, '?capture');
      const dir = path.join(root, 'rec');
      const out = path.join(dir, isC ? 'site23c-60.mp4' : 'site23-60.mp4');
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

    // CHECK MODE ('check' or 'check-c')
    const isCheckC = mode === 'check-c';
    const prefix = isCheckC ? 'site23c-' : '';
    const vdir = path.join(root, 'verify');
    fs.mkdirSync(vdir, { recursive: true });

    const p1440 = await openPage(isCheckC ? 1280 : 1440, isCheckC ? 800 : 900, '?capture');
    const shots = [
      [`${prefix}d-01-baldu-front.png`, 0.10],
      [`${prefix}d-02-baldu-side.png`, 1.75],
      [`${prefix}d-03-baldu-back.png`, 2.70],
      [`${prefix}d-04-baldu-straight.png`, 4.80],
      [`${prefix}d-05-melodi-front.png`, 5.60],
      [`${prefix}d-06-melodi-chaise.png`, 6.95],
      [`${prefix}d-07-melodi-back.png`, 8.15],
      [`${prefix}d-08-melodi-hero.png`, 11.40]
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

    // Interactive Desktop test: drag to orbit + click Melodi tab
    const pInt = await openPage(1440, 900, '');
    const before = await pInt.evaluate(() => window.__site23.getState());
    await pInt.mouse.move(680, 460);
    await pInt.mouse.down();
    await pInt.mouse.move(900, 440, { steps: 10 });
    await pInt.mouse.up();
    await pInt.waitForTimeout(250);
    const afterDrag = await pInt.evaluate(() => window.__site23.getState());
    if (Math.abs(afterDrag.yaw - before.yaw) < 0.5) {
      errs.push(`Interactive drag test failed: yaw only changed by ${(afterDrag.yaw - before.yaw).toFixed(3)}`);
    }

    await pInt.locator('.switch-btn[data-model="1"]').click();
    await pInt.waitForTimeout(300);
    const titleAfter = await pInt.locator('#modelTitle').textContent();
    const stateAfter = await pInt.evaluate(() => window.__site23.getState());
    if (titleAfter.trim() !== 'Melodi' || stateAfter.activeIdx !== 1) {
      errs.push(`Interactive tab switch failed: title="${titleAfter}", idx=${stateAfter.activeIdx}`);
    }
    console.log(`Interactive tests: dragDelta=${(afterDrag.yaw - before.yaw).toFixed(2)}rad, switchTitle="${titleAfter}"`);
    await pInt.close();

    // Mobile 390x844
    const pMob = await openPage(390, 844, '', { hasTouch: true, isMobile: true });
    await settle(pMob);
    await pMob.screenshot({ path: path.join(vdir, `${prefix}m-01-baldu.png`), type: 'png' });
    await pMob.locator('.switch-btn[data-model="1"]').click();
    await pMob.waitForTimeout(380);
    await settle(pMob);
    await pMob.screenshot({ path: path.join(vdir, `${prefix}m-02-melodi.png`), type: 'png' });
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
