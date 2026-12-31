/* ELECTROFIX — Smart Bilingual Library Search Engine
   Arabic/English normalization (diacritics, tatweel, hamzas, alef maqsura, taa marbuta),
   lazy cached loading of the 6 JSON page indexes, plus imported PDF text search. */
import { getAllSections } from './library-manager.js';
import { getAllDocuments } from './document-manager.js';

const indexCache = new Map();

export function normalizeText(str) {
  if (!str) return '';
  return String(str)
    .normalize('NFKC')
    .toLowerCase()
    .replace(/[\u064B-\u065F\u0670\u0640]/g, '') // Arabic tashkeel & tatweel
    .replace(/[\u202A-\u202E\u2066-\u2069]/g, '') // BiDi control chars
    .replace(/[أإآٱ]/g, 'ا')
    .replace(/ى/g, 'ي')
    .replace(/ة/g, 'ه')
    .replace(/ؤ/g, 'و')
    .replace(/ئ/g, 'ي')
    .replace(/\s+/g, ' ')
    .trim();
}

export async function loadSectionIndex(indexUrl) {
  if (!indexUrl) return [];
  if (indexCache.has(indexUrl)) return indexCache.get(indexUrl);
  try {
    const res = await fetch(indexUrl);
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    const prepared = Array.isArray(data)
      ? data.map((row) => ({ p: row.p, raw: String(row.t || ''), norm: normalizeText(row.t || '') }))
      : [];
    indexCache.set(indexUrl, prepared);
    return prepared;
  } catch {
    return [];
  }
}

function makeSnippet(rawText, query) {
  const clean = String(rawText || '').replace(/[\u202A-\u202E\u2066-\u2069]/g, '').replace(/\s+/g, ' ').trim();
  if (!clean) return '';
  const nRaw = normalizeText(clean);
  const nQ = normalizeText(query);
  const idx = nRaw.indexOf(nQ);
  if (idx < 0) return clean.slice(0, 140);
  const start = Math.max(0, idx - 45);
  const end = Math.min(clean.length, idx + nQ.length + 90);
  return (start > 0 ? '…' : '') + clean.slice(start, end) + (end < clean.length ? '…' : '');
}

export async function searchInsideDocument(doc, query, limit = 40) {
  const q = normalizeText(query);
  if (!doc || q.length < 2) return [];
  const hits = [];

  if (doc.type === 'webp' && doc.indexUrl && Array.isArray(doc.pages)) {
    const rows = await loadSectionIndex(doc.indexUrl);
    for (const row of rows) {
      if (row.norm.includes(q)) {
        const displayPage = doc.pages.indexOf(row.p) + 1;
        if (displayPage > 0) {
          hits.push({
            docId: doc.id,
            page: displayPage,
            snippet: makeSnippet(row.raw, query)
          });
          if (hits.length >= limit) break;
        }
      }
    }
  } else if (doc.type === 'pdf' && Array.isArray(doc.extractedText)) {
    for (const row of doc.extractedText) {
      if (normalizeText(row.t).includes(q)) {
        hits.push({
          docId: doc.id,
          page: row.p,
          snippet: makeSnippet(row.t, query)
        });
        if (hits.length >= limit) break;
      }
    }
  }
  return hits;
}

export async function searchLibrary({
  query = '',
  type = 'all',
  category = 'all',
  sectionId = 'all',
  includeContent = true,
  limit = 60
} = {}) {
  const q = normalizeText(query);
  const [sections, docs] = await Promise.all([
    getAllSections({ includeHidden: false }),
    getAllDocuments()
  ]);
  const sectionMap = new Map(sections.map((s) => [s.id, s]));
  const results = [];

  // 1. Sections match
  if (type === 'all' || type === 'section') {
    for (const sec of sections) {
      if (category !== 'all' && sec.category !== category) continue;
      if (sectionId !== 'all' && sec.id !== sectionId) continue;
      const hay = normalizeText(`${sec.title.ar} ${sec.title.en} ${sec.description?.ar || ''} ${sec.description?.en || ''} ${sec.category}`);
      if (!q || hay.includes(q)) {
        results.push({
          kind: 'section',
          sectionId: sec.id,
          category: sec.category,
          titleAr: sec.title.ar,
          titleEn: sec.title.en,
          subAr: sec.description?.ar || '',
          subEn: sec.description?.en || '',
          route: `#library/section/${encodeURIComponent(sec.id)}`
        });
      }
    }
  }

  // 2. Documents match (metadata + keywords + author)
  for (const doc of docs) {
    if (type !== 'all' && type !== doc.type && type !== 'document') continue;
    if (category !== 'all' && doc.category !== category) continue;
    if (sectionId !== 'all' && doc.sectionId !== sectionId) continue;
    const sec = sectionMap.get(doc.sectionId);
    const hay = normalizeText(`${doc.title.ar} ${doc.title.en} ${doc.description?.ar || ''} ${doc.description?.en || ''} ${doc.author || ''} ${(doc.keywords || []).join(' ')} ${sec?.title?.ar || ''} ${sec?.title?.en || ''}`);
    if (!q || hay.includes(q)) {
      results.push({
        kind: doc.type === 'pdf' ? 'pdf' : 'webp',
        docId: doc.id,
        sectionId: doc.sectionId,
        sectionTitle: sec?.title || { ar: '', en: '' },
        category: doc.category,
        titleAr: doc.title.ar,
        titleEn: doc.title.en,
        subAr: doc.description?.ar || '',
        subEn: doc.description?.en || '',
        pageCount: doc.pageCount,
        route: `#library/doc/${encodeURIComponent(doc.id)}`
      });
    }
  }

  // 3. Deep page-level content match (only when user types >= 2 chars)
  if (includeContent && q.length >= 2 && (type === 'all' || type === 'webp' || type === 'pdf' || type === 'page')) {
    for (const doc of docs) {
      if (type !== 'all' && type !== 'page' && type !== doc.type) continue;
      if (category !== 'all' && doc.category !== category) continue;
      if (sectionId !== 'all' && doc.sectionId !== sectionId) continue;
      const sec = sectionMap.get(doc.sectionId);
      const hits = await searchInsideDocument(doc, query, 8);
      for (const h of hits) {
        results.push({
          kind: 'page',
          docType: doc.type,
          docId: doc.id,
          sectionId: doc.sectionId,
          sectionTitle: sec?.title || { ar: '', en: '' },
          page: h.page,
          titleAr: doc.title.ar,
          titleEn: doc.title.en,
          snippet: h.snippet,
          route: `#library/doc/${encodeURIComponent(doc.id)}?page=${h.page}`
        });
        if (results.length >= limit) break;
      }
      if (results.length >= limit) break;
    }
  }

  return results.slice(0, limit);
}
