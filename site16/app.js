(() => {
'use strict';
const CAP = new URLSearchParams(location.search).has('capture'), N = FOTO.length;
const $ = id => document.getElementById(id), root = $('curl'), cv = $('cv'), [l1, l2] = $('cap').children;
const CW = 713, CH = 434, GAP = 12, PITCH = CW + GAP, DUR = 1.45;
const mod = (a, n) => ((a % n) + n) % n, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

/* ---------- shader ----------
   Semua koordinat dalam unit rujukan (1440), asal di pusat kad, y ke bawah.
   Lipatan = lapis depan diricih selari dengan garis pepenjuru, terputus di garis.
   Peta songsang: sumber = p - t * A(jarak, q). Di luar garis nampak jalur rata di bawah. */
const VS = `#version 300 es
in vec2 a; void main(){ gl_Position = vec4(a, 0., 1.); }`;
const FS = `#version 300 es
precision highp float; precision highp sampler2DArray;
uniform sampler2DArray tex; uniform vec2 res; uniform float cy, U, pos, mot, inset; uniform int n;
out vec4 o;
const vec2 CARD = vec2(${CW}., ${CH}.); const float PITCH = ${PITCH}.;
const vec2 PR = vec2(400., -343.), DR = vec2(.7763, .6304);   // puncak kanan, arah garis ke bawah
const vec2 PL = vec2(-440., 312.), DL = vec2(-.7133, -.7009); // hujung kiri, arah garis ke atas

// x: 0 di garis .. 1 di tempat lipatan mula
float ramp(float x){ float r = clamp(1. - x, 0., 1.); const float k = .42; float v = r < k ? r * r / (2. * k) : r - k * .5; return v / (1. - k * .5); }
// hasil: x = jarak ke garis (dalam > 0), y = q sepanjang garis
vec2 polar(vec2 p, vec2 P, vec2 D, float side){ vec2 r = p - P; vec2 nn = vec2(D.y, -D.x) * side; return vec2(-dot(r, nn), dot(r, D)); }
vec2 PRi(){ return PR - vec2(inset, 0.); }
vec2 PLi(){ return PL + vec2(inset, 0.); }
float widthR(float q){ return 199. + .38 * clamp(q, -120., 620.); }
float widthL(float q){ return 225. - .20 * clamp(q, -150., 420.); }
float ampR(float d, float q){ return (205. + .62 * clamp(q, -120., 620.)) * ramp(d / widthR(q)) * (1. + .22 * mot); }
float ampL(float d, float q){
  float lobe = 58. * smoothstep(150., 600., q) * smoothstep(60., 210., d) * (1. - smoothstep(230., 420., d));
  return (142. + .12 * clamp(q, -150., 420.)) * ramp(d / widthL(q)) * (1. + .30 * mot) - lobe; }
const vec2 NR = vec2(DR.y, -DR.x), NL = vec2(DL.y, -DL.x);       // ke luar lipatan
vec2 warp(vec2 p){
  vec2 a = polar(p, PRi(), DR, 1.), b = polar(p, PLi(), DL, 1.);
  if (a.x > 0.) p += DR * ampR(a.x, a.y);
  if (b.x > 0.) p += DL * ampL(b.x, b.y);
  return p;
}
// jalur kad rata: rgb sudah didarab alfa
vec4 strip(vec2 s, vec2 gx, vec2 gy){
  float f = s.x / PITCH + pos, id = floor(f + .5), sc = 1. - .056 * mot;
  vec2 c = vec2((id - pos) * PITCH, 0.), q = (s - c) / sc, h = CARD * .5;
  float i = mod(id, float(n));
  vec2 w = vec2(length(vec2(gx.x, gy.x)), length(vec2(gx.y, gy.y))) / sc + 1e-4, e = clamp((h - abs(q)) / w + .5, 0., 1.);
  float al = e.x * e.y; if (al <= 0.) return vec4(0.);
  vec3 t = textureGrad(tex, vec3(q / CARD + .5, i), gx / CARD / sc, gy / CARD / sc).rgb;
  return vec4(t * al, al);
}
// bentuk kain: ceruk gelap di pangkal, bonggol terang, gelap dan biru ke arah garis. k: 0 pangkal .. 1 garis
vec3 shade(vec3 c, float cov, float k, float d){
  float hollow = smoothstep(.0, .30, k) * (1. - smoothstep(.30, .62, k)), crest = smoothstep(.50, .76, k) * (1. - smoothstep(.78, .95, k)), lip = smoothstep(.84, 1., k);
  float g = 1. + mot * .25;
  c *= 1. - cov * (.17 * hollow + .26 * lip) * g;
  c += cov * crest * .085 * g * (.35 + c);
  c = mix(c, c * vec3(.42, .70, 1.12) + vec3(.0, .05, .24), cov * .72 * smoothstep(.42, 1., k));
  return c + cov * vec3(.10, .42, .70) * exp(-max(d, 0.) / 8.);
}
void main(){
  vec2 px = vec2(gl_FragCoord.x, res.y - gl_FragCoord.y);
  vec2 p = (px - vec2(res.x * .5, cy)) / U; float h = 1. / U;
  vec3 bg = mix(vec3(.988), vec3(.906), clamp((px.y / res.y - .70) / .30, 0., 1.));
  vec2 a = polar(p, PRi(), DR, 1.), b = polar(p, PLi(), DL, 1.);
  float kr = 1. - clamp(a.x / widthR(a.y), 0., 1.), kl = 1. - clamp(b.x / widthL(b.y), 0., 1.);
  // sebaran spektrum merentas garis: merah terdorong ke luar, biru ke dalam (nilai = separuh jarak)
  float sig = 15. * (1. + .30 * mot), sr = sig * kr * kr, sl = sig * kl * kl;
  vec2 off = NR * sr + NL * sl; float spread = 2. * length(off) * U;
  // bila kabur tak menyentuh garis (jauh di luar) cuma perlu satu sampel rata
  bool farOut = min(a.x, b.x) < -2.2 * sig;
  // lapis rata di bawah + bayang lipatan (hanya sejauh kain ada di tepi garis)
  vec4 f0 = vec4(0.); vec3 under = bg;
  if (min(a.x, b.x) < 2.2 * sig) {
    f0 = strip(p, vec2(h, 0.), vec2(0., h)); float sh = 0.;
    if (a.x < 2.2 * sig) { float yy = abs(warp(p + NR * (a.x - 2.)).y), t = max(-a.x, 0.); sh = (1. - smoothstep(150., 225., yy)) * (.56 * exp(-t / 16.) + .36 * exp(-t / 46.)); }
    if (b.x < 2.2 * sig) { float yy = abs(warp(p + NL * (b.x - 2.)).y), t = max(-b.x, 0.); sh = max(sh, (1. - smoothstep(150., 225., yy)) * (.56 * exp(-t / 16.) + .36 * exp(-t / 46.))); }
    under = bg * (1. - f0.a) * (1. - sh * .20 * smoothstep(0., .25, sh)) + f0.rgb * (1. - sh);
  }
  vec3 col;
  if (farOut) col = under;
  else {
    vec2 ex = vec2(h * .5, 0.), ey = ex.yx, pj = p;
    if (a.x < 1.5) pj += NR * (a.x - 1.5);
    if (b.x < 1.5) pj += NL * (b.x - 1.5);
    vec2 gx = warp(pj + ex) - warp(pj - ex), gy = warp(pj + ey) - warp(pj - ey);
    int S = spread < .25 ? 1 : int(clamp(ceil(spread * .5), 8., 30.));
    vec3 acc = vec3(0.), wt = vec3(0.);
    for (int j = 0; j < S; j++) {
      float u = (float(j) + .5) / float(S);
      vec3 w = S == 1 ? vec3(1.) : vec3(smoothstep(.34, .84, u), smoothstep(.12, .46, u) * (1. - smoothstep(.54, .88, u)), 1. - smoothstep(.16, .66, u));
      vec2 q = p - off * (u * 2. - 1.); float da = a.x + sr * (u * 2. - 1.), db = b.x + sl * (u * 2. - 1.), d = min(da, db);
      float in1 = S == 1 ? 1. : clamp(d / max(spread / float(S) / U, h) + .5, 0., 1.);
      vec3 c = under;
      if (in1 > 0.) {
        vec2 qq = q; if (da < 0.) qq += NR * da; if (db < 0.) qq += NL * db;
        vec4 f = strip(warp(qq), gx, gy);
        float k = max(1. - clamp(da / widthR(a.y), 0., 1.), 1. - clamp(db / widthL(b.y), 0., 1.));
        // di luar kain: nampak apa yang di bawah (dekat garis) atau latar
        vec3 base = bg;
        c = mix(under, shade(base * (1. - f.a) + f.rgb, f.a, k, d), in1);
      }
      acc += c * w; wt += w;
    }
    col = acc / wt;
  }
  o = vec4(clamp(col, 0., 1.), 1.);
}`;

let gl, prog, loc = {}, fallback = false, W = 0, H = 0, dpr = 1, view = {u: 1, cy: 0, inset: 0};
function initGL() {
  gl = cv.getContext('webgl2', {alpha: false, antialias: false, depth: false, preserveDrawingBuffer: CAP, powerPreference: 'high-performance'});
  if (!gl) return false;
  const sh = (t, s) => { const x = gl.createShader(t); gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw Error(gl.getShaderInfoLog(x)); return x; };
  prog = gl.createProgram(); gl.attachShader(prog, sh(gl.VERTEX_SHADER, VS)); gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FS)); gl.linkProgram(prog);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw Error(gl.getProgramInfoLog(prog));
  gl.useProgram(prog);
  gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer()); gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const at = gl.getAttribLocation(prog, 'a'); gl.enableVertexAttribArray(at); gl.vertexAttribPointer(at, 2, gl.FLOAT, false, 0, 0);
  for (const k of ['res', 'cy', 'U', 'pos', 'mot', 'inset', 'n', 'tex']) loc[k] = gl.getUniformLocation(prog, k);
  return true;
}
function upload(imgs) {
  const w = imgs[0].naturalWidth, h = imgs[0].naturalHeight;
  gl.bindTexture(gl.TEXTURE_2D_ARRAY, gl.createTexture());
  gl.texStorage3D(gl.TEXTURE_2D_ARRAY, 1 + Math.floor(Math.log2(Math.max(w, h))), gl.RGBA8, w, h, N);
  gl.pixelStorei(gl.UNPACK_COLORSPACE_CONVERSION_WEBGL, gl.NONE);
  imgs.forEach((im, i) => gl.texSubImage3D(gl.TEXTURE_2D_ARRAY, 0, 0, 0, i, w, h, 1, gl.RGBA, gl.UNSIGNED_BYTE, im));
  gl.generateMipmap(gl.TEXTURE_2D_ARRAY);
  const P = (k, v) => gl.texParameteri(gl.TEXTURE_2D_ARRAY, k, v);
  P(gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); P(gl.TEXTURE_MAG_FILTER, gl.LINEAR); P(gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE); P(gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const an = gl.getExtension('EXT_texture_filter_anisotropic'); if (an) P(an.TEXTURE_MAX_ANISOTROPY_EXT, Math.min(8, gl.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)));
}

