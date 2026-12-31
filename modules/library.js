/* ELECTROFIX — Digital Library Hub, Section Manager & Unified Document Center
   Supports both repository-hosted WebP page books (347 pages) and locally imported
   real PDF files stored in IndexedDB. Clearly distinguishes local storage vs GitHub Pages. */
import { SECTIONS as BUILT_IN_SECTIONS } from '../data/library-sections.js';
import { escapeHtml, t, showToast, openModal, downloadJson, readJsonFile } from './utils.js';
import { icon, SECTION_ICON_OPTIONS } from './icons.js';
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
  importPdfFile,
  updateDocumentMetadata,
  toggleDocumentFavorite,
  moveDocumentToSection,
  deleteLocalDocument,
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
        <div class="field">
          <label class="field-label" for="sec-title-ar">${ar ? 'اسم القسم (عربي)' : 'Arabic Title'}</label>
          <input class="input" id="sec-title-ar" required value="${escapeHtml(existing?.title?.ar || '')}" placeholder="${ar ? 'مثال: صيانة اللوحات الأم' : 'e.g. Motherboard Repair'}" />
        </div>
        <div class="field">
          <label class="field-label" for="sec-title-en">${ar ? 'اسم القسم (إنجليزي)' : 'English Title'}</label>
          <input class="input" id="sec-title-en" value="${escapeHtml(existing?.title?.en || '')}" placeholder="e.g. Motherboard Repair" dir="ltr" />
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="sec-desc-ar">${ar ? 'الوصف (عربي)' : 'Arabic Description'}</label>
        <textarea class="textarea" id="sec-desc-ar" style="min-height:68px;">${escapeHtml(existing?.description?.ar || '')}</textarea>
      </div>
      <div class="field">
        <label class="field-label" for="sec-desc-en">${ar ? 'الوصف (إنجليزي)' : 'English Description'}</label>
        <textarea class="textarea" id="sec-desc-en" style="min-height:68px;" dir="ltr">${escapeHtml(existing?.description?.en || '')}</textarea>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="sec-cat">${ar ? 'التصنيف' : 'Category'}</label>
          <select class="select" id="sec-cat">
            ${SECTION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `
              <option value="${c.id}" ${(existing?.category || 'general') === c.id ? 'selected' : ''}>${escapeHtml(t(c.label, lang))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="sec-icon">${ar ? 'الأيقونة' : 'Icon'}</label>
          <select class="select" id="sec-icon">
            ${SECTION_ICON_OPTIONS.map((opt) => `
              <option value="${opt.id}" ${(existing?.icon || 'folder') === opt.id ? 'selected' : ''}>${escapeHtml(t(opt.label, lang))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="sec-parent">${ar ? 'قسم رئيسي (اختياري لإنشاء قسم فرعي)' : 'Parent Section (optional sub-section)'}</label>
        <select class="select" id="sec-parent">
          <option value="">${ar ? '— قسم رئيسي مستقل —' : '— Top-level section —'}</option>
          ${parentCandidates.map((s) => `
            <option value="${escapeHtml(s.id)}" ${existing?.parentId === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}
        </select>
      </div>
      <div class="field">
        <label class="field-label" for="sec-cover">${ar ? 'صورة الغلاف (مسار نسبي أو رابط)' : 'Cover Image Path (optional)'}</label>
        <input class="input" id="sec-cover" value="${escapeHtml(existing?.cover || '')}" placeholder="./assets/images/hero-workbench.jpg" dir="ltr" />
        <div class="cover-preset-row">
          ${coverPresets.map((src) => `<button type="button" class="cover-preset-btn" data-preset="${src}" title="${src}"><img src="${src}" alt="" loading="lazy" /></button>`).join('')}
        </div>
      </div>
      <p class="meta-line">${ar ? 'تُحفظ التغييرات محلياً في IndexedDB ولا تُعدّل مستودع GitHub مباشرة.' : 'Changes are saved locally in IndexedDB and do not modify GitHub directly.'}</p>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="sec-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ القسم' : 'Save Section'}</button>
      </div>
    </form>`,
    (modalRoot, close) => {
      modalRoot.querySelectorAll('[data-preset]').forEach((b) => {
        b.addEventListener('click', () => {
          const inp = modalRoot.querySelector('#sec-cover');
          if (inp) inp.value = b.getAttribute('data-preset');
        });
      });
      modalRoot.querySelector('#sec-cancel-btn')?.addEventListener('click', close);
      modalRoot.querySelector('#sec-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
          await saveSection({
            id: existing?.id,
            titleAr: modalRoot.querySelector('#sec-title-ar').value,
            titleEn: modalRoot.querySelector('#sec-title-en').value,
            descAr: modalRoot.querySelector('#sec-desc-ar').value,
            descEn: modalRoot.querySelector('#sec-desc-en').value,
            category: modalRoot.querySelector('#sec-cat').value,
            icon: modalRoot.querySelector('#sec-icon').value,
            parentId: modalRoot.querySelector('#sec-parent').value || null,
            cover: modalRoot.querySelector('#sec-cover').value
          });
          showToast(existing ? (ar ? 'تم تحديث القسم محلياً.' : 'Section updated locally.') : (ar ? 'تمت إضافة القسم الجديد.' : 'New section created.'), 'ok');
          close();
          if (typeof onSaved === 'function') onSaved();
        } catch (err) {
          showToast(String(err?.message || err), 'error');
        }
      });
    }
  );
}

