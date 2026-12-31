/* ELECTROFIX — Unified Document Manager (WebP Books + Local PDFs + Collections, Tags, Archive, Trash)
   PDF binaries are stored locally in IndexedDB (pdfFiles store) — never uploaded to GitHub. */
import { SECTIONS as BUILT_IN_SECTIONS } from '../data/library-sections.js';
import { idbGet, idbGetAll, idbPut, idbDelete } from './storage.js';
import { BUILT_IN_SECTION_DEFAULTS } from './library-manager.js';
import { sanitizeUrl } from './utils.js';

let pdfjsPromise = null;

export async function loadPdfJs() {
  if (pdfjsPromise) return pdfjsPromise;
  pdfjsPromise = import('../vendor/pdfjs/pdf.min.mjs').then((lib) => {
    lib.GlobalWorkerOptions.workerSrc = './vendor/pdfjs/pdf.worker.min.mjs';
    return lib;
  });
  return pdfjsPromise;
}

export function formatBytes(bytes) {
  const n = Number(bytes) || 0;
  if (n === 0) return '0 B';
  if (n < 1024) return `${n} B`;
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`;
  return `${(n / (1024 * 1024)).toFixed(2)} MB`;
}

export function buildBuiltInDocuments(overridesMap = new Map()) {
  return BUILT_IN_SECTIONS.map((sec) => {
    const id = `webp-${sec.id}`;
    const def = BUILT_IN_SECTION_DEFAULTS[sec.id] || {};
    const ov = overridesMap.get(id);
    return {
      id,
      type: 'webp',
      isBuiltIn: true,
      sectionId: ov?.sectionId || sec.id,
      title: ov?.title || sec.title,
      description: ov?.description || def.description || { ar: '', en: '' },
      category: ov?.category || def.category || 'general',
      author: ov?.author || 'ELECTROFIX Library',
      publishedAt: ov?.publishedAt || '2026',
      keywords: ov?.keywords || [sec.id, sec.title.en, sec.title.ar],
      tags: Array.isArray(ov?.tags) ? ov.tags : [],
      collectionIds: Array.isArray(ov?.collectionIds) ? ov.collectionIds : [],
      cover: ov?.cover !== undefined ? sanitizeUrl(ov.cover, '') : `./assets/library/p${sec.pages[0]}.webp`,
      pageCount: sec.pages.length,
      pages: sec.pages,
      indexUrl: `./data/library/${sec.id}.json`,
      fileSize: 0,
      favorite: !!ov?.favorite,
      pinned: !!ov?.pinned,
      archived: !!ov?.archived,
      trashed: false,
      trashedAt: null,
      addedAt: ov?.addedAt || 1735344000000,
      updatedAt: ov?.updatedAt || 1735344000000,
      source: 'repository'
    };
  });
}

export async function getAllDocuments({ includeArchived = true, includeTrashed = false } = {}) {
  const rows = await idbGetAll('documents');
  const map = new Map(rows.map((r) => [r.id, r]));
  const builtIn = buildBuiltInDocuments(map);
  for (const b of builtIn) map.delete(b.id);

  const customDocs = [];
  for (const d of map.values()) {
    if (d.deleted) continue;
    customDocs.push({
      ...d,
      type: 'pdf',
      isBuiltIn: false,
      source: 'local',
      pageCount: Math.max(1, Number(d.pageCount) || 1),
      cover: sanitizeUrl(d.cover, ''),
      keywords: Array.isArray(d.keywords) ? d.keywords : [],
      tags: Array.isArray(d.tags) ? d.tags : [],
      collectionIds: Array.isArray(d.collectionIds) ? d.collectionIds : [],
      pinned: !!d.pinned,
      archived: !!d.archived,
      trashed: !!d.trashed,
      trashedAt: d.trashedAt || null
    });
  }

  return [...builtIn, ...customDocs].filter((d) => {
    if (!includeTrashed && d.trashed) return false;
    if (!includeArchived && d.archived) return false;
    return true;
  });
}

export async function getDocumentById(docId) {
  const docs = await getAllDocuments({ includeArchived: true, includeTrashed: true });
  return docs.find((d) => d.id === docId) || null;
}

export async function updateDocumentMetadata(docId, patch) {
  const current = await getDocumentById(docId);
  if (!current) throw new Error('Document not found');
  const titleAr = patch.titleAr !== undefined ? String(patch.titleAr).trim() : (patch.title?.ar ?? current.title?.ar ?? '');
  const titleEn = patch.titleEn !== undefined ? String(patch.titleEn).trim() : (patch.title?.en ?? current.title?.en ?? '');
  const descAr = patch.descAr !== undefined ? String(patch.descAr).trim() : (patch.description?.ar ?? current.description?.ar ?? '');
  const descEn = patch.descEn !== undefined ? String(patch.descEn).trim() : (patch.description?.en ?? current.description?.en ?? '');
  const keywords = Array.isArray(patch.keywords)
    ? patch.keywords
    : typeof patch.keywordsText === 'string'
      ? patch.keywordsText.split(/[,،]/).map((s) => s.trim()).filter(Boolean)
      : current.keywords || [];
  const tags = Array.isArray(patch.tags)
    ? [...new Set(patch.tags.map((s) => String(s).trim()).filter(Boolean))]
    : typeof patch.tagsText === 'string'
      ? [...new Set(patch.tagsText.split(/[,،]/).map((s) => s.trim()).filter(Boolean))]
      : current.tags || [];
  const collectionIds = Array.isArray(patch.collectionIds)
    ? [...new Set(patch.collectionIds.filter(Boolean))]
    : (current.collectionIds || []);

  const updated = {
    id: current.id,
    type: current.type,
    isBuiltIn: current.isBuiltIn,
    source: current.source,
    sectionId: patch.sectionId ?? current.sectionId,
    title: { ar: titleAr || titleEn, en: titleEn || titleAr },
    description: { ar: descAr, en: descEn },
    category: patch.category ?? current.category ?? 'general',
    author: patch.author !== undefined ? String(patch.author).trim() : (current.author || ''),
    publishedAt: patch.publishedAt !== undefined ? String(patch.publishedAt).trim() : (current.publishedAt || ''),
    keywords,
    tags,
    collectionIds,
    cover: patch.cover !== undefined ? sanitizeUrl(patch.cover, '') : sanitizeUrl(current.cover, ''),
    pageCount: current.pageCount,
    fileName: current.fileName || '',
    fileSize: current.fileSize || 0,
    favorite: patch.favorite !== undefined ? !!patch.favorite : !!current.favorite,
    pinned: patch.pinned !== undefined ? !!patch.pinned : !!current.pinned,
    archived: patch.archived !== undefined ? !!patch.archived : !!current.archived,
    trashed: patch.trashed !== undefined ? !!patch.trashed : !!current.trashed,
    trashedAt: patch.trashedAt !== undefined ? patch.trashedAt : (current.trashedAt || null),
    extractedText: current.extractedText || null,
    indexedPages: current.indexedPages || 0,
    addedAt: current.addedAt || Date.now(),
    updatedAt: Date.now()
  };

  await idbPut('documents', updated);
  return getDocumentById(docId);
}

export async function toggleDocumentFavorite(docId) {
  const doc = await getDocumentById(docId);
  if (!doc) return false;
  const next = !doc.favorite;
  await updateDocumentMetadata(docId, { favorite: next });
  return next;
}

export async function toggleDocumentPin(docId) {
  const doc = await getDocumentById(docId);
  if (!doc) return false;
  const next = !doc.pinned;
  await updateDocumentMetadata(docId, { pinned: next });
  return next;
}

export async function toggleDocumentArchive(docId) {
  const doc = await getDocumentById(docId);
  if (!doc) return false;
  const next = !doc.archived;
  await updateDocumentMetadata(docId, { archived: next });
  return next;
}

export async function moveDocumentToSection(docId, targetSectionId) {
  return updateDocumentMetadata(docId, { sectionId: targetSectionId });
}

export async function trashLocalDocument(docId) {
  const doc = await getDocumentById(docId);
  if (!doc || doc.isBuiltIn) throw new Error('Built-in repository documents cannot be moved to trash');
  return updateDocumentMetadata(docId, { trashed: true, trashedAt: Date.now() });
}

export async function restoreLocalDocument(docId) {
  return updateDocumentMetadata(docId, { trashed: false, trashedAt: null });
}

async function cascadeDeleteDocRecords(docId) {
  await idbDelete('readingProgress', docId);
  const [pMarks, pNotes, highlights, activities] = await Promise.all([
    idbGetAll('pageBookmarks'),
    idbGetAll('pageNotes'),
    idbGetAll('highlights'),
    idbGetAll('activityLog')
  ]);
  for (const r of pMarks) if (r.docId === docId) await idbDelete('pageBookmarks', r.id);
  for (const r of pNotes) if (r.docId === docId) await idbDelete('pageNotes', r.id);
  for (const r of highlights) if (r.docId === docId) await idbDelete('highlights', r.id);
  for (const r of activities) if (r.targetId === docId) await idbDelete('activityLog', r.id);
}

export async function deleteLocalDocument(docId) {
  const doc = await getDocumentById(docId);
  if (!doc || doc.isBuiltIn) throw new Error('Built-in repository documents cannot be deleted');
  await idbDelete('documents', docId);
  await idbDelete('pdfFiles', docId);
  await cascadeDeleteDocRecords(docId);
  return true;
}

export async function emptyTrash() {
  const trashed = (await getAllDocuments({ includeArchived: true, includeTrashed: true })).filter((d) => d.trashed && !d.isBuiltIn);
  for (const d of trashed) {
    await idbDelete('documents', d.id);
    await idbDelete('pdfFiles', d.id);
    await cascadeDeleteDocRecords(d.id);
  }
  return trashed.length;
}

/* Collections CRUD */
export async function getAllCollections() {
  const rows = await idbGetAll('collections');
  return rows.sort((a, b) => (a.createdAt || 0) - (b.createdAt || 0));
}

export async function saveCollection({ id = null, nameAr, nameEn = '', description = '' }) {
  const cleanAr = String(nameAr || nameEn || '').trim();
  const cleanEn = String(nameEn || cleanAr).trim();
  if (!cleanAr) throw new Error('Collection name is required');
  const existing = id ? await idbGet('collections', id) : null;
  const record = {
    id: id || `col-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 5)}`,
    name: { ar: cleanAr, en: cleanEn },
    description: String(description || '').trim(),
    createdAt: existing?.createdAt || Date.now(),
    updatedAt: Date.now()
  };
  await idbPut('collections', record);
  return record;
}

export async function deleteCollection(id) {
  const docs = await getAllDocuments({ includeArchived: true, includeTrashed: true });
  for (const d of docs) {
    if ((d.collectionIds || []).includes(id)) {
      await updateDocumentMetadata(d.id, { collectionIds: d.collectionIds.filter((c) => c !== id) });
    }
  }
  await idbDelete('collections', id);
  return true;
}

/* Bulk Operations */
export async function bulkUpdateDocuments(docIds = [], action, value = null) {
  let count = 0;
  for (const id of docIds) {
    const doc = await getDocumentById(id);
    if (!doc) continue;
    if (action === 'pin') await updateDocumentMetadata(id, { pinned: true });
    else if (action === 'unpin') await updateDocumentMetadata(id, { pinned: false });
    else if (action === 'archive') await updateDocumentMetadata(id, { archived: true });
    else if (action === 'unarchive') await updateDocumentMetadata(id, { archived: false });
    else if (action === 'favorite') await updateDocumentMetadata(id, { favorite: true });
    else if (action === 'move-section' && value) await updateDocumentMetadata(id, { sectionId: value });
    else if (action === 'add-tag' && value) {
      await updateDocumentMetadata(id, { tags: [...(doc.tags || []), String(value).trim()] });
    } else if (action === 'add-collection' && value) {
      await updateDocumentMetadata(id, { collectionIds: [...(doc.collectionIds || []), value] });
    } else if (action === 'trash' && !doc.isBuiltIn) {
      await trashLocalDocument(id);
    } else if (action === 'restore' && doc.trashed) {
      await restoreLocalDocument(id);
    }
    count++;
  }
  return count;
}

export async function getAllTags() {
  const docs = await getAllDocuments({ includeArchived: true, includeTrashed: false });
  const counts = new Map();
  for (const d of docs) {
    for (const tag of (d.tags || [])) {
      counts.set(tag, (counts.get(tag) || 0) + 1);
    }
  }
  return Array.from(counts.entries()).map(([tag, count]) => ({ tag, count })).sort((a, b) => b.count - a.count);
}

export async function getPdfBinary(docId) {
  const rec = await idbGet('pdfFiles', docId);
  return rec?.data || null;
}

async function generatePdfCoverAndText(pdfDoc, maxPagesToIndex = 30) {
  let cover = '';
  try {
    const page1 = await pdfDoc.getPage(1);
    const vp = page1.getViewport({ scale: 0.45 });
    const canvas = document.createElement('canvas');
    canvas.width = Math.max(1, Math.round(vp.width));
    canvas.height = Math.max(1, Math.round(vp.height));
    const ctx = canvas.getContext('2d');
    if (ctx) {
      await page1.render({ canvasContext: ctx, viewport: vp }).promise;
      cover = canvas.toDataURL('image/jpeg', 0.72);
    }
  } catch {
    cover = '';
  }

  const extractedText = [];
  const limit = Math.min(pdfDoc.numPages, maxPagesToIndex);
  for (let p = 1; p <= limit; p++) {
    try {
      const page = await pdfDoc.getPage(p);
      const content = await page.getTextContent();
      const text = content.items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
      if (text) extractedText.push({ p, t: text.slice(0, 4000) });
    } catch {
      // Skip unparseable pages
    }
  }
  return { cover, extractedText };
}

export async function importPdfFile(file, meta = {}, onProgress = null) {
  if (!file || (!file.name.toLowerCase().endsWith('.pdf') && file.type !== 'application/pdf')) {
    throw new Error('Selected file is not a valid PDF');
  }
  if (onProgress) onProgress('reading');
  const buffer = await file.arrayBuffer();
  const baseName = file.name.replace(/\.pdf$/i, '').replace(/[_-]+/g, ' ').trim();

  if (onProgress) onProgress('parsing');
  const pdfjs = await loadPdfJs();
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(buffer.slice(0)),
    cMapUrl: './vendor/pdfjs/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: './vendor/pdfjs/standard_fonts/'
  });
  let pdfDoc = null;
  let pageCount = 1;
  let pdfInfoTitle = '';
  let pdfInfoAuthor = '';
  let cover = '';
  let extractedText = [];
  try {
    pdfDoc = await loadingTask.promise;
    pageCount = pdfDoc.numPages || 1;
    try {
      const info = await pdfDoc.getMetadata();
      pdfInfoTitle = String(info?.info?.Title || '').trim();
      pdfInfoAuthor = String(info?.info?.Author || '').trim();
    } catch { /* optional */ }
    if (onProgress) onProgress('indexing');
    const indexed = await generatePdfCoverAndText(pdfDoc, 30);
    cover = indexed.cover;
    extractedText = indexed.extractedText;
  } finally {
    try { await pdfDoc?.cleanup?.(); } catch { /* ignore */ }
    try { await loadingTask.destroy(); } catch { /* ignore */ }
  }

  const id = `pdf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const finalTitle = meta.titleAr || meta.titleEn || pdfInfoTitle || baseName || 'Untitled PDF';
  const keywords = typeof meta.keywordsText === 'string' && meta.keywordsText.trim()
    ? meta.keywordsText.split(/[,،]/).map((s) => s.trim()).filter(Boolean)
    : [];
  const tags = typeof meta.tagsText === 'string' && meta.tagsText.trim()
    ? [...new Set(meta.tagsText.split(/[,،]/).map((s) => s.trim()).filter(Boolean))]
    : [];

  const docRecord = {
    id,
    type: 'pdf',
    isBuiltIn: false,
    source: 'local',
    sectionId: meta.sectionId || 'electronics',
    title: { ar: meta.titleAr || finalTitle, en: meta.titleEn || finalTitle },
    description: { ar: meta.descAr || '', en: meta.descEn || '' },
    category: meta.category || 'general',
    author: meta.author || pdfInfoAuthor || '',
    publishedAt: meta.publishedAt || '',
    keywords,
    tags,
    collectionIds: Array.isArray(meta.collectionIds) ? meta.collectionIds : [],
    cover,
    pageCount,
    fileName: file.name,
    fileSize: file.size || buffer.byteLength,
    favorite: false,
    pinned: false,
    archived: false,
    trashed: false,
    trashedAt: null,
    extractedText,
    indexedPages: extractedText.length,
    addedAt: Date.now(),
    updatedAt: Date.now()
  };

  if (onProgress) onProgress('saving');
  await idbPut('pdfFiles', { id, fileName: file.name, mimeType: 'application/pdf', size: buffer.byteLength, data: buffer });
  await idbPut('documents', docRecord);
  return docRecord;
}

export async function downloadDocumentOriginal(docId) {
  const doc = await getDocumentById(docId);
  if (!doc) return false;
  if (doc.type === 'pdf') {
    const buffer = await getPdfBinary(docId);
    if (!buffer) throw new Error('Local PDF binary not found in IndexedDB');
    const blob = new Blob([buffer], { type: 'application/pdf' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = doc.fileName || `${doc.id}.pdf`;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);
    return true;
  }
  return false;
}

export async function openPdfInNewWindow(docId) {
  const doc = await getDocumentById(docId);
  if (!doc || doc.type !== 'pdf') return false;
  const buffer = await getPdfBinary(docId);
  if (!buffer) throw new Error('Local PDF binary not found in IndexedDB');
  const blob = new Blob([buffer], { type: 'application/pdf' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.target = '_blank';
  a.rel = 'noopener noreferrer';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60000);
  return true;
}
