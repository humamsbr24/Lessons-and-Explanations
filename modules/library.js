/* ELECTROFIX — Digital Library Hub, Collections, Smart Filters, Tags, Bulk Actions, Archive, Trash & Section Manager */
import { SECTIONS as BUILT_IN_SECTIONS } from '../data/library-sections.js';
import { escapeHtml, t, showToast, openModal, downloadJson, readJsonFile, sanitizeUrl, sanitizeRoute, safeDecodeURIComponent } from './utils.js';
import { icon, SECTION_ICON_OPTIONS } from './icons.js';
import { getSettings, saveSettings } from './storage.js';
import {
  getAllSections,
  getSectionById,
  saveSection,
  toggleSectionFavorite,
  toggleSectionHidden,
  moveSectionOrder,
  deleteSection,
  restoreDeletedBuiltInSections,
  exportSectionsJson,
  importSectionsJson,
  SECTION_CATEGORIES
} from './library-manager.js';
import {
  getAllDocuments,
  getAllCollections,
  saveCollection,
  deleteCollection,
  getAllTags,
  importPdfFile,
  updateDocumentMetadata,
  toggleDocumentFavorite,
  toggleDocumentPin,
  toggleDocumentArchive,
  trashLocalDocument,
  restoreLocalDocument,
  deleteLocalDocument,
  emptyTrash,
  bulkUpdateDocuments,
  downloadDocumentOriginal,
  formatBytes
} from './document-manager.js';
import {
  getAllReadingProgress,
  migrateLegacyLibraryProgress,
  resetReadingProgress
} from './reading-progress.js';
import { searchLibrary } from './library-search.js';
import { renderDocumentReader, destroyActiveReader } from './pdf-viewer.js';

let activeSmartFilter = 'all'; // all | pinned | favorites | pdfs | reading | archived | trash | col:<id> | tag:<name>
let activeSort = 'recent'; // recent | lastRead | title | pages | size
let selectedIds = new Set();

function openSectionModal(lang, existing = null, allSections = [], onSaved = null) {
  const ar = lang === 'ar';
  const parentCandidates = allSections.filter((s) => !existing || s.id !== existing.id);
  const coverPresets = [
    './assets/images/hero-workbench.jpg',
    './assets/images/lab-instruments.jpg',
    './assets/images/smps-board.jpg',
    './assets/images/microscope-smd.jpg',
    './assets/images/dcdc-buck-module.jpg',
    './assets/images/cmp-mcu-memory.jpg',
    './assets/images/battery-bms.jpg',
    './assets/images/ups-inverter-board.jpg'
  ];

  openModal(
    existing ? (ar ? 'تعديل القسم' : 'Edit Section') : (ar ? 'إضافة قسم جديد' : 'Add New Section'),
    `<form id="sec-form" class="stack-sm">
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="sec-title-ar">${ar ? 'اسم القسم (عربي)' : 'Arabic Title'}</label><input class="input" id="sec-title-ar" required value="${escapeHtml(existing?.title?.ar || '')}" /></div>
        <div class="field"><label class="field-label" for="sec-title-en">${ar ? 'اسم القسم (إنجليزي)' : 'English Title'}</label><input class="input" id="sec-title-en" dir="ltr" value="${escapeHtml(existing?.title?.en || '')}" /></div>
      </div>
      <div class="field"><label class="field-label" for="sec-desc-ar">${ar ? 'الوصف (عربي)' : 'Arabic Description'}</label><textarea class="textarea" id="sec-desc-ar" style="min-height:64px;">${escapeHtml(existing?.description?.ar || '')}</textarea></div>
      <div class="field"><label class="field-label" for="sec-desc-en">${ar ? 'الوصف (إنجليزي)' : 'English Description'}</label><textarea class="textarea" id="sec-desc-en" style="min-height:64px;" dir="ltr">${escapeHtml(existing?.description?.en || '')}</textarea></div>
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="sec-cat">${ar ? 'التصنيف' : 'Category'}</label><select class="select" id="sec-cat">${SECTION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}" ${(existing?.category || 'general') === c.id ? 'selected' : ''}>${escapeHtml(t(c.label, lang))}</option>`).join('')}</select></div>
        <div class="field"><label class="field-label" for="sec-icon">${ar ? 'الأيقونة' : 'Icon'}</label><select class="select" id="sec-icon">${SECTION_ICON_OPTIONS.map((opt) => `<option value="${opt.id}" ${(existing?.icon || 'folder') === opt.id ? 'selected' : ''}>${escapeHtml(t(opt.label, lang))}</option>`).join('')}</select></div>
      </div>
      <div class="field"><label class="field-label" for="sec-parent">${ar ? 'قسم رئيسي (اختياري)' : 'Parent Section (optional)'}</label><select class="select" id="sec-parent"><option value="">${ar ? '— قسم رئيسي مستقل —' : '— Top-level —'}</option>${parentCandidates.map((s) => `<option value="${escapeHtml(s.id)}" ${existing?.parentId === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}</select></div>
      <div class="field"><label class="field-label" for="sec-cover">${ar ? 'صورة الغلاف' : 'Cover Image'}</label><input class="input" id="sec-cover" dir="ltr" value="${escapeHtml(existing?.cover || '')}" /><div class="cover-preset-row">${coverPresets.map((src) => `<button type="button" class="cover-preset-btn" data-preset="${src}"><img src="${src}" alt="" loading="lazy" /></button>`).join('')}</div></div>
      <p class="meta-line">${ar ? 'تُحفظ التغييرات محلياً في IndexedDB ولا تُعدّل GitHub مباشرة.' : 'Changes persist locally in IndexedDB.'}</p>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="sec-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ القسم' : 'Save Section'}</button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelectorAll('[data-preset]').forEach((b) => b.addEventListener('click', () => { mr.querySelector('#sec-cover').value = b.getAttribute('data-preset'); }));
      mr.querySelector('#sec-cancel-btn')?.addEventListener('click', close);
      mr.querySelector('#sec-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await saveSection({
            id: existing?.id,
            titleAr: mr.querySelector('#sec-title-ar').value,
            titleEn: mr.querySelector('#sec-title-en').value,
            descAr: mr.querySelector('#sec-desc-ar').value,
            descEn: mr.querySelector('#sec-desc-en').value,
            category: mr.querySelector('#sec-cat').value,
            icon: mr.querySelector('#sec-icon').value,
            parentId: mr.querySelector('#sec-parent').value || null,
            cover: mr.querySelector('#sec-cover').value
          });
          showToast(existing ? (ar ? 'تم تحديث القسم.' : 'Section updated.') : (ar ? 'تمت إضافة القسم.' : 'Section created.'), 'ok');
          close();
          onSaved?.();
        } catch (err) {
          showToast(String(err?.message || err), 'error');
        }
      });
    }
  );
}

function openCollectionModal(lang, onSaved) {
  const ar = lang === 'ar';
  openModal(
    ar ? 'إنشاء مجموعة جديدة' : 'New Collection',
    `<form id="col-form" class="stack-sm">
      <div class="field"><label class="field-label" for="col-name-ar">${ar ? 'اسم المجموعة (عربي)' : 'Name (AR)'}</label><input class="input" id="col-name-ar" required placeholder="${ar ? 'مثال: مراجع صيانة الباور' : 'e.g. SMPS References'}" /></div>
      <div class="field"><label class="field-label" for="col-name-en">${ar ? 'اسم المجموعة (إنجليزي)' : 'Name (EN)'}</label><input class="input" id="col-name-en" dir="ltr" placeholder="Optional" /></div>
      <div class="field"><label class="field-label" for="col-desc">${ar ? 'الوصف' : 'Description'}</label><input class="input" id="col-desc" /></div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="col-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'إنشاء' : 'Create'}</button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelector('#col-cancel')?.addEventListener('click', close);
      mr.querySelector('#col-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await saveCollection({
          nameAr: mr.querySelector('#col-name-ar').value,
          nameEn: mr.querySelector('#col-name-en').value,
          description: mr.querySelector('#col-desc').value
        });
        showToast(ar ? 'تم إنشاء المجموعة.' : 'Collection created.', 'ok');
        close();
        onSaved?.();
      });
    }
  );
}

