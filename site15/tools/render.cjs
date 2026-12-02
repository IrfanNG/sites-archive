// node site15/tools/render.cjs shot|check|record [URL asas]
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const FFMPEG = require(path.resolve(root, '../node_modules/ffmpeg-static'));
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18765/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex'), FPS = 60, DUR = 20, N = FPS * DUR;
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--disable-partial-raster', '--disable-lcd-text', '--font-render-hinting=none', '--num-raster-threads=1', '--disable-checker-imaging', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--hide-scrollbars']});
  const errs = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (['error', 'warning'].includes(e.type())) errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'}); await p.evaluate(() => window.ready); return p;
  };
  const seek = (p, t) => p.evaluate(t => window.seek(t), t);
  const top = p => p.evaluate(() => document.scrollingElement.scrollTop);
  // tatal roda/sentuh sebenar pada halaman biasa sehingga scrollTop = y tepat
  const wheelTo = async (p, y) => { const {width, height} = p.viewportSize(); await p.mouse.move(width / 2, height / 2);
    for (let i = 0; i < 400; i++) { const d = y - await top(p); if (Math.abs(d) < .5) return; await p.mouse.wheel(0, Math.sign(d) * Math.min(Math.abs(d), 600)); await p.waitForTimeout(40); } throw Error('tak sampai ' + y + ' dari ' + await top(p)); };
  const rest = async p => { await p.mouse.move(2, 2); for (let i = 0; i < 100; i++) { if (await p.evaluate(() => window.isRest())) { await p.waitForTimeout(150); if (await p.evaluate(() => window.isRest())) return; } await p.waitForTimeout(150); } throw Error('tak rehat'); };
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s15/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0,1.5,2.5,3.5,4.5,5.5,6.5,7.5,8.5,9.5,10.5,11.5,12.5,13.5,14.5,15.5,16.5,17.5,18.5,19.5').split(',').map(Number), [w, h] = (process.env.SIZE || '1600x1000').split('x').map(Number);
      const p = await page(w, h, '?capture'); let i = 0; for (const t of T) { const s = await seek(p, t); await p.screenshot({path: `${dir}/${w}-${String(i++).padStart(2, '0')}.png`}); console.log(t, JSON.stringify(s)); }
    } else if (mode === 'stress') { // idempotensi berulang dalam halaman baharu
      const [w, h] = (process.env.SIZE || '1440x900').split('x').map(Number), ref = {}; let n = 0, bad = 0;
      for (let k = 0; k < 8; k++) { const p = await page(w, h, '?capture'); for (const t of [8, 1.2, 15, 8, 19.9, 1.2, 4, 0.8, 1.2, 2.2, 4, 3.1, 2.2, 15, 0.8, 8, 3.1, 0, 12.6, 0, 1.2]) { await seek(p, t); const m = md5(await p.screenshot()); n++; if (!ref[t]) ref[t] = m; else if (ref[t] !== m) { bad++; console.log('BEZA pusingan', k, 't', t); } } await p.close(); }
      console.log(`${w}: ${n} tangkapan, ${bad} beza`); if (bad) errs.push('tidak idempoten');
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), dir = path.join(root, 'rec'), out = path.join(dir, 'site15-60.mp4'); fs.mkdirSync(dir, {recursive: true});
      const ff = spawn(FFMPEG, ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', String(FPS), '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264', '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', String(FPS), '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit'), H = [], Y = [];
      for (let i = 0; i < N; i++) { const s = await seek(p, i / FPS); Y.push(s.y); const d = await p.screenshot({type: 'png'}); H.push(md5(d)); if (!ff.stdin.write(d)) await once(ff.stdin, 'drain'); if (i % 120 === 0) console.log('bingkai', i, 'y', s.y); }
      ff.stdin.end(); if ((await done)[0] !== 0) throw Error('encode gagal');
      const dy = Y.slice(1).map((y, i) => y - Y[i]);
      console.log('scroll px/bingkai: min', Math.min(...dy), 'maks', Math.max(...dy), '| bingkai sama berturut:', H.slice(1).filter((h, i) => h === H[i]).length, '| md5 unik', new Set(H).size);
      fs.writeFileSync(path.join(dir, 'frames.md5'), H.map((h, i) => `${h}  ${i}  y=${Y[i]}`).join('\n') + '\n');
      const s = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${s.width}x${s.height} ${s.avg_frame_rate} ${s.nb_read_frames} bingkai ${s.duration}s`);
      const mov = dy.slice(120, 1070);
      if (Y.slice(0, 91).some(Boolean) || new Set(Y.slice(1110)).size !== 1 || Math.min(...dy) < 0) throw Error('rehat/monoton gagal');
      console.log('tatal: min', Math.min(...mov), 'maks', Math.max(...mov), 'px/bingkai, jumlah', Y[N - 1], 'px');
      if (s.width !== 1600 || s.height !== 1000 || s.nb_read_frames !== String(N) || Math.abs(s.duration - DUR) > .001 || s.avg_frame_rate !== '60/1' || Math.min(...mov) < 1) throw Error('format/scroll tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      // 1) bingkai rehat rakaman (1600×1000) = halaman biasa yang ditatal roda ke y sama, md5 sama
      { const c = await page(1600, 1000, '?capture'), n = await page(1600, 1000, ''), lines = []; let ok = 0;
        const cand = []; for (let i = 180; i < N; i++) { const s = await seek(c, i / FPS); if (s.settled) cand.push([i, s.y]); }
        console.log('bingkai rehat (semua animasi masuk selesai):', cand.length, cand.length ? `${cand[0][0]}..${cand[cand.length - 1][0]}` : '');
        const pick = cand.filter((_, i) => i % Math.max(1, Math.floor(cand.length / 8)) === 0).slice(0, 9);
        for (const [i, y] of pick) { await seek(c, i / FPS); const A = await c.screenshot(); await wheelTo(n, y); await rest(n); const B = await n.screenshot(); const same = md5(A) === md5(B); ok += same; lines.push(`bingkai ${i} (t=${(i / FPS).toFixed(3)}) y=${y} rakaman ${md5(A)} biasa ${md5(B)} ${same ? 'SAMA' : 'BEZA'}`); if (!same) { fs.writeFileSync('/tmp/s15/A.png', A); fs.writeFileSync('/tmp/s15/B.png', B); } }
        // hero rehat
        await wheelTo(n, 0); await n.waitForTimeout(11000); await rest(n); const hb = await n.screenshot({path: path.join(dir, '1600-hero-rehat.png')}); await c.evaluate(() => window.seekRest(0)); const ha = await c.screenshot();
        lines.push(`hero rehat (gelang dah berhenti, bukan bingkai rakaman) capture ${md5(ha)} biasa ${md5(hb)} ${md5(ha) === md5(hb) ? 'SAMA' : 'BEZA'}`);
        console.log(lines.join('\n')); fs.writeFileSync(path.join(dir, 'rehat-md5.txt'), lines.join('\n') + '\n'); if (ok !== pick.length || !ok || md5(ha) !== md5(hb)) errs.push('bingkai rehat tak sama'); await c.close(); await n.close(); }
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture');
        const seen = {}, seq = [8, 1.2, 15, 8, 19.9, 1.2, 4, 0, 19.9, 4, 15, 8, 0];
        for (const t of seq) { await seek(p, t); const h = md5(await p.screenshot()); if (seen[t] && seen[t] !== h) { await p.screenshot({path: '/tmp/s15/idem.png'}); throw Error('seek tidak idempoten t=' + t + ' semula ' + md5(await p.screenshot()) + ' asal ' + seen[t] + ' kini ' + h); } seen[t] = h; }
        if (new Set(Object.values(seen)).size !== 6) throw Error('bingkai sama');
        console.log(`${w}: seek idempoten (6 saat, ${seq.length} lompatan)`); await p.close();
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {}), cdp = await q.context().newCDPSession(q), M = [];
        const shot = async n => { const d = await q.screenshot({path: path.join(dir, `${w}-${n}.png`)}); M.push(md5(d)); return md5(d); };
        await q.waitForTimeout(3000); await shot('1-hero');
        const g = await q.evaluate(() => { const v = document.scrollingElement, t = id => Math.round(document.querySelector(id).getBoundingClientRect().top + v.scrollTop); return {H: v.clientHeight, u: Math.min(innerWidth / 1067, innerHeight / 600), max: v.scrollHeight - v.clientHeight, p: t('#prestasi'), s: t('#siapa'), c: t('#pencapaian'), w: t('#testimoni'), e: t('#hubungi')}; });
        const y0 = await top(q);
        if (w < 700) { await cdp.send('Input.dispatchTouchEvent', {type: 'touchStart', touchPoints: [{x: 190, y: 640}]}); for (let i = 1; i <= 10; i++) { await cdp.send('Input.dispatchTouchEvent', {type: 'touchMove', touchPoints: [{x: 190, y: 640 - i * 40}]}); await q.waitForTimeout(20); } await cdp.send('Input.dispatchTouchEvent', {type: 'touchEnd', touchPoints: []}); }
        else { await q.mouse.move(w / 2, h / 2); await q.mouse.wheel(0, 400); }
        await q.waitForTimeout(1200); const y1 = await top(q); await shot('2-lepas-scroll'); if (y1 - y0 < 200 || M[0] === M[1]) throw Error('scroll halaman gagal ' + y0 + '→' + y1);
        if (await q.evaluate(() => scrollY) !== y1) throw Error('bukan tetingkap yang scroll');
        if (await q.evaluate(() => [...document.querySelectorAll('body, main')].some(e => e.getBoundingClientRect().left !== 0 || Math.abs(e.getBoundingClientRect().width - innerWidth) > .5))) throw Error('halaman tak penuh tepi ke tepi');
        const go = async (y, n) => { if (w < 700) { for (let k = 0, c; (c = await top(q)) < y && k < 60; k++) await q.evaluate(([a]) => window.scrollTo(0, a), [Math.min(y, c + 300)]); } else await wheelTo(q, y); await rest(q); await shot(n); };
        const who = g.c - g.s - g.H, stops = w < 700
          ? [[g.p, '3-prestasi'], [g.p + 640, '3b-kad'], [g.s, '4-siapa'], [g.s + who * .5, '4b-panel'], [g.s + who, '4c-panel-akhir'], [g.c, '5-pencapaian'], [g.w, '6-testimoni'], [g.w + 640, '6b-bulatan'], [g.max, '7-penutup']]
          : [[g.p + 20, '3-prestasi'], [g.p + 290, '3b-kad'], [g.s + 4, '4-siapa'], [g.s + Math.round(who * .45), '4b-panel'], [g.s + who, '4c-panel-akhir'], [g.c + 10, '5-pencapaian'], [g.w, '6-testimoni'], [g.w + Math.round(1076 * g.u), '6b-bulatan'], [g.max, '7-penutup']];
        for (const [y, n] of stops) await go(Math.round(Math.min(y, g.max)), n);
        if (new Set(M).size !== M.length) throw Error('dua tangkapan sama');
        // pautan + seret gelang
        await q.locator('.bar .brand').click(); await q.waitForTimeout(1800); if (await top(q) > 1) throw Error('jenama tak ke atas');
        const bx = await q.locator('#ring button').nth(2).boundingBox(), sl = await q.locator('#slot').boundingBox();
        await q.mouse.move(bx.x + bx.width / 2, bx.y + bx.height / 2); await q.mouse.down(); await q.mouse.move(sl.x + 20, sl.y + 20, {steps: 8}); await q.mouse.move(sl.x + sl.width / 2, sl.y + sl.height / 2, {steps: 4}); await q.mouse.up(); await q.waitForTimeout(300);
        const hint = await q.locator('#hint').textContent(); if (/Seret/.test(hint)) throw Error('seret gagal'); await shot('8-lepas-seret');
        await q.locator('.bar .btn').click(); await q.waitForTimeout(2600); if (Math.abs(await top(q) - g.e) > 2) throw Error('CTA tak ke hubungi ' + await top(q) + ' ' + g.e);
        const ov = await q.evaluate(() => [document.documentElement.scrollWidth > innerWidth, document.querySelector('#view').scrollWidth > innerWidth]); if (ov.some(Boolean)) throw Error('limpah mendatar ' + ov);
        console.log(`${w}: scroll halaman ${y0}→${y1}, ${M.length} tangkapan md5 berbeza, seret → "${hint}", CTA OK, tiada limpah`); await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n')); console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
