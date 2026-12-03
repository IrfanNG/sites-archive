// Studio Kertas (studio fiksyen) — semua gerakan = fungsi kedudukan skrol sahaja, jadi ?capture + seek(t) sama dengan skrin biasa.
(() => {
  const html = document.documentElement, capture = new URLSearchParams(location.search).has('capture');
  if (capture) { html.classList.add('capture'); history.scrollRestoration = 'manual'; }
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const r3 = v => Math.round(v * 1000) / 1000;
  const set = (el, prop, v) => { if (el['_' + prop] !== v) { el['_' + prop] = v; el.style[prop] = v; } };

  // ---- dedah aksara: pecah tajuk kepada perkataan > aksara
  const reveals = $$('.reveal').map(h => {
    const chars = [], words = [];
    const walk = (node, grey) => {
      for (const n of [...node.childNodes]) {
        if (n.nodeType === 3) {
          const frag = document.createDocumentFragment();
          n.textContent.split(/(\s+)/).forEach(part => {
            if (!part) return;
            if (/^\s+$/.test(part)) { frag.append(' '); return; }
            const w = document.createElement('span'); w.className = 'w'; w._c = [];
            for (const ch of part) { const c = document.createElement('span'); c.textContent = ch; w.append(c); if (!grey) { w._c.push(chars.length); chars.push(c); } }
            words.push(w); frag.append(w);
          });
          n.replaceWith(frag);
        } else walk(n, grey || n.classList.contains('l2'));
      }
    };
    h.setAttribute('aria-label', h.textContent.replace(/\s+/g, ' ').trim());
    walk(h, false);
    $$('span', h).forEach(s => s.setAttribute('aria-hidden', 'true'));
    return {h, chars, words, k: h.classList.contains('cta-h') ? 21 : 55};
  });
  const G = 108;
  const mix = w => { const v = Math.round(G + (255 - G) * w); return `rgb(${v},${v},${v})`; };

  const stack = $('#stack'), cards = $$('.card', stack);
  const T = [.036, .099, .155, .23], YV = [.08, .114, .142], S = [.63, .73, .84];
  const awards = $('.awards'), layers = $$('.aw-layer'), filt = $$('.defs filter feGaussianBlur');
  const CUT = [.34, .62, .84], HW = .035;
  const faqs = $$('.faq details'), fan = $('#fan'), fl = $('.fl', fan), fr = $('.fr', fan);
  let pitch = 0, ch = 0;
  const measure = () => {
    ch = cards[0].querySelector('img').getBoundingClientRect().height;
    pitch = innerWidth <= 700 ? ch + 64 : ch * 471 / 432;
    cards.forEach((c, i) => { c.style.top = r3(i * pitch) + 'px'; c.style.zIndex = i + 1; });
  };

  function update() {
    const vh = innerHeight, u = innerWidth / 1440;
    // tajuk
    for (const R of reveals) {
      const top = R.h.getBoundingClientRect().top;
      const n = clamp((0.97 * vh - top) / (0.93 * vh)) * R.k;
      R.chars.forEach((c, i) => set(c, 'color', mix(clamp(n - i))));
      const eb = 7 * clamp((top - 0.78 * vh) / (0.2 * vh));
      for (const w of R.words) {
        const wh = w._c.length ? w._c.reduce((a, i) => a + clamp(n - i), 0) / w._c.length : 0;
        const b = r3(eb * (1 - wh));
        set(w, 'filter', b > 0.05 ? `blur(${b}px)` : '');
      }
    }
    // kad projek bertindan
    const st = stack.getBoundingClientRect().top, n = cards.length;
    const y = i => st + i * pitch, rel = Math.min(0, y(n - 1) - T[n - 1] * vh);
    cards.forEach((c, i) => {
      if (i === n - 1) { set(c, 'transform', ''); return; }
      const yi = y(i), p = clamp((T[i] * vh - yi) / pitch);
      const top = Math.max(yi, T[i] * vh + rel) + (YV[i] - T[i]) * vh * p;
      const s = 1 - (1 - S[i]) * p;
      set(c, 'transform', p > 0 || top !== yi ? `translateY(${r3(top - yi)}px) scale(${r3(s)})` : '');
    });
    // anugerah
    const ar = awards.getBoundingClientRect(), q = clamp(-ar.top / (ar.height - vh));
    layers.forEach((L, k) => {
      const img = L.firstElementChild;
      if (k === 0) { set(L, 'opacity', '1'); }
      const f = k ? clamp((q - (CUT[k - 1] - HW)) / (2 * HW)) : 1;
      if (k) set(L, 'opacity', String(r3(f)));
      const fout = k < CUT.length ? clamp((q - (CUT[k] - HW)) / (2 * HW)) : 0;
      // gerak & kabur mendatar hanya semasa silang-pudar
      const inMove = k && f > 0 && f < 1, outMove = fout > 0 && fout < 1;
      const amt = inMove ? Math.sin(Math.PI * f) : outMove ? Math.sin(Math.PI * fout) : 0;
      const dx = inMove ? (1 - f) * 3 : outMove ? -fout * 3 : 0;
      if (amt > 0.001) { filt[k].setAttribute('stdDeviation', `${r3(34 * u * amt)} 0`); set(img, 'filter', `url(#hb${k})`); }
      else { filt[k].setAttribute('stdDeviation', '0 0'); set(img, 'filter', ''); }
      set(img, 'transform', dx ? `translateX(${r3(dx)}%)` : '');
    });
    // soalan lazim pudar masuk
    faqs.forEach(d => set(d, 'opacity', String(r3(clamp((vh - d.getBoundingClientRect().top) / (0.22 * vh))))));
    // kipas
    const ft = fan.getBoundingClientRect().top, f = clamp((vh - ft) / vh);
    const sh = r3(30 + 43 * f), rot = r3(3 + 8 * f);
    set(fl, 'transform', `translateX(-${sh}%) rotate(-${rot}deg)`);
    set(fr, 'transform', `translateX(${sh}%) rotate(${rot}deg)`);
  }

  // ---- interaksi biasa (klik sahaja; tak dipakai dalam rakaman)
  const tw = $('#testi'), avas = $$('.t-ava img', tw), qs = $$('blockquote', tw), tnum = $('.t-num', tw); let ti = 0;
  const showT = i => { ti = (i + qs.length) % qs.length; avas.forEach((a, k) => a.classList.toggle('on', k === ti)); qs.forEach((b, k) => { b.classList.toggle('on', k === ti); b.setAttribute('aria-hidden', String(k !== ti)); }); tnum.textContent = '/0' + (ti + 1); };
  showT(0); $$('.t-nav button', tw).forEach(b => b.addEventListener('click', () => showT(ti + +b.dataset.d)));
  const tg = $('#toggle'), fmt = v => 'RM' + Math.round(v).toLocaleString('en-MY');
  $$('button', tg).forEach(b => b.addEventListener('click', () => {
    $$('button', tg).forEach(x => x.setAttribute('aria-pressed', String(x === b)));
    $$('.amt b').forEach(p => { p.textContent = fmt(p.dataset.p * b.dataset.m); });
  }));

  // ---- gelung
  let raf = 0; const tick = () => { raf = 0; update(); };
  const onScroll = () => { if (!raf) raf = requestAnimationFrame(tick); };
  addEventListener('scroll', onScroll, {passive: true});
  addEventListener('resize', () => { measure(); onScroll(); });

  // ---- rakaman: 20 s; rehat 0–1.5 s di atas, skrol trapezium halaju (17 s, puncak ≈0.061 halaman/s ≈ 61 % versi 12 s), rehat 18.5–20 s di bawah
  const D = 20, T0 = 1.5, T1 = 18.5, A = .6, B = .6;
  const prog = t => { // 0..1 jarak, halaju trapezium
    const L = T1 - T0, x = clamp(t - T0, 0, L), vmax = 1 / (L - A / 2 - B / 2);
    if (x <= A) return vmax * x * x / (2 * A);
    if (x <= L - B) return vmax * (A / 2 + (x - A));
    const r = L - x; return 1 - vmax * r * r / (2 * B);
  };
  let curT = 0;
  window.seek = t => {
    curT = t; const max = html.scrollHeight - innerHeight, y = Math.round(prog(t) * max);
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
