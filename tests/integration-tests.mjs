/* ELECTROFIX — Round 3 Integration Test Suite (Node.js v22, zero extra deps)
   Covers:
   1. Service Worker v10 full lifecycle & cache-isolation sandbox (vm)
   2. Simulated IndexedDB v1 -> v3 forward-only upgrade, tx abort, quota rollback, onblocked
   3. Real local PDF.js 50-page PDF parsing + destroy lifecycle & reader disposal
   4. End-to-end security pipeline (malicious backup -> import -> rendered HTML)
   5. RTL/LTR & mobile/Safari CSS/HTML contract checks
   6. Live HTTP MIME/asset verification against 127.0.0.1:3000 (when running)
*/
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { pathToFileURL } from 'node:url';

const ROOT = path.resolve(path.dirname(new URL(import.meta.url).pathname), '..');

let passed = 0;
let failed = 0;
const failures = [];

async function test(name, fn) {
  try {
    await fn();
    passed++;
    console.log(`  PASS  ${name}`);
  } catch (err) {
    failed++;
    failures.push({ name, err });
    console.error(`  FAIL  ${name}\n        ${err.message}`);
  }
}

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

/* Helper: generate a minimal valid N-page PDF binary in pure JS */
function createSyntheticPdfBytes(pageCount = 50) {
  const objects = [];
  const addObj = (body) => {
    objects.push(body);
    return objects.length;
  };
  const catalogId = addObj(''); // placeholder 1
  const pagesId = addObj(''); // placeholder 2
  const fontId = addObj('<< /Type /Font /Subtype /Type1 /BaseFont /Helvetica >>');
  const kidIds = [];
  for (let i = 1; i <= pageCount; i++) {
    const contentStream = `BT /F1 12 Tf 40 720 Td (ELECTROFIX Test Page ${i}) Tj ET`;
    const cId = addObj(`<< /Length ${Buffer.byteLength(contentStream, 'utf8')} >>\nstream\n${contentStream}\nendstream`);
    const pId = addObj(`<< /Type /Page /Parent ${pagesId} 0 R /MediaBox [0 0 612 792] /Resources << /Font << /F1 ${fontId} 0 R >> >> /Contents ${cId} 0 R >>`);
    kidIds.push(`${pId} 0 R`);
  }
  objects[catalogId - 1] = `<< /Type /Catalog /Pages ${pagesId} 0 R >>`;
  objects[pagesId - 1] = `<< /Type /Pages /Count ${pageCount} /Kids [${kidIds.join(' ')}] >>`;

  let out = '%PDF-1.4\n';
  const offsets = [0];
  for (let i = 0; i < objects.length; i++) {
    offsets.push(Buffer.byteLength(out, 'utf8'));
    out += `${i + 1} 0 obj\n${objects[i]}\nendobj\n`;
  }
  const xrefStart = Buffer.byteLength(out, 'utf8');
  out += `xref\n0 ${objects.length + 1}\n0000000000 65535 f \n`;
  for (let i = 1; i <= objects.length; i++) {
    out += `${String(offsets[i]).padStart(10, '0')} 00000 n \n`;
  }
  out += `trailer\n<< /Size ${objects.length + 1} /Root ${catalogId} 0 R >>\nstartxref\n${xrefStart}\n%%EOF\n`;
  return new Uint8Array(Buffer.from(out, 'utf8'));
}

