/* Lorong Neon — Indeks Malam '26 (site13)
   A: angka gergasi 01–08 + karusel poster menegak (dipandu skrol, sticky)
   B: sfera radial 3D (kanvas) yang mengembang ikut skrol; klik thumbnail = panel poster
   ?capture : skrol & animasi ditentukan sepenuhnya oleh window.seek(t), t ∈ [0, 12] s */
(() => {
'use strict';
const CAP = new URLSearchParams(location.search).has('capture');
const root = document.documentElement;
if (CAP) root.classList.add('capture');
if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const $ = s => document.querySelector(s);
const clamp = (v, a = 0, b = 1) => Math.min(b, Math.max(a, v));
const lerp = (a, b, t) => a + (b - a) * t;
const ease = t => t * t * (3 - 2 * t);
const easeIO = t => t < .5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;

/* ---------------- data ---------------- */
// petak catur: corak baris '1' = petak berwarna
const chk = (rows, cell, color, pos) => `<div class="chk" style="${pos};grid-template-columns:repeat(${rows[0].length},${cell}px);grid-auto-rows:${cell}px">` +
  rows.join('').split('').map(c => `<i${c === '1' ? ` style="background:${color}"` : ''}></i>`).join('') + '</div>';
const img = (src, x, y, w, h, op = '50% 50%') => `<img src="media/${src}" alt="" style="left:${x}px;top:${y}px;width:${w}px;height:${h}px;object-position:${op}" draggable="false">`;

const POSTERS = [
  { place: 'Jalan Alor', city: 'Kuala Lumpur', photos: ['alor.jpg'], size: '1.41 MB', date: '06 Nov 2026 · 22:14',
    alt: 'Poster 01: gerai makan Jalan Alor dengan angka 24 magenta dan petak catur putih',
    art: `<span class="sm" style="left:18px;top:15px;letter-spacing:.1em">JALAN ALOR</span>` + chk(['101', '010', '101'], 7, '#111', 'right:18px;top:11px') +
      img('alor.jpg', 24, 40, 336, 420, '38% 50%') +
      `<span class="t" style="left:-10px;top:150px;font:500 290px/.8 Inter;letter-spacing:-.07em;color:#e41ccf">24</span>` +
      chk(['1010', '0101', '1010'], 44, '#f4f4f1', 'left:70px;top:190px') +
      `<span class="mono" style="left:24px;top:470px">buka 24 jam · 3.1456° U · 101.7088° T</span><span class="sm" style="right:18px;top:470px">01</span>` },
  { place: 'Lebuh Kimberley', city: 'George Town', photos: ['kimberley.jpg'], size: '1.38 MB', date: '13 Nov 2026 · 21:44',
    alt: 'Poster 02: gerai penjaja Lebuh Kimberley di bawah lapisan putih, angka 26 biru berisi foto',
    art: img('kimberley.jpg', 0, 0, 360, 500, '58% 50%') + `<div class="wash" style="inset:0"></div>` +
      `<span class="sm" style="left:22px;top:34px;font:400 17px/1 Inter">george town</span>` +
      `<span class="sm" style="left:22px;top:226px;font:400 15px/1 Inter">11</span><span class="sm" style="right:22px;top:226px;font:400 15px/1 Inter">07–26</span>` +
      `<span class="t" style="left:-16px;top:262px;font:600 286px/.8 Inter;letter-spacing:-.06em;color:#2f6fe0;mix-blend-mode:multiply">26</span>` +
      chk(['101', '010', '101'], 8, '#111', 'left:168px;top:300px') },
  { place: 'LRT Bandaraya', city: 'Kuala Lumpur', photos: ['lebuhraya.jpg', 'bandaraya.jpg'], size: '1.22 MB', date: '13 Nov 2026 · 23:48',
    alt: 'Poster 03: jalan kosong dengan angka 2026 kelabu di atas, kereta LRT di stesen Bandaraya di bawah',
    art: img('lebuhraya.jpg', 0, 0, 360, 205, '50% 62%') + `<div class="wash" style="left:0;top:0;width:360px;height:205px;background:rgba(246,246,244,.84)"></div>` +
      `<span class="t" style="left:4px;top:44px;font:500 132px/.8 Inter;letter-spacing:-.06em;color:#c3c2be">2026</span>` +
      `<div class="box" style="right:16px;top:180px;width:12px;height:12px;background:#e3201b"></div>` +
      `<span class="mono" style="right:34px;top:181px;color:#e3201b">LRT · LALUAN KELANA JAYA · 23:48</span>` +
      img('bandaraya.jpg', 0, 205, 360, 295, '46% 50%') },
  { place: 'Changkat', city: 'Kuala Lumpur', photos: ['changkat.jpg'], size: '1.09 MB', date: '14 Nov 2026 · 00:21',
    alt: 'Poster 04: kaki lima gelap Changkat, angka 09-21 putih dan label “malam masih muda”',
    art: `<div class="box" style="inset:0;background:#0c0c0f"></div>` + img('changkat.jpg', 0, 0, 360, 500, '26% 50%') +
      chk(['101', '010', '101'], 22, '#27e3e4', 'left:206px;top:44px') +
      `<div class="box" style="left:44px;top:150px;width:316px;height:1px;background:rgba(255,255,255,.45)"></div>` +
      `<div class="box" style="left:44px;top:282px;width:316px;height:1px;background:rgba(255,255,255,.45)"></div>` +
      `<span class="mono" style="left:58px;top:156px;color:#ddd">kuala lumpur&#9;&#9;changkat</span>` +
      `<span class="t" style="left:-30px;top:178px;font:500 148px/.8 Inter;letter-spacing:-.05em;color:#f4f4f2">09-21</span>` +
      `<span class="mono" style="left:58px;top:262px;color:#ddd">nov-14 · 00217 · 3.1486 U</span>` +
      `<span class="mono" style="left:14px;top:330px;color:#cf5cf2;line-height:1.6">lepak sampai kedai tutup.<br>jalan kaki balik ikut lorong belakang,<br>lampu jalan berkelip, kucing ikut sama.<br>semua orang kata esok kerja —<br>tak ada siapa yang balik dulu.</span>` +
      `<div class="box" style="left:150px;top:408px;width:194px;height:62px;background:#fff;border-radius:3px"></div>` +
      `<span class="sm" style="left:162px;top:418px;font:500 19px/1.15 Inter;color:#111">malam masih<br>muda</span>` },
  { place: 'Hang Lekir', city: 'Kuala Lumpur', photos: ['gerai.jpg', 'heklir.jpg'], size: '1.27 MB', date: '15 Nov 2026 · 21:30',
    alt: 'Poster 05: dua foto bersebelahan — gerai makanan dan papan neon Jalan Hang Lekir, teks 21:30 menegak',
    art: img('gerai.jpg', 0, 0, 180, 500, '42% 50%') + img('heklir.jpg', 180, 0, 180, 500, '62% 50%') +
      `<div class="box" style="left:198px;top:118px;width:98px;height:98px;border:1px solid #d6e04c"></div>` +
      `<div class="box" style="left:180px;top:62px;width:180px;height:1px;background:rgba(255,255,255,.5)"></div>` +
      `<div class="box" style="left:180px;top:448px;width:180px;height:1px;background:rgba(255,255,255,.5)"></div>` +
      `<span class="t" style="left:132px;top:92px;font:500 128px/.8 Inter;letter-spacing:-.04em;color:rgba(236,236,232,.92);transform:rotate(90deg);transform-origin:0 0">21:30</span>` +
      `<span class="mono" style="left:190px;top:456px;color:#eee">bukit bintang · hang lekir</span>` },
  { place: 'Jonker', city: 'Melaka', photos: ['jonker.jpg', 'ipoh.jpg'], size: '1.33 MB', date: '21 Nov 2026 · 20:05',
    alt: 'Poster 06: gerai goreng tiram pasar malam Jonker, jalur stesen Ipoh di atas, perkataan MELAKA merah menegak',
    art: `<div class="box" style="inset:0;background:#0b0b0b"></div>` + img('ipoh.jpg', 0, 0, 360, 118, '50% 58%') +
      img('jonker.jpg', 0, 124, 360, 376, '36% 50%') +
      `<span class="t" style="left:84px;top:4px;font:500 92px/.8 Inter;letter-spacing:-.03em;color:#ff2b2b;transform:rotate(90deg);transform-origin:0 0">MELAKA</span>` +
      chk(['101', '000', '101'], 13, '#ff2b2b', 'left:296px;top:138px') +
      `<div class="box" style="left:92px;top:124px;width:1px;height:376px;background:rgba(255,43,43,.7)"></div>` +
      `<span class="mono" style="left:100px;top:452px;color:#f1f1f1;line-height:1.5">pasar malam jonker · jumaat<br>goreng tiram · kuih lobak · RM 7</span>` },
  { place: 'Bukit Bintang', city: 'Kuala Lumpur', photos: ['starhill.jpg'], size: '1.19 MB', date: '24 Nov 2026 · 21:02',
    alt: 'Poster 07: bangunan Bukit Bintang waktu malam, angka 8 biru dan anak panah oren',
    art: chk(['0110', '1001'], 34, '#d9d8d5', 'left:120px;top:0') +
      img('starhill.jpg', 0, 68, 272, 362, '40% 50%') +
      `<span class="t" style="left:58px;top:118px;font:500 300px/.8 Inter;color:#2563eb">8</span>` +
      `<div class="box" style="left:272px;top:120px;width:88px;height:240px;background:#f29d12;clip-path:polygon(0 0,46% 0,100% 50%,46% 100%,0 100%,54% 50%)"></div>` +
      `<span class="mono" style="left:16px;top:446px;color:#111;line-height:1.5">bukit bintang · 21:02<br>hujan baru berhenti</span>` },
  { place: 'Jelatek', city: 'Kuala Lumpur', photos: ['durian.jpg', 'jelatek.jpg'], size: '1.46 MB', date: '27 Nov 2026 · 19:58',
    alt: 'Poster 08: gerai durian di atas dan pasar malam Jelatek dari udara di bawah, angka 30 putih dan hitam',
    art: img('durian.jpg', 0, 0, 252, 246, '40% 50%') + img('jelatek.jpg', 0, 262, 360, 238, '50% 55%') +
      `<span class="t" style="left:30px;top:86px;font:500 230px/.8 Inter;letter-spacing:-.05em;color:#fff">3</span>` +
      `<span class="t" style="left:168px;top:86px;font:500 230px/.8 Inter;letter-spacing:-.05em;color:#111;mix-blend-mode:difference;filter:invert(1)">0</span>` +
      `<span class="mono" style="left:262px;top:16px;color:#111;line-height:1.5">jelatek<br>pasar malam<br>khamis</span>` },
];
const N = POSTERS.length;
const pad = n => String(n).padStart(2, '0');
const artHTML = (p, i) => `<div class="art" data-i="${i}">${p.art}</div>`;

const CREDITS = [
  ['alor.jpg', 'Jalan Alor - Kuala Lumpur', 'IQRemix', 'CC BY-SA 2.0', 'File:Jalan_Alor_-_Kuala_Lumpur.jpg'],
  ['kimberley.jpg', 'Hawker stalls at night on Lebuh Kimberley, George Town', 'philip.mallis', 'CC BY-SA 2.0', 'File:Hawker_stalls_at_night_on_Lebuh_Kimberley_(Kimberley_Street)_in_George_Town,_Penang_-_53799515524.jpg'],
  ['lebuhraya.jpg', 'Kuala Lumpur avenue night 02', 'Aumars', 'CC BY-SA 4.0', 'File:Kuala_Lumpur_avenue_night_02.jpg'],
  ['bandaraya.jpg', 'LRT Bandaraya at night 20 Jan 2019', 'Derkommander0916', 'CC BY-SA 4.0', 'File:LRT_Bandaraya_at_night_20_Jan_2019.jpg'],
  ['changkat.jpg', 'Night in Changkat Bukit Bintang', 'Kojach', 'CC BY 2.0', 'File:Night_in_Changkat_Bukit_Bintang1.jpg'],
  ['gerai.jpg', 'Chinese food in Bukit Bintang at night', 'Vyacheslav Argenberg', 'CC BY 4.0', 'File:Kuala_Lumpur,_Malaysia,_Chinese_food_in_Bukit_Bintang_at_night.jpg'],
  ['heklir.jpg', 'Kuala Lumpur Chinatown night — Jalan Hang Lekir', 'Marek Ślusarczyk (Tupungato)', 'CC BY 3.0', 'File:59_Kuala_Lumpur_Chinatown_night_-_restaurants_at_Jalan_Hang_Lekir_street.jpg'],
  ['jonker.jpg', 'Fried oyster and carrot cake stall, Jonker Street Night Market', 'Philip Mallis', 'CC BY-SA 2.0', 'File:Fried_oyster_and_carrot_cake_stall_at_Jonker_Street_Night_Market_in_Melaka,_Malaysia.jpg'],
  ['ipoh.jpg', 'Ipoh Train Station At Night', 'Leonardo0511', 'CC BY-SA 4.0', 'File:Ipoh_Train_Station_At_Night.jpg'],
  ['starhill.jpg', 'Bukit Bintang night view 03', 'Elizabeth Xiong', 'CC BY 4.0', 'File:Fahrenheit_88_shopping_mall_night_view_in_Bukit_Bintang_Kuala_Lumpur.jpg_03.jpg'],
  ['durian.jpg', 'Bukit Bintang at Night (10437410996)', 'Fabio Achilli', 'CC BY 2.0', 'File:Bukit_Bintang_at_Night,_Kuala_Lumpur,_Malaysia_(10437410996).jpg'],
  ['jelatek.jpg', 'Night market near Jelatek LRT Putra Station', 'naim fadil', 'CC BY-SA 2.0', 'File:Night_market_or_pasar_malam_near_Jelatek_LRT_Putra_Station.jpg'],
];
$('#credits').innerHTML = CREDITS.map(c => `<li><span>${c[0]}</span><span>${c[1]} — ${c[2]}, ${c[3]} · <a href="https://commons.wikimedia.org/wiki/${encodeURI(c[4])}" rel="noopener">Commons</a></span></li>`).join('');

/* ---------------- ukuran ---------------- */
let W = 0, H = 0, S = 0, idxTop = 0, grafTop = 0, grafLen = 1, posterH = 0, posterW = 0, slot = 0, mobile = false;
function measure() {
  W = root.clientWidth; H = window.innerHeight; mobile = W <= 700;
  S = H * .62; posterH = H * (mobile ? .34 : .48); posterW = posterH * .72; slot = H * (mobile ? .5 : .642);
  root.style.setProperty('--posterH', posterH + 'px'); root.style.setProperty('--posterW', posterW + 'px');
  cards.forEach(c => { c.firstElementChild.style.transform = `scale(${posterW / 360})`; });
  idxTop = $('#indeks').offsetTop; grafTop = $('#graf').offsetTop; grafLen = $('#graf').offsetHeight - H;
  sizeCanvas(); sizePanel();
}

/* ---------------- A: indeks ---------------- */
const track = $('#track'), labels = $('#labels'), rail = $('#rail'), nums = [...document.querySelectorAll('#bignum .n')];
const cards = POSTERS.map((p, i) => {
  const b = document.createElement('button');
  b.className = 'card'; b.type = 'button'; b.setAttribute('aria-label', `${pad(i + 1)} / ${pad(N)} — ${p.place}, ${p.city}. ${p.alt}`);
  b.innerHTML = artHTML(p, i);
  b.addEventListener('click', () => { if (i === curIdx()) openInGraf(i); else goTo(i); });
  track.appendChild(b); return b;
});
const labs = POSTERS.map((p, i) => {
  const d = document.createElement('div'); d.className = 'lab';
  d.innerHTML = `<span class="a">${pad(i + 1)} / ${pad(N)}</span><span class="b">Bingkai ${i + 1} · ${p.place}</span><span class="c">1080 × 1500</span>`;
  labels.appendChild(d); return d;
});
const railBtns = POSTERS.map((p, i) => {
  const li = document.createElement('li'), b = document.createElement('button');
  b.type = 'button'; b.textContent = pad(i + 1); b.setAttribute('aria-label', `Poster ${i + 1}: ${p.place}`);
  b.addEventListener('click', () => goTo(i)); li.appendChild(b); rail.appendChild(li); return b;
});
// f mentah (unit skrol) -> indeks dengan dataran (pegun) di sekitar setiap integer
const plateau = f => { f = clamp(f, 0, N - 1); const k = Math.floor(f), r = f - k; return k + ease(clamp((r - .25) / .5)); };
let lastIdx = -1, lastTheme = '', idxF = 0;
const curIdx = () => Math.round(idxF);
function renderIdx(f) {
  const idx = plateau(f); idxF = idx;
  const theme = f >= 2.1 ? 'light' : 'dark';
  if (theme !== lastTheme) { document.body.className = theme; lastTheme = theme; }
  if (idx === lastIdx) return; lastIdx = idx;
  const a = Math.floor(idx), e = idx - a;
  const fmt = n => mobile ? pad(n).split('').join('\n') : pad(n);  // skrin sempit: digit bertindan
  nums[0].textContent = fmt(a + 1); nums[0].style.opacity = e ? clamp(1 - e / .5) : 1;
  nums[1].textContent = a + 2 <= N ? fmt(a + 2) : ''; nums[1].style.opacity = e ? clamp((e - .5) / .5) : 0;
  for (let i = 0; i < N; i++) {
    const d = i - idx, m = Math.min(1, Math.abs(d)), vis = Math.abs(d) < 1.75;
    const c = cards[i], l = labs[i];
    c.style.visibility = l.style.visibility = vis ? 'visible' : 'hidden';
    if (!vis) continue;
    c.style.transform = `translate3d(0,${(d * slot).toFixed(2)}px,0) scale(${(1 - .18 * m).toFixed(4)})`;
    c.style.opacity = (1 - .55 * m).toFixed(3);
    c.tabIndex = Math.abs(d) < .5 ? 0 : -1;
    const ly = d * slot - posterH / 2 * (1 - .18 * m) - H * .058;
    l.style.transform = `translate3d(0,${ly.toFixed(2)}px,0) scale(${(1 - .05 * m).toFixed(4)})`;
  }
  const cur = Math.round(idx);
  railBtns.forEach((b, i) => b.setAttribute('aria-current', i === cur ? 'true' : 'false'));
  if (!CAP && e === 0) $('#idxLive').textContent = `${pad(cur + 1)} / ${pad(N)} ${POSTERS[cur].place}`;
}
function goTo(i) {
  i = clamp(i, 0, N - 1);
  window.scrollTo({ top: idxTop + i * S + 1, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' });
}
$('#idxStage').addEventListener('keydown', e => {
  const k = e.key;
  if (k === 'ArrowDown' || k === 'ArrowRight' || k === 'PageDown') { e.preventDefault(); goTo(curIdx() + 1); }
  else if (k === 'ArrowUp' || k === 'ArrowLeft' || k === 'PageUp') { e.preventDefault(); goTo(curIdx() - 1); }
  else if (k === 'Enter') { e.preventDefault(); openInGraf(curIdx()); }
});

/* ---------------- B: sfera ---------------- */
const cv = $('#sphere'), ctx = cv.getContext('2d');
let dpr = 1;
function sizeCanvas() {
  dpr = CAP ? 1 : Math.min(2, window.devicePixelRatio || 1);
  cv.width = Math.round(W * dpr); cv.height = Math.round(H * dpr);
}
// PRNG berbiji — nod sama setiap kali
let seed = 2611;
const rnd = () => { seed |= 0; seed = seed + 0x6D2B79F5 | 0; let t = Math.imul(seed ^ seed >>> 15, 1 | seed); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
const NODES = [];
for (let k = 0; k < 44; k++) {
  const thumb = k < N ? k : -1;
  let x, y, z, rr;
  if (thumb >= 0) { // nod bertumbnail: dekat pusat, condong ke bawah/depan (macam rujukan)
    const a = (thumb / N) * Math.PI * 2 + rnd() * .5; y = .15 + rnd() * .55; const q = Math.sqrt(1 - y * y);
    x = Math.cos(a) * q; z = Math.sin(a) * q * .6 + .3; rr = .3 + rnd() * .3;
  } else {
    y = rnd() * 2 - 1; const a = rnd() * Math.PI * 2, q = Math.sqrt(1 - y * y);
    x = Math.cos(a) * q; z = Math.sin(a) * q; rr = .55 + rnd() * .43;
  }
  NODES.push({ x: x * rr, y: y * rr, z: z * rr, rr, thumb, id: `PT-${pad(k + 1)}`, f: thumb >= 0 ? thumb + 1 : 1 + Math.floor(rnd() * N) });
}
// jejari ikut masa rujukan (r/H): 0→.18, 1.5→.37, 3.5→.50, 4.25→.80 (tumbuk), 5.5→.45
const RK = [[0, .18], [1.5, .37], [3.5, .5], [4.25, .8], [5.5, .45]];
function radiusAt(u) {
  if (u <= 0) return RK[0][1];
  for (let i = 1; i < RK.length; i++) if (u <= RK[i][0]) {
    const [u0, r0] = RK[i - 1], [u1, r1] = RK[i]; return lerp(r0, r1, easeIO((u - u0) / (u1 - u0)));
  }
  return RK[RK.length - 1][1];
}
const thumbsEl = $('#thumbs');
const thumbs = POSTERS.map((p, i) => {
  const b = document.createElement('button'); b.className = 'thumb'; b.type = 'button';
  b.setAttribute('aria-label', `Buka poster ${i + 1}: ${p.place}, ${p.city}`);
  b.innerHTML = artHTML(p, i);
  b.addEventListener('click', () => openPanel(i));
  b.addEventListener('pointerenter', () => { live.hold = true; });
  b.addEventListener('pointerleave', () => { live.hold = false; });
  thumbsEl.appendChild(b); return b;
});
const TILT = .16, CAM = 3.4;
function project(n, rot, R, cx, cy) {
  const c = Math.cos(rot), s = Math.sin(rot);
  const x1 = n.x * c + n.z * s, z1 = -n.x * s + n.z * c;
  const ct = Math.cos(TILT), st = Math.sin(TILT);
  const y2 = n.y * ct - z1 * st, z2 = n.y * st + z1 * ct;
  const k = CAM / (CAM - z2);
  return { sx: cx + x1 * R * k, sy: cy + y2 * R * k, z: z2, k, x: x1, y: y2 };
}
function drawSphere(R, rot, shift) {
  const g = ctx, cx = W / 2 + shift, cy = H / 2;
  g.setTransform(dpr, 0, 0, dpr, 0, 0); g.clearRect(0, 0, W, H);
  // paksi penuh
  g.lineWidth = 1; g.strokeStyle = 'rgba(160,158,150,.55)';
  g.beginPath(); g.moveTo(cx + .5, 0); g.lineTo(cx + .5, H); g.moveTo(0, cy + .5); g.lineTo(W, cy + .5); g.stroke();
  // wireframe: silhouette + meridian + selari
  const P = (x, y, z) => project({ x, y, z }, rot, R, cx, cy);
  const poly = (pts) => {
    for (let i = 1; i < pts.length; i++) {
      const a = pts[i - 1], b = pts[i], back = (a.z + b.z) / 2 < 0;
      g.strokeStyle = back ? 'rgba(150,148,140,.28)' : 'rgba(150,148,140,.62)';
      g.beginPath(); g.moveTo(a.sx, a.sy); g.lineTo(b.sx, b.sy); g.stroke();
    }
  };
  g.lineWidth = 1;
  g.strokeStyle = 'rgba(150,148,140,.62)'; g.beginPath(); g.arc(cx, cy, R * CAM / Math.sqrt(CAM * CAM - 1), 0, Math.PI * 2); g.stroke();
  for (let m = 0; m < 4; m++) {
    const lon = m * Math.PI / 4, pts = [];
    for (let j = 0; j <= 72; j++) { const a = j / 72 * Math.PI * 2; pts.push(P(Math.cos(a) * Math.cos(lon), Math.sin(a), Math.cos(a) * Math.sin(lon))); }
    poly(pts);
  }
  for (const lat of [0, -.62, .62]) {
    const pts = [], cl = Math.cos(lat), sl = Math.sin(lat);
    for (let j = 0; j <= 72; j++) { const a = j / 72 * Math.PI * 2; pts.push(P(Math.cos(a) * cl, sl, Math.sin(a) * cl)); }
    poly(pts);
  }
  // nod + jejari + label
  const pr = NODES.map(n => ({ n, p: project(n, rot, R, cx, cy) })).sort((a, b) => a.p.z - b.p.z);
  g.lineWidth = 1.2;
  for (const { p } of pr) {
    const al = .42 + .45 * clamp((p.z + 1) / 2);
    g.strokeStyle = `rgba(119,102,238,${al.toFixed(3)})`;
    g.beginPath(); g.moveTo(cx, cy); g.lineTo(p.sx, p.sy); g.stroke();
  }
  const fs = Math.max(7.5, Math.min(9, H / 115));
  for (const { n, p } of pr) {
    const front = clamp((p.z + 1) / 2), al = .35 + .65 * front, sz = (6.5 + 2.5 * front) * Math.min(1.25, p.k);
    g.fillStyle = `rgba(134,118,242,${al.toFixed(3)})`;
    g.fillRect(p.sx - sz / 2, p.sy - sz / 2, sz, sz);
    if (n.thumb >= 0) continue;
    const lx = p.sx + sz / 2 + 4, ly = p.sy - 1;
    g.fillStyle = `rgba(38,37,34,${(.28 + .6 * front).toFixed(3)})`;
    g.font = `600 ${fs}px Inter`; g.fillText(`${n.id} / F${n.f} / R${(n.rr * 5).toFixed(2)}`, lx, ly);
    g.font = `400 ${fs}px Inter`; g.fillText(`X=${(p.x * 5).toFixed(2)} Y=${(-p.y * 5).toFixed(2)} Z=${(p.z * 5).toFixed(2)}`, lx, ly + fs * 1.2);
  }
  // thumbnail DOM ikut nod
  const th = R * .19; // tinggi thumbnail ≈ 0.19 r (rujukan: ~75 px bila r ≈ 0.45H)
  for (const { n, p } of pr) {
    if (n.thumb < 0) continue;
    const el = thumbs[n.thumb], sc = th * p.k / 60;
    el.style.transform = `translate3d(${(p.sx - 36 * sc).toFixed(2)}px,${(p.sy - 30 * sc).toFixed(2)}px,0) scale(${sc.toFixed(4)})`;
    el.style.zIndex = String(10 + Math.round((p.z + 1) * 40));
    el.style.opacity = (.55 + .45 * clamp((p.z + 1) / 2)).toFixed(3);
  }
  // label nod bertumbnail dilukis di atas kanvas (bawah thumbnail di DOM)
  for (const { n, p } of pr) {
    if (n.thumb < 0) continue;
    const sc = th * p.k / 60, lx = p.sx + 36 * sc + 4, ly = p.sy - 30 * sc + fs;
    g.fillStyle = 'rgba(30,29,27,.85)';
    g.font = `600 ${fs}px Inter`; g.fillText(`${n.id} / F${n.f} / R${(n.rr * 5).toFixed(2)}`, lx, ly);
    g.font = `400 ${fs}px Inter`; g.fillText(`X=${(p.x * 5).toFixed(2)} Y=${(-p.y * 5).toFixed(2)} Z=${(p.z * 5).toFixed(2)}`, lx, ly + fs * 1.2);
    g.fillText(`Bingkai ${n.f}`, lx, ly + fs * 2.4);
  }
}

/* ---------------- panel ---------------- */
const panel = $('#panel'), panelArt = $('#panelArt'), panelMeta = $('#panelMeta');
let pw = 0, ph = 0, panelShown = -1;
function sizePanel() {
  if (mobile) { pw = Math.min(H * .8 * .72, W * .92); ph = pw / .72; panel.style.left = ((W - pw) / 2) + 'px'; panel.style.top = Math.max(56, (H - ph) / 2 - 8) + 'px'; }
  else { ph = H * .8; pw = ph * .72; panel.style.left = (W * .03) + 'px'; panel.style.top = (H * .1) + 'px'; }
  panel.style.width = pw + 'px'; panel.style.height = ph + 'px'; panel.style.marginLeft = '0';
  const a = panelArt.firstElementChild; if (a) a.style.transform = `scale(${pw / 360})`;
}
function setPanelContent(i) {
  if (i === panelShown) return; panelShown = i;
  if (i < 0) return;
  const p = POSTERS[i];
  panelArt.innerHTML = artHTML(p, i); panelArt.firstElementChild.style.transform = `scale(${pw / 360})`;
  panelArt.firstElementChild.setAttribute('role', 'img'); panelArt.firstElementChild.setAttribute('aria-label', p.alt);
  panelMeta.innerHTML = `<dt>File</dt><dd>Bingkai ${i + 1} — ${p.place}</dd><dt>Size</dt><dd>${p.size} · 1080 × 1500</dd><dt>Date</dt><dd>${p.date}</dd>`;
  $('#panelTitle').textContent = `Poster ${i + 1}: ${p.place}, ${p.city}`;
}
function applyPanel(i, alpha) {
  if (alpha <= 0.001) { panel.hidden = true; panel.style.opacity = 0; thumbs.forEach(t => t.classList.remove('on')); return; }
  setPanelContent(i); panel.hidden = false;
  thumbs.forEach((t, k) => t.classList.toggle('on', k === i));
  panel.style.opacity = alpha.toFixed(3);
  panel.style.transform = `scale(${(.965 + .035 * alpha).toFixed(4)})`;
}

/* ---------------- keadaan hidup (bukan capture) ---------------- */
const live = { panel: -1, alpha: 0, target: 0, replay: -1, grown: false, hold: false, rot: 0 };
function openPanel(i) {
  if (live.alpha > .05 && live.panel !== i) panelShown = -2; // tukar terus
  live.panel = i; live.target = 1; setPanelContent(i);
  requestAnimationFrame(() => $('#panelClose').focus({ preventScroll: true }));
}
function closePanel() { live.target = 0; }
$('#panelClose').addEventListener('click', closePanel);
document.addEventListener('keydown', e => { if (e.key === 'Escape' && live.target) closePanel(); });
function openInGraf(i) {
  window.scrollTo({ top: grafTop + grafLen * .8, behavior: 'smooth' });
  live.grown = true; setTimeout(() => openPanel(i), 450);
}
$('#replay').addEventListener('click', () => { live.replay = performance.now() / 1000; closePanel(); });

/* ---------------- render bersama ---------------- */
function render(scrollY, now, override) {
  // A
  renderIdx((scrollY - idxTop) / S);
  // B (lukis hanya bila kelihatan)
  const sec = scrollY + H * .5 < grafTop ? 'indeks' : scrollY + H * .5 < grafTop + grafLen + H ? 'graf' : 'kredit';
  if (sec !== render.sec) { render.sec = sec; document.querySelectorAll('.chrome nav a').forEach(a => a.classList.toggle('on', a.dataset.sec === sec)); }
  const visB = scrollY + H > grafTop - 2 && scrollY < grafTop + grafLen + H;
  if (!visB) return;
  const p = clamp((scrollY - grafTop) / grafLen);
  let u = clamp(p / .75) * 5.5;
  let pi = live.panel, pa = live.alpha;
  if (override) { u = override.u ?? u; pi = override.panel; pa = override.alpha; }
  else {
    if (live.replay >= 0) { const ru = now - live.replay; if (ru >= 5.5) { live.replay = -1; live.grown = true; } else u = ru; }
    else if (live.grown) { if (scrollY < grafTop - H * .5) live.grown = false; else u = Math.max(u, 5.5); }
  }
  const R = radiusAt(u) * Math.min(H, W * 1.05);
  const shift = mobile ? 0 : W * .1 * ease(clamp(pa));
  const rot = .6 + (override ? now : live.rot) * .16;
  applyPanel(pi, pa);
  drawSphere(R, rot, shift);
}

/* ---------------- capture: garis masa 12 s ---------------- */
const T_IDX = 5.6, T_GO = 6.5, T_GROW = 9.6;
function captureState(t) {
  let y, u = 0;
  if (t < T_IDX) y = idxTop + Math.max(0, -.35 + t * (7.6 / T_IDX)) * S;
  else if (t < T_GO) y = lerp(idxTop + 7.25 * S, grafTop, easeIO((t - T_IDX) / (T_GO - T_IDX)));
  else { const q = clamp((t - T_GO) / (T_GROW - T_GO)); y = grafTop + grafLen * .75 * q; u = q * 5.5; }
  // panel: Bingkai 2 (9.8 s) → Bingkai 7 (10.8 s) → tutup (11.4–11.8 s)
  let panel = -1, alpha = 0;
  if (t >= 9.8 && t < 11.8) {
    panel = t < 10.8 ? 1 : 6;
    alpha = t < 10.3 ? ease((t - 9.8) / .5) : t < 11.4 ? 1 : 1 - ease((t - 11.4) / .4);
  }
  return { y: Math.round(y), u, panel, alpha };
}
let capT = 0;
window.seek = t => {
  capT = clamp(+t || 0, 0, 12);
  const s = captureState(capT);
  window.scrollTo(0, s.y);
  lastIdx = -1;
  render(s.y, capT, s);
  return capT;
};

/* ---------------- mula ---------------- */
const imgs = [...document.images];
window.ready = Promise.all([document.fonts.ready, ...imgs.map(i => i.decode().catch(() => {}))]).then(() => {
  measure();
  if (CAP) { window.seek(0); return true; }
  const loop = now => {
    const dt = Math.min(.1, (now - (loop.last || now)) / 1000); loop.last = now;
    if (live.alpha !== live.target) {
      live.alpha = live.target > live.alpha ? Math.min(1, live.alpha + dt / .45) : Math.max(0, live.alpha - dt / .4);
      if (live.alpha === 0) live.panel = -1;
    }
    if (!live.hold) live.rot += dt;
    render(window.scrollY, now / 1000);
    requestAnimationFrame(loop);
  };
  render(window.scrollY, 0);
  requestAnimationFrame(loop);
  return true;
});
window.addEventListener('resize', () => { measure(); lastIdx = -1; if (CAP) window.seek(capT); });
})();
