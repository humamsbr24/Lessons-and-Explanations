/* ELECTROFIX — Unified Search Engine Across All Knowledge Bases */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { FAULTS } from '../data/faults.js';
import { TOOLS } from '../data/tools.js';
import { GLOSSARY } from '../data/glossary.js';
import { SCHEMATICS_CATALOG } from '../data/references.js';
import { escapeHtml, t } from './utils.js';

let lastQuery = '';
let activeFilter = 'all';

function buildIndex() {
  const rows = [];
  for (const l of LESSONS) {
    rows.push({ type: 'lesson', label: { ar: 'درس', en: 'Lesson' }, titleAr: l.title.ar, titleEn: l.title.en, subAr: l.objectives[0]?.ar || '', subEn: l.objectives[0]?.en || '', route: `#academy/${l.id}` });
  }
  for (const c of COMPONENTS) {
    rows.push({ type: 'component', label: { ar: 'مكون', en: 'Component' }, titleAr: `${c.name.ar} (${c.designator})`, titleEn: `${c.name.en} (${c.designator})`, subAr: c.function.ar, subEn: c.function.en, route: `#components/${c.id}` });
  }
  for (const d of DEVICES) {
    rows.push({ type: 'device', label: { ar: 'جهاز', en: 'Device' }, titleAr: d.name.ar, titleEn: d.name.en, subAr: d.faults.ar, subEn: d.faults.en, route: `#devices/${d.id}` });
  }
  for (const f of FAULTS) {
    rows.push({ type: 'fault', label: { ar: 'عطل', en: 'Fault' }, titleAr: f.symptom.ar, titleEn: f.symptom.en, subAr: f.hypotheses[0]?.ar || '', subEn: f.hypotheses[0]?.en || '', route: `#diagnostics/${f.id}` });
  }
  for (const tl of TOOLS) {
    rows.push({ type: 'tool', label: { ar: 'أداة', en: 'Tool' }, titleAr: tl.name.ar, titleEn: tl.name.en, subAr: tl.purpose.ar, subEn: tl.purpose.en, route: `#tools/${tl.id}` });
  }
  for (const g of GLOSSARY) {
    rows.push({ type: 'glossary', label: { ar: 'مصطلح', en: 'Glossary' }, titleAr: `${g.termAr} — ${g.termEn}`, titleEn: `${g.termEn} — ${g.termAr}`, subAr: g.def.ar, subEn: g.def.en, route: `#glossary` });
  }
  for (const s of SCHEMATICS_CATALOG) {
    rows.push({ type: 'schematic', label: { ar: 'مخطط', en: 'Schematic' }, titleAr: s.title.ar, titleEn: s.title.en, subAr: s.description.ar, subEn: s.description.en, route: `#schematics/${s.id}` });
  }
  return rows;
}

const INDEX = buildIndex();

export function renderSearch(container, { lang, query }) {
  if (query) lastQuery = query;

  const filters = [
    { id: 'all', l: { ar: 'الكل', en: 'All' } },
    { id: 'lesson', l: { ar: 'دروس', en: 'Lessons' } },
    { id: 'component', l: { ar: 'مكونات', en: 'Components' } },
    { id: 'device', l: { ar: 'أجهزة', en: 'Devices' } },
    { id: 'fault', l: { ar: 'أعطال', en: 'Faults' } },
    { id: 'tool', l: { ar: 'أدوات', en: 'Tools' } },
    { id: 'glossary', l: { ar: 'قاموس', en: 'Glossary' } },
    { id: 'schematic', l: { ar: 'مخططات', en: 'Schematics' } }
  ];

  const paint = () => {
    const q = lastQuery.trim().toLowerCase();
    const out = container.querySelector('#search-results');
    const countEl = container.querySelector('#search-count');
    if (!out) return;

    const matches = INDEX.filter((item) => {
      if (activeFilter !== 'all' && item.type !== activeFilter) return false;
      if (!q) return true;
      return `${item.titleAr} ${item.titleEn} ${item.subAr} ${item.subEn}`.toLowerCase().includes(q);
    });

    if (countEl) countEl.textContent = `${matches.length} ${lang === 'ar' ? 'نتيجة' : 'results'}`;

    if (!matches.length) {
      out.innerHTML = `<div class="empty-state">${lang === 'ar' ? 'لم يُعثر على نتائج مطابقة. جرّب كلمة أخرى مثل MOSFET أو SMPS أو UPS.' : 'No results found. Try terms like MOSFET, SMPS, or UPS.'}</div>`;
      return;
    }

    out.innerHTML = `
      <div class="list-rows">
        ${matches.slice(0, 60).map((m) => `
          <a href="${escapeHtml(m.route)}" class="list-row">
            <div class="list-row-main">
              <span class="meta-line">${escapeHtml(t(m.label, lang))}</span>
              <span class="list-row-title">${escapeHtml(lang === 'ar' ? m.titleAr : m.titleEn)}</span>
              <span class="list-row-sub">${escapeHtml((lang === 'ar' ? m.subAr : m.subEn).slice(0, 140))}</span>
            </div>
          </a>
        `).join('')}
      </div>
    `;
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'البحث الموحّد' : 'Unified Search'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? `ابحث في ${INDEX.length} عنصراً من الدروس والمكونات والأجهزة والأعطال والأدوات والمصطلحات والمخططات.` : `Search ${INDEX.length} records across lessons, components, devices, faults, tools, glossary, and schematics.`}</p>
      </div>
      <span class="mono" id="search-count"></span>
    </div>

    <div class="stack">
      <input type="search" class="input" id="unified-search-input" value="${escapeHtml(lastQuery)}" placeholder="${lang === 'ar' ? 'اكتب للبحث: MOSFET، شاشة، بطارية، Flyback، ESR...' : 'Type to search: MOSFET, backlight, LiFePO4, Flyback, ESR...'}" autofocus />
      <div class="segmented">
        ${filters.map((f) => `<button type="button" class="seg-btn ${activeFilter === f.id ? 'is-active' : ''}" data-sf="${f.id}">${escapeHtml(t(f.l, lang))}</button>`).join('')}
      </div>
      <div id="search-results"></div>
    </div>
  `;

  paint();
  container.querySelector('#unified-search-input')?.addEventListener('input', (e) => {
    lastQuery = e.target.value;
    paint();
  });
  container.querySelectorAll('[data-sf]').forEach((b) => b.addEventListener('click', () => {
    activeFilter = b.getAttribute('data-sf');
    container.querySelectorAll('[data-sf]').forEach((x) => x.classList.toggle('is-active', x === b));
    paint();
  }));
}
