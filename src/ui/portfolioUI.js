import manifest from '../data/projects.json';
import { renderDiagram } from '../diagrams.js';
import { refreshIcons } from './icons.js';
import { formatText, getLang, setLang, onLangChange } from '../i18n/baybayin.js';
import { UI_COPY, PILLAR_LABELS } from '../i18n/translations.js';

const BASE = import.meta.env.BASE_URL || './';
const assetUrl = (p) => `${BASE}${String(p).replace(/^\.?\//, '')}`;

export function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

const t = (key) => formatText(UI_COPY[key]?.en || key, UI_COPY[key]?.fil || key, getLang());
const pTitle = (p) => formatText(p.title, p.fil?.title || p.title, getLang());
const pSub = (p) => formatText(p.subtitle, p.fil?.subtitle || p.subtitle, getLang());
const pSum = (p) => formatText(p.summary, p.fil?.summary || p.summary, getLang());
const pillarLabel = (id) => formatText(PILLAR_LABELS[id]?.en || id, PILLAR_LABELS[id]?.fil || id, getLang());

function gemClass(pillar) {
  if (pillar === 'spatial') return 'gem-iris';
  if (pillar === 'agent-os') return 'gem-sand';
  return '';
}

const FIELD_PHOTOS = [
  { src: 'photos/01-seed-germination-trial.jpg', title: '14-Lot Seed Germination Trials', fil: 'Mga Pagsubok sa Pagtubo ng Binhi (14 Lote)' },
  { src: 'photos/02-echo-asia-chiang-mai-greenhouse.jpg', title: 'ECHO Asia Protected Seed Beds', fil: 'Mga Kama ng Binhi sa ECHO Asia Chiang Mai' },
  { src: 'photos/05-farmbook-bilingual-field-tablet.jpg', title: 'Bilingual FarmBook Field Tablet', fil: 'Bilingguwal na FarmBook Tablet sa Bukid' },
  { src: 'photos/07-ben-tre-sow-and-piglets-sunlight.jpg', title: 'Deep-Bedding Piggery (84 Pigs)', fil: 'Babuyan sa Bến Tre (84 Baboy)' },
  { src: 'photos/08-ben-tre-heirloom-melon-crop.jpg', title: '445+ Varieties Field Tracking', fil: 'Pagsubaybay sa 445+ Barayti ng Pananim' },
  { src: 'photos/12-mokusaku-wood-vinegar-facility.jpg', title: 'Mokusaku Wood Vinegar Facility', fil: 'Pasilidad ng Suka ng Kahoy (UPLB)' },
];

