// node site3/shot.js  -> site3/shot-1440-carousel.png, shot-1440-detail.png, shot-390-carousel.png, shot-390-detail.png
// Prints, per shot: counter, visible caption, active thumb, and whether caption + filmstrip are inside the viewport.
const path = require('path'), os = require('os');
const { chromium } = require('playwright-core');

const CHECK = () => {
  const vis = el => { if (!el) return false; const r = el.getBoundingClientRect(), s = getComputedStyle(el);
    return r.width > 0 && r.height > 0 && r.right > 0 && r.bottom > 0 && r.left < innerWidth && r.top < innerHeight && +s.opacity > 0.5; };
  const detail = document.body.classList.contains('detail');
  const cap = detail ? document.querySelector('.cap .line.in') : document.querySelector('.ccap span.on');
  const capVisible = vis(cap) && +getComputedStyle(detail ? document.querySelector('.cap') : document.querySelector('.ccap')).opacity > .5;
  const strip = document.getElementById('strip'), onThumb = strip.querySelector('button.on');
  const sr = strip.getBoundingClientRect(), tr = onThumb.getBoundingClientRect();
  const visibleThumbs = [...strip.querySelectorAll('button')].filter(b => { const r = b.getBoundingClientRect(); return r.right > sr.left + 1 && r.left < sr.right - 1; }).length;
  return {
    mode: document.body.className,
    counter: document.querySelector('#num i:last-child').textContent + ' — ' + document.getElementById('total').textContent,
    caption: cap && cap.textContent, captionVisible: capVisible,
    capFont: getComputedStyle(detail ? document.querySelector('.cap') : document.querySelector('.ccap')).fontSize,
    stripVisible: vis(strip), activeThumb: +onThumb.dataset.i + 1,
    activeThumbInView: tr.left >= sr.left - 1 && tr.right <= sr.right + 1, thumbsInView: visibleThumbs,
    thumbSize: `${tr.width}x${tr.height}`,
  };
};

(async () => {
  const b = await chromium.launch({
    executablePath: path.join(os.homedir(), '.cache/ms-playwright/chromium_headless_shell-1234/chrome-headless-shell-linux64/chrome-headless-shell'),
    env: { ...process.env, LD_LIBRARY_PATH: path.join(os.homedir(), '.local/chromium-libs/root/usr/lib/x86_64-linux-gnu') },
  });
  for (const [w, h, detailSlide] of [[1440, 900, 3], [390, 844, 5]]) {
    const p = await b.newPage({ viewport: { width: w, height: h } });
    const errs = []; p.on('pageerror', e => errs.push(e.message));
    await p.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'networkidle', timeout: 20000 }).catch(e => console.log('goto:', e.message.split('\n')[0]));
    const broken = await p.evaluate(() => [...document.images].filter(i => i.getAttribute('src') && (!i.complete || i.naturalWidth === 0)).length);
    // carousel: glide to slide 2 so the caption/strip have changed at least once
    await p.evaluate(() => window.__gallery.glideTo(1, 700)); await p.waitForTimeout(1300);
    await p.screenshot({ path: path.join(__dirname, `shot-${w}-carousel.png`) });
    console.log(`${w}x${h} carousel`, JSON.stringify(await p.evaluate(CHECK)));
    // detail: open slide 1, then step to the target slide with the arrow key (exercises the 400ms crossfade + strip scroll)
    await p.evaluate(() => window.__gallery.open(0)); await p.waitForTimeout(1300);
    for (let k = 1; k < detailSlide; k++) { await p.keyboard.press('ArrowRight'); await p.waitForTimeout(500); }
    await p.waitForTimeout(700);
    await p.screenshot({ path: path.join(__dirname, `shot-${w}-detail.png`) });
    console.log(`${w}x${h} detail  `, JSON.stringify(await p.evaluate(CHECK)));
    console.log(`  broken images: ${broken}, js errors: ${errs.length ? errs.join('; ') : 'none'}`);
    await p.close();
  }
  await b.close();
})();
