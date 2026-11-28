// node site9/tools/render.cjs check|record [base URL]
// check: tangkapan skrin ?capture pada 1440×810 & 390×844, ujian seek idempotent, ujian interaksi sebenar, 0 ralat konsol.
// record: ?capture + window.seek(i/60), 960 bingkai 1600×1000 → rec/site9-60.mp4 (bukan recordVideo).
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18739/site9/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--disable-checker-imaging', '--hide-scrollbars']});
  const errs = [];
  const page = async (w, h, q) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (e.type() === 'error' || e.type() === 'warning') errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'});
    await p.waitForFunction(() => typeof window.seek === 'function');
    return p;
  };
  try {
    if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
      await seek(0);
      const dir = path.join(root, 'rec'); fs.mkdirSync(dir, {recursive: true});
      const out = path.join(dir, 'site9-60.mp4');
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264',
        '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '60', '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit');
      for (let i = 0; i < 960; i++) {
        await seek(i / 60);
        const d = await p.screenshot({type: 'png'});
        if (!ff.stdin.write(d)) await once(ff.stdin, 'drain');
        if (i % 120 === 0) console.log('bingkai', i);
      }
      ff.stdin.end();
      if ((await done)[0] !== 0) throw Error('encode gagal');
      const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${info.width}x${info.height} ${info.avg_frame_rate} ${info.nb_read_frames} bingkai ${info.duration}s`);
      if (info.width !== 1600 || info.height !== 1000 || info.nb_read_frames !== '960' || Math.abs(Number(info.duration) - 16) > .001 || info.avg_frame_rate !== '60/1') throw Error('format tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0.1,0.6,1.6,2.9,3.5,4.4,5.0,6.0,6.6,8.0,8.8,9.4,10.6,11.6,12.6,13.6,14.3,14.85,15.3,16').split(',').map(Number);
      for (const [w, h] of [[1440, 810], [390, 844]]) {
        const p = await page(w, h, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
        for (const t of T) { await seek(t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
        const hs = [];
        for (const t of [13.6, 2.0, 13.6, 9.4, 13.6]) { await seek(t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[4] || hs[0] === hs[1]) throw Error('seek tidak idempotent ' + hs);
        console.log(`${w}x${h}: ${T.length} tangkapan, seek idempotent (${hs[0].slice(0, 8)})`);
        await p.close();
        // interaksi sebenar (mod biasa)
        const q = await page(w, h, '');
        await q.waitForTimeout(4800);
        const vis = s => q.evaluate(s => { const e = document.querySelector(s); return !!e && getComputedStyle(e).visibility !== 'hidden' && +getComputedStyle(e).opacity > .5; }, s);
        const txt = s => q.locator(s).textContent();
        if (w > 700) { await q.locator('#list li:nth-child(3) button').hover(); await q.waitForTimeout(500); }
        await q.locator('#list li:nth-child(1) button').click(); await q.waitForTimeout(1400);
        if (!await vis('#bar') || (await txt('#title')) !== 'Melaka') throw Error('buka projek gagal');
        if (w > 700) { await q.mouse.move(w / 2, h / 2); await q.mouse.wheel(0, 900); }
        else { await q.locator('#stage').evaluate(() => {}); await q.mouse.move(w * .8, 500); await q.mouse.down(); await q.mouse.move(w * .1, 500, {steps: 8}); await q.mouse.up(); }
        await q.waitForTimeout(1300);
        const c1 = await txt('#count'); if (c1.startsWith('01')) throw Error('skrol jalur gagal: ' + c1);
        await q.locator('#next').click(); await q.waitForTimeout(1900);
        if ((await txt('#title')) !== 'Cameron Highlands' || !(await txt('#count')).startsWith('01')) throw Error('seterusnya gagal');
        await q.locator('#back').click(); await q.waitForTimeout(1000);
        if (!await vis('#list')) throw Error('kembali gagal');
        await q.locator('#nGrid').click(); await q.waitForTimeout(2000);
        if (!await vis('#grid')) throw Error('grid gagal');
        await q.locator('.tile').nth(9).click(); await q.waitForTimeout(1000);
        if (await q.locator('#lb').isHidden()) throw Error('lightbox gagal');
        await q.screenshot({path: path.join(dir, `${w}-live-lightbox.png`)});
        await q.locator('#lbBox').click({force: true}); await q.waitForTimeout(600);
        await q.keyboard.press('Escape'); await q.waitForTimeout(700);
        if (!await q.locator('#lb').isHidden()) throw Error('tutup lightbox gagal');
        await q.locator('#nMono').click(); await q.waitForTimeout(700);
        const f = await q.locator('.tile').first().evaluate(e => getComputedStyle(e).filter);
        if (!f.includes('grayscale(1)')) throw Error('mono gagal: ' + f);
        await q.screenshot({path: path.join(dir, `${w}-live-mono.png`)});
        await q.locator('.nv-proj').click(); await q.waitForTimeout(1200);
        if (!await vis('#list') || await vis('#grid')) throw Error('kembali ke projek gagal');
        await q.screenshot({path: path.join(dir, `${w}-live-projek.png`)});
        console.log(`${w}x${h}: interaksi sebenar OK (hover, buka, skrol, seterusnya, kembali, grid, lightbox, mono, projek)`);
        await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n'));
    console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
