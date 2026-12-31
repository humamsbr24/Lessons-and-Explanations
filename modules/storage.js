/* ELECTROFIX — IndexedDB v3 Persistent Storage Engine
   Preserves all v1/v2 stores with safe forward-only schema migration.
   Handles cross-tab versionchange & onblocked safely, guards against quota errors,
   sanitizes imported JSON records against prototype pollution and unsafe URLs,
   and rolls back affected stores if an import fails. */
import { stripDangerousKeys, sanitizeRoute, sanitizeUrl } from './utils.js';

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

export const DEFAULT_DASHBOARD_LAYOUT = [
  { id: 'hero', visible: true },
  { id: 'kpis', visible: true },
  { id: 'continue', visible: true },
  { id: 'quickTools', visible: true },
  { id: 'sections', visible: true },
  { id: 'activity', visible: true },
  { id: 'tracks', visible: true },
  { id: 'safety', visible: true }
];

let dbPromise = null;
let useMemoryFallback = false;
let blockedFlag = false;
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
    let settled = false;
    const finish = (db) => {
      if (settled) return;
      settled = true;
      resolve(db);
    };
    try {
      const req = indexedDB.open(DB_NAME, DB_VERSION);
      req.onupgradeneeded = (e) => {
        const db = e.target.result;
        // Forward-only migration: never delete or reset existing stores
        for (const store of STORES) {
          if (!db.objectStoreNames.contains(store)) {
            db.createObjectStore(store, { keyPath: 'id' });
          }
        }
      };
      req.onblocked = () => {
        blockedFlag = true;
        console.warn('[ELECTROFIX] IndexedDB upgrade blocked by another open tab. Falling back temporarily.');
        // Wait briefly before falling back so UI never hangs indefinitely
        setTimeout(() => {
          if (!settled) {
            useMemoryFallback = true;
            finish(null);
          }
        }, 1500);
      };
      req.onsuccess = () => {
        blockedFlag = false;
        const db = req.result;
        db.onversionchange = () => {
          db.close();
          dbPromise = null;
        };
        finish(db);
      };
      req.onerror = () => {
        useMemoryFallback = true;
        finish(null);
      };
    } catch {
      useMemoryFallback = true;
      finish(null);
    }
  });
  return dbPromise;
}

export function isUsingMemoryFallback() {
  return useMemoryFallback;
}

export function isDatabaseUpgradeBlocked() {
  return blockedFlag;
}

function normalizeQuotaError(err) {
  if (err && (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')) {
    const qErr = new Error('Storage quota exceeded. Remove large unused local PDFs or clear old cache.');
    qErr.name = 'QuotaExceededError';
    return qErr;
  }
  return err;
}

export async function idbGet(storeName, id) {
  if (!STORES.includes(storeName)) return null;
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
  if (!STORES.includes(storeName)) return [];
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
  if (!STORES.includes(storeName)) throw new Error(`Unknown store: ${storeName}`);
  const db = await openDB();
  if (!db) {
    if (memoryStores[storeName] && record && record.id !== undefined && record.id !== null) {
      memoryStores[storeName].set(record.id, record);
    }
    return record;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).put(record);
      tx.oncomplete = () => resolve(record);
      tx.onerror = () => reject(normalizeQuotaError(tx.error || req.error));
      tx.onabort = () => reject(normalizeQuotaError(tx.error || req.error || new Error('IndexedDB transaction aborted')));
      req.onerror = () => reject(normalizeQuotaError(req.error));
    } catch (err) {
      reject(normalizeQuotaError(err));
    }
  });
}

export async function idbDelete(storeName, id) {
  if (!STORES.includes(storeName)) return false;
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.delete(id);
    return true;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).delete(id);
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || req.error);
      req.onerror = () => reject(req.error);
    } catch (err) {
      reject(err);
    }
  });
}

export async function idbClear(storeName) {
  if (!STORES.includes(storeName)) return false;
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.clear();
    return true;
  }
  return new Promise((resolve, reject) => {
    try {
      const tx = db.transaction(storeName, 'readwrite');
      const req = tx.objectStore(storeName).clear();
      tx.oncomplete = () => resolve(true);
      tx.onerror = () => reject(tx.error || req.error);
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
    libraryViewMode: 'grid',
    dashboardLayout: DEFAULT_DASHBOARD_LAYOUT,
    ...(saved && typeof saved === 'object' ? saved : {})
  };
}

export async function saveSettings(partial) {
  const current = await getSettings();
  const safePatch = stripDangerousKeys(partial || {});
  const next = { ...current, ...safePatch, id: 'prefs', updatedAt: Date.now() };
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
    route: sanitizeRoute(item.route, '#dashboard'),
    titleAr: String(item.titleAr || ''),
    titleEn: String(item.titleEn || ''),
    createdAt: Date.now()
  });
  return true;
}