/* ---------- keadaan ---------- */
let pos = 0, mot = 0, anim = null, drag = null, raf = 0, shown = -1;
// laju masuk 0.55 s, puncak, ekor panjang (ukuran rujukan)
const ease = p => p <= 0 ? 0 : p >= 1 ? 1 : (() => { const a = .34; return p < a ? Math.pow(p / a, 2.6) * .40 : 1 - .60 * Math.pow(1 - (p - a) / (1 - a), 2.9); })();
const bump = p => p <= 0 || p >= 1 ? 0 : (q => q * q * (3 - 2 * q))(p < .30 ? p / .30 : p < .42 ? 1 : 1 - (p - .42) / .58);

function label() {
  const i = mod(Math.round(pos), N); if (i === shown) return; shown = i; const f = FOTO[i];
  l1.textContent = f.a; l2.textContent = f.b; $('num').textContent = String(i + 1).padStart(2, '0') + '/' + N;
  [...$('dots').children].forEach((d, k) => k === i ? d.setAttribute('aria-current', 'true') : d.removeAttribute('aria-current'));
  cv.setAttribute('aria-label', f.alt); if (fallback) { $('fb').src = 'media/' + f.file; $('fb').alt = f.alt; }
}
function draw() {
  label(); if (fallback) return;
  gl.viewport(0, 0, cv.width, cv.height);
  gl.uniform2f(loc.res, cv.width, cv.height); gl.uniform1f(loc.cy, view.cy * dpr); gl.uniform1f(loc.U, view.u * dpr);
  gl.uniform1f(loc.pos, mod(pos, N)); gl.uniform1f(loc.mot, mot); gl.uniform1f(loc.inset, view.inset + 34 * mot); gl.uniform1i(loc.n, N); gl.uniform1i(loc.tex, 0);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}
