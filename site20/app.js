/* ESOK — Complete Interactions, Adaptive Navbar, Scroll Choreography & Deterministic Seek */
(function () {
  'use strict';

  const isCapture = new URLSearchParams(location.search).has('capture');
  const body = document.body;
  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };

  let motionOn = true;
  let currentPage = 'home';
  let currentSlide = 0;
  let promisePaused = false;
  let promiseIdx = 0;
  let promiseProg = 0;
  let orbitAngle = 0;
  let statsAnimated = false;

  // Mount all 27 Risograph halftone SVGs
  if (typeof window.mountEsokArt === 'function') window.mountEsokArt();

  // Enable scroll-reveal animations only outside capture mode
  if (!isCapture) {
    document.documentElement.classList.add('js-anim');
  } else {
    document.documentElement.classList.add('is-capture');
  }

  /* ---------------------------------------------------------------------- */
  /* 1. ADAPTIVE FLOATING PILL NAVBAR (Theme + Left Icon + Dropdowns)       */
  /* ---------------------------------------------------------------------- */
  const navPill = document.getElementById('navPill');
  const navBadgeIcon = document.getElementById('navBadgeIcon');
  const navHowBtn = document.getElementById('navHowBtn');
  const mobToggle = document.getElementById('mobToggle');
  const mobDrawer = document.getElementById('mobDrawer');

  function updateNavbarTheme() {
    const activeMain = document.getElementById(currentPage === 'home' ? 'page-home' : 'page-how');
    const sections = [...activeMain.querySelectorAll('section[data-nav-theme]'), document.getElementById('footer')];
    const probeY = 92;
    let picked = sections[0];
    for (const s of sections) {
      const r = s.getBoundingClientRect();
      if (r.top <= probeY && r.bottom > probeY) {
        picked = s;
        break;
      }
    }
    if (!picked) return;
    const theme = picked.dataset.navTheme || 'dark';
    const icon = picked.dataset.navIcon || 'mark';
    navPill.className = 'nav-pill theme-' + theme;
    const useEl = navBadgeIcon.querySelector('use');
    if (useEl && useEl.getAttribute('href') !== '#' + icon) {
      useEl.setAttribute('href', '#' + icon);
    }
  }

  // Dropdown menus
  function closeDropdowns() {
    document.querySelectorAll('.dd-menu.open').forEach(m => m.classList.remove('open'));
    document.querySelectorAll('.dd-btn[aria-expanded="true"]').forEach(b => b.setAttribute('aria-expanded', 'false'));
  }
  document.querySelectorAll('.dd-btn').forEach(btn => {
    btn.addEventListener('click', e => {
      e.stopPropagation();
      const id = 'dd-' + btn.dataset.dd;
      const menu = document.getElementById(id);
      const isOpen = menu.classList.contains('open');
      closeDropdowns();
      if (!isOpen) {
        menu.classList.add('open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });
  });
  document.addEventListener('click', closeDropdowns);

  // Mobile drawer
  mobToggle.addEventListener('click', e => {
    e.stopPropagation();
    const open = !mobDrawer.hidden;
    mobDrawer.hidden = open;
    mobToggle.setAttribute('aria-expanded', String(!open));
  });

  // Top badge scroll to top
  document.getElementById('navBadge').addEventListener('click', () => {
    window.scrollTo({ top: 0, behavior: motionOn ? 'smooth' : 'auto' });
  });

  /* ---------------------------------------------------------------------- */
  /* 2. TWO-PAGE CLIENT ROUTING (Home <-> Cara ia berfungsi)                */
  /* ---------------------------------------------------------------------- */
  const pageHome = document.getElementById('page-home');
  const pageHow = document.getElementById('page-how');

  function switchPage(target, scrollSec) {
    closeDropdowns();
    mobDrawer.hidden = true;
    mobToggle.setAttribute('aria-expanded', 'false');

    currentPage = target === 'how' ? 'how' : 'home';
    body.dataset.page = currentPage;
    pageHome.hidden = currentPage !== 'home';
    pageHow.hidden = currentPage !== 'how';
    navHowBtn.classList.toggle('is-page-active', currentPage === 'how');

    if (typeof window.mountEsokArt === 'function') window.mountEsokArt();

    if (scrollSec) {
      const el = document.getElementById(scrollSec);
      if (el) {
        el.scrollIntoView({ behavior: motionOn ? 'smooth' : 'instant', block: 'start' });
      }
    } else {
      window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    }
    revealVisible();
    updateNavbarTheme();
    updateScrollChoreography();
    requestAnimationFrame(() => {
      revealVisible();
      updateNavbarTheme();
      updateScrollChoreography();
    });
  }

  document.querySelectorAll('[data-switch-page]').forEach(el => {
    el.addEventListener('click', () => switchPage(el.dataset.switchPage));
  });

  document.querySelectorAll('[data-goto-sec]').forEach(el => {
    el.addEventListener('click', () => {
      const id = el.dataset.gotoSec;
      const inHow = id.startsWith('how-');
      if (inHow && currentPage !== 'how') switchPage('how', id);
      else if (!inHow && id !== 'footer' && currentPage !== 'home') switchPage('home', id);
      else {
        closeDropdowns();
        mobDrawer.hidden = true;
        const t = document.getElementById(id);
        if (t) t.scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto', block: 'start' });
      }
    });
  });

  document.querySelectorAll('[data-goto-slide]').forEach(el => {
    el.addEventListener('click', () => {
      const idx = Number(el.dataset.gotoSlide);
      setSlide(idx);
      if (currentPage !== 'home') switchPage('home', 'produk');
      else {
        closeDropdowns();
        mobDrawer.hidden = true;
        document.getElementById('produk').scrollIntoView({ behavior: motionOn ? 'smooth' : 'auto', block: 'start' });
      }
    });
  });

  /* ---------------------------------------------------------------------- */
  /* 3. DARK GREEN PRODUCT CAROUSEL                                         */
  /* ---------------------------------------------------------------------- */
  const carouselTrack = document.getElementById('carouselTrack');
  const slides = [...carouselTrack.querySelectorAll('.p-slide')];
  const carDots = [...document.querySelectorAll('#carDots button')];

  function setSlide(idx) {
    currentSlide = (idx + slides.length) % slides.length;
    slides.forEach((s, i) => s.classList.toggle('is-active', i === currentSlide));
    carDots.forEach((d, i) => {
      d.classList.toggle('is-on', i === currentSlide);
      d.setAttribute('aria-selected', String(i === currentSlide));
    });
    positionCarousel();
  }

  function positionCarousel() {
    if (!slides[0]) return;
    const gap = window.innerWidth <= 600 ? 14 : 28;
    const w = slides[0].getBoundingClientRect().width;
    const shift = currentSlide * (w + gap);
    carouselTrack.style.transform = `translate3d(${-shift}px,0,0)`;
  }

  document.getElementById('carPrev').addEventListener('click', () => setSlide(currentSlide - 1));
  document.getElementById('carNext').addEventListener('click', () => setSlide(currentSlide + 1));
  carDots.forEach(d => d.addEventListener('click', () => setSlide(Number(d.dataset.dot))));
  window.addEventListener('resize', positionCarousel);

  /* ---------------------------------------------------------------------- */
  /* 4. INTERACTIVE "THE FULL COST, FIRST" PILLS                            */
  /* ---------------------------------------------------------------------- */
  const COST_STATES = {
    get:   { art: 'cash',    top: 'DuitNow segera',  bot: 'Terus ke akaun' },
    cost:  { art: 'calc',    top: 'Satu kadar tetap', bot: 'Tiada faedah' },
    repay: { art: 'coin',    top: 'RM1,000 + RM45',  bot: 'Satu bayaran' },
    due:   { art: 'duecal',  top: 'Ikut hari gaji',  bot: 'Peringatan awal' },
    late:  { art: 'shield0', top: 'Tiada denda lewat', bot: 'Jelas sejak awal' }
  };
  const costChips = [...document.querySelectorAll('#costChips .chip')];
  const costArtSlot = document.getElementById('costArtSlot');
  const costTagTop = document.getElementById('costTagTop');
  const costTagBot = document.getElementById('costTagBot');
  let activeCostKey = 'cost';

  function setCostState(key) {
    if (!COST_STATES[key] || key === activeCostKey) return;
    activeCostKey = key;
    const st = COST_STATES[key];
    costChips.forEach(c => {
      const on = c.dataset.cost === key;
      c.classList.toggle('is-active', on);
      c.setAttribute('aria-selected', String(on));
    });
    costTagTop.textContent = st.top;
    costTagBot.textContent = st.bot;
    if (motionOn && !isCapture) {
      costArtSlot.classList.add('is-swap');
      setTimeout(() => {
        costArtSlot.innerHTML = window.ESOK_ART[st.art] || '';
        costArtSlot.classList.remove('is-swap');
      }, 130);
    } else {
      costArtSlot.innerHTML = window.ESOK_ART[st.art] || '';
    }
  }

  costChips.forEach(btn => {
    btn.addEventListener('click', () => setCostState(btn.dataset.cost));
    btn.addEventListener('mouseenter', () => {
      if (window.innerWidth > 980) setCostState(btn.dataset.cost);
    });
  });

  /* ---------------------------------------------------------------------- */
  /* 5. SCROLL CHOREOGRAPHY (Hero Waves + Expanding Wavy Photo)             */
  /* ---------------------------------------------------------------------- */
  const heroWaves = document.getElementById('heroWaves');
  const waveBack = heroWaves.querySelector('.wave-back');
  const waveMid = heroWaves.querySelector('.wave-mid');
  const waveFront = heroWaves.querySelector('.wave-front');

  const expandSec = document.getElementById('cerita-1');
  const expandFrame = document.getElementById('expandFrame');
  const expandScrim = document.getElementById('expandScrim');
  const ewLeft = document.getElementById('ewLeft');
  const ewRight = document.getElementById('ewRight');
  const expCenter = document.getElementById('expCenter');
  const expSides = document.getElementById('expSides');
  const storyWaveCut = document.getElementById('storyWaveCut');

  function updateScrollChoreography() {
    if (currentPage !== 'home') return;
    const sy = window.scrollY;
    const vh = window.innerHeight;
    const vw = window.innerWidth;

    // Hero stepped waves subtle parallax
    if (motionOn) {
      const hp = clamp(sy / Math.max(vh, 1), 0, 1.2);
      waveBack.style.transform = `translate3d(${-hp * 36}px, ${hp * 22}px, 0)`;
      waveMid.style.transform = `translate3d(${hp * 28}px, ${hp * 14}px, 0)`;
      waveFront.style.transform = `translate3d(${-hp * 16}px, ${hp * 6}px, 0)`;
    } else {
      waveBack.style.transform = waveMid.style.transform = waveFront.style.transform = 'none';
    }

    // Expanding Wavy Photo Section
    const rect = expandSec.getBoundingClientRect();
    const total = Math.max(expandSec.offsetHeight - vh, 1);
    const p = motionOn ? clamp(-rect.top / total, 0, 1) : 0.78;

    const grow = smoothstep(0.05, 0.50, p);
    const startW = vw <= 600 ? Math.min(220, vw * 0.62) : clamp(vw * 0.21, 190, 270);
    const startH = vw <= 600 ? 124 : clamp(vw * 0.13, 120, 162);

    const curW = lerp(startW, vw, grow);
    const curH = lerp(startH, vh, grow);
    expandFrame.style.width = curW + 'px';
    expandFrame.style.height = curH + 'px';
    expandFrame.style.borderRadius = lerp(18, 0, grow) + 'px';

    // Wavy ribbon clip when small -> smoothly opens to full rectangle
    const waviness = (1 - grow) * 14;
    if (waviness > 0.4) {
      expandFrame.style.clipPath = `polygon(0% ${waviness}%, 35% ${waviness * 0.55}%, 70% 0%, 100% 0%, 100% ${100 - waviness}%, 65% ${100 - waviness * 0.55}%, 30% 100%, 0% 100%)`;
    } else {
      expandFrame.style.clipPath = 'none';
    }

    // Words slide outward and fade out
    const wordOut = smoothstep(0.02, 0.36, p);
    const slideDist = vw <= 600 ? 70 : vw * 0.32;
    ewLeft.style.transform = `translate3d(${-wordOut * slideDist}px, 0, 0)`;
    ewRight.style.transform = `translate3d(${wordOut * slideDist}px, 0, 0)`;
    ewLeft.style.opacity = String(1 - wordOut);
    ewRight.style.opacity = String(1 - wordOut);

    // Scrim & overlay texts
    const scrimOn = smoothstep(0.36, 0.66, p);
    expandScrim.style.opacity = String(scrimOn);

    const centerOn = smoothstep(0.42, 0.64, p);
    expCenter.style.opacity = String(centerOn);
    expCenter.style.visibility = centerOn < 0.02 ? 'hidden' : 'visible';
    expCenter.style.transform = `translate(-50%, ${lerp(28, 0, centerOn)}px)`;

    const sidesOn = smoothstep(0.62, 0.84, p);
    expSides.style.opacity = String(sidesOn);
    expSides.style.visibility = sidesOn < 0.02 ? 'hidden' : 'visible';
    expSides.classList.toggle('is-live', sidesOn > 0.4);

    // Progress dots contrast: dark green on cream before expansion, white over expanded photo
    const expDots = expandSec.querySelector('.story-dots');
    if (expDots) {
      expDots.classList.toggle('dark-dots', grow >= 0.45);
      expDots.classList.toggle('light-dots', grow < 0.45);
    }

    // Stepped cream wave rising at bottom of story Part 1
    const waveUp = smoothstep(0.82, 1.0, p);
    storyWaveCut.style.opacity = String(waveUp);
    storyWaveCut.style.transform = `translateY(${lerp(56, 0, waveUp)}px)`;
  }

  /* ---------------------------------------------------------------------- */
  /* 6. ORBITING HALFTONE COINS ("Ruang untuk berkembang")                  */
  /* ---------------------------------------------------------------------- */
  const orbitCoins = [...document.querySelectorAll('#orbitStage .orbit-coin')];

  function renderOrbit(angle) {
    const mobile = window.innerWidth <= 600;
    const rx = mobile ? 128 : 206;
    const ry = mobile ? 96 : 128;
    const tilt = -0.22;

    orbitCoins.forEach((coin, i) => {
      const a = angle + (i * Math.PI * 2) / orbitCoins.length;
      const x0 = Math.cos(a) * rx;
      const y0 = Math.sin(a) * ry;
      const x = x0 * Math.cos(tilt) - y0 * Math.sin(tilt);
      const y = x0 * Math.sin(tilt) + y0 * Math.cos(tilt);
      const depth = (Math.sin(a) + 1) / 2; // 0 = back, 1 = front
      const sc = lerp(0.62, 1.12, depth);
      const rot = Math.cos(a) * 14;
      coin.style.transform = `translate3d(${x.toFixed(1)}px, ${y.toFixed(1)}px, 0) scale(${sc.toFixed(3)}) rotate(${rot.toFixed(1)}deg)`;
      coin.style.zIndex = depth > 0.42 ? '8' : '2';
      coin.style.opacity = String(lerp(0.82, 1, depth));
    });
  }
  renderOrbit(0.45);

  /* ---------------------------------------------------------------------- */
  /* 7. "ORANG SEBENAR. PAGI YANG TENANG." — COUNT-UP + ROLLING PROMISE     */
  /* ---------------------------------------------------------------------- */
  const statRating = document.getElementById('statRating');
  const statMembers = document.getElementById('statMembers');
  const rollerTrack = document.getElementById('rollerTrack');
  const promiseText = document.getElementById('promiseText');
  const promiseFill = document.getElementById('promiseFill');
  const promisePauseBtn = document.getElementById('promisePauseBtn');
  const pauseGlyph = document.getElementById('pauseGlyph');

  const PROMISES = [
    'Kami tidak akan caj denda lewat.',
    'Semua kos dipaparkan sebelum setuju.',
    'Skor lama bukan pengakhiran cerita.'
  ];

  function applyPromiseState(idx, prog) {
    promiseIdx = idx % PROMISES.length;
    promiseText.textContent = PROMISES[promiseIdx];
    rollerTrack.style.transform = `translate3d(0, ${-promiseIdx * 88}px, 0)`;
    promiseFill.style.width = `${clamp(prog, 0, 1) * 100}%`;
  }
  applyPromiseState(0, 0.35);

  promisePauseBtn.addEventListener('click', () => {
    promisePaused = !promisePaused;
    promisePauseBtn.setAttribute('aria-pressed', String(promisePaused));
    pauseGlyph.textContent = promisePaused ? '▶' : '❚❚';
  });

  function runStatCountUp() {
    if (statsAnimated || !motionOn || isCapture) return;
    statsAnimated = true;
    const t0 = performance.now();
    const dur = 950;
    function tick(now) {
      const p = clamp((now - t0) / dur, 0, 1);
      const ease = 1 - Math.pow(1 - p, 3);
      statRating.textContent = (lerp(2.2, 4.8, ease)).toFixed(1);
      statMembers.textContent = Math.round(lerp(0, 250, ease)) + 'K+';
      if (p < 1) requestAnimationFrame(tick);
      else {
        statRating.textContent = '4.8';
        statMembers.textContent = '250K+';
      }
    }
    requestAnimationFrame(tick);
  }

  /* ---------------------------------------------------------------------- */
  /* 8. SCROLL REVEAL & MAIN ANIMATION LOOP                                 */
  /* ---------------------------------------------------------------------- */
  function revealVisible() {
    const vh = window.innerHeight;
    document.querySelectorAll('.reveal:not(.is-in)').forEach(el => {
      const r = el.getBoundingClientRect();
      if (r.top < vh * 0.94 && r.bottom > 0) el.classList.add('is-in');
    });
    const sg = document.getElementById('statsGrid');
    if (sg && currentPage === 'home') {
      const r = sg.getBoundingClientRect();
      if (r.top < vh * 0.85) runStatCountUp();
    }
  }

  let lastTs = performance.now();
  function rafLoop(now) {
    const dt = Math.min((now - lastTs) / 1000, 0.05);
    lastTs = now;

    if (!isCapture && motionOn) {
      // Smooth coin orbit
      orbitAngle += dt * 0.42;
      renderOrbit(orbitAngle);

      // Promise cycle (every 4.2s)
      if (!promisePaused) {
        promiseProg += dt / 4.2;
        if (promiseProg >= 1) {
          promiseProg = 0;
          promiseIdx = (promiseIdx + 1) % PROMISES.length;
        }
        applyPromiseState(promiseIdx, promiseProg);
      }
    }
    requestAnimationFrame(rafLoop);
  }

  window.addEventListener('scroll', () => {
    updateNavbarTheme();
    updateScrollChoreography();
    revealVisible();
  }, { passive: true });

  window.addEventListener('resize', () => {
    positionCarousel();
    updateScrollChoreography();
    renderOrbit(orbitAngle);
  });

  /* ---------------------------------------------------------------------- */
  /* 9. FOOTER "GERAKAN HALAMAN" (PAGE MOTION) TOGGLE                       */
  /* ---------------------------------------------------------------------- */
  const motionToggle = document.getElementById('motionToggle');
  const motionStateText = document.getElementById('motionStateText');

  motionToggle.addEventListener('click', () => {
    motionOn = !motionOn;
    body.dataset.motion = motionOn ? 'on' : 'off';
    motionToggle.setAttribute('aria-checked', String(motionOn));
    motionStateText.textContent = motionOn ? 'dihidupkan' : 'dimatikan';
    if (!motionOn) {
      document.querySelectorAll('.reveal').forEach(el => el.classList.add('is-in'));
      statRating.textContent = '4.8';
      statMembers.textContent = '250K+';
    }
    updateScrollChoreography();
  });

  /* ---------------------------------------------------------------------- */
  /* 10. INTERACTIVE SIGN UP / SIGN IN MODAL                                */
  /* ---------------------------------------------------------------------- */
  const authModal = document.getElementById('authModal');
  const modalTitle = document.getElementById('modalTitle');
  const modalSub = document.getElementById('modalSub');
  const modalBankField = document.getElementById('modalBankField');
  const modalSubmit = document.getElementById('modalSubmit');
  const authForm = document.getElementById('authForm');
  const modalDone = document.getElementById('modalDone');
  const modalDoneMsg = document.getElementById('modalDoneMsg');
  const modalTabs = [...document.querySelectorAll('[data-modal-tab]')];

  function setModalMode(mode) {
    const isSignin = mode === 'signin';
    modalTabs.forEach(t => t.classList.toggle('is-on', t.dataset.modalTab === mode));
    modalTitle.textContent = isSignin ? 'Selamat kembali ke Esok' : 'Semak kelayakan anda dalam 2 minit';
    modalSub.textContent = isSignin
      ? 'Masukkan nombor telefon berdaftar untuk log masuk dengan kod OTP.'
      : 'Tiada kesan pada skor kredit CCRIS/CTOS anda. Lihat jumlah dan kos tetap dahulu.';
    modalBankField.hidden = isSignin;
    modalSubmit.textContent = isSignin ? 'Hantar kod log masuk' : 'Teruskan semakan';
    authForm.hidden = false;
    modalDone.hidden = true;
  }

  function openModal(mode) {
    closeDropdowns();
    mobDrawer.hidden = true;
    setModalMode(mode || 'signup');
    authModal.hidden = false;
  }
  function closeModal() { authModal.hidden = true; }

  document.querySelectorAll('[data-open-modal]').forEach(btn => {
    btn.addEventListener('click', () => openModal(btn.dataset.openModal));
  });
  modalTabs.forEach(t => t.addEventListener('click', () => setModalMode(t.dataset.modalTab)));
  document.getElementById('modalClose').addEventListener('click', closeModal);
  document.getElementById('modalDoneClose').addEventListener('click', closeModal);
  authModal.addEventListener('click', e => { if (e.target === authModal) closeModal(); });
  document.addEventListener('keydown', e => { if (e.key === 'Escape') closeModal(); });

  authForm.addEventListener('submit', e => {
    e.preventDefault();
    const fd = new FormData(authForm);
    const phone = String(fd.get('phone') || '').trim();
    const bank = String(fd.get('bank') || 'Maybank');
    modalDoneMsg.textContent = modalBankField.hidden
      ? `Kod OTP telah dihantar ke ${phone}. Sahkan pada telefon anda untuk masuk.`
      : `Kod pengesahan dihantar ke ${phone} untuk pautan ${bank} (FPX). Tiada komitmen sehingga anda sahkan tawaran.`;
    authForm.hidden = true;
    modalDone.hidden = false;
  });

  /* ---------------------------------------------------------------------- */
  /* 11. DETERMINISTIC 60FPS SEEK & READY PROMISE                           */
  /* ---------------------------------------------------------------------- */
  function easeInOut(u) {
    u = clamp(u, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  }

  function setCarouselProgress(pos) {
    if (!slides[0]) return;
    const gap = window.innerWidth <= 600 ? 14 : 28;
    const w = slides[0].getBoundingClientRect().width;
    carouselTrack.style.transform = `translate3d(${-(pos * (w + gap)).toFixed(2)}px,0,0)`;
    const activeIdx = Math.round(clamp(pos, 0, slides.length - 1));
    slides.forEach((s, i) => s.classList.toggle('is-active', i === activeIdx));
    carDots.forEach((d, i) => {
      d.classList.toggle('is-on', i === activeIdx);
      d.setAttribute('aria-selected', String(i === activeIdx));
    });
  }

  function sectionTop(id) {
    const el = document.getElementById(id);
    return el ? el.offsetTop : 0;
  }

  // Deterministic 26-second choreography covering Home (all sections + carousel + cost chip + coins) & Page 2 (Cara ia berfungsi)
  window.seek = function (t) {
    const isHow = t >= 19.6;
    if ((isHow && currentPage !== 'how') || (!isHow && currentPage !== 'home')) {
      currentPage = isHow ? 'how' : 'home';
      body.dataset.page = currentPage;
      pageHome.hidden = currentPage !== 'home';
      pageHow.hidden = currentPage !== 'how';
      navHowBtn.classList.toggle('is-page-active', currentPage === 'how');
    }

    const vh = window.innerHeight;
    const max = Math.max(document.documentElement.scrollHeight - vh, 0);
    let y = 0;

    if (!isHow) {
      const yProduk = Math.max(0, sectionTop('produk') - 10);
      const ySebab = Math.max(0, sectionTop('sebab') - 10);
      const c1Top = sectionTop('cerita-1');
      const c1El = document.getElementById('cerita-1');
      const c1Span = Math.max((c1El ? c1El.offsetHeight : vh * 2) - vh, 1);
      const yC1Start = c1Top;
      const yC1End = c1Top + c1Span;
      const yYuran = Math.max(0, sectionTop('yuran') - 10);
      const yGrow = Math.max(0, sectionTop('berkembang') - 10);
      const yAlat = Math.max(0, sectionTop('alat') - 10);
      const yKom = Math.max(0, sectionTop('komuniti') - 10);

      // Keyframe timeline on Home (0.0s .. 19.6s)
      const kf = [
        [0.0,  0],
        [1.1,  0],
        [2.5,  yProduk],
        [4.8,  yProduk],
        [6.3,  ySebab],
        [7.0,  ySebab],
        [8.0,  yC1Start],
        [11.2, yC1End],
        [12.2, yYuran],
        [14.2, yYuran],
        [15.3, yGrow],
        [16.0, yGrow],
        [17.1, yAlat],
        [18.2, yKom],
        [19.2, max],
        [19.6, max]
      ];
      y = kf[kf.length - 1][1];
      for (let i = 0; i < kf.length - 1; i++) {
        const [t0, y0] = kf[i], [t1, y1] = kf[i + 1];
        if (t >= t0 && t <= t1) {
          const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
          y = y0 + (y1 - y0) * easeInOut(u);
          break;
        }
      }
      y = Math.round(clamp(y, 0, max));

      // Smooth carousel slide animation while paused on #produk (2.5s .. 4.8s)
      const slide1 = easeInOut((t - 2.95) / 0.75);
      const slide2 = easeInOut((t - 3.95) / 0.75);
      setCarouselProgress(slide1 + slide2);

      // Interactive "Kos penuh" chip toggle while on #yuran (12.2s .. 14.2s)
      const wantCost = t >= 13.15 ? 'repay' : 'cost';
      if (activeCostKey !== wantCost) setCostState(wantCost);

      // Continuous 60fps orbiting coins & live promise progress bar
      renderOrbit(0.45 + t * 0.55);
      const pCycle = (t * 0.28) % PROMISES.length;
      const pIdx = Math.floor(pCycle);
      const pProg = pCycle - pIdx;
      applyPromiseState(pIdx, pProg);
    } else {
      // Page 2: "Cara ia berfungsi" (19.6s .. 26.0s)
      const kf2 = [
        [19.6, 0],
        [20.7, 0],
        [25.0, max],
        [26.0, max]
      ];
      y = max;
      for (let i = 0; i < kf2.length - 1; i++) {
        const [t0, y0] = kf2[i], [t1, y1] = kf2[i + 1];
        if (t >= t0 && t <= t1) {
          const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
          y = y0 + (y1 - y0) * easeInOut(u);
          break;
        }
      }
      y = Math.round(clamp(y, 0, max));
    }

    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    updateNavbarTheme();
    updateScrollChoreography();
    return { page: currentPage, y, moving: (t > 1.1 && t < 19.2) || (t > 20.7 && t < 25.0) };
  };

  window.ready = document.fonts.ready.then(() => {
    setSlide(0);
    updateNavbarTheme();
    updateScrollChoreography();
    revealVisible();
    if (!isCapture) requestAnimationFrame(rafLoop);
    return true;
  });
})();
