import manifest from './data/projects.json';
import { renderDiagram } from './diagrams.js';

const BASE = import.meta.env.BASE_URL || './';
const assetUrl = (p) => `${BASE}${p.replace(/^\.?\//, '')}`;

function escapeHtml(str) {
  return String(str ?? '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderLinks(links = []) {
  return links
    .map((l) => {
      if (l.action === 'open-farmbook-demo') {
        return `<button type="button" class="btn btn-primary" data-open-farmbook-demo>${escapeHtml(l.label)}</button>`;
      }
      if (l.action === 'open-manuals') {
        return `<button type="button" class="btn btn-iris" data-open-manuals="${escapeHtml(l.filter || 'colab')}">${escapeHtml(l.label)}</button>`;
      }
      const cls = l.kind === 'live' ? 'btn btn-primary' : l.kind === 'colab' ? 'btn btn-iris' : 'btn';
      return `<a class="${cls}" href="${escapeHtml(l.url)}" target="_blank" rel="noopener">${escapeHtml(l.label)} ↗</a>`;
    })
    .join('');
}

function renderProjectCard(p) {
  const photoHtml = p.photo
    ? `<div class="project-visual"><img src="${assetUrl(p.photo)}" alt="${p.photoAlt || p.title}" loading="lazy" /></div>`
    : '';
  const diagramHtml = p.diagram
    ? `<div class="project-visual">${renderDiagram(p.diagram)}</div>`
    : '';
  const chips = [
    ...(p.metrics || []).map((m) => `<span class="chip chip-iris">${m}</span>`),
    ...(p.stack || []).map((s) => `<span class="chip">${s}</span>`),
  ].join('');

  return `
    <article class="washi-card project-card" id="${p.id}" data-pillar="${p.pillar}">
      <div>
        <div class="project-meta">
          <span>${p.number} // ${p.pillar.toUpperCase()}</span>
          <span class="project-status">${p.status}</span>
        </div>
        <h3 class="project-title">${p.title}</h3>
        <div class="project-sub">${p.subtitle}</div>
      </div>
      <p class="project-desc">${p.summary}</p>
      ${photoHtml}
      ${diagramHtml}
      <div class="chip-row">${chips}</div>
      <div class="btn-row">${renderLinks(p.links)}</div>
    </article>
  `;
}

export function renderPortfolio() {
  const filterBar = document.getElementById('filter-bar');
  const pillarsContainer = document.getElementById('pillars-container');

  if (filterBar) {
    const pills = [
      { id: 'all', label: 'All' },
      ...manifest.pillars.map((p) => ({ id: p.id, label: p.label })),
    ];
    filterBar.innerHTML = pills
      .map(
        (pill, idx) =>
          `<button type="button" class="filter-pill${idx === 0 ? ' active' : ''}" data-filter="${pill.id}" role="tab" aria-selected="${idx === 0}">${pill.label}</button>`
      )
      .join('');
  }

  if (pillarsContainer) {
    pillarsContainer.innerHTML = manifest.pillars
      .map((pillar) => {
        const cards = manifest.projects.filter((pr) => pr.pillar === pillar.id);
        return `
          <div class="pillar-group" data-pillar-group="${pillar.id}">
            <div class="washi-card pillar-banner">
              <div class="sec-kicker">${pillar.kicker}</div>
              <h3>${pillar.title}</h3>
              <p class="sec-sub">${pillar.summary}</p>
            </div>
            <div class="projects-grid">
              ${cards.map(renderProjectCard).join('')}
            </div>
          </div>
        `;
      })
      .join('');
  }
}

export function filterPillars(category) {
  document.querySelectorAll('.filter-pill').forEach((btn) => {
    const active = btn.dataset.filter === category;
    btn.classList.toggle('active', active);
    btn.setAttribute('aria-selected', String(active));
  });
  document.querySelectorAll('.pillar-group').forEach((group) => {
    const show = category === 'all' || group.dataset.pillarGroup === category;
    group.classList.toggle('hidden', !show);
  });
}

const MANUAL_TABS = [
  { id: 'colab', label: 'Colab Launchers' },
  { id: 'reports', label: 'IMRaD & 100-Pt Rubrics' },
  { id: 'guides', label: "Kid's Guides & STEM Kits" },
];

export function renderManuals(tabId = 'colab', targetGridId = 'manuals-grid', targetTabsId = 'manuals-tabs') {
  const tabsEl = document.getElementById(targetTabsId);
  const gridEl = document.getElementById(targetGridId);
  if (tabsEl) {
    const existing = tabsEl.querySelectorAll('[data-manual-tab]');
    if (existing.length === MANUAL_TABS.length) {
      existing.forEach((btn) => {
        const active = btn.dataset.manualTab === tabId;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-selected', String(active));
      });
    } else {
      tabsEl.innerHTML = MANUAL_TABS.map(
        (t) =>
          `<button type="button" role="tab" aria-selected="${t.id === tabId}" class="filter-pill${t.id === tabId ? ' active' : ''}" data-manual-tab="${t.id}" data-target-grid="${targetGridId}" data-target-tabs="${targetTabsId}">${escapeHtml(t.label)}</button>`
      ).join('');
    }
  }
  if (gridEl) {
    const items = manifest.manuals[tabId] || manifest.manuals.colab;
    gridEl.innerHTML = items
      .map((item) => {
        const href = item.localPath ? assetUrl(item.localPath) : item.url;
        return `
          <article class="washi-card manual-item">
            <div>
              <div class="manual-tag">${escapeHtml(item.tag)}</div>
              <h3 class="manual-title">${escapeHtml(item.title)}</h3>
              <p class="manual-desc">${escapeHtml(item.desc)}</p>
            </div>
            <div>
              <a class="btn" href="${escapeHtml(href)}" target="_blank" rel="noopener">Open Resource ↗</a>
            </div>
          </article>
        `;
      })
      .join('');
  }
}
