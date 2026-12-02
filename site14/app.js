'use strict';
/* Selasar — deck kad kain. Satu simulasi langkah tetap (1/120 s) dipakai untuk mod biasa DAN ?capture,
   jadi window.seek(t) = fungsi tulen bagi bilangan langkah dari keadaan rehat REST yang sudah settle (idempoten). Unit dunia: U px (= tinggi viewport). */
(() => {
const CAPTURE = new URLSearchParams(location.search).has('capture');
const REDUCE = !CAPTURE && matchMedia('(prefers-reduced-motion: reduce)').matches;
const K = window.KOLEKSI, NK = K.length, NP = 5;
const CH = .60, CW = .45, R = 2.353, STEP = 13.58 * Math.PI / 180;      // dari NOTES
const GX = 13, GY = 17, NV = GX * GY, SUB = 3, RX = (GX - 1) * SUB + 1, RY = (GY - 1) * SUB + 1;
const DT = 1 / 120, OUT = 3.2;
const mod = (a, n) => ((a % n) + n) % n, clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
const smooth = x => (x = clamp(x), x * x * (3 - 2 * x)), sine = x => .5 - .5 * Math.cos(Math.PI * clamp(x));
const $ = s => document.querySelector(s), stage = $('#stage'), cv = $('#gl');
const hash = n => { const x = Math.sin(n * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

/* ---------- susun atur ---------- */
let W = 1, H = 1, U = 1, L = 1, narrow = false;
function layout() {
  W = innerWidth; H = innerHeight;
  narrow = W < 700;
  U = Math.min(H, W * 1.5); L = narrow ? Math.max(U * 1.12, 560) : Math.max(H, 620);
  document.documentElement.style.setProperty('--u', L / 100 + 'px');
  $('#gooBlur').setAttribute('stdDeviation', L * .006);
  const dpr = CAPTURE ? 1 : Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  layoutNav();
}

/* ---------- WebGL ---------- */
const gl = cv.getContext('webgl2', {antialias: true, alpha: true, premultipliedAlpha: true, preserveDrawingBuffer: true});
const VS = `#version 300 es
layout(location=0) in vec3 p; layout(location=1) in vec3 n; layout(location=2) in vec2 uv;
uniform vec2 sc; out vec2 vuv; out vec3 vn;
void main(){ vuv=uv; vn=n; gl_Position=vec4(p.x*sc.x, -p.y*sc.y, -p.z*.6, 1.); }`;
const FS = `#version 300 es
precision highp float; in vec2 vuv; in vec3 vn; uniform sampler2D tx; uniform vec2 px; uniform float wire; out vec4 o;
void main(){
  if(wire>.5){ o=vec4(.043,0.,.91,1.)*.75; return; }
  vec2 q=abs(vuv-.5)*px-px*.5+3.; float d=length(max(q,0.))-3.;          // bucu 3 px
  float a=clamp(.5-d,0.,1.); if(a<=0.) discard;
  vec3 N=normalize(vn); bool back=N.z<0.; if(back) N=-N;
  const vec3 l=normalize(vec3(-.45,-.6,.66));
  float k=dot(N,l)-l.z;                                                    // rata => 0 => foto tepat
  float s=1.+(k<0.? k*.72 : k*.28); s*=mix(1.,.5+.5*N.z,.55); if(back) s*=.86;
  vec3 c=texture(tx,vuv).rgb*clamp(s,.22,1.2);
  c+=pow(max(dot(reflect(-l,N),vec3(0.,0.,1.)),0.),9.)*.10*smoothstep(.02,.25,1.-N.z);
  o=vec4(c*a,a); }`;
const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
const pg = gl.createProgram(); gl.attachShader(pg, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(pg, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(pg); gl.useProgram(pg);
const un = n => gl.getUniformLocation(pg, n), uSc = un('sc'), uPx = un('px'), uWire = un('wire');
const RN = RX * RY, vbuf = new Float32Array(RN * 8), vb = gl.createBuffer(), ib = gl.createBuffer(), wb = gl.createBuffer();
const tri = [], lin = [];
for (let y = 0; y < RY - 1; y++) for (let x = 0; x < RX - 1; x++) { const a = y * RX + x; tri.push(a, a + 1, a + RX, a + 1, a + RX + 1, a + RX); }
for (let y = 0; y < RY; y += SUB) for (let x = 0; x < RX - 1; x++) lin.push(y * RX + x, y * RX + x + 1);
for (let x = 0; x < RX; x += SUB) for (let y = 0; y < RY - 1; y++) lin.push(y * RX + x, (y + 1) * RX + x);
gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferData(gl.ARRAY_BUFFER, vbuf.byteLength, gl.DYNAMIC_DRAW);
gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 32, 0);
gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 32, 12);
gl.enableVertexAttribArray(2); gl.vertexAttribPointer(2, 2, gl.FLOAT, false, 32, 24);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wb); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(lin), gl.STATIC_DRAW);
gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(tri), gl.STATIC_DRAW);
gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA);
const aniso = gl.getExtension('EXT_texture_filter_anisotropic');
const tex = new Map();   // "k:p" -> {t, p}
function loadTex(k, p) {
  const id = k + ':' + p; let e = tex.get(id); if (e) return e.p;
  e = {t: null}; tex.set(id, e);
  const im = new Image(); im.src = K[k].foto[p].src;
  e.p = im.decode().then(() => {
    if (tex.get(id) !== e) return;
    const t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, im); gl.generateMipmap(gl.TEXTURE_2D);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    if (aniso) gl.texParameterf(gl.TEXTURE_2D, aniso.TEXTURE_MAX_ANISOTROPY_EXT, 4);
    e.t = t; wake();
  }).catch(err => { tex.delete(id); console.error('foto gagal', K[k].foto[p].src, err.message); });
  return e.p;
}
function loadAround(c, r) { const ps = []; for (let d = 0; d <= r; d++) for (const g of d ? [d, -d] : [0]) for (let p = 0; p < NP; p++) ps.push(loadTex(mod(c + g, NK), p)); return Promise.all(ps); }
function evict(c) {   // simpan ±2 koleksi sahaja (had memori GPU)
  for (const [id, e] of tex) { const k = +id.split(':')[0], d = Math.abs(mod(k - c + NK / 2, NK) - NK / 2); if (d > 3 && e.t) { gl.deleteTexture(e.t); tex.delete(id); } }
}

