/* ELECTROFIX — Unified Document Manager (Built-in WebP Books + Local Real PDF Files)
   PDF binaries are stored locally in IndexedDB (pdfFiles store) — never falsely claiming
   browser uploads modify GitHub repository files. */
import { SECTIONS as BUILT_IN_SECTIONS } from '../data/library-sections.js';
import { idbGet, idbGetAll, idbPut, idbDelete } from './storage.js';
import { BUILT_IN_SECTION_DEFAULTS } from './library-manager.js';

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
      cover: ov?.cover !== undefined ? ov.cover : `./assets/library/p${sec.pages[0]}.webp`,
      pageCount: sec.pages.length,
      pages: sec.pages,
      indexUrl: `./data/library/${sec.id}.json`,
      fileSize: 0,
      favorite: !!ov?.favorite,
      addedAt: ov?.addedAt || 1735344000000,
      updatedAt: ov?.updatedAt || 1735344000000,
      source: 'repository'
    };
  });
}

export async function getAllDocuments() {
  const rows = await idbGetAll('documents');
  const map = new Map(rows.map((r) => [r.id, r]));
  const builtIn = buildBuiltInDocuments(map);
  for (const b of builtIn) map.delete(b.id);

  const customDocs = [];
  for (const d of map.values()) {
    if (d.deleted) continue;
    customDocs.push({
      type: 'pdf',
      isBuiltIn: false,
      source: 'local',
      pageCount: Number(d.pageCount) || 1,
      keywords: Array.isArray(d.keywords) ? d.keywords : [],
      ...d
    });
  }
  return [...builtIn, ...customDocs];
}

export async function getDocumentById(docId) {
  const docs = await getAllDocuments();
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
    cover: patch.cover !== undefined ? String(patch.cover).trim() : (current.cover || ''),
    pageCount: current.pageCount,
    fileName: current.fileName || '',
    fileSize: current.fileSize || 0,
    favorite: patch.favorite !== undefined ? !!patch.favorite : !!current.favorite,
    extractedText: current.extractedText || null,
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

export async function moveDocumentToSection(docId, targetSectionId) {
  return updateDocumentMetadata(docId, { sectionId: targetSectionId });
}

export async function getPdfBinary(docId) {
  const rec = await idbGet('pdfFiles', docId);
  return rec?.data || null;
}

async function generatePdfCoverAndText(pdfDoc, maxPagesToIndex = 25) {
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

  // Extract lightweight text index for fast local search (bounded for speed)
  const extractedText = [];
  const limit = Math.min(pdfDoc.numPages, maxPagesToIndex);
  for (let p = 1; p <= limit; p++) {
    try {
      const page = await pdfDoc.getPage(p);
      const content = await page.getTextContent();
      const text = content.items.map((it) => it.str || '').join(' ').replace(/\s+/g, ' ').trim();
      if (text) extractedText.push({ p, t: text.slice(0, 4000) });
    } catch {
      // Skip pages that fail text extraction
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
  const copyForParse = buffer.slice(0);
  const loadingTask = pdfjs.getDocument({
    data: new Uint8Array(copyForParse),
    cMapUrl: './vendor/pdfjs/cmaps/',
    cMapPacked: true,
    standardFontDataUrl: './vendor/pdfjs/standard_fonts/'
  });
  const pdfDoc = await loadingTask.promise;
  const pageCount = pdfDoc.numPages || 1;

  let pdfInfoTitle = '';
  let pdfInfoAuthor = '';
  try {
    const info = await pdfDoc.getMetadata();
    pdfInfoTitle = String(info?.info?.Title || '').trim();
    pdfInfoAuthor = String(info?.info?.Author || '').trim();
  } catch {
    // Metadata optional
  }

  if (onProgress) onProgress('indexing');
  const { cover, extractedText } = await generatePdfCoverAndText(pdfDoc, 30);
  try { await pdfDoc.destroy(); } catch { /* ignore */ }

  const id = `pdf-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
  const finalTitle = meta.titleAr || meta.titleEn || pdfInfoTitle || baseName || 'Untitled PDF';
  const keywords = typeof meta.keywordsText === 'string' && meta.keywordsText.trim()
    ? meta.keywordsText.split(/[,،]/).map((s) => s.trim()).filter(Boolean)
    : [];

  const docRecord = {
    id,
    type: 'pdf',
    isBuiltIn: false,
    source: 'local',
    sectionId: meta.sectionId || 'electronics',
    title: {
      ar: meta.titleAr || finalTitle,
      en: meta.titleEn || finalTitle
    },
    description: {
      ar: meta.descAr || '',
      en: meta.descEn || ''
    },
    category: meta.category || 'general',
    author: meta.author || pdfInfoAuthor || '',
    publishedAt: meta.publishedAt || '',
    keywords,
    cover,
    pageCount,
    fileName: file.name,
    fileSize: file.size || buffer.byteLength,
    favorite: false,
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

export async function deleteLocalDocument(docId) {
  const doc = await getDocumentById(docId);
  if (!doc || doc.isBuiltIn) {
    throw new Error('Built-in repository documents cannot be deleted');
  }
  await idbDelete('documents', docId);
  await idbDelete('pdfFiles', docId);
  return true;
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
