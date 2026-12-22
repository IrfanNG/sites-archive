(function () {
  'use strict';

  const IS_CAPTURE = new URLSearchParams(window.location.search).has('capture');
  if (IS_CAPTURE) {
    document.documentElement.classList.add('is-capture');
  }

  // Malaysian product catalog & per-product halftone calibration
  const PRODUCTS = [
    {
      id: 0,
      name: 'Larian 02',
      sub: 'Kasut larian',
      badge: 'Baharu',
      price: 'RM 780',
      accent: '#FA6735',
      accentRgb: [250, 103, 53],
      img: 'media/prod-kasut.jpg',
      desc: 'Kasut larian harian dengan bahagian atas rajutan kejuruteraan bernafas dan tapak busa responsif berketumpatan dwi-lapisan untuk larian bandar yang ringan.',
      optLabel: 'Saiz (UK)',
      options: ['UK 7', 'UK 8', 'UK 9', 'UK 10', 'UK 11'],
      specs: [
        ['Berat', '238g (UK 9)'],
        ['Jatuhan tumit', '8 mm'],
        ['Bahagian atas', 'Rajutan mikro-ventilasi'],
        ['Jaminan', '12 bulan BENTUK Care']
      ],
      shader: {
        cellCssPx: 6.0,
        threshLow: 0.052,
        threshHigh: 0.130,
        inkGain: 0.98,
        inkBias: 0.22,
        inkGamma: 0.92,
        maxDot: 0.42
      }
    },
    {
      id: 1,
      name: 'Pelabuhan 40',
      sub: 'Jam tangan selam',
      badge: 'Terhad',
      price: 'RM 3,890',
      accent: '#2646CF',
      accentRgb: [38, 70, 207],
      img: 'media/prod-jam.jpg',
      desc: 'Jam tangan selam automatik keluli tahan karat 316L berdiameter 40 mm dengan bezel seramik biru kobalt sehala dan kalis air sehingga 300 meter.',
      optLabel: 'Tali & Kemasan',
      options: ['Keluli 3-Pautan', 'Getah FKM Biru'],
      specs: [
        ['Sarung', '40 mm · Keluli 316L'],
        ['Kalis air', '300 m / 30 ATM'],
        ['Pergerakan', 'Automatik 70 jam'],
        ['Edisi', 'Bernombor 001–250']
      ],
      shader: {
        cellCssPx: 6.0,
        threshLow: 0.055,
        threshHigh: 0.145,
        inkGain: 0.84,
        inkBias: 0.12,
        inkGamma: 1.18,
        maxDot: 0.405
      }
    },
    {
      id: 2,
      name: 'Gema Studio',
      sub: 'Fon kepala tanpa wayar',
      badge: '',
      price: 'RM 2,190',
      accent: '#C85D6F',
      accentRgb: [200, 93, 111],
      img: 'media/prod-fon.jpg',
      desc: 'Fon kepala over-ear aluminium teranod merah jambu ros dengan pembatalan hingar aktif adaptif, kusyen busa memori tenunan halus, dan audio ruang ketepatan studio.',
      optLabel: 'Kemasan',
      options: ['Ros Anod', 'Kelabu Batu', 'Perak Kabut'],
      specs: [
        ['Hayat bateri', 'Sehingga 38 jam (ANC)'],
        ['Pemandu', '40 mm dinamik tersuai'],
        ['Sambungan', 'Bluetooth 5.4 & USB-C'],
        ['Pengecasan', '10 minit = 5 jam main']
      ],
      shader: {
        cellCssPx: 6.0,
        threshLow: 0.072,
        threshHigh: 0.165,
        inkGain: 1.04,
        inkBias: 0.12,
        inkGamma: 0.94,
        maxDot: 0.425
      }
    }
  ];

  // Smooth easing helpers
  const clamp01 = v => (v < 0 ? 0 : v > 1 ? 1 : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeOutCubic = t => 1 - Math.pow(1 - clamp01(t), 3);
  const easeInOutCubic = t => {
    const x = clamp01(t);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const mixRgb = (a, b, t) =>
    `rgb(${Math.round(lerp(a[0], b[0], t))}, ${Math.round(lerp(a[1], b[1], t))}, ${Math.round(lerp(a[2], b[2], t))})`;

  const CTA_REST_BG = [229, 228, 223];
  const CTA_REST_TXT = [24, 23, 21];
  const CTA_REST_CIRC = [20, 20, 20];
  const WHITE = [255, 255, 255];

  function loadImage(src) {
    return new Promise((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = err => reject(err);
      img.src = src;
    });
  }

  // Card controller state
  const cardEls = [...document.querySelectorAll('.product-card')];
  const cards = [];
  let rafId = null;
  let lastTs = 0;

  function applyCardButtonVisual(card, p) {
    // In capture mode (or smooth manual sync), interpolate button color + arrow rotation directly
    // so every single 60fps frame is 100% deterministic with zero CSS transition lag!
    const k = easeOutCubic(p);
    const { ctaEl, circleEl, arrowEl, product } = card;
    if (IS_CAPTURE) {
      ctaEl.style.backgroundColor = mixRgb(CTA_REST_BG, product.accentRgb, k);
      ctaEl.style.color = mixRgb(CTA_REST_TXT, WHITE, k);
      circleEl.style.backgroundColor = mixRgb(CTA_REST_CIRC, WHITE, k);
      circleEl.style.color = mixRgb(WHITE, product.accentRgb, k);
      arrowEl.style.transform = `rotate(${lerp(-45, 0, k).toFixed(2)}deg)`;
    } else {
      card.el.classList.toggle('is-active', card.hovered || card.pinned);
    }
  }

  function stepInteractive(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    let anyMoving = false;
    for (const c of cards) {
      const target = (c.hovered || c.pinned) ? 1 : 0;
      const speed = target > c.rawP ? 1.58 : 1.85; // ~0.63s reveal, ~0.54s dissolve back
      if (Math.abs(target - c.rawP) > 0.001) {
        if (target > c.rawP) {
          c.rawP = Math.min(1, c.rawP + dt * speed);
        } else {
          c.rawP = Math.max(0, c.rawP - dt * speed);
        }
        anyMoving = true;
      } else {
        c.rawP = target;
      }

      // Smooth cursor interpolation for subtle particle deflection
      c.cursor[0] = lerp(c.cursor[0], c.targetCursor[0], Math.min(1, dt * 14));
      c.cursor[1] = lerp(c.cursor[1], c.targetCursor[1], Math.min(1, dt * 14));
      const ampTarget = c.hovered ? 1 : 0;
      c.cursorAmp = lerp(c.cursorAmp, ampTarget, Math.min(1, dt * 10));
      if (Math.abs(c.cursorAmp - ampTarget) > 0.01) anyMoving = true;

      // Apply eased shader progress
      const eased = c.hovered || c.pinned
        ? easeOutCubic(c.rawP)
        : 1 - easeOutCubic(1 - c.rawP);

      c.renderer.progress = eased;
      c.renderer.origin = c.origin;
      c.renderer.cursor = c.cursor;
      c.renderer.cursorAmp = c.cursorAmp;
      c.renderer.render();
    }

    if (anyMoving) {
      rafId = requestAnimationFrame(stepInteractive);
    } else {
      rafId = null;
      lastTs = 0;
    }
  }

  function kickLoop() {
    if (IS_CAPTURE) return;
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(stepInteractive);
    }
  }

  function getStageUv(stageEl, clientX, clientY) {
    const r = stageEl.getBoundingClientRect();
    return [
      clamp01((clientX - r.left) / Math.max(r.width, 1)),
      clamp01((clientY - r.top) / Math.max(r.height, 1))
    ];
  }

  // Quick-view modal logic
  const qvBackdrop = document.getElementById('qvBackdrop');
  const qvClose = document.getElementById('qvClose');
  const qvImg = document.getElementById('qvImg');
  const qvBadge = document.getElementById('qvBadge');
  const qvSub = document.getElementById('qvSub');
  const qvTitle = document.getElementById('qvTitle');
  const qvPrice = document.getElementById('qvPrice');
  const qvDesc = document.getElementById('qvDesc');
  const qvOptLabel = document.getElementById('qvOptLabel');
  const qvOptRow = document.getElementById('qvOptRow');
  const qvSpecs = document.getElementById('qvSpecs');
  const qvBuy = document.getElementById('qvBuy');
  const qvBuyPrice = document.getElementById('qvBuyPrice');
  const toastEl = document.getElementById('toast');

  let activeProduct = null;
  let selectedOption = '';
  let toastTimer = null;

  function showToast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    requestAnimationFrame(() => toastEl.classList.add('is-show'));
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toastEl.classList.remove('is-show');
      setTimeout(() => { toastEl.hidden = true; }, 260);
    }, 2600);
  }

  function openQuickView(index) {
    const p = PRODUCTS[index];
    if (!p) return;
    activeProduct = p;
    selectedOption = p.options[0];

    qvBackdrop.style.setProperty('--qv-accent', p.accent);
    qvImg.src = p.img;
    qvImg.alt = `${p.name} — ${p.sub}`;
    if (p.badge) {
      qvBadge.textContent = p.badge;
      qvBadge.hidden = false;
    } else {
      qvBadge.hidden = true;
    }
    qvSub.textContent = p.sub;
    qvTitle.textContent = p.name;
    qvPrice.textContent = p.price;
    qvDesc.textContent = p.desc;
    qvOptLabel.textContent = p.optLabel;
    qvBuyPrice.textContent = p.price;

    qvOptRow.innerHTML = '';
    p.options.forEach((opt, idx) => {
      const b = document.createElement('button');
      b.type = 'button';
      b.className = 'qv-opt-btn' + (idx === 0 ? ' is-selected' : '');
      b.textContent = opt;
      b.addEventListener('click', () => {
        selectedOption = opt;
        qvOptRow.querySelectorAll('.qv-opt-btn').forEach(x => x.classList.remove('is-selected'));
        b.classList.add('is-selected');
      });
      qvOptRow.appendChild(b);
    });

    qvSpecs.innerHTML = '';
    p.specs.forEach(([k, v]) => {
      const li = document.createElement('li');
      const sk = document.createElement('span');
      sk.textContent = k;
      const sv = document.createElement('strong');
      sv.textContent = v;
      li.append(sk, sv);
      qvSpecs.appendChild(li);
    });

    qvBackdrop.hidden = false;
    requestAnimationFrame(() => qvBackdrop.classList.add('is-open'));
    qvClose.focus();
  }

  function closeQuickView() {
    if (qvBackdrop.hidden) return;
    qvBackdrop.classList.remove('is-open');
    setTimeout(() => { qvBackdrop.hidden = true; }, 260);
  }

  qvClose.addEventListener('click', closeQuickView);
  qvBackdrop.addEventListener('click', e => {
    if (e.target === qvBackdrop) closeQuickView();
  });
  document.addEventListener('keydown', e => {
    if (e.key === 'Escape') closeQuickView();
  });
  qvBuy.addEventListener('click', () => {
    if (!activeProduct) return;
    showToast(`${activeProduct.name} (${selectedOption}) ditambah ke beg.`);
    closeQuickView();
  });

  // Deterministic 60fps choreography for ?capture (10.0s showcase matching reference rhythm)
  const cursorEl = document.getElementById('captureCursor');

  function getCardStageCenter(idx) {
    const r = cards[idx].stageEl.getBoundingClientRect();
    return {
      left: r.left,
      top: r.top,
      width: r.width,
      height: r.height,
      cx: r.left + r.width * 0.5,
      cy: r.top + r.height * 0.5
    };
  }

  function evalCursorPath(t) {
    const c0 = getCardStageCenter(0);
    const c1 = getCardStageCenter(1);
    const c2 = getCardStageCenter(2);

    // Waypoints matching reference choreography:
    // Start outside left -> glide into Card 1 -> drift -> glide into Card 2 -> drift -> glide into Card 3 -> exit right
    const pts = [
      { t: 0.00, x: c0.left - 110,            y: c0.cy + 14 },
      { t: 0.45, x: c0.left - 44,             y: c0.cy + 8 },
      { t: 0.90, x: c0.left + c0.width * 0.34, y: c0.cy - 6 },
      { t: 1.55, x: c0.left + c0.width * 0.64, y: c0.cy - 18 },
      { t: 2.35, x: c0.left + c0.width * 0.72, y: c0.cy - 10 },
      { t: 2.95, x: c1.left + c1.width * 0.22, y: c1.cy + 4 },
      { t: 3.65, x: c1.left + c1.width * 0.58, y: c1.cy + 16 },
      { t: 4.55, x: c1.left + c1.width * 0.72, y: c1.cy + 6 },
      { t: 5.20, x: c2.left + c2.width * 0.32, y: c2.cy - 4 },
      { t: 5.95, x: c2.left + c2.width * 0.62, y: c2.cy - 14 },
      { t: 6.95, x: c2.left + c2.width * 0.70, y: c2.cy - 6 },
      { t: 7.70, x: c2.left + c2.width + 135,  y: c2.cy - 12 },
      { t: 10.0, x: c2.left + c2.width + 135,  y: c2.cy - 12 }
    ];

    if (t <= pts[0].t) return { x: pts[0].x, y: pts[0].y };
    for (let i = 0; i < pts.length - 1; i++) {
      const a = pts[i], b = pts[i + 1];
      if (t <= b.t) {
        const u = easeInOutCubic((t - a.t) / Math.max(0.0001, b.t - a.t));
        return { x: lerp(a.x, b.x, u), y: lerp(a.y, b.y, u) };
      }
    }
    const last = pts[pts.length - 1];
    return { x: last.x, y: last.y };
  }

  function evalWindow(t, enterT, leaveT, durIn, durOut) {
    if (t <= enterT) return 0;
    if (t < leaveT) return easeInOutCubic((t - enterT) / durIn);
    const pAtLeave = easeInOutCubic((leaveT - enterT) / durIn);
    const back = easeInOutCubic((t - leaveT) / durOut);
    return pAtLeave * (1 - back);
  }

  window.seek = function seek(t) {
    if (!cards.length) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const cur = evalCursorPath(t);
    if (IS_CAPTURE && cursorEl) {
      const alpha = t < 0.25 ? clamp01(t / 0.25) : (t > 8.1 ? clamp01(1 - (t - 8.1) / 0.35) : 1);
      cursorEl.style.opacity = alpha.toFixed(3);
      cursorEl.style.transform = `translate3d(${cur.x.toFixed(2)}px, ${cur.y.toFixed(2)}px, 0)`;
    }

    // Exact active intervals synced to cursor crossing each card boundary
    const schedules = [
      { enter: 0.72, leave: 2.66, durIn: 0.92, durOut: 0.84, origin: [0.06, 0.50] },
      { enter: 2.80, leave: 4.88, durIn: 0.92, durOut: 0.84, origin: [0.05, 0.52] },
      { enter: 5.04, leave: 7.22, durIn: 0.92, durOut: 0.88, origin: [0.05, 0.49] }
    ];

    cards.forEach((c, idx) => {
      const s = schedules[idx];
      const p = evalWindow(t, s.enter, s.leave, s.durIn, s.durOut);
      const r = c.stageEl.getBoundingClientRect();
      const cuv = [
        clamp01((cur.x - r.left) / Math.max(r.width, 1)),
        clamp01((cur.y - r.top) / Math.max(r.height, 1))
      ];
      c.renderer.progress = p;
      c.renderer.origin = s.origin;
      c.renderer.cursor = cuv;
      c.renderer.cursorAmp = (t >= s.enter && t <= s.leave) ? 1.0 : 0.0;
      c.renderer.render();
      applyCardButtonVisual(c, p);
    });
  };

  // Initialization
  async function init() {
    await document.fonts.ready;
    const imgs = await Promise.all(PRODUCTS.map(p => loadImage(p.img)));

    cardEls.forEach((el, idx) => {
      const product = PRODUCTS[idx];
      const stageEl = el.querySelector('.card-stage');
      const canvas = el.querySelector('.particle-canvas');
      const ctaEl = el.querySelector('.card-cta');
      const circleEl = el.querySelector('.cta-circle');
      const arrowEl = el.querySelector('.cta-arrow');

      const renderer = new window.ParticleCardRenderer(canvas, imgs[idx], product.shader);
      const card = {
        idx,
        el,
        stageEl,
        ctaEl,
        circleEl,
        arrowEl,
        product,
        renderer,
        hovered: false,
        pinned: false,
        rawP: 0,
        origin: [0.15, 0.5],
        cursor: [0.5, 0.5],
        targetCursor: [0.5, 0.5],
        cursorAmp: 0
      };
      cards.push(card);

      // Pointer hover interaction (desktop mouse)
      el.addEventListener('pointerenter', e => {
        if (IS_CAPTURE || e.pointerType === 'touch') return;
        const uv = getStageUv(stageEl, e.clientX, e.clientY);
        card.origin = uv;
        card.cursor = uv.slice();
        card.targetCursor = uv.slice();
        card.hovered = true;
        applyCardButtonVisual(card, 1);
        kickLoop();
      });

      el.addEventListener('pointermove', e => {
        if (IS_CAPTURE || e.pointerType === 'touch') return;
        card.targetCursor = getStageUv(stageEl, e.clientX, e.clientY);
        if (card.hovered) kickLoop();
      });

      el.addEventListener('pointerleave', e => {
        if (IS_CAPTURE || e.pointerType === 'touch') return;
        card.hovered = false;
        applyCardButtonVisual(card, 0);
        kickLoop();
      });

      // Keyboard focus reveal
      el.addEventListener('focusin', () => {
        if (IS_CAPTURE) return;
        card.origin = [0.5, 0.5];
        card.hovered = true;
        applyCardButtonVisual(card, 1);
        kickLoop();
      });

      el.addEventListener('focusout', e => {
        if (IS_CAPTURE || el.contains(e.relatedTarget)) return;
        card.hovered = false;
        applyCardButtonVisual(card, 0);
        kickLoop();
      });

      // Touch tap on stage toggles reveal; CTA opens quick-view modal
      stageEl.addEventListener('click', e => {
        if (IS_CAPTURE) return;
        if (window.matchMedia('(hover: none)').matches) {
          const uv = getStageUv(stageEl, e.clientX, e.clientY);
          card.origin = uv;
          card.pinned = !card.pinned;
          // Unpin siblings on mobile so focus stays crisp
          cards.forEach(other => {
            if (other !== card && other.pinned) {
              other.pinned = false;
              applyCardButtonVisual(other, 0);
            }
          });
          applyCardButtonVisual(card, card.pinned ? 1 : 0);
          kickLoop();
        } else {
          openQuickView(idx);
        }
      });

      ctaEl.addEventListener('click', e => {
        e.stopPropagation();
        openQuickView(idx);
      });
    });

    window.addEventListener('resize', () => {
      cards.forEach(c => {
        c.renderer.resize();
        c.renderer.render();
      });
    });

    // Expose inspection helper for automated verification
    window.__site22 = {
      openQuickView,
      closeQuickView,
      setCardState(idx, progress, origin) {
        const c = cards[idx];
        if (!c) return;
        c.renderer.progress = progress;
        if (origin) c.renderer.origin = origin;
        c.renderer.render();
        c.hovered = progress > 0.5;
        applyCardButtonVisual(c, progress);
      }
    };

    if (IS_CAPTURE) {
      window.seek(0);
    }
  }

  window.ready = init();
})();
