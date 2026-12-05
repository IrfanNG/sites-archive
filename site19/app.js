// Teguh (jenama fiksyen) — semua gerakan = fungsi kedudukan skrol sahaja, jadi ?capture + seek(t) sama dengan skrol biasa.
(() => {
  const html = document.documentElement, capture = new URLSearchParams(location.search).has('capture');
  if (capture) { html.classList.add('capture'); history.scrollRestoration = 'manual'; }
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v)), r3 = v => Math.round(v * 1000) / 1000;
  const set = (el, prop, v) => { if (el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } };

  const heroImg = $('.hero-img img'), hero = $('.hero'), band = $('.band'), bandIn = $('.band-in');
  const zoom = $$('.tile .ph, .card .ph, .gal .ph, .sand-ph').map(ph => ({ph, img: ph.firstElementChild}));
  const num = $('#num'), N = +num.dataset.n;

  function update() {
    const vh = innerHeight, mob = innerWidth <= 700;
    // hero: parallax perlahan
    const hb = hero.getBoundingClientRect(), hp = clamp(-hb.top / hb.height);
    set(heroImg, 'transform', hp > 0 ? `translateY(${r3(hp * hb.height * 0.22)}px) scale(${r3(1 + hp * 0.04)})` : '');
    // jalur biru laut: anjak mendatar ikut kedudukan
    if (!mob) { const bb = band.getBoundingClientRect(), bp = clamp((vh - bb.top) / (vh + bb.height)); set(bandIn, 'transform', `translateX(${r3(60 - 120 * bp)}px)`); }
    else set(bandIn, 'transform', '');
    // foto: zum 1.08 -> 1 semasa masuk skrin
    for (const z of zoom) {
      const t = z.ph.getBoundingClientRect().top, p = clamp((vh - t) / (vh * 0.85));
      set(z.img, 'transform', p < 1 ? `scale(${r3(1.08 - 0.08 * p)})` : '');
    }
    // angka 92%
    const nt = num.getBoundingClientRect().top, np = clamp((vh - nt) / (vh * 0.55));
    const v = Math.round(N * (1 - Math.pow(1 - np, 3))); if (num._v !== v) { num._v = v; num.textContent = v + '%'; }
  }

  // ---- interaksi (klik sahaja; tiada dalam rakaman)
  const EU = {6: 39, 6.5: 39.5, 7: 40, 7.5: 41, 8: 42, 8.5: 42.5, 9: 43, 9.5: 43.5, 10: 44, 11: 45};
  const CM = {6: 24.5, 6.5: 25.0, 7: 25.4, 7.5: 25.8, 8: 26.2, 8.5: 26.7, 9: 27.1, 9.5: 27.5, 10: 27.9, 11: 28.8};
  const lbl = uk => String(uk).replace('.5', '½');
  let uk = 7.5, w = 'F';
  const render = () => {
    $$('#saiz button').forEach(b => b.setAttribute('aria-pressed', String(+b.dataset.uk === uk)));
    $$('#lebar button').forEach(b => b.setAttribute('aria-pressed', String(b.dataset.w === w)));
    $('#saiz .eu').textContent = `EU ${EU[uk]} · ${CM[uk].toFixed(1)} cm`;
    $('#add').textContent = `Tambah ke troli · UK ${lbl(uk)} ${w}`;
    $$('#stok li span').forEach((s, i) => {
      const k = (i * 7 + uk * 4 + (w === 'G' ? 3 : 0)) % 5;
      s.textContent = k === 0 ? 'Habis — tempah' : k === 1 ? 'Tinggal 1' : 'Ada';
      s.className = k === 0 ? 'no' : k === 1 ? 'low' : '';
    });
  };
  $$('#saiz button').forEach(b => b.addEventListener('click', () => { uk = +b.dataset.uk; render(); }));
  $$('#lebar button').forEach(b => b.addEventListener('click', () => { w = b.dataset.w; render(); }));
  render();

  // ---- gelung
  let raf = 0; const tick = () => { raf = 0; update(); };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', onScroll);

  // ---- rakaman 14 s: rehat 0–1.2 s di atas, skrol halaju trapezium, rehat 12.8–14 s di bawah
  const T0 = 1.2, T1 = 12.8, A = .7, B = .7;
  const prog = t => {
    const L = T1 - T0, x = clamp(t - T0, 0, L), vmax = 1 / (L - A / 2 - B / 2);
    if (x <= A) return vmax * x * x / (2 * A);
    if (x <= L - B) return vmax * (A / 2 + (x - A));
    const r = L - x; return 1 - vmax * r * r / (2 * B);
  };
  let curT = 0;
  window.seek = t => { curT = t; const max = html.scrollHeight - innerHeight; window.scrollTo(0, Math.round(prog(t) * max)); update(); return window.state(); };
  window.state = () => ({t: curT, y: scrollY, max: html.scrollHeight - innerHeight, moving: capture ? (curT > T0 && curT < T1) : false});
  window.ready = (async () => {
    await document.fonts.ready;
    await Promise.all($$('img').map(i => i.complete ? i.decode().catch(() => {}) : new Promise(r => { i.onload = i.onerror = () => i.decode().catch(() => {}).then(r); })));
    update(); return true;
  })();
  update();
})();
