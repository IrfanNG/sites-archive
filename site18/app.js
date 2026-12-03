// KEBAL (jenama fiksyen) — semua gerakan = fungsi tulen scrollY (tiada masa/rAF berjadual),
// jadi ?capture + seek(t) memberi bingkai yang sama dengan skrin biasa pada kedudukan yang sama.
(() => {
  const html = document.documentElement, capture = new URLSearchParams(location.search).has('capture');
  if (capture) { html.classList.add('capture'); history.scrollRestoration = 'manual'; }
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const r3 = v => Math.round(v * 1000) / 1000;
  const smooth = x => { x = clamp(x); return x * x * (3 - 2 * x); };
  const set = (el, prop, v) => { if (el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } };

  const track = $('.bar-track'), pill = $('.float-pill');
  const rvs = $$('.rv').map(el => ({el, top: 0, start: 0}));
  const band = $('.band'), bandImg = $('.band-img');
  const best = $('.best'), strip = $('.bs-strip'), titles = $$('span', strip);
  const shots = $$('.bs-stage img'), cards = $$('.bs-card');
  const promo = $('.promo'), promoImg = $('.promo-img');
  let seg = 0, offs = [], vh = innerHeight, maxY = 0, bestTop = 0, pinLen = 0, bandTop = 0, promoTop = 0;

  const absTop = el => el.getBoundingClientRect().top + scrollY;
  const pinFor = h => Math.round(h * 2.4);
  const measure = () => {
    vh = innerHeight;
    best.style.height = (vh + pinFor(vh)) + 'px';
    rvs.forEach(r => { r.el.style.transform = ''; r.el.style.opacity = ''; r.el._transform = r.el._opacity = undefined; });
    maxY = html.scrollHeight - vh;
    rvs.forEach(r => {
      r.top = absTop(r.el);
      // elemen dalam skrin pertama: tiada animasi (bingkai rehat tanpa keadaan separa); elemen di dasar: selesai sebelum hujung skrol
      r.start = r.top < vh ? -Infinity : Math.min(r.top - vh * 0.95, maxY - vh * 0.25);
    });
    seg = track.children[4].offsetLeft - track.children[0].offsetLeft; // satu set (4 frasa)
    offs = titles.map(t => t.offsetLeft - titles[0].offsetLeft);
    bestTop = absTop(best); pinLen = pinFor(vh); bandTop = absTop(band); promoTop = absTop(promo);
  };

  const G0 = 0xd3, G1 = 0x11;
  const grey = a => { const v = Math.round(G0 + (G1 - G0) * a); return `rgb(${v},${v},${v})`; };
  const C = [.22, .5, .78], W = .17; // titik tengah peralihan slaid (pecahan jarak pin)

  function update() {
    const y = scrollY;
    // bar pengumuman: anjak ikut skrol
    set(track, 'transform', `translateX(${r3(-((y * 0.25) % seg))}px)`);
    set(pill, 'opacity', String(r3(1 - clamp(y / 160))));
    set(pill, 'visibility', y > 160 ? 'hidden' : 'visible');
    // dedah fade-up
    for (const r of rvs) {
      const p = r.start === -Infinity ? 1 : smooth((y - r.start) / (vh * 0.22));
      set(r.el, 'opacity', p >= 1 ? '' : String(r3(p)));
      set(r.el, 'transform', p >= 1 ? '' : `translateY(${r3(48 * (1 - p))}px)`);
    }
    // jalur gelap: zum ikut skrol
    const bp = clamp((y - (bandTop - vh)) / (2 * vh));
    set(bandImg, 'transform', `scale(${r3(1 + 0.18 * bp)})`);
    // paling laris: slaid digerakkan skrol semasa dipin
    const p = clamp((y - bestTop) / pinLen);
    const s = C.reduce((a, c) => a + smooth((p - c) / W + 0.5), 0);
    const k0 = Math.min(Math.floor(s), titles.length - 1), f = s - k0;
    const off = k0 + 1 < titles.length ? offs[k0] + (offs[k0 + 1] - offs[k0]) * f : offs[k0];
    set(strip, 'transform', `translateX(${r3(-off)}px)`);
    titles.forEach((t, k) => {
      const a = clamp(1 - Math.abs(s - k)), b = r3(7 * (1 - a));
      set(t, 'color', grey(a)); set(t, 'filter', b > 0.05 ? `blur(${b}px)` : '');
    });
    shots.forEach((im, k) => {
      const d = s - k;
      if (d <= -1 || d >= 1) { set(im, 'opacity', '0'); set(im, 'transform', ''); return; }
      if (d >= 0) { // keluar: mengecil ke kanan bawah + pudar
        set(im, 'opacity', String(r3(1 - d)));
        set(im, 'transform', d ? `translate(${r3(d * 38)}%,${r3(d * 30)}%) scale(${r3(1 - 0.55 * d)})` : '');
      } else { // masuk: membesar dari tengah
        const e = 1 + d;
        set(im, 'opacity', String(r3(e)));
        set(im, 'transform', `scale(${r3(0.55 + 0.45 * e)})`);
      }
    });
    cards.forEach((c, k) => {
      const a = clamp(1 - Math.abs(s - k) * 2);
      set(c, 'opacity', String(r3(a))); set(c, 'visibility', a > 0 ? 'visible' : 'hidden');
      set(c, 'transform', a < 1 ? `translateY(${r3((s - k) * -24)}px)` : '');
      c.setAttribute('aria-hidden', String(a < 0.5));
    });
    // promo: paralaks ringan
    const pp = clamp((y - (promoTop - vh)) / (vh + promo.offsetHeight));
    set(promoImg, 'transform', `translateY(${r3((pp - 0.5) * 0.16 * promo.offsetHeight)}px)`);
  }

  // ---- interaksi (klik sahaja; tak dipakai dalam rakaman)
  let cartN = 0; const cartB = $('#cartN');
  $$('.add').forEach(b => b.addEventListener('click', () => { cartB.textContent = String(++cartN); }));
  const bag = [], bN = $('#bN'), bList = $('#bList'), bTot = $('#bTot'), bSave = $('.b-save');
  const rm = v => 'RM' + v.toFixed(2);
  $$('.b-item').forEach(it => $('.sq', it).addEventListener('click', () => {
    bag.push({n: it.dataset.n, p: +it.dataset.p});
    const sum = bag.reduce((a, x) => a + x.p, 0), disc = bag.length >= 3 ? 0.9 : 1;
    bN.textContent = String(bag.length);
    bList.innerHTML = ''; bag.forEach(x => { const li = document.createElement('li'); li.innerHTML = `<span></span><span>${rm(x.p)}</span>`; li.firstChild.textContent = x.n; bList.append(li); });
    bTot.textContent = 'Jumlah ' + rm(sum * disc);
    bSave.textContent = disc < 1 ? 'Jimat 10% diguna' : `Tambah ${3 - bag.length} lagi, jimat 10%`; bSave.classList.toggle('ok', disc < 1);
  }));
  const avas = $$('.ava'), qs = $$('.bubble blockquote'); let ti = 0;
  const showT = i => { ti = (i + qs.length) % qs.length; avas.forEach((a, k) => a.classList.toggle('on', k === ti)); qs.forEach((b, k) => { b.classList.toggle('on', k === ti); b.setAttribute('aria-hidden', String(k !== ti)); }); };
  showT(0); $$('.t-nav button').forEach(b => b.addEventListener('click', () => showT(ti + +b.dataset.d)));
  avas.forEach((a, k) => a.addEventListener('click', () => showT(k)));

  // ---- gelung
  let raf = 0; const tick = () => { raf = 0; update(); };
  addEventListener('scroll', () => { if (!raf) raf = requestAnimationFrame(tick); }, {passive: true});
  addEventListener('resize', () => { measure(); update(); });

  // ---- rakaman: 14 s; rehat 0–1.5 s di atas, skrol halaju trapezium, rehat 12.5–14 s di dasar
  const D = 14, T0 = 1.5, T1 = 12.5, A = .7, B = .7;
  const prog = t => {
    const L = T1 - T0, x = clamp(t - T0, 0, L), vmax = 1 / (L - A / 2 - B / 2);
    if (x <= A) return vmax * x * x / (2 * A);
    if (x <= L - B) return vmax * (A / 2 + (x - A));
    const r = L - x; return 1 - vmax * r * r / (2 * B);
  };
  let curT = 0;
  window.seek = t => {
    curT = t; const y = Math.round(prog(clamp(t, 0, D)) * (html.scrollHeight - innerHeight));
    window.scrollTo(0, y); update();
    return window.state();
  };
  window.state = () => ({t: curT, y: scrollY, max: html.scrollHeight - innerHeight, moving: capture ? (curT > T0 && curT < T1) : false});
  window.ready = (async () => {
    await document.fonts.ready;
    await Promise.all($$('img').map(i => i.complete ? i.decode().catch(() => {}) : new Promise(r => { i.onload = i.onerror = () => i.decode().catch(() => {}).then(r); })));
    measure(); update(); return true;
  })();
  measure(); update();
})();
