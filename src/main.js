import './styles.css';
import { renderPortfolio, filterPillars, renderManuals } from './renderPortfolio.js';
import { initHeroScene } from './heroScene.js';

const FARMBOOK_LIVE_URL = 'https://aadupale-cpu.github.io/farmbook/';

(function init() {
  renderPortfolio();
  renderManuals('colab', 'manuals-grid', 'manuals-tabs');
  renderManuals('colab', 'drawer-list', 'drawer-tabs');

  const prefersReduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  let motionEnabled = !prefersReduced;

  const progressFill = document.getElementById('scroll-progress-fill');
  const motionToggle = document.getElementById('motion-toggle');
  const drawer = document.getElementById('manuals-drawer');
  const drawerClose = document.getElementById('manuals-drawer-close');
  const demoModal = document.getElementById('farmbook-demo-modal');
  const demoIframe = document.getElementById('farmbook-demo-iframe');
  const demoLoader = document.getElementById('farmbook-demo-loader');
  const demoClose = document.getElementById('farmbook-demo-close');
  let lastFocused = null;

  const getScrollProgress = () => {
    const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    return Math.min(1, Math.max(0, (window.scrollY || 0) / max));
  };

  const syncScrollUI = () => {
    const p = getScrollProgress();
    if (progressFill) progressFill.style.transform = `scaleX(${p.toFixed(4)})`;
    document.body.classList.toggle('descent-deep', p > 0.56);
  };

  window.addEventListener('scroll', syncScrollUI, { passive: true });
  syncScrollUI();

  if (motionToggle) {
    const syncBtn = () => {
      motionToggle.setAttribute('aria-pressed', String(motionEnabled));
      motionToggle.textContent = motionEnabled ? 'Motion: ON' : 'Motion: OFF';
    };
    syncBtn();
    motionToggle.addEventListener('click', () => {
      motionEnabled = !motionEnabled;
      syncBtn();
    });
  }

  initHeroScene({
    canvas: document.getElementById('m4n-hero-canvas'),
    stage: document.getElementById('hero-stage'),
    getScroll: getScrollProgress,
    isMotionEnabled: () => motionEnabled,
  });

  // Delegated clicks for filters, manual tabs, drawer, and FarmBook modal
  document.addEventListener('click', (e) => {
    const filterBtn = e.target.closest('.filter-pill[data-filter]');
    if (filterBtn) {
      filterPillars(filterBtn.dataset.filter);
      return;
    }

    const tabBtn = e.target.closest('[data-manual-tab]');
    if (tabBtn) {
      renderManuals(tabBtn.dataset.manualTab, tabBtn.dataset.targetGrid, tabBtn.dataset.targetTabs);
      return;
    }

    const openDrawerBtn = e.target.closest('[data-open-manuals]');
    if (openDrawerBtn && drawer) {
      lastFocused = document.activeElement;
      const tab = openDrawerBtn.dataset.openManuals === 'oracles' ? 'reports' : 'colab';
      renderManuals(tab, 'drawer-list', 'drawer-tabs');
      drawer.hidden = false;
      document.body.classList.add('modal-open');
      drawerClose?.focus();
      return;
    }

    const openDemoBtn = e.target.closest('[data-open-farmbook-demo]');
    if (openDemoBtn && demoModal && demoIframe) {
      lastFocused = document.activeElement;
      demoModal.hidden = false;
      document.body.classList.add('modal-open');
      if (demoIframe.getAttribute('src') !== FARMBOOK_LIVE_URL) {
        demoLoader?.classList.remove('hidden');
        demoIframe.setAttribute('src', FARMBOOK_LIVE_URL);
      }
      demoClose?.focus();
    }
  });

  const closeDrawer = () => {
    if (!drawer || drawer.hidden) return;
    drawer.hidden = true;
    document.body.classList.remove('modal-open');
    lastFocused?.focus?.();
  };

  const closeDemo = () => {
    if (!demoModal || demoModal.hidden) return;
    demoModal.hidden = true;
    document.body.classList.remove('modal-open');
    demoIframe?.setAttribute('src', 'about:blank');
    lastFocused?.focus?.();
  };

  drawerClose?.addEventListener('click', closeDrawer);
  drawer?.addEventListener('click', (e) => { if (e.target === drawer) closeDrawer(); });
  demoClose?.addEventListener('click', closeDemo);
  demoModal?.addEventListener('click', (e) => { if (e.target === demoModal) closeDemo(); });
  demoIframe?.addEventListener('load', () => {
    if (demoIframe.getAttribute('src') === FARMBOOK_LIVE_URL) demoLoader?.classList.add('hidden');
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      closeDrawer();
      closeDemo();
    }
  });
})();