function openImportPdfModal(lang, sections, defaultSectionId = '', onDone = null) {
  const ar = lang === 'ar';
  openModal(
    ar ? 'استيراد ملف PDF إلى المكتبة المحلية' : 'Import PDF to Local Library',
    `<form id="pdf-import-form" class="stack-sm">
      <div class="notice notice-ok">
        <span class="notice-title">${ar ? 'خصوصية وتخزين محلي' : 'Local Private Storage'}</span>
        <span>${ar ? 'يُحفظ ملف PDF بالكامل داخل متصفحك عبر IndexedDB ويعمل دون اتصال. لا يُرفع الملف إلى الإنترنت ولا يُضاف تلقائياً إلى GitHub.' : 'PDF files are stored locally inside your browser via IndexedDB for offline access. Nothing is uploaded to a server or GitHub.'}</span>
      </div>
      <div class="field">
        <label class="field-label" for="pdf-file-input">${ar ? 'اختر ملف PDF من جهازك' : 'Choose PDF file'}</label>
        <input class="input" type="file" id="pdf-file-input" accept="application/pdf,.pdf" required />
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="pdf-title-ar">${ar ? 'اسم المستند (عربي)' : 'Document Title (AR)'}</label>
          <input class="input" id="pdf-title-ar" placeholder="${ar ? 'اختياري — يُقرأ تلقائياً من الملف' : 'Optional — auto-detected'}" />
        </div>
        <div class="field">
          <label class="field-label" for="pdf-title-en">${ar ? 'اسم المستند (إنجليزي)' : 'Document Title (EN)'}</label>
          <input class="input" id="pdf-title-en" dir="ltr" placeholder="Optional" />
        </div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="pdf-section">${ar ? 'القسم' : 'Section'}</label>
          <select class="select" id="pdf-section">
            ${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${(defaultSectionId || sections[0]?.id) === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="pdf-cat">${ar ? 'التصنيف' : 'Category'}</label>
          <select class="select" id="pdf-cat">
            ${SECTION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}">${escapeHtml(t(c.label, lang))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="pdf-author">${ar ? 'المؤلف' : 'Author'}</label>
          <input class="input" id="pdf-author" placeholder="${ar ? 'اختياري' : 'Optional'}" />
        </div>
        <div class="field">
          <label class="field-label" for="pdf-pub">${ar ? 'تاريخ/سنة النشر' : 'Publication Date'}</label>
          <input class="input" id="pdf-pub" placeholder="2026" />
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="pdf-keywords">${ar ? 'كلمات مفتاحية (مفصولة بفاصلة)' : 'Keywords (comma-separated)'}</label>
        <input class="input" id="pdf-keywords" placeholder="SMPS, datasheet, schematic" />
      </div>
      <div class="field">
        <label class="field-label" for="pdf-desc">${ar ? 'وصف مختصر' : 'Short Description'}</label>
        <textarea class="textarea" id="pdf-desc" style="min-height:60px;"></textarea>
      </div>
      <div id="pdf-import-status" class="meta-line" hidden></div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="pdf-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary" id="pdf-submit-btn">${icon('upload', 16)}<span>${ar ? 'استيراد وحفظ محلياً' : 'Import & Save'}</span></button>
      </div>
    </form>`,
    (modalRoot, close) => {
      modalRoot.querySelector('#pdf-cancel-btn')?.addEventListener('click', close);
      modalRoot.querySelector('#pdf-import-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const file = modalRoot.querySelector('#pdf-file-input')?.files?.[0];
        const status = modalRoot.querySelector('#pdf-import-status');
        const submitBtn = modalRoot.querySelector('#pdf-submit-btn');
        if (!file) return;
        if (submitBtn) submitBtn.disabled = true;
        if (status) status.hidden = false;
        const labels = {
          reading: ar ? 'جارٍ قراءة الملف...' : 'Reading file...',
          parsing: ar ? 'جارٍ تحليل صفحات PDF...' : 'Parsing PDF pages...',
          indexing: ar ? 'جارٍ استخراج الغلاف وفهرسة النصوص...' : 'Generating cover & indexing text...',
          saving: ar ? 'جارٍ الحفظ في IndexedDB...' : 'Saving to IndexedDB...'
        };
        try {
          const doc = await importPdfFile(file, {
            titleAr: modalRoot.querySelector('#pdf-title-ar').value,
            titleEn: modalRoot.querySelector('#pdf-title-en').value,
            sectionId: modalRoot.querySelector('#pdf-section').value,
            category: modalRoot.querySelector('#pdf-cat').value,
            author: modalRoot.querySelector('#pdf-author').value,
            publishedAt: modalRoot.querySelector('#pdf-pub').value,
            keywordsText: modalRoot.querySelector('#pdf-keywords').value,
            descAr: modalRoot.querySelector('#pdf-desc').value,
            descEn: modalRoot.querySelector('#pdf-desc').value
          }, (step) => {
            if (status) status.textContent = labels[step] || step;
          });
          showToast(ar ? `تم استيراد "${t(doc.title, lang)}" (${doc.pageCount} صفحة).` : `Imported "${t(doc.title, lang)}" (${doc.pageCount} pages).`, 'ok');
          close();
          if (typeof onDone === 'function') onDone(doc);
        } catch (err) {
          if (submitBtn) submitBtn.disabled = false;
          if (status) status.textContent = String(err?.message || err);
          showToast(ar ? 'تعذّر استيراد ملف PDF.' : 'Failed to import PDF.', 'error');
        }
      });
    }
  );
}

function openEditDocumentModal(lang, doc, sections, onSaved = null) {
  const ar = lang === 'ar';
  openModal(
    ar ? 'تعديل بيانات المستند' : 'Edit Document Metadata',
    `<form id="doc-edit-form" class="stack-sm">
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="doc-title-ar">${ar ? 'العنوان (عربي)' : 'Title (AR)'}</label>
          <input class="input" id="doc-title-ar" required value="${escapeHtml(doc.title?.ar || '')}" />
        </div>
        <div class="field">
          <label class="field-label" for="doc-title-en">${ar ? 'العنوان (إنجليزي)' : 'Title (EN)'}</label>
          <input class="input" id="doc-title-en" dir="ltr" value="${escapeHtml(doc.title?.en || '')}" />
        </div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="doc-section">${ar ? 'نقل إلى القسم' : 'Move to Section'}</label>
          <select class="select" id="doc-section">
            ${sections.map((s) => `<option value="${escapeHtml(s.id)}" ${doc.sectionId === s.id ? 'selected' : ''}>${escapeHtml(t(s.title, lang))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="doc-cat">${ar ? 'التصنيف' : 'Category'}</label>
          <select class="select" id="doc-cat">
            ${SECTION_CATEGORIES.filter((c) => c.id !== 'all').map((c) => `<option value="${c.id}" ${doc.category === c.id ? 'selected' : ''}>${escapeHtml(t(c.label, lang))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="grid-2" style="gap:12px;">
        <div class="field">
          <label class="field-label" for="doc-author">${ar ? 'المؤلف' : 'Author'}</label>
          <input class="input" id="doc-author" value="${escapeHtml(doc.author || '')}" />
        </div>
        <div class="field">
          <label class="field-label" for="doc-pub">${ar ? 'تاريخ النشر' : 'Published'}</label>
          <input class="input" id="doc-pub" value="${escapeHtml(doc.publishedAt || '')}" />
        </div>
      </div>
      <div class="field">
        <label class="field-label" for="doc-keywords">${ar ? 'الكلمات المفتاحية' : 'Keywords'}</label>
        <input class="input" id="doc-keywords" value="${escapeHtml((doc.keywords || []).join(', '))}" />
      </div>
      <div class="field">
        <label class="field-label" for="doc-desc-ar">${ar ? 'الوصف' : 'Description'}</label>
        <textarea class="textarea" id="doc-desc-ar" style="min-height:68px;">${escapeHtml(doc.description?.ar || '')}</textarea>
      </div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="doc-cancel-btn">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ التعديلات' : 'Save Changes'}</button>
      </div>
    </form>`,
    (modalRoot, close) => {
      modalRoot.querySelector('#doc-cancel-btn')?.addEventListener('click', close);
      modalRoot.querySelector('#doc-edit-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        await updateDocumentMetadata(doc.id, {
          titleAr: modalRoot.querySelector('#doc-title-ar').value,
          titleEn: modalRoot.querySelector('#doc-title-en').value,
          sectionId: modalRoot.querySelector('#doc-section').value,
          category: modalRoot.querySelector('#doc-cat').value,
          author: modalRoot.querySelector('#doc-author').value,
          publishedAt: modalRoot.querySelector('#doc-pub').value,
          keywordsText: modalRoot.querySelector('#doc-keywords').value,
          descAr: modalRoot.querySelector('#doc-desc-ar').value
        });
        showToast(ar ? 'تم تحديث بيانات المستند.' : 'Document metadata saved.', 'ok');
        close();
        if (typeof onSaved === 'function') onSaved();
      });
    }
  );
}

