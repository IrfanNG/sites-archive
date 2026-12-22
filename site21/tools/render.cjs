// node site21/tools/render.cjs check|shot|record [URL asas]
const {chromium} = require(require('path').resolve(__dirname, '../../node_modules/playwright-core'));
const fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), http = require('http');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');

const root = path.resolve(__dirname, '..');
const home = os.homedir();
const cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
const FPS = 60, DUR = 14, N = FPS * DUR;
const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.jpg': 'image/jpeg',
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
      '--force-color-profile=srgb', '--hide-scrollbars'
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
    return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));

  const clipped = p => p.evaluate(() => {
    const out = [], W = innerWidth, H = innerHeight;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement;
      if (!el || el.closest('script,style,[hidden],.reason-copy:not(.is-active)')) continue;
      const csEl = getComputedStyle(el);
      if (csEl.visibility === 'hidden' || csEl.display === 'none' || parseFloat(csEl.opacity) < 0.08) continue;
      // Check ancestor opacity
      let hiddenAnc = false;
      for (let a = el.parentElement; a && a !== document.body; a = a.parentElement) {
        const ca = getComputedStyle(a);
        if (ca.display === 'none' || ca.visibility === 'hidden' || parseFloat(ca.opacity) < 0.08) { hiddenAnc = true; break; }
      }
      if (hiddenAnc) continue;
      const er = el.getBoundingClientRect();
      if (er.width === 0 || er.height === 0 || er.bottom < 0 || er.top > H) continue;
      const r = document.createRange();
      r.selectNodeContents(n);
      const rs = [...r.getClientRects()].filter(x => x.width > 0.5 && x.height > 0.5);
      for (const x of rs) {
        if (x.bottom < 0 || x.top > H) continue;
        if (x.left < -2 || x.right > W + 2) {
          out.push(`luar skrin (${Math.round(x.left)}..${Math.round(x.right)} / ${W}): "${n.textContent.trim().slice(0, 40)}"`);
          break;
        }
      }
    }
    return [...new Set(out)];
  });

  try {
    if (mode === 'record') {
      const p = await openPage(1600, 1000, '?capture');
      const dir = path.join(root, 'rec'), out = path.join(dir, 'site21-60.mp4');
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
      fs.writeFileSync(path.join(dir, 'frames.md5'), H.map((h, i) => `${h}  ${i}  y=${S[i].y} g=${S[i].guests}`).join('\n') + '\n');
      const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${v.width}x${v.height} ${v.avg_frame_rate} ${v.nb_read_frames} bingkai ${v.duration}s`);
      if (v.width !== 1600 || v.height !== 1000 || v.nb_read_frames !== String(N) || v.avg_frame_rate !== '60/1') {
        throw Error('rakaman tak padan 60fps');
      }
    } else {
      const dir = path.join(root, 'verify');
      fs.mkdirSync(dir, {recursive: true});

      // 1) Desktop 1440x900 visual beats across full choreography
      {
        const q = await openPage(1440, 900, '?capture');
        const ov = await q.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
        if (ov.sw > ov.iw) errs.push(`1440 limpah mendatar: ${ov.sw} > ${ov.iw}`);

        const beats = [
          [1.4,  '01-hero'],
          [2.8,  '02-reasons-step1'],
          [3.6,  '03-reasons-step2'],
          [4.5,  '04-reasons-step3'],
          [4.88, '05-portal-dot'],
          [6.1,  '06-dark-60'],
          [8.9,  '07-dark-160'],
          [10.7, '08-halftone-wipe'],
          [13.4, '09-footer-final']
        ];
        for (const [t, tag] of beats) {
          await seek(q, t);
          await settle(q);
          await q.screenshot({path: path.join(dir, `1440-${tag}.png`)});
          const c = await clipped(q);
          c.forEach(x => errs.push(`1440 ${tag}: ${x}`));
        }
        await q.close();
      }

      // 2) Live Interactive Tests (1440x900 normal mode)
      {
        const q = await openPage(1440, 900, '');
        await q.waitForTimeout(1050);
        // Click Cetakan tab in dark section
        await q.locator('#scenarioTabs .sc-tab[data-sc="cetakan"]').scrollIntoViewIfNeeded();
        await q.locator('#scenarioTabs .sc-tab[data-sc="cetakan"]').click();
        await q.waitForTimeout(150);
        const nameA = await q.locator('#optAName').textContent();
        if (nameA !== 'Cetakan Ofset') errs.push('Tab Cetakan gagal: ' + nameA);

        // Click Penghantaran tab & drag slider to 100
        await q.locator('#scenarioTabs .sc-tab[data-sc="kurier"]').click();
        await q.locator('#calcSlider').fill('100');
        await q.locator('#calcSlider').dispatchEvent('input');
        await q.waitForTimeout(150);
        const verd = await q.locator('#verdictTitle').textContent();
        if (!verd.includes('Pakej Pukal jimat RM240')) errs.push('Kiraan Penghantaran salah: ' + verd);
        await q.screenshot({path: path.join(dir, '1440-10-interactive-kurier.png')});
        console.log('Interaktif LULUS:', nameA, '|', verd);
        await q.close();
      }

      // 3) Mobile 390x844
      {
        const m = await openPage(390, 844, '?capture', {hasTouch: true, isMobile: true});
        const ov = await m.evaluate(() => ({sw: document.documentElement.scrollWidth, iw: innerWidth}));
        if (ov.sw > ov.iw) errs.push(`390 limpah mendatar: ${ov.sw} > ${ov.iw}`);

        for (const [t, tag] of [[1.4, '01-hero'], [4.5, '02-reasons'], [8.9, '03-dark'], [13.4, '04-footer']]) {
          await seek(m, t);
          await settle(m);
          await m.screenshot({path: path.join(dir, `390-${tag}.png`)});
          const c = await clipped(m);
          c.forEach(x => errs.push(`390 ${tag}: ${x}`));
        }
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
