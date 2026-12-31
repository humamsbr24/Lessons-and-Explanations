/* ELECTROFIX — Unified Smart Search Engine (Knowledge Bases + Library Sections + Documents + 347 Pages + Local PDFs) */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { FAULTS } from '../data/faults.js';
import { TOOLS } from '../data/tools.js';
import { GLOSSARY } from '../data/glossary.js';
import { SCHEMATICS_CATALOG } from '../data/references.js';
import { escapeHtml, t } from './utils.js';
import { normalizeText, searchLibrary } from './library-search.js';
import { getAllSections } from './library-manager.js';

let lastQuery = '';
let activeFilter = 'all';
let activeSection = 'all';

function buildStaticIndex() {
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
  return rows.map((r) => ({ ...r, hay: normalizeText(`${r.titleAr} ${r.titleEn} ${r.subAr} ${r.subEn}`) }));
}

const STATIC_INDEX = buildStaticIndex();

export async function renderSearch(container, { lang, query }) {
  if (query) lastQuery = query;
  const ar = lang === 'ar';
  const sections = await getAllSections({ includeHidden: false });

  const filters = [
    { id: 'all', l: { ar: 'الكل', en: 'All' } },
    { id: 'library', l: { ar: 'المكتبة والصفحات', en: 'Library & Pages' } },
    { id: 'pdf', l: { ar: 'ملفات PDF', en: 'PDF Files' } },
    { id: 'lesson', l: { ar: 'دروس', en: 'Lessons' } },
    { id: 'component', l: { ar: 'مكونات', en: 'Components' } },
    { id: 'device', l: { ar: 'أجهزة', en: 'Devices' } },
    { id: 'fault', l: { ar: 'أعطال', en: 'Faults' } },
    { id: 'tool', l: { ar: 'أدوات', en: 'Tools' } },
    { id: 'glossary', l: { ar: 'قاموس', en: 'Glossary' } },
    { id: 'schematic', l: { ar: 'مخططات', en: 'Schematics' } }
  ];

  let timer = null;
  let reqSeq = 0;

  const paint = async () => {
    const seq = ++reqSeq;
    const rawQ = lastQuery.trim();
    const q = normalizeText(rawQ);
    const out = container.querySelector('#search-results');
    const countEl = container.querySelector('#search-count');
    if (!out) return;

    const results = [];

    // 1. Static engineering encyclopedia datasets
    const staticOnly = !['library', 'pdf'].includes(activeFilter) && activeSection === 'all';
    if (staticOnly) {
      for (const item of STATIC_INDEX) {
        if (activeFilter !== 'all' && item.type !== activeFilter) continue;
        if (!q || item.hay.includes(q)) {
          results.push({
            label: t(item.label, lang),
            meta: '',
            title: lang === 'ar' ? item.titleAr : item.titleEn,
            sub: (lang === 'ar' ? item.subAr : item.subEn).slice(0, 140),
            route: item.route
          });
        }
      }
    }

    // 2. Digital Library sections, documents, WebP page indexes & PDF extracted text
    if (activeFilter === 'all' || activeFilter === 'library' || activeFilter === 'pdf' || activeSection !== 'all') {
      const libType = activeFilter === 'pdf' ? 'pdf' : 'all';
      const libHits = await searchLibrary({
        query: rawQ,
        type: libType,
        sectionId: activeSection,
        includeContent: q.length >= 2,
        limit: 45
      });
      if (seq !== reqSeq) return;
      for (const r of libHits) {
        const label = r.kind === 'section' ? (ar ? 'قسم مكتبة' : 'Library Section')
          : r.kind === 'pdf' ? 'PDF'
            : r.kind === 'webp' ? (ar ? 'مرجع مصوّر' : 'WebP Book')
              : (ar ? `صفحة ${r.page}` : `Page ${r.page}`);
        const secName = r.sectionTitle ? t(r.sectionTitle, lang) : '';
        results.push({
          label,
          meta: secName,
          title: lang === 'ar' ? r.titleAr : r.titleEn,
          sub: (r.snippet || (lang === 'ar' ? r.subAr : r.subEn) || '').slice(0, 160),
          route: r.route
        });
      }
    }

    if (seq !== reqSeq) return;
    if (countEl) countEl.textContent = `${results.length} ${ar ? 'نتيجة' : 'results'}`;

    if (!results.length) {
      out.innerHTML = `<div class="empty-state">${ar
        ? 'لم يُعثر على نتائج مطابقة. جرّب كلمات مثل: MOSFET أو UPS أو أوامر ويندوز أو GitHub.'
        : 'No matching results found. Try terms like MOSFET, UPS, Windows commands, or GitHub.'}</div>`;
      return;
    }

    out.innerHTML = `
      <div class="list-rows">
        ${results.slice(0, 80).map((m) => `
          <a href="${escapeHtml(m.route)}" class="list-row">
            <div class="list-row-main">
              <span class="meta-line">
                <span>${escapeHtml(m.label)}</span>
                ${m.meta ? `<span class="sep">·</span><span>${escapeHtml(m.meta)}</span>` : ''}
              </span>
              <span class="list-row-title">${escapeHtml(m.title)}</span>
              ${m.sub ? `<span class="list-row-sub">${escapeHtml(m.sub)}</span>` : ''}
            </div>
          </a>
        `).join('')}
      </div>
    `;
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'البحث الموحّد الذكي' : 'Unified Smart Search'}</h1>
        <p class="page-subtitle">${ar
          ? 'ابحث في جميع الموسوعات والدروس والأعطال والأقسام والوثائق وفهارس الـ 347 صفحة وملفات PDF المحلية مع تطبيع الهمزات والتشكيل.'
          : 'Search across encyclopedias, lessons, faults, library sections, documents, 347 indexed WebP pages, and local PDFs with Arabic normalization.'}</p>
      </div>
      <span class="mono" id="search-count"></span>
    </div>

    <div class="stack">
      <div class="search-controls-grid">
        <input type="search" class="input" id="unified-search-input" value="${escapeHtml(lastQuery)}" placeholder="${ar ? 'اكتب للبحث بالعربية أو الإنجليزية...' : 'Type to search in Arabic or English...'}" autofocus />
        <select class="select" id="unified-section-filter" aria-label="${ar ? 'تصفية حسب القسم' : 'Filter by section'}">
          <option value="all">${ar ? 'كل أقسام المكتبة' : 'All Library Sections'}</option>
          ${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${activeSection === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}
        </select>
      </div>
      <div class="segmented">
        ${filters.map((f) => `<button type="button" class="seg-btn ${activeFilter === f.id ? 'is-active' : ''}" data-sf="${f.id}">${escapeHtml(t(f.l, lang))}</button>`).join('')}
      </div>
      <div id="search-results"></div>
    </div>
  `;

  await paint();

  container.querySelector('#unified-search-input')?.addEventListener('input', (e) => {
    lastQuery = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(() => paint(), 180);
  });
  container.querySelector('#unified-section-filter')?.addEventListener('change', (e) => {
    activeSection = e.target.value;
    paint();
  });
  container.querySelectorAll('[data-sf]').forEach((b) => b.addEventListener('click', () => {
    activeFilter = b.getAttribute('data-sf');
    container.querySelectorAll('[data-sf]').forEach((x) => x.classList.toggle('is-active', x === b));
    paint();
  }));
}
