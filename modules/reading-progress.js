/* ELECTROFIX — Unified Reading Progress, Page Bookmarks, Page Notes & Activity Log */
import { idbGet, idbGetAll, idbPut, idbDelete } from './storage.js';

let migratedLegacy = false;

export async function migrateLegacyLibraryProgress(builtInSections = []) {
  if (migratedLegacy) return;
  migratedLegacy = true;
  try {
    for (const sec of builtInSections) {
      const raw = localStorage.getItem(`library-last-${sec.id}`);
      if (!raw) continue;
      const pageNum = Number(raw);
      const idx = sec.pages.indexOf(pageNum);
      if (idx >= 0) {
        const docId = `webp-${sec.id}`;
        const existing = await idbGet('readingProgress', docId);
        if (!existing) {
          const total = sec.pages.length;
          await idbPut('readingProgress', {
            id: docId,
            docId,
            sectionId: sec.id,
            lastPage: idx + 1,
            totalPages: total,
            percent: Math.round(((idx + 1) / total) * 100),
            openCount: 1,
            lastOpenedAt: Date.now()
          });
        }
      }
    }
  } catch {
    // localStorage may be unavailable in restricted contexts
  }
}

export async function getReadingProgress(docId) {
  return idbGet('readingProgress', docId);
}

export async function getAllReadingProgress() {
  const rows = await idbGetAll('readingProgress');
  return rows.sort((a, b) => (b.lastOpenedAt || 0) - (a.lastOpenedAt || 0));
}

export async function saveReadingProgress({ docId, sectionId, lastPage, totalPages, incrementOpen = false, docTitleAr = '', docTitleEn = '' }) {
  const existing = await idbGet('readingProgress', docId);
  const safeTotal = Math.max(1, Number(totalPages) || existing?.totalPages || 1);
  const safePage = Math.min(Math.max(1, Number(lastPage) || 1), safeTotal);
  const percent = Math.round((safePage / safeTotal) * 100);
  const now = Date.now();
  const record = {
    id: docId,
    docId,
    sectionId: sectionId || existing?.sectionId || '',
    docTitleAr: docTitleAr || existing?.docTitleAr || '',
    docTitleEn: docTitleEn || existing?.docTitleEn || '',
    lastPage: safePage,
    totalPages: safeTotal,
    percent,
    openCount: (existing?.openCount || 0) + (incrementOpen ? 1 : 0),
    lastOpenedAt: now,
    updatedAt: now
  };
  await idbPut('readingProgress', record);
  if (incrementOpen) {
    await logActivity({
      type: 'open_doc',
      targetId: docId,
      route: `#library/doc/${encodeURIComponent(docId)}?page=${safePage}`,
      titleAr: docTitleAr || docTitleEn || docId,
      titleEn: docTitleEn || docTitleAr || docId,
      meta: `${safePage}/${safeTotal}`
    });
  }
  return record;
}

export async function resetReadingProgress(docId) {
  return idbDelete('readingProgress', docId);
}

/* Page-level Bookmarks */
export async function getPageBookmarks(docId = null) {
  const rows = await idbGetAll('pageBookmarks');
  const filtered = docId ? rows.filter((r) => r.docId === docId) : rows;
  return filtered.sort((a, b) => (a.page - b.page) || ((b.createdAt || 0) - (a.createdAt || 0)));
}

export async function togglePageBookmark({ docId, page, label = '', docTitleAr = '', docTitleEn = '', sectionId = '' }) {
  const id = `pb-${docId}-p${page}`;
  const existing = await idbGet('pageBookmarks', id);
  if (existing) {
    await idbDelete('pageBookmarks', id);
    return { saved: false, record: null };
  }
  const record = {
    id,
    docId,
    sectionId,
    page: Number(page),
    label: label || `Page ${page}`,
    docTitleAr,
    docTitleEn,
    route: `#library/doc/${encodeURIComponent(docId)}?page=${page}`,
    createdAt: Date.now()
  };
  await idbPut('pageBookmarks', record);
  await logActivity({
    type: 'bookmark_page',
    targetId: docId,
    route: record.route,
    titleAr: `${docTitleAr || docTitleEn} · ص ${page}`,
    titleEn: `${docTitleEn || docTitleAr} · p.${page}`
  });
  return { saved: true, record };
}

export async function deletePageBookmark(id) {
  return idbDelete('pageBookmarks', id);
}

/* Page-level Notes */
export async function getPageNotes(docId = null) {
  const rows = await idbGetAll('pageNotes');
  const filtered = docId ? rows.filter((r) => r.docId === docId) : rows;
  return filtered.sort((a, b) => (a.page - b.page) || ((b.updatedAt || 0) - (a.updatedAt || 0)));
}

export async function savePageNote({ id = null, docId, sectionId = '', page, body, docTitleAr = '', docTitleEn = '' }) {
  const now = Date.now();
  const noteId = id || `pn-${docId}-p${page}-${now}`;
  const existing = id ? await idbGet('pageNotes', id) : null;
  const record = {
    id: noteId,
    docId,
    sectionId,
    page: Number(page),
    body: String(body || '').trim(),
    docTitleAr,
    docTitleEn,
    route: `#library/doc/${encodeURIComponent(docId)}?page=${page}`,
    createdAt: existing?.createdAt || now,
    updatedAt: now
  };
  await idbPut('pageNotes', record);
  await logActivity({
    type: 'page_note',
    targetId: docId,
    route: record.route,
    titleAr: `${docTitleAr || docTitleEn} · ص ${page}`,
    titleEn: `${docTitleEn || docTitleAr} · p.${page}`
  });
  return record;
}

export async function deletePageNote(id) {
  return idbDelete('pageNotes', id);
}

/* Real Activity Log (capped at latest 40 records) */
export async function logActivity({ type, targetId = '', route = '#library', titleAr = '', titleEn = '', meta = '' }) {
  const now = Date.now();
  const record = {
    id: `act-${now}-${Math.random().toString(36).slice(2, 6)}`,
    type,
    targetId,
    route,
    titleAr,
    titleEn,
    meta,
    createdAt: now
  };
  await idbPut('activityLog', record);
  try {
    const all = await idbGetAll('activityLog');
    if (all.length > 40) {
      all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
      for (const old of all.slice(40)) {
        await idbDelete('activityLog', old.id);
      }
    }
  } catch {
    // Non-critical pruning error
  }
  return record;
}

export async function getRecentActivity(limit = 12) {
  const all = await idbGetAll('activityLog');
  return all.sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, limit);
}