/* ---------- kain ---------- */
const CON = [];  // [a, b, panjang, kekakuan]
{ const dx = CW / (GX - 1), dy = CH / (GY - 1), id = (x, y) => y * GX + x;
  const add = (x, y, i, j, k) => { if (x + i < GX && x + i >= 0 && y + j < GY) CON.push([id(x, y), id(x + i, y + j), Math.hypot(i * dx, j * dy), k]); };
  for (let y = 0; y < GY; y++) for (let x = 0; x < GX; x++) { add(x, y, 1, 0, .5); add(x, y, 0, 1, .5); add(x, y, 1, 1, .22); add(x, y, -1, 1, .22); add(x, y, 2, 0, .2); add(x, y, 0, 2, .2); } }
const NC = CON.length, CA = new Uint16Array(NC), CB = new Uint16Array(NC), CL = new Float64Array(NC), CK = new Float64Array(NC);
CON.forEach((c, i) => { CA[i] = c[0]; CB[i] = c[1]; CL[i] = c[2]; CK[i] = c[3]; });
const LX = new Float64Array(NV), LY = new Float64Array(NV);
for (let i = 0; i < NV; i++) { LX[i] = ((i % GX) / (GX - 1) - .5) * CW; LY[i] = (((i / GX) | 0) / (GY - 1) - .5) * CH; }
class Cloth {
  constructor(k, n, pose) {
    this.k = k; this.n = n; this.p = new Float64Array(NV * 3); this.q = new Float64Array(NV * 3); this.a = new Float64Array(NV); this.z = new Float64Array(NV);
    const seed = mod(k, NK) * 17 + mod(n, NP) * 5 + 1, f1 = hash(seed) * 6.28, f2 = hash(seed + .3) * 6.28, f3 = hash(seed + .7) * 6.28;
    const cx = (hash(seed + .1) - .5) * .16, cy = (hash(seed + .2) - .5) * .22;
    for (let i = 0; i < NV; i++) {
      const u = LX[i] / CW, v = LY[i] / CH, r2 = ((u - cx) ** 2 * 5 + (v - cy) ** 2 * 5);
      const wob = 1 + .25 * Math.sin(u * 6.5 + f1) * Math.cos(v * 5 + f2);
      const om = (7.2 + 14 * Math.exp(-r2 * 1.5)) * wob;                      // tengah pegang kuat, bucu tertinggal
      this.a[i] = (om * DT) ** 2;
      this.z[i] = Math.sin((u * 1.1 + v * .9) * 7 + f3) * .6 + Math.sin((u * .8 - v * 1.2) * 9 + f1) * .4;
    }
    this.vx = this.vy = 0; this.reset(pose);
  }
  reset(o) { const c = Math.cos(o.r), s = Math.sin(o.r); this.o = o;
    for (let i = 0; i < NV; i++) { this.p[i * 3] = o.x + LX[i] * c - LY[i] * s; this.p[i * 3 + 1] = o.y + LX[i] * s + LY[i] * c; this.p[i * 3 + 2] = 0; } this.q.set(this.p); }
  step(o, grab) {
    const {p, q, a, z} = this, c = Math.cos(o.r), s = Math.sin(o.r);
    const tvx = (o.x - this.o.x) / DT, tvy = (o.y - this.o.y) / DT, sp = Math.min(Math.hypot(tvx, tvy), 4); this.o = o;
    const bs = (1 + .75 * clamp((sp - 1.2) / 2.4)), b2 = this.bs = this.bs === undefined ? bs : this.bs + (bs - this.bs) * .06, boost = b2 * b2;   // gerak sangat laju: pegang lebih kuat, supaya beralun dan bukan renyuk
    let en = 0;
    for (let i = 0; i < NV; i++) {
      const j = i * 3, tx = o.x + LX[i] * c - LY[i] * s, ty = o.y + LX[i] * s + LY[i] * c;
      let al = REDUCE ? 1 : a[i] * boost, gx = tx, gy = ty;
      if (grab && !REDUCE) { const d2 = (LX[i] - grab.lx) ** 2 + (LY[i] - grab.ly) ** 2, g = Math.exp(-d2 / .006); al = al + (.35 - al) * g; gx += grab.dx * g; gy += grab.dy * g; }
      const om = Math.sqrt(al) / DT, dm = REDUCE ? 0 : Math.max(0, 1 - 1.45 * om * DT - .012);
      const x = p[j], y = p[j + 1], w = p[j + 2];
      const vx = (x - q[j]) * dm, vy = (y - q[j + 1]) * dm, vz = (w - q[j + 2]) * .93;
      q[j] = x; q[j + 1] = y; q[j + 2] = w;
      p[j] = x + vx + (gx - x) * al; p[j + 1] = y + vy + (gy - y) * al;
      p[j + 2] = w + vz - w * .010 + z[i] * Math.min(sp, 2) * .00015;                       // gelora z berkadar laju -> lipatan
      en = Math.max(en, Math.abs(vx) + Math.abs(vy) + Math.abs(vz) + Math.abs(gx - x) * .02);
    }
    if (!REDUCE) for (let it = 0; it < 3; it++) for (let i = 0; i < NC; i++) {
      const A = CA[i] * 3, B = CB[i] * 3, dx = p[B] - p[A], dy = p[B + 1] - p[A + 1], dz = p[B + 2] - p[A + 2], d = Math.sqrt(dx * dx + dy * dy + dz * dz) + 1e-9;
      const f = (d - CL[i]) / d * CK[i] * .5; p[A] += dx * f; p[A + 1] += dy * f; p[A + 2] += dz * f; p[B] -= dx * f; p[B + 1] -= dy * f; p[B + 2] -= dz * f;
    }
    this.en = en;
  }
  ripple(x, y, vx, vy) { const {p} = this; for (let i = 0; i < NV; i++) { const j = i * 3, d2 = (p[j] - x) ** 2 + (p[j + 1] - y) ** 2, g = Math.exp(-d2 / .008); p[j] += vx * g * .5; p[j + 1] += vy * g * .5; p[j + 2] -= Math.hypot(vx, vy) * g * .7; } }
  hit(x, y) { const c = Math.cos(-this.o.r), s = Math.sin(-this.o.r), dx = x - this.o.x, dy = y - this.o.y, lx = dx * c - dy * s, ly = dx * s + dy * c; return Math.abs(lx) < CW / 2 && Math.abs(ly) < CH / 2 ? {lx, ly} : null; }
}
/* pra-kira pemberat Catmull-Rom untuk jejaring render SUB× lebih halus */
const CR = []; for (let s = 0; s < SUB; s++) { const t = s / SUB, t2 = t * t, t3 = t2 * t; CR.push([-.5 * t3 + t2 - .5 * t, 1.5 * t3 - 2.5 * t2 + 1, -1.5 * t3 + 2 * t2 + .5 * t, .5 * t3 - .5 * t2]); }
const tmp = new Float64Array(RX * GY * 3), pos = new Float64Array(RN * 3);
/* capture: muat tegar (putaran + anjakan, skala 1) bagi x,y kain supaya siluet sentiasa tepat 3:4; z kain kekal untuk lorekan.
   Baki gerak dilenyapkan 1.0–1.6 s selepas transisi mula, jadi fasa rehat pegun setepat bit. */
