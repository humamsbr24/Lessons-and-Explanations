/* ELECTROFIX — Unified Smart Search Engine v3
   Searches across Encyclopedia, Library Sections, Documents, 347 WebP Pages, Local PDFs,
   Notes, Bookmarks, Highlights, Collections/Tags, Custom Lessons, and Flashcards.
   Includes Arabic/English normalization, safe <mark> highlighting, relevance ranking,
   IndexedDB search history, and keyword suggestions. */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { FAULTS } from '../data/faults.js';
import { TOOLS } from '../data/tools.js';
import { GLOSSARY } from '../data/glossary.js';
import { SCHEMATICS_CATALOG } from '../data/references.js';
import { escapeHtml, t, uid, sanitizeRoute } from './utils.js';
import { icon } from './icons.js';
import { normalizeText, searchLibrary } from './library-search.js';
import { getAllSections } from './library-manager.js';
import { getAllCollections, getAllTags } from './document-manager.js';
import { idbGetAll, idbPut, idbClear } from './storage.js';

let lastQuery = '';
let activeFilter = 'all';
let activeSection = 'all';

function buildStaticIndex() {
  const rows = [];
  for (const l of LESSONS) {
    rows.push({
      type: 'lesson',
      label: { ar: 'درس', en: 'Lesson' },
      titleAr: l.title.ar,
      titleEn: l.title.en,
      subAr: l.objectives?.[0]?.ar || '',
      subEn: l.objectives?.[0]?.en || '',
      tags: (l.keywords || []).join(' '),
      route: `#academy/${l.id}`
    });
  }
  for (const c of COMPONENTS) {
    rows.push({
      type: 'component',
      label: { ar: 'مكون', en: 'Component' },
      titleAr: `${c.name.ar} (${c.designator})`,
      titleEn: `${c.name.en} (${c.designator})`,
      subAr: c.function.ar,
      subEn: c.function.en,
      tags: `${c.designator} ${c.group || ''}`,
      route: `#components/${c.id}`
    });
  }
  for (const d of DEVICES) {
    rows.push({
      type: 'device',
      label: { ar: 'جهاز', en: 'Device' },
      titleAr: d.name.ar,
      titleEn: d.name.en,
      subAr: d.faults.ar,
      subEn: d.faults.en,
      tags: d.group || '',
      route: `#devices/${d.id}`
    });
  }
  for (const f of FAULTS) {
    rows.push({
      type: 'fault',
      label: { ar: 'عطل', en: 'Fault' },
      titleAr: f.symptom.ar,
      titleEn: f.symptom.en,
      subAr: f.hypotheses?.[0]?.ar || '',
      subEn: f.hypotheses?.[0]?.en || '',
      tags: f.category || '',
      route: `#diagnostics/${f.id}`
    });
  }
  for (const tl of TOOLS) {
    rows.push({
      type: 'tool',
      label: { ar: 'أداة', en: 'Tool' },
      titleAr: tl.name.ar,
      titleEn: tl.name.en,
      subAr: tl.purpose.ar,
      subEn: tl.purpose.en,
      tags: tl.category || '',
      route: `#tools/${tl.id}`
    });
  }
  for (const g of GLOSSARY) {
    rows.push({
      type: 'glossary',
      label: { ar: 'مصطلح', en: 'Glossary' },
      titleAr: `${g.termAr} — ${g.termEn}`,
      titleEn: `${g.termEn} — ${g.termAr}`,
      subAr: g.def.ar,
      subEn: g.def.en,
      tags: g.formula || '',
      route: '#glossary'
    });
  }
  for (const s of SCHEMATICS_CATALOG) {
    rows.push({
      type: 'schematic',
      label: { ar: 'مخطط', en: 'Schematic' },
      titleAr: s.title.ar,
      titleEn: s.title.en,
      subAr: s.description.ar,
      subEn: s.description.en,
      tags: s.category || '',
      route: `#schematics/${s.id}`
    });
  }
  return rows.map((r) => ({
    ...r,
    titleNorm: normalizeText(`${r.titleAr} ${r.titleEn}`),
    tagsNorm: normalizeText(r.tags || ''),
    hay: normalizeText(`${r.titleAr} ${r.titleEn} ${r.subAr} ${r.subEn} ${r.tags || ''}`)
  }));
}

