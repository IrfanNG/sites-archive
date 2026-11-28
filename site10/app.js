/* Arca Nusa — galeri cincin berpintal. Ukuran dari ref-gallerytwist (lihat notes/NOTES.md). */
(() => {
  'use strict';
  const PHOTOS = [
    ['media/g01.jpg', 'Masjid Selat Melaka ketika senja, Pulau Melaka'],
    ['media/g02.jpg', 'Laman Masjid Negara pada waktu biru, Kuala Lumpur'],
    ['media/g03.jpg', 'Jambatan Langit Langkawi melengkung di puncak Gunung Mat Cincang'],
    ['media/g04.jpg', 'Belon udara panas di atas Tasik Putrajaya ketika matahari terbit'],
    ['media/g05.jpg', 'Kubah dalaman Masjid Tuanku Mizan Zainal Abidin, Putrajaya'],
    ['media/g06.jpg', 'Jambatan Seri Wawasan bercahaya hijau pada waktu malam, Putrajaya'],
    ['media/g07.jpg', 'Masjid Tuanku Mizan Zainal Abidin terpantul di Tasik Putrajaya'],
    ['media/g08.jpg', 'Tangga warna-warni Batu Caves, Selangor'],
    ['media/g09.jpg', 'Siling kubah merah jambu Masjid Putra, Putrajaya'],
    ['media/g10.jpg', 'Masjid Bandaraya Kota Kinabalu dan pantulannya, Sabah'],
  ];
  const N = PHOTOS.length, CX = 720, CY = 487.5;
  const CAPTURE = new URLSearchParams(location.search).has('capture');
  const RATE = 8.4;        // kejaran eksponen / s (≈0.13 per bingkai 60fps)
  const DRAG_PX = 225;     // px komposisi seretan = 1 item

  /* ---- laluan salinan A (koordinat komposisi 1440×1080) ----
     [d, x, y, skala, putaran°, skewX°, kecerahan, kabur px skrin, kelegapan] */
  const FRONT = [   // d ∈ [-5, 0]: baris atas → timbunan kiri → hero
    [-5, 700, 183, .19, 1.2, 0, .55, .7, .95],
    [-4, 529, 208, .19, 1.5, 0, .58, .6, 1],
    [-3, 372, 246, .20, 1.5, 0, .62, .5, 1],
    [-2, 329, 354, .45, 1.5, 0, .74, 0, 1],
    [-1, 348, 410, .474, 1, 0, .84, 0, 1],
    [-.5, 490, 447, .71, .5, 0, .93, 0, 1],
    [0, 720, 487.5, 1, 0, 0, 1, 0, 1],
  ];
  const TWIST = [   // d ∈ [2.5, 5]: gugus condong kanan-atas → baris atas
    [2.5, 1088, 150, .25, -1, -26, .5, 1.1, 0],
    [3, 1030, 140, .26, -1, -22, .55, 1, .5],
    [4, 880, 150, .22, 0, -12, .55, .8, .72],
    [5, 700, 183, .19, 1.2, 0, .55, .7, .95],
  ];
  // PCHIP (Hermite monoton) per lajur — licin tanpa lajak
  function pchip(keys) {
    const xs = keys.map(k => k[0]), cols = keys[0].length - 1, n = xs.length;
    const tang = [];
    for (let c = 1; c <= cols; c++) {
      const ys = keys.map(k => k[c]), h = [], dl = [], m = new Array(n);
      for (let i = 0; i < n - 1; i++) { h[i] = xs[i + 1] - xs[i]; dl[i] = (ys[i + 1] - ys[i]) / h[i]; }
      m[0] = dl[0]; m[n - 1] = dl[n - 2];
      for (let i = 1; i < n - 1; i++) {
        if (dl[i - 1] * dl[i] <= 0) m[i] = 0;
        else { const w1 = 2 * h[i] + h[i - 1], w2 = h[i] + 2 * h[i - 1]; m[i] = (w1 + w2) / (w1 / dl[i - 1] + w2 / dl[i]); }
      }
      tang.push(m);
    }
    return d => {
      let i = 0; while (i < n - 2 && d > xs[i + 1]) i++;
      const h = xs[i + 1] - xs[i], t = Math.min(1, Math.max(0, (d - xs[i]) / h)), t2 = t * t, t3 = t2 * t;
      const out = new Array(cols);
      for (let c = 0; c < cols; c++) {
        const y0 = keys[i][c + 1], y1 = keys[i + 1][c + 1], m0 = tang[c][i] * h, m1 = tang[c][i + 1] * h;
        out[c] = (2 * t3 - 3 * t2 + 1) * y0 + (t3 - 2 * t2 + t) * m0 + (-2 * t3 + 3 * t2) * y1 + (t3 - t2) * m1;
      }
      return out;
    };
  }
  const fFront = pchip(FRONT), fTwist = pchip(TWIST);
  const sstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
  // salinan A pada d ∈ [-5,5); kawasan (0,2.5) tersembunyi dan mengikut cermin (supaya bertindih dengan B)
  function trackA(d) {
    if (d <= 0) return fFront(d);
    if (d >= 2.5) return fTwist(d);
    const p = fFront(-d); p[0] = 2 * CX - p[0]; p[1] = 2 * CY - p[1]; p[7] = 0; return p;
  }
  // salinan B = putaran 180° salinan A pada -d; baris bawah lebih malap & kabur
  function trackB(d) {
    const p = trackA(-d); p[0] = 2 * CX - p[0]; p[1] = 2 * CY - p[1];
    const bump = d > 0 && d < 3 ? Math.sin(Math.PI * Math.min(1, Math.max(0, (d - .6) / 2.2))) : 0;
    p[1] += 62 * bump; p[3] += 2.5 * bump;
    const back = sstep(2, 3.2, Math.abs(d));
    p[5] *= 1 - .12 * back; p[6] += 1.2 * back; p[7] *= 1 - .08 * back;
    return p;
  }
  const wrap = d => { d = ((d + N / 2) % N + N) % N - N / 2; return d; };

  /* ---- DOM ---- */
  const $ = s => document.querySelector(s);
  const stage = $('#stage'), comp = $('#comp'), ring = $('#ring'), nav = $('#nav'), curEl = $('#cur'), cursor = $('#cursor');
  const btnPrev = $('#prev'), btnNext = $('#next');
  $('#tot').textContent = String(N).padStart(2, '0');
  const cards = [];
  PHOTOS.forEach(([src, alt], i) => {
    for (const copy of ['a', 'b']) {
      const f = document.createElement('figure');
      f.className = 'card';
      if (copy === 'b') f.setAttribute('aria-hidden', 'true');
      const img = new Image(); img.src = src; img.alt = copy === 'a' ? alt : ''; img.decoding = 'async'; img.draggable = false;
      img.width = 728; img.height = 485;
      f.appendChild(img);
      const brs = ['tl', 'tr', 'bl', 'bf'].map(k => { const b = document.createElement('i'); b.className = 'br ' + k; f.appendChild(b); return b; });
      ring.appendChild(f);
      cards.push({ i, copy, el: f, brs, last: {} });
    }
  });

  /* ---- susun atur ---- */
  let W = 0, H = 0, U = 1, OX = 0, OY = 0, mobile = false;
  function layout() {
    W = innerWidth; H = innerHeight; mobile = W < 700;
    if (mobile) { U = W * .86 / 728; OX = W / 2 - CX * U; OY = H * .43 - CY * U; }
    else { U = Math.min(W / 1440, H / 1080); OX = (W - 1440 * U) / 2; OY = (H - 1080 * U) / 2; }
    comp.style.transform = `translate(${OX}px,${OY}px) scale(${U})`;
    const ns = mobile ? 1 : Math.min(1, Math.max(.8, U));
    const ny = mobile ? H - 58 - (parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--sab')) || 0) : OY + 987 * U;
    nav.style.top = ny + 'px';
    nav.style.transform = `translate(-50%,-50%) scale(${ns})`;
    for (const c of cards) c.last = {};
    render(pos, true);
  }
  const toScreen = (x, y) => [OX + x * U, OY + y * U];

  /* ---- lukis ---- */
  let pos = 0, target = 0, shownIdx = -1;
  function setStyle(c, key, val) { if (c.last[key] !== val) { c.last[key] = val; c.el.style[key] = val; } }
  function render(p) {
    for (const c of cards) {
      const d = wrap(c.i - p);
      const v = c.copy === 'a' ? trackA(d) : trackB(d);
      let op = v[7];
      if (c.copy === 'a' && d > 0 && d < 2.5) op = 0;
      if (c.copy === 'b' && d < 0 && d > -2.5) op = 0;
      if (c.copy === 'a' && d > 0 && d < .02) op = 0;
      const [x, y, s, rz, sk, br, bl] = v;
      setStyle(c, 'transform', `translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${rz.toFixed(3)}deg) skewX(${sk.toFixed(3)}deg) scale(${s.toFixed(4)})`);
      setStyle(c, 'opacity', op.toFixed(3));
      setStyle(c, 'visibility', op < .004 ? 'hidden' : 'visible');
      const blur = bl > .05 ? ` blur(${(bl / (s * U)).toFixed(2)}px)` : '';
      setStyle(c, 'filter', br < .999 || blur ? `brightness(${br.toFixed(3)})${blur}` : 'none');
      const ad = Math.abs(d);
      setStyle(c, 'zIndex', String(Math.round(2000 - ad * 200 - (ad > 2.4 ? 600 : 0) + (c.copy === 'a' ? 1 : 0))));
      const bo = Math.max(0, 1 - ad * 1.3);
      const bs = bo.toFixed(3);
      if (c.last.bo !== bs) { c.last.bo = bs; for (const b of c.brs) b.style.opacity = bs; }
    }
    const idx = ((Math.round(p) % N) + N) % N;
    if (idx !== shownIdx) { shownIdx = idx; curEl.textContent = String(idx + 1).padStart(2, '0'); }
  }

  /* ---- skrip rakaman (deterministik) ---- */
  // laluan kursor dalam koordinat komposisi: [t, x, y]
  const CUR = [[0, 30, 776], [.7, 181, 749], [4.3, 181, 749], [4.8, 898, 724], [4.95, 898, 724], [5.15, 430, 727],
    [5.38, 898, 724], [5.82, 930, 728], [6.15, 855, 965], [6.42, 818, 1002], [8.6, 818, 1002], [9.25, 1143, 835], [10, 1250, 790]];
  const ease = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
  function cursorAt(t) {
    let i = 0; while (i < CUR.length - 2 && t > CUR[i + 1][0]) i++;
    const a = CUR[i], b = CUR[i + 1], k = ease(Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))));
    // seretan bergerak lebih linear
    const lin = a[0] >= 4.95 && a[0] < 5.38 ? Math.min(1, Math.max(0, (t - a[0]) / (b[0] - a[0]))) : k;
    const kk = a[0] >= 4.95 && a[0] < 5.38 ? (lin * .4 + k * .6) : k;
    return [a[1] + (b[1] - a[1]) * kk, a[2] + (b[2] - a[2]) * kk];
  }
  // putaran roda/trackpad: kurva kedudukan diukur dari kaunter rujukan (bingkai 43–127 dan 166–232), [t, item]
  const SPIN = pchip([[0, 0], [.64, 0], [.72, .15], [.8, 1.3], [.9, 5.1], [1, 9], [1.1, 12], [1.2, 14], [1.3, 15.6], [1.4, 16.6],
    [1.55, 17.5], [1.8, 18.15], [2.1, 18.6], [2.4, 18.88], [2.74, 19], [2.82, 19.4], [2.9, 21.3], [3, 26.2], [3.1, 31], [3.2, 35],
    [3.3, 38.8], [3.4, 41], [3.5, 42.8], [3.6, 44.2], [3.75, 45.2], [3.9, 45.7], [4.2, 46], [10, 46]]);
  const LEAD = 1 / RATE;   // sasaran mendahului supaya kedudukan (selepas kejaran) ikut kurva rujukan
  const CLICKS = [6.53, 7.28, 8.15];
  function targetAt(t) {
    let g = SPIN(Math.min(10, t + LEAD))[0];
    if (t >= 4.95 && t < 5.4) { const [x] = cursorAt(t); g += (898 - x) / DRAG_PX; }
    for (const c of CLICKS) if (t >= c) g += 1;
    return g;
  }
  const SIM_DT = 1 / 240;
  function stateAt(t) {   // simulasi tetap dari 0 → t (idempotent, tidak bergantung susunan seek)
    let p = 0; const steps = Math.round(t / SIM_DT), a = 1 - Math.exp(-RATE * SIM_DT);
    for (let i = 1; i <= steps; i++) p += (targetAt(i * SIM_DT) - p) * a;
    return p;
  }
  function seek(t) {
    t = Math.max(0, Math.min(10, +t || 0));
    pos = target = stateAt(t);
    render(pos);
    const [cx, cy] = cursorAt(t), [sx, sy] = toScreen(cx, cy);
    cursor.style.transform = `translate(${sx.toFixed(2)}px,${sy.toFixed(2)}px)`;
    cursor.classList.toggle('on', !mobile);
    for (const b of [btnPrev, btnNext]) {
      const r = b.getBoundingClientRect();
      b.classList.toggle('hover', !mobile && sx >= r.left && sx <= r.right && sy >= r.top && sy <= r.bottom);
    }
    return t;
  }

  /* ---- interaksi sebenar ---- */
  let raf = 0, lastT = 0, wheelTimer = 0, drag = null;
  const clampTarget = () => { target = Math.max(pos - 30, Math.min(pos + 30, target)); };
  function kick() { if (!raf && !CAPTURE) { lastT = performance.now(); raf = requestAnimationFrame(tick); } }
  function tick(now) {
    const dt = Math.min(.05, (now - lastT) / 1000); lastT = now;
    pos += (target - pos) * (1 - Math.exp(-RATE * dt));
    if (Math.abs(target - pos) < .0005 && !drag) pos = target;
    render(pos);
    raf = pos !== target || drag ? requestAnimationFrame(tick) : 0;
  }
  const go = n => { target = Math.round(target) + n; clampTarget(); kick(); };
  btnNext.addEventListener('click', () => go(1));
  btnPrev.addEventListener('click', () => go(-1));
  addEventListener('keydown', e => {
    if (e.key === 'ArrowRight') { go(1); e.preventDefault(); }
    else if (e.key === 'ArrowLeft') { go(-1); e.preventDefault(); }
  });
  stage.addEventListener('wheel', e => {
    e.preventDefault();
    const k = e.deltaMode === 1 ? 33 : e.deltaMode === 2 ? 400 : 1;
    const dlt = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * k;
    target += dlt / 100; clampTarget(); kick();
    clearTimeout(wheelTimer);
    wheelTimer = setTimeout(() => { target = Math.round(target); kick(); }, 140);
  }, { passive: false });
  stage.addEventListener('pointerdown', e => {
    if (e.button !== 0 || e.target.closest('#nav')) return;
    drag = { x: e.clientX, t0: target, id: e.pointerId, vx: 0, lx: e.clientX, lt: performance.now() };
    stage.setPointerCapture(e.pointerId); stage.classList.add('dragging'); kick();
  });
  stage.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const now = performance.now(), dtm = Math.max(1, now - drag.lt);
    drag.vx = drag.vx * .6 + ((e.clientX - drag.lx) / dtm) * .4; drag.lx = e.clientX; drag.lt = now;
    target = drag.t0 - (e.clientX - drag.x) / (DRAG_PX * U); kick();
  });
  const endDrag = e => {
    if (!drag || e.pointerId !== drag.id) return;
    const fling = -drag.vx * 180 / (DRAG_PX * U);
    target = Math.round(target + Math.max(-3, Math.min(3, fling)));
    drag = null; stage.classList.remove('dragging'); kick();
  };
  stage.addEventListener('pointerup', endDrag);
  stage.addEventListener('pointercancel', endDrag);
  // kursor tersuai (penunjuk halus sahaja)
  const fine = matchMedia('(pointer: fine)');
  if (!CAPTURE) {
    addEventListener('pointermove', e => {
      if (!fine.matches || e.pointerType !== 'mouse') return;
      cursor.style.transform = `translate(${e.clientX}px,${e.clientY}px)`; cursor.classList.add('on');
    });
    document.documentElement.addEventListener('pointerleave', () => cursor.classList.remove('on'));
  }

  addEventListener('resize', layout);
  if (CAPTURE) {
    document.documentElement.classList.add('capture');
    window.seek = seek;
    window.posAt = t => stateAt(t);   // diagnostik: kedudukan karusel pada masa t
  }
  // sedia: semua gambar dinyahkod
  window.ready = Promise.all([...ring.querySelectorAll('img')].map(i => i.decode().catch(() => {}))).then(() => document.fonts.ready);
  layout();
  if (CAPTURE) seek(0);
})();
