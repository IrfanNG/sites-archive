// Kaset — karusel kotak VHS dalam TV CRT.
// ?capture → tiada gelung masa nyata; window.seek(t) melukis keadaan pada masa t (idempotent: disimulasi semula dari 0).
(() => {
  const CAPTURE = new URLSearchParams(location.search).has('capture');
  const $ = s => document.querySelector(s);
  const screen = $('#screen'), stage = $('#stage'), cap = $('#caption'), catEl = $('#cat'), cursor = $('#cursor');

  // ---------- kandungan (klien & projek rekaan; foto sebenar Commons, lihat notes/kredit.txt) ----------
  const pm = '<div class="pm"><small>KASET</small><span>Video Rumah</span></div>';
  const pf = y => `<div class="pf"><span class="vhs">VHS</span><span class="y">${y}</span><svg><use href="#globe"/></svg></div>`;
  const img = (src, alt) => `<img src="media/${src}" alt="${alt}" decoding="async">`;
  const W = [
    { name: 'LENSALORONG', desc: 'DIBINA SUPAYA KARYA DILIHAT, DAN DIIKTIRAF DENGAN TIGA ANUGERAH REKA', cat: 'REKA WEB • PEMBANGUNAN', y: 2025,
      css: '--bg:#0f0405;--ink:#c81c2a;--duo:#ff3646',
      html: `<div class="ph duo" style="left:2.7em;top:4.8em;width:19.1em;height:17.4em;outline:1px solid var(--ink);outline-offset:-1px">${img('lorong.jpg', 'Penari breakdance di dataran Kuala Lumpur waktu malam')}</div>
        <div class="fit" data-w="16.4" style="--x:4.05;--y:22.9;font:600 6.6em/0.8 Fraunces,serif">LENSA</div>
        <div class="fit" data-w="20.4" style="--x:2.05;--y:28.1;font:600 6.2em/0.8 Fraunces,serif;color:transparent;-webkit-text-stroke:1.1px var(--ink)">LORONG</div>` },
    { name: 'ARUSDALAM', desc: 'MENERAJUI SEMUA REKA BENTUK DARI PRA-BENIH KE NILAIAN RM2 BILION', cat: 'REKA WEB • APLIKASI WEB', y: 2024,
      css: '--bg:#1d1c22;--ink:#7a63f4',
      html: `<div class="ph" style="inset:0;opacity:.2;mix-blend-mode:screen">${img('monorel.jpg', 'Monorel Kuala Lumpur waktu malam').replace('<img', '<img style="filter:grayscale(1) contrast(1.4)"')}</div>
        <div class="fit" data-w="19.2" data-sy="1.62" style="--x:2.65;--y:4.2;font:400 8.4em/0.8 Inst,serif;text-shadow:.03em .025em 0 #3a2bb8">ARUS</div>
        <div class="fit" data-w="19.6" data-sy="1.62" style="--x:2.45;--y:18.4;font:400 8.4em/0.8 Inst,serif;text-shadow:.03em .025em 0 #3a2bb8">DALAM</div>` },
    { name: 'AKADEMITENUN', desc: 'SEKOLAH DALAM TALIAN UNTUK PENENUN SONGKET GENERASI BAHARU', cat: 'JENAMA • REKA WEB', y: 2024,
      css: '--bg:#27271c;--ink:#cdc98c;--duo:#d6d29a',
      html: `<div class="fit" data-w="20.2" style="--x:2.15;--y:4.15;font:500 4.6em/0.8 Fraunces,serif">AKADEMI</div>
        <div class="ph duo" style="left:4.6em;top:9.6em;width:15.3em;height:16.6em;outline:1px solid var(--ink);outline-offset:.35em">${img('tenun.jpg', 'Wanita Melayu menenun songket di Alor Setar, Kedah')}</div>
        <div class="fit" data-w="20.2" style="--x:2.15;--y:27.3;font:500 6.4em/0.8 Fraunces,serif">TENUN</div>` },
    { name: 'LALUAN', desc: 'MENYEGARKAN KEHADIRAN DALAM TALIAN DENGAN SATU HALAMAN INTERAKTIF YANG BERANI', cat: 'REKA WEB', y: 2025,
      css: '--bg:#06081f;--ink:#3345ff;--duo:#6d8bff',
      html: `<div class="ph duo" style="left:8.6em;top:4.7em;width:14.1em;height:27.8em">${img('lrt.jpg', 'Dalam gerabak LRT laluan Kelana Jaya')}</div>
        <div class="fit" data-w="27.6" data-rot="-90" style="--x:2.1;--y:32.4;font:600 6.9em/0.8 Fraunces,serif;color:transparent;-webkit-text-stroke:1.2px var(--ink)">LALUAN</div>` },
    { name: 'KELABUSAHAWAN', desc: 'RUMAH DIGITAL UNTUK 4,000 PENGASAS SYARIKAT PERMULAAN DI LEMBAH KLANG', cat: 'REKA WEB • CMS', y: 2023,
      css: '--bg:#0d0a0a;--ink:#dc4631;--duo:#ff5a3c',
      html: `<div class="ph duo" style="left:0;right:0;top:19em;bottom:0;opacity:.3">${img('ampang.jpg', 'Jejak lampu kereta di Jalan Ampang waktu malam')}</div>
        <div class="fit" data-w="16.8" style="--x:3.85;--y:4.6;font:600 5.6em/0.8 Fraunces,serif">KELAB</div>
        <div class="fit" data-w="20.6" style="--x:1.95;--y:9.3;font:600 5.6em/0.8 Fraunces,serif">USAHAWAN</div>
        <div class="fit" data-w="7.2" style="--x:8.65;--y:14;font:600 5.6em/0.8 Fraunces,serif">KL</div>` },
    { name: 'KHABAR', desc: 'APLIKASI BERITA KOMUNITI YANG LAHIR DARI MEJA KEDAI KOPI', cat: 'UI/UX • APLIKASI', y: 2025,
      css: '--bg:#141414;--ink:#ddd8ce',
      html: `<div class="ph" style="left:0;right:0;top:9.5em;bottom:0">${img('tehtarik.jpg', 'Lelaki menarik teh di kedai kopi').replace('<img', '<img style="filter:grayscale(1) contrast(1.35) brightness(.78);object-position:50% 20%"')}</div>
        <div class="fit" data-w="14.6" style="--x:1.3;--y:4.6;font:500 7.6em/0.8 Fraunces,serif;text-shadow:0 0 .2em rgba(0,0,0,.5)">KHA</div>
        <div class="fit" data-w="13.2" style="--x:10.2;--y:11.5;font:500 7.6em/0.8 Fraunces,serif;text-shadow:0 0 .2em rgba(0,0,0,.5)">BAR</div>` },
    { name: 'SARIMADU', desc: 'PLATFORM AGENTIK YANG MENUKAR PELANGGAN SETIA JADI BUKTI SOSIAL', cat: 'JENAMA • REKA UI/UX', y: 2025,
      css: '--bg:#171713;--ink:#d8de3f;--duo:#dfe54e',
      html: `<div class="ph duo" style="left:0;right:0;top:15.1em;height:8.6em">${img('bungaraya.jpg', 'Bunga raya di FELDA Sungai Sayong, Johor').replace('<img', '<img style="filter:blur(.22em) saturate(1.6) contrast(.85);mix-blend-mode:multiply;transform:scale(1.12);object-position:50% 40%"')}</div>
        <div class="fit" data-w="10.4" data-rot="90" style="--x:16.3;--y:4.3;font:500 5.6em/0.8 Fraunces,serif">SA✳RI</div>
        <div class="fit" data-w="9.6" data-rot="90" style="--x:16.3;--y:24.4;font:500 5.6em/0.8 Fraunces,serif">MADU</div>` },
  ];
  const N = W.length;

  // bina kotak
  const tapes = W.map((w, i) => {
    const el = document.createElement('div');
    el.className = 'tape'; el.dataset.i = i;
    el.innerHTML = `<div class="shadow"></div><div class="cassette"></div>
      <div class="face side l"></div><div class="face side r"></div><div class="face lid"></div><div class="face base"></div>
      <div class="face front"><div class="poster" style="${w.css}">${pm}${w.html}${pf(w.y)}<div class="grain"></div><div class="edge"></div></div></div>
      <div class="haze"></div>`;
    el.setAttribute('role', 'img');
    el.setAttribute('aria-label', `${w.name} — ${w.desc.toLowerCase()}`);
    stage.appendChild(el);
    return { el, cas: el.querySelector('.cassette'), haze: el.querySelector('.haze') };
  });

  // ---------- ukuran ----------
  let G = {};
  function measure() {
    const vw = innerWidth, vh = innerHeight, r = screen.getBoundingClientRect(), mob = vw < 700;
    let th = Math.min(vh * .53, vw * .375), tw = th * .653;
    if (mob) { tw = Math.min(vw * .62, vh * .43 * .653); th = tw / .653; }
    G = { tw, th, td: th * (mob ? .05 : .075), s1: tw * (mob ? 1.04 : 1.196), s2: tw * (mob ? .9 : .94), cy: r.height * (mob ? .465 : .464), r, mob };
    stage.style.setProperty('--tw', tw + 'px'); stage.style.setProperty('--th', th + 'px'); stage.style.setProperty('--td', G.td + 'px');
    stage.style.perspective = (mob ? 2600 : 1500) + 'px';
    // padankan tajuk ke lebar sasaran (em poster)
    const fs = tw / 24.5;
    document.querySelectorAll('.fit').forEach(f => {
      const rot = f.dataset.rot ? `rotate(${f.dataset.rot}deg) ` : '', sy = +(f.dataset.sy || 1);
      f.style.transform = 'none';
      const sx = (+f.dataset.w * fs) / f.offsetWidth;
      f.style.transform = `${rot}scale(${sx.toFixed(4)}, ${sy})`;
    });
  }

  // ---------- susun atur karusel ----------
  const clamp = (x, a, b) => Math.min(b, Math.max(a, x));
  const wrap = d => ((d % N) + N + N / 2) % N - N / 2;
  const ease = u => u * u * (3 - 2 * u);
  function layout(p, v, peeks) {
    const lean = clamp(v * 1.25, -14, 14);
    tapes.forEach((t, i) => {
      const d = wrap(i - p), a = Math.abs(d), s = Math.sign(d);
      if (a > 2.7) { t.el.style.visibility = 'hidden'; return; }
      t.el.style.visibility = '';
      const x = s * (a <= 1 ? G.s1 * a : G.s1 + G.s2 * (a - 1));
      const y = G.cy - G.th / 2 + G.th * .045 * d * d;
      const rz = 14 * d, ry = 2.5 * d - lean, sc = 1 - .045 * Math.min(a, 1.5);
      t.el.style.transform = `translate3d(${x.toFixed(2)}px, ${y.toFixed(2)}px, 0) rotateZ(${rz.toFixed(3)}deg) rotateY(${ry.toFixed(3)}deg) scale(${sc.toFixed(4)})`;
      t.el.style.zIndex = 100 - Math.round(a * 10);
      t.haze.style.opacity = Math.min(.55, a * .68).toFixed(3);
      t.cas.style.setProperty('--peek', (-ease(peeks[i]) * G.th * .068).toFixed(2) + 'px');
    });
  }

  // ---------- kapsyen & kaset: mesin keadaan bermasa (sama untuk langsung & seek) ----------
  const IN = .42, HOLD = .22, OUT = .2, GAP = .07;
  const mkState = (p) => { const c = ((Math.round(p) % N) + N) % N; const q = new Array(N).fill(0); q[c] = 1; return { shown: c, ph: 'hold', k: 9, q, still: 9 }; };
  function step(S, p, v, dt) {
    const tgt = ((Math.round(p) % N) + N) % N;
    S.k += dt;
    if (S.ph === 'in' && S.k >= IN) { S.ph = 'hold'; S.k = 0; }
    if (S.ph === 'hold' && tgt !== S.shown && S.k >= HOLD) { S.ph = 'out'; S.k = 0; }
    if (S.ph === 'out' && S.k >= OUT) { S.ph = 'empty'; S.k = 0; }
    if (S.ph === 'empty' && S.k >= GAP) { S.ph = 'in'; S.k = 0; S.shown = tgt; }
    const settled = Math.abs(v) < .06 && Math.abs(p - Math.round(p)) < .012;
    S.still = settled ? S.still + dt : 0;
    for (let i = 0; i < N; i++) {
      const want = (i === tgt && S.still > .2) ? 1 : 0;
      S.q[i] = clamp(S.q[i] + Math.sign(want - S.q[i]) * dt / .3, 0, 1);
    }
  }
  const lines = [cap.querySelector('.name'), cap.querySelector('.desc'), catEl];
  let shownTxt = -1;
  function paintCaption(S) {
    if (S.shown !== shownTxt) {
      const w = W[S.shown]; shownTxt = S.shown;
      lines[0].textContent = w.name; lines[1].textContent = w.desc; lines[2].textContent = w.cat;
    }
    lines.forEach((el, j) => {
      let a = 1;
      if (S.ph === 'in') a = clamp((S.k - j * .08) / .24, 0, 1);
      else if (S.ph === 'out') a = 1 - clamp((S.k - (2 - j) * .04) / .12, 0, 1);
      else if (S.ph === 'empty') a = 0;
      const e = ease(a);
      el.style.opacity = e.toFixed(3);
      el.style.filter = e > .99 ? 'none' : `blur(${((1 - e) * 2.5).toFixed(2)}px)`;
    });
  }

  // ---------- jam, kod masa, sumber ----------
  const pad = n => String(n).padStart(2, '0');
  const tcText = t => { const s = 60 + Math.floor(t + .1); return `00:${pad(Math.floor(s / 60))}:${pad(s % 60)}`; };
  const tc = $('#tc');
  const ua = navigator.userAgent;
  $('#src').textContent = 'SUMBER: ' + (/iPhone/.test(ua) ? 'IPHONE' : /iPad/.test(ua) ? 'IPAD' : /Android/.test(ua) ? 'ANDROID'
    : /Mac/.test(ua) ? 'MACBOOK' : /Win/.test(ua) ? 'PC WINDOWS' : 'PC LINUX');
  const clockFmt = new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Kuala_Lumpur', hour: '2-digit', minute: '2-digit', hour12: false });
  const clock = () => { $('#clock').textContent = clockFmt.format(new Date()) + ' MYT'; };

  // ---------- togol hitam putih ----------
  const bw = $('#bw');
  bw.addEventListener('click', () => {
    const on = screen.classList.toggle('bw');
    bw.setAttribute('aria-pressed', on); bw.textContent = `HITAM PUTIH [${on ? 'BUKA' : 'TUTUP'}]`;
  });
  document.querySelectorAll('a[href="#"]').forEach(a => a.addEventListener('click', e => e.preventDefault()));

  // ---------- skrip rakaman 8 s ----------
  const ss = u => .5 - .5 * Math.cos(Math.PI * clamp(u, 0, 1));
  const ic = u => { u = clamp(u, 0, 1); return u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2; };
  function scriptP(t) {
    if (t < 1.2) return 0;
    if (t < 3.4) return 13 * ss((t - 1.2) / 2.2);
    if (t < 3.65) return 13;
    if (t < 4.5) return 13 + ss((t - 3.65) / .85);
    if (t < 6.2) return 14;
    if (t < 6.9) return 14 + ic((t - 6.2) / .7);
    return 15;
  }
  function seek(t) {
    t = Math.max(0, +t || 0);
    const dt = 1 / 120, S = mkState(0);
    let prev = scriptP(0);
    for (let k = 1, n = Math.round(t / dt); k <= n; k++) {
      const tt = k * dt, p = scriptP(tt);
      step(S, p, (p - prev) / dt, dt); prev = p;
    }
    const p = scriptP(t), v = (p - scriptP(Math.max(0, t - dt))) / dt;
    layout(p, v, S.q); paintCaption(S);
    tc.textContent = tcText(t);
    return t;
  }

  // ---------- mod langsung ----------
  let P = 0, V = 0, target = null, drag = null, S = mkState(0), last = 0, t0 = 0, freeT = 0;
  // berhenti pada kotak seterusnya ikut arah gerakan (satu takuk roda = satu kotak)
  const snapDir = (p, v) => Math.abs(v) < .05 ? Math.round(p) : v > 0 ? Math.ceil(p - .02 + v * .12) : Math.floor(p + .02 + v * .12);
  function physics(dt) {
    if (drag) return;
    if (target === null) {
      P += V * dt; V *= Math.exp(-2.4 * dt); freeT += dt;
      if (Math.abs(V) < 2.2 && freeT > .1) target = snapDir(P, V);
    } else {
      const w = 7.5, a = w * w * (target - P) - 2 * w * V;
      V += a * dt; P += V * dt;
      if (Math.abs(target - P) < 5e-4 && Math.abs(V) < 5e-3) { P = target; V = 0; }
    }
  }
  function frame(now) {
    const dt = Math.min(.05, (now - last) / 1000 || 0); last = now;
    physics(dt);
    if (drag) V = drag.v;
    step(S, P, V, dt);
    layout(P, V, S.q); paintCaption(S);
    tc.textContent = tcText((now - t0) / 1000);
    requestAnimationFrame(frame);
  }
  function startLive() {
    clock(); setInterval(clock, 15000);
    t0 = last = performance.now();
    stage.addEventListener('wheel', e => {
      e.preventDefault();
      const dy = (Math.abs(e.deltaY) > Math.abs(e.deltaX) ? e.deltaY : e.deltaX) * (e.deltaMode === 1 ? 33 : 1);
      if (target !== null && Math.sign(dy) !== Math.sign(V)) V = 0;
      target = null; freeT = 0;
      V = clamp(V + dy * .011, -14, 14);
    }, { passive: false });
    const step1 = d => { target = (target === null ? Math.round(P) : target) + d; };
    stage.addEventListener('keydown', e => {
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') { step1(1); e.preventDefault(); }
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') { step1(-1); e.preventDefault(); }
    });
    stage.addEventListener('pointerdown', e => {
      drag = { x: e.clientX, p: P, lastX: e.clientX, lastT: performance.now(), v: 0, moved: 0, id: e.pointerId };
      target = null; V = 0;
    });
    addEventListener('pointermove', e => {
      cursor.style.setProperty('--cx', (e.clientX - G.r.left) + 'px'); cursor.style.setProperty('--cy', (e.clientY - G.r.top) + 'px');
      if (!drag || e.pointerId !== drag.id) return;
      const now = performance.now(), dx = e.clientX - drag.lastX, dtt = Math.max(1, now - drag.lastT) / 1000;
      drag.moved += Math.abs(dx);
      P = drag.p - (e.clientX - drag.x) / G.s1;
      drag.v = drag.v * .6 + (-dx / G.s1 / dtt) * .4; drag.lastX = e.clientX; drag.lastT = now;
    });
    const end = e => {
      if (!drag || e.pointerId !== drag.id) return;
      const d = drag; drag = null;
      if (d.moved < 6) {   // klik: kotak sisi → bawa ke tengah
        const el = e.target.closest && e.target.closest('.tape');
        if (el) { const dd = Math.round(wrap(+el.dataset.i - P)); if (dd) { target = Math.round(P) + dd; V = 0; return; } }
        target = Math.round(P); return;
      }
      V = clamp(d.v, -14, 14); target = null; freeT = 0;
      if (Math.abs(V) < 2.2) target = Math.abs(V) < .4 ? Math.round(P) : snapDir(P, V);
    };
    addEventListener('pointerup', end); addEventListener('pointercancel', end);
    // kursor tersuai hanya untuk tetikus
    if (matchMedia('(hover: hover) and (pointer: fine)').matches) {
      if (innerWidth >= 700) document.body.classList.add('has-cursor');   // telefon tiada kursor
      const lab = () => cursor.classList.toggle('off', !stage.matches(':hover'));
      stage.addEventListener('pointerenter', lab); stage.addEventListener('pointerleave', lab); lab();
      document.addEventListener('pointerleave', () => cursor.style.setProperty('--cx', '-200px'));
    }
    layout(P, 0, S.q); paintCaption(S);   // lukis segera, jangan tunggu bingkai pertama
    requestAnimationFrame(frame);
  }

  // ---------- mula ----------
  addEventListener('resize', () => { measure(); if (CAPTURE) seek(window.__t || 0); });
  window.ready = (async () => {
    await document.fonts.ready;
    await Promise.all([...document.images].map(i => i.decode().catch(() => {})));
    measure();
    if (CAPTURE) {
      if (innerWidth >= 700) document.body.classList.add('has-cursor');   // telefon tiada kursor
      $('#clock').textContent = '16:07 MYT';
      // kursor tetap seperti rujukan: 55.7% / 69.3% viewport
      cursor.style.setProperty('--cx', (innerWidth * .557 - G.r.left) + 'px');
      cursor.style.setProperty('--cy', (innerHeight * .693 - G.r.top) + 'px');
      window.seek = t => (window.__t = t, seek(t));
      window.seek(0);
    } else startLive();
    return true;
  })();
})();