const rigid = new Float64Array(NV * 3);
function rigidFit(c) {
  const p = c.p; let mx = 0, my = 0, a = 0, b = 0;
  for (let i = 0; i < NV; i++) { const x = p[i * 3], y = p[i * 3 + 1]; mx += x / NV; my += y / NV; a += LX[i] * x + LY[i] * y; b += LX[i] * y - LY[i] * x; }
  const o = c.o, k = 1 - smooth((now() - S.ts - 1) / .6), th = o.r + (Math.atan2(b, a) - o.r) * k, cs = Math.cos(th), sn = Math.sin(th); mx = o.x + (mx - o.x) * k; my = o.y + (my - o.y) * k;
  for (let i = 0; i < NV; i++) { rigid[i * 3] = mx + LX[i] * cs - LY[i] * sn; rigid[i * 3 + 1] = my + LX[i] * sn + LY[i] * cs; rigid[i * 3 + 2] = p[i * 3 + 2] * k; }
  return rigid;
}
function mesh(c) {
  const p = CAPTURE ? rigidFit(c) : c.p;
  // hujung diekstrapolasi (2·p0 − p1) supaya tepi licin
  for (let y = 0; y < GY; y++) for (let x = 0; x < RX; x++) { const bx = Math.min((x / SUB) | 0, GX - 2), w = x === RX - 1 ? [0, 0, 1, 0] : CR[x - bx * SUB], o = (y * RX + x) * 3;
    for (let m = 0; m < 3; m++) { const g = i => i < 0 ? 2 * p[y * GX * 3 + m] - p[(y * GX + 1) * 3 + m] : i >= GX ? 2 * p[(y * GX + GX - 1) * 3 + m] - p[(y * GX + GX - 2) * 3 + m] : p[(y * GX + i) * 3 + m];
      tmp[o + m] = g(bx - 1) * w[0] + g(bx) * w[1] + g(bx + 1) * w[2] + g(bx + 2) * w[3]; } }
  for (let y = 0; y < RY; y++) { const by = Math.min((y / SUB) | 0, GY - 2), w = y === RY - 1 ? [0, 0, 1, 0] : CR[y - by * SUB];
    for (let x = 0; x < RX; x++) { const o = (y * RX + x) * 3;
      for (let m = 0; m < 3; m++) { const g = i => i < 0 ? 2 * tmp[x * 3 + m] - tmp[(RX + x) * 3 + m] : i >= GY ? 2 * tmp[((GY - 1) * RX + x) * 3 + m] - tmp[((GY - 2) * RX + x) * 3 + m] : tmp[(i * RX + x) * 3 + m];
        pos[o + m] = g(by - 1) * w[0] + g(by) * w[1] + g(by + 1) * w[2] + g(by + 2) * w[3]; } } }
  for (let y = 0; y < RY; y++) for (let x = 0; x < RX; x++) {
    const i = y * RX + x, a = (y * RX + Math.min(x + 1, RX - 1)) * 3, b = (y * RX + Math.max(x - 1, 0)) * 3, d = (Math.min(y + 1, RY - 1) * RX + x) * 3, e = (Math.max(y - 1, 0) * RX + x) * 3;
    const ux = pos[a] - pos[b], uy = pos[a + 1] - pos[b + 1], uz = pos[a + 2] - pos[b + 2], vx = pos[d] - pos[e], vy = pos[d + 1] - pos[e + 1], vz = pos[d + 2] - pos[e + 2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1, o = i * 8;
    vbuf[o] = pos[i * 3]; vbuf[o + 1] = pos[i * 3 + 1]; vbuf[o + 2] = pos[i * 3 + 2]; vbuf[o + 3] = nx / l; vbuf[o + 4] = ny / l; vbuf[o + 5] = nz / l; vbuf[o + 6] = x / (RX - 1); vbuf[o + 7] = y / (RY - 1);
  }
}

/* ---------- keadaan ---------- */
let S;
function fresh() {
  return {n: 0, s: 0, s0: 0, sT: 0, ts: -9, dur: .68, l: 0, l0: 0, lT: 0, tl: -9, ldur: .45, metaK: 0, m: 1, open: true, openAt: -9,
    w: new Map(), cloth: new Map(), drag: null, ptr: null, ri: 0};
}
const now = () => S.n * DT;
const wheel = k => { let w = S.w.get(k); if (!w) S.w.set(k, w = {x: 0, v: 0, T: 0}); return w; };
function goto(T) {
  T = Math.round(T); if (T === S.sT) return; const far = Math.abs(T - S.s);
  S.s0 = S.s; S.sT = T; S.ts = now(); S.dur = .68 + .14 * Math.max(0, far - 1);
  S.l0 = S.l; S.lT = T; S.tl = now() + .07; S.ldur = .45 + .14 * Math.max(0, far - 1);
  S.open = false; S.openAt = S.tl + S.ldur * .95; S.drag = null; S.w.set(T, {x: 0, v: 0, T: 0});
  if (!CAPTURE) { loadAround(mod(T, NK), 1).then(() => loadAround(mod(S.sT, NK), 2)); evict(mod(T, NK)); announce(); }
  wake();
}
function swipe(d) { const w = wheel(S.sT); w.T = Math.round(w.T) + d; announce(); wake(); }
function pose(k, n) {
  const d = k - S.s, w = wheel(k).x; let i = n - w, y = 0;
  if (d > 0) { const st = clamp((1 - i) * .13, 0, .39), u = clamp((1 - d - st) / (1 - .39)), o = OUT * (1 - u); i += o; y = -(.19 * o + .035 * o * o); }
  else if (d < 0) { const o = OUT * -d; i -= o; y = .28 * o; }
  const th = i * STEP; return {x: R * Math.sin(th), y: y - R * (1 - Math.cos(th)), r: -th};
}
function downAt(x, y) {
  const k = S.sT; let best = null;
  for (const c of S.cloth.values()) if (c.k === k) { const h = c.hit(x, y); if (h) best = {c, ...h}; }
  const w = wheel(k); S.drag = {k, x0: x, y0: y, x, y, w0: w.x, card: best, px: x, vx: 0, moved: 0, axis: 0}; w.T = w.x; wake();
}
function moveTo(x, y) {
  const g = S.drag; if (g) { g.x = x; g.y = y; g.moved = Math.max(g.moved, Math.hypot(x - g.x0, y - g.y0)); } wake();
}
function up() {
  const g = S.drag; if (!g) return; S.drag = null; const w = wheel(g.k);
  const fling = clamp(-g.vx * .22, -1.2, 1.2) / (R * STEP); w.T = Math.round(w.x + clamp(fling, -.8, .8)); w.v = -g.vx / (R * STEP);
  if (w.T - Math.round(g.w0) > 1 && Math.abs(w.x - g.w0) < 1) w.T = Math.round(g.w0) + 1;
  announce(); wake();
}

/* ---------- langkah tetap ---------- */
function step() {
  if (CAPTURE && !settling) script();
  const t = now() + DT; S.n++;
  S.s = S.s0 + (S.sT - S.s0) * sine((t - S.ts) / S.dur);
  S.l = S.l0 + (S.lT - S.l0) * smooth((t - S.tl) / S.ldur);
  if (!S.open && t >= S.openAt) { S.open = true; S.metaK = S.lT; }
  S.m = clamp(S.m + (S.open ? DT / .42 : -DT / .16));
  for (const [k, w] of S.w) {
    const g = S.drag;
    if (g && g.k === k) { const tx = g.w0 - (g.x - g.x0) / (R * STEP); w.x += (tx - w.x) * .28; w.v = 0; g.vx += ((g.x - g.px) / DT - g.vx) * .12; g.px = g.x; }
    else { const om = 8.6; w.v += (om * om * (w.T - w.x) - 2 * .92 * om * w.v) * DT; w.x += w.v * DT; if (Math.abs(w.T - w.x) < 1e-5 && Math.abs(w.v) < 1e-4) { w.x = w.T; w.v = 0; } }
  }
  // kad aktif: koleksi dalam julat, slot |i| <= 2.9
  const need = new Set(), ks = []; for (let k = Math.floor(S.s - 1); k <= Math.ceil(S.s + 1); k++) if (Math.abs(k - S.s) < 1 + 1e-9 && (Math.abs(k - S.s) < .999 || k === S.sT)) ks.push(k);
  for (const k of ks) { const c = Math.round(wheel(k).x), span = W / H > 2.1 ? 3 : 2 + (Math.abs(wheel(k).x - c) > .02 ? 1 : 0);
    for (let n = c - span; n <= c + span; n++) { const id = k + ':' + n; need.add(id); if (!S.cloth.has(id)) S.cloth.set(id, new Cloth(k, n, pose(k, n))); } }
  let en = 0;
  for (const [id, c] of S.cloth) {
    const o = pose(c.k, c.n); if (!need.has(id)) { const off = Math.abs(c.k - S.s) >= 1 || Math.abs(c.n - wheel(c.k).x) > 2.9; if (off) { S.cloth.delete(id); continue; } }
    let grab = null; const g = S.drag;
    if (g && g.card && g.card.c === c) { const s = Math.sin(o.r), cc = Math.cos(o.r); grab = {lx: g.card.lx, ly: g.card.ly, dx: g.x - (o.x + g.card.lx * cc - g.card.ly * s), dy: (g.y - (o.y + g.card.lx * s + g.card.ly * cc))}; }
    c.step(o, grab); en = Math.max(en, c.en);
  }
  if (S.ptr && !S.drag) { const p = S.ptr; const vx = clamp(p.x - p.lx, -.03, .03), vy = clamp(p.y - p.ly, -.03, .03);
    if (Math.abs(vx) + Math.abs(vy) > 1e-5 && !REDUCE) { for (const c of S.cloth.values()) if (c.hit(p.x, p.y)) c.ripple(p.x, p.y, vx, vy); en = 1; } p.lx = p.x; p.ly = p.y; }
  for (const k of [...S.w.keys()]) if (Math.abs(k - S.sT) > 12) S.w.delete(k);
  return en;
}

/* ---------- label ---------- */
const JIT = K.map((_, i) => ({r: (hash(i + 3.3) - .5) * 7.5, x: (hash(i * 1.7 + 9) - .5) * 5}));
const goo = $('#blobs'), txt = $('#txt'), el = (p, t, c) => { const e = document.createElement(t); if (c) e.className = c; p.appendChild(e); return e; };
const names = K.map((k, i) => { const g = el(goo, 'i'), b = el(txt, 'button', 'name'); b.type = 'button'; b.textContent = k.nama; b.tabIndex = -1;
  b.addEventListener('click', () => { const d = mod(i - S.sT + NK / 2, NK) - NK / 2; goto(S.sT + d); }); return {g, b, w: 0}; });
const mk = c => ({g: el(goo, 'i'), b: el(txt, c === 'arrow' ? 'a' : 'span', c)}), arr = mk('arrow'), m1 = mk('meta'), m2 = mk('meta'), dots = mk('dots');
arr.b.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M3 13 13 3M5 3h8v8"/></svg>'; arr.b.target = '_blank'; arr.b.rel = 'noopener';
const dotEls = [...Array(NP)].map(() => el(dots.b, 'b')), pill = el(dots.b, 'b', 'on');
const DP = 2.55;   // jarak titik (unit u)
function measure() { for (const n of names) n.w = n.b.offsetWidth; }
const tf = (o, x, y, r, s) => { const t = `translate(-50%,-50%) translate(${x.toFixed(2)}px,${y.toFixed(2)}px) rotate(${r.toFixed(3)}deg) scale(${s.toFixed(4)})`; o.b.style.transform = t; o.g.style.transform = t; };
const box = (o, w, h) => { o.g.style.width = w.toFixed(1) + 'px'; o.g.style.height = h.toFixed(1) + 'px'; };
let metaShown = null;
function labels() {
  const u = L / 100, row = 5.05 * u, top0 = (narrow ? 7.4 : 2.7) * u + row / 2, bot0 = narrow ? H / 2 + CH * U / 2 + 2.2 * u + row / 2 : H - 2.7 * u - row * 2.5;
  // narrow: timbunan atas berakhir tepat di atas kad
  const yTop = narrow ? Math.max(top0, H / 2 - CH * U / 2 - 3.6 * u - row * 2.5) : top0;
  const Y = r => { const f = [yTop - row * .7, yTop, yTop + row, yTop + 2 * row, bot0, bot0 + row, bot0 + 2 * row, bot0 + 2.7 * row], q = clamp(r + 3, 0, 7), i = Math.min(Math.floor(q), 6); return f[i] + (f[i + 1] - f[i]) * (q - i); };
  for (let i = 0; i < NK; i++) { const n = names[i], r = mod(i - S.l + NK / 2, NK) - NK / 2, sc = clamp(Math.min(r + 3, 4 - r)), vis = sc > .02;
    n.b.style.visibility = n.g.style.visibility = vis ? 'visible' : 'hidden'; if (!vis) continue;
    box(n, n.w + 3.6 * u, row * 1.04); tf(n, JIT[i].x * u, Y(r), JIT[i].r, sc); }
  const a = mod(S.metaK, NK), k = K[a], w = wheel(S.metaK), cur = mod(Math.round(w.x), NP), key = a + ':' + cur;
  if (metaShown !== key) { metaShown = key; m1.b.textContent = `${String(a + 1).padStart(2, '0')} / ${NK} — ${k.kat}`; m2.b.textContent = k.lokasi;
    const f = k.foto[cur]; arr.b.href = f.commons; arr.b.setAttribute('aria-label', `Kredit foto: ${f.kredit}, ${f.lesen}`); m1.w = m1.b.offsetWidth; m2.w = m2.b.offsetWidth; }
  const m = S.m, p = i => smooth((m * 1.75 - i * .25)), y0 = yTop + 2 * row, jx = JIT[a].x * u, rr = JIT[a].r * .35;
  const put = (o, i, x, y, wd, ht) => { const e = p(i); box(o, wd, ht); tf(o, jx + x * (i ? 1 : .3 + .7 * e), y0 + (y - 0) * (.35 + .65 * e), rr, .25 + .75 * e); o.g.style.visibility = e < .02 ? 'hidden' : 'visible'; o.b.style.opacity = clamp(e * 2 - 1).toFixed(3); };
  put(arr, 0, names[a].w / 2 + 2.6 * u, .35 * u, 3.7 * u, 3.5 * u);
  const left = -names[a].w / 2;   // meta sejajar kiri nama, sedikit berundur
  const xl = Math.max(left, -11 * u);
  put(m1, 1, xl + m1.w / 2 + .5 * u, 3.75 * u, m1.w + 2.2 * u, 2.7 * u);
  put(m2, 2, xl + m2.w / 2 + 1.9 * u, 6.1 * u, m2.w + 2.6 * u, 2.7 * u);
  put(dots, 3, xl + 6.6 * u + .4 * u, 8.45 * u, 14.2 * u, 2.9 * u);
  const f = mod(w.x, NP), i0 = Math.floor(f), fr = f - i0, e = u;
  const X = i => (1.5 + DP * i) * e;
  dotEls.forEach((d, i) => { d.style.left = X(i).toFixed(1) + 'px'; });
  // pil meregang antara dua titik
  let pl, pr; if (i0 < NP - 1) { pl = X(i0 + smooth(fr * 1.6 - .6)) - 1.2 * e; pr = X(i0 + smooth(fr * 1.6)) + 1.2 * e; }
  else { pl = X((NP - 1) * (1 - smooth(fr * 1.6))) - 1.2 * e; pr = X((NP - 1) * (1 - smooth(fr * 1.6 - .6))) + 1.2 * e; }
  pill.style.left = pl.toFixed(1) + 'px'; pill.style.width = (pr - pl).toFixed(1) + 'px';
  stage.classList.toggle('grab', !!S.drag && (S.drag.moved > .004 || CAPTURE));
  const cat = K[mod(S.lT, NK)].kat; if (cat !== tabs.cur) { tabs.cur = cat; for (const b of tabs.els) b.setAttribute('aria-current', b.textContent === cat); }
}
const tabs = {els: [], cur: ''};
for (const c of [...new Set(K.map(k => k.kat))]) { const b = el($('#tabs'), 'button'); b.type = 'button'; b.textContent = c; tabs.els.push(b);
  b.addEventListener('click', () => { for (let d = 1; d <= NK; d++) if (K[mod(S.sT + d, NK)].kat === c) { if (K[mod(S.sT, NK)].kat !== c) goto(S.sT + d); break; } }); }
function layoutNav() {
  const n = document.querySelector('.navgoo').getBoundingClientRect(), set = (s, e) => { const r = e.getBoundingClientRect(), i = document.querySelector('.navgoo ' + s).style; i.left = r.left - n.left + 'px'; i.top = r.top - n.top + 'px'; i.width = r.width + 'px'; i.height = r.height + 'px'; };
  set('.b1', $('#tabs')); set('.b2', $('#mesh')); document.querySelectorAll('.tags code').forEach((c, i) => set('.t' + (i + 1), c));
}
function announce() { const k = K[mod(S.sT, NK)], i = mod(Math.round(wheel(S.sT).T), NP); $('#live').textContent = `${k.nama}, kad ${i + 1} daripada ${NP}: ${k.foto[i].alt}`; }

/* ---------- lukis ---------- */
let wire = false;
function draw() {
  gl.viewport(0, 0, cv.width, cv.height); gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
  gl.uniform2f(uSc, 2 * U / W, 2 * U / H); const dpr = cv.width / W; gl.uniform2f(uPx, CW * U * dpr, CH * U * dpr);
  const held = S.drag && S.drag.card && S.drag.card.c;
  const list = [...S.cloth.values()].sort((a, b) => (a === held) - (b === held) || a.k - b.k || Math.abs(b.n - wheel(b.k).x) - Math.abs(a.n - wheel(a.k).x) || a.n - b.n);
  for (const c of list) {
    const e = tex.get(mod(c.k, NK) + ':' + mod(c.n, NP)); if (!e || !e.t) continue;
    mesh(c); gl.bindBuffer(gl.ARRAY_BUFFER, vb); gl.bufferSubData(gl.ARRAY_BUFFER, 0, vbuf);
    gl.clear(gl.DEPTH_BUFFER_BIT); gl.enable(gl.DEPTH_TEST); gl.depthFunc(gl.LEQUAL); gl.bindTexture(gl.TEXTURE_2D, e.t); gl.uniform1f(uWire, 0);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.drawElements(gl.TRIANGLES, tri.length, gl.UNSIGNED_SHORT, 0);
    if (wire) { gl.disable(gl.DEPTH_TEST); gl.uniform1f(uWire, 1); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, wb); gl.drawElements(gl.LINES, lin.length, gl.UNSIGNED_SHORT, 0); }
  }
  labels();
}