/* Helper: Create a minimal in-memory Service Worker sandbox */
function createSwSandbox({ initialCaches = {}, fetchImpl } = {}) {
  const store = new Map();
  for (const [name, entries] of Object.entries(initialCaches)) {
    store.set(name, new Map(Object.entries(entries)));
  }

  const normalizeKey = (req) => {
    const raw = typeof req === 'string' ? req : req.url;
    try {
      const u = new URL(raw, 'https://electrofix.local/');
      return u.href;
    } catch {
      return String(raw);
    }
  };

  const makeCache = (name) => ({
    async put(req, res) {
      if (!store.has(name)) store.set(name, new Map());
      store.get(name).set(normalizeKey(req), res);
    },
    async match(req) {
      const map = store.get(name);
      if (!map) return undefined;
      return map.get(normalizeKey(req));
    },
    async add(req) {
      const res = await fetchFn(req);
      if (!res.ok) throw new Error(`add failed ${res.status}`);
      await this.put(req, res);
    },
    async keys() {
      const map = store.get(name);
      return map ? [...map.keys()].map((url) => ({ url })) : [];
    }
  });

  const cachesApi = {
    async open(name) {
      if (!store.has(name)) store.set(name, new Map());
      return makeCache(name);
    },
    async keys() {
      return [...store.keys()];
    },
    async delete(name) {
      return store.delete(name);
    },
    async match(req) {
      for (const name of store.keys()) {
        const hit = await makeCache(name).match(req);
        if (hit) return hit;
      }
      return undefined;
    }
  };

  class MockResponse {
    constructor(body = '', init = {}) {
      this.body = body;
      this.status = init.status ?? 200;
      this.ok = this.status >= 200 && this.status < 300;
      this.type = init.type || 'basic';
      this.headers = init.headers || {};
    }
    clone() { return new MockResponse(this.body, { status: this.status, type: this.type, headers: this.headers }); }
    async text() { return String(this.body); }
    static error() { return new MockResponse('', { status: 0, type: 'error' }); }
  }

  class MockRequest {
    constructor(input, init = {}) {
      const raw = typeof input === 'string' ? input : input.url;
      this.url = new URL(raw, 'https://electrofix.local/').href;
      this.method = init.method || (typeof input === 'object' ? input.method : 'GET') || 'GET';
      this.mode = init.mode || (typeof input === 'object' ? input.mode : 'cors') || 'cors';
      this.cache = init.cache || 'default';
    }
  }

  const fetchCalls = [];
  const fetchFn = async (req) => {
    const r = typeof req === 'string' ? new MockRequest(req) : req;
    fetchCalls.push({ url: r.url, cache: r.cache, mode: r.mode });
    if (fetchImpl) return fetchImpl(r, MockResponse);
    return new MockResponse(`fresh:${r.url}`, { status: 200 });
  };

  const listeners = new Map();
  let skipWaitingCalled = 0;
  let claimCalled = 0;

  const selfObj = {
    location: { origin: 'https://electrofix.local' },
    addEventListener(type, fn) {
      if (!listeners.has(type)) listeners.set(type, []);
      listeners.get(type).push(fn);
    },
    skipWaiting() {
      skipWaitingCalled++;
      return Promise.resolve();
    },
    clients: {
      claim() {
        claimCalled++;
        return Promise.resolve();
      }
    }
  };

  const swCode = readText('service-worker.js');
  vm.runInNewContext(swCode, {
    self: selfObj,
    caches: cachesApi,
    fetch: fetchFn,
    Request: MockRequest,
    Response: MockResponse,
    URL,
    Set,
    Promise
  });

  const fire = async (type, event = {}) => {
    const waiters = [];
    const responses = [];
    const ev = {
      ...event,
      waitUntil(p) { waiters.push(p); },
      respondWith(p) { responses.push(p); }
    };
    for (const fn of (listeners.get(type) || [])) fn(ev);
    await Promise.all(waiters);
    return responses.length ? await responses[0] : undefined;
  };

  return {
    store,
    fetchCalls,
    fire,
    MockRequest,
    MockResponse,
    get skipWaitingCalled() { return skipWaitingCalled; },
    get claimCalled() { return claimCalled; }
  };
}

