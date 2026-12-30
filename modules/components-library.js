/* ELECTROFIX — Components Encyclopedia Library & Cross-Linked Detail View */
import { COMPONENTS } from '../data/components.js';
import { COMPONENT_GROUPS } from '../data/categories.js';
import { LESSONS } from '../data/lessons.js';
import { TOOLS } from '../data/tools.js';
import { FAULTS } from '../data/faults.js';
import { SCHEMATICS_CATALOG } from '../data/references.js';
import { isBookmarked, toggleBookmark } from './storage.js';
import { escapeHtml, t, renderComponentSymbol, safetyMeta, showToast, renderGallery, bindGalleryLightbox } from './utils.js';

let activeGroup = 'all';
let searchTerm = '';

export async function renderComponents(container, { lang, param }) {
  if (param) {
    const item = COMPONENTS.find((c) => c.id === param);
    if (item) {
      await renderComponentDetail(container, item, lang);
      return;
    }
  }

  const renderGrid = () => {
    const q = searchTerm.trim().toLowerCase();
    const filtered = COMPONENTS.filter((c) => {
      if (activeGroup !== 'all' && c.group !== activeGroup) return false;
      if (!q) return true;
      return (
        c.name.ar.toLowerCase().includes(q) ||
        c.name.en.toLowerCase().includes(q) ||
        c.designator.toLowerCase().includes(q) ||
        c.function.ar.toLowerCase().includes(q) ||
        c.function.en.toLowerCase().includes(q)
      );
    });

    const grid = container.querySelector('#components-grid');
    if (!grid) return;
    if (!filtered.length) {
      grid.innerHTML = `<div class="empty-state">${lang === 'ar' ? 'لا توجد مكونات مطابقة للبحث.' : 'No matching components found.'}</div>`;
      return;
    }
    grid.innerHTML = filtered.map((c) => `
      <a href="#components/${escapeHtml(c.id)}" class="card card-interactive">
        ${c.image ? `<div class="card-media"><img src="${escapeHtml(c.image)}" alt="${escapeHtml(t(c.name, lang))}" loading="lazy" referrerpolicy="no-referrer" /></div>` : ''}
        <div class="card-symbol-strip">
          ${renderComponentSymbol(c.symbol, 76)}
          <span class="meta-line">
            <span class="mono" style="color:var(--text);font-weight:600;">${escapeHtml(c.designator)}</span>
            <span class="sep">·</span>
            <span>${(c.gallery || []).length} ${lang === 'ar' ? 'صور' : 'photos'}</span>
          </span>
        </div>
        <div class="meta-line">
          <span>${escapeHtml(t(COMPONENT_GROUPS.find((g) => g.id === c.group)?.label || c.group, lang))}</span>
        </div>
        <h3 class="card-title">${escapeHtml(lang === 'ar' ? c.name.ar : c.name.en)}</h3>
        <p class="meta-line ltr" style="justify-content:flex-start;">${escapeHtml(lang === 'ar' ? c.name.en : c.name.ar)}</p>
        <p class="card-desc">${escapeHtml(t(c.function, lang))}</p>
      </a>
    `).join('');
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'موسوعة المكونات الإلكترونية' : 'Components Encyclopedia'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? '22 عائلة من المكونات الأساسية مع الرموز القياسية، مبدأ العمل، طرق الفحص، الأعطال، وقواعد الاستبدال.' : '22 component families with standard symbols, working principles, testing guides, fault modes, and replacement rules.'}</p>
      </div>
    </div>

    <div class="filter-bar">
      <div class="segmented" role="tablist" aria-label="Filter components">
        ${COMPONENT_GROUPS.map((g) => `
          <button type="button" class="seg-btn ${activeGroup === g.id ? 'is-active' : ''}" data-group="${g.id}">${escapeHtml(t(g.label, lang))}</button>
        `).join('')}
      </div>
      <div style="flex:1;min-width:220px;">
        <input type="search" class="input" id="cmp-filter-input" value="${escapeHtml(searchTerm)}" placeholder="${lang === 'ar' ? 'ابحث باسم المكون أو الرمز (MOSFET, R, C)...' : 'Filter by name or designator (MOSFET, R, C)...'}" />
      </div>
    </div>

    <div id="components-grid" class="grid-3"></div>
  `;

  renderGrid();

  container.querySelectorAll('[data-group]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeGroup = btn.getAttribute('data-group');
      container.querySelectorAll('[data-group]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderGrid();
    });
  });

  container.querySelector('#cmp-filter-input')?.addEventListener('input', (e) => {
    searchTerm = e.target.value;
    renderGrid();
  });
}

async function renderComponentDetail(container, item, lang) {
  const saved = await isBookmarked(item.id);
  const sMeta = safetyMeta(item.safety, lang);
  const relLessons = (item.relatedLessons || []).map((id) => LESSONS.find((l) => l.id === id)).filter(Boolean);
  const relTools = (item.relatedTools || []).map((id) => TOOLS.find((tl) => tl.id === id)).filter(Boolean);
  const relFaults = (item.relatedFaults || []).map((id) => FAULTS.find((f) => f.id === id)).filter(Boolean);
  const relSch = (item.relatedSchematics || []).map((id) => SCHEMATICS_CATALOG.find((s) => s.id === id)).filter(Boolean);

  container.innerHTML = `
    <div class="detail-back">
      <a href="#components" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'العودة لموسوعة المكونات' : 'Back to Components'}</a>
    </div>

    <div class="page-header">
      <div>
        <div class="meta-line">
          <span class="mono">${escapeHtml(item.designator)}</span>
          <span class="sep">·</span>
          <span class="ltr">${escapeHtml(lang === 'ar' ? item.name.en : item.name.ar)}</span>
        </div>
        <h1 class="page-title">${escapeHtml(lang === 'ar' ? item.name.ar : item.name.en)}</h1>
      </div>
      <div class="row-wrap">
        <button type="button" class="btn ${saved ? 'btn-primary' : 'btn-secondary'}" id="cmp-bookmark-btn">
          ${saved ? (lang === 'ar' ? 'محفوظ في المفضلة' : 'Bookmarked') : (lang === 'ar' ? 'حفظ في المفضلة' : 'Bookmark')}
        </button>
      </div>
    </div>

    <div class="detail-grid">
      <div class="stack">
        <div class="notice ${sMeta.cls}">
          <span class="notice-title">${escapeHtml(sMeta.text)}</span>
          <span>${lang === 'ar' ? 'التزم دائماً بمراجعة ورقة البيانات الرسمية (Official Datasheet) عند استبدال أي قطعة.' : 'Always verify official manufacturer datasheet ratings before finalizing component substitution.'}</span>
        </div>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'الوظيفة ومبدأ العمل' : 'Function & Working Principle'}</h2>
          <p>${escapeHtml(t(item.function, lang))}</p>
          <p class="card-desc">${escapeHtml(t(item.working, lang))}</p>
          <div class="panel-subtle">
            <div class="meta-line" style="margin-bottom:4px;">${lang === 'ar' ? 'المواصفات النموذجية' : 'Typical Specifications'}</div>
            <p class="card-desc" style="color:var(--text);">${escapeHtml(t(item.specs, lang))}</p>
          </div>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'طريقة الفحص المخبري' : 'Testing Procedure'}</h2>
          <ol class="prose-list">
            ${item.testing.map((step) => `<li>${escapeHtml(t(step, lang))}</li>`).join('')}
          </ol>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'الأعطال الشائعة وعلامات التلف والاستبدال' : 'Faults, Damage Signs & Replacement'}</h2>
          <div class="grid-2">
            <div><strong style="font-size:0.86rem;">${lang === 'ar' ? 'الأعطال الشائعة' : 'Common Faults'}</strong><p class="card-desc">${escapeHtml(t(item.faults, lang))}</p></div>
            <div><strong style="font-size:0.86rem;">${lang === 'ar' ? 'علامات التلف البصري' : 'Damage Signs'}</strong><p class="card-desc">${escapeHtml(t(item.damageSigns, lang))}</p></div>
          </div>
          <div><strong style="font-size:0.86rem;">${lang === 'ar' ? 'قواعد الاستبدال الآمن' : 'Replacement Rules'}</strong><p class="card-desc">${escapeHtml(t(item.replacement, lang))}</p></div>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'التطبيقات ومثال عملي' : 'Applications & Practical Example'}</h2>
          <p class="card-desc" style="color:var(--text);">${escapeHtml(t(item.applications, lang))}</p>
          <div class="formula-bar">${escapeHtml(t(item.example, lang))}</div>
        </section>

        ${renderGallery(item.gallery, lang, lang === 'ar' ? 'معرض صور المكون والفحص الواقعي' : 'Component & Bench Photo Gallery')}
      </div>

      <aside class="stack">
        <div class="panel stack-sm">
          <h3 class="section-title">${lang === 'ar' ? 'الرمز القياسي' : 'Schematic Symbol'}</h3>
          <div class="stage-canvas" style="display:flex;justify-content:center;padding:28px;color:var(--accent);">
            ${renderComponentSymbol(item.symbol, 190)}
          </div>
          ${item.image ? `<div class="card-media"><img src="${item.image}" alt="${escapeHtml(t(item.name, lang))}" referrerpolicy="no-referrer" /></div>` : ''}
        </div>

        ${relLessons.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'دروس مرتبطة' : 'Related Lessons'}</h3>
            <div class="list-rows">
              ${relLessons.map((l) => `<a href="#academy/${escapeHtml(l.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(l.title, lang))}</span></a>`).join('')}
            </div>
          </div>
        ` : ''}

        ${relFaults.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'أعطال مرتبطة' : 'Related Faults'}</h3>
            <div class="list-rows">
              ${relFaults.map((f) => `<a href="#diagnostics/${escapeHtml(f.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(f.symptom, lang))}</span></a>`).join('')}
            </div>
          </div>
        ` : ''}

        ${relSch.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'مخططات تعليمية مرتبطة' : 'Related Schematics'}</h3>
            <div class="list-rows">
              ${relSch.map((s) => `<a href="#schematics/${escapeHtml(s.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(s.title, lang))}</span></a>`).join('')}
            </div>
          </div>
        ` : ''}

        ${relTools.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'أدوات الفحص الموصى بها' : 'Recommended Tools'}</h3>
            <div class="list-rows">
              ${relTools.map((tl) => `<a href="#tools/${escapeHtml(tl.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(tl.name, lang))}</span></a>`).join('')}
            </div>
          </div>
        ` : ''}
      </aside>
    </div>
  `;

  container.querySelector('#cmp-bookmark-btn')?.addEventListener('click', async () => {
    const added = await toggleBookmark({
      id: item.id,
      type: lang === 'ar' ? 'مكون' : 'Component',
      route: `#components/${item.id}`,
      titleAr: item.name.ar,
      titleEn: item.name.en
    });
    showToast(added ? (lang === 'ar' ? 'تمت الإضافة للمفضلة.' : 'Added to bookmarks.') : (lang === 'ar' ? 'تمت الإزالة من المفضلة.' : 'Removed from bookmarks.'), 'ok');
    renderComponentDetail(container, item, lang);
  });

  bindGalleryLightbox(container);
}
