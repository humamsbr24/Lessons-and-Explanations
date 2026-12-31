/* ELECTROFIX — Professional Document Reader (WebP + PDF.js)
   Single / Dual Page / Continuous Scroll modes, Night/Sepia/High Contrast filters,
   Zoom, Fit-Width/Fit-Page, Rotation, Fullscreen, Thumbnails, Outline, In-doc Search,
   Bookmarks, Page Notes, Colored Highlights, Download, Print, Keyboard Shortcuts. */
import { escapeHtml, t, showToast } from './utils.js';
import { icon } from './icons.js';
import {
  getDocumentById,
  getPdfBinary,
  loadPdfJs,
  downloadDocumentOriginal,
  openPdfInNewWindow,
  toggleDocumentFavorite
} from './document-manager.js';
import {
  getReadingProgress,
  saveReadingProgress,
  getPageBookmarks,
  togglePageBookmark,
  deletePageBookmark,
  getPageNotes,
  savePageNote,
  deletePageNote
} from './reading-progress.js';
import { searchInsideDocument } from './library-search.js';
import { createThumbnailStrip } from './thumbnails.js';
import { getSettings, saveSettings, idbGetAll, idbPut, idbDelete } from './storage.js';

let activeCleanup = null;

export function destroyActiveReader() {
  if (typeof activeCleanup === 'function') {
    activeCleanup();
    activeCleanup = null;
  }
}