/* Helper: Faithful in-memory IndexedDB shim supporting v1->v3 upgrade, abort, quota errors, onblocked */
function createMockIndexedDB({ initialVersion = 0, initialStores = {}, blockUpgrade = false, failPutPredicate = null } = {}) {
  let dbVersion = initialVersion;
  const stores = new Map();
  for (const [storeName, rows] of Object.entries(initialStores)) {
    stores.set(storeName, new Map(rows.map((r) => [r.id, structuredClone(r)])));
  }

  const makeDB = () => ({
    get objectStoreNames() {
      const names = [...stores.keys()];
      return { contains: (n) => stores.has(n), length: names.length, item: (i) => names[i] };
    },
    createObjectStore(name) {
      if (!stores.has(name)) stores.set(name, new Map());
      return {};
    },
    close() {},
    onversionchange: null,
    transaction(storeName, mode = 'readonly') {
      const tx = {
        oncomplete: null,
        onabort: null,
        onerror: null,
        error: null,
        objectStore() {
          const map = stores.get(storeName);
          const emitAsync = (fn) => queueMicrotask(fn);
          return {
            get(key) {
              const req = { result: undefined, error: null, onsuccess: null, onerror: null };
              emitAsync(() => {
                req.result = map?.has(key) ? structuredClone(map.get(key)) : undefined;
                req.onsuccess?.({ target: req });
                if (mode === 'readonly') tx.oncomplete?.();
              });
              return req;
            },
            getAll() {
              const req = { result: [], error: null, onsuccess: null, onerror: null };
              emitAsync(() => {
                req.result = map ? [...map.values()].map((v) => structuredClone(v)) : [];
                req.onsuccess?.({ target: req });
                if (mode === 'readonly') tx.oncomplete?.();
              });
              return req;
            },
            put(record) {
              const req = { result: undefined, error: null, onsuccess: null, onerror: null };
              emitAsync(() => {
                const injected = failPutPredicate ? failPutPredicate(storeName, record) : null;
                if (injected) {
                  req.error = injected;
                  tx.error = injected;
                  req.onerror?.({ target: req });
                  tx.onabort?.({ target: tx });
                  return;
                }
                map.set(record.id, structuredClone(record));
                req.result = record.id;
                req.onsuccess?.({ target: req });
                tx.oncomplete?.();
              });
              return req;
            },
            delete(key) {
              const req = { result: undefined, error: null, onsuccess: null, onerror: null };
              emitAsync(() => {
                map?.delete(key);
                req.onsuccess?.({ target: req });
                tx.oncomplete?.();
              });
              return req;
            },
            clear() {
              const req = { result: undefined, error: null, onsuccess: null, onerror: null };
              emitAsync(() => {
                map?.clear();
                req.onsuccess?.({ target: req });
                tx.oncomplete?.();
              });
              return req;
            }
          };
        }
      };
      return tx;
    }
  });

  return {
    stores,
    get version() { return dbVersion; },
    open(_name, targetVersion) {
      const req = { result: null, error: null, onupgradeneeded: null, onsuccess: null, onerror: null, onblocked: null };
      queueMicrotask(() => {
        if (blockUpgrade) {
          req.onblocked?.({ target: req });
          return;
        }
        const db = makeDB();
        req.result = db;
        if (targetVersion > dbVersion) {
          dbVersion = targetVersion;
          req.onupgradeneeded?.({ target: req, oldVersion: initialVersion, newVersion: targetVersion });
        }
        req.onsuccess?.({ target: req });
      });
      return req;
    }
  };
}

console.log('\n[1/6] Service Worker v10 Lifecycle & Cache Isolation');
await test('SW install precaches with cache:"reload" and does NOT auto-skipWaiting()', async () => {
  const sw = createSwSandbox();
  await sw.fire('install');
  assert.equal(sw.skipWaitingCalled, 0, 'install must NOT call skipWaiting() automatically');
  assert.ok(sw.store.has('electrofix-core-v10'), 'electrofix-core-v10 must be created');
  assert.ok(sw.store.get('electrofix-core-v10').size >= 50, 'Expected all core assets cached');
  assert.ok(sw.fetchCalls.every((c) => c.cache === 'reload'), 'All precache requests must bypass HTTP cache via cache:"reload"');
});

