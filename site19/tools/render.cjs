// node site19/tools/render.cjs shot|check|record [URL asas]   (tanpa URL: pelayan statik dalaman pada folder site19)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto'), http = require('http');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check';
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), FPS = 60, DUR = 14, T0 = 1.2, T1 = 12.8, N = FPS * DUR, REST = t => t <= T0 || t >= T1;
const MIME = {'.html': 'text/html; charset=utf-8', '.css': 'text/css', '.js': 'text/javascript', '.jpg': 'image/jpeg', '.woff2': 'font/woff2', '.png': 'image/png'};
function serve() {
  const s = http.createServer((q, r) => {
    let f = path.join(root, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (f.endsWith('/')) f += 'index.html';
    if (!f.startsWith(root) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { r.writeHead(404); return r.end(); }
    r.writeHead(200, {'content-type': MIME[path.extname(f)] || 'application/octet-stream', 'cache-control': 'no-store'}); fs.createReadStream(f).pipe(r);
  });
  return new Promise(ok => s.listen(0, '127.0.0.1', () => ok(s)));
}
async function main() {
  const srv = process.argv[3] ? null : await serve(), url = process.argv[3] || `http://127.0.0.1:${srv.address().port}/`;
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--use-angle=swiftshader', '--use-gl=angle', '--enable-unsafe-swiftshader', '--disable-partial-raster', '--disable-lcd-text', '--font-render-hinting=none', '--num-raster-threads=1', '--disable-checker-imaging', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars', '--disable-gpu-rasterization', ...(process.env.XARGS ? process.env.XARGS.split(' ') : [])]});
  const errs = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (['error', 'warning'].includes(e.type())) errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'}); await p.evaluate(() => window.ready); if (!opts.hasTouch) await p.mouse.move(3, 3); return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const settle = p => p.evaluate(() => new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r))));
  const scrollN = async (p, y) => { await p.evaluate(y => scrollTo(0, y), y); await settle(p); await p.waitForTimeout(60); };
  // teks terpotong: setiap baris teks mesti dalam skrin (mendatar) dan dalam kotak nenek moyang yang overflow ≠ visible
  const clipped = p => p.evaluate(() => {
    const out = [], W = innerWidth, tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue; const el = n.parentElement; if (el.closest('script,style')) continue;
      const r = document.createRange(); r.selectNodeContents(n); const rs = [...r.getClientRects()].filter(x => x.width > 0); if (!rs.length) continue;
      const anc = []; for (let a = el; a && a !== document.body; a = a.parentElement) { const cs = getComputedStyle(a); if (cs.overflowX !== 'visible' || cs.overflowY !== 'visible') anc.push(a); }
      for (const x of rs) {
        if (x.left < -1 || x.right > W + 1) { out.push(`luar skrin: "${n.textContent.trim().slice(0, 40)}"`); break; }
        const bad = anc.find(a => { const k = a.getBoundingClientRect(); return x.left < k.left - 1 || x.right > k.right + 1 || x.top < k.top - 1 || x.bottom > k.bottom + 1; });
        if (bad) { out.push(`dipotong oleh .${bad.className || bad.tagName}: "${n.textContent.trim().slice(0, 40)}"`); break; }
      }
    }
    for (const el of document.querySelectorAll('body *')) { if (el.scrollWidth > el.clientWidth + 1 && getComputedStyle(el).overflowX === 'hidden' && el.textContent.trim() && !el.querySelector('img')) out.push('limpah dalam .' + el.className); }
    return out;
  });
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s19/shot'; fs.mkdirSync(dir, {recursive: true});
      const [w, h] = (process.env.SIZE || '1440x900').split('x').map(Number), p = await page(w, h, process.env.CAP ? '?capture' : '', w < 700 ? {hasTouch: true, isMobile: true} : {});
      const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); console.log('max', max);
      const Y = (process.env.YS || '0').split(',').map(v => v.endsWith('f') ? Math.round(parseFloat(v) * max) : +v); let i = 0;
      for (const y of Y) { if (process.env.CAP) await seek(p, y); else await scrollN(p, y); await p.screenshot({path: `${dir}/${w}-${String(i++).padStart(2, '0')}.png`}); }
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), dir = path.join(root, 'rec'), out = path.join(dir, 'site19-60.mp4'); fs.mkdirSync(dir, {recursive: true});
      const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '14', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit'), H = [], S = [];
      for (let i = 0; i < N; i++) { const s = await seek(p, i / FPS); S.push(s); const d = await p.screenshot({type: 'png'}); H.push(md5(d)); if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); if (i % 60 === 0) console.log('bingkai', i, JSON.stringify(s)); }
      ff.stdin.end(); if ((await done)[0] !== 0) throw Error('encode gagal');
      fs.writeFileSync(path.join(dir, 'frames.md5'), H.map((h, i) => `${h}  ${i}  y=${S[i].y} moving=${S[i].moving}`).join('\n') + '\n');
      const top = new Set(H.filter((_, i) => REST(i / FPS) && i / FPS < DUR / 2)), bot = new Set(H.filter((_, i) => REST(i / FPS) && i / FPS > DUR / 2));
      const mv = H.filter((_, i) => !REST(i / FPS)), dup = mv.length - new Set(mv).size;
      console.log('rehat: md5 unik atas/bawah', top.size, '/', bot.size, '| bingkai gerak', mv.length, 'unik', new Set(mv).size);
      const v = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${v.width}x${v.height} ${v.avg_frame_rate} ${v.nb_read_frames} bingkai ${v.duration}s`);
      if (top.size !== 1 || bot.size !== 1 || v.width !== 1600 || v.height !== 1000 || v.nb_read_frames !== String(N) || v.avg_frame_rate !== '60/1' || Math.abs(v.duration - DUR) > .001) throw Error('rakaman tak padan');
      if (dup) console.log('amaran: bingkai gerak berulang', dup);
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      // 1) rehat rakaman = halaman biasa (skrol roda sebenar ke bawah)
      { const c = await page(1600, 1000, '?capture'), n = await page(1600, 1000, ''), lines = [];
        let rec = fs.existsSync(path.join(root, 'rec/frames.md5')) ? fs.readFileSync(path.join(root, 'rec/frames.md5'), 'utf8').trim().split('\n') : null;
        if (rec && rec.length !== N) { console.log(`rakaman lama (${rec.length} bingkai ≠ ${N}): tidak dibanding`); rec = null; }
        const cmp = async (t, nshot, tag) => { await seek(c, t); const A = md5(await c.screenshot({path: path.join(dir, `1600-cap-${tag}.png`)})), R = rec ? rec[Math.round(t * FPS)].slice(0, 32) : '-';
          const ok = A === nshot && (R === '-' || R === A); lines.push(`${tag} t=${t} capture ${A} biasa ${nshot} rakaman ${R} ${ok ? 'SAMA' : 'BEZA'}`); if (!ok) errs.push('rehat beza ' + tag); };
        const n0 = md5(await n.screenshot({path: path.join(dir, '1600-rehat-atas.png')}));
        await cmp(0, n0, 'atas'); await cmp(T0 - 0.1, n0, 'atas');
        const max = await n.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        for (let k = 0; k < 400 && await n.evaluate(() => scrollY) < max; k++) await n.mouse.wheel(0, 400);
        await settle(n); await n.waitForTimeout(300); const n1 = md5(await n.screenshot({path: path.join(dir, '1600-rehat-bawah.png')}));
        await cmp(T1 + 0.1, n1, 'bawah'); await cmp(DUR - 1 / FPS, n1, 'bawah');
        for (const t of [3, 5.5, 8, 10.5]) { const s = await seek(c, t); await n.mouse.wheel(0, s.y - await n.evaluate(() => scrollY)); await settle(n); await n.waitForTimeout(200);
          const ny = await n.evaluate(() => scrollY); if (ny !== s.y) { await n.evaluate(y => scrollTo(0, y), s.y); await settle(n); }
          const A = md5(await c.screenshot({path: path.join(dir, `1600-tengah-${t}.png`)})), B = md5(await n.screenshot()); lines.push(`tengah t=${t} y=${s.y} ${A === B ? 'SAMA' : 'BEZA'}`); if (A !== B) errs.push('tengah beza t=' + t); }
        console.log(lines.join('\n')); fs.writeFileSync(path.join(dir, 'rehat-md5.txt'), lines.join('\n') + '\n'); await c.close(); await n.close(); }
      // 2) idempoten
      { const p = await page(1600, 1000, '?capture'), seen = {};
        for (const t of [4, 0, 9.5, 4, 13.9, 6.7, 9.5, 0, 6.7, 4, 13.9]) { await seek(p, t); const m = md5(await p.screenshot()); if (seen[t] && seen[t] !== m) errs.push(`seek tak idempoten t=${t}`); seen[t] = m; }
        console.log('idempoten: 11 seek, md5 unik', new Set(Object.values(seen)).size, '/ 5'); await p.close(); }
      // 3) tangkapan 1440 dan 390 sepanjang halaman + interaksi + teks terpotong
      for (const [w, h] of (process.env.NOSHOT ? [] : [[1440, 900], [390, 844]])) {
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {}), max = await q.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        let k = 0; const shot = async tag => q.screenshot({path: path.join(dir, `${w}-${String(k++).padStart(2, '0')}-${tag}.png`)});
        for (let y = 0; y <= max; y += Math.round(h * 0.9)) { await scrollN(q, y); await shot('y' + y); const c = await clipped(q); c.forEach(x => errs.push(`${w} y=${y} ${x}`)); }
        await scrollN(q, max); await shot('akhir');
        await q.locator('#lebar button').nth(1).scrollIntoViewIfNeeded(); await q.locator('#lebar button').nth(1).click();
        await q.locator('#saiz button[data-uk="9"]').click(); await q.waitForTimeout(150);
        const add = await q.locator('#add').textContent(), eu = await q.locator('#saiz .eu').textContent(), st = await q.locator('#stok li span').allTextContents();
        if (add !== 'Tambah ke troli · UK 9 G') errs.push(`${w} butang troli: ${add}`); if (eu !== 'EU 43 · 27.1 cm') errs.push(`${w} EU: ${eu}`);
        console.log(w, 'pilih UK 9 G ->', eu, '| stok', st.join(' / '));
        await q.locator('.info').evaluate(e => e.scrollIntoView({block: 'start'})); await settle(q); await shot('pilih-9G'); (await clipped(q)).forEach(x => errs.push(`${w} pilih ${x}`));
        if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push(`${w} limpah mendatar`);
        console.log(w, 'tinggi halaman', max + h, 'tangkapan', k); await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n')); console.log('ralat konsol/halaman/HTTP: 0 | teks terpotong: 0');
  } finally { await b.close(); if (srv) srv.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