export function createPortfolioUI() {
  let active2DCategory = 'all';
  let activeDrawerTab = 'projects';
  let activeManualCat = 'colab';
  let activeProjectId = null;
  let toastTimer = null;

  function showToast(message) {
    const toast = document.getElementById('toast');
    const txt = document.getElementById('toast-text');
    if (!toast || !txt) return;
    txt.textContent = message;
    toast.classList.remove('hidden');
    toast.classList.add('flex');
    if (toastTimer) clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      toast.classList.add('hidden');
      toast.classList.remove('flex');
    }, 3200);
  }

  function applyStaticI18n() {
    const lang = getLang();
    document.querySelectorAll('[data-i18n]').forEach((el) => {
      const key = el.dataset.i18n;
      if (UI_COPY[key]) el.textContent = t(key);
    });
    document.querySelectorAll('[data-set-lang]').forEach((btn) => {
      const active = btn.dataset.setLang === lang;
      btn.classList.toggle('bg-leaf', active);
      btn.classList.toggle('text-ink', active);
      btn.setAttribute('aria-pressed', String(active));
    });
  }

  function renderManualCards(cat, gridId, tabsId) {
    const tabsEl = document.getElementById(tabsId);
    const gridEl = document.getElementById(gridId);
    const cats = [
      { id: 'colab', label: t('manualColab') },
      { id: 'reports', label: t('manualReports') },
      { id: 'guides', label: t('manualGuides') },
    ];
    if (tabsEl) {
      tabsEl.innerHTML = cats
        .map((c) => {
          const active = c.id === cat;
          const cls = active ? 'bg-leaf text-ink border-ink' : 'bg-paper2 text-ink border-sand hover:border-ink';
          return `<button type="button" role="tab" aria-selected="${active}" data-manual-cat="${c.id}" class="rounded-lg border px-3 py-1 text-xs font-semibold transition ${cls}">${escapeHtml(c.label)}</button>`;
        })
        .join('');
    }
    if (gridEl) {
      const items = manifest.manuals[cat] || manifest.manuals.colab;
      gridEl.innerHTML = items
        .map((m) => {
          const href = m.localPath ? assetUrl(m.localPath) : m.url;
          return `
            <a href="${escapeHtml(href)}" target="_blank" rel="noopener noreferrer" class="flex flex-col justify-between rounded-xl border border-ink/20 bg-paper2/95 p-4 transition hover:border-ink">
              <div>
                <span class="text-[11px] font-semibold text-kintsugiink">${escapeHtml(m.tag)}</span>
                <h3 class="mt-1 text-sm font-bold text-ink">${escapeHtml(m.title)}</h3>
                <p class="mt-1 text-xs text-inkmuted">${escapeHtml(m.desc)}</p>
              </div>
              <span class="mt-3 inline-flex items-center gap-1 text-[11px] font-semibold text-irisdeep">Open ↗</span>
            </a>
          `;
        })
        .join('');
    }
  }

  function renderDrawer() {
    const titleEl = document.getElementById('drawer-title');
    const subtabsEl = document.getElementById('drawer-manual-subtabs');
    const listEl = document.getElementById('drawer-list');
    const tabProj = document.getElementById('drawer-tab-projects');
    const tabMan = document.getElementById('drawer-tab-manuals');

    tabProj?.classList.toggle('bg-leaf', activeDrawerTab === 'projects');
    tabProj?.classList.toggle('bg-paper2', activeDrawerTab !== 'projects');
    tabMan?.classList.toggle('bg-leaf', activeDrawerTab === 'manuals');
    tabMan?.classList.toggle('bg-paper2', activeDrawerTab !== 'manuals');

    if (activeDrawerTab === 'projects') {
      if (titleEl) titleEl.textContent = t('tabProjects');
      subtabsEl?.classList.add('hidden');
      subtabsEl?.classList.remove('flex');
      if (listEl) {
        listEl.innerHTML = manifest.projects
          .map(
            (p) => `
            <button type="button" data-proj="${escapeHtml(p.id)}" class="drawer-item rounded-xl border border-ink/20 bg-paper2/95 p-3.5 text-left transition hover:border-ink">
              <span class="text-[11px] font-semibold text-leafdeep">${escapeHtml(pillarLabel(p.pillar))}</span>
              <h3 class="mt-1 text-sm font-bold text-ink">${escapeHtml(pTitle(p))}</h3>
              <p class="mt-1 text-xs text-inkmuted line-clamp-2">${escapeHtml(pSum(p))}</p>
            </button>
          `
          )
          .join('');
      }
    } else {
      if (titleEl) titleEl.textContent = t('manualsHeading');
      subtabsEl?.classList.remove('hidden');
      subtabsEl?.classList.add('flex');
      renderManualCards(activeManualCat, 'drawer-list', 'drawer-manual-subtabs');
    }
  }

  function render2D() {
    const fWrap = document.getElementById('view2d-filters');
    const cats = ['all', 'oracles', 'agent-os', 'agritech', 'spatial'];
    if (fWrap) {
      fWrap.innerHTML = cats
        .map((c) => {
          const active = c === active2DCategory;
          const cls = active ? 'bg-leaf text-ink border-ink' : 'bg-paper2 text-ink border-sand hover:border-ink';
          return `<button type="button" role="tab" aria-selected="${active}" data-cat="${c}" class="v2d-filter rounded-lg border px-3 py-1.5 text-xs font-semibold transition ${cls}">${escapeHtml(pillarLabel(c))}</button>`;
        })
        .join('');
    }

    const grid = document.getElementById('view2d-grid');
    if (grid) {
      const items = active2DCategory === 'all' ? manifest.projects : manifest.projects.filter((p) => p.pillar === active2DCategory);
      grid.innerHTML = items
        .map(
          (p) => `
          <article class="flex flex-col justify-between rounded-2xl border border-ink/20 bg-paper2/95 p-5 transition hover:border-ink">
            <div>
              <span class="flex items-center gap-2 text-[11px] font-semibold text-inkmuted">
                <span class="gem gem-sm ${gemClass(p.pillar)}"><i data-lucide="${escapeHtml(p.icon || 'sparkles')}" class="h-3.5 w-3.5"></i></span>
                ${escapeHtml(pillarLabel(p.pillar))}
              </span>
              <h3 class="mt-2 text-base font-bold text-ink">${escapeHtml(pTitle(p))}</h3>
              <p class="mt-0.5 text-xs font-medium text-irisdeep">${escapeHtml(pSub(p))}</p>
              <p class="mt-2 text-xs leading-relaxed text-inkmuted">${escapeHtml(pSum(p))}</p>
            </div>
            <div class="mt-4 flex items-center justify-between border-t border-sand pt-3">
              <div class="flex flex-wrap gap-1">${(p.metrics || []).slice(0, 2).map((m) => `<span class="rounded bg-paper px-2 py-0.5 text-[10px] text-ink">${escapeHtml(m)}</span>`).join('')}</div>
              <button type="button" data-proj="${escapeHtml(p.id)}" class="v2d-open text-xs font-semibold text-leafdeep hover:text-ink">${escapeHtml(t('openCaseStudy'))}</button>
            </div>
          </article>
        `
        )
        .join('');
    }

    renderManualCards(activeManualCat, 'view2d-manuals-grid', 'view2d-manual-tabs');

    const photosGrid = document.getElementById('view2d-photos-grid');
    if (photosGrid) {
      photosGrid.innerHTML = FIELD_PHOTOS.map(
        (ph) => `
        <figure class="overflow-hidden rounded-2xl border border-sand bg-paper2">
          <img src="${escapeHtml(assetUrl(ph.src))}" alt="${escapeHtml(ph.title)}" loading="lazy" class="aspect-[4/3] w-full object-cover" />
          <figcaption class="p-3 text-xs font-semibold text-ink">${escapeHtml(formatText(ph.title, ph.fil, getLang()))}</figcaption>
        </figure>
      `
      ).join('');
    }
    refreshIcons();
  }

  function openProjectModal(id) {
    const p = manifest.projects.find((x) => x.id === id);
    if (!p) return;
    activeProjectId = id;
    document.getElementById('modal-category').textContent = pillarLabel(p.pillar);
    document.getElementById('modal-title').textContent = pTitle(p);
    document.getElementById('modal-role').textContent = pSub(p);
    document.getElementById('modal-desc').textContent = pSum(p);

    const visualEl = document.getElementById('modal-visual');
    if (visualEl) {
      if (p.photo) {
        visualEl.innerHTML = `<img src="${escapeHtml(assetUrl(p.photo))}" alt="${escapeHtml(p.photoAlt || p.title)}" class="max-h-56 w-full object-cover" />`;
      } else if (p.diagram) {
        visualEl.innerHTML = renderDiagram(p.diagram);
      } else {
        visualEl.innerHTML = '';
      }
    }

    const tagsEl = document.getElementById('modal-tags');
    if (tagsEl) {
      tagsEl.innerHTML = [...(p.metrics || []), ...(p.stack || [])]
        .map((tag) => `<span class="rounded-md border border-sand bg-paper px-2.5 py-1 text-xs text-ink">${escapeHtml(tag)}</span>`)
        .join('');
    }

    const linksEl = document.getElementById('modal-links');
    if (linksEl) {
      const btns = (p.links || []).map((l) => {
        if (l.action === 'open-farmbook-demo') {
          return `<button type="button" data-open-farmbook-demo class="rounded-lg bg-leaf px-3.5 py-2 text-xs font-semibold text-ink hover:bg-leafhi">${escapeHtml(l.label)}</button>`;
        }
        if (l.action === 'open-manuals') {
          return `<button type="button" data-open-manuals="manuals" class="rounded-lg bg-iris px-3.5 py-2 text-xs font-semibold text-ink hover:bg-irishi">${escapeHtml(l.label)}</button>`;
        }
        const cls = l.kind === 'live' ? 'bg-leaf text-ink hover:bg-leafhi' : 'border border-sand bg-paper text-ink hover:border-ink';
        return `<a href="${escapeHtml(l.url)}" target="_blank" rel="noopener noreferrer" class="rounded-lg px-3.5 py-2 text-xs font-semibold ${cls}">${escapeHtml(l.label)} ↗</a>`;
      });
      btns.unshift(`<button type="button" id="modal-close-secondary" class="rounded-lg border border-sand px-3.5 py-2 text-xs font-medium text-ink hover:bg-sand/40">${escapeHtml(t('close'))}</button>`);
      linksEl.innerHTML = btns.join('');
    }

    const modal = document.getElementById('project-modal');
    modal.classList.remove('hidden');
    modal.classList.add('flex');
  }

  function closeProjectModal() {
    activeProjectId = null;
    const modal = document.getElementById('project-modal');
    modal.classList.add('hidden');
    modal.classList.remove('flex');
  }

  function openInfoModal() {
    const m = document.getElementById('info-modal');
    m.classList.remove('hidden');
    m.classList.add('flex');
  }

  function closeInfoModal() {
    const m = document.getElementById('info-modal');
    m.classList.add('hidden');
    m.classList.remove('flex');
  }

  function openDrawer(tab = 'projects') {
    activeDrawerTab = tab;
    renderDrawer();
    const d = document.getElementById('projects-drawer');
    d.classList.remove('hidden');
    d.classList.add('flex');
  }

  function closeDrawer() {
    const d = document.getElementById('projects-drawer');
    d.classList.add('hidden');
    d.classList.remove('flex');
  }

  function openFarmbookDemo() {
    const modal = document.getElementById('farmbook-demo-modal');
    const iframe = document.getElementById('farmbook-demo-iframe');
    const loader = document.getElementById('farmbook-demo-loader');
    const url = 'https://aadupale-cpu.github.io/farmbook/';
    if (iframe && iframe.getAttribute('src') !== url) {
      loader?.classList.remove('hidden');
      iframe.setAttribute('src', url);
    }
    modal?.classList.remove('hidden');
    modal?.classList.add('flex');
  }

  function closeFarmbookDemo() {
    const modal = document.getElementById('farmbook-demo-modal');
    const iframe = document.getElementById('farmbook-demo-iframe');
    modal?.classList.add('hidden');
    modal?.classList.remove('flex');
    iframe?.setAttribute('src', 'about:blank');
  }

  document.addEventListener('click', (e) => {
    const langBtn = e.target.closest('[data-set-lang]');
    if (langBtn) {
      setLang(langBtn.dataset.setLang);
      return;
    }
    const projBtn = e.target.closest('[data-proj]');
    if (projBtn) {
      closeDrawer();
      openProjectModal(projBtn.dataset.proj);
      return;
    }
    const filterBtn = e.target.closest('.v2d-filter[data-cat]');
    if (filterBtn) {
      active2DCategory = filterBtn.dataset.cat;
      render2D();
      return;
    }
    const mTab = e.target.closest('[data-manual-cat]');
    if (mTab) {
      activeManualCat = mTab.dataset.manualCat;
      renderDrawer();
      render2D();
      return;
    }
    if (e.target.closest('#drawer-tab-projects')) {
      activeDrawerTab = 'projects';
      renderDrawer();
      return;
    }
    if (e.target.closest('#drawer-tab-manuals')) {
      activeDrawerTab = 'manuals';
      renderDrawer();
      return;
    }
    if (e.target.closest('[data-open-manuals]')) {
      closeProjectModal();
      openDrawer('manuals');
      return;
    }
    if (e.target.closest('[data-open-farmbook-demo]')) {
      closeProjectModal();
      openFarmbookDemo();
      return;
    }
    if (e.target.closest('#modal-close-secondary')) {
      closeProjectModal();
    }
  });

  onLangChange(() => {
    applyStaticI18n();
    renderDrawer();
    render2D();
    if (activeProjectId) openProjectModal(activeProjectId);
  });

  applyStaticI18n();
  renderDrawer();
  render2D();

  return {
    manifest,
    showToast,
    openProjectModal,
    closeProjectModal,
    openInfoModal,
    closeInfoModal,
    openDrawer,
    closeDrawer,
    openFarmbookDemo,
    closeFarmbookDemo,
    t,
  };
}