function renderDocCard(doc, progressMap, sectionMap, lang, { showSection = true } = {}) {
  const ar = lang === 'ar';
  const prog = progressMap.get(doc.id);
  const sec = sectionMap.get(doc.sectionId);
  const pct = prog?.percent || 0;
  const lastPage = prog?.lastPage || 0;
  const title = t(doc.title, lang);
  const desc = t(doc.description, lang);
  return `
    <article class="doc-card" data-doc-card="${escapeHtml(doc.id)}">
      <a href="#library/doc/${encodeURIComponent(doc.id)}" class="doc-card-cover">
        ${doc.cover
          ? `<img src="${escapeHtml(doc.cover)}" alt="${escapeHtml(title)}" loading="lazy" decoding="async" />`
          : `<div class="doc-cover-fallback">${icon(doc.type === 'pdf' ? 'filePdf' : 'book', 32)}</div>`}
      </a>
      <div class="doc-card-body">
        <div class="meta-line">
          <span>${doc.type === 'pdf' ? 'PDF' : 'WebP'}</span>
          <span class="sep">·</span>
          <span class="mono">${doc.pageCount} ${ar ? 'صفحة' : 'pages'}</span>
          ${doc.fileSize ? `<span class="sep">·</span><span class="mono">${formatBytes(doc.fileSize)}</span>` : ''}
          ${showSection && sec ? `<span class="sep">·</span><span>${escapeHtml(t(sec.title, lang))}</span>` : ''}
        </div>
        <a href="#library/doc/${encodeURIComponent(doc.id)}" class="card-title">${escapeHtml(title)}</a>
        ${desc ? `<p class="card-desc line-clamp-2">${escapeHtml(desc)}</p>` : ''}
        ${doc.author ? `<p class="meta-line">${escapeHtml(doc.author)}${doc.publishedAt ? ` · <span class="mono">${escapeHtml(doc.publishedAt)}</span>` : ''}</p>` : ''}
        ${lastPage ? `
          <div class="stack-sm" style="gap:4px;">
            <div class="meta-line" style="justify-content:space-between;">
              <span>${ar ? `وصلت إلى صفحة ${lastPage}` : `Last read p.${lastPage}`}</span>
              <span class="mono">${pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>
        ` : ''}
        <div class="doc-card-actions">
          <a href="#library/doc/${encodeURIComponent(doc.id)}${lastPage ? `?page=${lastPage}` : ''}" class="btn btn-primary btn-sm">
            ${lastPage ? (ar ? 'متابعة' : 'Continue') : (ar ? 'فتح' : 'Open')}
          </a>
          <button type="button" class="icon-btn ${doc.favorite ? 'is-fav' : ''}" data-fav-doc="${escapeHtml(doc.id)}" title="${ar ? 'مفضلة' : 'Favorite'}" aria-label="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 16)}</button>
          <button type="button" class="icon-btn" data-edit-doc="${escapeHtml(doc.id)}" title="${ar ? 'تعديل البيانات أو النقل' : 'Edit / Move'}" aria-label="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 16)}</button>
          ${doc.type === 'pdf' ? `<button type="button" class="icon-btn" data-dl-doc="${escapeHtml(doc.id)}" title="${ar ? 'تحميل PDF' : 'Download PDF'}" aria-label="${ar ? 'تحميل' : 'Download'}">${icon('download', 16)}</button>` : ''}
          ${!doc.isBuiltIn ? `<button type="button" class="icon-btn" data-del-doc="${escapeHtml(doc.id)}" title="${ar ? 'حذف المستند المحلي' : 'Delete local document'}" aria-label="${ar ? 'حذف' : 'Delete'}">${icon('trash', 16)}</button>` : ''}
        </div>
      </div>
    </article>`;
}

export async function renderLibrary(root, { lang, param, query, sectionMode = false }) {
  destroyActiveReader();
  await migrateLegacyLibraryProgress(BUILT_IN_SECTIONS);

  const ar = lang === 'ar';

  // Route: #library/doc/:id?page=N
  if (param && param.startsWith('doc/')) {
    const raw = param.slice(4);
    const [docPart, qStr] = raw.split('?');
    const docId = decodeURIComponent(docPart);
    const sp = new URLSearchParams(qStr || '');
    const page = query?.page || sp.get('page') || null;
    await renderDocumentReader(root, { lang, docId, initialPage: page ? Number(page) : null });
    return;
  }

  // Legacy direct route support: #library/electronics opens section detail
  let activeSectionId = null;
  if (param && param.startsWith('section/')) {
    activeSectionId = decodeURIComponent(param.slice(8));
  } else if (param && param !== 'manage') {
    activeSectionId = decodeURIComponent(param);
  }

  const [allSections, docs, progressRows] = await Promise.all([
    getAllSections({ includeHidden: true, includeDeleted: false }),
    getAllDocuments(),
    getAllReadingProgress()
  ]);

  const sectionMap = new Map(allSections.map((s) => [s.id, s]));
  const progressMap = new Map(progressRows.map((p) => [p.docId, p]));

  // Route: #sections or #library/manage — Dedicated Section Management Console
  if (sectionMode || param === 'manage') {
    await renderSectionManager(root, { lang, allSections, docs, progressMap });
    return;
  }

  // Route: #library/section/:id — Section Detail View
  if (activeSectionId) {
    const sec = sectionMap.get(activeSectionId);
    if (!sec) {
      root.innerHTML = `<div class="empty-state">
        <p>${ar ? 'القسم غير موجود.' : 'Section not found.'}</p>
        <a href="#library" class="btn btn-primary btn-sm">${ar ? 'العودة إلى المكتبة' : 'Back to Library'}</a>
      </div>`;
      return;
    }
    await renderSectionDetail(root, { lang, sec, allSections, sectionMap, docs, progressMap });
    return;
  }

  // Default Route: #library — Digital Library Home
  const visibleSections = allSections.filter((s) => !s.hidden && !s.parentId);
  const totalPages = docs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);
  const pdfCount = docs.filter((d) => d.type === 'pdf').length;
  const favDocs = docs.filter((d) => d.favorite);
  const recentAdded = [...docs].sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0)).slice(0, 6);
  const recentlyRead = progressRows
    .map((p) => ({ prog: p, doc: docs.find((d) => d.id === p.docId) }))
    .filter((x) => x.doc)
    .slice(0, 4);

  // Compute most used sections by total open count
  const sectionUsage = new Map();
  for (const p of progressRows) {
    if (p.sectionId) sectionUsage.set(p.sectionId, (sectionUsage.get(p.sectionId) || 0) + (p.openCount || 0));
  }
  const mostUsedSections = [...visibleSections]
    .filter((s) => (sectionUsage.get(s.id) || 0) > 0)
    .sort((a, b) => (sectionUsage.get(b.id) || 0) - (sectionUsage.get(a.id) || 0))
    .slice(0, 3);

  let selectedCat = 'all';

  const rerender = () => renderLibrary(root, { lang, param, query, sectionMode });

  const renderSectionCard = (s) => {
    const sDocs = docs.filter((d) => d.sectionId === s.id);
    const subCount = allSections.filter((sub) => sub.parentId === s.id && !sub.hidden).length;
    const sPages = sDocs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);
    const readPages = sDocs.reduce((sum, d) => sum + (progressMap.get(d.id)?.lastPage || 0), 0);
    const pct = sPages ? Math.min(100, Math.round((readPages / sPages) * 100)) : 0;
    const catLabel = SECTION_CATEGORIES.find((c) => c.id === s.category)?.label;

    return `
      <article class="section-card">
        <div class="section-card-head">
          <div class="section-card-icon">${icon(s.icon || 'folder', 22)}</div>
          <button type="button" class="icon-btn ${s.favorite ? 'is-fav' : ''}" data-fav-sec="${escapeHtml(s.id)}" title="${ar ? 'إضافة إلى المفضلة' : 'Toggle favorite'}" aria-label="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 16)}</button>
        </div>
        <div class="stack-sm" style="gap:4px;">
          <div class="meta-line">
            <span>${escapeHtml(t(catLabel || { ar: 'عام', en: 'General' }, lang))}</span>
            ${subCount ? `<span class="sep">·</span><span>${subCount} ${ar ? 'فرعي' : 'sub'}</span>` : ''}
          </div>
          <a href="#library/section/${encodeURIComponent(s.id)}" class="section-card-title">${escapeHtml(s.title.ar)}</a>
          <span class="section-card-en ltr">${escapeHtml(s.title.en)}</span>
        </div>
        <p class="card-desc line-clamp-2">${escapeHtml(t(s.description, lang))}</p>
        <div class="meta-line">
          <span class="mono">${sDocs.length} ${ar ? 'وثيقة' : 'docs'}</span>
          <span class="sep">·</span>
          <span class="mono">${sPages} ${ar ? 'صفحة' : 'pages'}</span>
          <span class="sep">·</span>
          <span class="mono">${escapeHtml(s.updatedAt || '—')}</span>
        </div>
        ${sPages > 0 ? `
          <div class="stack-sm" style="gap:4px;">
            <div class="meta-line" style="justify-content:space-between;">
              <span>${ar ? 'تقدم القراءة' : 'Reading progress'}</span>
              <span class="mono">${pct}%</span>
            </div>
            <div class="progress-track"><div class="progress-fill" style="width:${pct}%"></div></div>
          </div>` : ''}
        <div class="row-wrap" style="margin-top:auto;">
          <a href="#library/section/${encodeURIComponent(s.id)}" class="btn btn-primary btn-sm" style="flex:1;">${ar ? 'فتح القسم' : 'Open Section'}</a>
        </div>
      </article>`;
  };

  root.innerHTML = `
    <div class="stack">
      <section class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'المكتبة الرقمية المتقدمة' : 'Digital Engineering Library'}</h1>
          <p class="page-subtitle">${ar
            ? 'مركز موحّد للمراجع المصوّرة (WebP) وملفات PDF المحلية مع فهرسة بحث ذكية وتتبع القراءة والإشارات المرجعية دون أي خادم خلفي.'
            : 'Unified hub for repository WebP references and locally imported PDFs with bilingual search, reading progress, and bookmarks — 100% offline-ready.'}</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="lib-import-pdf-btn">${icon('upload', 16)}<span>${ar ? 'استيراد PDF' : 'Import PDF'}</span></button>
          <a href="#sections" class="btn btn-secondary">${icon('sections', 16)}<span>${ar ? 'إدارة الأقسام' : 'Manage Sections'}</span></a>
        </div>
      </section>

      <section class="kpi-strip" aria-label="${ar ? 'إحصائيات المكتبة الفعلية' : 'Live library statistics'}">
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'الأقسام المتاحة' : 'Active Sections'}</span>
          <span class="kpi-value">${allSections.filter((s) => !s.hidden).length}</span>
          <span class="kpi-sub">${allSections.filter((s) => s.favorite).length} ${ar ? 'مفضلة' : 'favorited'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'الوثائق والكتب' : 'Documents & Books'}</span>
          <span class="kpi-value">${docs.length}</span>
          <span class="kpi-sub">${pdfCount} ${ar ? 'ملف PDF محلي' : 'local PDFs'} · ${docs.length - pdfCount} ${ar ? 'مرجع WebP' : 'WebP sets'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'إجمالي الصفحات' : 'Total Pages'}</span>
          <span class="kpi-value">${totalPages}</span>
          <span class="kpi-sub">${ar ? 'فهارس بحث جاهزة' : 'indexed for search'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'المستندات المفضلة' : 'Saved Favorites'}</span>
          <span class="kpi-value">${favDocs.length}</span>
          <span class="kpi-sub">${recentlyRead.length} ${ar ? 'مفتوحة مؤخراً' : 'recently read'}</span>
        </div>
      </section>

      <section class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <label class="field-label" for="lib-home-search" style="font-weight:600;color:var(--text);">
            ${ar ? 'بحث شامل داخل المكتبة والأقسام والصفحات' : 'Search Sections, Documents & Page Contents'}
          </label>
          <span class="meta-line" id="lib-search-status"></span>
        </div>
        <input type="search" class="input" id="lib-home-search" placeholder="${ar ? 'ابحث بالعربية أو الإنجليزية: UPS، MOSFET، GitHub، أوامر ويندوز، PDF...' : 'Search Arabic or English: UPS, MOSFET, GitHub, Windows commands, PDF...'}" />
        <div id="lib-home-search-results" hidden></div>
      </section>

      ${recentlyRead.length ? `
        <section>
          <div class="section-head">
            <h2 class="section-title">${ar ? 'متابعة القراءة' : 'Continue Reading'}</h2>
            <a href="#progress" class="section-link">${ar ? 'سجل القراءة' : 'Progress log'}</a>
          </div>
          <div class="grid-2">
            ${recentlyRead.map(({ doc, prog }) => `
              <a href="#library/doc/${encodeURIComponent(doc.id)}?page=${prog.lastPage}" class="card card-interactive" style="flex-direction:row;align-items:center;gap:14px;">
                <div class="mini-doc-thumb">
                  ${doc.cover ? `<img src="${escapeHtml(doc.cover)}" alt="" loading="lazy" />` : icon(doc.type === 'pdf' ? 'filePdf' : 'book', 22)}
                </div>
                <div class="stack-sm" style="gap:5px;flex:1;min-width:0;">
                  <div class="meta-line">
                    <span>${doc.type === 'pdf' ? 'PDF' : 'WebP'}</span>
                    <span class="sep">·</span>
                    <span class="mono">${prog.lastPage} / ${prog.totalPages}</span>
                    <span class="sep">·</span>
                    <span class="mono">${prog.percent}%</span>
                  </div>
                  <h3 class="card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t(doc.title, lang))}</h3>
                  <div class="progress-track"><div class="progress-fill" style="width:${prog.percent}%"></div></div>
                </div>
              </a>
            `).join('')}
          </div>
        </section>
      ` : ''}

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'أقسام المكتبة' : 'Library Sections'}</h2>
          <div class="row-wrap">
            <button type="button" class="btn btn-ghost btn-sm" id="lib-add-sec-btn">${icon('plus', 15)}<span>${ar ? 'قسم جديد' : 'New Section'}</span></button>
          </div>
        </div>
        <div class="filter-bar">
          <div class="segmented" role="tablist">
            ${SECTION_CATEGORIES.map((c) => `<button type="button" class="seg-btn ${c.id === selectedCat ? 'is-active' : ''}" data-lib-cat="${c.id}">${escapeHtml(t(c.label, lang))}</button>`).join('')}
          </div>
        </div>
        <div class="grid-3" id="lib-sections-grid">
          ${visibleSections.map(renderSectionCard).join('')}
        </div>
      </section>

      ${mostUsedSections.length ? `
        <section>
          <div class="section-head">
            <h2 class="section-title">${ar ? 'الأقسام الأكثر استخداماً' : 'Most Used Sections'}</h2>
          </div>
          <div class="grid-3">
            ${mostUsedSections.map((s) => `
              <a href="#library/section/${encodeURIComponent(s.id)}" class="card card-interactive">
                <div class="meta-line">
                  <span class="mono">${sectionUsage.get(s.id)} ${ar ? 'مرات فتح' : 'opens'}</span>
                </div>
                <h3 class="card-title">${escapeHtml(t(s.title, lang))}</h3>
                <p class="card-desc line-clamp-2">${escapeHtml(t(s.description, lang))}</p>
              </a>`).join('')}
          </div>
        </section>
      ` : ''}

      ${favDocs.length ? `
        <section>
          <div class="section-head">
            <h2 class="section-title">${ar ? 'الملفات المفضلة' : 'Favorite Documents'}</h2>
          </div>
          <div class="grid-3">
            ${favDocs.map((d) => renderDocCard(d, progressMap, sectionMap, lang)).join('')}
          </div>
        </section>
      ` : ''}

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'أحدث الملفات والوثائق المضافة' : 'Recently Added Files'}</h2>
        </div>
        <div class="grid-3">
          ${recentAdded.map((d) => renderDocCard(d, progressMap, sectionMap, lang)).join('')}
        </div>
      </section>
    </div>
  `;

  // Actions
  root.querySelector('#lib-import-pdf-btn')?.addEventListener('click', () => openImportPdfModal(lang, allSections, '', rerender));
  root.querySelector('#lib-add-sec-btn')?.addEventListener('click', () => openSectionModal(lang, null, allSections, rerender));

  // Category filter
  root.querySelectorAll('[data-lib-cat]').forEach((btn) => {
    btn.addEventListener('click', () => {
      selectedCat = btn.getAttribute('data-lib-cat');
      root.querySelectorAll('[data-lib-cat]').forEach((b) => b.classList.toggle('is-active', b === btn));
      const list = selectedCat === 'all' ? visibleSections : visibleSections.filter((s) => s.category === selectedCat);
      const grid = root.querySelector('#lib-sections-grid');
      if (grid) {
        grid.innerHTML = list.length
          ? list.map(renderSectionCard).join('')
          : `<div class="empty-state" style="grid-column:1/-1;">${ar ? 'لا توجد أقسام ضمن هذا التصنيف.' : 'No sections in this category.'}</div>`;
        bindSectionCardEvents(grid, rerender, lang);
      }
    });
  });

  bindSectionCardEvents(root, rerender, lang);
  bindDocCardEvents(root, docs, allSections, rerender, lang);

  // Live Library Search
  let sTimer = null;
  const sInput = root.querySelector('#lib-home-search');
  const sOut = root.querySelector('#lib-home-search-results');
  const sStatus = root.querySelector('#lib-search-status');
  sInput?.addEventListener('input', () => {
    clearTimeout(sTimer);
    const val = sInput.value.trim();
    if (val.length < 2) {
      if (sOut) { sOut.hidden = true; sOut.innerHTML = ''; }
      if (sStatus) sStatus.textContent = '';
      return;
    }
    if (sStatus) sStatus.textContent = ar ? 'جارٍ البحث...' : 'Searching...';
    sTimer = setTimeout(async () => {
      const results = await searchLibrary({ query: val, limit: 30 });
      if (sStatus) sStatus.textContent = `${results.length} ${ar ? 'نتيجة' : 'results'}`;
      if (!sOut) return;
      sOut.hidden = false;
      if (!results.length) {
        sOut.innerHTML = `<p class="card-desc">${ar ? 'لا توجد نتائج مطابقة في الأقسام أو الوثائق أو فهارس الصفحات.' : 'No matching results found.'}</p>`;
        return;
      }
      sOut.innerHTML = `<div class="list-rows">${results.map((r) => {
        const typeLabel = r.kind === 'section' ? (ar ? 'قسم' : 'Section')
          : r.kind === 'pdf' ? 'PDF'
            : r.kind === 'webp' ? (ar ? 'مرجع' : 'Book')
              : (ar ? `صفحة ${r.page}` : `Page ${r.page}`);
        const secName = r.sectionTitle ? t(r.sectionTitle, lang) : '';
        return `<a href="${escapeHtml(r.route)}" class="list-row">
          <div class="list-row-main">
            <span class="meta-line"><span>${escapeHtml(typeLabel)}</span>${secName ? `<span class="sep">·</span><span>${escapeHtml(secName)}</span>` : ''}</span>
            <span class="list-row-title">${escapeHtml(lang === 'ar' ? r.titleAr : r.titleEn)}</span>
            ${(r.snippet || r.subAr || r.subEn) ? `<span class="list-row-sub">${escapeHtml((r.snippet || (lang === 'ar' ? r.subAr : r.subEn)).slice(0, 140))}</span>` : ''}
          </div>
        </a>`;
      }).join('')}</div>`;
    }, 200);
  });
}