export async function renderDocumentReader(root, { lang, docId, initialPage = null }) {
  destroyActiveReader();
  const ar = lang === 'ar';
  const doc = await getDocumentById(docId);

  if (!doc) {
    root.innerHTML = `<div class="empty-state"><p>${ar ? 'لم يتم العثور على المستند.' : 'Document not found.'}</p><a href="#library" class="btn btn-primary btn-sm">${ar ? 'المكتبة' : 'Library'}</a></div>`;
    return;
  }

  const [prefs, savedProgress] = await Promise.all([
    getSettings(),
    getReadingProgress(doc.id)
  ]);

  let currentPage = initialPage ? Math.max(1, Number(initialPage)) : (savedProgress?.lastPage || 1);
  let totalPages = doc.type === 'webp' ? (doc.pages?.length || 1) : (doc.pageCount || 1);
  let viewMode = 'single'; // 'single' | 'dual' | 'continuous'
  let zoomMode = 'fit-width';
  let zoomScale = 1.15;
  let rotation = 0;
  let comfortMode = prefs.readerComfort || 'default'; // default | night | sepia | contrast
  let drawerOpen = window.innerWidth >= 1024;
  let activeTab = 'thumbs';
  let pdfDoc = null;
  let pdfLoadingTask = null;
  let pdfOutline = [];
  let renderTask = null;
  let thumbCtrl = null;
  let scrollObserver = null;
  let scrollSaveTimer = null;
  let isFav = !!doc.favorite;
  let disposed = false;

  const docTitle = t(doc.title, lang);
  const backHref = doc.sectionId ? `#library/section/${encodeURIComponent(doc.sectionId)}` : '#library';

  root.innerHTML = `
    <div class="reader-shell" id="reader-shell" data-comfort="${escapeHtml(comfortMode)}">
      <header class="reader-toolbar" role="toolbar">
        <div class="reader-toolbar-group">
          <a href="${backHref}" class="icon-btn" title="${ar ? 'العودة' : 'Back'}">${icon(ar ? 'chevronRight' : 'chevronLeft', 18)}</a>
          <button type="button" class="icon-btn" id="rdr-drawer-btn" title="${ar ? 'القائمة الجانبية' : 'Drawer'}" aria-expanded="${drawerOpen}">${icon('collapse', 18)}</button>
          <div class="reader-doc-heading">
            <h1 class="reader-doc-title">${escapeHtml(docTitle)}</h1>
            <span class="reader-doc-meta">${doc.type.toUpperCase()} · ${doc.source === 'local' ? (ar ? 'ملف محلي' : 'Local PDF') : (ar ? 'مرجع المكتبة' : 'Library Book')}</span>
          </div>
        </div>

        <div class="reader-toolbar-group reader-page-controls">
          <button type="button" class="icon-btn" id="rdr-prev" title="${ar ? 'السابقة' : 'Prev'}">${icon(ar ? 'chevronRight' : 'chevronLeft', 18)}</button>
          <div class="reader-page-input-wrap">
            <input type="number" class="input reader-page-input mono" id="rdr-page-num" min="1" max="${totalPages}" value="${currentPage}" />
            <span class="reader-page-total mono">/ <span id="rdr-total">${totalPages}</span></span>
          </div>
          <button type="button" class="icon-btn" id="rdr-next" title="${ar ? 'التالية' : 'Next'}">${icon(ar ? 'chevronLeft' : 'chevronRight', 18)}</button>
        </div>

        <div class="reader-toolbar-group reader-action-controls">
          <button type="button" class="icon-btn is-active" data-rmode="single" title="${ar ? 'صفحة مفردة' : 'Single page'}">${icon('fileImage', 16)}</button>
          <button type="button" class="icon-btn" data-rmode="dual" title="${ar ? 'عرض صفحتين' : 'Dual page'}">${icon('columns', 16)}</button>
          <button type="button" class="icon-btn" data-rmode="continuous" title="${ar ? 'تمرير مستمر' : 'Continuous scroll'}">${icon('scroll', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-zoom-out" title="${ar ? 'تصغير' : 'Zoom out'}">${icon('zoomOut', 16)}</button>
          <span class="reader-zoom-pct mono" id="rdr-zoom-pct">100%</span>
          <button type="button" class="icon-btn" id="rdr-zoom-in" title="${ar ? 'تكبير' : 'Zoom in'}">${icon('zoomIn', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-fit-width" title="${ar ? 'ملاءمة العرض' : 'Fit width'}">${icon('fitWidth', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-fit-page" title="${ar ? 'ملاءمة الصفحة' : 'Fit page'}">${icon('fitPage', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-rotate" title="${ar ? 'تدوير' : 'Rotate'}">${icon('rotate', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-comfort" title="${ar ? 'الوضع الليلي / سيبيا / تباين' : 'Night / Sepia / Contrast'}">${icon('moon', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-bookmark-page" title="${ar ? 'إشارة مرجعية' : 'Bookmark page'}">${icon('bookmark', 16)}</button>
          <button type="button" class="icon-btn ${isFav ? 'is-fav' : ''}" id="rdr-fav-doc" title="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-download" title="${ar ? 'تحميل' : 'Download'}">${icon('download', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-print" title="${ar ? 'طباعة' : 'Print'}">${icon('printer', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-external" title="${ar ? 'نافذة مستقلة' : 'New window'}">${icon('external', 16)}</button>
          <button type="button" class="icon-btn" id="rdr-fullscreen" title="${ar ? 'ملء الشاشة' : 'Fullscreen'}">${icon('maximize', 16)}</button>
        </div>
      </header>

      <div class="reader-progress-bar"><div class="reader-progress-fill" id="rdr-progress-fill" style="width:${Math.round((currentPage / totalPages) * 100)}%"></div></div>

      <div class="reader-body ${drawerOpen ? 'is-drawer-open' : ''}" id="reader-body">
        <aside class="reader-drawer" id="reader-drawer">
          <div class="reader-drawer-tabs rdr-tabs-6" role="tablist">
            <button type="button" class="rdr-tab is-active" data-rtab="thumbs">${icon('grid', 14)}<span>${ar ? 'صفحات' : 'Pages'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="search">${icon('search', 14)}<span>${ar ? 'بحث' : 'Search'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="outline">${icon('list', 14)}<span>${ar ? 'فهرس' : 'TOC'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="bookmarks">${icon('bookmark', 14)}<span>${ar ? 'علامات' : 'Marks'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="notes">${icon('note', 14)}<span>${ar ? 'ملاحظات' : 'Notes'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="highlights">${icon('highlighter', 14)}<span>${ar ? 'تظليل' : 'Quotes'}</span></button>
          </div>
          <div class="reader-drawer-panel" id="rdr-panel-thumbs"></div>
          <div class="reader-drawer-panel" id="rdr-panel-search" hidden>
            <div class="stack-sm">
              <input type="search" class="input" id="rdr-search-input" placeholder="${ar ? 'بحث داخل المستند...' : 'Search document...'}" />
              <div id="rdr-search-results" class="stack-sm"><p class="card-desc">${ar ? 'اكتب حرفين على الأقل.' : 'Type 2+ chars.'}</p></div>
            </div>
          </div>
          <div class="reader-drawer-panel" id="rdr-panel-outline" hidden></div>
          <div class="reader-drawer-panel" id="rdr-panel-bookmarks" hidden></div>
          <div class="reader-drawer-panel" id="rdr-panel-notes" hidden></div>
          <div class="reader-drawer-panel" id="rdr-panel-highlights" hidden></div>
        </aside>

        <section class="reader-stage" id="reader-stage" tabindex="0">
          <div class="reader-loading" id="reader-loading">${ar ? 'جارٍ تحميل الصفحة...' : 'Loading page...'}</div>
          <div class="reader-viewport" id="reader-viewport"></div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => root.querySelector(`#${id}`);
  const shell = $('reader-shell');
  const stage = $('reader-stage');
  const viewport = $('reader-viewport');
  const loading = $('reader-loading');
  const pageInput = $('rdr-page-num');
  const totalEl = $('rdr-total');
  const zoomPctEl = $('rdr-zoom-pct');
  const progFill = $('rdr-progress-fill');

  const setProgressUI = () => {
    const pct = Math.round((currentPage / Math.max(1, totalPages)) * 100);
    if (progFill) progFill.style.width = `${pct}%`;
    if (pageInput) { pageInput.max = String(totalPages); pageInput.value = String(currentPage); }
    if (totalEl) totalEl.textContent = String(totalPages);
    if ($('rdr-prev')) $('rdr-prev').disabled = currentPage <= 1;
    if ($('rdr-next')) $('rdr-next').disabled = currentPage >= totalPages;
    if (thumbCtrl) thumbCtrl.setActive(currentPage);
  };

  const refreshBookmarkBtn = async () => {
    const marks = await getPageBookmarks(doc.id);
    $('rdr-bookmark-page')?.classList.toggle('is-active', marks.some((m) => m.page === currentPage));
  };

  const renderSinglePdfInto = async (pNum, canvas, maxW) => {
    if (!pdfDoc || !canvas) return;
    const page = await pdfDoc.getPage(pNum);
    const unscaled = page.getViewport({ scale: 1, rotation });
    const stageH = Math.max(300, (stage?.clientHeight || 640) - 48);
    let scale = zoomScale;
    if (zoomMode === 'fit-width') scale = Math.min(2.6, maxW / unscaled.width);
    else if (zoomMode === 'fit-page') scale = Math.min(2.6, maxW / unscaled.width, stageH / unscaled.height);
    if (viewMode === 'single') zoomScale = scale;
    if (zoomPctEl) zoomPctEl.textContent = `${Math.round(scale * 100)}%`;

    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const vp = page.getViewport({ scale: scale * dpr, rotation });
    const cssVp = page.getViewport({ scale, rotation });
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    canvas.style.width = `${Math.round(cssVp.width)}px`;
    canvas.style.height = `${Math.round(cssVp.height)}px`;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      const task = page.render({ canvasContext: ctx, viewport: vp });
      if (viewMode !== 'continuous') renderTask = task;
      await task.promise;
    }
  };

  const renderContinuousMode = async () => {
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    viewport.className = 'reader-viewport is-continuous';
    const stageW = Math.max(260, (stage?.clientWidth || 860) - 48);
    viewport.innerHTML = Array.from({ length: totalPages }, (_, idx) => {
      const p = idx + 1;
      return `<div class="reader-cont-slot" data-cont-page="${p}">
        <span class="reader-cont-label mono">${ar ? `صفحة ${p}` : `Page ${p}`}</span>
        ${doc.type === 'webp'
          ? `<img class="reader-page-img" data-webp-src="./assets/library/p${doc.pages[idx]}.webp" alt="${escapeHtml(docTitle)} ${p}" style="width:${Math.min(stageW, 920)}px;" loading="lazy" />`
          : `<canvas class="reader-page-canvas" data-pdf-cont="${p}" width="600" height="800"></canvas>`}
      </div>`;
    }).join('');
    if (loading) loading.hidden = true;

    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    const rendered = new Set();
    scrollObserver = new IntersectionObserver((entries) => {
      for (const entry of entries) {
        if (!entry.isIntersecting) continue;
        const slot = entry.target;
        const p = Number(slot.getAttribute('data-cont-page'));
        if (doc.type === 'webp') {
          const img = slot.querySelector('img[data-webp-src]');
          if (img && !img.getAttribute('src')) img.src = img.getAttribute('data-webp-src');
        } else if (pdfDoc && !rendered.has(p)) {
          rendered.add(p);
          const canvas = slot.querySelector('canvas');
          renderSinglePdfInto(p, canvas, Math.min(stageW, 960)).catch(() => { rendered.delete(p); });
        }
        currentPage = p;
        setProgressUI();
        clearTimeout(scrollSaveTimer);
        scrollSaveTimer = setTimeout(() => {
          if (!disposed) {
            saveReadingProgress({ docId: doc.id, sectionId: doc.sectionId, lastPage: currentPage, totalPages, docTitleAr: doc.title.ar, docTitleEn: doc.title.en });
          }
        }, 350);
      }
    }, { root: stage, rootMargin: '300px 0px', threshold: 0.1 });

    viewport.querySelectorAll('.reader-cont-slot').forEach((s) => scrollObserver.observe(s));
    const targetSlot = viewport.querySelector(`[data-cont-page="${currentPage}"]`);
    if (targetSlot) targetSlot.scrollIntoView({ block: 'start', behavior: 'auto' });
  };

  const renderPage = async (pageNum, { firstOpen = false } = {}) => {
    if (disposed) return;
    currentPage = Math.min(Math.max(1, Number(pageNum) || 1), totalPages);
    setProgressUI();

    if (viewMode === 'continuous') {
      const slot = viewport.querySelector(`[data-cont-page="${currentPage}"]`);
      if (slot) slot.scrollIntoView({ block: 'start', behavior: 'smooth' });
      else await renderContinuousMode();
      await refreshBookmarkBtn();
      return;
    }

    clearTimeout(scrollSaveTimer);
    scrollSaveTimer = null;
    if (scrollObserver) { scrollObserver.disconnect(); scrollObserver = null; }
    if (loading) loading.hidden = false;

    const pagesToRender = viewMode === 'dual' && currentPage + 1 <= totalPages
      ? [currentPage, currentPage + 1]
      : [currentPage];

    viewport.className = `reader-viewport ${viewMode === 'dual' ? 'is-dual' : 'is-single'}`;
    const availW = Math.max(240, (stage?.clientWidth || 880) - 48);
    const perPageW = pagesToRender.length === 2 ? Math.max(200, (availW - 18) / 2) : availW;

    if (doc.type === 'webp') {
      viewport.innerHTML = pagesToRender.map((p) => {
        const real = doc.pages[p - 1];
        return `<img class="reader-page-img" src="./assets/library/p${real}.webp" alt="${escapeHtml(docTitle)} ${p}" style="${rotation ? `transform:rotate(${rotation}deg);` : ''}${zoomMode === 'manual' ? `width:${Math.round(900 * zoomScale)}px;` : `max-width:${Math.round(perPageW)}px;`}" />`;
      }).join('');
      if (loading) loading.hidden = true;
      if (zoomPctEl) zoomPctEl.textContent = `${Math.round(zoomScale * 100)}%`;
    } else if (pdfDoc) {
      viewport.innerHTML = pagesToRender.map((p) => `<canvas class="reader-page-canvas" data-cv-p="${p}"></canvas>`).join('');
      try {
        if (renderTask) { try { renderTask.cancel(); } catch { /* ignore */ } renderTask = null; }
        for (const p of pagesToRender) {
          const cv = viewport.querySelector(`[data-cv-p="${p}"]`);
          await renderSinglePdfInto(p, cv, perPageW);
        }
        if (loading) loading.hidden = true;
      } catch (err) {
        if (err?.name !== 'RenderingCancelledException' && loading) {
          loading.hidden = false;
          loading.textContent = ar ? 'تعذّر عرض الصفحة.' : 'Failed to render page.';
        }
      }
    }

    if (stage) stage.scrollTop = 0;
    await saveReadingProgress({
      docId: doc.id,
      sectionId: doc.sectionId,
      lastPage: currentPage,
      totalPages,
      incrementOpen: firstOpen,
      docTitleAr: doc.title.ar,
      docTitleEn: doc.title.en
    });
    await refreshBookmarkBtn();
    if (activeTab === 'notes') renderNotesTab();
    if (activeTab === 'highlights') renderHighlightsTab();
  };

  const renderBookmarksTab = async () => {
    const panel = $('rdr-panel-bookmarks');
    if (!panel) return;
    const marks = await getPageBookmarks(doc.id);
    panel.innerHTML = `<div class="stack-sm">
      <button type="button" class="btn btn-primary btn-sm" id="rdr-add-mark-inline">${icon('bookmark', 14)} ${ar ? `علامة للصفحة ${currentPage}` : `Mark p.${currentPage}`}</button>
      ${marks.length ? `<div class="list-rows">${marks.map((m) => `<div class="list-row" style="padding:8px 10px;"><button type="button" class="rdr-jump-btn" data-jump-page="${m.page}"><span class="mono">${ar ? `ص ${m.page}` : `p.${m.page}`}</span><span class="list-row-sub">${escapeHtml(m.label || '')}</span></button><button type="button" class="icon-btn" data-del-mark="${escapeHtml(m.id)}" style="width:28px;height:28px;">${icon('trash', 13)}</button></div>`).join('')}</div>` : `<p class="card-desc">${ar ? 'لا توجد إشارات بعد.' : 'No bookmarks yet.'}</p>`}
    </div>`;
    panel.querySelector('#rdr-add-mark-inline')?.addEventListener('click', async () => {
      await togglePageBookmark({ docId: doc.id, sectionId: doc.sectionId, page: currentPage, label: `${docTitle} — p.${currentPage}`, docTitleAr: doc.title.ar, docTitleEn: doc.title.en });
      await refreshBookmarkBtn();
      renderBookmarksTab();
    });
    panel.querySelectorAll('[data-jump-page]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-jump-page')))));
    panel.querySelectorAll('[data-del-mark]').forEach((b) => b.addEventListener('click', async () => { await deletePageBookmark(b.getAttribute('data-del-mark')); await refreshBookmarkBtn(); renderBookmarksTab(); }));
  };

  const renderNotesTab = async () => {
    const panel = $('rdr-panel-notes');
    if (!panel) return;
    const notes = await getPageNotes(doc.id);
    panel.innerHTML = `<div class="stack-sm">
      <textarea class="textarea" id="rdr-note-text" style="min-height:76px;" placeholder="${ar ? `ملاحظة للصفحة ${currentPage}...` : `Note for page ${currentPage}...`}"></textarea>
      <button type="button" class="btn btn-primary btn-sm" id="rdr-save-note-btn">${ar ? 'حفظ الملاحظة' : 'Save Note'}</button>
      ${notes.map((n) => `<div class="panel-subtle stack-sm" style="padding:8px 10px;gap:4px;"><div class="row-wrap" style="justify-content:space-between;"><button type="button" class="rdr-jump-btn" data-jump-note-page="${n.page}"><span class="mono" style="color:var(--accent);">${ar ? `ص ${n.page}` : `p.${n.page}`}</span></button><button type="button" class="icon-btn" data-del-pnote="${escapeHtml(n.id)}" style="width:26px;height:26px;">${icon('trash', 12)}</button></div><p style="font-size:0.82rem;white-space:pre-wrap;color:var(--text-secondary);">${escapeHtml(n.body)}</p></div>`).join('')}
    </div>`;
    panel.querySelector('#rdr-save-note-btn')?.addEventListener('click', async () => {
      const body = (panel.querySelector('#rdr-note-text')?.value || '').trim();
      if (!body) return;
      await savePageNote({ docId: doc.id, sectionId: doc.sectionId, page: currentPage, body, docTitleAr: doc.title.ar, docTitleEn: doc.title.en });
      renderNotesTab();
    });
    panel.querySelectorAll('[data-jump-note-page]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-jump-note-page')))));
    panel.querySelectorAll('[data-del-pnote]').forEach((b) => b.addEventListener('click', async () => { await deletePageNote(b.getAttribute('data-del-pnote')); renderNotesTab(); }));
  };

  const renderHighlightsTab = async () => {
    const panel = $('rdr-panel-highlights');
    if (!panel) return;
    const all = await idbGetAll('highlights');
    const items = all.filter((h) => h.docId === doc.id).sort((a, b) => a.page - b.page);
    panel.innerHTML = `<div class="stack-sm">
      <div class="field">
        <label class="field-label" for="hl-quote">${ar ? `اقتباس / تظليل من صفحة ${currentPage}` : `Highlight quote from p.${currentPage}`}</label>
        <textarea class="textarea" id="hl-quote" style="min-height:66px;" placeholder="${ar ? 'الصق النص المهم من الصفحة...' : 'Paste key text from this page...'}"></textarea>
      </div>
      <div class="row-wrap" style="gap:6px;">
        <select class="select" id="hl-color" style="flex:1;min-height:36px;">
          <option value="amber">${ar ? 'أصفر دافئ' : 'Amber'}</option>
          <option value="cyan">${ar ? 'سماوي تقني' : 'Cyan'}</option>
          <option value="green">${ar ? 'أخضر هادئ' : 'Green'}</option>
          <option value="rose">${ar ? 'وردي تنبيهي' : 'Rose'}</option>
        </select>
        <button type="button" class="btn btn-primary btn-sm" id="hl-save-btn">${icon('highlighter', 14)} ${ar ? 'حفظ' : 'Save'}</button>
      </div>
      ${items.length ? items.map((h) => {
        const safeColor = ['amber', 'cyan', 'green', 'rose'].includes(h.color) ? h.color : 'amber';
        return `
        <div class="hl-card hl-${safeColor}">
          <div class="row-wrap" style="justify-content:space-between;">
            <button type="button" class="rdr-jump-btn" data-hl-jump="${h.page}"><span class="mono" style="font-weight:600;">${ar ? `ص ${h.page}` : `p.${h.page}`}</span></button>
            <button type="button" class="icon-btn" data-hl-del="${escapeHtml(h.id)}" style="width:26px;height:26px;">${icon('trash', 12)}</button>
          </div>
          <p style="font-size:0.83rem;white-space:pre-wrap;">${escapeHtml(h.text)}</p>
        </div>`;
      }).join('') : `<p class="card-desc">${ar ? 'لا توجد تظليلات محفوظة لهذا المستند.' : 'No highlights saved yet.'}</p>`}
    </div>`;
    panel.querySelector('#hl-save-btn')?.addEventListener('click', async () => {
      const text = (panel.querySelector('#hl-quote')?.value || '').trim();
      const color = panel.querySelector('#hl-color')?.value || 'amber';
      if (!text) return;
      await idbPut('highlights', {
        id: `hl-${doc.id}-${Date.now()}`,
        docId: doc.id,
        docTitleAr: doc.title.ar,
        docTitleEn: doc.title.en,
        page: currentPage,
        color,
        text,
        route: `#library/doc/${encodeURIComponent(doc.id)}?page=${currentPage}`,
        createdAt: Date.now()
      });
      showToast(ar ? 'تم حفظ التظليل.' : 'Highlight saved.', 'ok');
      renderHighlightsTab();
    });
    panel.querySelectorAll('[data-hl-jump]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-hl-jump')))));
    panel.querySelectorAll('[data-hl-del]').forEach((b) => b.addEventListener('click', async () => { await idbDelete('highlights', b.getAttribute('data-hl-del')); renderHighlightsTab(); }));
  };

  const renderOutlineTab = () => {
    const panel = $('rdr-panel-outline');
    if (!panel) return;
    if (pdfOutline?.length) {
      const build = (items, depth = 0) => items.map((item) => `<button type="button" class="rdr-outline-item" style="padding-inline-start:${10 + depth * 12}px;" data-outline-page="${item.page || ''}"><span>${escapeHtml(item.title)}</span>${item.page ? `<span class="mono">${item.page}</span>` : ''}</button>${item.items?.length ? build(item.items, depth + 1) : ''}`).join('');
      panel.innerHTML = `<div class="stack-sm" style="gap:2px;">${build(pdfOutline)}</div>`;
      panel.querySelectorAll('[data-outline-page]').forEach((b) => b.addEventListener('click', () => { const p = Number(b.getAttribute('data-outline-page')); if (p) renderPage(p); }));
    } else {
      panel.innerHTML = `<p class="card-desc">${ar ? 'لا يوجد فهرس مضمّن. استخدم الصفحات أو البحث.' : 'No embedded TOC available.'}</p>`;
    }
  };

  const disposePdfResources = () => {
    try { pdfDoc?.cleanup?.(); } catch { /* ignore */ }
    try { pdfLoadingTask?.destroy?.(); } catch { /* ignore */ }
    pdfDoc = null;
    pdfLoadingTask = null;
  };

  let sTimer = null;
  let onKeyDown = null;
  activeCleanup = () => {
    disposed = true;
    clearTimeout(sTimer);
    clearTimeout(scrollSaveTimer);
    if (onKeyDown) document.removeEventListener('keydown', onKeyDown);
    if (scrollObserver) scrollObserver.disconnect();
    if (renderTask) { try { renderTask.cancel(); } catch { /* ignore */ } }
    if (thumbCtrl) thumbCtrl.destroy();
    disposePdfResources();
  };

  if (doc.type === 'pdf') {
    try {
      const buffer = await getPdfBinary(doc.id);
      if (disposed) return;
      if (!buffer) {
        if (loading) loading.textContent = ar ? 'لم يتم العثور على ملف PDF محلياً في IndexedDB.' : 'Local PDF binary not found.';
        return;
      }
      const pdfjs = await loadPdfJs();
      if (disposed) return;
      pdfLoadingTask = pdfjs.getDocument({
        data: new Uint8Array(buffer.slice(0)),
        cMapUrl: './vendor/pdfjs/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: './vendor/pdfjs/standard_fonts/'
      });
      const loaded = await pdfLoadingTask.promise;
      if (disposed) {
        try { loaded?.cleanup?.(); } catch { /* ignore */ }
        try { pdfLoadingTask?.destroy?.(); } catch { /* ignore */ }
        pdfLoadingTask = null;
        return;
      }
      pdfDoc = loaded;
      totalPages = pdfDoc.numPages || totalPages;
      const totalEl = $('rdr-total');
      if (totalEl) totalEl.textContent = String(totalPages);
      if (pageInput) pageInput.max = String(totalPages);
      setProgressUI();
      try {
        const raw = await pdfDoc.getOutline();
        if (Array.isArray(raw) && raw.length) {
          const resolveNodes = async (nodes) => {
            const out = [];
            for (const n of nodes.slice(0, 60)) {
              let pageNum = null;
              try {
                if (n.dest) {
                  const dest = typeof n.dest === 'string' ? await pdfDoc.getDestination(n.dest) : n.dest;
                  if (Array.isArray(dest) && dest[0]) pageNum = (await pdfDoc.getPageIndex(dest[0])) + 1;
                }
              } catch { /* ignore */ }
              out.push({ title: n.title || '—', page: pageNum, items: Array.isArray(n.items) && n.items.length ? await resolveNodes(n.items) : [] });
            }
            return out;
          };
          pdfOutline = await resolveNodes(raw);
        }
      } catch { pdfOutline = []; }
    } catch (err) {
      if (loading) loading.textContent = String(err?.message || err);
      return;
    }
  }

  thumbCtrl = createThumbnailStrip({
    container: $('rdr-panel-thumbs'),
    doc,
    pdfDoc,
    currentPage,
    lang,
    onSelectPage: (p) => { renderPage(p); if (window.innerWidth < 768) { drawerOpen = false; $('reader-body')?.classList.remove('is-drawer-open'); } }
  });

  renderOutlineTab();
  await renderPage(currentPage, { firstOpen: true });

  root.querySelectorAll('[data-rmode]').forEach((btn) => btn.addEventListener('click', () => {
    viewMode = btn.getAttribute('data-rmode');
    root.querySelectorAll('[data-rmode]').forEach((b) => b.classList.toggle('is-active', b === btn));
    if (viewMode === 'continuous') renderContinuousMode();
    else renderPage(currentPage);
  }));
  $('rdr-drawer-btn')?.addEventListener('click', () => {
    drawerOpen = !drawerOpen;
    $('reader-body')?.classList.toggle('is-drawer-open', drawerOpen);
  });
  $('rdr-prev')?.addEventListener('click', () => renderPage(currentPage - (viewMode === 'dual' ? 2 : 1)));
  $('rdr-next')?.addEventListener('click', () => renderPage(currentPage + (viewMode === 'dual' ? 2 : 1)));
  pageInput?.addEventListener('change', (e) => renderPage(Number(e.target.value)));
  $('rdr-zoom-in')?.addEventListener('click', () => { zoomMode = 'manual'; zoomScale = Math.min(3, zoomScale + 0.2); renderPage(currentPage); });
  $('rdr-zoom-out')?.addEventListener('click', () => { zoomMode = 'manual'; zoomScale = Math.max(0.4, zoomScale - 0.2); renderPage(currentPage); });
  $('rdr-fit-width')?.addEventListener('click', () => { zoomMode = 'fit-width'; renderPage(currentPage); });
  $('rdr-fit-page')?.addEventListener('click', () => { zoomMode = 'fit-page'; renderPage(currentPage); });
  $('rdr-rotate')?.addEventListener('click', () => { rotation = (rotation + 90) % 360; renderPage(currentPage); });
  $('rdr-comfort')?.addEventListener('click', async () => {
    const modes = ['default', 'night', 'sepia', 'contrast'];
    comfortMode = modes[(modes.indexOf(comfortMode) + 1) % modes.length];
    shell?.setAttribute('data-comfort', comfortMode);
    await saveSettings({ readerComfort: comfortMode });
    showToast({ default: ar ? 'الوضع الافتراضي' : 'Default', night: ar ? 'الوضع الليلي' : 'Night Mode', sepia: ar ? 'وضع سيبيا الدافئ' : 'Sepia', contrast: ar ? 'تباين عالٍ' : 'High Contrast' }[comfortMode], 'info');
  });
  $('rdr-bookmark-page')?.addEventListener('click', async () => {
    await togglePageBookmark({ docId: doc.id, sectionId: doc.sectionId, page: currentPage, label: `${docTitle} — p.${currentPage}`, docTitleAr: doc.title.ar, docTitleEn: doc.title.en });
    await refreshBookmarkBtn();
    if (activeTab === 'bookmarks') renderBookmarksTab();
  });
  $('rdr-fav-doc')?.addEventListener('click', async () => {
    isFav = await toggleDocumentFavorite(doc.id);
    $('rdr-fav-doc')?.classList.toggle('is-fav', isFav);
  });
  $('rdr-download')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') { try { await downloadDocumentOriginal(doc.id); } catch (err) { showToast(String(err?.message || err), 'error'); } }
    else {
      const a = document.createElement('a');
      a.href = `./assets/library/p${doc.pages[currentPage - 1]}.webp`;
      a.download = `${doc.id}-p${currentPage}.webp`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });
  $('rdr-print')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') { try { await openPdfInNewWindow(doc.id); } catch { window.print(); } }
    else window.print();
  });
  $('rdr-external')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') { try { await openPdfInNewWindow(doc.id); } catch (err) { showToast(String(err?.message || err), 'error'); } }
    else { const a = document.createElement('a'); a.href = `./assets/library/p${doc.pages[currentPage - 1]}.webp`; a.target = '_blank'; a.rel = 'noopener noreferrer'; a.click(); }
  });
  $('rdr-fullscreen')?.addEventListener('click', () => {
    if (!document.fullscreenElement) shell?.requestFullscreen?.().catch(() => {});
    else document.exitFullscreen?.().catch(() => {});
  });

  root.querySelectorAll('[data-rtab]').forEach((btn) => btn.addEventListener('click', () => {
    activeTab = btn.getAttribute('data-rtab');
    root.querySelectorAll('[data-rtab]').forEach((b) => b.classList.toggle('is-active', b === btn));
    ['thumbs', 'search', 'outline', 'bookmarks', 'notes', 'highlights'].forEach((n) => { const p = $(`rdr-panel-${n}`); if (p) p.hidden = n !== activeTab; });
    if (activeTab === 'bookmarks') renderBookmarksTab();
    if (activeTab === 'notes') renderNotesTab();
    if (activeTab === 'outline') renderOutlineTab();
    if (activeTab === 'highlights') renderHighlightsTab();
  }));

  $('rdr-search-input')?.addEventListener('input', (e) => {
    clearTimeout(sTimer);
    const val = e.target.value;
    sTimer = setTimeout(async () => {
      const out = $('rdr-search-results');
      if (!out) return;
      if (val.trim().length < 2) { out.innerHTML = `<p class="card-desc">${ar ? 'اكتب حرفين على الأقل.' : 'Type 2+ chars.'}</p>`; return; }
      const hits = await searchInsideDocument(doc, val, 40);
      out.innerHTML = hits.length
        ? `<div class="list-rows">${hits.map((h) => `<button type="button" class="list-row rdr-search-hit" data-hit-page="${h.page}"><div class="list-row-main"><span class="mono" style="color:var(--accent);font-size:0.76rem;">${ar ? `ص ${h.page}` : `p.${h.page}`}</span><span class="list-row-sub">${escapeHtml(h.snippet)}</span></div></button>`).join('')}</div>`
        : `<p class="card-desc">${ar ? 'لا توجد نتائج.' : 'No matches.'}</p>`;
      out.querySelectorAll('[data-hit-page]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-hit-page')))));
    }, 180);
  });

  onKeyDown = (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    const step = viewMode === 'dual' ? 2 : 1;
    if (e.key === 'ArrowRight') renderPage(ar ? currentPage - step : currentPage + step);
    else if (e.key === 'ArrowLeft') renderPage(ar ? currentPage + step : currentPage - step);
    else if (e.key === '+' || e.key === '=') { zoomMode = 'manual'; zoomScale = Math.min(3, zoomScale + 0.15); renderPage(currentPage); }
    else if (e.key === '-') { zoomMode = 'manual'; zoomScale = Math.max(0.4, zoomScale - 0.15); renderPage(currentPage); }
    else if (e.key.toLowerCase() === 'f') { if (!document.fullscreenElement) shell?.requestFullscreen?.().catch(() => {}); else document.exitFullscreen?.().catch(() => {}); }
  };
  document.addEventListener('keydown', onKeyDown);
}
