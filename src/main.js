import './styles.css';
import { refreshIcons } from './ui/icons.js';
import { createPortfolioUI } from './ui/portfolioUI.js';
import { createCosmosController } from './cosmos/bakunawaCosmos.js';
import { SoundEngine } from './audio/soundEngine.js';
import { applyLangToDocument, getLang } from './i18n/baybayin.js';

function boot() {
  document.documentElement.style.setProperty('--logo', `url("${import.meta.env.BASE_URL}brand/m4n-mark.png")`);
  applyLangToDocument(getLang());
  const ui = createPortfolioUI();
  const cosmos = createCosmosController({
    PROJECTS: ui.manifest.projects,
    openProjectModal: ui.openProjectModal,
    openInfoModal: ui.openInfoModal,
  });

  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    cosmos.set2DMode(true);
  }

  document.getElementById('open-info-pill')?.addEventListener('click', ui.openInfoModal);
  document.getElementById('fast-connect-btn')?.addEventListener('click', ui.openInfoModal);
  document.getElementById('view2d-connect-btn')?.addEventListener('click', ui.openInfoModal);
  document.getElementById('fast-projects-btn')?.addEventListener('click', () => ui.openDrawer('projects'));
  document.getElementById('fast-manuals-btn')?.addEventListener('click', () => ui.openDrawer('manuals'));
  document.getElementById('close-drawer-btn')?.addEventListener('click', ui.closeDrawer);
  document.getElementById('projects-drawer')?.addEventListener('click', (e) => {
    if (e.target.id === 'projects-drawer') ui.closeDrawer();
  });

  document.getElementById('toggle-2d-btn')?.addEventListener('click', () => cosmos.set2DMode(true));
  document.getElementById('return-3d-btn')?.addEventListener('click', () => {
    try { window.scrollTo(0, 0); } catch {}
    const sl = document.getElementById('depth-slider');
    if (sl) sl.value = '0';
    cosmos.set2DMode(false);
  });

  const audioBtn = document.getElementById('toggle-audio-btn');
  const audioLabel = document.getElementById('audio-btn-label');
  audioBtn?.addEventListener('click', () => {
    const on = SoundEngine.toggle();
    audioBtn.setAttribute('aria-pressed', String(on));
    if (audioLabel) audioLabel.textContent = ui.t(on ? 'soundOn' : 'soundOff');
    const iconEl = audioBtn.querySelector('i, svg');
    if (iconEl) {
      iconEl.outerHTML = `<i data-lucide="${on ? 'volume-2' : 'volume-x'}" class="h-3.5 w-3.5 text-irisdeep"></i>`;
    }
    refreshIcons();
  });

  document.getElementById('close-info-btn')?.addEventListener('click', ui.closeInfoModal);
  document.getElementById('info-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'info-modal') ui.closeInfoModal();
  });

  document.getElementById('copy-email-btn')?.addEventListener('click', () => {
    const email = 'aclizt09@gmail.com';
    if (navigator.clipboard?.writeText) {
      navigator.clipboard.writeText(email).then(
        () => ui.showToast(ui.t('copiedEmail')),
        () => ui.showToast(email)
      );
    } else {
      ui.showToast(email);
    }
  });

  document.getElementById('connect-form')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const name = document.getElementById('connect-name').value.trim();
    const email = document.getElementById('connect-email').value.trim();
    const msg = document.getElementById('connect-msg').value.trim();
    if (!name || !email || !msg) {
      ui.showToast(ui.t('fillForm'));
      return;
    }
    const subject = encodeURIComponent(`Portfolio Note from ${name}`);
    const body = encodeURIComponent(`${msg}\n\nReply to: ${name} (${email})`);
    ui.showToast(ui.t('openingMail'));
    window.open(`mailto:aclizt09@gmail.com?subject=${subject}&body=${body}`, '_blank', 'noopener');
  });

  document.getElementById('close-modal-btn')?.addEventListener('click', ui.closeProjectModal);
  document.getElementById('project-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'project-modal') ui.closeProjectModal();
  });

  document.getElementById('farmbook-demo-close')?.addEventListener('click', ui.closeFarmbookDemo);
  document.getElementById('farmbook-demo-modal')?.addEventListener('click', (e) => {
    if (e.target.id === 'farmbook-demo-modal') ui.closeFarmbookDemo();
  });
  document.getElementById('farmbook-demo-iframe')?.addEventListener('load', () => {
    const iframe = document.getElementById('farmbook-demo-iframe');
    if (iframe?.getAttribute('src') === 'https://aadupale-cpu.github.io/farmbook/') {
      document.getElementById('farmbook-demo-loader')?.classList.add('hidden');
    }
  });

  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      ui.closeInfoModal();
      ui.closeDrawer();
      ui.closeProjectModal();
      ui.closeFarmbookDemo();
    }
  });

  refreshIcons();
  cosmos.initBakunawaCosmos();
}

if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', boot);
} else {
  boot();
}