async function renderSectionDetail(root, { lang, sec, allSections, sectionMap, docs, progressMap }) {
  const ar = lang === 'ar';
  const rerender = () => renderLibrary(root, { lang, param: `section/${sec.id}` });
  const subSections = allSections.filter((s) => s.parentId === sec.id && !s.hidden);
  const secDocs = docs.filter((d) => d.sectionId === sec.id);
  const parentSec = sec.parentId ? sectionMap.get(sec.parentId) : null;
  const totalPages = secDocs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);

  root.innerHTML = `
    <div class="stack">
      <div class="detail-back row-wrap" style="justify-content:space-between;">
        <a href="${parentSec ? `#library/section/${encodeURIComponent(parentSec.id)}` : '#library'}" class="btn btn-ghost btn-sm">
          ${icon(ar ? 'chevronRight' : 'chevronLeft', 16)}
          <span>${parentSec ? escapeHtml(t(parentSec.title, lang)) : (ar ? 'العودة إلى المكتبة' : 'Back to Library')}</span>
        </a>
        <div class="row-wrap">
          <button type="button" class="btn btn-secondary btn-sm" id="sd-import-pdf">${icon('upload', 15)}<span>${ar ? 'إضافة PDF هنا' : 'Import PDF Here'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" id="sd-add-sub">${icon('plus', 15)}<span>${ar ? 'قسم فرعي' : 'Sub-section'}</span></button>
          <button type="button" class="icon-btn ${sec.favorite ? 'is-fav' : ''}" id="sd-fav-btn" aria-label="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 16)}</button>
          <button type="button" class="icon-btn" id="sd-edit-btn" aria-label="${ar ? 'تعديل القسم' : 'Edit section'}">${icon('edit', 16)}</button>
        </div>
      </div>

      <section class="panel stack-sm">
        <div class="row-wrap" style="gap:16px;align-items:flex-start;">
          <div class="section-card-icon" style="width:52px;height:52px;">${icon(sec.icon || 'folder', 26)}</div>
          <div style="flex:1;min-width:200px;">
            <h1 class="page-title">${escapeHtml(t(sec.title, lang))}</h1>
            <p class="page-subtitle">${escapeHtml(t(sec.description, lang))}</p>
            <div class="meta-line" style="margin-top:8px;">
              <span class="mono">${secDocs.length} ${ar ? 'وثيقة' : 'documents'}</span>
              <span class="sep">·</span>
              <span class="mono">${totalPages} ${ar ? 'صفحة' : 'pages'}</span>
              <span class="sep">·</span>
              <span>${ar ? 'آخر تحديث:' : 'Updated:'} <bdi class="mono">${escapeHtml(sec.updatedAt || '—')}</bdi></span>
            </div>
          </div>
        </div>
        <div class="field" style="margin-top:8px;">
          <input type="search" class="input" id="sd-search-input" placeholder="${ar ? 'ابحث داخل هذا القسم وصفحاته...' : 'Search inside this section and its pages...'}" />
          <div id="sd-search-results" hidden></div>
        </div>
      </section>

      ${subSections.length ? `
        <section>
          <div class="section-head"><h2 class="section-title">${ar ? 'الأقسام الفرعية' : 'Sub-sections'}</h2></div>
          <div class="grid-3">
            ${subSections.map((sub) => `
              <a href="#library/section/${encodeURIComponent(sub.id)}" class="card card-interactive">
                <div class="row-wrap" style="gap:10px;">
                  ${icon(sub.icon || 'folder', 20)}
                  <h3 class="card-title">${escapeHtml(t(sub.title, lang))}</h3>
                </div>
                <p class="card-desc">${escapeHtml(t(sub.description, lang))}</p>
              </a>`).join('')}
          </div>
        </section>
      ` : ''}

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'الوثائق والكتب داخل القسم' : 'Documents in This Section'}</h2>
        </div>
        ${secDocs.length ? `
          <div class="grid-3">
            ${secDocs.map((d) => renderDocCard(d, progressMap, sectionMap, lang, { showSection: false })).join('')}
          </div>
        ` : `
          <div class="empty-state">
            <p>${ar ? 'لا توجد وثائق داخل هذا القسم بعد.' : 'No documents in this section yet.'}</p>
            <button type="button" class="btn btn-primary btn-sm" id="sd-empty-import">${icon('upload', 15)}<span>${ar ? 'استيراد ملف PDF' : 'Import PDF'}</span></button>
          </div>
        `}
      </section>
    </div>
  `;

  root.querySelector('#sd-import-pdf')?.addEventListener('click', () => openImportPdfModal(lang, allSections, sec.id, rerender));
  root.querySelector('#sd-empty-import')?.addEventListener('click', () => openImportPdfModal(lang, allSections, sec.id, rerender));
  root.querySelector('#sd-add-sub')?.addEventListener('click', () => openSectionModal(lang, { parentId: sec.id, category: sec.category, title: { ar: '', en: '' }, description: { ar: '', en: '' } }, allSections, rerender));
  root.querySelector('#sd-edit-btn')?.addEventListener('click', () => openSectionModal(lang, sec, allSections, rerender));
  root.querySelector('#sd-fav-btn')?.addEventListener('click', async () => {
    await toggleSectionFavorite(sec.id);
    rerender();
  });

  bindDocCardEvents(root, docs, allSections, rerender, lang);

  let timer = null;
  root.querySelector('#sd-search-input')?.addEventListener('input', (e) => {
    clearTimeout(timer);
    const q = e.target.value.trim();
    const out = root.querySelector('#sd-search-results');
    if (q.length < 2) { if (out) { out.hidden = true; out.innerHTML = ''; } return; }
    timer = setTimeout(async () => {
      const hits = await searchLibrary({ query: q, sectionId: sec.id, includeContent: true, limit: 35 });
      if (!out) return;
      out.hidden = false;
      const pageHits = hits.filter((h) => h.kind === 'page' || h.kind === 'pdf' || h.kind === 'webp');
      out.innerHTML = pageHits.length
        ? `<div class="list-rows" style="margin-top:8px;">${pageHits.map((r) => `
          <a href="${escapeHtml(r.route)}" class="list-row">
            <div class="list-row-main">
              <span class="meta-line">${r.kind === 'page' ? (ar ? `صفحة ${r.page}` : `Page ${r.page}`) : r.kind.toUpperCase()} · ${escapeHtml(lang === 'ar' ? r.titleAr : r.titleEn)}</span>
              ${r.snippet ? `<span class="list-row-sub">${escapeHtml(r.snippet)}</span>` : ''}
            </div>
          </a>`).join('')}</div>`
        : `<p class="card-desc" style="margin-top:8px;">${ar ? 'لا توجد نتائج مطابقة داخل هذا القسم.' : 'No matching results in this section.'}</p>`;
    }, 180);
  });
}

async function renderSectionManager(root, { lang, allSections, docs }) {
  const ar = lang === 'ar';
  const rerender = () => renderLibrary(root, { lang, sectionMode: true });
  const sectionMap = new Map(allSections.map((s) => [s.id, s]));

  root.innerHTML = `
    <div class="stack">
      <section class="page-header" style="margin-bottom:0;">
        <div>
          <h1 class="page-title">${ar ? 'إدارة أقسام المكتبة' : 'Library Section Manager'}</h1>
          <p class="page-subtitle">${ar
            ? 'أضف أقساماً رئيسية وفرعية، عدّل الأسماء والأيقونات والأغلفة، أعد الترتيب، أخفِ أو احذف الأقسام، أو صدّر/استورد بنية الأقسام بصيغة JSON.'
            : 'Create sections and sub-sections, customize icons and covers, reorder, hide/show, delete safely, or export/import JSON structures.'}</p>
        </div>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="sm-add-btn">${icon('plus', 16)}<span>${ar ? 'إضافة قسم' : 'Add Section'}</span></button>
          <button type="button" class="btn btn-secondary" id="sm-export-btn">${icon('download', 16)}<span>${ar ? 'تصدير JSON' : 'Export JSON'}</span></button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            ${icon('upload', 16)}<span>${ar ? 'استيراد JSON' : 'Import JSON'}</span>
            <input type="file" id="sm-import-input" accept="application/json" hidden />
          </label>
          <button type="button" class="btn btn-ghost btn-sm" id="sm-restore-btn">${icon('reset', 15)}<span>${ar ? 'استعادة الأساسية' : 'Restore Built-in'}</span></button>
        </div>
      </section>

      <div class="notice notice-ok">
        <span class="notice-title">${ar ? 'ملاحظة حول الحفظ المحلي' : 'Local Persistence Notice'}</span>
        <span>${ar
          ? 'تُحفظ جميع تعديلات الأقسام محلياً في IndexedDB على جهازك ولا تعدّل ملفات مستودع GitHub مباشرة. استخدم تصدير JSON لمشاركة البنية أو الاحتفاظ بنسخة احتياطية.'
          : 'All section edits persist locally in IndexedDB and do not modify GitHub repository files directly. Use JSON export to back up or share your structure.'}</span>
      </div>

      <div class="list-rows">
        ${allSections.map((s, idx) => {
          const sDocs = docs.filter((d) => d.sectionId === s.id);
          const sPages = sDocs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);
          const parent = s.parentId ? sectionMap.get(s.parentId) : null;
          return `
            <div class="list-row sm-row" style="${s.hidden ? 'opacity:0.6;' : ''}">
              <div class="row-wrap" style="gap:12px;flex:1;min-width:220px;">
                <div class="section-card-icon" style="width:40px;height:40px;">${icon(s.icon || 'folder', 18)}</div>
                <div class="list-row-main">
                  <div class="meta-line">
                    <span>${s.isBuiltIn ? (ar ? 'أساسي' : 'Built-in') : (ar ? 'مخصص' : 'Custom')}</span>
                    <span class="sep">·</span>
                    <span class="mono">${sDocs.length} ${ar ? 'وثيقة' : 'docs'}</span>
                    <span class="sep">·</span>
                    <span class="mono">${sPages} ${ar ? 'ص' : 'p'}</span>
                    ${s.hidden ? `<span class="sep">·</span><span>${ar ? 'مخفي' : 'Hidden'}</span>` : ''}
                    ${parent ? `<span class="sep">·</span><span>${ar ? 'فرعي من:' : 'Sub of:'} ${escapeHtml(t(parent.title, lang))}</span>` : ''}
                  </div>
                  <a href="#library/section/${encodeURIComponent(s.id)}" class="list-row-title">${escapeHtml(s.title.ar)} <span style="font-weight:400;color:var(--text-muted);" class="ltr">/ ${escapeHtml(s.title.en)}</span></a>
                </div>
              </div>
              <div class="row-wrap" style="gap:6px;">
                <button type="button" class="icon-btn" data-move-up="${escapeHtml(s.id)}" ${idx === 0 ? 'disabled' : ''} title="${ar ? 'أعلى' : 'Move up'}" aria-label="${ar ? 'تحريك لأعلى' : 'Move up'}">${icon('arrowUp', 16)}</button>
                <button type="button" class="icon-btn" data-move-down="${escapeHtml(s.id)}" ${idx === allSections.length - 1 ? 'disabled' : ''} title="${ar ? 'أسفل' : 'Move down'}" aria-label="${ar ? 'تحريك لأسفل' : 'Move down'}">${icon('arrowDown', 16)}</button>
                <button type="button" class="icon-btn ${s.favorite ? 'is-fav' : ''}" data-fav-sec="${escapeHtml(s.id)}" title="${ar ? 'مفضلة' : 'Favorite'}" aria-label="${ar ? 'مفضلة' : 'Favorite'}">${icon('star', 16)}</button>
                <button type="button" class="icon-btn" data-hide-sec="${escapeHtml(s.id)}" title="${s.hidden ? (ar ? 'إظهار' : 'Show') : (ar ? 'إخفاء' : 'Hide')}" aria-label="${ar ? 'إخفاء/إظهار' : 'Toggle visibility'}">${icon(s.hidden ? 'eyeOff' : 'eye', 16)}</button>
                <button type="button" class="icon-btn" data-edit-sec="${escapeHtml(s.id)}" title="${ar ? 'تعديل' : 'Edit'}" aria-label="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 16)}</button>
                <button type="button" class="icon-btn" data-del-sec="${escapeHtml(s.id)}" title="${ar ? 'حذف' : 'Delete'}" aria-label="${ar ? 'حذف' : 'Delete'}">${icon('trash', 16)}</button>
              </div>
            </div>`;
        }).join('')}
      </div>
    </div>
  `;

  root.querySelector('#sm-add-btn')?.addEventListener('click', () => openSectionModal(lang, null, allSections, rerender));
  root.querySelector('#sm-export-btn')?.addEventListener('click', async () => {
    const data = await exportSectionsJson();
    downloadJson(`electrofix-sections-${new Date().toISOString().slice(0, 10)}.json`, data);
    showToast(ar ? 'تم تصدير بيانات الأقسام بصيغة JSON.' : 'Sections exported to JSON.', 'ok');
  });
  root.querySelector('#sm-import-input')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const payload = await readJsonFile(file);
      const count = await importSectionsJson(payload, 'merge');
      showToast(ar ? `تم استيراد ${count} قسم بنجاح.` : `Imported ${count} section(s).`, 'ok');
      rerender();
    } catch (err) {
      showToast(ar ? 'ملف الأقسام غير صالح.' : `Invalid JSON: ${err?.message || err}`, 'error');
    }
  });
  root.querySelector('#sm-restore-btn')?.addEventListener('click', async () => {
    const n = await restoreDeletedBuiltInSections();
    showToast(n ? (ar ? `تمت استعادة ${n} قسم أساسي.` : `Restored ${n} built-in section(s).`) : (ar ? 'جميع الأقسام الأساسية ظاهرة بالفعل.' : 'All built-in sections are already active.'), 'info');
    rerender();
  });

  bindSectionCardEvents(root, rerender, lang);
  root.querySelectorAll('[data-move-up]').forEach((b) => b.addEventListener('click', async () => { await moveSectionOrder(b.getAttribute('data-move-up'), 'up'); rerender(); }));
  root.querySelectorAll('[data-move-down]').forEach((b) => b.addEventListener('click', async () => { await moveSectionOrder(b.getAttribute('data-move-down'), 'down'); rerender(); }));
  root.querySelectorAll('[data-hide-sec]').forEach((b) => b.addEventListener('click', async () => { await toggleSectionHidden(b.getAttribute('data-hide-sec')); rerender(); }));
  root.querySelectorAll('[data-edit-sec]').forEach((b) => b.addEventListener('click', async () => {
    const sec = await getSectionById(b.getAttribute('data-edit-sec'));
    if (sec) openSectionModal(lang, sec, allSections, rerender);
  }));
  root.querySelectorAll('[data-del-sec]').forEach((b) => b.addEventListener('click', () => {
    const id = b.getAttribute('data-del-sec');
    const sec = allSections.find((x) => x.id === id);
    if (!sec) return;
    openModal(
      ar ? 'تأكيد حذف القسم' : 'Confirm Section Deletion',
      `<div class="stack-sm">
        <p>${ar
          ? `هل تريد حذف القسم "${escapeHtml(t(sec.title, lang))}" محلياً؟${sec.isBuiltIn ? ' (يمكنك استعادة الأقسام الأساسية لاحقاً من زر استعادة الأساسية).' : ''}`
          : `Delete "${escapeHtml(t(sec.title, lang))}" locally?${sec.isBuiltIn ? ' (Built-in sections can be restored later.)' : ''}`}</p>
        <div class="row-wrap" style="justify-content:flex-end;">
          <button type="button" class="btn btn-ghost" id="del-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
          <button type="button" class="btn btn-danger" id="del-confirm">${ar ? 'تأكيد الحذف' : 'Confirm Delete'}</button>
        </div>
      </div>`,
      (mr, close) => {
        mr.querySelector('#del-cancel')?.addEventListener('click', close);
        mr.querySelector('#del-confirm')?.addEventListener('click', async () => {
          await deleteSection(id);
          close();
          showToast(ar ? 'تم حذف القسم محلياً.' : 'Section removed locally.', 'ok');
          rerender();
        });
      }
    );
  }));
}

function bindSectionCardEvents(scope, rerender, lang) {
  const ar = lang === 'ar';
  scope.querySelectorAll('[data-fav-sec]').forEach((btn) => {
    btn.addEventListener('click', async (e) => {
      e.preventDefault();
      e.stopPropagation();
      const added = await toggleSectionFavorite(btn.getAttribute('data-fav-sec'));
      showToast(added ? (ar ? 'أُضيف القسم إلى المفضلة.' : 'Section favorited.') : (ar ? 'أُزيل القسم من المفضلة.' : 'Removed from favorites.'), 'ok');
      rerender();
    });
  });
}

function bindDocCardEvents(scope, docs, sections, rerender, lang) {
  const ar = lang === 'ar';
  scope.querySelectorAll('[data-fav-doc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const added = await toggleDocumentFavorite(btn.getAttribute('data-fav-doc'));
      showToast(added ? (ar ? 'أُضيف المستند إلى المفضلة.' : 'Document favorited.') : (ar ? 'أُزيل من المفضلة.' : 'Removed from favorites.'), 'ok');
      rerender();
    });
  });
  scope.querySelectorAll('[data-edit-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const doc = docs.find((d) => d.id === btn.getAttribute('data-edit-doc'));
      if (doc) openEditDocumentModal(lang, doc, sections, rerender);
    });
  });
  scope.querySelectorAll('[data-dl-doc]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      try { await downloadDocumentOriginal(btn.getAttribute('data-dl-doc')); } catch (err) { showToast(String(err?.message || err), 'error'); }
    });
  });
  scope.querySelectorAll('[data-del-doc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const id = btn.getAttribute('data-del-doc');
      const doc = docs.find((d) => d.id === id);
      if (!doc) return;
      openModal(
        ar ? 'تأكيد حذف المستند المحلي' : 'Confirm Local PDF Deletion',
        `<div class="stack-sm">
          <p>${ar ? `هل أنت متأكد من حذف "${escapeHtml(t(doc.title, lang))}" من متصفحك؟` : `Remove "${escapeHtml(t(doc.title, lang))}" from local browser storage?`}</p>
          <div class="row-wrap" style="justify-content:flex-end;">
            <button type="button" class="btn btn-ghost" id="dd-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
            <button type="button" class="btn btn-danger" id="dd-confirm">${ar ? 'حذف' : 'Delete'}</button>
          </div>
        </div>`,
        (mr, close) => {
          mr.querySelector('#dd-cancel')?.addEventListener('click', close);
          mr.querySelector('#dd-confirm')?.addEventListener('click', async () => {
            await deleteLocalDocument(id);
            await resetReadingProgress(id);
            close();
            showToast(ar ? 'تم حذف المستند المحلي.' : 'Local document deleted.', 'ok');
            rerender();
          });
        }
      );
    });
  });
}