function sanitizeBackupRecord(store, raw) {
  const clean = stripDangerousKeys(raw);
  if (!clean || typeof clean !== 'object' || Array.isArray(clean)) return null;
  if (typeof clean.id !== 'string' && typeof clean.id !== 'number') return null;
  if (typeof clean.id === 'string' && !clean.id.trim()) return null;
  if (typeof clean.route === 'string') {
    clean.route = sanitizeRoute(clean.route, '#dashboard');
  }
  if ((store === 'documents' || store === 'librarySections') && typeof clean.cover === 'string') {
    clean.cover = sanitizeUrl(clean.cover, '');
  }
  if (store === 'highlights' && clean.color !== undefined) {
    const allowed = ['amber', 'cyan', 'green', 'rose'];
    clean.color = allowed.includes(clean.color) ? clean.color : 'amber';
  }
  return clean;
}

export async function exportAllData(scope = 'all') {
  let targetStores = BACKUP_STORES;
  if (scope === 'library') {
    targetStores = ['librarySections', 'documents', 'collections', 'readingProgress', 'pageBookmarks', 'pageNotes', 'highlights'];
  } else if (scope === 'sections') {
    targetStores = ['librarySections'];
  } else if (scope === 'bookmarks') {
    targetStores = ['bookmarks', 'pageBookmarks', 'highlights'];
  } else if (scope === 'reading') {
    targetStores = ['readingProgress', 'pageBookmarks', 'pageNotes', 'highlights', 'activityLog'];
  } else if (scope === 'learning') {
    targetStores = ['progress', 'quizResults', 'flashcards', 'customLessons'];
  }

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
  const duplicates = {};
  if (!payload || typeof payload !== 'object' || Array.isArray(payload)) {
    return { valid: false, errors: ['File is not a valid JSON object'], summary, duplicates, totalRecords: 0 };
  }
  if (payload.app !== 'ELECTROFIX') {
    errors.push('Not an ELECTROFIX backup file (missing app signature).');
  }
  if (!payload.data || typeof payload.data !== 'object' || Array.isArray(payload.data)) {
    errors.push('Missing data payload object.');
    return { valid: false, errors, summary, duplicates, totalRecords: 0 };
  }

  let total = 0;
  for (const [store, rows] of Object.entries(payload.data)) {
    if (!BACKUP_STORES.includes(store)) continue;
    if (!Array.isArray(rows)) {
      errors.push(`Store "${store}" must be an array.`);
      continue;
    }
    const seen = new Set();
    let dupCount = 0;
    let validCount = 0;
    for (const r of rows) {
      const sanitized = sanitizeBackupRecord(store, r);
      if (sanitized) {
        if (seen.has(sanitized.id)) dupCount++;
        else {
          seen.add(sanitized.id);
          validCount++;
        }
      }
    }
    if (validCount + dupCount !== rows.length) {
      errors.push(`Store "${store}" contains ${rows.length - (validCount + dupCount)} invalid record(s) without valid id.`);
    }
    if (dupCount) duplicates[store] = dupCount;
    summary[store] = validCount;
    total += validCount;
  }

  return {
    valid: errors.length === 0,
    errors,
    summary,
    duplicates,
    totalRecords: total,
    schemaVersion: payload.schemaVersion || 1,
    scope: payload.scope || 'all',
    exportedAt: payload.exportedAt || null
  };
}

export async function importAllData(payload, mode = 'merge') {
  const safeMode = mode === 'replace' ? 'replace' : 'merge';
  const check = validateBackupPayload(payload);
  if (!check.valid) {
    throw new Error(check.errors.join(' | ') || 'Invalid ELECTROFIX backup file format');
  }

  // Snapshot affected stores for safe rollback if any write fails
  const snapshots = {};
  for (const store of BACKUP_STORES) {
    if (Array.isArray(payload.data[store])) {
      snapshots[store] = await idbGetAll(store);
    }
  }

  const report = { mode: safeMode, imported: {}, skipped: {}, duplicates: check.duplicates };
  try {
    for (const store of BACKUP_STORES) {
      const rows = payload.data[store];
      if (!Array.isArray(rows)) continue;
      if (safeMode === 'replace') {
        await idbClear(store);
      }
      const seen = new Set();
      let ok = 0;
      let skip = 0;
      for (const rawRow of rows) {
        const cleanRow = sanitizeBackupRecord(store, rawRow);
        if (cleanRow && !seen.has(cleanRow.id)) {
          seen.add(cleanRow.id);
          await idbPut(store, cleanRow);
          ok++;
        } else {
          skip++;
        }
      }
      report.imported[store] = ok;
      if (skip) report.skipped[store] = skip;
    }
    return report;
  } catch (err) {
    // Roll back to pre-import snapshot on failure
    for (const [store, oldRows] of Object.entries(snapshots)) {
      try {
        await idbClear(store);
        for (const r of oldRows) await idbPut(store, r);
      } catch { /* best-effort rollback */ }
    }
    throw normalizeQuotaError(err);
  }
}

export async function getStorageSummary() {
  const summary = {};
  for (const store of STORES) {
    const rows = await idbGetAll(store);
    summary[store] = rows.length;
  }
  let quota = null;
  if (typeof navigator !== 'undefined' && navigator.storage && navigator.storage.estimate) {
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
  return { counts: summary, quota, memoryFallback: useMemoryFallback, upgradeBlocked: blockedFlag, schemaVersion: DB_VERSION };
}

export async function initStorage() {
  await openDB();
  return getSettings();
}