await test('SW install fails atomically if a core asset returns HTTP 500', async () => {
  const sw = createSwSandbox({
    fetchImpl: (req, MockResponse) => {
      if (req.url.endsWith('/modules/storage.js')) return new MockResponse('err', { status: 500 });
      return new MockResponse('ok', { status: 200 });
    }
  });
  await assert.rejects(() => sw.fire('install'), /Precache failed/);
});

await test('SW activate evicts v7/v8/v9 caches and preserves v10, media-v4, fonts-v1, vendor-v1', async () => {
  const sw = createSwSandbox({
    initialCaches: {
      'electrofix-core-v7': { 'https://electrofix.local/script.js': 'old-v7' },
      'electrofix-core-v8': { 'https://electrofix.local/script.js': 'old-v8' },
      'electrofix-core-v9': { 'https://electrofix.local/script.js': 'old-v9' },
      'electrofix-media-v4': { 'https://electrofix.local/assets/images/smps-board.jpg': 'media' },
      'electrofix-fonts-v1': { 'https://fonts.gstatic.com/f.woff2': 'font' },
      'electrofix-vendor-v1': { 'https://electrofix.local/vendor/pdfjs/pdf.min.mjs': 'pdfjs' }
    }
  });
  await sw.fire('install');
  await sw.fire('activate');
  assert.equal(sw.store.has('electrofix-core-v7'), false);
  assert.equal(sw.store.has('electrofix-core-v8'), false);
  assert.equal(sw.store.has('electrofix-core-v9'), false);
  assert.equal(sw.store.has('electrofix-core-v10'), true);
  assert.equal(sw.store.has('electrofix-media-v4'), true);
  assert.equal(sw.store.has('electrofix-fonts-v1'), true);
  assert.equal(sw.store.has('electrofix-vendor-v1'), true);
  assert.equal(sw.claimCalled, 1);
});

await test('SW fetch serves core modules strictly from CORE_CACHE offline (never stale v8)', async () => {
  const sw = createSwSandbox({
    fetchImpl: () => { throw new Error('Network offline'); }
  });
  sw.store.set('electrofix-core-v8', new Map([
    ['https://electrofix.local/modules/only-in-v8.js', new sw.MockResponse('STALE_V8', { status: 200 })]
  ]));
  sw.store.set('electrofix-core-v10', new Map([
    ['https://electrofix.local/modules/storage.js', new sw.MockResponse('GOOD_V10', { status: 200 })],
    ['https://electrofix.local/index.html', new sw.MockResponse('<html>v10</html>', { status: 200 })]
  ]));

  const okRes = await sw.fire('fetch', { request: new sw.MockRequest('https://electrofix.local/modules/storage.js') });
  assert.equal(await okRes.text(), 'GOOD_V10');

  const leakRes = await sw.fire('fetch', { request: new sw.MockRequest('https://electrofix.local/modules/only-in-v8.js') });
  assert.equal(leakRes.type, 'error', 'Must NOT leak stale entry from electrofix-core-v8');

  const navRes = await sw.fire('fetch', { request: new sw.MockRequest('https://electrofix.local/', { mode: 'navigate' }) });
  assert.equal(await navRes.text(), '<html>v10</html>');
});

await test('SW messages: SKIP_WAITING triggers skipWaiting, GET_CACHE_STATS reports v10, CLEAR_CACHE wipes all', async () => {
  const sw = createSwSandbox();
  await sw.fire('install');
  await sw.fire('message', { data: { type: 'SKIP_WAITING' }, ports: [] });
  assert.equal(sw.skipWaitingCalled, 1);

  let stats = null;
  await sw.fire('message', { data: { type: 'GET_CACHE_STATS' }, ports: [{ postMessage: (d) => { stats = d; } }] });
  assert.equal(stats.version, 'electrofix-core-v10');
  assert.ok(stats.coreCount >= 50);

  let cleared = null;
  await sw.fire('message', { data: { type: 'CLEAR_CACHE' }, ports: [{ postMessage: (d) => { cleared = d; } }] });
  assert.equal(cleared?.ok, true);
  assert.equal(sw.store.size, 0);
});

