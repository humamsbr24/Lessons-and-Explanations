/* ELECTROFIX — Unified Professional Document Reader (WebP Pages + Real PDF.js Viewer)
   Supports lazy page rendering, zoom, fit-width/fit-page, rotation, reading comfort modes,
   fullscreen, download original, print, open in new window, thumbnails, PDF outline/TOC,
   page bookmarks, page notes, live in-document search, and keyboard shortcuts. */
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
import { getSettings, saveSettings } from './storage.js';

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
    root.innerHTML = `
      <div class="empty-state">
        <p>${ar ? 'لم يتم العثور على المستند المطلوب.' : 'Requested document was not found.'}</p>
        <a href="#library" class="btn btn-primary btn-sm">${ar ? 'العودة إلى المكتبة' : 'Back to Library'}</a>
      </div>`;
    return;
  }

  const [prefs, savedProgress] = await Promise.all([
    getSettings(),
    getReadingProgress(doc.id)
  ]);

  let currentPage = initialPage
    ? Math.max(1, Number(initialPage))
    : (savedProgress?.lastPage || 1);
  let totalPages = doc.type === 'webp' ? (doc.pages?.length || 1) : (doc.pageCount || 1);
  let zoomMode = 'fit-width'; // 'fit-width' | 'fit-page' | 'manual'
  let zoomScale = 1.15;
  let rotation = 0;
  let comfortMode = prefs.readerComfort || 'default'; // 'default' | 'sepia' | 'contrast'
  let drawerOpen = window.innerWidth >= 1024;
  let activeTab = 'thumbs'; // 'thumbs' | 'outline' | 'bookmarks' | 'notes' | 'search'
  let pdfDoc = null;
  let pdfOutline = [];
  let renderTask = null;
  let thumbCtrl = null;
  let isFav = !!doc.favorite;
  let disposed = false;

  const docTitle = t(doc.title, lang);
  const backHref = doc.sectionId ? `#library/section/${encodeURIComponent(doc.sectionId)}` : '#library';

  root.innerHTML = `
    <div class="reader-shell" id="reader-shell" data-comfort="${escapeHtml(comfortMode)}">
      <header class="reader-toolbar" role="toolbar" aria-label="${ar ? 'أدوات القارئ' : 'Reader toolbar'}">
        <div class="reader-toolbar-group">
          <a href="${backHref}" class="icon-btn" title="${ar ? 'العودة' : 'Back'}" aria-label="${ar ? 'العودة' : 'Back'}">
            ${icon(ar ? 'chevronRight' : 'chevronLeft', 18)}
          </a>
          <button type="button" class="icon-btn" id="rdr-drawer-btn" title="${ar ? 'إظهار/إخفاء اللوحة الجانبية' : 'Toggle sidebar'}" aria-label="${ar ? 'اللوحة الجانبية' : 'Toggle drawer'}" aria-expanded="${drawerOpen}">
            ${icon('collapse', 18)}
          </button>
          <div class="reader-doc-heading">
            <h1 class="reader-doc-title" title="${escapeHtml(docTitle)}">${escapeHtml(docTitle)}</h1>
            <span class="reader-doc-meta">
              ${doc.type === 'pdf' ? 'PDF' : 'WebP'} · ${doc.source === 'local' ? (ar ? 'ملف محلي' : 'Local File') : (ar ? 'مرجع المكتبة' : 'Library Reference')}
            </span>
          </div>
        </div>

        <div class="reader-toolbar-group reader-page-controls">
          <button type="button" class="icon-btn" id="rdr-prev" title="${ar ? 'الصفحة السابقة' : 'Previous page'}" aria-label="${ar ? 'الصفحة السابقة' : 'Previous page'}">
            ${icon(ar ? 'chevronRight' : 'chevronLeft', 18)}
          </button>
          <div class="reader-page-input-wrap">
            <input type="number" class="input reader-page-input mono" id="rdr-page-num" min="1" max="${totalPages}" value="${currentPage}" aria-label="${ar ? 'رقم الصفحة' : 'Page number'}" />
            <span class="reader-page-total mono">/ <span id="rdr-total">${totalPages}</span></span>
          </div>
          <button type="button" class="icon-btn" id="rdr-next" title="${ar ? 'الصفحة التالية' : 'Next page'}" aria-label="${ar ? 'الصفحة التالية' : 'Next page'}">
            ${icon(ar ? 'chevronLeft' : 'chevronRight', 18)}
          </button>
        </div>

        <div class="reader-toolbar-group reader-action-controls">
          <button type="button" class="icon-btn" id="rdr-zoom-out" title="${ar ? 'تصغير' : 'Zoom out'}" aria-label="${ar ? 'تصغير' : 'Zoom out'}">${icon('zoomOut', 17)}</button>
          <span class="reader-zoom-pct mono" id="rdr-zoom-pct">100%</span>
          <button type="button" class="icon-btn" id="rdr-zoom-in" title="${ar ? 'تكبير' : 'Zoom in'}" aria-label="${ar ? 'تكبير' : 'Zoom in'}">${icon('zoomIn', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-fit-width" title="${ar ? 'ملاءمة العرض' : 'Fit width'}" aria-label="${ar ? 'ملاءمة العرض' : 'Fit width'}">${icon('fitWidth', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-fit-page" title="${ar ? 'ملاءمة الصفحة' : 'Fit page'}" aria-label="${ar ? 'ملاءمة الصفحة' : 'Fit page'}">${icon('fitPage', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-rotate" title="${ar ? 'تدوير 90°' : 'Rotate 90°'}" aria-label="${ar ? 'تدوير 90 درجة' : 'Rotate 90 degrees'}">${icon('rotate', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-comfort" title="${ar ? 'وضع القراءة المريح' : 'Reading comfort mode'}" aria-label="${ar ? 'وضع القراءة المريح' : 'Comfort mode'}">${icon('book', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-bookmark-page" title="${ar ? 'حفظ إشارة لهذه الصفحة' : 'Bookmark this page'}" aria-label="${ar ? 'حفظ إشارة لهذه الصفحة' : 'Bookmark this page'}">${icon('bookmark', 17)}</button>
          <button type="button" class="icon-btn ${isFav ? 'is-fav' : ''}" id="rdr-fav-doc" title="${ar ? 'المفضلة' : 'Favorite'}" aria-label="${ar ? 'إضافة للمفضلة' : 'Toggle favorite'}">${icon('star', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-download" title="${ar ? 'تحميل الملف الأصلي' : 'Download original'}" aria-label="${ar ? 'تحميل' : 'Download'}">${icon('download', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-print" title="${ar ? 'طباعة' : 'Print'}" aria-label="${ar ? 'طباعة' : 'Print'}">${icon('printer', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-external" title="${ar ? 'فتح في نافذة مستقلة' : 'Open in new window'}" aria-label="${ar ? 'فتح خارجياً' : 'Open in new window'}">${icon('external', 17)}</button>
          <button type="button" class="icon-btn" id="rdr-fullscreen" title="${ar ? 'ملء الشاشة' : 'Fullscreen'}" aria-label="${ar ? 'ملء الشاشة' : 'Fullscreen'}">${icon('maximize', 17)}</button>
        </div>
      </header>

      <div class="reader-progress-bar" aria-hidden="true">
        <div class="reader-progress-fill" id="rdr-progress-fill" style="width:${Math.round((currentPage / totalPages) * 100)}%"></div>
      </div>

      <div class="reader-body ${drawerOpen ? 'is-drawer-open' : ''}" id="reader-body">
        <aside class="reader-drawer" id="reader-drawer" aria-label="${ar ? 'قائمة التنقل الجانبية' : 'Document navigation drawer'}">
          <div class="reader-drawer-tabs" role="tablist">
            <button type="button" class="rdr-tab is-active" data-rtab="thumbs" role="tab" aria-selected="true" title="${ar ? 'الصور المصغرة' : 'Thumbnails'}">${icon('grid', 15)}<span>${ar ? 'الصفحات' : 'Pages'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="search" role="tab" aria-selected="false" title="${ar ? 'بحث داخل المستند' : 'Search'}">${icon('search', 15)}<span>${ar ? 'بحث' : 'Search'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="outline" role="tab" aria-selected="false" title="${ar ? 'الفهرس' : 'Outline'}">${icon('list', 15)}<span>${ar ? 'الفهرس' : 'Index'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="bookmarks" role="tab" aria-selected="false" title="${ar ? 'الإشارات' : 'Bookmarks'}">${icon('bookmark', 15)}<span>${ar ? 'علامات' : 'Marks'}</span></button>
            <button type="button" class="rdr-tab" data-rtab="notes" role="tab" aria-selected="false" title="${ar ? 'الملاحظات' : 'Notes'}">${icon('note', 15)}<span>${ar ? 'ملاحظات' : 'Notes'}</span></button>
          </div>
          <div class="reader-drawer-panel" id="rdr-panel-thumbs"></div>
          <div class="reader-drawer-panel" id="rdr-panel-search" hidden>
            <div class="stack-sm">
              <input type="search" class="input" id="rdr-search-input" placeholder="${ar ? 'ابحث داخل هذا المستند...' : 'Search inside document...'}" />
              <div id="rdr-search-results" class="stack-sm" aria-live="polite">
                <p class="card-desc">${ar ? 'اكتب حرفين على الأقل للبحث.' : 'Type at least 2 characters to search.'}</p>
              </div>
            </div>
          </div>
          <div class="reader-drawer-panel" id="rdr-panel-outline" hidden></div>
          <div class="reader-drawer-panel" id="rdr-panel-bookmarks" hidden></div>
          <div class="reader-drawer-panel" id="rdr-panel-notes" hidden></div>
        </aside>

        <section class="reader-stage" id="reader-stage" tabindex="0">
          <div class="reader-loading" id="reader-loading">${ar ? 'جارٍ تحميل الصفحة...' : 'Loading page...'}</div>
          <div class="reader-page-frame" id="reader-page-frame">
            ${doc.type === 'webp'
              ? `<img id="rdr-webp-img" class="reader-page-img" alt="" decoding="async" />`
              : `<canvas id="rdr-pdf-canvas" class="reader-page-canvas"></canvas>`}
          </div>
        </section>
      </div>
    </div>
  `;

  const $ = (id) => root.querySelector(`#${id}`);
  const shell = $('reader-shell');
  const stage = $('reader-stage');
  const loading = $('reader-loading');
  const frame = $('reader-page-frame');
  const pageInput = $('rdr-page-num');
  const totalEl = $('rdr-total');
  const zoomPctEl = $('rdr-zoom-pct');
  const progFill = $('rdr-progress-fill');

  const setProgressUI = () => {
    const pct = Math.round((currentPage / Math.max(1, totalPages)) * 100);
    if (progFill) progFill.style.width = `${pct}%`;
    if (pageInput) {
      pageInput.max = String(totalPages);
      pageInput.value = String(currentPage);
    }
    if (totalEl) totalEl.textContent = String(totalPages);
    const prev = $('rdr-prev');
    const next = $('rdr-next');
    if (prev) prev.disabled = currentPage <= 1;
    if (next) next.disabled = currentPage >= totalPages;
    if (thumbCtrl) thumbCtrl.setActive(currentPage);
  };

  const refreshBookmarkButton = async () => {
    const marks = await getPageBookmarks(doc.id);
    const isMarked = marks.some((m) => m.page === currentPage);
    const btn = $('rdr-bookmark-page');
    if (btn) btn.classList.toggle('is-active', isMarked);
  };

  const renderPage = async (pageNum, { firstOpen = false } = {}) => {
    if (disposed) return;
    currentPage = Math.min(Math.max(1, Number(pageNum) || 1), totalPages);
    setProgressUI();
    if (loading) loading.hidden = false;

    if (doc.type === 'webp') {
      const img = $('rdr-webp-img');
      if (img) {
        const realPage = doc.pages[currentPage - 1];
        const src = `./assets/library/p${realPage}.webp`;
        img.alt = `${docTitle} — ${ar ? `صفحة ${currentPage}` : `Page ${currentPage}`}`;
        img.onload = () => {
          if (loading) loading.hidden = true;
          applyWebpTransform(img);
        };
        img.onerror = () => {
          if (loading) {
            loading.hidden = false;
            loading.textContent = ar ? 'تعذّر تحميل هذه الصفحة.' : 'Failed to load this page.';
          }
        };
        if (img.getAttribute('src') !== src) {
          img.src = src;
        } else {
          if (loading) loading.hidden = true;
          applyWebpTransform(img);
        }
      }
    } else if (pdfDoc) {
      const canvas = $('rdr-pdf-canvas');
      if (canvas) {
        try {
          if (renderTask) {
            try { renderTask.cancel(); } catch { /* ignore */ }
            renderTask = null;
          }
          const page = await pdfDoc.getPage(currentPage);
          const unscaled = page.getViewport({ scale: 1, rotation });
          const stageW = Math.max(260, (stage?.clientWidth || 800) - 48);
          const stageH = Math.max(300, (stage?.clientHeight || 640) - 48);
          let scale = zoomScale;
          if (zoomMode === 'fit-width') scale = Math.min(2.6, stageW / unscaled.width);
          else if (zoomMode === 'fit-page') scale = Math.min(2.6, stageW / unscaled.width, stageH / unscaled.height);
          zoomScale = scale;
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
            renderTask = page.render({ canvasContext: ctx, viewport: vp });
            await renderTask.promise;
            renderTask = null;
          }
          if (loading) loading.hidden = true;
        } catch (err) {
          if (err?.name !== 'RenderingCancelledException' && loading) {
            loading.hidden = false;
            loading.textContent = ar ? 'تعذّر عرض هذه الصفحة من ملف PDF.' : 'Failed to render PDF page.';
          }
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
    await refreshBookmarkButton();
    if (activeTab === 'notes') renderNotesTab();
  };

  const applyWebpTransform = (img) => {
    const stageW = Math.max(240, (stage?.clientWidth || 900) - 48);
    const stageH = Math.max(280, (stage?.clientHeight || 640) - 48);
    const natW = img.naturalWidth || 900;
    const natH = img.naturalHeight || 1200;
    const rot90 = rotation % 180 !== 0;
    const baseW = rot90 ? natH : natW;
    const baseH = rot90 ? natW : natH;

    let displayScale = zoomScale;
    if (zoomMode === 'fit-width') {
      displayScale = Math.min(2.2, stageW / baseW);
    } else if (zoomMode === 'fit-page') {
      displayScale = Math.min(2.2, stageW / baseW, stageH / baseH);
    }
    zoomScale = displayScale;
    const w = Math.round(natW * displayScale);
    img.style.width = `${w}px`;
    img.style.maxWidth = 'none';
    img.style.transform = rotation ? `rotate(${rotation}deg)` : '';
    if (frame) {
      frame.style.padding = rotation % 180 !== 0 ? `${Math.round(Math.abs(natW - natH) * displayScale / 2) + 8}px 0` : '';
    }
    if (zoomPctEl) zoomPctEl.textContent = `${Math.round(displayScale * 100)}%`;
  };

  const renderBookmarksTab = async () => {
    const panel = $('rdr-panel-bookmarks');
    if (!panel) return;
    const marks = await getPageBookmarks(doc.id);
    panel.innerHTML = `
      <div class="stack-sm">
        <button type="button" class="btn btn-primary btn-sm" id="rdr-add-mark-inline">
          ${icon('bookmark', 15)}
          <span>${ar ? `إضافة علامة للصفحة ${currentPage}` : `Bookmark page ${currentPage}`}</span>
        </button>
        ${marks.length ? `
          <div class="list-rows">
            ${marks.map((m) => `
              <div class="list-row" style="padding:10px 12px;">
                <button type="button" class="rdr-jump-btn" data-jump-page="${m.page}">
                  <span class="mono">${ar ? `ص ${m.page}` : `p.${m.page}`}</span>
                  <span class="list-row-sub">${escapeHtml(m.label || '')}</span>
                </button>
                <button type="button" class="icon-btn" data-del-mark="${escapeHtml(m.id)}" aria-label="${ar ? 'حذف' : 'Delete'}">${icon('trash', 15)}</button>
              </div>
            `).join('')}
          </div>
        ` : `<p class="card-desc">${ar ? 'لا توجد إشارات مرجعية لهذا المستند بعد.' : 'No bookmarks for this document yet.'}</p>`}
      </div>`;
    panel.querySelector('#rdr-add-mark-inline')?.addEventListener('click', async () => {
      const res = await togglePageBookmark({
        docId: doc.id,
        sectionId: doc.sectionId,
        page: currentPage,
        label: `${docTitle} — ${ar ? `صفحة ${currentPage}` : `Page ${currentPage}`}`,
        docTitleAr: doc.title.ar,
        docTitleEn: doc.title.en
      });
      showToast(res.saved ? (ar ? 'تمت إضافة الإشارة المرجعية.' : 'Bookmark added.') : (ar ? 'تمت إزالة الإشارة.' : 'Bookmark removed.'), 'ok');
      await refreshBookmarkButton();
      renderBookmarksTab();
    });
    panel.querySelectorAll('[data-jump-page]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-jump-page')))));
    panel.querySelectorAll('[data-del-mark]').forEach((b) => b.addEventListener('click', async () => {
      await deletePageBookmark(b.getAttribute('data-del-mark'));
      await refreshBookmarkButton();
      renderBookmarksTab();
    }));
  };

  const renderNotesTab = async () => {
    const panel = $('rdr-panel-notes');
    if (!panel) return;
    const notes = await getPageNotes(doc.id);
    panel.innerHTML = `
      <div class="stack-sm">
        <div class="field">
          <label class="field-label" for="rdr-note-text">${ar ? `ملاحظة مرتبطة بالصفحة ${currentPage}` : `Note for page ${currentPage}`}</label>
          <textarea class="textarea" id="rdr-note-text" style="min-height:84px;" placeholder="${ar ? 'دوّن ملاحظة أو خلاصة لهذه الصفحة...' : 'Write a note for this page...'}"></textarea>
        </div>
        <button type="button" class="btn btn-primary btn-sm" id="rdr-save-note-btn">${ar ? 'حفظ الملاحظة' : 'Save Note'}</button>
        ${notes.length ? `
          <div class="stack-sm">
            ${notes.map((n) => `
              <div class="panel-subtle stack-sm" style="padding:10px 12px;gap:6px;">
                <div class="row-wrap" style="justify-content:space-between;">
                  <button type="button" class="rdr-jump-btn" data-jump-note-page="${n.page}">
                    <span class="mono" style="color:var(--accent);font-weight:600;">${ar ? `ص ${n.page}` : `p.${n.page}`}</span>
                  </button>
                  <button type="button" class="icon-btn" data-del-pnote="${escapeHtml(n.id)}" aria-label="${ar ? 'حذف' : 'Delete'}" style="width:30px;height:30px;">${icon('trash', 14)}</button>
                </div>
                <p style="font-size:0.84rem;white-space:pre-wrap;color:var(--text-secondary);">${escapeHtml(n.body)}</p>
              </div>
            `).join('')}
          </div>
        ` : `<p class="card-desc">${ar ? 'لا توجد ملاحظات محفوظة لهذا المستند بعد.' : 'No notes saved for this document yet.'}</p>`}
      </div>`;

    panel.querySelector('#rdr-save-note-btn')?.addEventListener('click', async () => {
      const body = (panel.querySelector('#rdr-note-text')?.value || '').trim();
      if (!body) {
        showToast(ar ? 'اكتب نص الملاحظة أولاً.' : 'Please enter note text first.', 'warn');
        return;
      }
      await savePageNote({
        docId: doc.id,
        sectionId: doc.sectionId,
        page: currentPage,
        body,
        docTitleAr: doc.title.ar,
        docTitleEn: doc.title.en
      });
      showToast(ar ? 'تم حفظ الملاحظة المرتبطة بالصفحة.' : 'Page note saved.', 'ok');
      renderNotesTab();
    });
    panel.querySelectorAll('[data-jump-note-page]').forEach((b) => b.addEventListener('click', () => renderPage(Number(b.getAttribute('data-jump-note-page')))));
    panel.querySelectorAll('[data-del-pnote]').forEach((b) => b.addEventListener('click', async () => {
      await deletePageNote(b.getAttribute('data-del-pnote'));
      renderNotesTab();
    }));
  };

  const renderOutlineTab = () => {
    const panel = $('rdr-panel-outline');
    if (!panel) return;
    if (pdfOutline && pdfOutline.length) {
      const renderItems = (items, depth = 0) => items.map((item) => `
        <button type="button" class="rdr-outline-item" style="padding-inline-start:${12 + depth * 14}px;" data-outline-page="${item.page || ''}">
          <span>${escapeHtml(item.title)}</span>
          ${item.page ? `<span class="mono">${item.page}</span>` : ''}
        </button>
        ${item.items?.length ? renderItems(item.items, depth + 1) : ''}
      `).join('');
      panel.innerHTML = `<div class="stack-sm" style="gap:2px;">${renderItems(pdfOutline)}</div>`;
      panel.querySelectorAll('[data-outline-page]').forEach((b) => b.addEventListener('click', () => {
        const p = Number(b.getAttribute('data-outline-page'));
        if (p) renderPage(p);
      }));
    } else {
      panel.innerHTML = `<p class="card-desc">${doc.type === 'pdf'
        ? (ar ? 'لا يحتوي ملف PDF هذا على فهرس محتويات مضمّن. يمكنك استخدام تبويب "الصفحات" أو "علامات".' : 'This PDF does not include an embedded outline/TOC. Use Pages or Bookmarks instead.')
        : (ar ? 'المستندات المصوّرة (WebP) تستخدم الفهرسة النصية في تبويب "بحث" والصور المصغرة في تبويب "الصفحات".' : 'WebP page books use text search under Search and visual navigation under Pages.')}</p>`;
    }
  };

  const switchDrawerTab = (tab) => {
    activeTab = tab;
    root.querySelectorAll('[data-rtab]').forEach((b) => {
      const isAct = b.getAttribute('data-rtab') === tab;
      b.classList.toggle('is-active', isAct);
      b.setAttribute('aria-selected', String(isAct));
    });
    ['thumbs', 'search', 'outline', 'bookmarks', 'notes'].forEach((name) => {
      const p = $(`rdr-panel-${name}`);
      if (p) p.hidden = name !== tab;
    });
    if (tab === 'bookmarks') renderBookmarksTab();
    if (tab === 'notes') renderNotesTab();
    if (tab === 'outline') renderOutlineTab();
  };

  // Load real PDF binary if type === 'pdf'
  if (doc.type === 'pdf') {
    try {
      const buffer = await getPdfBinary(doc.id);
      if (!buffer) {
        if (loading) loading.textContent = ar ? 'لم يتم العثور على ملف PDF محلياً في IndexedDB (ربما تم استيراد الفهرس فقط من نسخة احتياطية).' : 'Local PDF binary not found in IndexedDB (only metadata may have been restored from backup).';
        return;
      }
      const pdfjs = await loadPdfJs();
      pdfDoc = await pdfjs.getDocument({
        data: new Uint8Array(buffer.slice(0)),
        cMapUrl: './vendor/pdfjs/cmaps/',
        cMapPacked: true,
        standardFontDataUrl: './vendor/pdfjs/standard_fonts/'
      }).promise;
      totalPages = pdfDoc.numPages || totalPages;

      // Resolve outline destinations if present
      try {
        const rawOutline = await pdfDoc.getOutline();
        if (Array.isArray(rawOutline) && rawOutline.length) {
          const resolveNodes = async (nodes) => {
            const out = [];
            for (const n of nodes.slice(0, 80)) {
              let pageNum = null;
              try {
                if (n.dest) {
                  const dest = typeof n.dest === 'string' ? await pdfDoc.getDestination(n.dest) : n.dest;
                  if (Array.isArray(dest) && dest[0]) {
                    pageNum = (await pdfDoc.getPageIndex(dest[0])) + 1;
                  }
                }
              } catch { /* ignore */ }
              out.push({
                title: n.title || '—',
                page: pageNum,
                items: Array.isArray(n.items) && n.items.length ? await resolveNodes(n.items) : []
              });
            }
            return out;
          };
          pdfOutline = await resolveNodes(rawOutline);
        }
      } catch {
        pdfOutline = [];
      }
    } catch (err) {
      if (loading) loading.textContent = ar ? `تعذّر فتح ملف PDF: ${err?.message || err}` : `Could not open PDF: ${err?.message || err}`;
      return;
    }
  }

  // Initialize lazy thumbnail strip
  thumbCtrl = createThumbnailStrip({
    container: $('rdr-panel-thumbs'),
    doc,
    pdfDoc,
    currentPage,
    lang,
    onSelectPage: (p) => {
      renderPage(p);
      if (window.innerWidth < 768) {
        drawerOpen = false;
        $('reader-body')?.classList.remove('is-drawer-open');
      }
    }
  });

  renderOutlineTab();
  await renderPage(currentPage, { firstOpen: true });

  // Toolbar Bindings
  $('rdr-drawer-btn')?.addEventListener('click', () => {
    drawerOpen = !drawerOpen;
    $('reader-body')?.classList.toggle('is-drawer-open', drawerOpen);
    $('rdr-drawer-btn')?.setAttribute('aria-expanded', String(drawerOpen));
  });
  $('rdr-prev')?.addEventListener('click', () => renderPage(currentPage - 1));
  $('rdr-next')?.addEventListener('click', () => renderPage(currentPage + 1));
  pageInput?.addEventListener('change', (e) => renderPage(Number(e.target.value)));
  $('rdr-zoom-in')?.addEventListener('click', () => {
    zoomMode = 'manual';
    zoomScale = Math.min(3, zoomScale + 0.2);
    renderPage(currentPage);
  });
  $('rdr-zoom-out')?.addEventListener('click', () => {
    zoomMode = 'manual';
    zoomScale = Math.max(0.4, zoomScale - 0.2);
    renderPage(currentPage);
  });
  $('rdr-fit-width')?.addEventListener('click', () => { zoomMode = 'fit-width'; renderPage(currentPage); });
  $('rdr-fit-page')?.addEventListener('click', () => { zoomMode = 'fit-page'; renderPage(currentPage); });
  $('rdr-rotate')?.addEventListener('click', () => { rotation = (rotation + 90) % 360; renderPage(currentPage); });
  $('rdr-comfort')?.addEventListener('click', async () => {
    const order = ['default', 'sepia', 'contrast'];
    comfortMode = order[(order.indexOf(comfortMode) + 1) % order.length];
    if (shell) shell.setAttribute('data-comfort', comfortMode);
    await saveSettings({ readerComfort: comfortMode });
    const labels = {
      default: ar ? 'الوضع الافتراضي' : 'Default mode',
      sepia: ar ? 'وضع القراءة الدافئ (سيبيا)' : 'Warm sepia reading mode',
      contrast: ar ? 'وضع التباين العالي' : 'High contrast mode'
    };
    showToast(labels[comfortMode], 'info');
  });
  $('rdr-bookmark-page')?.addEventListener('click', async () => {
    const res = await togglePageBookmark({
      docId: doc.id,
      sectionId: doc.sectionId,
      page: currentPage,
      label: `${docTitle} — ${ar ? `صفحة ${currentPage}` : `Page ${currentPage}`}`,
      docTitleAr: doc.title.ar,
      docTitleEn: doc.title.en
    });
    showToast(res.saved ? (ar ? 'تم حفظ الصفحة في الإشارات المرجعية.' : 'Page bookmarked.') : (ar ? 'تمت إزالة الإشارة المرجعية.' : 'Bookmark removed.'), 'ok');
    await refreshBookmarkButton();
    if (activeTab === 'bookmarks') renderBookmarksTab();
  });
  $('rdr-fav-doc')?.addEventListener('click', async () => {
    isFav = await toggleDocumentFavorite(doc.id);
    $('rdr-fav-doc')?.classList.toggle('is-fav', isFav);
    showToast(isFav ? (ar ? 'أُضيف إلى المفضلة.' : 'Added to favorites.') : (ar ? 'أُزيل من المفضلة.' : 'Removed from favorites.'), 'ok');
  });
  $('rdr-download')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') {
      try {
        await downloadDocumentOriginal(doc.id);
      } catch (err) {
        showToast(String(err?.message || err), 'error');
      }
    } else {
      const realPage = doc.pages[currentPage - 1];
      const a = document.createElement('a');
      a.href = `./assets/library/p${realPage}.webp`;
      a.download = `${doc.id}-page-${currentPage}.webp`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });
  $('rdr-print')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') {
      try {
        await openPdfInNewWindow(doc.id);
        showToast(ar ? 'فُتح ملف PDF في نافذة مستقلة للطباعة.' : 'Opened PDF in a new tab for printing.', 'info');
      } catch {
        window.print();
      }
    } else {
      window.print();
    }
  });
  $('rdr-external')?.addEventListener('click', async () => {
    if (doc.type === 'pdf') {
      try { await openPdfInNewWindow(doc.id); } catch (err) { showToast(String(err?.message || err), 'error'); }
    } else {
      const realPage = doc.pages[currentPage - 1];
      const a = document.createElement('a');
      a.href = `./assets/library/p${realPage}.webp`;
      a.target = '_blank';
      a.rel = 'noopener noreferrer';
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
  });
  $('rdr-fullscreen')?.addEventListener('click', () => {
    if (!document.fullscreenElement) {
      shell?.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  });

  // Tabs
  root.querySelectorAll('[data-rtab]').forEach((btn) => {
    btn.addEventListener('click', () => switchDrawerTab(btn.getAttribute('data-rtab')));
  });

  // In-document live search
  let searchTimer = null;
  $('rdr-search-input')?.addEventListener('input', (e) => {
    clearTimeout(searchTimer);
    const val = e.target.value;
    searchTimer = setTimeout(async () => {
      const out = $('rdr-search-results');
      if (!out) return;
      if (val.trim().length < 2) {
        out.innerHTML = `<p class="card-desc">${ar ? 'اكتب حرفين على الأقل للبحث.' : 'Type at least 2 characters to search.'}</p>`;
        return;
      }
      const hits = await searchInsideDocument(doc, val, 40);
      if (!hits.length) {
        out.innerHTML = `<p class="card-desc">${doc.type === 'pdf' && !doc.extractedText?.length
          ? (ar ? 'ملف PDF هذا لا يحتوي على نص قابل للاستخراج (قد يكون ممسوحاً ضوئياً).' : 'No extractable text found in this PDF (it may be scanned).')
          : (ar ? 'لا توجد نتائج مطابقة داخل المستند.' : 'No matching results inside this document.')}</p>`;
        return;
      }
      out.innerHTML = `<div class="list-rows">${hits.map((h) => `
        <button type="button" class="list-row rdr-search-hit" data-hit-page="${h.page}">
          <div class="list-row-main">
            <span class="mono" style="color:var(--accent);font-size:0.78rem;font-weight:600;">${ar ? `صفحة ${h.page}` : `Page ${h.page}`}</span>
            <span class="list-row-sub">${escapeHtml(h.snippet)}</span>
          </div>
        </button>`).join('')}</div>`;
      out.querySelectorAll('[data-hit-page]').forEach((b) => b.addEventListener('click', () => {
        renderPage(Number(b.getAttribute('data-hit-page')));
      }));
    }, 180);
  });

  // Keyboard shortcuts
  const onKeyDown = (e) => {
    const tag = (e.target?.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    if (e.key === 'ArrowRight') renderPage(ar ? currentPage - 1 : currentPage + 1);
    else if (e.key === 'ArrowLeft') renderPage(ar ? currentPage + 1 : currentPage - 1);
    else if (e.key === '+' || e.key === '=') { zoomMode = 'manual'; zoomScale = Math.min(3, zoomScale + 0.15); renderPage(currentPage); }
    else if (e.key === '-') { zoomMode = 'manual'; zoomScale = Math.max(0.4, zoomScale - 0.15); renderPage(currentPage); }
    else if (e.key.toLowerCase() === 'f') {
      if (!document.fullscreenElement) shell?.requestFullscreen?.().catch(() => {});
      else document.exitFullscreen?.().catch(() => {});
    }
  };
  document.addEventListener('keydown', onKeyDown);

  let resizeTimer = null;
  const onResize = () => {
    clearTimeout(resizeTimer);
    resizeTimer = setTimeout(() => {
      if (zoomMode !== 'manual') renderPage(currentPage);
    }, 180);
  };
  window.addEventListener('resize', onResize);

  activeCleanup = () => {
    disposed = true;
    clearTimeout(searchTimer);
    clearTimeout(resizeTimer);
    document.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('resize', onResize);
    if (renderTask) { try { renderTask.cancel(); } catch { /* ignore */ } }
    if (thumbCtrl) thumbCtrl.destroy();
    if (pdfDoc) { try { pdfDoc.destroy(); } catch { /* ignore */ } }
  };
}
