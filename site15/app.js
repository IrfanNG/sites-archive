'use strict';
/* Semua gerakan = fungsi tulen render(Y, clock, trig). Langsung: Y dari scroll sebenar, trig dicatat bila kumpulan masuk.
   ?capture: seek(t) -> Y = path(t), trig = saat path melintasi ambang. Dua dua guna render() yang sama. */
(() => {
const $ = s => document.querySelector(s), $$ = s => [...document.querySelectorAll(s)];
const CAP = new URLSearchParams(location.search).has('capture'), RM = matchMedia('(prefers-reduced-motion: reduce)').matches;
const view = document.scrollingElement, ring = $('#ring'), cats = $('#cats'), track = $('#track'), fan = $('#fan'), whoH = $('.stage h2'), bar = $('.bar');
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const out = p => 1 - Math.pow(1 - p, 4), soft = p => 1 - Math.pow(1 - p, 3), io = p => p * p * (3 - 2 * p);
const DUR = 20, REST = 1.5;   // rakaman: rehat 1.5s, tatal berterusan, rehat 1.5s

/* ---- bina DOM ---- */
const alt = (f, sel) => { const im = $(`img[src="media/${f.file}"]`); if (im) im.alt = f.alt; };
FOTO.forEach(f => alt(f));
const R = FOTO.filter(f => f.file.startsWith('gelang-')), F = FOTO.filter(f => f.file.startsWith('kipas-'));
const rb = R.map(f => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', f.alt); b.append(document.createElement('canvas')); ring.append(b); return b; });
const rimg = R.map(f => { const i = new Image(); i.src = `media/${f.file}`; return i; });
function paintRing() { // foto gelang dilukis sekali pada saiz peranti: cache dekod foto yang berputar bergantung pada sejarah seek
  const w = Math.round(rb[0].offsetWidth * devicePixelRatio), h = Math.round(rb[0].offsetHeight * devicePixelRatio);
  rb.forEach((b, k) => { const c = b.firstElementChild, im = rimg[k]; if (c.width === w && c.height === h) return; c.width = w; c.height = h;
    const x = c.getContext('2d', {willReadFrequently: true}), q = Math.max(w / im.naturalWidth, h / im.naturalHeight), sw = w / q, sh = h / q;
    x.imageSmoothingQuality = 'high'; x.drawImage(im, (im.naturalWidth - sw) / 2, (im.naturalHeight - sh) / 2, sw, sh, 0, 0, w, h); });
}
const CAT = ['Jambatan', 'Tenaga hidro', 'Solar', 'Grid', 'Rel bandar', 'Rawatan air', 'Pelabuhan', 'Lebuh raya'];
const cl = CAT.map(c => { const l = document.createElement('li'); l.textContent = c; cats.append(l); return l; });
const ff = F.map(f => { const g = document.createElement('figure'); g.innerHTML = `<img src="media/${f.file}" alt="${f.alt}">`; fan.append(g); return g; });
const tags = [['Grid', 'bl'], ['Pelabuhan', '']].map(([t, c]) => { const s = document.createElement('span'); s.textContent = t; s.className = c; fan.append(s); return s; });
$$('.ln').forEach(l => { // pecah kata untuk topeng
  const wrap = n => { [...n.childNodes].forEach(c => { if (c.nodeType === 3) { const fr = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p) return; if (/^\s+$/.test(p)) fr.append(p); else { const w = document.createElement('span'); w.className = 'w'; w.textContent = p; fr.append(w); } }); c.replaceWith(fr); } else wrap(c); }); };
  wrap(l); });
$$('[data-r=zoom]').forEach(h => { [...h.childNodes].forEach(c => { if (c.nodeType !== 3) return; const fr = document.createDocumentFragment(); c.textContent.split(/(\s+)/).forEach(p => { if (!p.trim()) { if (p) fr.append(p); return; } const w = document.createElement('span'); w.className = 'w'; w.style.display = 'inline-block'; w.textContent = p; fr.append(w); }); c.replaceWith(fr); }); });
const items = $$('[data-r]').map(e => ({e, k: e.dataset.r, g: e.dataset.g, at: +e.dataset.at, ws: [...e.querySelectorAll('.w')]}));
const counts = $$('[data-count]').map(e => ({e, n: +e.dataset.count, suf: e.dataset.suf || '', g: e.dataset.g, at: +e.dataset.at}));
const fmt = n => n >= 1000 ? Math.floor(n / 1000) + ',' + String(n % 1000).padStart(3, '0') : String(n);