console.log('\n[2/6] IndexedDB v1 -> v3 Migration, Rollback & onblocked Simulation');
await test('Forward-only v1 -> v3 migration creates all 19 stores and preserves existing v1 user data', async () => {
  const mockIdb = createMockIndexedDB({
    initialVersion: 1,
    initialStores: {
      settings: [{ id: 'prefs', lang: 'en', theme: 'light', fontScale: 1.1 }],
      bookmarks: [{ id: 'bm-v1', titleAr: 'قديم', route: '#components' }],
      notes: [{ id: 'note-v1', title: 'Old V1 Note', body: 'Kept across upgrade' }],
      progress: [{ id: 'les-1', completed: true }],
      quizResults: [{ id: 'qz-v1', lessonId: 'les-1', score: 4, total: 5 }],
      offlinePacks: []
    }
  });
  globalThis.indexedDB = mockIdb;
  const st = await import(pathToFileURL(path.join(ROOT, 'modules/storage.js')).href + '?case=v1tov3');
  const prefs = await st.initStorage();
  assert.equal(mockIdb.version, 3);
  assert.equal(mockIdb.stores.size, 19);
  assert.equal(prefs.lang, 'en');
  assert.equal(prefs.theme, 'light');
  assert.equal((await st.idbGet('bookmarks', 'bm-v1')).route, '#components');
  assert.equal((await st.idbGet('notes', 'note-v1')).body, 'Kept across upgrade');
  assert.equal((await st.idbGet('progress', 'les-1')).completed, true);
  assert.equal(st.isUsingMemoryFallback(), false);
});

await test('importAllData rolls back all modified stores when QuotaExceededError occurs mid-import', async () => {
  let injectQuota = false;
  const mockIdb = createMockIndexedDB({
    initialVersion: 0,
    failPutPredicate: (storeName, rec) => {
      if (injectQuota && storeName === 'notes' && rec.id === 'n-fail') {
        const err = new Error('Quota full');
        err.name = 'QuotaExceededError';
        return err;
      }
      return null;
    }
  });
  globalThis.indexedDB = mockIdb;
  const st = await import(pathToFileURL(path.join(ROOT, 'modules/storage.js')).href + '?case=rollback');
  await st.initStorage();
  await st.idbPut('bookmarks', { id: 'bm-orig', title: 'Original', route: '#library' });
  await st.idbPut('notes', { id: 'n-orig', title: 'Original Note', body: 'Safe' });

  injectQuota = true;
  await assert.rejects(
    () => st.importAllData({
      app: 'ELECTROFIX',
      schemaVersion: 3,
      data: {
        bookmarks: [{ id: 'bm-new', title: 'Overwritten', route: '#search' }],
        notes: [
          { id: 'n-ok', title: 'Half written' },
          { id: 'n-fail', title: 'Triggers QuotaExceededError' }
        ]
      }
    }, 'replace'),
    (err) => err.name === 'QuotaExceededError'
  );
  injectQuota = false;

  const bms = await st.idbGetAll('bookmarks');
  const notes = await st.idbGetAll('notes');
  assert.deepEqual(bms.map((b) => b.id), ['bm-orig'], 'bookmarks must roll back cleanly');
  assert.deepEqual(notes.map((n) => n.id), ['n-orig'], 'notes must roll back cleanly');
});

await test('onblocked upgrade sets upgradeBlocked flag and falls back without hanging', async () => {
  globalThis.indexedDB = createMockIndexedDB({ initialVersion: 2, blockUpgrade: true });
  const st = await import(pathToFileURL(path.join(ROOT, 'modules/storage.js')).href + '?case=blocked');
  const start = Date.now();
  await st.initStorage();
  const elapsed = Date.now() - start;
  assert.ok(elapsed >= 1400 && elapsed < 3500, `Expected ~1.5s fallback, got ${elapsed}ms`);
  assert.equal(st.isDatabaseUpgradeBlocked(), true);
  assert.equal(st.isUsingMemoryFallback(), true);
  const summary = await st.getStorageSummary();
  assert.equal(summary.upgradeBlocked, true);
});

