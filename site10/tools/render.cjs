// node site10/tools/render.cjs shot|check|record [base URL]
// shot:   ?capture 1440×1080 pada masa bingkai rujukan → /tmp/s10/cmp/ (sisi-ke-sisi dengan rujukan)
// check:  tangkapan 1440×900 & 390×844, seek idempotent, interaksi sebenar, 0 ralat konsol → site10/verify/
// record: ?capture + window.seek(i/60), 600 bingkai 1600×1000 → site10/rec/site10-60.mp4 (bukan recordVideo)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os'), crypto = require('crypto');
const {spawn, execFileSync} = require('child_process'), {once} = require('events');
const root = path.resolve(__dirname, '..'), home = os.homedir(), cache = path.join(home, '.cache/ms-playwright');
const mode = process.argv[2] || 'check', url = process.argv[3] || 'http://127.0.0.1:18740/site10/';
const md5 = b => crypto.createHash('md5').update(b).digest('hex');
async function main() {
  const exe = process.env.CHROME || fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [process.env.LD_LIBRARY_PATH,
    home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].filter(Boolean).join(':')},
    args: ['--no-sandbox', '--disable-dev-shm-usage', '--force-color-profile=srgb', '--disable-checker-imaging', '--hide-scrollbars']});
  const errs = [];
  const page = async (w, h, q, opts = {}) => {
    const p = await b.newPage({viewport: {width: w, height: h}, deviceScaleFactor: 1, ...opts});
    p.on('pageerror', e => errs.push(`${w}: ${e.message}`));
    p.on('console', e => { if (e.type() === 'error' || e.type() === 'warning') errs.push(`${w} console ${e.type()}: ${e.text()}`); });
    p.on('response', r => { if (r.status() >= 400) errs.push(`${w}: ${r.url()} ${r.status()}`); });
    p.on('requestfailed', r => errs.push(`${w}: gagal ${r.url()}`));
    await p.goto(url + q, {waitUntil: 'load'});
    await p.evaluate(() => window.ready);
    if (q === '?capture') {   // pemanasan: render sekali keadaan hover/kad kecil supaya cache raster Skia stabil sebelum tangkapan
      for (const t of [7.32, 2.5, 0]) { await p.evaluate(t => window.seek(t), t); await p.screenshot(); }
    }
    return p;
  };
  try {
    if (mode === 'shot') {
      const dir = '/tmp/s10/cmp'; fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0.15,0.82,1.15,2.48,3.15,3.82,4.48,5.15,6.82,7.32').split(',').map(Number);
      const p = await page(1440, 1080, '?capture');
      for (const t of T) { await p.evaluate(t => window.seek(t), t); await p.screenshot({path: path.join(dir, `s-${t}.png`)}); }
    } else if (mode === 'record') {
      const p = await page(1600, 1000, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
      await seek(0);
      const dir = path.join(root, 'rec'); fs.mkdirSync(dir, {recursive: true});
      const out = path.join(dir, 'site10-60.mp4');
      const ff = spawn('ffmpeg', ['-v', 'error', '-y', '-f', 'image2pipe', '-framerate', '60', '-c:v', 'png', '-i', '-', '-an', '-c:v', 'libx264',
        '-preset', 'slow', '-crf', '16', '-pix_fmt', 'yuv420p', '-r', '60', '-movflags', '+faststart', out], {stdio: ['pipe', 'ignore', 'inherit']});
      const done = once(ff, 'exit');
      for (let i = 0; i < 600; i++) {
        await seek(i / 60);
        const d = await p.screenshot({type: 'png'});
        if (!ff.stdin.write(d)) await once(ff.stdin, 'drain');
        if (i % 120 === 0) console.log('bingkai', i);
      }
      ff.stdin.end();
      if ((await done)[0] !== 0) throw Error('encode gagal');
      const info = JSON.parse(execFileSync('ffprobe', ['-v', 'error', '-count_frames', '-show_streams', '-of', 'json', out])).streams[0];
      console.log(`${info.width}x${info.height} ${info.avg_frame_rate} ${info.nb_read_frames} bingkai ${info.duration}s`);
      if (info.width !== 1600 || info.height !== 1000 || info.nb_read_frames !== '600' || Math.abs(Number(info.duration) - 10) > .001 || info.avg_frame_rate !== '60/1') throw Error('format tak padan');
    } else {
      const dir = path.join(root, 'verify'); fs.mkdirSync(dir, {recursive: true});
      const T = (process.env.TIMES || '0.2,1.0,2.5,3.3,4.5,5.15,6.6,7.4,9.9').split(',').map(Number);
      for (const [w, h] of [[1440, 900], [390, 844]]) {
        const p = await page(w, h, '?capture'), seek = t => p.evaluate(t => window.seek(t), t);
        for (const t of T) { await seek(t); await p.screenshot({path: path.join(dir, `${w}-${t}.png`)}); }
        const hs = [];
        for (const t of [7.32, 1.2, 7.32, 9.9, 7.32]) { await seek(t); hs.push(md5(await p.screenshot())); }
        if (hs[0] !== hs[2] || hs[0] !== hs[4] || hs[0] === hs[1]) throw Error('seek tidak idempotent ' + hs);
        console.log(`${w}x${h}: ${T.length} tangkapan, seek idempotent (${hs[0].slice(0, 8)})`);
        await p.close();
        // interaksi sebenar (mod biasa)
        const q = await page(w, h, '', w < 700 ? {hasTouch: true, isMobile: true} : {});
        const count = () => q.locator('#cur').textContent();
        const settle = () => q.waitForTimeout(1100);
        if ((await count()) !== '01') throw Error('mula bukan 01');
        await q.locator('#next').click(); await settle();
        if ((await count()) !== '02') throw Error('next gagal: ' + await count());
        await q.locator('#prev').click(); await q.locator('#prev').click(); await settle();
        if ((await count()) !== '10') throw Error('prev/balut gagal: ' + await count());
        await q.keyboard.press('ArrowRight'); await settle();
        if ((await count()) !== '01') throw Error('kekunci gagal: ' + await count());
        // seret ke kiri ~2 item
        await q.mouse.move(w * .75, h * .45); await q.mouse.down();
        const dx = await q.evaluate(() => 225 * (innerWidth < 700 ? innerWidth * .86 / 728 : Math.min(innerWidth / 1440, innerHeight / 1080)));
        for (let k = 1; k <= 12; k++) { await q.mouse.move(w * .75 - dx * 2 * k / 12, h * .45); await q.waitForTimeout(30); }
        await q.waitForTimeout(250); await q.mouse.up(); await settle();
        const c2 = await count(); if (!['03', '04'].includes(c2)) throw Error('seret gagal: ' + c2);
        if (w > 700) {
          await q.mouse.move(w / 2, h / 2);
          for (let k = 0; k < 3; k++) { await q.mouse.wheel(0, 100); await q.waitForTimeout(40); }
          await q.waitForTimeout(1300);
          const c3 = await count(); if (Number(c3) !== (Number(c2) + 3 - 1) % 10 + 1) throw Error('roda gagal: ' + c2 + '→' + c3);
          const on = await q.evaluate(() => getComputedStyle(document.querySelector('#cursor')).opacity);
          if (Number(on) < .9) throw Error('kursor tersuai tidak muncul');
        }
        await q.screenshot({path: path.join(dir, `${w}-live.png`)});
        console.log(`${w}x${h}: interaksi sebenar OK (next, prev+balut, kekunci, seret${w > 700 ? ', roda, kursor' : ''}) → ${await count()}`);
        await q.close();
      }
    }
    if (errs.length) throw Error(errs.join('\n'));
    console.log('ralat konsol/halaman/HTTP: 0');
  } finally { await b.close(); }
}
main().catch(e => { console.error(e); process.exitCode = 1; });