/* ---- ukur ---- */
let u = 1, H = 600, MOB = false, G = {}, top = {}, MAX = 0, whoTrav = 1, whoR = 0, txt = [];   // txt = tepi kiri/kanan teks setiap panel
const secTop = id => { const e = $(id); return Math.round(e.getBoundingClientRect().top + view.scrollTop); };
function measure() {
  MOB = innerWidth <= 700; H = $('#hero').offsetHeight; u = MOB ? innerWidth / 390 : Math.min(innerWidth / 1067, innerHeight / 600); MAX = view.scrollHeight - innerHeight;
  for (const i of ['prestasi', 'siapa', 'pencapaian', 'testimoni', 'hubungi']) top[i] = secTop('#' + i);
  whoR = whoH.offsetLeft + whoH.offsetWidth; txt = [...track.children].map(pn => [1, 2].map(j => { const e = pn.children[j], g = document.createRange(); g.selectNodeContents(e); return [e.offsetLeft, e.offsetLeft + g.getBoundingClientRect().width]; }));
  whoTrav = $('#siapa').offsetHeight - H;
  G = {intro: -1, diff: top.prestasi - H * .78, who: top.siapa - H * .5, made: top.pencapaian - H * .74, word: top.testimoni - H * .5, end: top.hubungi - H * .72, fan: top.hubungi - H * .4};
  for (const k in G) if (k !== 'intro') G[k] = Math.max(1, Math.min(G[k], MAX - 2));
}

/* ---- render ---- */
const set = (e, o, tr, fl) => { e.style.opacity = o === 1 ? '' : o; e.style.transform = tr || ''; e.style.filter = fl || ''; };
const px = n => n.toFixed(3) + 'px';
const SPIN = 18, T1 = 7, T2 = 10, TOT = SPIN * T1 + SPIN * (T2 - T1) / 2;                    // pusing 18°/s, reda 7→10s, kemudian diam
const spin = t => t <= T1 ? SPIN * t : t >= T2 ? TOT : SPIN * T1 + SPIN * ((t - T1) - (t - T1) ** 2 / (2 * (T2 - T1)));
const pick = {i: -1, d: -1, x: 0, y: 0};                                                       // seretan pengguna
function pose(k, t) { // kedudukan kad gelang k pada saat t
  const r = (MOB ? 112 : 163) * u, a = (k * 45 + spin(t) - TOT) * Math.PI / 180;
  return {x: Math.sin(a) * r, y: -Math.cos(a) * r, a};
}
function render(Y, t, trig) {
  const el = (g, at) => trig[g] == null ? -1 : t - trig[g] - at;
  for (const it of items) {
    const s = el(it.g, it.at);
    if (it.k === 'words') it.ws.forEach((w, i) => { const p = out(clamp((s - i * .075) / .75)); w.style.transform = p >= 1 ? '' : `translateY(${(1 - p) * 118}%) rotate(${(1 - p) * 7}deg)`; });
    else if (it.k === 'zoom') it.ws.forEach((w, i) => { const p = out(clamp((s - (i ? .32 + i * .09 : 0)) / .95)); set(w, p >= 1 ? 1 : clamp(p * 1.4), p >= 1 ? '' : `scale(${(1 + (1 - p) * (i ? .25 : 1.1)).toFixed(4)})`, p >= 1 ? '' : `blur(${px((1 - p) * (i ? 9 : 16) * u)})`); });
    else { const p = out(clamp(s / .8)); if (p >= 1) set(it.e, 1);
      else if (it.k === 'soft') set(it.e, p, `translateY(${px((1 - p) * 6 * u)})`, `blur(${px((1 - p) * 5 * u)})`);
      else if (it.k === 'pop') set(it.e, p, `scale(${(.55 + .45 * p).toFixed(4)})`);
      else set(it.e, p, `translateY(${px((1 - p) * 26 * u)})`); }
  }
  for (const c of counts) { const s = clamp(el(c.g, c.at) / 1.3), v = Math.round(c.n * io(soft(s))); const tx = fmt(v) + c.suf; if (c.e.textContent !== tx) c.e.textContent = tx; }
  // gelang
  const ti = Math.max(0, el('intro', 0));
  rb.forEach((b, k) => {
    const q = pose(k, ti), p = out(clamp((ti - .45 - ((k + 3) % 8) * .07) / .75));
    if (pick.i === k) b.style.transform = `translate(${px(pick.x)},${px(pick.y)})`;
    else b.style.transform = `translate(${px(q.x)},${px(q.y)}) rotate(${q.a.toFixed(5)}rad) scale(${p.toFixed(4)})`;
  });
  // senarai kategori: beralih ikut pusingan gelang
  const off = spin(ti) / TOT * 8, ca = soft(clamp((ti - .55) / .6));
  cl.forEach((l, i) => { let q = ((i - off) % 8 + 8) % 8; if (q > 6.5) q -= 8; const o = clamp(q + 1) * clamp(4.6 - q) * ca; l.style.transform = `translateY(${Math.round(q * 29 * u)}px)`; l.style.color = `rgba(20,48,92,${(q < .6 ? Math.min(o, .28 + .72 * clamp(q / .6)) : o > 1 ? 1 : o).toFixed(3)})`; });
  // panel mendatar
  const pw = MOB ? 320 : 760, gap = MOB ? 12 : 28, L0 = MOB ? 16 : 490, Lend = MOB ? 54 : 260, trav = L0 + 3 * (pw + gap) - Lend;
  const hp = clamp((Y - top.siapa) / whoTrav), shift = Math.round(hp * trav * u);
  track.style.transform = `translateX(${-shift}px)`;
  const xo = MOB ? 0 : (innerWidth - 1067 * u) / 2, fade = (e, o) => { e.style.opacity = o >= 1 ? '' : o.toFixed(3); };
  fade(whoH, MOB ? 1 : clamp((L0 * u + xo - shift - whoR) / (60 * u)));   // tajuk pudar sebelum panel 1 menutupnya
  bar.style.background = Y < top.prestasi - 25 * u ? '#eff0f1' : '';   // sewarna seksyen, legap supaya teks tak bertindih jenama
  [...track.children].forEach((pn, i) => {
    const pl = (L0 + i * (pw + gap)) * u + xo - shift, w = (MOB ? 14 : 30) * u;   // teks panel pudar sebelum menyentuh tepi skrin
    txt[i].forEach(([a, b], j) => fade(pn.children[j + 1], clamp(Math.min(pl + a, innerWidth - pl - b) / w)));
    const left = L0 + i * (pw + gap) - shift / u, room = pw - (MOB ? 196 + 48 : 229 + 91);
    const p = i < 3 ? io(clamp(((MOB ? 8 : 240) - left) / pw)) : io(clamp((440 - left) / 159));
    pn.firstElementChild.style.transform = `translateX(${px(Math.round((MOB && i === 3 ? 0 : p) * room * u))})`;
  });
  // garis progres
  { const s = clamp(el('made', .5) / 1.1); $('#prog').style.transform = s >= 1 ? '' : `scaleX(${io(s).toFixed(4)})`; }
  // kipas
  { const f0 = out(clamp(el('end', .05) / .8)), s = el('fan', 0), dx = MOB ? 34 : 82, dy = MOB ? 20 : 38;
    ff.forEach((g, i) => { const p = out(clamp((s - .05) / 1.1)); g.style.opacity = f0 >= 1 ? '' : f0; g.style.transform = `translate(${px(Math.round((i * dx * p) * u))},${px(Math.round((i * dy * p + (1 - f0) * 60) * u))})`; });
    tags.forEach((sp, j) => { const p = out(clamp((s - .55 - j * .15) / .5)), i = j ? 3 : 0, x = i * dx + (MOB ? (j ? 70 : 24) : (j ? 110 : 128)), y = i * dy - (MOB ? 34 : 36); sp.style.opacity = p >= 1 ? '' : p; sp.style.transform = `translate(${px(Math.round(x * u))},${px(Math.round(y * u))}) rotate(${j ? 5 : -4}deg) scale(${(.5 + .5 * p).toFixed(4)})`; });
  }
}