function layout() {
  W = root.clientWidth; H = root.clientHeight; dpr = Math.min(devicePixelRatio || 1, 2);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
  const small = W <= 700;
  view.u = small ? W * .76 / CW : Math.min(W / 1440, H / 780); view.cy = H * (small ? .48 : .504); view.inset = small ? 62 : 0;
  root.style.setProperty('--u', view.u); root.style.setProperty('--cy', view.cy + 'px'); root.style.setProperty('--t', small ? 1 : clamp(view.u, .86, 1.6));
  draw();
}

/* ---------- gerak ---------- */
const now = () => performance.now() / 1000, calm = matchMedia('(prefers-reduced-motion: reduce)');
function tick() {
  raf = 0; const t = now();
  if (drag) {                                  // seret: jalur ikut jari, lipatan ikut laju
    const dt = Math.min(.05, Math.max(.001, t - drag.t)), v = Math.abs(pos - drag.p) / dt; drag.t = t; drag.p = pos;
    mot += (Math.min(1, v / 1.1) - mot) * (1 - Math.exp(-dt * 9)); draw(); raf = requestAnimationFrame(tick); return;
  }
  if (!anim) return;
  const p = clamp((t - anim.t0) / anim.dur, 0, 1), e = anim.free ? 1 - Math.pow(1 - p, 3) : ease(p);
  pos = anim.from + (anim.to - anim.from) * e;
  mot = Math.max(anim.free ? 0 : bump(p) * anim.peak, anim.m0 * Math.pow(1 - p, 2));
  if (p >= 1) { pos = mod(anim.to, N); mot = 0; anim = null; $('live').textContent = `${FOTO[pos].a}, ${FOTO[pos].b}, ${pos + 1} daripada ${N}`; }
  draw(); if (anim) raf = requestAnimationFrame(tick);
}
function run(to, free) {
  const dist = Math.abs(to - pos); if (!dist) { if (mot) { mot = 0; draw(); } return; }
  const dur = calm.matches ? .001 : free ? .45 + .7 * Math.min(1, dist) : DUR * Math.min(1.5, 1 + .12 * (dist - 1));
  anim = {from: pos, to, t0: now(), dur: Math.max(dur, .001), m0: mot, free, peak: Math.min(1, .4 + dist)}; if (!raf) raf = requestAnimationFrame(tick);
}
const step = d => { const base = anim ? anim.to : Math.round(pos); if (Math.abs(base + d - pos) > 2.2) return; run(base + d, false); };
const goTo = i => { const base = Math.round(pos), d = mod(i - base + N / 2, N) - N / 2; if (d || anim) run(base + d, false); };