delete globalThis.indexedDB;

console.log('\n[3/6] Real Local PDF.js Multi-Page Parsing & Disposal');
await test('PDF.js engine parses a 50-page PDF, reads page 50, destroys cleanly, and vendor/pdfjs assets are complete', async () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/pdf.min.mjs')));
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/pdf.worker.min.mjs')));
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/cmaps')));
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/standard_fonts')));

  const pdfjs = await import(pathToFileURL(path.join(ROOT, 'node_modules/pdfjs-dist/legacy/build/pdf.mjs')).href);
  const bytes = createSyntheticPdfBytes(50);
  const loadingTask = pdfjs.getDocument({
    data: bytes,
    useSystemFonts: true,
    isEvalSupported: false,
    verbosity: 0
  });
  const doc = await loadingTask.promise;
  assert.equal(doc.numPages, 50);
  const page50 = await doc.getPage(50);
  const tc = await page50.getTextContent();
  const text = tc.items.map((it) => it.str).join(' ');
  assert.ok(text.includes('ELECTROFIX Test Page 50'), `Unexpected page 50 text: ${text}`);
  await doc.cleanup();
  await loadingTask.destroy();

  // Confirm app modules use PDF.js v6 loadingTask.destroy(), not nonexistent pdfDoc.destroy()
  const pvSrc = readText('modules/pdf-viewer.js');
  const dmSrc = readText('modules/document-manager.js');
  assert.ok(!pvSrc.includes('pdfDoc.destroy(') && !pvSrc.includes('loaded.destroy('), 'pdf-viewer.js must use loadingTask.destroy()');
  assert.ok(!dmSrc.includes('pdfDoc.destroy('), 'document-manager.js must use loadingTask.destroy()');
  assert.ok(pvSrc.includes('pdfLoadingTask?.destroy?.()'), 'pdf-viewer.js must destroy pdfLoadingTask');
  assert.ok(dmSrc.includes('loadingTask.destroy()'), 'document-manager.js must destroy loadingTask');
});

console.log('\n[4/6] End-to-End Security Rendering Pipeline');
await test('Malicious backup payload cannot inject unsafe links or HTML into rendered views', async () => {
  globalThis.window = { location: { hash: '#dashboard' }, setTimeout, addEventListener: () => {} };
  const makeContainer = () => ({ innerHTML: '', querySelector: () => null, querySelectorAll: () => [] });
  globalThis.document = {
    getElementById: () => null,
    querySelectorAll: () => [],
    addEventListener: () => {},
    removeEventListener: () => {},
    documentElement: { setAttribute: () => {}, getAttribute: () => null }
  };

  const st = await import(pathToFileURL(path.join(ROOT, 'modules/storage.js')).href);
  await st.initStorage();
  const payload = {
    app: 'ELECTROFIX',
    schemaVersion: 3,
    data: {
      bookmarks: [
        JSON.parse('{"id":"x-bm","type":"lesson","titleAr":"<img src=x onerror=alert(1)>","route":"javascript:alert(1)","__proto__":{"x":1}}')
      ],
      notes: [
        { id: 'x-n', title: '<script>alert(2)</script>', body: '<svg onload=alert(3)>', updatedAt: Date.now() }
      ]
    }
  };
  await st.importAllData(payload, 'replace');

  const { renderBookmarks } = await import(pathToFileURL(path.join(ROOT, 'modules/bookmarks.js')).href);
  const { renderNotes } = await import(pathToFileURL(path.join(ROOT, 'modules/notes.js')).href);

  const bmBox = makeContainer();
  await renderBookmarks(bmBox, { lang: 'ar' });
  assert.ok(!bmBox.innerHTML.includes('<img src=x'), 'Bookmarks must escape img tag');
  assert.ok(!bmBox.innerHTML.includes('href="javascript:'), 'Bookmarks must block javascript: href');
  assert.ok(bmBox.innerHTML.includes('&lt;img src=x onerror=alert(1)&gt;'));

  const noteBox = makeContainer();
  await renderNotes(noteBox, { lang: 'ar' });
  assert.ok(!noteBox.innerHTML.includes('<script>alert(2)'), 'Notes must escape script tag');
  assert.ok(!noteBox.innerHTML.includes('<svg onload=alert(3)'), 'Notes must escape svg tag');
});

