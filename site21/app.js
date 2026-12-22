/* Rangkai 1 — Master Choreography, Interactive Scenarios & Deterministic 60fps Seek */
(function () {
  'use strict';

  const isCapture = new URLSearchParams(location.search).has('capture');
  if (isCapture) document.documentElement.classList.add('is-capture');

  const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
  const lerp = (a, b, t) => a + (b - a) * t;
  const smoothstep = (e0, e1, x) => {
    const t = clamp((x - e0) / (e1 - e0), 0, 1);
    return t * t * (3 - 2 * t);
  };
  const easeInOut = (u) => {
    u = clamp(u, 0, 1);
    return u < 0.5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
  };

  // DOM References
  const topNav = document.getElementById('topNav');
  const heroStage = document.getElementById('heroStage');
  const heroInner = document.getElementById('heroInner');
  const reasonsTrack = document.getElementById('cara-berfungsi');
  const reasonsContent = document.getElementById('reasonsContent');
  const reasonTabs = [...document.querySelectorAll('#reasonTabs .step-tab')];
  const reasonCopies = [...document.querySelectorAll('#reasonCopyWrap .reason-copy')];
  const portalBtn = document.getElementById('portalBtn');
  const portalBtnLabel = document.getElementById('portalBtnLabel');
  const portalDisc = document.getElementById('portalDisc');
  const darkSec = document.getElementById('contoh');

  const footerTrack = document.getElementById('footer');
  const footerBackdrop = document.getElementById('footerBackdrop');
  const footerCardFrame = document.getElementById('footerCardFrame');
  const siteFooter = document.getElementById('siteFooter');

  // WebGL Renderers
  const tubes = window.createRangkaiTubes(document.getElementById('tubesCanvas'));
  const footerFx = window.createRangkaiFooterFx(document.getElementById('footerFxCanvas'));

  /* ---------------------------------------------------------------------- */
  /* 1. INTERACTIVE REASONING STEPS (SCROLL-DRIVEN OR CLICK-OVERRIDABLE)    */
  /* ---------------------------------------------------------------------- */
  let manualReasonStep = null;
  let activeReasonStep = 0;

  function setReasonStep(idx) {
    if (idx === activeReasonStep) return;
    activeReasonStep = idx;
    reasonTabs.forEach((btn, i) => {
      const on = i === idx;
      btn.classList.toggle('is-active', on);
      btn.setAttribute('aria-selected', String(on));
    });
    reasonCopies.forEach((p, i) => p.classList.toggle('is-active', i === idx));
  }

  reasonTabs.forEach((btn) => {
    btn.addEventListener('click', () => {
      const idx = Number(btn.dataset.step);
      manualReasonStep = idx;
      setReasonStep(idx);
    });
  });

  /* ---------------------------------------------------------------------- */
  /* 2. DARK INTERACTIVE CALCULATOR (3 MALAYSIAN SCENARIOS)                 */
  /* ---------------------------------------------------------------------- */
  const SCENARIOS = {
    dewan: {
      titleTop: 'Dewan mana',
      titleEm: 'lebih jimat?',
      label: 'Bilangan tetamu',
      unit: 'tetamu',
      min: 40,
      max: 200,
      def: 60,
      breakEven: 100,
      a: { name: 'Dewan Seri', fixed: 4800, rate: 32 },
      b: { name: 'Balai Harmoni', fixed: 2400, rate: 56 }
    },
    cetakan: {
      titleTop: 'Pelan cetakan mana',
      titleEm: 'lebih jimat?',
      label: 'Jumlah naskhah',
      unit: 'naskhah',
      min: 100,
      max: 600,
      def: 200,
      breakEven: 300,
      a: { name: 'Cetakan Ofset', fixed: 900, rate: 1.5 },
      b: { name: 'Cetakan Digital', fixed: 150, rate: 4.0 }
    },
    kurier: {
      titleTop: 'Kurier mana',
      titleEm: 'lebih jimat?',
      label: 'Jumlah bungkusan',
      unit: 'bungkusan',
      min: 20,
      max: 120,
      def: 35,
      breakEven: 60,
      a: { name: 'Pakej Pukal', fixed: 420, rate: 4 },
      b: { name: 'Kadar Biasa', fixed: 60, rate: 10 }
    }
  };

  let activeScKey = 'dewan';
  const scTabs = [...document.querySelectorAll('#scenarioTabs .sc-tab')];
  const darkTitle = document.getElementById('darkTitle');
  const sliderLabel = document.getElementById('sliderLabel');
  const sliderVal = document.getElementById('sliderVal');
  const calcSlider = document.getElementById('calcSlider');
  const sliderFill = document.getElementById('sliderFill');
  const sliderMin = document.getElementById('sliderMin');
  const sliderMax = document.getElementById('sliderMax');

  const optAName = document.getElementById('optAName');
  const optAPrice = document.getElementById('optAPrice');
  const optAFormula = document.getElementById('optAFormula');
  const barA = document.getElementById('barA');

  const optBName = document.getElementById('optBName');
  const optBPrice = document.getElementById('optBPrice');
  const optBFormula = document.getElementById('optBFormula');
  const barB = document.getElementById('barB');

  const verdictTitle = document.getElementById('verdictTitle');
  const verdictSub = document.getElementById('verdictSub');

  const fmtRM = (n) => {
    const rounded = Math.round(n * 100) / 100;
    const isInt = Math.abs(rounded - Math.round(rounded)) < 0.001;
    return 'RM' + (isInt
      ? Math.round(rounded).toLocaleString('en-US')
      : rounded.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 }));
  };

  function updateCalculator(valOverride) {
    const sc = SCENARIOS[activeScKey];
    const q = valOverride !== undefined ? valOverride : Number(calcSlider.value);
    if (valOverride !== undefined) calcSlider.value = String(q);

    const pct = clamp((q - sc.min) / (sc.max - sc.min), 0, 1);
    sliderVal.textContent = String(Math.round(q));
    sliderFill.style.width = (pct * 100).toFixed(2) + '%';

    const costA = sc.a.fixed + sc.a.rate * q;
    const costB = sc.b.fixed + sc.b.rate * q;
    const maxPossible = Math.max(sc.a.fixed + sc.a.rate * sc.max, sc.b.fixed + sc.b.rate * sc.max);

    optAName.textContent = sc.a.name;
    optAPrice.textContent = fmtRM(costA);
    optAFormula.textContent = `${fmtRM(sc.a.fixed)} tetap + ${fmtRM(sc.a.rate)} × ${Math.round(q)} ${sc.unit}`;
    barA.style.width = clamp((costA / maxPossible) * 100, 10, 100).toFixed(2) + '%';

    optBName.textContent = sc.b.name;
    optBPrice.textContent = fmtRM(costB);
    optBFormula.textContent = `${fmtRM(sc.b.fixed)} tetap + ${fmtRM(sc.b.rate)} × ${Math.round(q)} ${sc.unit}`;
    barB.style.width = clamp((costB / maxPossible) * 100, 10, 100).toFixed(2) + '%';

    const diff = Math.abs(costA - costB);
    if (diff < 0.5) {
      verdictTitle.textContent = `Kedua-dua pilihan sama harga (${fmtRM(costA)})`;
    } else if (costA < costB) {
      verdictTitle.textContent = `${sc.a.name} jimat ${fmtRM(diff)}`;
    } else {
      verdictTitle.textContent = `${sc.b.name} jimat ${fmtRM(diff)}`;
    }
    verdictSub.textContent = `Harga sama pada ${sc.breakEven} ${sc.unit}.`;
  }

  function setScenario(key) {
    if (!SCENARIOS[key]) return;
    activeScKey = key;
    const sc = SCENARIOS[key];
    scTabs.forEach((b) => {
      const on = b.dataset.sc === key;
      b.classList.toggle('is-active', on);
      b.setAttribute('aria-selected', String(on));
    });
    darkTitle.innerHTML = `${sc.titleTop}<br><em class="serif-it lime">${sc.titleEm}</em>`;
    sliderLabel.textContent = sc.label;
    calcSlider.min = String(sc.min);
    calcSlider.max = String(sc.max);
    calcSlider.value = String(sc.def);
    calcSlider.setAttribute('aria-label', sc.label);
    sliderMin.textContent = String(sc.min);
    sliderMax.textContent = String(sc.max);
    updateCalculator(sc.def);
  }

  scTabs.forEach((b) => b.addEventListener('click', () => setScenario(b.dataset.sc)));
  calcSlider.addEventListener('input', () => updateCalculator());
  setScenario('dewan');

  /* ---------------------------------------------------------------------- */
  /* 3. NAVIGATION SMOOTH SCROLL TARGETS                                    */
  /* ---------------------------------------------------------------------- */
  document.querySelectorAll('[data-scroll-to]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      const id = el.dataset.scrollTo;
      if (id === 'model') {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return;
      }
      const target = document.getElementById(id);
      if (!target) return;
      let top = target.offsetTop;
      if (id === 'cara-berfungsi') top = target.offsetTop + window.innerHeight * 0.12;
      if (id === 'footer') top = target.offsetTop + target.offsetHeight - window.innerHeight;
      window.scrollTo({ top, behavior: 'smooth' });
    });
  });

  /* ---------------------------------------------------------------------- */
  /* 4. UNIFIED SCROLL + TIME RENDERER (LIVE & DETERMINISTIC 60FPS SEEK)    */
  /* ---------------------------------------------------------------------- */
  let startTs = performance.now();
  let lastScrollY = -1;

  function renderFrame(timeSec, introP) {
    const sy = window.scrollY;
    const vh = Math.max(window.innerHeight, 1);
    const vw = Math.max(window.innerWidth, 1);

    // Clear manual step override when user actively scrolls
    if (Math.abs(sy - lastScrollY) > 12) {
      manualReasonStep = null;
      lastScrollY = sy;
    }

    // --- Hero intro & exit ---
    const heroFade = 1 - smoothstep(0.05 * vh, 0.72 * vh, sy);
    const introEase = easeInOut(introP);
    heroInner.style.opacity = (heroFade * smoothstep(0.15, 0.85, introP)).toFixed(3);
    heroInner.style.transform = `translate3d(0, ${(lerp(24, 0, introEase) - (1 - heroFade) * 42).toFixed(1)}px, 0)`;

    // Top nav visible on Hero, smoothly hides on Reasons / Dark / Footer
    const navOp = (1 - smoothstep(0.35 * vh, 0.78 * vh, sy)) * smoothstep(0.45, 0.95, introP);
    topNav.style.opacity = navOp.toFixed(3);
    topNav.style.pointerEvents = navOp > 0.2 ? 'auto' : 'none';

    // --- Reasons sticky progress (0..1) ---
    const rTop = reasonsTrack.offsetTop;
    const rSpan = Math.max(reasonsTrack.offsetHeight - vh, 1);
    const rProg = clamp((sy - rTop) / rSpan, 0, 1);

    // Auto-select step 0 -> 1 -> 2 along 0..0.68 of reasons track
    if (manualReasonStep === null) {
      if (rProg < 0.24) setReasonStep(0);
      else if (rProg < 0.48) setReasonStep(1);
      else setReasonStep(2);
    }

    // Portal transition (0.64 -> 1.00 of reasons track + seamless handoff to darkSec):
    // 1) "Cuba kiraan ↓" pill morphs into a solid black circle (0.64..0.77)
    // 2) Headline & text gently drift up & fade (0.68..0.84)
    // 3) Top-level fixed black circle expands radially to swallow 100% viewport (0.76..0.96)
    //    and holds solid black across rProg 0.96..1.0 until darkSec reaches viewport top!
    const morphP = smoothstep(0.64, 0.77, rProg);
    const expandP = smoothstep(0.76, 0.96, rProg);

    portalBtnLabel.style.opacity = (1 - smoothstep(0.0, 0.55, morphP)).toFixed(3);
    portalBtn.style.minWidth = lerp(152, 48, morphP).toFixed(1) + 'px';
    portalBtn.style.width = lerp(156, 48, morphP).toFixed(1) + 'px';
    portalBtn.style.padding = `0 ${lerp(24, 0, morphP).toFixed(1)}px`;
    portalBtn.style.opacity = expandP > 0.02 ? '0' : '1';

    const driftUp = smoothstep(0.68, 0.86, rProg);
    reasonsContent.style.transform = `translate3d(0, ${(-driftUp * 96).toFixed(1)}px, 0)`;
    reasonsContent.style.opacity = (1 - smoothstep(0.80, 0.92, rProg)).toFixed(3);

    // Expanding fixed black circle portal (top-level in <body>)
    const inPortalZone = rProg > 0.75 && sy < darkSec.offsetTop + 6;
    if (inPortalZone) {
      const btnRect = portalBtn.getBoundingClientRect();
      const cx = vw * 0.5;
      const cy = clamp(btnRect.top + btnRect.height * 0.5, vh * 0.25, vh * 0.75);
      const diag = Math.hypot(vw, vh) * 2.25;
      const scale = lerp(0.86, diag / 56, easeInOut(expandP));
      portalDisc.style.left = cx.toFixed(1) + 'px';
      portalDisc.style.top = cy.toFixed(1) + 'px';
      portalDisc.style.opacity = '1';
      portalDisc.style.transform = `scale(${scale.toFixed(3)})`;
    } else {
      portalDisc.style.opacity = '0';
      portalDisc.style.transform = 'scale(0.01)';
    }

    // --- 3D Rainbow Tubes Canvas choreography ---
    // Maps hero (0) -> reasons (0..0.62) -> portal kiss (0.62..1.0), hidden inside dark & footer
    const totalLightSpan = Math.max(darkSec.offsetTop - vh * 0.05, 1);
    const tubesScrollP = clamp(sy / totalLightSpan, 0, 1);
    const tubesAlpha = 1 - smoothstep(0.88, 0.99, rProg);
    tubes.render({
      scrollP: tubesScrollP,
      introP: introP,
      time: timeSec,
      alpha: sy >= darkSec.offsetTop ? 0 : tubesAlpha
    });

    // --- Footer Bar-Zoom Halftone Wipe -> Fluid Dot-Matrix AI Card ---
    const fTop = footerTrack.offsetTop;
    const fSpan = Math.max(footerTrack.offsetHeight - vh, 1);
    const fProg = clamp((sy - fTop) / fSpan, 0, 1);

    // Inset card smoothly from full-bleed -> rounded showcase card over alabaster (0.76 -> 0.97)
    const insetP = smoothstep(0.75, 0.97, fProg);
    const insetEase = easeInOut(insetP);
    const padX = vw <= 600 ? 16 : clamp(vw * 0.044, 28, 64);
    const padTop = vw <= 600 ? 22 : clamp(vh * 0.056, 32, 60);
    const padBot = vw <= 600 ? 78 : 96;

    footerBackdrop.style.opacity = smoothstep(0.70, 0.88, fProg).toFixed(3);
    footerCardFrame.style.left = (padX * insetEase).toFixed(1) + 'px';
    footerCardFrame.style.right = (padX * insetEase).toFixed(1) + 'px';
    footerCardFrame.style.top = (padTop * insetEase).toFixed(1) + 'px';
    footerCardFrame.style.bottom = (padBot * insetEase).toFixed(1) + 'px';
    footerCardFrame.style.borderRadius = (28 * insetEase).toFixed(1) + 'px';

    const footNavP = smoothstep(0.84, 0.98, fProg);
    siteFooter.style.opacity = footNavP.toFixed(3);
    siteFooter.style.transform = `translate3d(0, ${lerp(16, 0, footNavP).toFixed(1)}px, 0)`;

    if (sy + vh > fTop - 200) {
      footerFx.render(fProg, timeSec);
    }
  }

  function rafLoop(now) {
    const elapsed = (now - startTs) / 1000;
    const introP = clamp(elapsed / 0.95, 0, 1);
    renderFrame(elapsed, introP);
    requestAnimationFrame(rafLoop);
  }

  window.addEventListener('resize', () => {
    tubes.resize();
    footerFx.resize();
    if (!isCapture) renderFrame((performance.now() - startTs) / 1000, 1);
  });

  /* ---------------------------------------------------------------------- */
  /* 5. DETERMINISTIC 60FPS SEEK (14-SECOND FULL SHOWCASE MATCHING VIDEO)   */
  /* ---------------------------------------------------------------------- */
  window.seek = function (t) {
    const vh = Math.max(window.innerHeight, 1);
    const max = Math.max(document.documentElement.scrollHeight - vh, 0);
    const rTop = reasonsTrack.offsetTop;
    const rSpan = Math.max(reasonsTrack.offsetHeight - vh, 1);
    const dTop = darkSec.offsetTop;
    const fTop = footerTrack.offsetTop;
    const fSpan = Math.max(footerTrack.offsetHeight - vh, 1);

    // 14.0s deterministic choreography mirroring reference.mp4 pacing:
    // 0.0-1.0s: Hero intro (tubes glide in + headline fades in)
    // 1.0-1.8s: Rest on Hero
    // 1.8-5.2s: Scroll through Reasons (Bilangan tetamu -> Jumlah kos -> Titik pulang -> Black circle portal)
    // 5.2-6.2s: Arrive on Dark Interactive Example (60 tetamu)
    // 6.2-8.8s: Smooth live slider sweep 60 -> 160 tetamu (bars animate + winner flips!)
    // 8.8-9.3s: Hold on 160 tetamu result
    // 9.3-12.7s: Scroll through Bar-Zoom -> Halftone Wipe -> Fluid Dot-Matrix "Kecerdasan Buatan" card inset
    // 12.7-14.0s: Rest on final animated fluid dot-matrix footer
    const kf = [
      [0.0,  0],
      [1.8,  0],
      [2.8,  rTop + rSpan * 0.14],
      [3.6,  rTop + rSpan * 0.36],
      [4.5,  rTop + rSpan * 0.60],
      [5.8,  dTop],
      [9.3,  dTop],
      [10.7, fTop + fSpan * 0.36],
      [12.7, max],
      [14.0, max]
    ];

    let y = max;
    for (let i = 0; i < kf.length - 1; i++) {
      const [t0, y0] = kf[i], [t1, y1] = kf[i + 1];
      if (t >= t0 && t <= t1) {
        const u = t1 === t0 ? 0 : (t - t0) / (t1 - t0);
        y = y0 + (y1 - y0) * easeInOut(u);
        break;
      }
    }
    y = Math.round(clamp(y, 0, max));

    // Live interactive slider choreography during dark section hold (6.2s .. 8.8s)
    if (activeScKey !== 'dewan') setScenario('dewan');
    const sliderU = easeInOut((t - 6.2) / 2.5);
    const guests = Math.round(lerp(60, 160, sliderU));
    updateCalculator(guests);

    manualReasonStep = null;
    window.scrollTo({ top: y, left: 0, behavior: 'instant' });
    const introP = clamp(t / 0.95, 0, 1);
    renderFrame(t, introP);
    return { y, guests, moving: t > 0.05 && t < 13.8 };
  };

  window.ready = document.fonts.ready.then(() => {
    tubes.resize();
    footerFx.resize();
    footerFx.refreshText();
    if (!isCapture) {
      startTs = performance.now();
      requestAnimationFrame(rafLoop);
    } else {
      window.seek(1.4);
    }
    return true;
  });
})();