/* ---------- kawalan ---------- */
function controls() {
  root.addEventListener('pointerdown', e => {
    if (e.button || e.target.closest('.dots')) return;
    drag = {id: e.pointerId, x: e.clientX, x0: e.clientX, pos0: pos, moved: false, wasAnim: anim, p: pos, t: now(), hist: []};
  });
  root.addEventListener('pointermove', e => {
    if (!drag || e.pointerId !== drag.id) return;
    const dx = e.clientX - drag.x0;
    if (!drag.moved) { if (Math.abs(dx) < 6) return; drag.moved = true; anim = null; drag.pos0 = pos; drag.x0 = e.clientX; drag.t = now(); drag.p = pos; root.classList.add('drag'); root.setPointerCapture(e.pointerId); if (!raf) raf = requestAnimationFrame(tick); return; }
    pos = drag.pos0 - dx / (PITCH * view.u); drag.hist.push([now(), pos]); if (drag.hist.length > 6) drag.hist.shift();
  });
  const up = e => {
    if (!drag || e.pointerId !== drag.id) return; const d = drag; drag = null; root.classList.remove('drag');
    if (!d.moved) { if (e.type === 'pointerup') step(e.clientX < W / 2 ? -1 : 1); return; }
    const a = d.hist[0], b = d.hist[d.hist.length - 1], fresh = b && now() - b[0] < .09, v = fresh && b[0] > a[0] ? (b[1] - a[1]) / (b[0] - a[0]) : 0;
    const base = Math.round(d.pos0), off = pos - base; let to = Math.round(pos);
    if (to === base && (Math.abs(off) > .16 || Math.abs(v) > .55)) to = base + Math.sign(Math.abs(v) > .55 ? v : off);
    cancelAnimationFrame(raf); raf = 0; if (to === pos) { pos = mod(to, N); mot = 0; draw(); } else run(to, true);
  };
  root.addEventListener('pointerup', up); root.addEventListener('pointercancel', up);
  let acc = 0, last = 0, lock = 0;             // satu isyarat roda = satu slide
  root.addEventListener('wheel', e => {
    e.preventDefault(); const t = now(), d = Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY, k = e.deltaMode === 1 ? 16 : e.deltaMode === 2 ? H : 1;
    if (t - last > .18) acc = 0; last = t; if (t < lock) return; acc += d * k;
    if (Math.abs(acc) > 40) { step(Math.sign(acc)); acc = 0; lock = t + .75; }
  }, {passive: false});
  addEventListener('keydown', e => {
    if (e.altKey || e.ctrlKey || e.metaKey) return;
    if (['ArrowRight', 'ArrowDown', 'PageDown'].includes(e.key)) { e.preventDefault(); step(1); }
    else if (['ArrowLeft', 'ArrowUp', 'PageUp'].includes(e.key)) { e.preventDefault(); step(-1); }
    else if (e.key === 'Home') goTo(0); else if (e.key === 'End') goTo(N - 1);
  });
}

