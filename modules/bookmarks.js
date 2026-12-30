/* ELECTROFIX — Personal Bookmarks Manager (IndexedDB) */
import { idbGetAll, idbDelete } from './storage.js';
import { escapeHtml, showToast } from './utils.js';

export async function renderBookmarks(container, { lang }) {
  const rows = (await idbGetAll('bookmarks')).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'المفضلة المحفوظة' : 'Saved Bookmarks'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'محفوظة محلياً في IndexedDB وتبقى متاحة دون اتصال.' : 'Stored locally in IndexedDB for instant offline access.'}</p>
      </div>
    </div>
    ${rows.length ? `
      <div class="list-rows">
        ${rows.map((b) => `
          <div class="list-row">
            <a href="${escapeHtml(b.route)}" class="list-row-main" style="flex:1;">
              <span class="meta-line">${escapeHtml(b.type)}</span>
              <span class="list-row-title">${escapeHtml(lang === 'ar' ? (b.titleAr || b.titleEn) : (b.titleEn || b.titleAr))}</span>
            </a>
            <button type="button" class="btn btn-danger btn-sm" data-rm="${escapeHtml(b.id)}">${lang === 'ar' ? 'حذف' : 'Remove'}</button>
          </div>
        `).join('')}
      </div>
    ` : `
      <div class="empty-state">
        <p>${lang === 'ar' ? 'لا توجد عناصر في المفضلة بعد.' : 'No bookmarks saved yet.'}</p>
        <div class="row-wrap">
          <a href="#components" class="btn btn-primary btn-sm">${lang === 'ar' ? 'تصفح المكونات' : 'Browse Components'}</a>
          <a href="#academy" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'تصفح الدروس' : 'Browse Lessons'}</a>
        </div>
      </div>
    `}
  `;

  container.querySelectorAll('[data-rm]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await idbDelete('bookmarks', btn.getAttribute('data-rm'));
      showToast(lang === 'ar' ? 'تمت إزالة العنصر من المفضلة.' : 'Bookmark removed.', 'ok');
      renderBookmarks(container, { lang });
    });
  });
}