const STATIC_INDEX = buildStaticIndex();

function scoreMatch(item, q) {
  if (!q) return 1;
  const tn = item.titleNorm || normalizeText(`${item.title || ''}`);
  const tg = item.tagsNorm || '';
  const sb = item.subNorm || normalizeText(`${item.sub || ''}`);
  if (tn === q) return 100;
  if (tn.startsWith(q)) return 85;
  if (tn.includes(q)) return 70;
  if (tg && tg.includes(q)) return 55;
  if (sb.includes(q)) return 35;
  return 15;
}

function highlightSafe(text, rawQuery) {
  const src = String(text || '');
  const q = rawQuery.trim();
  if (!src || q.length < 2) return escapeHtml(src);
  const terms = [...new Set(q.split(/\s+/).filter((w) => w.length >= 2))];
  if (!terms.length) return escapeHtml(src);
  const escRegex = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const pattern = new RegExp(`(${terms.map(escRegex).join('|')})`, 'gi');
  const parts = src.split(pattern);
  return parts.map((part, idx) => (idx % 2 === 1 ? `<mark class="search-mark">${escapeHtml(part)}</mark>` : escapeHtml(part))).join('');
}

async function recordSearchHistory(term) {
  const clean = term.trim();
  if (clean.length < 2) return;
  const existing = await idbGetAll('searchHistory');
  const norm = normalizeText(clean);
  const dup = existing.find((h) => normalizeText(h.term) === norm);
  if (dup) {
    await idbPut('searchHistory', { ...dup, term: clean, count: (dup.count || 1) + 1, updatedAt: Date.now() });
  } else {
    await idbPut('searchHistory', { id: uid('sh'), term: clean, count: 1, updatedAt: Date.now() });
  }
}

async function loadHistory() {
  const rows = await idbGetAll('searchHistory');
  return rows.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 12);
}

