/* ELECTROFIX — IndexedDB Persistent Storage Engine
   All user data (bookmarks, notes, progress, quiz results, settings) lives in IndexedDB,
   never in Cache Storage. Supports full JSON Backup / Restore. */

const DB_NAME = 'electrofix_db';
const DB_VERSION = 1;
const STORES = ['settings', 'bookmarks', 'notes', 'progress', 'quizResults', 'offlinePacks'];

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
      req.onsuccess = () => resolve(req.result);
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

export async function idbGet(storeName, id) {
  const db = await openDB();
  if (!db) {
    return memoryStores[storeName]?.get(id) || null;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).get(id);
    req.onsuccess = () => resolve(req.result || null);
    req.onerror = () => reject(req.error);
  });
}

export async function idbGetAll(storeName) {
  const db = await openDB();
  if (!db) {
    return memoryStores[storeName] ? Array.from(memoryStores[storeName].values()) : [];
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readonly');
    const req = tx.objectStore(storeName).getAll();
    req.onsuccess = () => resolve(req.result || []);
    req.onerror = () => reject(req.error);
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
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).put(record);
    req.onsuccess = () => resolve(record);
    req.onerror = () => reject(req.error);
  });
}

export async function idbDelete(storeName, id) {
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.delete(id);
    return true;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).delete(id);
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function idbClear(storeName) {
  const db = await openDB();
  if (!db) {
    memoryStores[storeName]?.clear();
    return true;
  }
  return new Promise((resolve, reject) => {
    const tx = db.transaction(storeName, 'readwrite');
    const req = tx.objectStore(storeName).clear();
    req.onsuccess = () => resolve(true);
    req.onerror = () => reject(req.error);
  });
}

export async function getSettings() {
  const saved = await idbGet('settings', 'prefs');
  return {
    id: 'prefs',
    lang: 'ar',
    theme: 'dark',
    fontScale: 1,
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

export async function exportAllData() {
  const payload = {
    app: 'ELECTROFIX',
    schemaVersion: DB_VERSION,
    exportedAt: new Date().toISOString(),
    data: {}
  };
  for (const store of STORES) {
    payload.data[store] = await idbGetAll(store);
  }
  return payload;
}

export async function importAllData(payload) {
  if (!payload || payload.app !== 'ELECTROFIX' || typeof payload.data !== 'object') {
    throw new Error('Invalid ELECTROFIX backup file format');
  }
  for (const store of STORES) {
    const rows = payload.data[store];
    if (!Array.isArray(rows)) continue;
    await idbClear(store);
    for (const row of rows) {
      if (row && typeof row === 'object' && row.id) {
        await idbPut(store, row);
      }
    }
  }
  return true;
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
      quota = { usageKB: Math.round((est.usage || 0) / 1024), quotaMB: Math.round((est.quota || 0) / (1024 * 1024)) };
    } catch {
      quota = null;
    }
  }
  return { counts: summary, quota };
}

export async function initStorage() {
  await openDB();
  return getSettings();
}
