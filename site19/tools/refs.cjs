// node site19/tools/refs.cjs URL [URL..] -> /tmp/s19/ref/<host>-<w>.png + metrik.json (tangkapan + ukuran rujukan)
const {chromium} = require('playwright-core'), fs = require('fs'), path = require('path'), os = require('os');
const home = os.homedir(), cache = path.join(home, '.cache/ms-playwright'), out = '/tmp/s19/ref';
(async () => {
  const exe = fs.readdirSync(cache).filter(n => n.startsWith('chromium_headless_shell-')).sort().reverse()
    .map(n => path.join(cache, n, 'chrome-headless-shell-linux64/chrome-headless-shell')).find(n => fs.existsSync(n));
  const b = await chromium.launch({executablePath: exe, env: {...process.env, LD_LIBRARY_PATH: [home + '/.local/chromium-libs/root/usr/lib/x86_64-linux-gnu', home + '/.local/chrome-libs/usr/lib/x86_64-linux-gnu'].join(':')}, args: ['--no-sandbox', '--hide-scrollbars']});
  const res = fs.existsSync(out + '/metrik.json') ? JSON.parse(fs.readFileSync(out + '/metrik.json')) : {};
  for (const u of process.argv.slice(2)) {
    const tag = (process.env.TAG || '') + new URL(u).hostname.replace(/^www\./, '').split('.')[0] + (new URL(u).pathname.length > 1 ? '-' + new URL(u).pathname.split('/').filter(Boolean).pop().slice(0, 24) : '');
    for (const [w, h] of [[1440, 900], [390, 844]]) {
      const ctx = await b.newContext({viewport: {width: w, height: h}, userAgent: 'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/130.0 Safari/537.36', locale: 'en-GB'});
      const p = await ctx.newPage();
      try {
        await p.goto(u, {waitUntil: 'domcontentloaded', timeout: 45000}); await p.waitForTimeout(5000);
        // tutup banner kuki yang biasa
        for (const s of ['#onetrust-accept-btn-handler', 'button:has-text("Accept all")', 'button:has-text("Accept All")', 'button:has-text("Accept")', 'button:has-text("Agree")', '[aria-label="Close"]', 'button:has-text("Close")'])
          try { const l = p.locator(s).first(); if (await l.isVisible({timeout: 300})) await l.click({timeout: 1000}); } catch {}
        await p.waitForTimeout(800);
        const full = await p.evaluate(() => document.documentElement.scrollHeight);
        // skrol beransur untuk lazy-load, kemudian tangkap seluruh halaman (had 9000px)
        for (let y = 0; y < Math.min(full, 9000); y += 700) { await p.evaluate(y => scrollTo(0, y), y); await p.waitForTimeout(150); }
        await p.evaluate(() => scrollTo(0, 0)); await p.waitForTimeout(600);
        await p.screenshot({path: `${out}/${tag}-${w}.png`, fullPage: true, clip: {x: 0, y: 0, width: w, height: Math.min(full, 9000)}});
        const m = await p.evaluate(() => {
          const cs = e => e && getComputedStyle(e), r = e => e && e.getBoundingClientRect();
          const head = document.querySelector('header') || document.querySelector('[class*=header]');
          const pick = sel => { const e = [...document.querySelectorAll(sel)].find(e => r(e).height > 0 && e.textContent.trim()); if (!e) return null; const s = cs(e);
            return {t: e.textContent.trim().replace(/\s+/g, ' ').slice(0, 50), ff: s.fontFamily.slice(0, 60), fs: s.fontSize, fw: s.fontWeight, lh: s.lineHeight, ls: s.letterSpacing, tt: s.textTransform, c: s.color}; };
          const imgs = [...document.querySelectorAll('img')].map(i => r(i)).filter(b => b.width > 120 && b.height > 120).slice(0, 40).map(b => [Math.round(b.x), Math.round(b.y + scrollY), Math.round(b.width), Math.round(b.height)]);
          return {title: document.title, h: document.documentElement.scrollHeight, bg: cs(document.body).backgroundColor, bodyFont: cs(document.body).fontFamily.slice(0, 80), bodyFs: cs(document.body).fontSize,
            header: head && {h: Math.round(r(head).height), bg: cs(head).backgroundColor, pos: cs(head).position}, h1: pick('h1'), h2: pick('h2'), nav: pick('nav a'), btn: pick('button, .button, .btn, a[class*=button]'), price: pick('[class*=price]'), imgs};
        });
        res[`${tag}-${w}`] = m; console.log(tag, w, 'h', m.h, m.title.slice(0, 60));
      } catch (e) { console.log(tag, w, 'GAGAL', e.message.split('\n')[0]); }
      await ctx.close();
    }
    fs.writeFileSync(out + '/metrik.json', JSON.stringify(res, null, 1));
  }
  await b.close();
})();
