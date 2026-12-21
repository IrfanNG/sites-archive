// node site20/tools/render.cjs check|shot|record [URL asas]
const {chromium} = require(require('path').resolve(__dirname, '../../node_modules/playwright-core'));
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), http = require('http');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');

const root = path.resolve(__dirname, '..');
const home = os.homedir();
const cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const FPS = 60, DUR = 26, T0 = 1.1, T1 = 25.0, N = FPS * DUR, REST = t => t <= T0 || t >= T1;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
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
    r.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'});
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
      '--force-color-profile=srgb', '--hide-scrollbars', '--disable-gpu-rasterization',
      ...(process.env.XARGS ? process.env.XARGS.split(' ') : [])
    ]
  });

  const errs = [];
  const openPage = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: pageerror: ${e.message}`));
    p.on('console', e => {
      if (['error', 'warning'].includes(e.type())) errs.push(`${w} console ${e.type()}: ${e.text()}`);
    });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: HTTP ${r.status()} ${r.url()}`); });
    p.on('requestfailed', r => errs.push(`${w}: failed ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'});
    await p.evaluate(() => window.ready);
    if (!opts.hasTouch) await p.mouse.move(3, 3);
    return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const scrollN = async (p, y) => { await p.evaluate(y => window.scrollTo({top: y, left: 0, behavior: 'instant'}), y); await settle(p); await p.waitForTimeout(80); };

  const clipped = p => p.evaluate(() => {
    const out = [], W = innerWidth, H = innerHeight;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest('script,style,[hidden],.p-slide:not(.is-active),.roller-track,.dd-menu:not(.open)')) continue;
      const csEl = getComputedStyle(el);
      if (csEl.visibility === 'hidden' || csEl.display === 'none' || parseFloat(csEl.opacity) < 0.05) continue;
      const er = el.getBoundingClientRect();
      if (er.width === 0 || er.height === 0 || er.bottom < 0 || er.top > H) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const rs = [...r.getClientRects()].filter(x => x.width > 0.5 && x.height > 0.5);
      if (!rs.length) continue;
      const anc = [];
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const cs = getComputedStyle(a);
        if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') {
          if (!a.matches('.roller-viewport,.carousel-stage,.carousel-wrap,.expand-sticky')) anc.push(a);
        }
      }
      for (const x of rs) {
        if (x.bottom < 0 || x.top > H) continue;
        if (x.left < -2 || x.right > W + 2) {
          out.push(`luar skrin (${Math.round(x.left)}..${Math.round(x.right)} / ${W}): "${n.textContent.trim().slice(0, 40)}"`);
          break;
        }
        const bad = anc.find(a => {
          const k = a.getBoundingClientRect();
          return x.left < k.left - 2 || x.right > k.right + 2 || x.top < k.top - 2 || x.bottom > k.bottom + 2;
        });
        if (bad) {
          out.push(`dipotong oleh .${bad.className || bad.tagName}: "${n.textContent.trim().slice(0, 40)}"`);
          break;
        }
      }
    }
    return [...new Set(out)];
  });

  try {
    if (mode === 'shot') {
      const dir = '/tmp/s20/shot'; fs.mkdirSync(dir, {recursive: true});
      const [w, h] = (process.env.SIZE || '1440x900').split('x').map(Number);
      const p = await openPage(w, h, process.env.CAP ? '?capture' : '', w < 700 ? {hasTouch: true, isMobile: true} : {});
      const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight);
      const Y = (process.env.YS || '0').split(',').map(v => v.endsWith('f') ? Math.round(parseFloat(v) * max) : +v);
      let i = 0;
      for (const y of Y) {
        if (process.env.CAP) await seek(p, y); else await scrollN(p, y);
        await p.screenshot({path: `${dir}/${w}-${String(i++).padStart(2, '0')}.png`});
      }
    } else if (mode === 'record') {
      const p = await openPage(1600, 1000, '?capture');
      const dir = path.join(root, 'rec'), out = path.join(dir, 'site20-60.mp4');
      fs.mkdirSync(dir, {recursive: true});
      const ff = spawn(FFMPEG, [
        '-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-',
        '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p',
        '-r', String(FPS), '-movflags', '+faststart', out
      ], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit'), H = [], S = [];
      for (let i = 0; i < N; i++) {
        const s = await seek(p, i / FPS); S.push(s);
        const d = await p.screenshot({type: 'png'}); H.push(md5(d));
        if (!ff.stdin.write(d)) await once(ff.stdin, 'drain');
        if (i % 120 === 0) console.log('bingkai', i, '/', N, JSON.stringify(s));
      }
      ff.stdin.end();
      if ((await done)[0] !== 0) throw Error('encode gagal');
      fs.writeFileSync(path.join(dir, 'frames.md5'), H.map((h, i) => `${h}  ${i}  page=${S[i].page} y=${S[i].y} moving=${S[i].moving}`).join('\n') + '\n');
      const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${v.width}x${v.height} ${v.avg_frame_rate} ${v.nb_read_frames} bingkai ${v.duration}s`);
      if (v.width !== 1600 || v.height !== 1000 || v.nb_read_frames !== String(N) || v.avg_frame_rate !== '60/1') {
        throw Error('rakaman tak padan 60fps');
      }
    } else {
      const dir = path.join(root, 'verify');
      fs.mkdirSync(dir, {recursive: true});

      // 1) Deterministic seek idempotency
      {
        const p = await openPage(1600, 1000, '?capture');
        const seen = {};
        for (const t of [4, 0, 9.5, 4, 13.9, 6.7, 9.5, 0, 6.7, 4, 13.9]) {
          await seek(p, t);
          await settle(p);
          const m = md5(await p.screenshot());
          if (seen[t] && seen[t] !== m) errs.push(`seek tak idempoten t=${t}`);
          seen[t] = m;
        }
        console.log('idempoten: 11 seek, md5 unik', new Set(Object.values(seen)).size, '/ 5');
        await p.close();
      }

      // 2) Desktop 1440x900 full section walk + interactions + Page 2
      {
        const q = await openPage(1440, 900, '');
        const checkOverflow = async (label) => {
          const ov = await q.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
          if (ov.sw > ov.iw) errs.push(`1440 limpah mendatar (${label}): ${ov.sw} > ${ov.iw}`);
        };
        const shot = async (name) => {
          await settle(q);
          await q.waitForTimeout(120);
          await q.screenshot({path: path.join(dir, `1440-${name}.png`)});
          const c = await clipped(q);
          c.forEach(x => errs.push(`1440 ${name}: ${x}`));
        };

        await scrollN(q, 0);
        await shot('01-hero');
        await checkOverflow('home-top');

        // Carousel section
        const prodY = await q.locator('#produk').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, prodY);
        await shot('02-carousel-0');
        await q.locator('#carNext').click();
        await q.waitForTimeout(350);
        const slide1Active = await q.locator('.p-slide').nth(1).evaluate(e => e.classList.contains('is-active'));
        if (!slide1Active) errs.push('1440 carousel next gagal aktifkan slide 1');
        await shot('03-carousel-1');

        // Five reasons bento
        const sebabY = await q.locator('#sebab').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, sebabY);
        await shot('04-lima-sebab');

        // Story Part 1 — Expanding wavy photo (start, mid, full)
        const c1 = await q.locator('#cerita-1').evaluate(e => ({top: e.getBoundingClientRect().top + scrollY, h: e.offsetHeight}));
        await scrollN(q, Math.round(c1.top + 40));
        await shot('05-expand-start');
        await scrollN(q, Math.round(c1.top + (c1.h - 900) * 0.55));
        await shot('06-expand-mid');
        await scrollN(q, Math.round(c1.top + (c1.h - 900) * 0.88));
        await shot('07-expand-full');

        // Story Part 2 — Full cost chips interactive
        const c2Y = await q.locator('#yuran').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, c2Y);
        await shot('08-cost-default');
        await q.locator('#costChips .chip[data-cost="repay"]').click();
        await q.waitForTimeout(260);
        const tagTop = await q.locator('#costTagTop').textContent();
        if (tagTop !== 'RM1,000 + RM45') errs.push('1440 cost chip repay tag mismatch: ' + tagTop);
        await shot('09-cost-repay');

        // Story Part 3 — Orbiting coins
        const c3Y = await q.locator('#berkembang').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, c3Y);
        await shot('10-room-grow');

        // Small tools
        const alatY = await q.locator('#alat').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, alatY);
        await shot('11-alat-kecil');

        // Real people + promise pause
        const orgY = await q.locator('#komuniti').evaluate(e => e.getBoundingClientRect().top + scrollY);
        await scrollN(q, orgY);
        await q.waitForTimeout(300);
        await q.locator('#promisePauseBtn').click();
        const paused = await q.locator('#promisePauseBtn').getAttribute('aria-pressed');
        if (paused !== 'true') errs.push('1440 promise pause button gagal');
        await shot('12-orang-sebenar');

        // Footer + motion toggle
        const maxY = await q.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        await scrollN(q, maxY);
        await shot('13-footer');
        await q.locator('#motionToggle').click();
        const mText = await q.locator('#motionStateText').textContent();
        if (mText !== 'dimatikan') errs.push('1440 motion toggle gagal: ' + mText);
        await q.locator('#motionToggle').click();

        // Switch to Page 2 ("Cara ia berfungsi")
        await q.locator('#navHowBtn').click();
        await q.waitForTimeout(250);
        const pgAttr = await q.evaluate(() => document.body.dataset.page);
        if (pgAttr !== 'how') errs.push('1440 tukar halaman Cara ia berfungsi gagal');
        await checkOverflow('how-top');
        await shot('14-how-hero');
        const howMax = await q.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        await scrollN(q, Math.round(howMax * 0.30));
        await shot('15-how-mid1');
        await scrollN(q, Math.round(howMax * 0.62));
        await shot('16-how-mid2');
        await scrollN(q, howMax);
        await shot('17-how-footer');

        console.log('1440 semakan selesai | home maxY:', maxY, '| how maxY:', howMax);
        await q.close();
      }

      // 3) Mobile 390x844
      {
        const m = await openPage(390, 844, '', {hasTouch: true, isMobile: true});
        const max = await m.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        const shot = async (name) => {
          await settle(m);
          await m.waitForTimeout(100);
          await m.screenshot({path: path.join(dir, `390-${name}.png`)});
          const c = await clipped(m);
          c.forEach(x => errs.push(`390 ${name}: ${x}`));
        };
        const ov = await m.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
        if (ov.sw > ov.iw) errs.push(`390 limpah mendatar (home): ${ov.sw} > ${ov.iw}`);

        await scrollN(m, 0); await shot('01-hero');
        for (const [id, tag] of [['#produk', '02-produk'], ['#sebab', '03-sebab'], ['#yuran', '04-cost'], ['#berkembang', '05-grow'], ['#alat', '06-alat'], ['#komuniti', '07-orang']]) {
          const y = await m.locator(id).evaluate(e => e.getBoundingClientRect().top + scrollY);
          await scrollN(m, y);
          await shot(tag);
        }
        await scrollN(m, max); await shot('08-footer');

        // Mobile drawer & switch to How
        await m.locator('#mobToggle').click();
        await m.waitForTimeout(150);
        await m.locator('#mobDrawer [data-switch-page="how"]').click();
        await m.waitForTimeout(250);
        const ovHow = await m.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
        if (ovHow.sw > ovHow.iw) errs.push(`390 limpah mendatar (how): ${ovHow.sw} > ${ovHow.iw}`);
        await shot('09-how-hero');

        console.log('390 semakan selesai | home maxY:', max);
        await m.close();
      }
    }

    if (errs.length) {
      console.error('ISU DITEMUI:\n' + errs.join('\n'));
      process.exitCode = 1;
    } else {
      console.log('SEMUA SEMAKAN LULUS — ralat konsol/halaman/HTTP: 0 | teks terpotong: 0 | limpah mendatar: 0');
    }
  } finally {
    await b.close();
    if (srv) srv.close();
  }
}

main().catch(e => { console.error(e); process.exitCode = 1; });