/* ---------- skrip rakaman ---------- */
// 10 s: rehat 0–2.0 → transisi 2.0–3.6 → rehat 3.6–6.0 → transisi 6.0–7.6 → rehat 7.6–10
const EV = [2, 6];
function script() { if (S.ri < EV.length && now() + 1e-9 >= EV[S.ri]) { S.ri++; goto(S.sT + 1); } }

/* ---------- settle: 4 s simulasi tanpa input sebelum t = 0 ---------- */
const SETTLE = 4, CALM = 1e-6;
let settling = false, REST = null;
function settle() {
  S = fresh(); settling = true; let en = 0; for (let i = 0; i < SETTLE / DT; i++) en = step(); settling = false;
  if (!(en < CALM)) throw Error('kain tidak tenang selepas settle: ' + en);
  S.n = 0; REST = S; REST.en = en;   // jam mula semula: t = 0 ialah keadaan rehat
}
function fromRest() {
  const cl = c => { const d = Object.assign(Object.create(Cloth.prototype), c); d.p = c.p.slice(); d.q = c.q.slice(); return d; };
  return {...REST, w: new Map([...REST.w].map(([k, w]) => [k, {...w}])), cloth: new Map([...REST.cloth].map(([k, c]) => [k, cl(c)]))};
}

/* ---------- gelung ---------- */
let awake = true, last = 0, acc = 0, quiet = 0; function wake() { awake = true; quiet = 0; }
function frame(ts) {
  requestAnimationFrame(frame); if (!awake) { last = ts; return; }
  const el = Math.min((ts - last) / 1000, .066); acc += el; last = ts; let en = 0;
  while (acc >= DT) { en = step(); acc -= DT; }
  draw();
  const busy = S.drag || en > 2e-5 || S.s !== S.sT || S.l !== S.lT || S.m < 1 || [...S.w.values()].some(w => w.x !== w.T);
  quiet = busy ? 0 : quiet + el; if (quiet > .25) awake = false;
}
/* ---------- input ---------- */
const wx = e => (e.clientX - W / 2) / U, wy = e => (e.clientY - H / 2) / U;
function bind() {
  let acw = 0, lastW = 0, lock = 0, axw = 0;
  stage.addEventListener('wheel', e => { e.preventDefault(); const t = performance.now(); if (t - lastW > 180) acw = axw = 0; lastW = t; if (t < lock) return;
    const unit = e.deltaMode === 1 ? 30 : 1;
    if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) { axw += e.deltaX * unit; if (Math.abs(axw) > 50) { swipe(Math.sign(axw)); axw = 0; lock = t + 380; } return; }
    acw += e.deltaY * unit; if (Math.abs(acw) > 45) { goto(S.sT + Math.sign(acw)); acw = 0; lock = t + 300; } }, {passive: false});
  stage.addEventListener('pointerdown', e => { if (e.button || e.target.closest('button,a,.nav')) return; stage.setPointerCapture(e.pointerId); downAt(wx(e), wy(e)); });
  stage.addEventListener('pointermove', e => {
    const x = wx(e), y = wy(e), g = S.drag;
    if (g && e.pointerType === 'touch' && !g.axis && Math.hypot(x - g.x0, y - g.y0) > .02) { g.axis = Math.abs(y - g.y0) > Math.abs(x - g.x0) * 1.2 ? 2 : 1; }
    if (g && g.axis === 2) { const dy = y - g.y0; if (Math.abs(dy) > .07) { wheel(g.k).T = Math.round(g.w0); goto(S.sT + (dy < 0 ? 1 : -1)); } return; }
    if (g) moveTo(x, y); else if (e.pointerType === 'mouse') { if (!S.ptr) S.ptr = {x, y, lx: x, ly: y}; S.ptr.x = x; S.ptr.y = y; wake(); } });
  const end = e => { const g = S.drag; if (!g) return;
    if (e.type === 'pointerup' && g.moved < .008 && g.card) { const w = wheel(g.k), d = Math.round(g.card.c.n - w.x); S.drag = null; w.T = Math.round(w.x) + d; announce(); wake(); } else up(); };
  stage.addEventListener('pointerup', end); stage.addEventListener('pointercancel', end); stage.addEventListener('pointerleave', () => { S.ptr = null; });
  stage.addEventListener('keydown', e => { const f = {ArrowDown: () => goto(S.sT + 1), ArrowUp: () => goto(S.sT - 1), ArrowRight: () => swipe(1), ArrowLeft: () => swipe(-1)}[e.key]; if (f) { e.preventDefault(); f(); } });
  $('#mesh').addEventListener('click', e => { wire = !wire; e.currentTarget.setAttribute('aria-pressed', wire); wake(); });
  addEventListener('resize', () => { layout(); measure(); wake(); });
}
window.deckState = () => ({koleksi: mod(S.sT, NK), kad: mod(Math.round(wheel(S.sT).x), NP), s: S.s, w: wheel(S.sT).x, langkah: S.n, tidur: !awake, rehatEn: REST && REST.en});
window.seek = t => { if (!REST) settle(); const n = Math.max(0, Math.round(t / DT)); S = fromRest(); while (S.n < n) step();   // sentiasa dari rehat
  const lb = $('#labels'); lb.style.display = 'none'; void lb.offsetWidth; lb.style.display = '';   // paksa raster label baharu: piksel tak bergantung pada sejarah seek
  draw(); gl.finish(); };
window.ready = (async () => {
  await Promise.all([document.fonts.load('400 20px "Host Grotesk"'), document.fonts.load('500 20px "Host Grotesk"'), document.fonts.load('400 12px "JetBrains Mono"')]); await document.fonts.ready;
  S = fresh(); layout(); measure(); bind0();
  if (CAPTURE) { await loadAround(0, NK / 2); settle(); window.seek(0); }
  else { await loadAround(0, 0); bind(); announce(); requestAnimationFrame(t => { last = t; frame(t); }); loadAround(0, 1).then(() => loadAround(0, 2)); }
})();
function bind0() { const st = $('#stage'); st.dataset.koleksi = NK; }
})();
