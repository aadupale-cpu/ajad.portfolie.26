import './styles.css';

const FARMBOOK_LIVE_URL = 'https://aadupale-cpu.github.io/farmbook/';

(function initPortfolio() {
  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

  const state = {
    motionEnabled: !prefersReduced,
    modalOpen: false,
    isMobile: window.innerWidth <= 960,
    isCoarsePointer: window.matchMedia('(pointer: coarse)').matches,
    targetY: window.scrollY || 0,
    smoothY: window.scrollY || 0,
    velocity: 0,
    maxScroll: 1,
    viewportH: window.innerHeight || 800,
    viewportW: window.innerWidth || 1200,
    marqueeOffset: 0,
    marqueeHalfWidth: 0,
    marqueeHovered: false,
    heroPointer: { targetX: 0, targetY: 0, currentX: 0, currentY: 0 },
    lastDisplayTilt: 0,
    cardMetrics: [],
    visualStages: [],
  };

  // DOM References
  const body = document.body;
  const toggleBtn = document.getElementById('motion-toggle');
  const toggleLabel = document.getElementById('motion-toggle-label');
  const progressFill = document.getElementById('scroll-progress-fill');
  const hudPct = document.getElementById('hud-pct');
  const hudMode = document.getElementById('hud-mode');
  const hudAngle = document.getElementById('hud-angle');
  const bgDotGrid = document.getElementById('bg-dot-grid');
  const geoShapes = Array.from(document.querySelectorAll('.geo-shape'));
  const heroStage = document.getElementById('hero-stage');
  const heroBox = document.getElementById('hero-box');
  const marqueeWrap = document.getElementById('marquee-wrap');
  const marqueeTrack = document.getElementById('marquee-track');
  const scrollCards = Array.from(document.querySelectorAll('.scroll-3d-card'));

  // FarmBook Live Demo Modal references
  const demoModalBackdrop = document.getElementById('farmbook-demo-modal');
  const demoIframe = document.getElementById('farmbook-demo-iframe');
  const demoLoader = document.getElementById('farmbook-demo-loader');
  const demoCloseBtn = document.getElementById('farmbook-demo-close');
  let lastFocusedEl = null;

  const clamp = (val, min, max) => Math.min(Math.max(val, min), max);
  const lerp = (a, b, t) => a + (b - a) * t;

  function getDocumentTop(el) {
    let top = 0;
    let node = el;
    while (node) {
      top += node.offsetTop || 0;
      node = node.offsetParent;
    }
    return top;
  }

  function recalcLayout() {
    try {
      state.viewportH = window.innerHeight || 800;
      state.viewportW = window.innerWidth || 1200;
      state.isMobile = state.viewportW <= 960;
      state.maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - state.viewportH
      );

      if (marqueeTrack) {
        state.marqueeHalfWidth = marqueeTrack.scrollWidth / 2 || 1200;
      }

      state.cardMetrics = scrollCards.map((card) => {
        const stage = card.parentElement || card;
        const isHidden = stage.classList.contains('hidden');
        const top = isHidden ? 0 : getDocumentTop(stage);
        const height = isHidden ? 0 : stage.offsetHeight;
        const baseShadow = parseFloat(card.dataset.shadow || '7');
        const side = card.dataset.side || 'center';
        const infoInner = card.querySelector('.entry-info-inner');
        const visualEl = card.querySelector('.entry-visual');
        return { card, stage, isHidden, top, height, baseShadow, side, infoInner, visualEl };
      });
    } catch (err) {
      console.error('Layout recalculation error:', err);
    }
  }

  function initDiagramStages() {
    const visuals = Array.from(document.querySelectorAll('.entry-visual'));
    state.visualStages = visuals.map((visual) => {
      const stage = visual.querySelector('.entry-visual-stage');
      const plane = visual.querySelector('.diagram-plane');
      const item = {
        visual,
        stage,
        plane,
        targetRx: 0,
        targetRy: 0,
        currRx: 0,
        currRy: 0,
        scrollOffsetY: 0,
        hovering: false,
      };

      visual.addEventListener('pointermove', (e) => {
        if (!state.motionEnabled || state.modalOpen || state.isMobile || state.isCoarsePointer) return;
        const rect = visual.getBoundingClientRect();
        const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
        item.hovering = true;
        item.targetRy = clamp(nx * 6.0, -6.0, 6.0);
        item.targetRx = clamp(-ny * 5.0, -5.0, 5.0);
      });

      visual.addEventListener('pointerleave', () => {
        item.hovering = false;
        item.targetRx = 0;
        item.targetRy = 0;
      });

      return item;
    });
  }

  function initHeroPointer() {
    if (!heroStage) return;
    heroStage.addEventListener('pointermove', (e) => {
      if (!state.motionEnabled || state.modalOpen || state.isMobile || state.isCoarsePointer) return;
      const rect = heroStage.getBoundingClientRect();
      const nx = ((e.clientX - rect.left) / rect.width) * 2 - 1;
      const ny = ((e.clientY - rect.top) / rect.height) * 2 - 1;
      state.heroPointer.targetY = clamp(nx * 4.0, -4.0, 4.0);
      state.heroPointer.targetX = clamp(-ny * 3.6, -3.6, 3.6);
    });

    heroStage.addEventListener('pointerleave', () => {
      state.heroPointer.targetX = 0;
      state.heroPointer.targetY = 0;
    });
  }

  function initMarqueeHover() {
    if (!marqueeWrap) return;
    marqueeWrap.addEventListener('mouseenter', () => { state.marqueeHovered = true; });
    marqueeWrap.addEventListener('mouseleave', () => { state.marqueeHovered = false; });
  }

  function resetAll3DStyles() {
    if (bgDotGrid) bgDotGrid.style.transform = '';
    geoShapes.forEach((s) => { s.style.transform = ''; });
    if (heroBox) {
      heroBox.style.transform = '';
      heroBox.style.boxShadow = '';
    }
    if (marqueeWrap) marqueeWrap.style.transform = '';
    if (marqueeTrack) marqueeTrack.style.transform = '';

    state.cardMetrics.forEach((m) => {
      m.card.style.transform = '';
      m.card.style.boxShadow = '';
      if (m.infoInner) m.infoInner.style.transform = '';
    });

    state.visualStages.forEach((v) => {
      if (v.stage) v.stage.style.transform = '';
      if (v.plane) v.plane.style.filter = '';
    });
  }

  function applyMotionState() {
    body.classList.toggle('motion-off', !state.motionEnabled);
    if (toggleBtn && toggleLabel) {
      toggleBtn.classList.toggle('is-on', state.motionEnabled);
      toggleBtn.setAttribute('aria-pressed', String(state.motionEnabled));
      toggleLabel.textContent = state.motionEnabled ? '3D: ON' : '3D: OFF';
    }
    if (hudMode) {
      hudMode.textContent = state.motionEnabled ? '2.5D' : 'FLAT';
    }
    if (!state.motionEnabled) {
      resetAll3DStyles();
      if (hudAngle) hudAngle.textContent = '0.0°';
    } else {
      recalcLayout();
    }
  }

  if (toggleBtn) {
    toggleBtn.addEventListener('click', () => {
      state.motionEnabled = !state.motionEnabled;
      applyMotionState();
    });
  }

  // ==================== FARMBOOK DEMO MODAL CONTROLLER ====================
  function openFarmbookDemo() {
    if (!demoModalBackdrop || !demoIframe) return;
    lastFocusedEl = document.activeElement;
    state.modalOpen = true;
    body.classList.add('modal-open');
    demoModalBackdrop.hidden = false;

    if (demoLoader) demoLoader.classList.remove('hidden');
    if (demoIframe.getAttribute('src') !== FARMBOOK_LIVE_URL) {
      demoIframe.setAttribute('src', FARMBOOK_LIVE_URL);
    } else if (demoLoader) {
      demoLoader.classList.add('hidden');
    }

    if (demoCloseBtn) demoCloseBtn.focus();
  }

  function closeFarmbookDemo() {
    if (!demoModalBackdrop || !demoIframe) return;
    state.modalOpen = false;
    body.classList.remove('modal-open');
    demoModalBackdrop.hidden = true;
    // Unload iframe so FarmBook's Canvas loop & Web Audio pause completely
    demoIframe.setAttribute('src', 'about:blank');
    if (demoLoader) demoLoader.classList.remove('hidden');
    if (lastFocusedEl && typeof lastFocusedEl.focus === 'function') {
      lastFocusedEl.focus();
    }
  }

  if (demoIframe && demoLoader) {
    demoIframe.addEventListener('load', () => {
      if (demoIframe.getAttribute('src') === FARMBOOK_LIVE_URL) {
        demoLoader.classList.add('hidden');
      }
    });
  }

  if (demoCloseBtn) {
    demoCloseBtn.addEventListener('click', closeFarmbookDemo);
  }

  if (demoModalBackdrop) {
    demoModalBackdrop.addEventListener('click', (e) => {
      if (e.target === demoModalBackdrop) {
        closeFarmbookDemo();
      }
    });
  }

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape' && state.modalOpen) {
      closeFarmbookDemo();
    }
  });

  document.querySelectorAll('[data-open-farmbook-demo]').forEach((el) => {
    el.addEventListener('click', (e) => {
      e.preventDefault();
      openFarmbookDemo();
    });
  });

  // ==================== MAIN ANIMATION LOOP ====================
  let prevTime = performance.now();

  function tick(now) {
    const dt = Math.min((now - prevTime) / 16.6667, 2.5);
    prevTime = now;

    // Pause background 3D loop while FarmBook interactive modal is active
    if (state.modalOpen) {
      requestAnimationFrame(tick);
      return;
    }

    state.targetY = window.scrollY || window.pageYOffset || 0;
    const prevSmoothY = state.smoothY;
    const lerpFactor = state.motionEnabled ? 1 - Math.pow(1 - 0.13, dt) : 1;
    state.smoothY = lerp(state.smoothY, state.targetY, lerpFactor);

    if (Math.abs(state.targetY - state.smoothY) < 0.05) {
      state.smoothY = state.targetY;
    }

    const rawVel = (state.smoothY - prevSmoothY) / Math.max(dt, 0.25);
    state.velocity = lerp(state.velocity, rawVel, 0.18);

    const progress = clamp(state.smoothY / state.maxScroll, 0, 1);
    if (progressFill) {
      progressFill.style.transform = `scaleX(${progress.toFixed(4)})`;
    }
    if (hudPct) {
      const pctStr = String(Math.round(progress * 100)).padStart(2, '0');
      hudPct.textContent = `SCROLL ${pctStr}%`;
    }

    if (state.motionEnabled) {
      const amp = state.isMobile ? 0.52 : 1.0;

      if (bgDotGrid) {
        const dotShift = -((state.smoothY * 0.25) % 22);
        bgDotGrid.style.transform = `translate3d(0, ${dotShift.toFixed(2)}px, 0)`;
      }

      const wrapRange = state.viewportH + 260;
      for (let i = 0; i < geoShapes.length; i++) {
        const el = geoShapes[i];
        const depth = parseFloat(el.dataset.depth || '0.25');
        const rotFactor = parseFloat(el.dataset.rot || '0');
        const shift = -((state.smoothY * depth) % wrapRange);
        const rot = (state.smoothY * rotFactor) % 360;
        el.style.transform = `translate3d(0, ${shift.toFixed(1)}px, 0) rotate(${rot.toFixed(2)}deg)`;
      }

      if (heroBox) {
        state.heroPointer.currentX = lerp(state.heroPointer.currentX, state.heroPointer.targetX, 0.1 * dt);
        state.heroPointer.currentY = lerp(state.heroPointer.currentY, state.heroPointer.targetY, 0.1 * dt);

        const heroScrollRatio = clamp(state.smoothY / Math.max(state.viewportH * 0.85, 420), 0, 1);
        const scrollPitchX = heroScrollRatio * -9.5 * amp;
        const scrollLiftY = heroScrollRatio * 26 * amp;
        const scrollScale = 1 - heroScrollRatio * 0.04 * amp;

        const finalRx = state.heroPointer.currentX + scrollPitchX;
        const finalRy = state.heroPointer.currentY;

        heroBox.style.transform = `translate3d(0, ${scrollLiftY.toFixed(2)}px, 0) rotateX(${finalRx.toFixed(2)}deg) rotateY(${finalRy.toFixed(2)}deg) scale(${scrollScale.toFixed(4)})`;

        const sx = clamp(10 - finalRy * 1.15, 4, 16);
        const sy = clamp(10 + finalRx * 0.85, 4, 16);
        heroBox.style.boxShadow = `${sx.toFixed(1)}px ${sy.toFixed(1)}px 0px #111111`;
      }

      if (marqueeWrap && marqueeTrack && state.marqueeHalfWidth > 0) {
        const velClamped = clamp(state.velocity, -48, 48);
        const skewDeg = clamp(-velClamped * 0.18 * amp, -7, 7);
        const tiltX = clamp(velClamped * 0.22 * amp, -8, 8);
        marqueeWrap.style.transform = `rotateX(${tiltX.toFixed(2)}deg) skewX(${skewDeg.toFixed(2)}deg)`;

        if (!state.marqueeHovered) {
          const baseSpeed = 0.85;
          const velBoost = Math.abs(velClamped) * 0.22;
          state.marqueeOffset = (state.marqueeOffset + (baseSpeed + velBoost) * dt) % state.marqueeHalfWidth;
        }
        marqueeTrack.style.transform = `translate3d(${-state.marqueeOffset.toFixed(2)}px, 0, 0)`;
      }

      const vpCenter = state.viewportH * 0.5;
      let dominantTilt = 0;
      let minCenterDist = Infinity;

      for (let i = 0; i < state.cardMetrics.length; i++) {
        const m = state.cardMetrics[i];
        if (m.isHidden) continue;

        const cardTopInVp = m.top - state.smoothY;
        const cardCenterInVp = cardTopInVp + m.height * 0.5;
        const norm = clamp((cardCenterInVp - vpCenter) / (state.viewportH * 0.72), -1.35, 1.35);

        let rx = 0;
        let ry = 0;
        let ty = 0;
        let sc = 1;

        if (norm > 0.22) {
          const t = clamp((norm - 0.22) / 0.88, 0, 1);
          const ease = t * t * (3 - 2 * t);
          rx = ease * 11.0 * amp;
          ty = ease * 44.0 * amp;
          sc = 1 - ease * 0.035 * amp;

          if (!state.isMobile) {
            if (m.side === 'left') ry = ease * 5.5;
            else if (m.side === 'right') ry = ease * -5.5;
          }
        } else if (norm < -0.35) {
          const t = clamp((-norm - 0.35) / 0.85, 0, 1);
          const ease = t * t * (3 - 2 * t);
          rx = -ease * 4.5 * amp;
          ty = -ease * 10.0 * amp;
          sc = 1 - ease * 0.016 * amp;
        }

        m.card.style.transform = `translate3d(0, ${ty.toFixed(2)}px, 0) rotateX(${rx.toFixed(2)}deg) rotateY(${ry.toFixed(2)}deg) scale(${sc.toFixed(4)})`;

        const sx = clamp(m.baseShadow - ry * 0.85, 3, m.baseShadow + 6);
        const sy = clamp(m.baseShadow + rx * 0.72, 3, m.baseShadow + 8);
        m.card.style.boxShadow = `${sx.toFixed(1)}px ${sy.toFixed(1)}px 0px #111111`;

        const absDist = Math.abs(norm);
        if (absDist < minCenterDist) {
          minCenterDist = absDist;
          dominantTilt = rx;
        }

        if (m.infoInner) {
          const infoShift = state.isMobile ? 0 : clamp(norm * -9, -11, 11);
          m.infoInner.style.transform = `translate3d(0, ${infoShift.toFixed(2)}px, 0)`;
        }
        if (m.visualEl) {
          const vObj = state.visualStages.find((v) => v.visual === m.visualEl);
          if (vObj) {
            vObj.scrollOffsetY = state.isMobile ? 0 : clamp(norm * 10, -12, 12);
          }
        }
      }

      for (let i = 0; i < state.visualStages.length; i++) {
        const v = state.visualStages[i];
        v.currRx = lerp(v.currRx, v.targetRx, 0.14 * dt);
        v.currRy = lerp(v.currRy, v.targetRy, 0.14 * dt);

        if (v.stage) {
          v.stage.style.transform = `translate3d(0, ${v.scrollOffsetY.toFixed(2)}px, 0) rotateX(${v.currRx.toFixed(2)}deg) rotateY(${v.currRy.toFixed(2)}deg)`;
        }
        if (v.plane) {
          const dx = clamp(3 - v.currRy * 1.15, -6, 12);
          const dy = clamp(4 + v.currRx * 1.15, -4, 12);
          v.plane.style.filter = `drop-shadow(${dx.toFixed(1)}px ${dy.toFixed(1)}px 0px rgba(17, 17, 17, 0.22))`;
        }
      }

      state.lastDisplayTilt = lerp(state.lastDisplayTilt, dominantTilt, 0.2);
      if (hudAngle) {
        const sign = state.lastDisplayTilt > 0.05 ? '+' : '';
        hudAngle.textContent = `${sign}${state.lastDisplayTilt.toFixed(1)}°`;
      }
    }

    requestAnimationFrame(tick);
  }

  // ==================== FILTERING & HASH ROUTING ====================
  function filterEntries(category) {
    const buttons = document.querySelectorAll('.filter-btn');
    const stages = document.querySelectorAll('.entry-stage');

    buttons.forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.filter === category);
    });

    stages.forEach((stage) => {
      const cats = (stage.dataset.category || '').split(' ');
      if (category === 'all' || cats.includes(category)) {
        stage.classList.remove('hidden');
      } else {
        stage.classList.add('hidden');
      }
    });

    recalcLayout();
    requestAnimationFrame(recalcLayout);
  }

  window.filterEntries = filterEntries;
  window.openFarmbookDemo = openFarmbookDemo;
  window.closeFarmbookDemo = closeFarmbookDemo;

  document.querySelectorAll('[data-filter-trigger]').forEach((el) => {
    el.addEventListener('click', () => {
      filterEntries(el.dataset.filterTrigger);
    });
  });

  function applyHashRoute() {
    const hash = window.location.hash.replace('#', '');
    if (hash === 'ai' || hash === 'teaching') {
      filterEntries(hash);
      const workSec = document.getElementById('work');
      if (workSec) workSec.scrollIntoView({ behavior: 'smooth' });
    } else if (hash === 'farmbook') {
      filterEntries('all');
    } else if (hash === 'farmbook-demo') {
      filterEntries('all');
      openFarmbookDemo();
    }
  }

  function start() {
    initDiagramStages();
    initHeroPointer();
    initMarqueeHover();
    applyHashRoute();
    applyMotionState();
    recalcLayout();
    requestAnimationFrame(tick);
  }

  if (document.readyState === 'loading') {
    window.addEventListener('DOMContentLoaded', start);
  } else {
    start();
  }

  window.addEventListener('load', recalcLayout);
  window.addEventListener('hashchange', applyHashRoute);

  let resizeTimer;
  window.addEventListener('resize', () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(recalcLayout, 80);
  });

  if (document.fonts && document.fonts.ready) {
    document.fonts.ready.then(recalcLayout);
  }
})();
