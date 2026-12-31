/* ELECTROFIX — IndexedDB v3 Persistent Storage Engine
   Stores user settings, bookmarks, notes, lesson progress, quiz results,
   library sections, document metadata, local PDF binaries, reading progress,
   page bookmarks, page notes, and activity logs. Never relies on a backend. */

const DB_NAME = 'electrofix_db';
const DB_VERSION = 3;
export const STORES = [
  'settings',
  'bookmarks',
  'notes',
  'progress',
  'quizResults',
  'offlinePacks',
  'librarySections',
  'documents',
  'pdfFiles',
  'readingProgress',
  'pageBookmarks',
  'pageNotes',
  'activityLog',
  'collections',
  'searchHistory',
  'flashcards',
  'customLessons',
  'aiHistory',
  'highlights'
];

// Stores included in JSON metadata backups (pdfFiles binaries are excluded from standard JSON export)
export const BACKUP_STORES = [
  'settings',
  'bookmarks',
  'notes',
  'progress',
  'quizResults',
  'offlinePacks',
  'librarySections',
  'documents',
  'readingProgress',
  'pageBookmarks',
  'pageNotes',
  'activityLog',
  'collections',
  'searchHistory',
  'flashcards',
  'customLessons',
  'aiHistory',
  'highlights'
];

let dbPromise = null;
let useMemoryFallback = false;
const memoryStores = Object.fromEntries(STORES.map((s) => [s, new Map()]));

function openDB() {
  if (useMemoryFallback) return Promise.resolve(null);
  if (dbPromise) return dbPromise;
  dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') {
      useMemoryFallback = true;
      resolve(null);
      return;
    }
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        for (const store of STORES) {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' });
          }
        }
      };
      req.onsuccess = () => {
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        resolve(db);
      };
      req.onerror = () => {
        useMemoryFallback = true;
        resolve(null);
      };
    } catch {
      useMemoryFallback = true;
      resolve(null);
    }
  });
  return dbPromise;
}

export function isUsingMemoryFallback() {
  return useMemoryFallback;
}