/* ---- laluan rakaman (saat -> y): satu tatal berterusan, halaju hampir malar, lembut di kedua hujung.
   Seksyen panel mendatar (bergerak lebih jauh daripada scroll) dilalui perlahan sedikit. ---- */
const RAMP = 1.4, SLOW = .84;
function path() { // jadual masa terkumpul setiap 4px, dinormalkan 0..1
  const a = top.siapa, b = a + whoTrav, r = H * .3, K = [0], st = 4, n = Math.ceil(MAX / st);
  const w = y => 1 - (1 - SLOW) * io(clamp((y - a + r) / r)) * io(clamp((b + r - y) / r));
  for (let i = 0; i < n; i++) K.push(K[i] + 1 / w((i + .5) * st));
  return K.map(x => x / K[n]);
}
function yAt(t, K) {
  const L = DUR - 2 * REST, s = clamp(t - REST, 0, L), v = 1 / (L - RAMP);                       // trapezium halaju, sudut smoothstep
  const ease = x => RAMP * (x ** 3 - x ** 4 / 2);                                                // kamiran smoothstep
  const q = s < RAMP ? v * ease(s / RAMP) : s > L - RAMP ? 1 - v * ease((L - s) / RAMP) : v * (s - RAMP / 2);
  let lo = 0, hi = K.length - 1; while (hi - lo > 1) { const m = lo + hi >> 1; K[m] <= q ? lo = m : hi = m; }
  return Math.min(1, (lo + (q - K[lo]) / (K[hi] - K[lo])) / (K.length - 1)) * MAX;
}
function trigs(K) { // saat pertama path melintasi ambang (monoton)
  const o = {intro: -2.6}; for (const k in G) if (k !== 'intro') { let lo = 0, hi = DUR; if (yAt(hi, K) < G[k]) { o[k] = null; continue; } for (let j = 0; j < 40; j++) { const m = (lo + hi) / 2; yAt(m, K) >= G[k] ? hi = m : lo = m; } o[k] = hi; } return o;
}
const LEN = {diff: 1.9, who: 1.5, made: 1.8, word: 1.6, end: 1.5, fan: 1.3};                      // panjang setiap kumpulan masuk
const settledAt = (t, tr, Y) => Y >= top.prestasi && Object.keys(LEN).every(k => tr[k] == null || t < tr[k] || t - tr[k] > LEN[k]);

