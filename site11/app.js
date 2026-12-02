/* seri. — klon ref-lamp. Semua visual = render(S), S = fungsi masa (mod ?capture) atau tween interaksi (mod biasa). */
(() => {
  'use strict';
  const CAP = new URLSearchParams(location.search).has('capture');
  const root = document.documentElement;
  const $ = (s, el = document) => el.querySelector(s);

  // ---- data produk (foto sebenar; kotak lampu = pecahan imej, diukur dari foto) ----
  // box: [x0, y0, x1, y1] kotak lampu dalam imej; lit: foto menyala (null = tiada foto menyala sebenar)
  const P = [
    { name: 'Cendawan', kind: 'Lampu meja', day: 'media/cendawan-siang.jpg', lit: 'media/cendawan-malam.jpg',
      dw: 1920, dh: 1920, lw: 1920, lh: 1920, dbox: [.21, .30, .88, .82], lbox: [.10, .32, .86, .86],
      bg: '#d9c9b6', dbg: '#2a0c05', desc: ['Kubah oren berkilat di atas batang', 'yang pendek dan gempal. Bila menyala,', 'senja jatuh di atas meja anda.'] },
    { name: 'Titis', kind: 'Lampu gantung', day: 'media/titis-siang.jpg', lit: 'media/titis-malam.jpg',
      dw: 1440, dh: 1920, lw: 1440, lh: 1920, dbox: [.30, .0, .58, .92], lbox: [.40, .0, .70, .92], ck: .96, cb: .97, dk: .96, db: .96, fy: .42,
      bg: '#b7b2a8', dbg: '#140e09', desc: ['Dua puluh titisan kaca susu', 'bergantung macam embun pagi.', 'Satu suis, seluruh tangga bercahaya.'] },
    { name: 'Labu', kind: 'Lampu meja', day: 'media/labu-siang.jpg', lit: 'media/labu-malam.jpg',
      dw: 1440, dh: 1920, lw: 1440, lh: 1920, dbox: [.29, .08, .75, .92], lbox: [.26, .08, .71, .92], fy: .5,
      bg: '#8f9293', dbg: '#1d1915', desc: ['Kaca susu ditiup berlapis-lapis,', 'diilham dari labu sayong Kuala Kangsar.', 'Cahayanya lembut macam santan.'] },
    { name: 'Pelita', kind: 'Pelita meja', day: 'media/pelita-siang.jpg', lit: null,
      dw: 1439, dh: 1920, lw: 0, lh: 0, dbox: [.22, .18, .80, .92], lbox: null, fy: .45,
      bg: '#e9e9ec', dbg: '#0e0c12', desc: ['Kaca biru kobalt bertekan corak,', 'pelita minyak tanah zaman nenek.', 'Untuk malam raya yang panjang.'] },
  ];

  // ---- warna mod terang → gelap ----
  const COL = {
    outer: ['#e4dbca', '#040503'], panel: ['#f0e8d8', '#100c09'], line: ['#e3dbca', '#221e19'], ink: ['#1c1409', '#f3ecdf'],
    ink2: ['#3a3125', '#cdc4b5'], accent: ['#d01d27', '#f9a85a'], pill: ['#c9c2b2', '#3b3731'], knob: ['#1c1409', '#f3ecdf'],
    knobfg: ['#f0e8d8', '#100c09'], toggleb: ['#bdb5a4', '#3b3731'],
  };
  const hex = h => [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16));
  const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };

  const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const io = t => (t = clamp(t), t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
  const out = t => 1 - Math.pow(1 - clamp(t), 3);
  const sstep = (a, b, t) => { t = clamp((t - a) / (b - a)); return t * t * (3 - 2 * t); };

  // ---- bina DOM grid ----
  const grid = $('#koleksi'), cards = [];
  P.forEach((p, i) => {
    const li = document.createElement('li');
    li.className = 'card'; li.tabIndex = 0; li.setAttribute('role', 'button');
    li.setAttribute('aria-label', `${p.name} — buka butiran`);
    li.innerHTML = `<div class="arch" style="--archbg:${p.bg}"><img class="im day" src="${p.day}" alt="${p.name}" decoding="sync">${p.lit ? `<img class="im lit" src="${p.lit}" alt="" decoding="sync">` : ''}</div><span class="num">0${i + 1}</span><span class="nm">${p.name}</span>`;
    grid.appendChild(li);
    cards.push({ li, arch: $('.arch', li), day: $('.day', li), lit: $('.lit', li), num: $('.num', li) });
  });
  const detail = $('#detail'), clip = $('#clip'), dphoto = $('#dphoto'), tin = $('#tin');
  // imej butiran & bulatan dibina awal untuk setiap produk (tiada tukar src semasa seek → rakaman deterministik)
  dphoto.innerHTML = ''; tin.innerHTML = '';
  const mk = (par, src, cls, alt) => { if (!src) return null; const im = new Image(); im.className = 'im ' + cls; im.src = src; im.alt = alt; im.decoding = 'sync'; im.hidden = true; par.appendChild(im); return im; };
  const DI = P.map(p => ({ day: mk(dphoto, p.day, 'day', p.name), lit: mk(dphoto, p.lit, 'lit', ''), tday: mk(tin, p.day, 'day', ''), tlit: mk(tin, p.lit, 'lit', '') }));
  const fade = [...detail.querySelectorAll('.meta, .desc, .thumbwrap, .scroll, .pill.back')];
  const cur = $('#cursor');

  // ---- susun atur ----
  let L = null;
  const mobile = () => innerWidth <= 760;
  function layout() {
    const W = innerWidth, H = innerHeight, mob = mobile();
    const s = mob ? W / 430 : Math.min(W / 1000, H / 1000) * (W / H > 1.3 ? 1 : 1);
    const m = mob ? 10 : Math.round(28 * Math.min(W, H) / 1000);
    root.style.setProperty('--s', s.toFixed(4)); root.style.setProperty('--m', m + 'px');
    cards.forEach(c => c.arch.style.transform = 'none');
    const pr = $('#panel').getBoundingClientRect(), dr = detail.getBoundingClientRect();
    const rel = r => ({ x: r.left - dr.left, y: r.top - dr.top, w: r.width, h: r.height });
    L = { s, m, W, H, mob, panel: { x: 0, y: 0, w: dr.width, h: dr.height }, dr,
      arch: cards.map(c => rel(c.arch.getBoundingClientRect())),
      archAbs: cards.map(c => c.arch.getBoundingClientRect()),
      anchors: {} };
    const A = (sel, fx, fy) => { const r = $(sel).getBoundingClientRect(); return { x: r.left + r.width * fx, y: r.top + r.height * fy }; };
    L.anchors = {
      toggle: A('#toggle', .72, .5), toggleBelow: A('#toggle', .5, 1.6), back: A('#back', .5, .5), thumb: A('#thumb', .45, .45),
      panel: (fx, fy) => ({ x: pr.left + pr.width * fx, y: pr.top + pr.height * fy }),
      card: (i, fx, fy) => { const r = L.archAbs[i]; return { x: r.left + r.width * fx, y: r.top + r.height * fy }; },
    };
    // thumb pose (zum pada bahagian atas lampu)
    const tr = $('#thumb').getBoundingClientRect(); L.thumb = { w: tr.width, h: tr.height };
  }

  // pose imej: lampu setinggi k×kotak, tapak pada base×kotak, tengah mendatar; dipaksa menutup kotak (cover)
  // fy: bila cover memaksa zum, titik y-imej ini diletak di tengah kotak (fokus), bukan tapak lampu
  function pose(box, iw, ih, lb, k, base, fy = null) {
    const lh = (lb[3] - lb[1]) * ih, want = k * box.h / lh;
    let sc = Math.max(want, box.w / iw, box.h / ih);
    const w = iw * sc, h = ih * sc;
    let x = box.w * .5 - (lb[0] + lb[2]) / 2 * w, y = (fy != null && sc > want * 1.05) ? box.h * .5 - fy * h : base * box.h - lb[3] * h;
    x = clamp(x, box.w - w, 0); y = clamp(y, box.h - h, 0);
    return { x: box.x + x, y: box.y + y, w, h };
  }
  const CARD_K = .44, CARD_B = .88, DET_K = .78, DET_B = .9;
  // telefon: panel tinggi & sempit → lampu lebih kecil, tapak di atas nama produk
  const dk = p => L.mob ? (p.mk || .56) : (p.dk || DET_K), db = p => L.mob ? (p.mb || .8) : (p.db || DET_B);
  const setRect = (el, r) => { if (el) el.style.transform = `translate(${r.x.toFixed(2)}px,${r.y.toFixed(2)}px)`, el.style.width = r.w.toFixed(2) + 'px', el.style.height = r.h.toFixed(2) + 'px'; };

  // ---- render ----
  let lastOpen = -2;
  function render(S) {
    const d = S.dark, s = L.s;
    for (const k in COL) root.style.setProperty('--' + k, mix(COL[k][0], COL[k][1], d));
    root.style.setProperty('--glow', d.toFixed(3)); root.style.setProperty('--lit', d.toFixed(3)); root.style.setProperty('--tk', d.toFixed(3));
    $('#toggle').setAttribute('aria-pressed', d > .5);

    cards.forEach((c, i) => {
      const p = P[i], h = S.hover[i], a = { ...L.arch[i], x: 0, y: 0 };
      c.arch.style.transform = `translateY(${(-10 * s * h).toFixed(2)}px) scale(${(1 + .02 * h).toFixed(4)})`;
      c.arch.style.setProperty('--archbg', mix(p.bg, p.dbg, d));
      setRect(c.day, pose(a, p.dw, p.dh, p.dbox, p.ck || CARD_K, p.cb || CARD_B));
      if (c.lit) setRect(c.lit, pose(a, p.lw, p.lh, p.lbox, p.ck || CARD_K, p.cb || CARD_B));
      // tiada foto menyala: malapkan foto sebenar (tiada cahaya palsu)
      c.day.style.filter = !p.lit && d > 0 ? `brightness(${(1 - .72 * d).toFixed(3)})` : '';
      c.num.style.color = h > 0 ? mix(d > .5 ? COL.ink2[1] : COL.ink2[0], COL.accent[d > .5 ? 1 : 0], h) : '';
      c.arch.style.visibility = (S.open === i && S.p > 0) ? 'hidden' : '';
    });

    const o = S.open, e = S.p;
    if (o >= 0 && e > 0) {
      const p = P[o];
      const { day: dday, lit: dlit, tday, tlit } = DI[o];
      if (lastOpen !== o) {
        DI.forEach((x, j) => [x.day, x.lit, x.tday, x.tlit].forEach(im => im && (im.hidden = j !== o)));
        $('#dkind').textContent = `0${o + 1} — ${p.kind}`; $('#dname').textContent = p.name;
        $('#ddesc').innerHTML = p.desc.join('<br>'); lastOpen = o;
      }
      detail.classList.add('on'); detail.classList.toggle('open', e >= 1); detail.setAttribute('aria-hidden', e < 1);
      // rect kad (dengan hover) → panel penuh
      const h = S.hover[o], a0 = L.arch[o], k = 1 + .02 * h;
      const a = { x: a0.x + a0.w * (1 - k) / 2, y: a0.y + a0.h * (1 - k) - 10 * s * h, w: a0.w * k, h: a0.h * k };
      const F = L.panel, R = { x: lerp(a.x, F.x, e), y: lerp(a.y, F.y, e), w: lerp(a.w, F.w, e), h: lerp(a.h, F.h, e) };
      const rad = L.mob ? 0 : 10 * s, rt = lerp(a.w / 2, rad, sstep(0, .55, e)), rb = lerp(0, rad, e);
      clip.style.clipPath = `inset(${R.y.toFixed(2)}px ${(F.w - R.x - R.w).toFixed(2)}px ${(F.h - R.y - R.h).toFixed(2)}px ${R.x.toFixed(2)}px round ${rt.toFixed(2)}px ${rt.toFixed(2)}px ${rb.toFixed(2)}px ${rb.toFixed(2)}px)`;
      const blur = Math.sin(Math.PI * e) * 7 * s;
      detail.style.filter = blur > .05 && e < 1 ? `blur(${blur.toFixed(2)}px)` : '';
      clip.style.setProperty('--dbg', mix(p.bg, p.dbg, d));
      // foto: pose kad → pose butiran
      const pc = pose(a, p.dw, p.dh, p.dbox, p.ck || CARD_K, p.cb || CARD_B), pd = pose(F, p.dw, p.dh, p.dbox, dk(p), db(p), p.fy);
      const ie = io(e), lerpR = (A, B) => ({ x: lerp(A.x, B.x, ie), y: lerp(A.y, B.y, ie), w: lerp(A.w, B.w, ie), h: lerp(A.h, B.h, ie) });
      setRect(dday, lerpR(pc, pd));
      if (p.lit) setRect(dlit, lerpR(pose(a, p.lw, p.lh, p.lbox, p.ck || CARD_K, p.cb || CARD_B), pose(F, p.lw, p.lh, p.lbox, dk(p), db(p), p.fy)));
      dday.style.filter = !p.lit && d > 0 ? `brightness(${(1 - .72 * d).toFixed(3)})` : '';
      const tf = sstep(.45, .92, e);
      fade.forEach(el => el.style.opacity = tf.toFixed(3));
      $('.scrim', clip).style.opacity = sstep(.1, .8, e).toFixed(3);
      // bulatan perincian: zum ke atas lampu
      const T = { x: 0, y: 0, w: L.thumb.w, h: L.thumb.h }, tz = 2.1;
      const tp = b => { const lw = (b[2] - b[0]); return [b[0] + lw * .5 - .5 / tz * lw, b[1], b[0] + lw * .5 + .5 / tz * lw, b[1] + (b[3] - b[1]) * .55]; };
      setRect(tday, pose(T, p.dw, p.dh, tp(p.dbox), 1.15, .92));
      if (p.lit) setRect(tlit, pose(T, p.lw, p.lh, tp(p.lbox), 1.15, .92));
      tday.style.filter = dday.style.filter;
      clip.style.setProperty('--th', (1 + .05 * S.thumb).toFixed(4)); clip.style.setProperty('--ta', S.thumb.toFixed(3));
    } else {
      detail.classList.remove('on', 'open'); detail.setAttribute('aria-hidden', 'true'); detail.style.filter = '';
    }

    // kursor
    if (S.cur && S.cur.show) {
      cur.style.opacity = '1';
      cur.style.left = S.cur.x.toFixed(2) + 'px'; cur.style.top = S.cur.y.toFixed(2) + 'px';  // left/top (bukan transform): raster deterministik untuk seek
      const w = Math.max(d, o >= 0 ? sstep(.3, .7, e) * (S.overPanel ? 1 : 0) : 0);
      cur.style.color = mix('#1c1409', '#fbf6ee', w);
      cur.style.setProperty('--ring', (1 - .3 * (S.cur.press || 0)).toFixed(3));
    } else cur.style.opacity = '0';
  }

  // ---- garis masa rakaman (13 s) — diselaraskan dengan rujukan 12.92 s ----
  const KEYS = [ // [t, titik]
    [0.00, () => L.anchors.toggle],
    [0.30, () => L.anchors.panel(.56, .18)],
    [0.55, () => L.anchors.card(1, .55, .25)],
    [0.85, () => L.anchors.card(0, .6, .55)],
    [3.25, () => L.anchors.card(0, .55, .54)],
    [3.52, () => L.anchors.back],
    [4.00, () => L.anchors.panel(.62, .31)],
    [4.55, () => L.anchors.card(2, .55, .55)],
    [6.30, () => L.anchors.card(2, .52, .53)],
    [6.66, () => L.anchors.thumb],
    [6.90, () => L.anchors.thumb],
    [7.24, () => L.anchors.back],
    [7.75, () => L.anchors.panel(.75, .08)],
    [8.25, () => L.anchors.toggle],
    [9.25, () => L.anchors.toggleBelow],
    [9.75, () => L.anchors.panel(.5, .56)],
    [10.30, () => L.anchors.panel(.5, .7)],
    [10.60, () => L.anchors.panel(.64, .2)],
    [11.05, () => L.anchors.toggle],
  ];
  const PRESS = [1.62, 3.58, 5.37, 7.32, 8.67, 11.43];
  function stateAt(t) {
    const S = { hover: [0, 0, 0, 0], open: -1, p: 0, dark: 0, thumb: 0, cur: null, overPanel: true };
    S.hover[0] = t < .85 ? 0 : t < 4.15 ? out((t - .85) / .4) : 1 - out((t - 4.15) / .32);
    S.hover[2] = t < 4.6 ? 0 : t < 7.9 ? out((t - 4.6) / .4) : 1 - out((t - 7.9) / .32);
    if (t >= 1.70 && t < 4.15) { S.open = 0; S.p = t < 2.35 ? io((t - 1.70) / .65) : t < 3.63 ? 1 : 1 - io((t - 3.63) / .52); }
    if (t >= 5.42 && t < 7.89) { S.open = 2; S.p = t < 6.05 ? io((t - 5.42) / .63) : t < 7.37 ? 1 : 1 - io((t - 7.37) / .52); }
    S.thumb = t < 6.62 ? 0 : t < 6.92 ? out((t - 6.62) / .25) : 1 - out((t - 6.92) / .2);
    S.dark = t < 8.72 ? 0 : t < 11.48 ? io((t - 8.72) / .58) : 1 - io((t - 11.48) / .58);
    // kursor: interpolasi ease-in-out antara bingkai kunci
    let i = 0; while (i < KEYS.length - 1 && t >= KEYS[i + 1][0]) i++;
    const A = KEYS[i][1](), B = (KEYS[i + 1] || KEYS[i])[1](), t0 = KEYS[i][0], t1 = (KEYS[i + 1] || KEYS[i])[0];
    const f = t1 > t0 ? io((t - t0) / (t1 - t0)) : 0;
    let press = 0; for (const pt of PRESS) press = Math.max(press, 1 - Math.abs(t - pt) / .09);
    S.cur = { x: lerp(A.x, B.x, f), y: lerp(A.y, B.y, f), show: true, press: clamp(press) };
    return S;
  }

  // ---- mod biasa: tween interaksi ----
  const live = { hover: [0, 0, 0, 0], hoverT: [0, 0, 0, 0], open: -1, pTw: null, p: 0, darkTw: null, dark: 0, thumb: 0, thumbT: 0,
    cur: { x: -100, y: -100, show: false, press: 0 }, pressT: 0, overPanel: true };
  const tween = (from, to, dur, ease = io) => ({ from, to, dur, ease, t0: performance.now() });
  const tv = tw => { const k = clamp((performance.now() - tw.t0) / 1000 / tw.dur); return { v: lerp(tw.from, tw.to, tw.ease(k)), done: k >= 1 }; };
  let raf = 0, prev = performance.now();
  function tick(now) {
    const dt = Math.min(.05, (now - prev) / 1000); prev = now;
    const a = 1 - Math.exp(-dt * 9);
    live.hover = live.hover.map((h, i) => h + (live.hoverT[i] - h) * a);
    live.thumb += (live.thumbT - live.thumb) * (1 - Math.exp(-dt * 12));
    live.cur.press += (live.pressT - live.cur.press) * (1 - Math.exp(-dt * 25));
    if (live.pTw) { const r = tv(live.pTw); live.p = r.v; if (r.done) { live.pTw = null; if (live.p <= 0) { live.open = -1; root.classList.remove('detail-open'); } else { render(live); $('#back').focus({ preventScroll: true }); } } }
    if (live.darkTw) { const r = tv(live.darkTw); live.dark = r.v; if (r.done) live.darkTw = null; }
    render(live);
    const busy = live.pTw || live.darkTw || live.hover.some((h, i) => Math.abs(h - live.hoverT[i]) > .002) || Math.abs(live.thumb - live.thumbT) > .002 || Math.abs(live.cur.press - live.pressT) > .01;
    raf = busy ? requestAnimationFrame(tick) : 0;
  }
  const kick = () => { if (!raf) { prev = performance.now(); raf = requestAnimationFrame(tick); } };

  function openCard(i) { if (live.open >= 0 || live.pTw) return; layout(); live.open = i; root.classList.add('detail-open'); live.pTw = tween(0, 1, .65); kick(); }
  function closeCard() { if (live.open < 0 || live.pTw) return; layout(); live.pTw = tween(live.p, 0, .52); kick(); setTimeout(() => cards[live.open]?.li.focus?.({ preventScroll: true }), 10); }
  function toggleDark() { const to = live.dark > .5 ? 0 : 1; live.darkTw = tween(live.dark, to, .58); kick(); }

  function bindLive() {
    cards.forEach((c, i) => {
      c.li.addEventListener('click', () => openCard(i));
      c.li.addEventListener('keydown', e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openCard(i); } });
      c.li.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') { live.hoverT[i] = 1; kick(); } });
      c.li.addEventListener('pointerleave', () => { live.hoverT[i] = 0; kick(); });
      c.li.addEventListener('focus', () => { if (c.li.matches(':focus-visible')) { live.hoverT[i] = 1; kick(); } });
      c.li.addEventListener('blur', () => { live.hoverT[i] = 0; kick(); });
    });
    $('#back').addEventListener('click', closeCard);
    $('#toggle').addEventListener('click', toggleDark);
    $('#shop').addEventListener('click', e => { e.preventDefault(); cards[0].li.focus(); });
    const th = $('#thumb');
    th.addEventListener('pointerenter', () => { live.thumbT = 1; kick(); });
    th.addEventListener('pointerleave', () => { live.thumbT = 0; kick(); });
    addEventListener('keydown', e => { if (e.key === 'Escape') closeCard(); });
    if (matchMedia('(pointer: fine)').matches) {
      root.classList.add('has-cursor');
      addEventListener('pointermove', e => { live.cur.x = e.clientX; live.cur.y = e.clientY; live.cur.show = true; kick(); });
      document.addEventListener('pointerleave', () => { live.cur.show = false; kick(); });
      addEventListener('pointerdown', () => { live.pressT = 1; kick(); });
      addEventListener('pointerup', () => { live.pressT = 0; kick(); });
    }
    addEventListener('resize', () => { layout(); render(live); });
  }

  // ---- mula ----
  const imgs = [...document.images];
  window.ready = Promise.all([document.fonts.ready, ...imgs.map(im => im.decode ? im.decode().catch(() => {}) : 0)]).then(() => {
    layout();
    if (CAP) {
      let lastT = 0;
      window.seek = t => { lastT = t; render(stateAt(t)); return t; };
      addEventListener('resize', () => { layout(); render(stateAt(lastT)); });
      window.seek(0);
    } else { bindLive(); render(live); }
    return true;
  });
})();
