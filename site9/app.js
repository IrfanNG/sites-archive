/* Studio Kelana — klon susun atur & gerakan rujukan "signature".
   Semua animasi = fungsi masa. Setiap tindakan (hover, buka, seterusnya, grid, lightbox…) menulis segmen tween bermasa.
   Mod biasa: masa = jam sebenar. Mod ?capture: window.seek(t) set semula semua keadaan dan main semula garis masa
   skrip sehingga t, kemudian lukis bingkai t — jadi seek idempotent dan deterministik. */
(async () => {
'use strict';
const CAP = new URLSearchParams(location.search).has('capture');
const RM = !CAP && matchMedia('(prefers-reduced-motion: reduce)').matches;
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const E = {
  lin: p => p, o3: p => 1 - (1 - p) ** 3, o4: p => 1 - (1 - p) ** 4, i3: p => p * p * p,
  io2: p => p < .5 ? 2 * p * p : 1 - (-2 * p + 2) ** 2 / 2,
  io3: p => p < .5 ? 4 * p * p * p : 1 - (-2 * p + 2) ** 3 / 2,
};
const ALL = [];
class V { // nilai bertween yang boleh ditukar sasaran pada bila-bila masa t (segmen disusun ikut masa)
  constructor(v) { this.v0 = v; this.reset(); ALL.push(this); }
  reset() { this.k = [{t: -1e9, a: this.v0, b: this.v0, d: 0, e: E.lin}]; }
  at(t) {
    let k = this.k[0];
    for (const s of this.k) { if (s.t <= t) k = s; else break; }
    const p = k.d > 0 ? clamp((t - k.t) / k.d) : 1;
    return k.a + (k.b - k.a) * k.e(p);
  }
  to(b, t, d = 0, e = E.o3) {
    if (RM) d = 0;
    const a = this.at(t);
    this.k = this.k.filter(s => s.t <= t);
    this.k.push({t, a, b, d, e});
    return this;
  }
}

/* ---------- data & DOM ---------- */
const D = await fetch('media/foto.json').then(r => r.json());
const N = D.length, pad = n => String(n).padStart(2, '0');
const body = document.body, stage = $('#stage'), list = $('#list'), grid = $('#grid'), gwrap = $('#gwrap');
const lb = $('#lb'), lbBox = $('#lbBox'), loader = $('#loader'), ldBox = $('#ldBox'), ldLine = $('#ldLine');
const bar = $('#bar'), titleEl = $('#title'), countEl = $('#count'), nextName = $('#nextName'), nextBtn = $('#next');
const navs = [...document.querySelectorAll('nav .nv')].sort((a, b) => a.dataset.k - b.dataset.k);
const nGrid = $('#nGrid'), nMono = $('#nMono'), cursor = $('#cursor');
if (CAP) body.classList.add('capture');

const img = (src, alt, w, h) => {
  const i = new Image(); i.src = src; i.alt = alt; i.decoding = 'async'; i.draggable = false;
  if (w) { i.width = w; i.height = h; }
  return i;
};
const rows = D.map((p, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.dataset.i = i;
  b.innerHTML = `<i>${pad(i + 1)}.</i><span>${p.name}</span>`;
  li.append(b); list.append(li); return li;
});
$('#idxCount').textContent = N;
const strips = D.map((p, i) => {
  const el = document.createElement('div'); el.className = 'strip';
  p.images.forEach((m, k) => {
    const f = document.createElement('figure');
    f.style.aspectRatio = `${m.w} / ${m.h}`;
    f.append(img(m.src, `${p.name}, foto ${k + 1}`, m.w, m.h)); el.append(f);
  });
  stage.append(el);
  return {el, figs: [...el.children], w: 0, lefts: [], ws: []};
});
// Grid: 13 jubin, susunan bersepah seperti rujukan (baris A: 1,2,4,6 · B: 1,2,4,5L,6 · C: 1,3,4,6)
const TILES = [[0,3,1,1],[4,0,2,1],[2,1,4,1],[5,0,6,1],
               [1,3,1,2],[3,0,2,2],[7,2,4,2],[6,2,5,2],[7,4,6,2],
               [1,0,1,3],[3,2,3,3],[6,0,4,3],[5,4,6,3]].map(([p, k, c, r]) => ({p, k, c, r, m: D[p].images[k]}));
const tiles = TILES.map((T, i) => {
  const b = document.createElement('button');
  b.type = 'button'; b.className = 'tile' + (T.m.w > T.m.h ? ' land' : '');
  b.style.gridColumn = T.c; b.style.gridRow = T.r; b.dataset.i = i;
  b.setAttribute('aria-label', `Buka foto ${D[T.p].name} ${T.k + 1}`);
  b.append(img(T.m.src, '', T.m.w, T.m.h)); gwrap.append(b); return b;
});
const lbLayers = TILES.map(T => { const i = img(T.m.src, `${D[T.p].name}, foto ${T.k + 1}`); lbBox.append(i); return i; });
const LOAD = [[2,0],[6,1],[3,1],[1,1],[0,0]].map(([p, k]) => { const i = img(D[p].images[k].src, ''); ldBox.append(i); return i; });
const LOAD_AT = [0, .95, 1.4, 1.85, 2.3];

/* ---------- ukuran ---------- */
const M = {};
function measure() {
  M.vw = innerWidth; M.vh = innerHeight; M.m = 8;
  const st = stage.getBoundingClientRect(); M.top = st.top; M.sh = st.height;
  M.ix = $('#probe').getBoundingClientRect().left;
  for (const s of strips) {
    s.lefts = s.figs.map(f => f.offsetLeft); s.ws = s.figs.map(f => f.getBoundingClientRect().width);
    s.w = s.lefts[s.lefts.length - 1] + s.ws[s.ws.length - 1];
  }
}
const maxScroll = j => Math.max(0, strips[j].w - (M.vw - 2 * M.m));

/* ---------- keadaan ---------- */
const S = {};
const sx = D.map(() => new V(0)), sop = D.map(() => new V(0)), sRev = D.map(() => new V(1e6));
const listOp = new V(1), idxOp = new V(1), barOp = new V(0), barTxt = new V(1), barProj = new V(0), mainOp = new V(1);
const ruleS = new V(1), navOp = new V(1), navDim = navs.map(() => new V(1));
const gridOp = new V(0), tIn = TILES.map(() => new V(1)), tDim = TILES.map(() => new V(1));
const blur = new V(0), mono = new V(0), monoLbl = new V(0), gridY = new V(0);
const lbP = new V(1), lbVis = new V(0), lbFade = new V(1), cx = new V(-50), cy = new V(-50);

function resetAll() {
  ALL.forEach(v => v.reset());
  Object.assign(S, {view: 'index', active: 0, scroll: D.map(() => 0), lb: 0, lbPrev: 0, lbOpen: false,
    from: null, to: null, t0: -99, introOn: false, monoSticky: false});
  sx.forEach(v => v.to(M.ix, -1e8)); sop[0].to(1, -1e8);
}

/* ---------- tindakan (semua menerima masa t) ---------- */
function intro(t) {
  S.introOn = true; S.t0 = t; S.view = 'index';
  const W = strips[0].ws[0];
  navOp.to(0, t).to(1, t + 3.75, .45, E.lin);
  sRev[0].to(0, t).to(W, t + 3.65).to(strips[0].w, t + 3.65, .45, E.io2);   // imej 2 disapu kiri→kanan
  ruleS.to(0, t).to(1, t + 3.95, .5, E.o3);
  listOp.to(0, t).to(1, t + 3.9, .3, E.lin);
  idxOp.to(0, t).to(1, t + 4.05, .3, E.lin);
}
function hover(j, t) {
  if (S.view !== 'index' || j === S.active) return;
  const a = S.active;
  sx[j].to(M.ix, t); sop[j].to(0, t).to(1, t, .35, E.lin); sop[a].to(0, t + .35);
  S.active = j; S.scroll[j] = 0; barProj.to(j, t);
}
function open(j, t) {
  if (S.view !== 'index') return;
  if (j !== S.active) { sop[S.active].to(0, t); sx[j].to(M.ix, t); sop[j].to(1, t); S.active = j; }
  S.view = 'detail'; S.scroll[j] = 0;
  listOp.to(0, t, .15, E.lin); idxOp.to(0, t, .15, E.lin);
  barProj.to(j, t); barTxt.to(1, t); barOp.to(1, t + .05, .45, E.lin);
  sx[j].to(M.m, t + .05, 1.1, E.o4);
}
function scrollTo(j, s, t, d = .9) {
  S.scroll[j] = clamp(s, 0, maxScroll(j));
  sx[j].to(M.m - S.scroll[j], t, d, d ? E.o3 : E.lin);
}
function next(t) {
  if (S.view !== 'detail') return;
  const j = S.active, n = (j + 1) % N;
  sx[j].to(sx[j].at(t) - M.vw, t, .45, E.i3); sop[j].to(0, t + .45);
  barTxt.to(0, t, .2, E.lin); barProj.to(n, t + .45); barTxt.to(1, t + .5, .35, E.lin);
  sx[n].to(M.vw, t).to(M.m, t + .45, 1.3, E.o4); sop[n].to(1, t);
  S.active = n; S.scroll[n] = 0;
}
function back(t) {
  if (S.view !== 'detail') return;
  S.view = 'index'; S.scroll[S.active] = 0;
  sx[S.active].to(M.ix, t, .9, E.io3);
  barOp.to(0, t, .25, E.lin); listOp.to(1, t + .35, .4, E.lin); idxOp.to(1, t + .35, .4, E.lin);
}
function toGrid(t) {
  if (S.view === 'grid') return;
  S.view = 'grid';
  mainOp.to(0, t, .3, E.lin); gridOp.to(0, t).to(1, t + .3); gridY.to(0, t);
  tIn.forEach((v, k) => v.to(0, t).to(1, t + .85 + k * .04, .6, E.o3));
  tDim.forEach(v => v.to(1, t)); monoLbl.to(0, t).to(1, t + .85, .4, E.lin);
  if (!CAP) grid.scrollTop = 0;
}
function toProjects(t) {
  if (S.view === 'detail') return back(t);
  if (S.view !== 'grid') return;
  if (S.lbOpen) closeLb(t);
  S.view = 'index';
  const j = S.active;
  gridOp.to(0, t, .3, E.lin); monoLbl.to(0, t, .3, E.lin); mono.to(0, t, .3, E.lin); S.monoSticky = false;
  sop.forEach((v, i) => v.to(i === j ? 1 : 0, t)); sx[j].to(M.ix, t); S.scroll[j] = 0;
  listOp.to(1, t); idxOp.to(1, t); barOp.to(0, t); barProj.to(j, t);
  mainOp.to(1, t + .4, .6, E.lin);
}
const scrollAt = t => CAP ? gridY.at(t) : grid.scrollTop;
const tileRect = (k, t) => { const el = tiles[k]; return {x: el.offsetLeft, y: el.offsetTop - scrollAt(t), w: el.offsetWidth, h: el.offsetHeight}; };
function centerRect(k) {
  const m = TILES[k].m, a = m.w / m.h;
  let h = M.vw > 700 ? M.vh - 176 : M.vh - 200, w = h * a;
  if (w > M.vw - 2 * M.m) { w = M.vw - 2 * M.m; h = w / a; }
  return {x: (M.vw - w) / 2, y: (M.vh - h) / 2, w, h};
}
const lerpR = (a, b, p) => ({x: a.x + (b.x - a.x) * p, y: a.y + (b.y - a.y) * p, w: a.w + (b.w - a.w) * p, h: a.h + (b.h - a.h) * p});
const curRect = t => S.from ? lerpR(S.from, S.to, lbP.at(t)) : centerRect(S.lb);
function hoverTile(k, t) { if (!S.lbOpen && S.view === 'grid') tDim.forEach((v, i) => v.to(i === k ? 1 : .35, t, .3, E.lin)); }
function leaveTile(t) { if (!S.lbOpen && S.view === 'grid') tDim.forEach(v => v.to(1, t, .3, E.lin)); }
function openTile(k, t) {
  if (S.lbOpen || S.view !== 'grid') return;
  S.lbOpen = true; S.lb = S.lbPrev = k; lbFade.to(1, t);
  S.from = tileRect(k, t); S.to = centerRect(k);
  lbVis.to(1, t); lbP.to(0, t).to(1, t + .25, .6, E.io3);
  blur.to(1, t, .45, E.lin); tDim.forEach(v => v.to(.3, t, .45, E.lin));
}
function stepLb(dir, t) {
  if (!S.lbOpen) return;
  const from = curRect(t);
  S.lbPrev = S.lb; S.lb = (S.lb + dir + TILES.length) % TILES.length;
  S.from = from; S.to = centerRect(S.lb);
  lbP.to(0, t).to(1, t, .45, E.io2); lbFade.to(0, t).to(1, t, .45, E.lin);
}
function closeLb(t) {
  if (!S.lbOpen) return;
  S.lbOpen = false; S.from = curRect(t); S.to = tileRect(S.lb, t);
  lbP.to(0, t).to(1, t, .5, E.io3); lbVis.to(0, t + .5);
  blur.to(0, t, .45, E.lin); tDim.forEach(v => v.to(1, t, .45, E.lin));
}
function navHover(k, t) { navDim.forEach((v, i) => v.to(i === k ? 1 : .35, t, .25, E.lin)); }
function navLeave(t) { navDim.forEach(v => v.to(1, t, .25, E.lin)); }
function monoSet(on, t) { mono.to(on ? 1 : 0, t, .5, E.io2); }

/* ---------- lukis bingkai t ---------- */
const px = v => Math.round(v * 100) / 100 + 'px';
function counter(j, t) {
  const s = strips[j], x = sx[j].at(t); let k = 0;
  s.lefts.forEach((l, i) => { if (x + l <= M.m + 1) k = i; });
  return k;
}
function render(t) {
  const it = t - S.t0, inIntro = S.introOn && it < 4.3;
  body.classList.toggle('is-intro', inIntro);
  // pemuat
  const ld = S.introOn && it < 3.65;
  loader.hidden = !ld;
  if (ld) {
    const W = strips[0].ws[0], H = M.sh;
    const sc = it < 2.6 ? .5 : .5 + .5 * E.io3(clamp((it - 2.6) / 1.05));
    const rv = E.io3(clamp((it - .25) / .6));
    Object.assign(ldBox.style, {left: px(M.ix), top: px(M.top), width: px(W), height: px(H), transform: `scale(${sc})`,
      clipPath: `inset(0 0 ${px(Math.max(0, (1 - rv) * H - 2))} 0)`});
    ldLine.style.transform = `scaleX(${E.o3(clamp(it / .25))})`;
    ldLine.style.opacity = 1 - clamp((it - .8) / .2);
    LOAD.forEach((l, k) => {
      const p = k ? E.o3(clamp((it - LOAD_AT[k]) / .22)) : 1;
      l.style.visibility = p > 0 ? 'visible' : 'hidden';
      l.style.clipPath = p < 1 ? `inset(0 0 ${(1 - p) * 100}% 0)` : 'none';
    });
  }
  const mo = mainOp.at(t);
  strips.forEach((s, i) => {
    const o = sop[i].at(t) * mo, st = s.el.style;
    st.visibility = o > .001 ? 'visible' : 'hidden';
    if (o <= .001) return;
    st.opacity = o; st.zIndex = i === S.active ? 2 : 1;
    st.transform = `translate3d(${px(sx[i].at(t))},0,0)`;
    const r = sRev[i].at(t);
    st.clipPath = r >= s.w ? 'none' : `inset(0 ${px(s.w - r)} 0 0)`;
  });
  stage.style.pointerEvents = S.view === 'grid' ? 'none' : '';
  stage.style.cursor = S.view === 'index' ? 'pointer' : S.view === 'detail' ? 'grab' : '';
  const lo = listOp.at(t) * mo;
  list.style.opacity = lo; list.style.visibility = lo > .001 ? 'visible' : 'hidden';
  rows.forEach((r, i) => r.classList.toggle('on', i === S.active));
  $('#idxLabel').style.opacity = $('#idxCount').style.opacity = idxOp.at(t) * mo;
  $('#rule').style.transform = `scaleX(${ruleS.at(t)})`; $('#rule').style.opacity = mo;
  const bo = barOp.at(t) * mo, pj = Math.round(barProj.at(t)), bt = barTxt.at(t);
  bar.style.opacity = bo; bar.classList.toggle('live', bo > .5 && S.view === 'detail');
  titleEl.textContent = D[pj].name; nextName.textContent = D[(pj + 1) % N].name;
  countEl.textContent = `${pad(counter(pj, t) + 1)} / ${pad(D[pj].images.length)}`;
  titleEl.style.opacity = countEl.style.opacity = nextName.style.opacity = bt;
  const no = navOp.at(t);
  navs.forEach((n, k) => { n.style.opacity = no * navDim[k].at(t) * (k === 3 ? monoLbl.at(t) : 1); });
  const mv = mono.at(t), ml = Math.round(140 + 100 * mv);
  nMono.style.color = `rgb(${ml},${ml},${ml})`; nMono.style.visibility = monoLbl.at(t) > .001 ? 'visible' : 'hidden';
  // grid
  const go = gridOp.at(t);
  grid.style.visibility = go > .001 ? 'visible' : 'hidden'; grid.style.opacity = go;
  if (CAP) grid.scrollTop = gridY.at(t);
  const bl = blur.at(t);
  tiles.forEach((el, k) => {
    const a = tIn[k].at(t), st = el.style;
    st.opacity = a * tDim[k].at(t);
    st.transform = a < 1 ? `translate3d(0,${px((1 - a) * 10)},0)` : '';
    st.filter = bl > .001 || mv > .001 ? `blur(${px(bl * 10)}) grayscale(${mv})` : '';
  });
  // lightbox
  const lv = lbVis.at(t) > .5 && S.view === 'grid';
  lb.hidden = !lv;
  if (lv) {
    const r = curRect(t), f = lbFade.at(t);
    Object.assign(lbBox.style, {left: px(r.x), top: px(r.y), width: px(r.w), height: px(r.h)});
    lbLayers.forEach((l, k) => {
      const o = k === S.lb ? f : k === S.lbPrev ? 1 : 0;
      l.style.opacity = o; l.style.visibility = o > 0 ? 'visible' : 'hidden'; l.style.zIndex = k === S.lb ? 2 : 1;
      l.style.filter = mv > .001 ? `grayscale(${mv})` : '';
    });
  }
  if (CAP) cursor.style.transform = `translate3d(${px(cx.at(t))},${px(cy.at(t))},0)`;
}

/* ---------- mod rakaman: garis masa 16s ---------- */
const ctr = el => { const r = el.getBoundingClientRect(); return [r.left + Math.min(r.width / 2, 24), r.top + r.height * .6]; };
const rowPt = j => ctr(rows[j].querySelector('span'));
const tilePt = (k, t) => { const r = tileRect(k, t); return [r.x + r.w * .55, r.y + r.h * .45]; };
const mv = ([x, y], t, d = .35) => { cx.to(x, t, d, E.io3); cy.to(y, t, d, E.io3); };
const scrollItem = (j, k, t) => scrollTo(j, strips[j].lefts[k], t, .9);
const TL = [
  [0,     t => { intro(t); cx.to(M.vw * .63, t); cy.to(M.vh * .72, t); }],
  [4.35,  t => mv(rowPt(2), t)],  [4.65, t => hover(2, t)],
  [4.95,  t => mv(rowPt(4), t)],  [5.25, t => hover(4, t)],
  [5.55,  t => mv(rowPt(0), t)],  [5.85, t => hover(0, t)],
  [6.15,  t => open(0, t)],
  [6.5,   t => mv([M.vw * .58, M.top + M.sh * .55], t, .55)],
  [7.25,  t => scrollItem(0, 2, t)], [7.9, t => scrollItem(0, 4, t)],
  [8.2,   t => mv(ctr(nextBtn), t)], [8.6, t => next(t)],
  [10.0,  t => mv(ctr(nGrid), t)],   [10.35, t => navHover(2, t)], [10.4, t => toGrid(t)],
  [10.75, t => { navLeave(t); mv([M.vw * .5, M.vh * .55], t, .6); }],
  [11.95, t => { gridY.to(clamp(grid.scrollHeight - M.vh, 0, 1e5), t, .8, E.io3); }],
  [12.55, t => mv(tilePt(9, t), t)], [12.9, t => hoverTile(9, t)], [13.05, t => openTile(9, t)],
  [14.05, t => stepLb(1, t)],
  [14.6,  t => closeLb(t)],
  [15.05, t => mv(ctr(nMono), t, .3)], [15.35, t => { navHover(3, t); monoSet(true, t); }],
];

const imgsReady = () => Promise.all([...document.images].map(i => i.decode().catch(() => {})));
if (CAP) {
  const ready = Promise.all([document.fonts.ready, imgsReady()]);
  window.seek = async t => {
    await ready; measure(); resetAll();
    for (const [at, fn] of TL) if (at <= t + 1e-9) fn(at);
    render(t);
    await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
    return t;
  };
  return;
}

/* ---------- mod biasa: interaksi sebenar ---------- */
let base = 0; const now = () => (performance.now() - base) / 1000;
window.seek = async t => { base = performance.now() - t * 1000; return t; }; // hanya alih jam; tiada skrip
await document.fonts.ready;
await Promise.all([...LOAD, ...strips[0].figs.map(f => f.firstChild)].map(i => i.decode().catch(() => {})));
measure(); resetAll(); base = performance.now();
if (RM) { S.view = 'index'; } else intro(0);
(function loop() { render(now()); requestAnimationFrame(loop); })();

list.addEventListener('pointerover', e => { const b = e.target.closest('button'); if (b && e.pointerType === 'mouse') hover(+b.dataset.i, now()); });
list.addEventListener('focusin', e => { const b = e.target.closest('button'); if (b) hover(+b.dataset.i, now()); });
list.addEventListener('click', e => { const b = e.target.closest('button'); if (b) { hover(+b.dataset.i, now()); open(+b.dataset.i, now()); } });
$('#back').onclick = () => back(now());
nextBtn.onclick = () => next(now());
navs[1].onclick = () => toProjects(now());
nGrid.onclick = () => toGrid(now());
navs.forEach((n, k) => { n.addEventListener('pointerenter', () => navHover(k, now())); n.addEventListener('pointerleave', () => navLeave(now())); });
nMono.addEventListener('pointerenter', e => { if (e.pointerType === 'mouse') monoSet(true, now()); });
nMono.addEventListener('pointerleave', e => { if (e.pointerType === 'mouse' && !S.monoSticky) monoSet(false, now()); });
nMono.onclick = () => { S.monoSticky = !S.monoSticky; nMono.setAttribute('aria-pressed', S.monoSticky); monoSet(S.monoSticky, now()); };
gwrap.addEventListener('pointerover', e => { const b = e.target.closest('.tile'); if (b && e.pointerType === 'mouse') hoverTile(+b.dataset.i, now()); });
gwrap.addEventListener('pointerleave', () => leaveTile(now()));
gwrap.addEventListener('click', e => { const b = e.target.closest('.tile'); if (b) openTile(+b.dataset.i, now()); });
lbBox.onclick = e => { e.stopPropagation(); stepLb(1, now()); };
lb.onclick = () => closeLb(now());

// jalur: roda → mendatar (lerp), seret/sentuh, klik di indeks = buka
addEventListener('wheel', e => {
  if (S.view !== 'detail' || S.lbOpen) return;
  e.preventDefault();
  const d = (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode ? 40 : 1);
  scrollTo(S.active, S.scroll[S.active] + d * 1.2, now(), 1.0);
}, {passive: false});
let drag = null;
stage.addEventListener('pointerdown', e => {
  if (S.view !== 'detail') return;
  drag = {x: e.clientX, s: S.scroll[S.active], lx: e.clientX, lt: performance.now(), v: 0, moved: false};
  stage.setPointerCapture(e.pointerId);
});
stage.addEventListener('pointermove', e => {
  if (!drag) return;
  const tm = performance.now(), dx = e.clientX - drag.lx;
  if (Math.abs(e.clientX - drag.x) > 3) drag.moved = true;
  drag.v = dx / Math.max(1, tm - drag.lt) * 1000; drag.lx = e.clientX; drag.lt = tm;
  scrollTo(S.active, drag.s - (e.clientX - drag.x), now(), 0);
});
const endDrag = () => { if (!drag) return; scrollTo(S.active, S.scroll[S.active] - drag.v * .3, now(), .8); drag = null; };
stage.addEventListener('pointerup', endDrag); stage.addEventListener('pointercancel', endDrag);
stage.addEventListener('click', () => { if (S.view === 'index') open(S.active, now()); });
addEventListener('keydown', e => {
  const t = now();
  if (S.lbOpen) {
    if (e.key === 'Escape') closeLb(t);
    if (e.key === 'ArrowRight') stepLb(1, t);
    if (e.key === 'ArrowLeft') stepLb(-1, t);
    return;
  }
  if (S.view === 'detail') {
    const s = strips[S.active], k = counter(S.active, t);
    if (e.key === 'ArrowRight') scrollTo(S.active, s.lefts[Math.min(k + 1, s.lefts.length - 1)], t);
    if (e.key === 'ArrowLeft') scrollTo(S.active, s.lefts[Math.max(k - 1, 0)], t);
    if (e.key === 'Escape') back(t);
  }
});
addEventListener('resize', () => {
  const t = now(); measure();
  const j = S.active;
  if (S.view === 'index') sx[j].to(M.ix, t);
  else if (S.view === 'detail') scrollTo(j, S.scroll[j], t, 0);
  if (S.lbOpen) { S.to = centerRect(S.lb); S.from = S.to; }
});
})();