/* ---- permulaan ---- */
window.ready = (async () => {
  await document.fonts.ready; await Promise.all([document.fonts.load('400 20px Host'), document.fonts.load('500 20px Host')]);
  $$('img').forEach(i => { i.decoding = 'sync'; });
  await Promise.all([...document.images, ...rimg].filter(i => i.getAttribute('src')).map(i => i.decode()));
  measure(); paintRing(); ring.style.visibility = 'visible';
  if (CAP) {
    document.documentElement.classList.add('capture');
    window.seek = t => { const K = path(), tr = trigs(K); view.scrollTop = Math.round(yAt(t, K)); const live = {}; for (const k in tr) live[k] = tr[k] != null && t >= tr[k] ? tr[k] : null; render(view.scrollTop, t, live); const o = {y: view.scrollTop, settled: settledAt(t, tr, view.scrollTop)};
      return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r(o)))); };   // DOM siap segerak; tunggu 2 bingkai supaya raster stabil
    window.seekRest = y => { const tr = {intro: 0}; view.scrollTop = y; for (const k in G) if (k !== 'intro') tr[k] = view.scrollTop >= G[k] ? 0 : null; render(view.scrollTop, 60, tr); return view.scrollTop; };
    window.seek(0); return;
  }
  const t0 = performance.now(), trig = {intro: .1}; let dirty = true, asleep = false; const clock = () => RM ? 1e4 : (performance.now() - t0) / 1000;
  window.isRest = () => asleep && !dirty;
  const frame = () => {
    const Y = view.scrollTop, t = clock();
    for (const k in G) if (trig[k] == null && Y >= G[k]) trig[k] = RM ? 0 : t;
    render(Y, t, trig);
    const last = Math.max(...Object.values(trig).filter(v => v != null));
    const busy = t - last < 3 || (t < T2 + .3 && Y < H) || pick.i >= 0; dirty = false; asleep = !busy;
    if (busy) requestAnimationFrame(frame);
  };
  const wake = () => { dirty = true; if (asleep) { asleep = false; requestAnimationFrame(frame); } };
  addEventListener('scroll', wake, {passive: true});
  addEventListener('resize', () => { measure(); paintRing(); wake(); });
  $$('a[href^="#"]').forEach(a => a.addEventListener('click', e => { e.preventDefault(); const id = a.getAttribute('href').slice(1); window.scrollTo({top: id === 'hero' ? 0 : top[id], behavior: RM ? 'auto' : 'smooth'}); }));
  // seret (atau tekan) gambar gelang ke petak tengah
  const choose = k => { const f = R[k]; $('#slotimg').src = `media/${f.file}`; $('#slotimg').hidden = false; $('#hint').textContent = CAT[k]; };
  rb.forEach((b, k) => {
    let sx, sy, ox, oy, moved;
    b.addEventListener('pointerdown', e => { const q = pose(k, Math.max(0, clock() - .1)); sx = e.clientX; sy = e.clientY; ox = q.x; oy = q.y; moved = false; pick.d = k; b.setPointerCapture(e.pointerId); });
    b.addEventListener('pointermove', e => { if (pick.d !== k) return; const dx = e.clientX - sx, dy = e.clientY - sy; if (!moved && Math.hypot(dx, dy) < 5) return; moved = true; pick.i = k; pick.x = ox + dx; pick.y = oy + dy; b.classList.add('held'); wake(); });
    const end = e => { if (pick.d !== k) return; pick.d = -1; b.classList.remove('held'); if (pick.i === k) { const ok = Math.hypot(pick.x, pick.y) < 70 * u; pick.i = -1; if (ok && e.type === 'pointerup') choose(k); wake(); } };
    b.addEventListener('pointerup', end); b.addEventListener('pointercancel', end);
    b.addEventListener('click', () => { if (!moved) choose(k); moved = false; });
  });
  requestAnimationFrame(frame);
})();
})();