function openImportPdfModal(lang, sections, collections, defaultSectionId = '', onDone = null) {
  const ar = lang === 'ar';
  openModal(
    ar ? 'استيراد ملف PDF محلياً' : 'Import Local PDF',
    `<form id="pdf-import-form" class="stack-sm">
      <div class="notice notice-ok"><span class="notice-title">${ar ? 'تخزين محلي خاص' : 'Private Local Storage'}</span><span>${ar ? 'يُحفظ ملف PDF بالكامل داخل متصفحك عبر IndexedDB ولا يُرفع إلى الإنترنت أو GitHub.' : 'Stored privately in IndexedDB inside your browser — never uploaded to GitHub.'}</span></div>
      <div class="field"><label class="field-label" for="pdf-file-input">${ar ? 'اختر ملف PDF' : 'Choose PDF file'}</label><input class="input" type="file" id="pdf-file-input" accept="application/pdf,.pdf" required /></div>
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="pdf-title-ar">${ar ? 'العنوان (عربي)' : 'Title (AR)'}</label><input class="input" id="pdf-title-ar" /></div>
        <div class="field"><label class="field-label" for="pdf-title-en">${ar ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label><input class="input" id="pdf-title-en" dir="ltr" /></div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="pdf-section">${ar ? 'القسم' : 'Section'}</label><select class="select" id="pdf-section">${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${(defaultSectionId || sections[0]?.id) === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}</select></div>
        <div class="field"><label class="field-label" for="pdf-cat">${ar ? 'التصنيف' : 'Category'}</label><select class="select" id="pdf-cat">${SECTION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}">${escapeHtml(t(c.label, lang))}</option>`).join('')}</select></div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="pdf-author">${ar ? 'المؤلف' : 'Author'}</label><input class="input" id="pdf-author" /></div>
        <div class="field"><label class="field-label" for="pdf-tags">${ar ? 'وسوم (مفصولة بفاصلة)' : 'Tags (comma-separated)'}</label><input class="input" id="pdf-tags" placeholder="SMPS, schematic" /></div>
      </div>
      ${collections.length ? `<div class="field"><label class="field-label" for="pdf-col">${ar ? 'مجموعة (اختياري)' : 'Collection (optional)'}</label><select class="select" id="pdf-col"><option value="">—</option>${collections.map((c) => `<option value="${escapeHtml(c.id)}">${escapeHtml(t(c.name, lang))}</option>`).join('')}</select></div>` : ''}
      <div id="pdf-import-status" class="meta-line" hidden></div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="pdf-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary" id="pdf-submit-btn">${icon('upload', 15)}<span>${ar ? 'استيراد' : 'Import'}</span></button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelector('#pdf-cancel-btn')?.addEventListener('click', close);
      mr.querySelector('#pdf-import-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = mr.querySelector('#pdf-file-input')?.files?.[0];
        const status = mr.querySelector('#pdf-import-status');
        const btn = mr.querySelector('#pdf-submit-btn');
        if (!file) return;
        if (btn) btn.disabled = true;
        if (status) status.hidden = false;
        const colVal = mr.querySelector('#pdf-col')?.value;
        try {
          const doc = await importPdfFile(file, {
            titleAr: mr.querySelector('#pdf-title-ar').value,
            titleEn: mr.querySelector('#pdf-title-en').value,
            sectionId: mr.querySelector('#pdf-section').value,
            category: mr.querySelector('#pdf-cat').value,
            author: mr.querySelector('#pdf-author').value,
            tagsText: mr.querySelector('#pdf-tags').value,
            collectionIds: colVal ? [colVal] : []
          }, (step) => { if (status) status.textContent = step; });
          showToast(ar ? `تم استيراد "${t(doc.title, lang)}" (${doc.pageCount} ص).` : `Imported "${t(doc.title, lang)}" (${doc.pageCount} p).`, 'ok');
          close();
          onDone?.(doc);
        } catch (err) {
          if (btn) btn.disabled = false;
          if (status) status.textContent = String(err?.message || err);
        }
      });
    }
  );
}

