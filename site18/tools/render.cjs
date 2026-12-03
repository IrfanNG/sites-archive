// node site18/tools/render.cjs shot|check|record [URL asas]
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18770/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), FPS = 60, DUR = 14, T0 = 1.5, T1 = 12.5, N = FPS * DUR, REST = t => t <= T0 || t >= T1;
async function main() {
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
  // teks terpotong: limpah dalam elemen ber-overflow, atau terkeluar dari viewport secara mendatar ([data-clip] dikecualikan: marquee/jalur tajuk)
  const clipped = p => p.evaluate(() => {
    const out = [], W = document.documentElement.clientWidth;
    const tw = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    for (let n; (n = tw.nextNode());) {
      if (!n.textContent.trim()) continue;
      const el = n.parentElement; if (el.closest('[data-clip],.defs,script,.vh,[aria-hidden="true"]')) continue;
      const cs = getComputedStyle(el); if (cs.visibility === 'hidden' || cs.display === 'none') continue;
      const rg = document.createRange(); rg.selectNodeContents(n); const rs = [...rg.getClientRects()]; if (!rs.length) continue;
      const L = Math.min(...rs.map(r => r.left)), R = Math.max(...rs.map(r => r.right)), T = Math.min(...rs.map(r => r.top)), B = Math.max(...rs.map(r => r.bottom));
      if (L < -0.5 || R > W + 0.5) { out.push(`luar viewport: "${n.textContent.trim().slice(0, 40)}"`); continue; }
      for (let a = el; a && a !== document.body; a = a.parentElement) {
        const s = getComputedStyle(a); if (s.overflow === 'visible' && s.overflowX === 'visible' && s.overflowY === 'visible' && s.textOverflow !== 'ellipsis') continue;
        const ar = a.getBoundingClientRect();
        if (L < ar.left - 0.5 || R > ar.right + 0.5 || T < ar.top - 0.5 || B > ar.bottom + 0.5) { out.push(`terpotong oleh <${a.tagName.toLowerCase()}.${a.className}>: "${n.textContent.trim().slice(0, 40)}"`); break; }
      }
    }
    for (const el of document.querySelectorAll('input')) if (el.scrollWidth > el.clientWidth + 1) out.push('input limpah ' + el.id);
    return out;
  });
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s18/shot'; fs.mkdirSync(dir, {recursive: true});
      const [w, h] = (process.env.SIZE || '1440x900').split('x').map(Number), p = await page(w, h, process.env.CAP ? '?capture' : '', w < 700 ? {hasTouch: true, isMobile: true} : {});
      const max = await p.evaluate(() => document.documentElement.scrollHeight - innerHeight); console.log('max', max);
      const Y = process.env.YEXPR ? await p.evaluate(process.env.YEXPR) : (process.env.YS || '0').split(',').map(v => v.endsWith('f') ? Math.round(parseFloat(v) * max) : +v); let i = 0;
      for (const y of Y) { if (process.env.CAP) await seek(p, y); else await scrollN(p, y); await p.screenshot({path: `${dir}/${w}-${String(i++).padStart(2, '0')}.png`}); }
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), dir = path.join(root, 'rec'), out = path.join(dir, 'site18-60.mp4'); fs.mkdirSync(dir, {recursive: true});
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
      // 1) rehat rakaman = halaman biasa (skrol roda sebenar ke bawah, bukan scrollTo)
      { const c = await page(1600, 1000, '?capture'), n = await page(1600, 1000, ''), lines = [];
        let rec = fs.existsSync(path.join(root, 'rec/frames.md5')) ? fs.readFileSync(path.join(root, 'rec/frames.md5'), 'utf8').trim().split('\n') : null;
        if (rec && rec.length !== N) { console.log(`rakaman lama (${rec.length} bingkai ≠ ${N}): tidak dibanding`); rec = null; }
        const cmp = async (t, nshot, tag) => { await seek(c, t); const A = md5(await c.screenshot({path: path.join(dir, `1600-cap-${tag}.png`)})), R = rec ? rec[Math.round(t * FPS)].slice(0, 32) : '-';
          const ok = A === nshot && (R === '-' || R === A); lines.push(`${tag} t=${t} capture ${A} biasa ${nshot} rakaman ${R} ${ok ? 'SAMA' : 'BEZA'}`); if (!ok) errs.push('rehat beza ' + tag); };
        await n.mouse.move(3, 3); const n0 = md5(await n.screenshot({path: path.join(dir, '1600-rehat-atas.png')}));
        for (const t of [0, 0.75, T0]) await cmp(t, n0, 'atas');
        const max = await n.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        for (let k = 0; k < 600 && await n.evaluate(() => scrollY) < max; k++) await n.mouse.wheel(0, 400);
        await settle(n); await n.waitForTimeout(300); const n1 = md5(await n.screenshot({path: path.join(dir, '1600-rehat-bawah.png')}));
        for (const t of [T1, 13.2, DUR - 1 / FPS]) await cmp(t, n1, 'bawah');
        // titik tengah: halaman biasa di y yang sama dengan bingkai bergerak (semua gerakan ikut kedudukan)
        for (const t of [3.1, 5.4, 6.6, 7.4, 9.9]) { const s = await seek(c, t); await n.mouse.wheel(0, s.y - await n.evaluate(() => scrollY)); await settle(n); await n.waitForTimeout(200);
          const ny = await n.evaluate(() => scrollY); if (ny !== s.y) { await n.evaluate(y => scrollTo(0, y), s.y); await settle(n); }
          const A = md5(await c.screenshot({path: path.join(dir, `1600-tengah-${t}.png`)})), B = md5(await n.screenshot()); lines.push(`tengah t=${t} y=${s.y} ${A === B ? 'SAMA' : 'BEZA'}`); if (A !== B) errs.push('tengah beza t=' + t); }
        console.log(lines.join('\n')); fs.writeFileSync(path.join(dir, 'rehat-md5.txt'), lines.join('\n') + '\n'); await c.close(); await n.close(); }
      // 2) idempoten
      { const p = await page(1600, 1000, '?capture'), seen = {};
        for (const t of [5, 0, 7, 5, 13.9, 8.7, 7, 0, 8.7, 5, 13.9]) { await seek(p, t); const m = md5(await p.screenshot()); if (seen[t] && seen[t] !== m) errs.push(`seek tak idempoten t=${t}`); seen[t] = m; }
        console.log('idempoten: 11 seek, md5 unik', new Set(Object.values(seen)).size, '/ 5'); await p.close(); }
      // 3) tangkapan 1440 dan 390 sepanjang halaman + teks terpotong + interaksi
      for (const [w, h] of (process.env.NOSHOT ? [] : [[1440, 900], [390, 844]])) {
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {}), max = await q.evaluate(() => document.documentElement.scrollHeight - innerHeight);
        let k = 0, nclip = 0; const shot = async tag => q.screenshot({path: path.join(dir, `${w}-${String(k++).padStart(2, '0')}-${tag}.png`)});
        const chk = async () => { for (const m of await clipped(q)) { const e = `${w} @${await q.evaluate(() => scrollY)} ${m}`; if (!errs.includes(e)) { errs.push(e); nclip++; } } };
        for (let y = 0; y <= max; y += Math.round(h * 0.9)) { await scrollN(q, y); await chk(); await shot('y' + y); }
        await scrollN(q, max); await chk(); await shot('akhir');
        // slaid paling laris: semak setiap slaid ketika aktif
        const bt = await q.evaluate(() => document.querySelector('.best').getBoundingClientRect().top + scrollY), pin = await q.evaluate(() => Math.round(innerHeight * 2.4));
        for (const [i, f] of [0.05, 0.36, 0.64, 0.95].entries()) { await scrollN(q, Math.round(bt + f * pin)); await chk(); await shot('laris' + i);
          const on = await q.evaluate(() => [...document.querySelectorAll('.bs-card')].findIndex(c => getComputedStyle(c).opacity === '1')); if (on !== i) errs.push(`${w} slaid laris ${i} aktif=${on}`); }
        await q.locator('.bs-card .add').first().evaluate(b => b.click()); if (await q.locator('#cartN').textContent() !== '1') errs.push(w + ' troli tak bertambah');
        const nb = q.locator('.t-nav button').nth(1); await nb.scrollIntoViewIfNeeded(); await nb.click(); await q.waitForTimeout(500);
        if (await q.locator('.ava').nth(1).evaluate(a => a.classList.contains('on')) !== true) errs.push(w + ' testimoni tak bertukar');
        await q.locator('#testimoni').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 40)); await settle(q); await chk(); await shot('testi2');
        for (let i = 0; i < 3; i++) { const sq = q.locator('.b-item .sq').nth(i); await sq.scrollIntoViewIfNeeded(); await sq.click(); }
        const bn = await q.locator('#bN').textContent(), tot = await q.locator('#bTot').textContent();
        if (bn !== '3' || tot !== 'Jumlah RM128.70') errs.push(`${w} bundle ${bn} ${tot}`);
        await q.locator('.b-panel').evaluate(e => scrollTo(0, e.getBoundingClientRect().top + scrollY - 120)); await settle(q); await chk(); await shot('bundle');
        if (await q.evaluate(() => document.documentElement.scrollWidth > innerWidth)) errs.push(`${w} limpah mendatar`);
        console.log(w, 'tinggi halaman', max + h, 'tangkapan', k, 'teks terpotong', nclip); await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n')); console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