console.log('\n[5/6] RTL/LTR, Accessibility & Mobile Safari CSS Contracts');
await test('index.html & style.css enforce RTL/LTR, safe-area insets, and responsive breakpoints', () => {
  const html = readText('index.html');
  const css = readText('style.css');
  assert.ok(html.includes('viewport-fit=cover'), 'Missing viewport-fit=cover for iPhone notch/home bar');
  assert.ok(html.includes('lang="ar" dir="rtl"'), 'Default Arabic RTL missing');
  assert.ok(html.includes('class="skip-link"'), 'Accessible skip-link missing');
  assert.ok(html.includes('aria-live="polite"'), 'Accessible toast aria-live missing');
  assert.ok(html.includes('apple-touch-icon'), 'iOS apple-touch-icon missing');
  assert.ok(/\[dir=['"]?(?:ltr|rtl)['"]?\]|inline-start|inline-end/.test(css), 'Missing logical/directional RTL-LTR CSS rules');
  assert.ok(/safe-area-inset/.test(css), 'Missing safe-area-inset CSS support for iPhone/iPad');
  const mediaMatches = css.match(/@media\s*\(/g) || [];
  assert.ok(mediaMatches.length >= 3, `Expected >=3 responsive @media queries, found ${mediaMatches.length}`);
});

console.log('\n[6/6] Live Local Server Verification (127.0.0.1:3000)');
await test('Running server serves SW v10 without auto-skipWaiting and valid ES module / JSON / WebP MIME types', async () => {
  const swRes = await fetch('http://127.0.0.1:3000/service-worker.js');
  assert.equal(swRes.status, 200);
  const swText = await swRes.text();
  assert.ok(swText.includes("const CORE_CACHE = 'electrofix-core-v10';"));
  const installRaw = swText.slice(swText.indexOf("addEventListener('install'"), swText.indexOf("addEventListener('activate'"));
  const installCode = installRaw.replace(/\/\/[^\n]*/g, '').replace(/\/\*[\s\S]*?\*\//g, '');
  assert.ok(!installCode.includes('self.skipWaiting()'), 'install handler must not auto-call self.skipWaiting()');

  const pdfjsRes = await fetch('http://127.0.0.1:3000/vendor/pdfjs/pdf.min.mjs');
  assert.equal(pdfjsRes.status, 200);
  assert.ok((pdfjsRes.headers.get('content-type') || '').includes('javascript'));

  const webpRes = await fetch('http://127.0.0.1:3000/assets/library/p1.webp');
  assert.equal(webpRes.status, 200);
  assert.ok((webpRes.headers.get('content-type') || '').includes('webp'));

  const jsonRes = await fetch('http://127.0.0.1:3000/data/library/electronics.json');
  assert.equal(jsonRes.status, 200);
  assert.ok((jsonRes.headers.get('content-type') || '').includes('json'));
  const rows = await jsonRes.json();
  assert.equal(rows.length, 64);
});

console.log(`\n========================================`);
console.log(`ELECTROFIX INTEGRATION SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`========================================\n`);

if (failed > 0) {
  for (const f of failures) {
    console.error(`FAILED: ${f.name}\n${f.err.stack}`);
  }
  process.exit(1);
}