function openEditDocumentModal(lang, doc, sections, collections, onSaved) {
  const ar = lang === 'ar';
  openModal(
    ar ? 'تعديل بيانات المستند والوسوم والمجموعات' : 'Edit Document, Tags & Collections',
    `<form id="doc-edit-form" class="stack-sm">
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="doc-title-ar">${ar ? 'العنوان (عربي)' : 'Title (AR)'}</label><input class="input" id="doc-title-ar" required value="${escapeHtml(doc.title?.ar || '')}" /></div>
        <div class="field"><label class="field-label" for="doc-title-en">${ar ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label><input class="input" id="doc-title-en" dir="ltr" value="${escapeHtml(doc.title?.en || '')}" /></div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field"><label class="field-label" for="doc-section">${ar ? 'القسم' : 'Section'}</label><select class="select" id="doc-section">${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${doc.sectionId === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}</select></div>
        <div class="field"><label class="field-label" for="doc-author">${ar ? 'المؤلف' : 'Author'}</label><input class="input" id="doc-author" value="${escapeHtml(doc.author || '')}" /></div>
      </div>
      <div class="field"><label class="field-label" for="doc-tags">${ar ? 'الوسوم (مفصولة بفاصلة)' : 'Tags (comma-separated)'}</label><input class="input" id="doc-tags" value="${escapeHtml((doc.tags || []).join(', '))}" placeholder="electronics, repair, datasheet" /></div>
      <div class="field"><label class="field-label" for="doc-keywords">${ar ? 'الكلمات المفتاحية للبحث' : 'Search Keywords'}</label><input class="input" id="doc-keywords" value="${escapeHtml((doc.keywords || []).join(', '))}" /></div>
      <div class="field"><label class="field-label" for="doc-cover">${ar ? 'غلاف مخصص (مسار صورة أو رابط)' : 'Custom Cover (optional)'}</label><input class="input" id="doc-cover" dir="ltr" value="${escapeHtml(doc.cover || '')}" /></div>
      ${collections.length ? `
        <div class="field">
          <span class="field-label">${ar ? 'المجموعات' : 'Collections'}</span>
          <div class="row-wrap">${collections.map((c) => `
            <label class="control-chip" style="display:inline-flex;align-items:center;gap:6px;cursor:pointer;">
              <input type="checkbox" data-col-chk="${escapeHtml(c.id)}" ${(doc.collectionIds || []).includes(c.id) ? 'checked' : ''} />
              <span>${escapeHtml(t(c.name, lang))}</span>
            </label>`).join('')}</div>
        </div>` : ''}
      <div class="field"><label class="field-label" for="doc-desc-ar">${ar ? 'الوصف' : 'Description'}</label><textarea class="textarea" id="doc-desc-ar" style="min-height:60px;">${escapeHtml(doc.description?.ar || '')}</textarea></div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="doc-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ' : 'Save'}</button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelector('#doc-cancel-btn')?.addEventListener('click', close);
      mr.querySelector('#doc-edit-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const collectionIds = [...mr.querySelectorAll('[data-col-chk]:checked')].map((el) => el.getAttribute('data-col-chk'));
        await updateDocumentMetadata(doc.id, {
          titleAr: mr.querySelector('#doc-title-ar').value,
          titleEn: mr.querySelector('#doc-title-en').value,
          sectionId: mr.querySelector('#doc-section').value,
          author: mr.querySelector('#doc-author').value,
          tagsText: mr.querySelector('#doc-tags').value,
          keywordsText: mr.querySelector('#doc-keywords').value,
          cover: mr.querySelector('#doc-cover').value,
          descAr: mr.querySelector('#doc-desc-ar').value,
          collectionIds
        });
        showToast(ar ? 'تم حفظ بيانات المستند.' : 'Document updated.', 'ok');
        close();
        onSaved?.();
      });
    }
  );
}

function sortAndFilterDocs(docs, progressMap, filter) {
  let list = docs.filter((d) => {
    if (filter === 'trash') return !!d.trashed;
    if (d.trashed) return false;
    if (filter === 'archived') return !!d.archived;
    if (filter === 'all') return !d.archived;
    if (filter === 'pinned') return !!d.pinned && !d.archived;
    if (filter === 'favorites') return !!d.favorite && !d.archived;
    if (filter === 'pdfs') return d.type === 'pdf' && !d.archived;
    if (filter === 'reading') return !!progressMap.get(d.id)?.lastPage && !d.archived;
    if (filter.startsWith('col:')) return (d.collectionIds || []).includes(filter.slice(4));
    if (filter.startsWith('tag:')) return (d.tags || []).includes(filter.slice(4));
    return !d.archived;
  });

  list.sort((a, b) => {
    if (a.pinned !== b.pinned && filter !== 'trash') return a.pinned ? -1 : 1;
    if (activeSort === 'title') return (a.title.ar || '').localeCompare(b.title.ar || '');
    if (activeSort === 'pages') return (b.pageCount || 0) - (a.pageCount || 0);
    if (activeSort === 'size') return (b.fileSize || 0) - (a.fileSize || 0);
    if (activeSort === 'lastRead') return (progressMap.get(b.id)?.lastOpenedAt || 0) - (progressMap.get(a.id)?.lastOpenedAt || 0);
    return (b.addedAt || 0) - (a.addedAt || 0);
  });
  return list;
}

function renderDocsMarkup(docs, viewMode, progressMap, sectionMap, lang) {
  const ar = lang === 'ar';
  if (!docs.length) {
    return `<div class="empty-state">${ar ? 'لا توجد مستندات ضمن هذا العرض حالياً.' : 'No documents match this view.'}</div>`;
  }

  if (viewMode === 'table') {
    return `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th style="width:36px;"></th>
              <th>${ar ? 'المستند' : 'Document'}</th>
              <th>${ar ? 'النوع' : 'Type'}</th>
              <th>${ar ? 'القسم' : 'Section'}</th>
              <th>${ar ? 'الصفحات' : 'Pages'}</th>
              <th>${ar ? 'التقدم' : 'Progress'}</th>
              <th>${ar ? 'إجراءات' : 'Actions'}</th>
            </tr>
          </thead>
          <tbody>
            ${docs.map((d) => {
              const prog = progressMap.get(d.id);
              const sec = sectionMap.get(d.sectionId);
              const checked = selectedIds.has(d.id);
              return `<tr>
                <td><input type="checkbox" data-sel-doc="${escapeHtml(d.id)}" ${checked ? 'checked' : ''} aria-label="Select" /></td>
                <td>
                  <a href="#library/doc/${encodeURIComponent(d.id)}" style="font-weight:600;color:var(--text);">${escapeHtml(t(d.title, lang))}</a>
                  ${d.tags?.length ? `<div class="meta-line">${d.tags.map((tg) => `#${escapeHtml(tg)}`).join(' · ')}</div>` : ''}
                </td>
                <td class="mono">${d.type.toUpperCase()}</td>
                <td>${sec ? escapeHtml(t(sec.title, lang)) : '—'}</td>
                <td class="mono">${d.pageCount}</td>
                <td class="mono">${prog ? `${prog.percent}%` : '—'}</td>
                <td>
                  <div class="row-wrap" style="gap:4px;">
                    <a href="#library/doc/${encodeURIComponent(d.id)}" class="btn btn-primary btn-sm">${ar ? 'فتح' : 'Open'}</a>
                    <button type="button" class="icon-btn ${d.pinned ? 'is-active' : ''}" data-pin-doc="${escapeHtml(d.id)}" style="width:32px;height:32px;" title="${ar ? 'تثبيت' : 'Pin'}">${icon('pin', 14)}</button>
                    <button type="button" class="icon-btn" data-edit-doc="${escapeHtml(d.id)}" style="width:32px;height:32px;" title="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 14)}</button>
                  </div>
                </td>
              </tr>`;
            }).join('')}
          </tbody>
        </table>
      </div>`;
  }

  if (viewMode === 'list') {
    return `<div class="list-rows">${docs.map((d) => {
      const prog = progressMap.get(d.id);
      const sec = sectionMap.get(d.sectionId);
      const checked = selectedIds.has(d.id);
      return `<div class="list-row">
        <div class="row-wrap" style="gap:12px;flex:1;min-width:220px;">
          <input type="checkbox" data-sel-doc="${escapeHtml(d.id)}" ${checked ? 'checked' : ''} aria-label="Select" />
          <div class="mini-doc-thumb">${sanitizeUrl(d.cover) ? `<img src="${escapeHtml(sanitizeUrl(d.cover))}" alt="" loading="lazy" />` : icon(d.type === 'pdf' ? 'filePdf' : 'book', 20)}</div>
          <div class="list-row-main">
            <div class="meta-line">
              <span>${d.type.toUpperCase()}</span>
              <span class="sep">·</span>
              <span class="mono">${d.pageCount} ${ar ? 'ص' : 'p'}</span>
              ${sec ? `<span class="sep">·</span><span>${escapeHtml(t(sec.title, lang))}</span>` : ''}
              ${d.pinned ? `<span class="sep">·</span><span style="color:var(--accent);">${ar ? 'مثبّت' : 'Pinned'}</span>` : ''}
              ${prog ? `<span class="sep">·</span><span class="mono">${prog.percent}%</span>` : ''}
            </div>
            <a href="#library/doc/${encodeURIComponent(d.id)}" class="list-row-title">${escapeHtml(t(d.title, lang))}</a>
            ${d.tags?.length ? `<span class="meta-line">${d.tags.map((tg) => `#${escapeHtml(tg)}`).join(' ')}</span>` : ''}
          </div>
        </div>
        <div class="row-wrap" style="gap:6px;">
          ${d.trashed ? `
            <button type="button" class="btn btn-primary btn-sm" data-restore-doc="${escapeHtml(d.id)}">${ar ? 'استعادة' : 'Restore'}</button>
            <button type="button" class="btn btn-danger btn-sm" data-purge-doc="${escapeHtml(d.id)}">${ar ? 'حذف نهائي' : 'Delete'}</button>
          ` : `
            <a href="#library/doc/${encodeURIComponent(d.id)}${prog?.lastPage ? `?page=${prog.lastPage}` : ''}" class="btn btn-primary btn-sm">${prog?.lastPage ? (ar ? 'متابعة' : 'Continue') : (ar ? 'فتح' : 'Open')}</a>
            <button type="button" class="icon-btn ${d.pinned ? 'is-active' : ''}" data-pin-doc="${escapeHtml(d.id)}" title="${ar ? 'تثبيت' : 'Pin'}">${icon('pin', 15)}</button>
            <button type="button" class="icon-btn ${d.favorite ? 'is-fav' : ''}" data-fav-doc="${escapeHtml(d.id)}" title="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 15)}</button>
            <button type="button" class="icon-btn" data-edit-doc="${escapeHtml(d.id)}" title="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 15)}</button>
          `}
        </div>
      </div>`;
    }).join('')}</div>`;
  }

  return `<div class="grid-3">${docs.map((d) => {
    const prog = progressMap.get(d.id);
    const sec = sectionMap.get(d.sectionId);
    const pct = prog?.percent || 0;
    const checked = selectedIds.has(d.id);
    return `
      <article class="doc-card ${checked ? 'is-selected' : ''}">
        <div class="doc-card-cover-wrap">
          <label class="doc-sel-chk" title="${ar ? 'تحديد' : 'Select'}"><input type="checkbox" data-sel-doc="${escapeHtml(d.id)}" ${checked ? 'checked' : ''} /></label>
          <a href="#library/doc/${encodeURIComponent(d.id)}" class="doc-card-cover">
            ${sanitizeUrl(d.cover) ? `<img src="${escapeHtml(sanitizeUrl(d.cover))}" alt="${escapeHtml(t(d.title, lang))}" loading="lazy" />` : `<div class="doc-cover-fallback">${icon(d.type === 'pdf' ? 'filePdf' : 'book', 32)}</div>`}
          </a>
        </div>
        <div class="doc-card-body">
          <div class="meta-line">
            <span>${d.type.toUpperCase()}</span>
            <span class="sep">·</span>
            <span class="mono">${d.pageCount} ${ar ? 'ص' : 'p'}</span>
            ${d.fileSize ? `<span class="sep">·</span><span class="mono">${formatBytes(d.fileSize)}</span>` : ''}
            ${d.pinned ? `<span class="sep">·</span><span style="color:var(--accent);">${ar ? 'مثبّت' : 'Pinned'}</span>` : ''}
            ${sec ? `<span class="sep">·</span><span>${escapeHtml(t(sec.title, lang))}</span>` : ''}
          </div>
          <a href="#library/doc/${encodeURIComponent(d.id)}" class="card-title">${escapeHtml(t(d.title, lang))}</a>
          ${d.tags?.length ? `<div class="meta-line">${d.tags.slice(0, 4).map((tg) => `#${escapeHtml(tg)}`).join(' · ')}</div>` : ''}
          ${prog?.lastPage ? `<div class="stack-sm" style="gap:4px;"><div class="meta-line" style="justify-content:space-between;"><span>${ar ? `ص ${prog.lastPage}` : `p.${prog.lastPage}`}</span><span class="mono">${pct}%</span></div><div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div></div>` : ''}
          <div class="doc-card-actions">
            ${d.trashed ? `
              <button type="button" class="btn btn-primary btn-sm" data-restore-doc="${escapeHtml(d.id)}">${ar ? 'استعادة' : 'Restore'}</button>
              <button type="button" class="btn btn-danger btn-sm" data-purge-doc="${escapeHtml(d.id)}">${ar ? 'حذف نهائي' : 'Purge'}</button>
            ` : `
              <a href="#library/doc/${encodeURIComponent(d.id)}${prog?.lastPage ? `?page=${prog.lastPage}` : ''}" class="btn btn-primary btn-sm">${prog?.lastPage ? (ar ? 'متابعة' : 'Continue') : (ar ? 'فتح' : 'Open')}</a>
              <button type="button" class="icon-btn ${d.pinned ? 'is-active' : ''}" data-pin-doc="${escapeHtml(d.id)}" title="${ar ? 'تثبيت' : 'Pin'}">${icon('pin', 15)}</button>
              <button type="button" class="icon-btn ${d.favorite ? 'is-fav' : ''}" data-fav-doc="${escapeHtml(d.id)}" title="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 15)}</button>
              <button type="button" class="icon-btn ${d.archived ? 'is-active' : ''}" data-arch-doc="${escapeHtml(d.id)}" title="${d.archived ? (ar ? 'إلغاء الأرشفة' : 'Unarchive') : (ar ? 'أرشفة' : 'Archive')}">${icon('archive', 15)}</button>
              <button type="button" class="icon-btn" data-edit-doc="${escapeHtml(d.id)}" title="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 15)}</button>
              ${d.type === 'pdf' ? `<button type="button" class="icon-btn" data-dl-doc="${escapeHtml(d.id)}" title="${ar ? 'تحميل PDF' : 'Download'}">${icon('download', 15)}</button>` : ''}
              ${!d.isBuiltIn ? `<button type="button" class="icon-btn" data-trash-doc="${escapeHtml(d.id)}" title="${ar ? 'نقل للسلة' : 'Move to Trash'}">${icon('trash', 15)}</button>` : ''}
            `}
          </div>
        </div>
      </article>`;
  }).join('')}</div>`;
}

export async function renderLibrary(root, { lang, param, query, sectionMode = false }) {
  destroyActiveReader();
  await migrateLegacyLibraryProgress(BUILT_IN_SECTIONS);
  const ar = lang === 'ar';

  if (param && param.startsWith('doc/')) {
    const raw = param.slice(4);
    const [docPart, qStr] = raw.split('?');
    const sp = new URLSearchParams(qStr || '');
    const page = query?.page || sp.get('page') || null;
    await renderDocumentReader(root, { lang, docId: safeDecodeURIComponent(docPart), initialPage: page ? Number(page) : null });
    return;
  }

  let activeSectionId = null;
  if (param && param.startsWith('section/')) activeSectionId = param.slice(8);
  else if (param && param !== 'manage') activeSectionId = param;

  const [prefs, allSections, allDocs, collections, tags, progressRows] = await Promise.all([
    getSettings(),
    getAllSections({ includeHidden: true, includeDeleted: false }),
    getAllDocuments({ includeArchived: true, includeTrashed: true }),
    getAllCollections(),
    getAllTags(),
    getAllReadingProgress()
  ]);

  const sectionMap = new Map(allSections.map((s) => [s.id, s]));
  const progressMap = new Map(progressRows.map((p) => [p.docId, p]));
  const viewMode = prefs.libraryViewMode || 'grid';
  const rerender = () => renderLibrary(root, { lang, param, query, sectionMode });

  if (sectionMode || param === 'manage') {
    await renderSectionManager(root, { lang, allSections, docs: allDocs.filter((d) => !d.trashed) });
    return;
  }

  if (activeSectionId) {
    const sec = sectionMap.get(activeSectionId);
    if (!sec) {
      root.innerHTML = `<div class="empty-state"><p>${ar ? 'القسم غير موجود.' : 'Section not found.'}</p><a href="#library" class="btn btn-primary btn-sm">${ar ? 'العودة إلى المكتبة' : 'Back to Library'}</a></div>`;
      return;
    }
    await renderSectionDetail(root, { lang, sec, allSections, sectionMap, docs: allDocs.filter((d) => !d.trashed), collections, progressMap, viewMode, rerender });
    return;
  }

  const activeDocs = allDocs.filter((d) => !d.trashed);
  const trashedCount = allDocs.filter((d) => d.trashed).length;
  const archivedCount = allDocs.filter((d) => d.archived && !d.trashed).length;
  const pinnedCount = activeDocs.filter((d) => d.pinned).length;
  const favCount = activeDocs.filter((d) => d.favorite).length;
  const pdfCount = activeDocs.filter((d) => d.type === 'pdf').length;
  const totalPages = activeDocs.reduce((s, d) => s + (Number(d.pageCount) || 0), 0);
  const visibleSections = allSections.filter((s) => !s.hidden && !s.parentId);
  const filteredDocs = sortAndFilterDocs(allDocs, progressMap, activeSmartFilter);

  const smartTabs = [
    { id: 'all', label: ar ? `الكل (${activeDocs.length - archivedCount})` : `All (${activeDocs.length - archivedCount})` },
    { id: 'pinned', label: ar ? `مثبّت (${pinnedCount})` : `Pinned (${pinnedCount})` },
    { id: 'favorites', label: ar ? `مفضلة (${favCount})` : `Favorites (${favCount})` },
    { id: 'pdfs', label: ar ? `PDF (${pdfCount})` : `PDFs (${pdfCount})` },
    { id: 'reading', label: ar ? 'قيد القراءة' : 'In Progress' },
    { id: 'archived', label: ar ? `الأرشيف (${archivedCount})` : `Archived (${archivedCount})` },
    { id: 'trash', label: ar ? `السلة (${trashedCount})` : `Trash (${trashedCount})` }
  ];

  root.innerHTML = `
    <div class="stack">
      <section class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'المكتبة الرقمية المتقدمة' : 'Digital Library Pro'}</h1>
          <p class="page-subtitle">${ar ? 'مجموعات ذكية ومخصصة، وسوم، أرشيف، سلة محذوفات، إجراءات جماعية، عروض متعددة، ودعم PDF.js محلي.' : 'Smart & custom collections, tags, archive, trash, bulk actions, Grid/List/Table views, and local PDF.js reader.'}</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="lib-import-pdf-btn">${icon('upload', 16)}<span>${ar ? 'استيراد PDF' : 'Import PDF'}</span></button>
          <button type="button" class="btn btn-secondary" id="lib-add-col-btn">${icon('collection', 16)}<span>${ar ? 'مجموعة جديدة' : 'Collection'}</span></button>
          <a href="#sections" class="btn btn-secondary">${icon('sections', 16)}<span>${ar ? 'الأقسام' : 'Sections'}</span></a>
        </div>
      </section>

      <section class="kpi-strip">
        <div class="kpi-cell"><span class="kpi-label">${ar ? 'الأقسام' : 'Sections'}</span><span class="kpi-value">${allSections.filter((s) => !s.hidden).length}</span><span class="kpi-sub">${collections.length} ${ar ? 'مجموعات' : 'collections'}</span></div>
        <div class="kpi-cell"><span class="kpi-label">${ar ? 'الوثائق' : 'Documents'}</span><span class="kpi-value">${activeDocs.length}</span><span class="kpi-sub">${pdfCount} PDF · ${activeDocs.length - pdfCount} WebP</span></div>
        <div class="kpi-cell"><span class="kpi-label">${ar ? 'الصفحات' : 'Total Pages'}</span><span class="kpi-value">${totalPages}</span><span class="kpi-sub">${pinnedCount} ${ar ? 'مثبّت' : 'pinned'}</span></div>
        <div class="kpi-cell"><span class="kpi-label">${ar ? 'الوسوم والمفضلة' : 'Tags & Stars'}</span><span class="kpi-value">${tags.length}</span><span class="kpi-sub">${favCount} ${ar ? 'مفضلة' : 'favorited'}</span></div>
      </section>

      <section class="panel stack-sm">
        <input type="search" class="input" id="lib-home-search" placeholder="${ar ? 'ابحث في الأقسام والمستندات والصفحات الـ 347 وملفات PDF...' : 'Search sections, documents, 347 pages, and local PDFs...'}" />
        <div id="lib-home-search-results" hidden></div>
      </section>

      <section class="stack-sm">
        <div class="row-wrap" style="justify-content:space-between;gap:10px;">
          <div class="segmented" role="tablist">
            ${smartTabs.map((st) => `<button type="button" class="seg-btn ${activeSmartFilter === st.id ? 'is-active' : ''}" data-smart="${st.id}">${escapeHtml(st.label)}</button>`).join('')}
          </div>
          <div class="row-wrap" style="gap:6px;">
            <select class="select" id="lib-sort" style="min-height:38px;width:auto;">
              <option value="recent" ${activeSort === 'recent' ? 'selected' : ''}>${ar ? 'الأحدث إضافة' : 'Recently Added'}</option>
              <option value="lastRead" ${activeSort === 'lastRead' ? 'selected' : ''}>${ar ? 'الأحدث قراءة' : 'Recently Read'}</option>
              <option value="title" ${activeSort === 'title' ? 'selected' : ''}>${ar ? 'الاسم أ-ي' : 'Title A–Z'}</option>
              <option value="pages" ${activeSort === 'pages' ? 'selected' : ''}>${ar ? 'الأكثر صفحات' : 'Most Pages'}</option>
              <option value="size" ${activeSort === 'size' ? 'selected' : ''}>${ar ? 'الحجم الأكبر' : 'Largest Size'}</option>
            </select>
            <div class="segmented">
              <button type="button" class="seg-btn ${viewMode === 'grid' ? 'is-active' : ''}" data-view="grid" title="${ar ? 'شبكة' : 'Grid'}">${icon('grid', 15)}</button>
              <button type="button" class="seg-btn ${viewMode === 'list' ? 'is-active' : ''}" data-view="list" title="${ar ? 'قائمة' : 'List'}">${icon('list', 15)}</button>
              <button type="button" class="seg-btn ${viewMode === 'table' ? 'is-active' : ''}" data-view="table" title="${ar ? 'جدول' : 'Table'}">${icon('table', 15)}</button>
            </div>
          </div>
        </div>

        ${(collections.length || tags.length) ? `
          <div class="row-wrap" style="gap:6px;">
            ${collections.map((c) => `
              <span class="chip-btn ${activeSmartFilter === `col:${c.id}` ? 'is-active-chip' : ''}" style="padding-inline-end:6px;">
                <button type="button" style="all:unset;display:inline-flex;align-items:center;gap:4px;cursor:pointer;" data-smart="col:${escapeHtml(c.id)}">${icon('collection', 13)} ${escapeHtml(t(c.name, lang))}</button>
                <button type="button" style="all:unset;cursor:pointer;opacity:0.7;padding-inline:4px;" data-del-col="${escapeHtml(c.id)}" title="${ar ? 'حذف المجموعة' : 'Delete collection'}" aria-label="${ar ? 'حذف المجموعة' : 'Delete collection'}">×</button>
              </span>`).join('')}
            ${tags.slice(0, 12).map((tg) => `<button type="button" class="control-chip ${activeSmartFilter === `tag:${tg.tag}` ? 'is-active-chip' : ''}" data-smart="tag:${escapeHtml(tg.tag)}">#${escapeHtml(tg.tag)} (${tg.count})</button>`).join('')}
          </div>
        ` : ''}

        ${selectedIds.size > 0 ? `
          <div class="bulk-bar">
            <span class="mono" style="font-weight:600;">${selectedIds.size} ${ar ? 'محدد' : 'selected'}</span>
            <button type="button" class="btn btn-secondary btn-sm" data-bulk="pin">${icon('pin', 14)} ${ar ? 'تثبيت' : 'Pin'}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-bulk="favorite">${icon('star', 14)} ${ar ? 'مفضلة' : 'Star'}</button>
            <button type="button" class="btn btn-secondary btn-sm" data-bulk="archive">${icon('archive', 14)} ${ar ? 'أرشفة' : 'Archive'}</button>
            <select class="select" id="bulk-move-sec" style="min-height:34px;width:auto;"><option value="">${ar ? 'نقل إلى قسم...' : 'Move to...'}</option>${allSections.map((s) => `<option value="${escapeHtml(s.id)}">${escapeHtml(t(s.title, lang))}</option>`).join('')}</select>
            ${activeSmartFilter === 'trash'
              ? `<button type="button" class="btn btn-primary btn-sm" data-bulk="restore">${ar ? 'استعادة' : 'Restore'}</button>`
              : `<button type="button" class="btn btn-danger btn-sm" data-bulk="trash">${ar ? 'نقل للسلة' : 'Trash'}</button>`}
            <button type="button" class="btn btn-ghost btn-sm" id="bulk-clear">${ar ? 'إلغاء التحديد' : 'Clear'}</button>
          </div>
        ` : ''}

        ${activeSmartFilter === 'trash' && trashedCount > 0 ? `
          <div class="row-wrap" style="justify-content:flex-end;">
            <button type="button" class="btn btn-danger btn-sm" id="empty-trash-btn">${icon('trash', 14)} ${ar ? 'إفراغ السلة نهائياً' : 'Empty Trash'}</button>
          </div>` : ''}

        ${renderDocsMarkup(filteredDocs, viewMode, progressMap, sectionMap, lang)}
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'أقسام المكتبة' : 'Library Sections'}</h2>
          <button type="button" class="btn btn-ghost btn-sm" id="lib-add-sec-btn">${icon('plus', 15)}<span>${ar ? 'قسم جديد' : 'New Section'}</span></button>
        </div>
        <div class="grid-3">
          ${visibleSections.map((s) => {
            const sDocs = activeDocs.filter((d) => d.sectionId === s.id);
            const sPages = sDocs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);
            return `<article class="section-card">
              <div class="section-card-head">
                <div class="section-card-icon">${icon(s.icon || 'folder', 22)}</div>
                <button type="button" class="icon-btn ${s.favorite ? 'is-fav' : ''}" data-fav-sec="${escapeHtml(s.id)}">${icon('star', 16)}</button>
              </div>
              <a href="#library/section/${encodeURIComponent(s.id)}" class="section-card-title">${escapeHtml(s.title.ar)}</a>
              <span class="section-card-en ltr">${escapeHtml(s.title.en)}</span>
              <p class="card-desc line-clamp-2">${escapeHtml(t(s.description, lang))}</p>
              <div class="meta-line"><span class="mono">${sDocs.length} ${ar ? 'وثيقة' : 'docs'}</span><span class="sep">·</span><span class="mono">${sPages} ${ar ? 'ص' : 'p'}</span></div>
              <a href="#library/section/${encodeURIComponent(s.id)}" class="btn btn-secondary btn-sm" style="margin-top:auto;">${ar ? 'فتح القسم' : 'Open Section'}</a>
            </article>`;
          }).join('')}
        </div>
      </section>
    </div>
  `;

  root.querySelector('#lib-import-pdf-btn')?.addEventListener('click', () => openImportPdfModal(lang, allSections, collections, '', rerender));
  root.querySelector('#lib-add-col-btn')?.addEventListener('click', () => openCollectionModal(lang, rerender));
  root.querySelector('#lib-add-sec-btn')?.addEventListener('click', () => openSectionModal(lang, null, allSections, rerender));
  root.querySelector('#lib-sort')?.addEventListener('change', (e) => { activeSort = e.target.value; rerender(); });

  root.querySelectorAll('[data-smart]').forEach((b) => b.addEventListener('click', () => {
    const val = b.getAttribute('data-smart');
    activeSmartFilter = (activeSmartFilter === val && (val.startsWith('col:') || val.startsWith('tag:'))) ? 'all' : val;
    selectedIds.clear();
    rerender();
  }));
  root.querySelectorAll('[data-view]').forEach((b) => b.addEventListener('click', async () => {
    await saveSettings({ libraryViewMode: b.getAttribute('data-view') });
    rerender();
  }));
  root.querySelector('#empty-trash-btn')?.addEventListener('click', () => {
    openModal(
      ar ? 'إفراغ سلة المحذوفات' : 'Empty Trash',
      `<div class="stack-sm"><p>${ar ? 'سيتم حذف جميع ملفات PDF الموجودة في السلة نهائياً من متصفحك.' : 'Permanently delete all PDFs in trash?'}</p><div class="row-wrap" style="justify-content:flex-end;"><button type="button" class="btn btn-ghost" id="et-c">${ar ? 'إلغاء' : 'Cancel'}</button><button type="button" class="btn btn-danger" id="et-ok">${ar ? 'حذف نهائي' : 'Empty'}</button></div></div>`,
      (mr, close) => {
        mr.querySelector('#et-c')?.addEventListener('click', close);
        mr.querySelector('#et-ok')?.addEventListener('click', async () => {
          const n = await emptyTrash();
          selectedIds.clear();
          close();
          showToast(ar ? `تم حذف ${n} ملف نهائياً.` : `Deleted ${n} file(s).`, 'ok');
          rerender();
        });
      }
    );
  });

  bindDocActions(root, allDocs, allSections, collections, rerender, lang);
  bindSectionFavs(root, rerender, lang);

  root.querySelectorAll('[data-del-col]').forEach((b) => b.addEventListener('click', (e) => {
    e.stopPropagation();
    const cid = b.getAttribute('data-del-col');
    openModal(
      ar ? 'حذف المجموعة' : 'Delete Collection',
      `<div class="stack-sm"><p>${ar ? 'سيتم حذف المجموعة وإزالة ارتباطها بالمستندات دون حذف أي مستند.' : 'Remove this collection without deleting any documents?'}</p><div class="row-wrap" style="justify-content:flex-end;"><button type="button" class="btn btn-ghost" id="dc-c">${ar ? 'إلغاء' : 'Cancel'}</button><button type="button" class="btn btn-danger" id="dc-ok">${ar ? 'حذف' : 'Delete'}</button></div></div>`,
      (mr, close) => {
        mr.querySelector('#dc-c')?.addEventListener('click', close);
        mr.querySelector('#dc-ok')?.addEventListener('click', async () => {
          await deleteCollection(cid);
          if (activeSmartFilter === `col:${cid}`) activeSmartFilter = 'all';
          close();
          showToast(ar ? 'تم حذف المجموعة.' : 'Collection removed.', 'ok');
          rerender();
        });
      }
    );
  }));

  let sTimer = null;
  const sInput = root.querySelector('#lib-home-search');
  const sOut = root.querySelector('#lib-home-search-results');
  sInput?.addEventListener('input', () => {
    clearTimeout(sTimer);
    const val = sInput.value.trim();
    if (val.length < 2) { if (sOut) { sOut.hidden = true; sOut.innerHTML = ''; } return; }
    sTimer = setTimeout(async () => {
      const results = await searchLibrary({ query: val, limit: 25 });
      if (!sOut) return;
      sOut.hidden = false;
      sOut.innerHTML = results.length
        ? `<div class="list-rows" style="margin-top:8px;">${results.map((r) => `<a href="${escapeHtml(sanitizeRoute(r.route, '#library'))}" class="list-row"><div class="list-row-main"><span class="meta-line">${escapeHtml(r.kind.toUpperCase())}${r.page ? ` · ${ar ? `ص ${r.page}` : `p.${r.page}`}` : ''}</span><span class="list-row-title">${escapeHtml(lang === 'ar' ? r.titleAr : r.titleEn)}</span>${r.snippet ? `<span class="list-row-sub">${escapeHtml(r.snippet)}</span>` : ''}</div></a>`).join('')}</div>`
        : `<p class="card-desc" style="margin-top:8px;">${ar ? 'لا توجد نتائج.' : 'No results.'}</p>`;
    }, 180);
  });
}

async function renderSectionDetail(root, { lang, sec, allSections, sectionMap, docs, collections, progressMap, viewMode, rerender }) {
  const ar = lang === 'ar';
  const subSections = allSections.filter((s) => s.parentId === sec.id && !s.hidden);
  const secDocs = docs.filter((d) => d.sectionId === sec.id);
  const parentSec = sec.parentId ? sectionMap.get(sec.parentId) : null;

  root.innerHTML = `
    <div class="stack">
      <div class="row-wrap" style="justify-content:space-between;">
        <a href="${parentSec ? `#library/section/${encodeURIComponent(parentSec.id)}` : '#library'}" class="btn btn-ghost btn-sm">${icon(ar ? 'chevronRight' : 'chevronLeft', 16)}<span>${parentSec ? escapeHtml(t(parentSec.title, lang)) : (ar ? 'المكتبة' : 'Library')}</span></a>
        <div class="row-wrap">
          <button type="button" class="btn btn-secondary btn-sm" id="sd-import-pdf">${icon('upload', 15)} ${ar ? 'استيراد PDF' : 'Import PDF'}</button>
          <button type="button" class="btn btn-secondary btn-sm" id="sd-add-sub">${icon('plus', 15)} ${ar ? 'قسم فرعي' : 'Sub-section'}</button>
          <button type="button" class="icon-btn" id="sd-edit-btn">${icon('edit', 16)}</button>
        </div>
      </div>
      <section class="panel stack-sm">
        <div class="row-wrap" style="gap:14px;">
          <div class="section-card-icon" style="width:48px;height:48px;">${icon(sec.icon || 'folder', 24)}</div>
          <div>
            <h1 class="page-title">${escapeHtml(t(sec.title, lang))}</h1>
            <p class="page-subtitle">${escapeHtml(t(sec.description, lang))}</p>
          </div>
        </div>
      </section>
      ${subSections.length ? `<div class="grid-3">${subSections.map((sub) => `<a href="#library/section/${encodeURIComponent(sub.id)}" class="card card-interactive"><h3 class="card-title">${escapeHtml(t(sub.title, lang))}</h3><p class="card-desc">${escapeHtml(t(sub.description, lang))}</p></a>`).join('')}</div>` : ''}
      ${renderDocsMarkup(secDocs, viewMode, progressMap, sectionMap, lang)}
    </div>`;

  root.querySelector('#sd-import-pdf')?.addEventListener('click', () => openImportPdfModal(lang, allSections, collections, sec.id, rerender));
  root.querySelector('#sd-add-sub')?.addEventListener('click', () => openSectionModal(lang, { parentId: sec.id, category: sec.category, title: { ar: '', en: '' }, description: { ar: '', en: '' } }, allSections, rerender));
  root.querySelector('#sd-edit-btn')?.addEventListener('click', () => openSectionModal(lang, sec, allSections, rerender));
  bindDocActions(root, docs, allSections, collections, rerender, lang);
}

async function renderSectionManager(root, { lang, allSections, docs }) {
  const ar = lang === 'ar';
  const rerender = () => renderLibrary(root, { lang, sectionMode: true });
  const sectionMap = new Map(allSections.map((s) => [s.id, s]));

  root.innerHTML = `
    <div class="stack">
      <section class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'إدارة أقسام المكتبة' : 'Section Manager'}</h1>
          <p class="page-subtitle">${ar ? 'إضافة وتعديل وترتيب وإخفاء وحذف الأقسام الرئيسية والفرعية محلياً في IndexedDB.' : 'Manage sections and sub-sections locally in IndexedDB.'}</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="sm-add-btn">${icon('plus', 15)} ${ar ? 'إضافة قسم' : 'Add'}</button>
          <button type="button" class="btn btn-secondary" id="sm-export-btn">${icon('download', 15)} JSON</button>
          <label class="btn btn-secondary" style="cursor:pointer;">${icon('upload', 15)} ${ar ? 'استيراد' : 'Import'}<input type="file" id="sm-import-input" accept="application/json" hidden /></label>
          <button type="button" class="btn btn-ghost btn-sm" id="sm-restore-btn">${ar ? 'استعادة الأساسية' : 'Restore'}</button>
        </div>
      </section>
      <div class="list-rows">
        ${allSections.map((s, idx) => {
          const cnt = docs.filter((d) => d.sectionId === s.id).length;
          const parent = s.parentId ? sectionMap.get(s.parentId) : null;
          return `<div class="list-row sm-row" style="${s.hidden ? 'opacity:0.6;' : ''}">
            <div class="row-wrap" style="gap:10px;flex:1;">
              <div class="section-card-icon" style="width:36px;height:36px;">${icon(s.icon || 'folder', 17)}</div>
              <div class="list-row-main">
                <a href="#library/section/${encodeURIComponent(s.id)}" class="list-row-title">${escapeHtml(s.title.ar)} <span class="ltr" style="color:var(--text-muted);font-weight:400;">/ ${escapeHtml(s.title.en)}</span></a>
                <span class="meta-line">${s.isBuiltIn ? (ar ? 'أساسي' : 'Built-in') : (ar ? 'مخصص' : 'Custom')} · ${cnt} ${ar ? 'وثيقة' : 'docs'}${parent ? ` · ${escapeHtml(t(parent.title, lang))}` : ''}</span>
              </div>
            </div>
            <div class="row-wrap" style="gap:4px;">
              <button type="button" class="icon-btn" data-move-up="${escapeHtml(s.id)}" ${idx === 0 ? 'disabled' : ''}>${icon('arrowUp', 15)}</button>
              <button type="button" class="icon-btn" data-move-down="${escapeHtml(s.id)}" ${idx === allSections.length - 1 ? 'disabled' : ''}>${icon('arrowDown', 15)}</button>
              <button type="button" class="icon-btn ${s.favorite ? 'is-fav' : ''}" data-fav-sec="${escapeHtml(s.id)}">${icon('star', 15)}</button>
              <button type="button" class="icon-btn" data-hide-sec="${escapeHtml(s.id)}">${icon(s.hidden ? 'eyeOff' : 'eye', 15)}</button>
              <button type="button" class="icon-btn" data-edit-sec="${escapeHtml(s.id)}">${icon('edit', 15)}</button>
              <button type="button" class="icon-btn" data-del-sec="${escapeHtml(s.id)}">${icon('trash', 15)}</button>
            </div>
          </div>`;
        }).join('')}
      </div>
    </div>`;

  root.querySelector('#sm-add-btn')?.addEventListener('click', () => openSectionModal(lang, null, allSections, rerender));
  root.querySelector('#sm-export-btn')?.addEventListener('click', async () => downloadJson(`electrofix-sections-${new Date().toISOString().slice(0, 10)}.json`, await exportSectionsJson()));
  root.querySelector('#sm-import-input')?.addEventListener('change', async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    try { await importSectionsJson(await readJsonFile(f), 'merge'); showToast(ar ? 'تم الاستيراد.' : 'Imported.', 'ok'); rerender(); }
    catch { showToast(ar ? 'ملف غير صالح.' : 'Invalid file.', 'error'); }
  });
  root.querySelector('#sm-restore-btn')?.addEventListener('click', async () => { await restoreDeletedBuiltInSections(); rerender(); });
  root.querySelectorAll('[data-move-up]').forEach((b) => b.addEventListener('click', async () => { await moveSectionOrder(b.getAttribute('data-move-up'), 'up'); rerender(); }));
  root.querySelectorAll('[data-move-down]').forEach((b) => b.addEventListener('click', async () => { await moveSectionOrder(b.getAttribute('data-move-down'), 'down'); rerender(); }));
  root.querySelectorAll('[data-hide-sec]').forEach((b) => b.addEventListener('click', async () => { await toggleSectionHidden(b.getAttribute('data-hide-sec')); rerender(); }));
  root.querySelectorAll('[data-edit-sec]').forEach((b) => b.addEventListener('click', async () => { const s = await getSectionById(b.getAttribute('data-edit-sec')); if (s) openSectionModal(lang, s, allSections, rerender); }));
  root.querySelectorAll('[data-del-sec]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-del-sec');
    openModal(ar ? 'تأكيد حذف القسم' : 'Delete Section', `<div class="stack-sm"><p>${ar ? 'حذف هذا القسم محلياً؟' : 'Delete this section locally?'}</p><div class="row-wrap" style="justify-content:flex-end;"><button type="button" class="btn btn-ghost" id="ds-c">${ar ? 'إلغاء' : 'Cancel'}</button><button type="button" class="btn btn-danger" id="ds-ok">${ar ? 'حذف' : 'Delete'}</button></div></div>`,
      (mr, close) => { mr.querySelector('#ds-c')?.addEventListener('click', close); mr.querySelector('#ds-ok')?.addEventListener('click', async () => { await deleteSection(id); close(); rerender(); }); });
  }));
  bindSectionFavs(root, rerender, lang);
}

function bindSectionFavs(scope, rerender, lang) {
  scope.querySelectorAll('[data-fav-sec]').forEach((btn) => btn.addEventListener('click', async () => {
    await toggleSectionFavorite(btn.getAttribute('data-fav-sec'));
    rerender();
  }));
}

function bindDocActions(scope, docs, sections, collections, rerender, lang) {
  const ar = lang === 'ar';
  scope.querySelectorAll('[data-sel-doc]').forEach((chk) => chk.addEventListener('change', () => {
    const id = chk.getAttribute('data-sel-doc');
    if (chk.checked) selectedIds.add(id); else selectedIds.delete(id);
    rerender();
  }));
  scope.querySelectorAll('[data-bulk]').forEach((b) => b.addEventListener('click', async () => {
    const n = await bulkUpdateDocuments([...selectedIds], b.getAttribute('data-bulk'));
    selectedIds.clear();
    showToast(ar ? `تم تنفيذ العملية على ${n} مستند.` : `Updated ${n} document(s).`, 'ok');
    rerender();
  }));
  scope.querySelector('#bulk-move-sec')?.addEventListener('change', async (e) => {
    if (!e.target.value) return;
    const n = await bulkUpdateDocuments([...selectedIds], 'move-section', e.target.value);
    selectedIds.clear();
    showToast(ar ? `تم نقل ${n} مستند.` : `Moved ${n} document(s).`, 'ok');
    rerender();
  });
  scope.querySelector('#bulk-clear')?.addEventListener('click', () => { selectedIds.clear(); rerender(); });

  scope.querySelectorAll('[data-pin-doc]').forEach((b) => b.addEventListener('click', async () => { await toggleDocumentPin(b.getAttribute('data-pin-doc')); rerender(); }));
  scope.querySelectorAll('[data-fav-doc]').forEach((b) => b.addEventListener('click', async () => { await toggleDocumentFavorite(b.getAttribute('data-fav-doc')); rerender(); }));
  scope.querySelectorAll('[data-arch-doc]').forEach((b) => b.addEventListener('click', async () => { await toggleDocumentArchive(b.getAttribute('data-arch-doc')); rerender(); }));
  scope.querySelectorAll('[data-edit-doc]').forEach((b) => b.addEventListener('click', () => {
    const d = docs.find((x) => x.id === b.getAttribute('data-edit-doc'));
    if (d) openEditDocumentModal(lang, d, sections, collections, rerender);
  }));
  scope.querySelectorAll('[data-dl-doc]').forEach((b) => b.addEventListener('click', async () => {
    try { await downloadDocumentOriginal(b.getAttribute('data-dl-doc')); } catch (err) { showToast(String(err?.message || err), 'error'); }
  }));
  scope.querySelectorAll('[data-trash-doc]').forEach((b) => b.addEventListener('click', async () => {
    await trashLocalDocument(b.getAttribute('data-trash-doc'));
    showToast(ar ? 'نُقل إلى سلة المحذوفات.' : 'Moved to trash.', 'ok');
    rerender();
  }));
  scope.querySelectorAll('[data-restore-doc]').forEach((b) => b.addEventListener('click', async () => {
    await restoreLocalDocument(b.getAttribute('data-restore-doc'));
    showToast(ar ? 'تمت استعادة المستند.' : 'Document restored.', 'ok');
    rerender();
  }));
  scope.querySelectorAll('[data-purge-doc]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-purge-doc');
    openModal(ar ? 'حذف نهائي' : 'Permanent Delete', `<div class="stack-sm"><p>${ar ? 'حذف ملف PDF نهائياً من المتصفح؟' : 'Delete this PDF permanently?'}</p><div class="row-wrap" style="justify-content:flex-end;"><button type="button" class="btn btn-ghost" id="pd-c">${ar ? 'إلغاء' : 'Cancel'}</button><button type="button" class="btn btn-danger" id="pd-ok">${ar ? 'حذف نهائي' : 'Delete'}</button></div></div>`,
      (mr, close) => { mr.querySelector('#pd-c')?.addEventListener('click', close); mr.querySelector('#pd-ok')?.addEventListener('click', async () => { await deleteLocalDocument(id); await resetReadingProgress(id); close(); rerender(); }); });
  }));
}
