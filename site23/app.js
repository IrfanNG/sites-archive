import { createPBRStudio, SOFA_MODELS as PBR_SOFA_MODELS } from './sofa3d-pbr.js';

(function () {
  'use strict';

  let activeModels = PBR_SOFA_MODELS;

  const IS_CAPTURE = new URLSearchParams(window.location.search).has('capture');
  if (IS_CAPTURE) {
    document.documentElement.classList.add('is-capture');
  }

  const canvas = document.getElementById('glCanvas');
  const titleEl = document.getElementById('modelTitle');
  const switcherEl = document.getElementById('switcher');
  const thumbEl = document.getElementById('switcherThumb');
  const tabBtns = [...document.querySelectorAll('.switch-btn')];
  const cursorEl = document.getElementById('captureCursor');

  const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
  const lerp = (a, b, t) => a + (b - a) * t;
  const easeInOutCubic = t => {
    const x = clamp(t, 0, 1);
    return x < 0.5 ? 4 * x * x * x : 1 - Math.pow(-2 * x + 2, 3) / 2;
  };
  const easeInOutSine = t => 0.5 - 0.5 * Math.cos(Math.PI * clamp(t, 0, 1));

  let studio = null;
  let activeIdx = 0;

  // Interactive orbit inertia state
  let dragging = false;
  let lastX = 0;
  let lastY = 0;
  let velYaw = 0;
  let velPitch = 0;
  let targetDist = 1.0;
  let rafId = null;
  let lastTs = 0;

  function updateThumb(idx) {
    const btn = tabBtns[idx];
    if (!btn || !thumbEl) return;
    thumbEl.style.width = `${btn.offsetWidth}px`;
    thumbEl.style.transform = `translate3d(${btn.offsetLeft - 5}px, 0, 0)`;
  }

  function setActiveModel(idx, resetCamera = true) {
    if (!studio) return;
    activeIdx = idx;
    studio.activeModel = idx;
    const cfg = activeModels[idx];

    titleEl.textContent = cfg.name;
    tabBtns.forEach((b, i) => {
      const active = i === idx;
      b.classList.toggle('is-active', active);
      b.setAttribute('aria-selected', active ? 'true' : 'false');
    });
    updateThumb(idx);

    if (resetCamera) {
      studio.yaw = cfg.defaultYaw;
      studio.pitch = cfg.defaultPitch;
      studio.distScale = 1.0;
      targetDist = 1.0;
      velYaw = 0;
      velPitch = 0;
    }
    studio.render();
  }

  function tickInteractive(ts) {
    if (!lastTs) lastTs = ts;
    const dt = Math.min((ts - lastTs) / 1000, 0.05);
    lastTs = ts;

    let moving = false;
    if (!dragging) {
      if (Math.abs(velYaw) > 0.0005 || Math.abs(velPitch) > 0.0005) {
        studio.yaw += velYaw * dt;
        studio.pitch = clamp(studio.pitch + velPitch * dt, 0.14, 0.62);
        const damp = Math.exp(-dt * 5.2);
        velYaw *= damp;
        velPitch *= damp;
        moving = true;
      } else {
        velYaw = 0;
        velPitch = 0;
      }
    }

    if (Math.abs(studio.distScale - targetDist) > 0.001) {
      studio.distScale = lerp(studio.distScale, targetDist, Math.min(1, dt * 10));
      moving = true;
    }

    studio.render();

    if (moving || dragging) {
      rafId = requestAnimationFrame(tickInteractive);
    } else {
      rafId = null;
      lastTs = 0;
    }
  }

  function kickLoop() {
    if (IS_CAPTURE) return;
    if (!rafId) {
      lastTs = 0;
      rafId = requestAnimationFrame(tickInteractive);
    }
  }

  // Pointer drag orbit controls
  canvas.addEventListener('pointerdown', e => {
    if (IS_CAPTURE) return;
    dragging = true;
    lastX = e.clientX;
    lastY = e.clientY;
    velYaw = 0;
    velPitch = 0;
    canvas.classList.add('is-dragging');
    canvas.setPointerCapture(e.pointerId);
    kickLoop();
  });

  canvas.addEventListener('pointermove', e => {
    if (!dragging || IS_CAPTURE) return;
    const dx = e.clientX - lastX;
    const dy = e.clientY - lastY;
    lastX = e.clientX;
    lastY = e.clientY;

    const dYaw = -dx * 0.0072;
    const dPitch = dy * 0.0046;
    studio.yaw += dYaw;
    studio.pitch = clamp(studio.pitch + dPitch, 0.14, 0.62);
    velYaw = dYaw * 24;
    velPitch = dPitch * 18;
    studio.render();
  });

  function endDrag(e) {
    if (!dragging) return;
    dragging = false;
    canvas.classList.remove('is-dragging');
    try { canvas.releasePointerCapture(e.pointerId); } catch (_) {}
    kickLoop();
  }
  canvas.addEventListener('pointerup', endDrag);
  canvas.addEventListener('pointercancel', endDrag);

  // Subtle wheel zoom
  canvas.addEventListener('wheel', e => {
    if (IS_CAPTURE) return;
    e.preventDefault();
    targetDist = clamp(targetDist + e.deltaY * 0.0007, 0.78, 1.32);
    kickLoop();
  }, { passive: false });

  // Keyboard navigation
  document.addEventListener('keydown', e => {
    if (IS_CAPTURE || !studio) return;
    if (e.key === 'ArrowLeft') {
      velYaw = -2.2;
      kickLoop();
    } else if (e.key === 'ArrowRight') {
      velYaw = 2.2;
      kickLoop();
    } else if (e.key === '1') {
      setActiveModel(0, true);
    } else if (e.key === '2') {
      setActiveModel(1, true);
    }
  });

  tabBtns.forEach((btn, idx) => {
    btn.addEventListener('click', () => {
      if (IS_CAPTURE) return;
      setActiveModel(idx, true);
    });
  });

  // ---------------- Deterministic 60fps Showcase Choreography (12.0s) ----------------
  function getBtnCenter(idx) {
    const r = tabBtns[idx].getBoundingClientRect();
    return { x: r.left + r.width * 0.5, y: r.top + r.height * 0.5 };
  }

  window.seek = function seek(t) {
    if (!studio) return;
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });

    const W = window.innerWidth;
    const H = window.innerHeight;
    const b1 = getBtnCenter(1);

    // Phase 1 (0.00 .. 5.45): "Baldu Malam" full 360° interactive orbit drag
    // Phase 2 (5.45 .. 12.00): Switch to "Melodi" & full 360° interactive orbit drag
    let model = 0;
    let yaw = 0;
    let pitch = 0.31;
    let cx = W * 0.42;
    let cy = H * 0.56;
    let mode = 'hand';
    let alpha = 1.0;

    if (t < 5.45) {
      model = 0;
      const baseYaw = -0.44;
      const basePitch = 0.30;

      if (t < 0.45) {
        yaw = baseYaw;
        pitch = basePitch;
        cx = W * 0.39;
        cy = H * 0.57;
        mode = 'hand';
      } else if (t < 4.75) {
        const u = easeInOutSine((t - 0.45) / 4.30);
        // Full 360° orbit (+ tiny settle to straight hero front)
        yaw = baseYaw - u * (Math.PI * 2 - 0.44);
        pitch = basePitch + Math.sin(u * Math.PI * 2) * 0.065;
        // Hand drags smoothly horizontally across the sofa & circles softly
        cx = lerp(W * 0.39, W * 0.64, Math.sin(u * Math.PI) * 0.72 + u * 0.28);
        cy = H * 0.57 + Math.sin(u * Math.PI * 2) * 18;
        mode = 'grab';
      } else {
        // Release grab and glide pointer down to click "Melodi" button
        const u = easeInOutCubic((t - 4.75) / 0.70);
        yaw = 0.0;
        pitch = basePitch;
        cx = lerp(W * 0.46, b1.x, u);
        cy = lerp(H * 0.57, b1.y, u);
        mode = u > 0.35 ? 'pointer' : 'hand';
      }
    } else {
      model = 1;
      const baseYaw = 0.14;
      const basePitch = 0.28;

      if (t < 5.95) {
        // Cursor glides back up from "Melodi" tab to sofa
        const u = easeInOutCubic((t - 5.45) / 0.50);
        yaw = baseYaw;
        pitch = basePitch;
        cx = lerp(b1.x, W * 0.43, u);
        cy = lerp(b1.y, H * 0.56, u);
        mode = u < 0.3 ? 'pointer' : 'hand';
      } else if (t < 10.35) {
        const u = easeInOutSine((t - 5.95) / 4.40);
        // Full 360° orbit showcasing curved left chaise -> back -> right bolster -> hero front
        yaw = baseYaw - u * (Math.PI * 2 + 0.14);
        pitch = basePitch + Math.sin(u * Math.PI * 2) * 0.06;
        cx = lerp(W * 0.43, W * 0.66, Math.sin(u * Math.PI) * 0.68 + u * 0.32);
        cy = H * 0.56 + Math.sin(u * Math.PI * 2) * 16;
        mode = 'grab';
      } else {
        // Release & glide hand softly up-right out of the way (matching reference 00:10.000)
        const u = easeInOutCubic((t - 10.35) / 0.95);
        yaw = 0.0;
        pitch = basePitch;
        cx = lerp(W * 0.50, W * 0.80, u);
        cy = lerp(H * 0.56, H * 0.22, u);
        mode = 'hand';
        alpha = clamp(1.0 - (t - 10.9) / 0.5, 0, 1);
      }
    }

    if (activeIdx !== model) {
      setActiveModel(model, false);
    }
    studio.yaw = yaw;
    studio.pitch = pitch;
    studio.distScale = 1.0;
    studio.render();

    if (IS_CAPTURE && cursorEl) {
      cursorEl.dataset.mode = mode;
      cursorEl.style.opacity = alpha.toFixed(3);
      cursorEl.style.transform = `translate3d(${(cx - 12).toFixed(2)}px, ${(cy - 12).toFixed(2)}px, 0)`;
    }
  };

  async function init() {
    await document.fonts.ready;
    try {
      studio = await createPBRStudio(canvas);
      activeModels = PBR_SOFA_MODELS;
      window.SOFA_MODELS = PBR_SOFA_MODELS;
    } catch (err) {
      console.warn('PBR Three.js studio failed, falling back to procedural WebGL2:', err);
      studio = new window.SofaStudioGL(canvas);
      activeModels = window.SOFA_MODELS;
    }
    setActiveModel(0, true);

    window.addEventListener('resize', () => {
      studio.resize();
      updateThumb(activeIdx);
      studio.render();
    });

    window.__site23 = {
      setActiveModel,
      setOrbit(yaw, pitch) {
        studio.yaw = yaw;
        studio.pitch = pitch;
        studio.render();
      },
      getState() {
        return { activeIdx, yaw: studio.yaw, pitch: studio.pitch };
      }
    };

    if (IS_CAPTURE) {
      window.seek(0);
    }
  }

  window.ready = init();
})();