export async function idbGet(storeName, id) {
  const db = await openDB();
  if (!db) return memoryStores[storeName]?.get(id) || null;
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).get(id);
      req.onsuccess = () => resolve(req.result || null);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbGetAll(storeName) {
  const db = await openDB();
  if (!db) return memoryStores[storeName] ? Array.from(memoryStores[storeName].values()) : [];
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readonly');
      const req = tx.objectStore(storeName).getAll();
      req.onsuccess = () => resolve(req.result || []);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbPut(storeName, record) {
  const db = await openDB();
  if (!db) {
    if (memoryStores[storeName] && record && record.id !== undefined) {
      memoryStores[storeName].set(record.id, record);
    }
    return record;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(record);
      req.onsuccess = () => resolve(record);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbDelete(storeName, id) {
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.delete(id);
    return true;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(id);
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbClear(storeName) {
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.clear();
    return true;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      req.onsuccess = () => resolve(true);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function getSettings() {
  const saved = await idbGet('settings', 'prefs');
  return {
    id: 'prefs',
    lang: 'ar',
    theme: 'dark',
    fontScale: 1,
    sidebarCollapsed: false,
    readerComfort: 'default',
    ...(saved || {})
  };
}

export async function saveSettings(partial) {
  const current = await getSettings();
  const next = { ...current, ...partial, id: 'prefs', updatedAt: Date.now() };
  await idbPut('settings', next);
  return next;
}

export async function isBookmarked(itemId) {
  const rec = await idbGet('bookmarks', itemId);
  return !!rec;
}

export async function toggleBookmark(item) {
  const existing = await idbGet('bookmarks', item.id);
  if (existing) {
    await idbDelete('bookmarks', item.id);
    return false;
  }
  await idbPut('bookmarks', {
    id: item.id,
    type: item.type,
    route: item.route,
    titleAr: item.titleAr,
    titleEn: item.titleEn,
    createdAt: Date.now()
  });
  return true;
}

export async function exportAllData(scope = 'all') {
  let targetStores = BACKUP_STORES;
  if (scope === 'library') targetStores = ['librarySections', 'documents', 'readingProgress', 'pageBookmarks', 'pageNotes'];
  else if (scope === 'sections') targetStores = ['librarySections'];
  else if (scope === 'bookmarks') targetStores = ['bookmarks', 'pageBookmarks'];
  else if (scope === 'reading') targetStores = ['readingProgress', 'pageBookmarks', 'pageNotes', 'activityLog'];
  else if (scope === 'learning') targetStores = ['progress', 'quizResults', 'flashcards', 'customLessons', 'aiHistory'];

  const payload = {
    app: 'ELECTROFIX',
    schemaVersion: DB_VERSION,
    scope,
    exportedAt: new Date().toISOString(),
    data: {}
  };
  for (const store of targetStores) {
    payload.data[store] = await idbGetAll(store);
  }
  return payload;
}

export function validateBackupPayload(payload) {
  const errors = [];
  const summary = {};
  if (!payload || typeof payload !== 'object') {
    return { valid: false, errors: ['File is not a valid JSON object'], summary, totalRecords: 0 };
  }
  if (payload.app !== 'ELECTROFIX') {
    errors.push('Not an ELECTROFIX backup file (missing app signature).');
  }
  if (!payload.data || typeof payload.data !== 'object') {
    errors.push('Missing data payload object.');
  } else {
    let total = 0;
    for (const [store, rows] of Object.entries(payload.data)) {
      if (!BACKUP_STORES.includes(store)) continue;
      if (!Array.isArray(rows)) {
        errors.push(`Store "${store}" must be an array.`);
        continue;
      }
      const validRows = rows.filter((r) => r && typeof r === 'object' && r.id !== undefined && r.id !== null);
      if (validRows.length !== rows.length) {
        errors.push(`Store "${store}" contains ${rows.length - validRows.length} invalid record(s) without id.`);
      }
      summary[store] = validRows.length;
      total += validRows.length;
    }
    return {
      valid: errors.length === 0,
      errors,
      summary,
      totalRecords: total,
      schemaVersion: payload.schemaVersion || 1,
      scope: payload.scope || 'all',
      exportedAt: payload.exportedAt || null
    };
  }
  return { valid: false, errors, summary, totalRecords: 0 };
}

export async function importAllData(payload, mode = 'merge') {
  if (mode !== 'merge' && mode !== 'replace') {
    throw new Error('Import mode must be "merge" or "replace"');
  }
  const check = validateBackupPayload(payload);
  if (!check.valid) {
    throw new Error(check.errors.join(' | ') || 'Invalid ELECTROFIX backup file format');
  }

  // Detect repeated IDs inside the backup before opening any write transaction.
  const report = { mode, imported: {}, skipped: {}, duplicates: {} };
  const prepared = {};
  for (const [store, rows] of Object.entries(payload.data || {})) {
    if (!BACKUP_STORES.includes(store) || !Array.isArray(rows)) continue;
    const seen = new Set();
    prepared[store] = [];
    let duplicateCount = 0;
    for (const row of rows) {
      if (!row || typeof row !== 'object' || row.id === undefined || row.id === null) continue;
      if (seen.has(row.id)) {
        duplicateCount++;
        continue;
      }
      seen.add(row.id);
      prepared[store].push(row);
    }
    if (duplicateCount) report.duplicates[store] = duplicateCount;
  }

  const db = await openDB();
  if (!db) {
    // Memory fallback: snapshot all affected stores and restore on any failure.
    const snapshots = {};
    for (const store of Object.keys(prepared)) {
      snapshots[store] = new Map(memoryStores[store] || []);
    }
    try {
      for (const [store, rows] of Object.entries(prepared)) {
        const target = memoryStores[store];
        if (!target) throw new Error(`Unknown storage store: ${store}`);
        if (mode === 'replace') target.clear();
        let imported = 0;
        let skipped = 0;
        for (const row of rows) {
          if (mode === 'merge' && target.has(row.id)) { skipped++; continue; }
          target.set(row.id, row);
          imported++;
        }
        report.imported[store] = imported;
        if (skipped) report.skipped[store] = skipped;
      }
    } catch (error) {
      for (const [store, snapshot] of Object.entries(snapshots)) {
        memoryStores[store] = new Map(snapshot);
      }
      throw error;
    }
    return report;
  }

  const stores = Object.keys(prepared);
  if (!stores.length) return report;
  return new Promise((resolve, reject) => {
    let tx;
    try {
      tx = db.transaction(stores, 'readwrite');
      for (const store of stores) {
        const objectStore = tx.objectStore(store);
        const rows = prepared[store];
        if (mode === 'replace') objectStore.clear();
        let imported = 0;
        let skipped = 0;
        for (const row of rows) {
          // In merge mode, put() intentionally updates matching IDs. This is the
          // established merge behavior; repeated IDs within the payload were removed above.
          objectStore.put(row);
          imported++;
        }
        report.imported[store] = imported;
        if (skipped) report.skipped[store] = skipped;
      }
      tx.oncomplete = () => resolve(report);
      tx.onerror = () => reject(tx.error || new Error('Backup import transaction failed'));
      tx.onabort = () => reject(tx.error || new Error('Backup import transaction was aborted'));
    } catch (error) {
      try { tx?.abort(); } catch { /* transaction may not have started */ }
      reject(error);
    }
  });
}

export async function getStorageSummary() {
  const summary = {};
  for (const store of STORES) {
    const rows = await idbGetAll(store);
    summary[store] = rows.length;
  }
  let quota = null;
  if (navigator.storage && navigator.storage.estimate) {
    try {
      const est = await navigator.storage.estimate();
      quota = {
        usageKB: Math.round((est.usage || 0) / 1024),
        usageMB: Number(((est.usage || 0) / (1024 * 1024)).toFixed(2)),
        quotaMB: Math.round((est.quota || 0) / (1024 * 1024))
      };
    } catch {
      quota = null;
    }
  }
  return { counts: summary, quota, memoryFallback: useMemoryFallback };
}

export async function initStorage() {
  await openDB();
  return getSettings();
}
