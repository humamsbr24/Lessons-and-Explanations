/* ELECTROFIX — Personal Lab Notebook (IndexedDB) */
import { idbGetAll, idbPut, idbDelete } from './storage.js';
import { escapeHtml, showToast } from './utils.js';

let editingId = null;

export async function renderNotes(container, { lang }) {
  const notes = (await idbGetAll('notes')).sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  const editing = editingId ? notes.find((n) => n.id === editingId) : null;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'دفتر الملاحظات الهندسي' : 'Personal Lab Notebook'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'دوّن قياسات الفحص، أرقام القطع، وملاحظات الصيانة محلياً في IndexedDB.' : 'Store bench measurements, part logs, and repair notes locally in IndexedDB.'}</p>
      </div>
    </div>

    <div class="console-split">
      <aside class="panel stack-sm">
        <h2 class="section-title">${editing ? (lang === 'ar' ? 'تعديل ملاحظة' : 'Edit Note') : (lang === 'ar' ? 'ملاحظة جديدة' : 'New Note')}</h2>
        <div class="field">
          <label class="field-label" for="note-title">${lang === 'ar' ? 'العنوان' : 'Title'}</label>
          <input type="text" class="input" id="note-title" value="${escapeHtml(editing?.title || '')}" placeholder="${lang === 'ar' ? 'مثال: قياس لوحة تلفاز Samsung...' : 'e.g. PSU board voltage log...'}" />
        </div>
        <div class="field">
          <label class="field-label" for="note-tag">${lang === 'ar' ? 'التصنيف (اختياري)' : 'Tag (optional)'}</label>
          <input type="text" class="input" id="note-tag" value="${escapeHtml(editing?.tag || '')}" placeholder="SMPS, Laptop, Battery..." />
        </div>
        <div class="field">
          <label class="field-label" for="note-body">${lang === 'ar' ? 'التفاصيل والقياسات' : 'Details & Readings'}</label>
          <textarea class="textarea" id="note-body" style="min-height:150px;">${escapeHtml(editing?.body || '')}</textarea>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="note-save-btn">${lang === 'ar' ? 'حفظ الملاحظة' : 'Save Note'}</button>
          ${editing ? `<button type="button" class="btn btn-ghost" id="note-cancel-btn">${lang === 'ar' ? 'إلغاء' : 'Cancel'}</button>` : ''}
        </div>
      </aside>

      <div class="stack-sm">
        ${notes.length ? notes.map((n) => `
          <article class="panel stack-sm">
            <div class="row-wrap" style="justify-content:space-between;align-items:flex-start;">
              <div>
                <h3 class="card-title">${escapeHtml(n.title)}</h3>
                <div class="meta-line">
                  ${n.tag ? `<span>${escapeHtml(n.tag)}</span><span class="sep">·</span>` : ''}
                  <span class="mono">${new Date(n.updatedAt || n.createdAt).toLocaleDateString()}</span>
                </div>
              </div>
              <div class="row-wrap">
                <button type="button" class="btn btn-secondary btn-sm" data-edit="${escapeHtml(n.id)}">${lang === 'ar' ? 'تعديل' : 'Edit'}</button>
                <button type="button" class="btn btn-danger btn-sm" data-del="${escapeHtml(n.id)}">${lang === 'ar' ? 'حذف' : 'Delete'}</button>
              </div>
            </div>
            <p style="white-space:pre-wrap;color:var(--text-secondary);font-size:0.9rem;">${escapeHtml(n.body)}</p>
          </article>
        `).join('') : `<div class="empty-state">${lang === 'ar' ? 'لا توجد ملاحظات مسجلة حتى الآن.' : 'No lab notes recorded yet.'}</div>`}
      </div>
    </div>
  `;

  container.querySelector('#note-save-btn')?.addEventListener('click', async () => {
    const title = (container.querySelector('#note-title')?.value || '').trim();
    const tag = (container.querySelector('#note-tag')?.value || '').trim();
    const body = (container.querySelector('#note-body')?.value || '').trim();
    if (!title) {
      showToast(lang === 'ar' ? 'أدخل عنوان الملاحظة أولاً.' : 'Please enter a note title.', 'warn');
      return;
    }
    const now = Date.now();
    await idbPut('notes', { id: editingId || `note-${now}`, title, tag, body, createdAt: editing?.createdAt || now, updatedAt: now });
    editingId = null;
    showToast(lang === 'ar' ? 'تم حفظ الملاحظة محلياً.' : 'Note saved locally.', 'ok');
    renderNotes(container, { lang });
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
    showToast(lang === 'ar' ? 'تم حذف الملاحظة.' : 'Note deleted.', 'ok');
    renderNotes(container, { lang });
  }));
}
