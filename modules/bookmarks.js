/* ELECTROFIX — Unified Bookmarks, Favorite Documents & Page Marks (IndexedDB) */
import { idbGetAll, idbDelete } from './storage.js';
import { getPageBookmarks, deletePageBookmark } from './reading-progress.js';
import { getAllDocuments, toggleDocumentFavorite } from './document-manager.js';
import { escapeHtml, showToast, t, sanitizeRoute } from './utils.js';

export async function renderBookmarks(container, { lang }) {
  const ar = lang === 'ar';
  const [rows, pageMarks, docs] = await Promise.all([
    idbGetAll('bookmarks'),
    getPageBookmarks(),
    getAllDocuments()
  ]);
  const sorted = [...rows].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
  const favDocs = docs.filter((d) => d.favorite);

  container.innerHTML = `
    <div class="stack">
      <div class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'المفضلة والإشارات المرجعية' : 'Bookmarks & Favorites'}</h1>
          <p class="page-subtitle">${ar ? 'تجمع هذه الصفحة المستندات المفضلة، إشارات الصفحات داخل الكتب وملفات PDF، وعناصر الموسوعة والأكاديمية.' : 'Unifies favorite documents, page-level bookmarks inside books and PDFs, and saved encyclopedia entries.'}</p>
        </div>
      </div>

      <section>
        <div class="section-head"><h2 class="section-title">${ar ? 'المستندات المفضلة' : 'Favorite Documents'}</h2></div>
        ${favDocs.length ? `
          <div class="list-rows">
            ${favDocs.map((d) => `
              <div class="list-row">
                <a href="#library/doc/${encodeURIComponent(d.id)}" class="list-row-main" style="flex:1;">
                  <span class="meta-line">${escapeHtml((d.type || 'pdf').toUpperCase())} · <span class="mono">${d.pageCount} ${ar ? 'صفحة' : 'pages'}</span></span>
                  <span class="list-row-title">${escapeHtml(t(d.title, lang))}</span>
                </a>
                <button type="button" class="btn btn-danger btn-sm" data-unfav-doc="${escapeHtml(d.id)}">${ar ? 'إزالة' : 'Remove'}</button>
              </div>
            `).join('')}
          </div>
        ` : `<div class="empty-state">${ar ? 'لا توجد مستندات مفضلة بعد.' : 'No favorite documents yet.'}</div>`}
      </section>

      <section>
        <div class="section-head"><h2 class="section-title">${ar ? 'إشارات الصفحات داخل المستندات' : 'Document Page Bookmarks'}</h2></div>
        ${pageMarks.length ? `
          <div class="list-rows">
            ${pageMarks.map((m) => `
              <div class="list-row">
                <a href="${escapeHtml(sanitizeRoute(m.route, '#library'))}" class="list-row-main" style="flex:1;">
                  <span class="meta-line"><span class="mono">${ar ? `صفحة ${m.page}` : `Page ${m.page}`}</span> · ${escapeHtml(lang === 'ar' ? (m.docTitleAr || m.docTitleEn) : (m.docTitleEn || m.docTitleAr))}</span>
                  <span class="list-row-title">${escapeHtml(m.label || '')}</span>
                </a>
                <button type="button" class="btn btn-danger btn-sm" data-rm-pmark="${escapeHtml(m.id)}">${ar ? 'حذف' : 'Remove'}</button>
              </div>
            `).join('')}
          </div>
        ` : `<div class="empty-state">${ar ? 'لا توجد إشارات صفحات محفوظة بعد. استخدم زر العلامة المرجعية داخل القارئ.' : 'No page bookmarks saved yet. Use the bookmark button inside the reader.'}</div>`}
      </section>

      <section>
        <div class="section-head"><h2 class="section-title">${ar ? 'مفضلة الموسوعة والأكاديمية' : 'Encyclopedia & Academy Bookmarks'}</h2></div>
        ${sorted.length ? `
          <div class="list-rows">
            ${sorted.map((b) => `
              <div class="list-row">
                <a href="${escapeHtml(sanitizeRoute(b.route, '#bookmarks'))}" class="list-row-main" style="flex:1;">
                  <span class="meta-line">${escapeHtml(b.type)}</span>
                  <span class="list-row-title">${escapeHtml(lang === 'ar' ? (b.titleAr || b.titleEn) : (b.titleEn || b.titleAr))}</span>
                </a>
                <button type="button" class="btn btn-danger btn-sm" data-rm="${escapeHtml(b.id)}">${ar ? 'حذف' : 'Remove'}</button>
              </div>
            `).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <p>${ar ? 'لا توجد عناصر في مفضلة الموسوعة بعد.' : 'No encyclopedia bookmarks saved yet.'}</p>
            <div class="row-wrap">
              <a href="#library" class="btn btn-primary btn-sm">${ar ? 'تصفح المكتبة' : 'Browse Library'}</a>
              <a href="#components" class="btn btn-secondary btn-sm">${ar ? 'تصفح المكونات' : 'Browse Components'}</a>
            </div>
          </div>
        `}
      </section>
    </div>
  `;

  container.querySelectorAll('[data-unfav-doc]').forEach((btn) => btn.addEventListener('click', async () => {
    await toggleDocumentFavorite(btn.getAttribute('data-unfav-doc'));
    showToast(ar ? 'تمت إزالة المستند من المفضلة.' : 'Removed from favorites.', 'ok');
    renderBookmarks(container, { lang });
  }));
  container.querySelectorAll('[data-rm-pmark]').forEach((btn) => btn.addEventListener('click', async () => {
    await deletePageBookmark(btn.getAttribute('data-rm-pmark'));
    showToast(ar ? 'تم حذف الإشارة المرجعية.' : 'Page bookmark removed.', 'ok');
    renderBookmarks(container, { lang });
  }));
  container.querySelectorAll('[data-rm]').forEach((btn) => btn.addEventListener('click', async () => {
    await idbDelete('bookmarks', btn.getAttribute('data-rm'));
    showToast(ar ? 'تمت إزالة العنصر من المفضلة.' : 'Bookmark removed.', 'ok');
    renderBookmarks(container, { lang });
  }));
}