export async function renderSearch(container, { lang, query }) {
  if (query) lastQuery = query;
  const ar = lang === 'ar';
  const [sections, collections, tags, history] = await Promise.all([
    getAllSections({ includeHidden: false }),
    getAllCollections(),
    getAllTags(),
    loadHistory()
  ]);

  const defaultSuggestions = ar
    ? ['MOSFET', 'SMPS', 'UPS', 'PWM', 'ESR', 'Windows', 'GitHub', 'SQL', 'AI', 'مكثف']
    : ['MOSFET', 'SMPS', 'UPS', 'PWM', 'ESR', 'Windows', 'GitHub', 'SQL', 'AI', 'Capacitor'];
  const suggestionPool = [...new Set([...tags.slice(0, 6), ...defaultSuggestions])].slice(0, 10);

  const filters = [
    { id: 'all', l: { ar: 'الكل', en: 'All' } },
    { id: 'library', l: { ar: 'المكتبة والصفحات', en: 'Library & Pages' } },
    { id: 'pdf', l: { ar: 'ملفات PDF', en: 'PDF Files' } },
    { id: 'notes', l: { ar: 'ملاحظات وإشارات', en: 'Notes & Marks' } },
    { id: 'learning', l: { ar: 'مركز التعلّم', en: 'Learning' } },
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

  const paintHistory = async () => {
    const histEl = container.querySelector('#search-history-row');
    if (!histEl) return;
    const rows = await loadHistory();
    if (!rows.length) {
      histEl.hidden = true;
      return;
    }
    histEl.hidden = false;
    const chips = histEl.querySelector('#search-history-chips');
    if (chips) {
      chips.innerHTML = rows.map((h) => `<button type="button" class="chip-btn" data-sq="${escapeHtml(h.term)}">${escapeHtml(h.term)}</button>`).join('');
      chips.querySelectorAll('[data-sq]').forEach((btn) => btn.addEventListener('click', () => {
        const input = container.querySelector('#unified-search-input');
        lastQuery = btn.getAttribute('data-sq') || '';
        if (input) input.value = lastQuery;
        paint();
      }));
    }
  };

  const paint = async ({ saveHistory = false } = {}) => {
    const seq = ++reqSeq;
    const rawQ = lastQuery.trim();
    const q = normalizeText(rawQ);
    const out = container.querySelector('#search-results');
    const countEl = container.querySelector('#search-count');
    if (!out) return;

    if (saveHistory && q.length >= 2) {
      await recordSearchHistory(rawQ);
      await paintHistory();
    }

    const results = [];

    // 1. Static engineering encyclopedia datasets
    const includeStatic = !['library', 'pdf', 'notes', 'learning'].includes(activeFilter) && activeSection === 'all';
    if (includeStatic) {
      for (const item of STATIC_INDEX) {
        if (activeFilter !== 'all' && item.type !== activeFilter) continue;
        if (!q || item.hay.includes(q)) {
          const title = lang === 'ar' ? item.titleAr : item.titleEn;
          const sub = (lang === 'ar' ? item.subAr : item.subEn).slice(0, 150);
          results.push({
            label: t(item.label, lang),
            meta: '',
            title,
            sub,
            route: item.route,
            score: scoreMatch({ titleNorm: item.titleNorm, tagsNorm: item.tagsNorm, subNorm: normalizeText(sub) }, q)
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
        const title = lang === 'ar' ? r.titleAr : r.titleEn;
        const sub = (r.snippet || (lang === 'ar' ? r.subAr : r.subEn) || '').slice(0, 170);
        results.push({
          label,
          meta: secName,
          title,
          sub,
          route: r.route,
          score: r.kind === 'page' ? 48 : scoreMatch({ titleNorm: normalizeText(title), subNorm: normalizeText(sub) }, q)
        });
      }

      // Collections match (matches document-manager.js schema { name: { ar, en }, description })
      if (activeSection === 'all' && (activeFilter === 'all' || activeFilter === 'library')) {
        for (const col of collections) {
          const nameAr = col.name?.ar || col.titleAr || col.title || '';
          const nameEn = col.name?.en || col.titleEn || col.title || nameAr;
          const hay = normalizeText(`${nameAr} ${nameEn} ${col.description || ''}`);
          if (q && hay.includes(q)) {
            results.push({
              label: ar ? 'مجموعة' : 'Collection',
              meta: '',
              title: ar ? nameAr : nameEn,
              sub: col.description || '',
              route: '#library',
              score: 62
            });
          }
        }
      }
    }

    // 3. Personal Notes, Page Notes, Bookmarks, Page Bookmarks & Highlights
    if ((activeFilter === 'all' || activeFilter === 'notes') && activeSection === 'all') {
      const [notes, pageNotes, bookmarks, pageBookmarks, highlights] = await Promise.all([
        idbGetAll('notes'),
        idbGetAll('pageNotes'),
        idbGetAll('bookmarks'),
        idbGetAll('pageBookmarks'),
        idbGetAll('highlights')
      ]);
      if (seq !== reqSeq) return;

      for (const n of notes) {
        const hay = normalizeText(`${n.title || ''} ${n.body || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? 'ملاحظة' : 'Note',
            meta: n.category || '',
            title: n.title || (ar ? 'ملاحظة بدون عنوان' : 'Untitled Note'),
            sub: String(n.body || '').slice(0, 160),
            route: '#notes',
            score: scoreMatch({ titleNorm: normalizeText(n.title || ''), subNorm: hay }, q)
          });
        }
      }
      for (const pn of pageNotes) {
        const hay = normalizeText(`${pn.title || ''} ${pn.text || pn.body || ''} ${pn.docTitleAr || ''} ${pn.docTitleEn || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? `ملاحظة صفحة ${pn.page}` : `Page ${pn.page} Note`,
            meta: ar ? (pn.docTitleAr || pn.docTitleEn || '') : (pn.docTitleEn || pn.docTitleAr || ''),
            title: pn.title || (ar ? `ملاحظة في صفحة ${pn.page}` : `Note on page ${pn.page}`),
            sub: String(pn.text || pn.body || '').slice(0, 160),
            route: `#library/doc/${encodeURIComponent(pn.docId)}?page=${pn.page}`,
            score: scoreMatch({ titleNorm: normalizeText(pn.title || ''), subNorm: hay }, q)
          });
        }
      }
      for (const bm of bookmarks) {
        const title = ar ? (bm.titleAr || bm.titleEn || '') : (bm.titleEn || bm.titleAr || '');
        const hay = normalizeText(`${bm.titleAr || ''} ${bm.titleEn || ''} ${bm.type || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? 'إشارة مفضلة' : 'Bookmark',
            meta: bm.type || '',
            title,
            sub: '',
            route: bm.route || '#bookmarks',
            score: scoreMatch({ titleNorm: normalizeText(title), subNorm: hay }, q)
          });
        }
      }
      for (const pm of pageBookmarks) {
        const title = ar ? (pm.docTitleAr || pm.docTitleEn || '') : (pm.docTitleEn || pm.docTitleAr || '');
        const hay = normalizeText(`${pm.label || ''} ${pm.docTitleAr || ''} ${pm.docTitleEn || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? `علامة صفحة ${pm.page}` : `Page ${pm.page} Mark`,
            meta: '',
            title: title || (ar ? `صفحة ${pm.page}` : `Page ${pm.page}`),
            sub: pm.label || '',
            route: `#library/doc/${encodeURIComponent(pm.docId)}?page=${pm.page}`,
            score: scoreMatch({ titleNorm: hay, subNorm: hay }, q)
          });
        }
      }
      for (const hl of highlights) {
        const hlText = hl.text || hl.quote || '';
        const hay = normalizeText(`${hlText} ${hl.note || ''} ${hl.docTitleAr || ''} ${hl.docTitleEn || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? `تظليل صفحة ${hl.page}` : `Highlight p.${hl.page}`,
            meta: ar ? (hl.docTitleAr || hl.docTitleEn || '') : (hl.docTitleEn || hl.docTitleAr || ''),
            title: String(hlText).slice(0, 90),
            sub: hl.note || '',
            route: sanitizeRoute(hl.route, `#library/doc/${encodeURIComponent(hl.docId)}?page=${hl.page}`),
            score: scoreMatch({ titleNorm: normalizeText(hlText), subNorm: hay }, q)
          });
        }
      }
    }

    // 4. Learning Center (Custom Lessons & Flashcards)
    if ((activeFilter === 'all' || activeFilter === 'learning') && activeSection === 'all') {
      const [customLessons, flashcards] = await Promise.all([
        idbGetAll('customLessons'),
        idbGetAll('flashcards')
      ]);
      if (seq !== reqSeq) return;
      for (const cl of customLessons) {
        const hay = normalizeText(`${cl.title || ''} ${cl.summary || ''} ${cl.body || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? 'درس مخصص' : 'Custom Lesson',
            meta: cl.level || '',
            title: cl.title || '',
            sub: String(cl.summary || cl.body || '').slice(0, 160),
            route: '#learning',
            score: scoreMatch({ titleNorm: normalizeText(cl.title || ''), subNorm: hay }, q)
          });
        }
      }
      for (const fc of flashcards) {
        const hay = normalizeText(`${fc.front || ''} ${fc.back || ''} ${fc.deck || ''}`);
        if (!q || hay.includes(q)) {
          results.push({
            label: ar ? 'بطاقة تعليمية' : 'Flashcard',
            meta: fc.deck || '',
            title: fc.front || '',
            sub: String(fc.back || '').slice(0, 150),
            route: '#learning',
            score: scoreMatch({ titleNorm: normalizeText(fc.front || ''), subNorm: hay }, q)
          });
        }
      }
    }

    if (seq !== reqSeq) return;
    if (q) {
      results.sort((a, b) => (b.score || 0) - (a.score || 0));
    }
    if (countEl) countEl.textContent = `${results.length} ${ar ? 'نتيجة' : 'results'}`;

    if (!results.length) {
      out.innerHTML = `<div class="empty-state">${ar
        ? 'لم يُعثر على نتائج مطابقة. جرّب كلمات مثل: MOSFET أو UPS أو أوامر ويندوز أو GitHub.'
        : 'No matching results found. Try terms like MOSFET, UPS, Windows commands, or GitHub.'}</div>`;
      return;
    }

    out.innerHTML = `
      <div class="list-rows">
        ${results.slice(0, 100).map((m) => `
          <a href="${escapeHtml(sanitizeRoute(m.route, '#dashboard'))}" class="list-row">
            <div class="list-row-main">
              <span class="meta-line">
                <span>${escapeHtml(m.label)}</span>
                ${m.meta ? `<span class="sep">·</span><span>${escapeHtml(m.meta)}</span>` : ''}
              </span>
              <span class="list-row-title">${highlightSafe(m.title, rawQ)}</span>
              ${m.sub ? `<span class="list-row-sub">${highlightSafe(m.sub, rawQ)}</span>` : ''}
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
          ? 'ابحث في الموسوعات والمكتبة و347 صفحة وملفات PDF والملاحظات والإشارات والتظليلات والبطاقات التعليمية مع تطبيع العربية وتمييز النتائج.'
          : 'Search encyclopedias, library, 347 indexed WebP pages, local PDFs, notes, marks, highlights, custom lessons, and flashcards with ranking and highlighting.'}</p>
      </div>
      <span class="mono" id="search-count"></span>
    </div>

    <div class="stack">
      <div class="search-controls-grid">
        <input type="search" class="input" id="unified-search-input" value="${escapeHtml(lastQuery)}" placeholder="${ar ? 'اكتب للبحث بالعربية أو الإنجليزية... (اضغط Enter لحفظ السجل)' : 'Search in Arabic or English... (Enter saves to history)'}" autofocus />
        <select class="select" id="unified-section-filter" aria-label="${ar ? 'تصفية حسب القسم' : 'Filter by section'}">
          <option value="all">${ar ? 'كل أقسام المكتبة' : 'All Library Sections'}</option>
          ${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${activeSection === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}
        </select>
      </div>

      <div class="search-meta-bar">
        <span class="meta-line">${icon('tag', 13)} ${ar ? 'اقتراحات:' : 'Suggestions:'}</span>
        <div class="chip-row">
          ${suggestionPool.map((term) => `<button type="button" class="chip-btn" data-sq="${escapeHtml(term)}">${escapeHtml(term)}</button>`).join('')}
        </div>
      </div>

      <div class="search-meta-bar" id="search-history-row" ${history.length ? '' : 'hidden'}>
        <span class="meta-line">${ar ? 'بحث سابق:' : 'Recent:'}</span>
        <div class="chip-row" id="search-history-chips">
          ${history.map((h) => `<button type="button" class="chip-btn" data-sq="${escapeHtml(h.term)}">${escapeHtml(h.term)}</button>`).join('')}
        </div>
        <button type="button" class="btn btn-ghost btn-sm" id="btn-clear-search-history">${ar ? 'مسح السجل' : 'Clear'}</button>
      </div>

      <div class="segmented">
        ${filters.map((f) => `<button type="button" class="seg-btn ${activeFilter === f.id ? 'is-active' : ''}" data-sf="${f.id}">${escapeHtml(t(f.l, lang))}</button>`).join('')}
      </div>
      <div id="search-results"></div>
    </div>
  `;

  await paint();

  const input = container.querySelector('#unified-search-input');
  input?.addEventListener('input', (e) => {
    lastQuery = e.target.value;
    clearTimeout(timer);
    timer = setTimeout(() => paint(), 180);
  });
  input?.addEventListener('keydown', (e) => {
    if (e.key === 'Enter') {
      clearTimeout(timer);
      lastQuery = e.target.value;
      paint({ saveHistory: true });
    }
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
  container.querySelectorAll('[data-sq]').forEach((b) => b.addEventListener('click', () => {
    lastQuery = b.getAttribute('data-sq') || '';
    if (input) input.value = lastQuery;
    paint({ saveHistory: true });
  }));
  container.querySelector('#btn-clear-search-history')?.addEventListener('click', async () => {
    await idbClear('searchHistory');
    await paintHistory();
  });
}
