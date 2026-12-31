/* ELECTROFIX — Personal Lab Notebook & Linked Page Notes (IndexedDB) */
import { idbGetAll, idbPut, idbDelete } from './storage.js';
import { getPageNotes, deletePageNote } from './reading-progress.js';
import { escapeHtml, showToast, sanitizeRoute } from './utils.js';

let editingId = null;

export async function renderNotes(container, { lang }) {
  const ar = lang === 'ar';
  const [notesRaw, pageNotes] = await Promise.all([
    idbGetAll('notes'),
    getPageNotes()
  ]);
  const notes = notesRaw.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const editing = editingId ? notes.find((n) => n.id === editingId) : null;

  container.innerHTML = `
    <div class="stack">
      <div class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'دفتر الملاحظات الهندسي' : 'Personal Lab Notebook'}</h1>
          <p class="page-subtitle">${ar ? 'دوّن قياسات الفحص وأرقام القطع وملاحظات صفحات المكتبة محلياً في IndexedDB.' : 'Store bench measurements, part logs, and document page notes locally in IndexedDB.'}</p>
        </div>
      </div>

      <div class="console-split">
        <aside class="panel stack-sm">
          <h2 class="section-title">${editing ? (ar ? 'تعديل ملاحظة' : 'Edit Note') : (ar ? 'ملاحظة جديدة' : 'New Note')}</h2>
          <div class="field">
            <label class="field-label" for="note-title">${ar ? 'العنوان' : 'Title'}</label>
            <input type="text" class="input" id="note-title" value="${escapeHtml(editing?.title || '')}" placeholder="${ar ? 'مثال: قياس لوحة تلفاز Samsung...' : 'e.g. PSU board voltage log...'}" />
          </div>
          <div class="field">
            <label class="field-label" for="note-tag">${ar ? 'التصنيف (اختياري)' : 'Tag (optional)'}</label>
            <input type="text" class="input" id="note-tag" value="${escapeHtml(editing?.tag || '')}" placeholder="SMPS, Laptop, Battery..." />
          </div>
          <div class="field">
            <label class="field-label" for="note-body">${ar ? 'التفاصيل والقياسات' : 'Details & Readings'}</label>
            <textarea class="textarea" id="note-body" style="min-height:150px;">${escapeHtml(editing?.body || '')}</textarea>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary" id="note-save-btn">${ar ? 'حفظ الملاحظة' : 'Save Note'}</button>
            ${editing ? `<button type="button" class="btn btn-ghost" id="note-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>` : ''}
          </div>
        </aside>

        <div class="stack">
          <section class="stack-sm">
            <h2 class="section-title">${ar ? 'ملاحظات عامة' : 'General Notes'}</h2>
            ${notes.length ? notes.map((n) => `
              <article class="panel stack-sm">
                <div class="row-wrap" style="justify-content:space-between;align-items:flex-start;">
                  <div>
                    <h3 class="card-title">${escapeHtml(n.title)}</h3>
                    <div class="meta-line">
                      ${n.tag ? `<span>${escapeHtml(n.tag)}</span><span class="sep">·</span>` : ''}
                      <span class="mono">${(n.updatedAt || n.createdAt) ? new Date(n.updatedAt || n.createdAt).toLocaleDateString() : '—'}</span>
                    </div>
                  </div>
                  <div class="row-wrap">
                    <button type="button" class="btn btn-secondary btn-sm" data-edit="${escapeHtml(n.id)}">${ar ? 'تعديل' : 'Edit'}</button>
                    <button type="button" class="btn btn-danger btn-sm" data-del="${escapeHtml(n.id)}">${ar ? 'حذف' : 'Delete'}</button>
                  </div>
                </div>
                <p style="white-space:pre-wrap;color:var(--text-secondary);font-size:0.9rem;">${escapeHtml(n.body)}</p>
              </article>
            `).join('') : `<div class="empty-state">${ar ? 'لا توجد ملاحظات عامة مسجلة حتى الآن.' : 'No general lab notes recorded yet.'}</div>`}
          </section>

          <section class="stack-sm">
            <h2 class="section-title">${ar ? 'ملاحظات مرتبطة بصفحات المكتبة' : 'Document Page Notes'}</h2>
            ${pageNotes.length ? pageNotes.map((pn) => `
              <article class="panel stack-sm">
                <div class="row-wrap" style="justify-content:space-between;align-items:flex-start;">
                  <div>
                    <a href="${escapeHtml(sanitizeRoute(pn.route, '#library'))}" class="card-title" style="color:var(--accent);">${escapeHtml(lang === 'ar' ? (pn.docTitleAr || pn.docTitleEn) : (pn.docTitleEn || pn.docTitleAr))} — ${ar ? `صفحة ${pn.page}` : `Page ${pn.page}`}</a>
                    <div class="meta-line"><span class="mono">${(pn.updatedAt || pn.createdAt) ? new Date(pn.updatedAt || pn.createdAt).toLocaleDateString() : '—'}</span></div>
                  </div>
                  <div class="row-wrap">
                    <a href="${escapeHtml(sanitizeRoute(pn.route, '#library'))}" class="btn btn-secondary btn-sm">${ar ? 'فتح الصفحة' : 'Open Page'}</a>
                    <button type="button" class="btn btn-danger btn-sm" data-del-pnote="${escapeHtml(pn.id)}">${ar ? 'حذف' : 'Delete'}</button>
                  </div>
                </div>
                <p style="white-space:pre-wrap;color:var(--text-secondary);font-size:0.9rem;">${escapeHtml(pn.body)}</p>
              </article>
            `).join('') : `<div class="empty-state">${ar ? 'لا توجد ملاحظات صفحات بعد. يمكنك إضافة ملاحظة من داخل عارض المستندات.' : 'No page notes yet. Add notes directly inside the document reader.'}</div>`}
          </section>
        </div>
      </div>
    </div>
  `;

  container.querySelector('#note-save-btn')?.addEventListener('click', async () => {
    const title = (container.querySelector('#note-title')?.value || '').trim();
    const tag = (container.querySelector('#note-tag')?.value || '').trim();
    const body = (container.querySelector('#note-body')?.value || '').trim();
    if (!title) {
      showToast(ar ? 'أدخل عنوان الملاحظة أولاً.' : 'Please enter a note title.', 'warn');
      return;
    }
    const now = Date.now();
    try {
      await idbPut('notes', { id: editingId || `note-${now}`, title, tag, body, createdAt: editing?.createdAt || now, updatedAt: now });
      editingId = null;
      showToast(ar ? 'تم حفظ الملاحظة محلياً.' : 'Note saved locally.', 'ok');
      renderNotes(container, { lang });
    } catch (err) {
      showToast(String(err?.message || err), 'error');
    }
  });

  container.querySelector('#note-cancel-btn')?.addEventListener('click', () => {
    editingId = null;
    renderNotes(container, { lang });
  });
  container.querySelectorAll('[data-edit]').forEach((b) => b.addEventListener('click', () => {
    editingId = b.getAttribute('data-edit');
    renderNotes(container, { lang });
  }));
  container.querySelectorAll('[data-del]').forEach((b) => b.addEventListener('click', async () => {
    await idbDelete('notes', b.getAttribute('data-del'));
    if (editingId === b.getAttribute('data-del')) editingId = null;
    showToast(ar ? 'تم حذف الملاحظة.' : 'Note deleted.', 'ok');
    renderNotes(container, { lang });
  }));
  container.querySelectorAll('[data-del-pnote]').forEach((b) => b.addEventListener('click', async () => {
    await deletePageNote(b.getAttribute('data-del-pnote'));
    showToast(ar ? 'تم حذف ملاحظة الصفحة.' : 'Page note deleted.', 'ok');
    renderNotes(container, { lang });
  }));
}