/* ---------- rakaman ---------- */
const R = 1.2; // rehat · 1.45 · rehat · 1.45 · rehat
window.seek = t => {
  t = clamp(t, 0, 10); anim = drag = null; const t1 = R, t2 = R + DUR + R, f = s => clamp((t - s) / DUR, 0, 1);
  pos = ease(f(t1)) + ease(f(t2)); mot = bump(f(t1)) + bump(f(t2)); draw(); if (gl) gl.finish();
  return new Promise(r => requestAnimationFrame(() => requestAnimationFrame(() => r({pos, mot}))));
};
window.state = () => ({pos, mot, moving: !!(anim || drag), slide: mod(Math.round(pos), N)});

window.ready = (async () => {
  FOTO.forEach((f, i) => { const b = document.createElement('button'); b.type = 'button'; b.setAttribute('aria-label', `Slide ${i + 1}: ${f.b}`); b.addEventListener('click', () => goTo(i)); $('dots').append(b); });
  fallback = !initGL(); if (fallback) { cv.hidden = true; $('fb').hidden = false; }
  const imgs = fallback ? [] : await Promise.all(FOTO.map(f => { const im = new Image(); im.src = 'media/' + f.file; return im.decode().then(() => im); }));
  await document.fonts.load('500 14px "Host Grotesk"'); await document.fonts.ready;
  if (!fallback) { upload(imgs); cv.addEventListener('webglcontextlost', e => e.preventDefault()); cv.addEventListener('webglcontextrestored', () => { initGL(); upload(imgs); draw(); }); }
  layout(); addEventListener('resize', layout); if (!CAP) controls();
  await new Promise(r => requestAnimationFrame(() => requestAnimationFrame(r)));
})();
})();
