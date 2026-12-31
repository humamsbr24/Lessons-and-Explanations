/* ELECTROFIX — Comprehensive Automated Verification Suite (Node.js ESM, zero extra deps) */
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { execSync } from 'node:child_process';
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

// Stub minimal browser globals required by pure module imports
globalThis.window = globalThis.window || {
  location: { hash: '#dashboard', origin: 'http://127.0.0.1:3000', href: 'http://127.0.0.1:3000/' },
  setTimeout: globalThis.setTimeout,
  addEventListener: () => {}
};
globalThis.document = globalThis.document || {
  getElementById: () => null,
  querySelectorAll: () => [],
  addEventListener: () => {},
  removeEventListener: () => {},
  documentElement: { setAttribute: () => {}, getAttribute: () => null }
};

function readText(rel) {
  return fs.readFileSync(path.join(ROOT, rel), 'utf8');
}

function collectJsFiles(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (entry.name === 'node_modules' || entry.name === 'vendor' || entry.name === '.git' || entry.name === 'tests') continue;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) collectJsFiles(full, out);
    else if (entry.name.endsWith('.js')) out.push(full);
  }
  return out;
}

function extractExports(source) {
  const names = new Set();
  for (const m of source.matchAll(/export\s+(?:async\s+)?(?:function|const|let|var|class)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(m[1]);
  }
  for (const m of source.matchAll(/export\s*\{([^}]+)\}/g)) {
    for (const part of m[1].split(',')) {
      const cleaned = part.trim();
      if (!cleaned) continue;
      const pieces = cleaned.split(/\s+as\s+/i);
      names.add((pieces[1] || pieces[0]).trim());
    }
  }
  if (/export\s+default\b/.test(source)) names.add('default');
  return names;
}

console.log('\n[1/7] Syntax & Static Module Checks');
await test('All project JS files pass node --check', () => {
  const files = collectJsFiles(ROOT);
  assert.ok(files.length >= 25, `Expected >=25 JS files, found ${files.length}`);
  for (const file of files) {
    execSync(`node --check "${file}"`, { stdio: 'pipe' });
  }
});

await test('All relative ESM imports and named exports resolve cleanly', () => {
  const files = collectJsFiles(ROOT);
  const exportMap = new Map();
  for (const file of files) {
    exportMap.set(file, extractExports(fs.readFileSync(file, 'utf8')));
  }
  let importCount = 0;
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const dir = path.dirname(file);
    for (const m of src.matchAll(/import\s+([\s\S]*?)\s+from\s+['"](\.[^'"]+)['"]/g)) {
      importCount++;
      const spec = m[1].trim();
      const target = path.resolve(dir, m[2]);
      assert.ok(fs.existsSync(target), `Missing import target ${m[2]} in ${path.relative(ROOT, file)}`);
      if (target.endsWith('.js')) {
        const exports = exportMap.get(target);
        const namedMatch = spec.match(/\{([\s\S]*?)\}/);
        if (namedMatch) {
          for (const item of namedMatch[1].split(',')) {
            const clean = item.trim();
            if (!clean) continue;
            const orig = clean.split(/\s+as\s+/i)[0].trim();
            assert.ok(exports.has(orig), `Missing export "${orig}" from ${path.relative(ROOT, target)} imported by ${path.relative(ROOT, file)}`);
          }
        }
      }
    }
  }
  assert.ok(importCount > 100, `Expected >100 ESM imports, checked ${importCount}`);
});

await test('No dangerous dynamic HTML/eval sinks or hardcoded secrets in app code', () => {
  const files = collectJsFiles(ROOT).filter((f) => path.basename(f) !== 'server.js');
  const forbidden = [
    /\beval\s*\(/,
    /\bnew\s+Function\s*\(/,
    /\bdocument\.write\s*\(/,
    /\.outerHTML\s*=/,
    /\.insertAdjacentHTML\s*\(/,
    /\bwindow\.open\s*\(/,
    /AIza[0-9A-Za-z_-]{35}/,
    /sk-[A-Za-z0-9]{20,}/
  ];
  for (const file of files) {
    const src = fs.readFileSync(file, 'utf8');
    const rel = path.relative(ROOT, file);
    for (const re of forbidden) {
      assert.ok(!re.test(src), `Forbidden pattern ${re} found in ${rel}`);
    }
  }
});

console.log('\n[2/7] PWA Manifest, Service Worker & Vendor Assets');
await test('manifest.json is valid and theme-color matches index.html (#090F17)', () => {
  const manifest = JSON.parse(readText('manifest.json'));
  const html = readText('index.html');
  assert.equal(manifest.start_url, './index.html');
  assert.equal(manifest.scope, './');
  assert.equal(manifest.display, 'standalone');
  assert.equal(manifest.theme_color, '#090F17');
  assert.equal(manifest.background_color, '#090F17');
  assert.ok(html.includes('content="#090F17"'), 'index.html missing matching theme-color #090F17');
  assert.ok(Array.isArray(manifest.icons) && manifest.icons.length >= 3);
  for (const ic of manifest.icons) {
    assert.ok(fs.existsSync(path.join(ROOT, ic.src.replace(/^\.\//, ''))), `Missing icon ${ic.src}`);
  }
});

await test('service-worker.js cache bumped to v10 and all listed assets exist on disk', () => {
  const sw = readText('service-worker.js');
  assert.ok(sw.includes("const CORE_CACHE = 'electrofix-core-v10';"), 'CORE_CACHE must be electrofix-core-v10');
  const arrays = [...sw.matchAll(/const (?:CORE_ASSETS|VENDOR_ASSETS|MEDIA_PACK_ASSETS) = \[([\s\S]*?)\];/g)];
  assert.equal(arrays.length, 3, 'Expected 3 SW asset arrays');
  let count = 0;
  for (const m of arrays) {
    for (const item of m[1].matchAll(/'(\.\/[^']*)'/g)) {
      count++;
      const rel = item[1].replace(/^\.\//, '');
      const full = path.join(ROOT, rel || 'index.html');
      assert.ok(fs.existsSync(full), `Missing SW asset: ${item[1]}`);
    }
  }
  assert.ok(count >= 75, `Expected >=75 SW assets, verified ${count}`);
});

await test('Self-hosted PDF.js files exist in /vendor/pdfjs/', () => {
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/pdf.min.mjs')));
  assert.ok(fs.existsSync(path.join(ROOT, 'vendor/pdfjs/pdf.worker.min.mjs')));
});

console.log('\n[3/7] Original Library Pages (347 WebP) & Datasets');
await test('All 6 JSON indexes exist and map cleanly to all 347 WebP pages', async () => {
  const { SECTIONS } = await import(pathToFileURL(path.join(ROOT, 'data/library-sections.js')).href);
  assert.equal(SECTIONS.length, 6, 'Must preserve exactly 6 original sections');
  let totalPages = 0;
  const seenPages = new Set();
  for (const sec of SECTIONS) {
    const jsonPath = path.join(ROOT, `data/library/${sec.id}.json`);
    assert.ok(fs.existsSync(jsonPath), `Missing JSON index data/library/${sec.id}.json`);
    const rows = JSON.parse(fs.readFileSync(jsonPath, 'utf8'));
    assert.ok(Array.isArray(rows) && rows.length === sec.pages.length, `Index count mismatch for ${sec.id}`);
    totalPages += rows.length;
    for (const p of sec.pages) {
      seenPages.add(p);
      assert.ok(fs.existsSync(path.join(ROOT, `assets/library/p${p}.webp`)), `Missing page p${p}.webp`);
    }
  }
  assert.equal(totalPages, 347, `Expected 347 total indexed pages, got ${totalPages}`);
  assert.equal(seenPages.size, 347, `Expected 347 unique WebP pages, got ${seenPages.size}`);
});

await test('Encyclopedia datasets pass validateDatasets() with zero issues', async () => {
  const { validateDatasets } = await import(pathToFileURL(path.join(ROOT, 'modules/utils.js')).href);
  const { COMPONENTS } = await import(pathToFileURL(path.join(ROOT, 'data/components.js')).href);
  const { DEVICES } = await import(pathToFileURL(path.join(ROOT, 'data/devices.js')).href);
  const { LESSONS } = await import(pathToFileURL(path.join(ROOT, 'data/lessons.js')).href);
  const { FAULTS } = await import(pathToFileURL(path.join(ROOT, 'data/faults.js')).href);
  const { TOOLS } = await import(pathToFileURL(path.join(ROOT, 'data/tools.js')).href);
  const { GLOSSARY } = await import(pathToFileURL(path.join(ROOT, 'data/glossary.js')).href);
  const { SCHEMATICS_CATALOG } = await import(pathToFileURL(path.join(ROOT, 'data/references.js')).href);
  const res = validateDatasets({ components: COMPONENTS, devices: DEVICES, lessons: LESSONS, faults: FAULTS, tools: TOOLS, glossary: GLOSSARY, schematics: SCHEMATICS_CATALOG });
  assert.equal(res.ok, true, `Dataset issues: ${res.issues.join('; ')}`);
});

console.log('\n[4/7] Security Helpers & Safe URL/Route/Key Sanitization');
const utils = await import(pathToFileURL(path.join(ROOT, 'modules/utils.js')).href);
const nav = await import(pathToFileURL(path.join(ROOT, 'modules/navigation.js')).href);

await test('escapeHtml escapes HTML special characters', () => {
  assert.equal(utils.escapeHtml(`<script>"x'&</script>`), '&lt;script&gt;&quot;x&#39;&amp;&lt;/script&gt;');
});

await test('sanitizeUrl blocks javascript:, vbscript:, data:text/html and permits safe URLs', () => {
  assert.equal(utils.sanitizeUrl('javascript:alert(1)', 'FALLBACK'), 'FALLBACK');
  assert.equal(utils.sanitizeUrl('vbscript:msgbox(1)', 'FALLBACK'), 'FALLBACK');
  assert.equal(utils.sanitizeUrl('data:text/html,<script>alert(1)</script>', 'FALLBACK'), 'FALLBACK');
  assert.equal(utils.sanitizeUrl('./assets/images/smps-board.jpg', 'FALLBACK'), './assets/images/smps-board.jpg');
  assert.equal(utils.sanitizeUrl('https://example.com/a.png', 'FALLBACK'), 'https://example.com/a.png');
  assert.equal(utils.sanitizeUrl('data:image/jpeg;base64,/9j/4AAQ', 'FALLBACK'), 'data:image/jpeg;base64,/9j/4AAQ');
});

await test('sanitizeRoute permits only hash routes and safe relative paths', () => {
  assert.equal(utils.sanitizeRoute('javascript:alert(1)', '#dashboard'), '#dashboard');
  assert.equal(utils.sanitizeRoute('https://evil.example/x', '#dashboard'), '#dashboard');
  assert.equal(utils.sanitizeRoute('#library/doc/builtin-electronics', '#dashboard'), '#library/doc/builtin-electronics');
  assert.equal(utils.sanitizeRoute('./index.html', '#dashboard'), './index.html');
  assert.equal(utils.sanitizeRoute('#ok\njavascript:x', '#dashboard'), '#dashboard');
});

await test('stripDangerousKeys removes __proto__, constructor, prototype deeply', () => {
  const malicious = JSON.parse('{"id":"x","__proto__":{"polluted":true},"nested":{"constructor":{"bad":1},"prototype":{"bad":2},"ok":42}}');
  const clean = utils.stripDangerousKeys(malicious);
  assert.equal(Object.prototype.hasOwnProperty.call(clean, '__proto__'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.nested, 'constructor'), false);
  assert.equal(Object.prototype.hasOwnProperty.call(clean.nested, 'prototype'), false);
  assert.equal(clean.nested.ok, 42);
  assert.equal(({}).polluted, undefined);
});

await test('safeDecodeURIComponent & parseHash survive malformed percent sequences', () => {
  assert.equal(utils.safeDecodeURIComponent('100%'), '100%');
  globalThis.window.location.hash = '#library/doc/bad%E0%A4%Apath?q=test';
  const parsed = nav.parseHash();
  assert.equal(parsed.route, 'library');
  assert.equal(parsed.param, 'doc/bad%E0%A4%Apath');
  assert.equal(parsed.query, 'test');
  globalThis.window.location.hash = '#dashboard';
});

console.log('\n[5/7] IndexedDB v3 Engine, Backup Validation & Import Hardening');
const storage = await import(pathToFileURL(path.join(ROOT, 'modules/storage.js')).href);
await storage.initStorage();

await test('All 19 IndexedDB v3 stores are declared and accessible in fallback', async () => {
  assert.equal(storage.STORES.length, 19);
  const summary = await storage.getStorageSummary();
  assert.equal(Object.keys(summary.counts).length, 19);
  assert.equal(summary.schemaVersion, 3);
  assert.equal(typeof summary.upgradeBlocked, 'boolean');
  assert.equal(summary.memoryFallback, true);
});

await test('validateBackupPayload rejects wrong app signature and invalid records', () => {
  assert.equal(storage.validateBackupPayload(null).valid, false);
  assert.equal(storage.validateBackupPayload({ app: 'OTHER', data: {} }).valid, false);
  assert.equal(storage.validateBackupPayload({ app: 'ELECTROFIX', data: { notes: [{ text: 'no-id' }] } }).valid, false);
});

await test('validateBackupPayload detects duplicates and counts valid records', () => {
  const res = storage.validateBackupPayload({
    app: 'ELECTROFIX',
    schemaVersion: 3,
    data: {
      notes: [
        { id: 'n1', title: 'A' },
        { id: 'n1', title: 'Dup' },
        { id: 'n2', title: 'B' }
      ]
    }
  });
  assert.equal(res.valid, true);
  assert.equal(res.summary.notes, 2);
  assert.equal(res.duplicates.notes, 1);
});

await test('importAllData strips prototype pollution, sanitizes URLs/routes/colors, and supports merge/replace', async () => {
  const payload = JSON.parse(JSON.stringify({
    app: 'ELECTROFIX',
    schemaVersion: 3,
    data: {
      bookmarks: [
        { id: 'bm-1', title: 'Test', route: 'javascript:alert(1)' }
      ],
      highlights: [
        { id: 'hl-1', docId: 'd1', page: 2, text: 'Note', color: 'neon-evil' }
      ],
      documents: [
        { id: 'local-1', title: { ar: 'Doc' }, cover: 'javascript:alert(2)', isBuiltIn: false }
      ]
    }
  }));
  payload.data.bookmarks[0] = JSON.parse('{"id":"bm-1","title":"Test","route":"javascript:alert(1)","__proto__":{"pwned":1}}');

  const rep = await storage.importAllData(payload, 'replace');
  assert.equal(rep.mode, 'replace');
  assert.equal(rep.imported.bookmarks, 1);
  const bm = await storage.idbGet('bookmarks', 'bm-1');
  assert.equal(bm.route, '#dashboard');
  assert.equal(({}).pwned, undefined);

  const hl = await storage.idbGet('highlights', 'hl-1');
  assert.equal(hl.color, 'amber');

  const doc = await storage.idbGet('documents', 'local-1');
  assert.equal(doc.cover, '');

  // Merge keeps existing and adds new
  await storage.importAllData({
    app: 'ELECTROFIX',
    schemaVersion: 3,
    data: { bookmarks: [{ id: 'bm-2', title: 'Second', route: '#library' }] }
  }, 'merge');
  assert.equal((await storage.idbGetAll('bookmarks')).length, 2);
});

console.log('\n[6/7] Document Manager & Library Manager Integrity');
const docMgr = await import(pathToFileURL(path.join(ROOT, 'modules/document-manager.js')).href);
const libMgr = await import(pathToFileURL(path.join(ROOT, 'modules/library-manager.js')).href);

await test('buildBuiltInDocuments produces 6 built-in books summing to 347 pages', () => {
  const docs = docMgr.buildBuiltInDocuments();
  assert.equal(docs.length, 6);
  const sum = docs.reduce((s, d) => s + d.pageCount, 0);
  assert.equal(sum, 347);
});

await test('getAllDocuments normalizes corrupt records without crashing', async () => {
  await storage.idbPut('documents', {
    id: 'corrupt-1',
    isBuiltIn: false,
    tags: 'not-an-array',
    keywords: 123,
    collectionIds: null,
    pageCount: -5,
    cover: 'javascript:evil()'
  });
  const docs = await docMgr.getAllDocuments();
  const c = docs.find((d) => d.id === 'corrupt-1');
  assert.ok(c);
  assert.ok(Array.isArray(c.tags));
  assert.ok(Array.isArray(c.keywords));
  assert.ok(Array.isArray(c.collectionIds));
  assert.equal(c.pageCount, 1); // clamped to safe minimum 1
  assert.equal(c.cover, '');
  await storage.idbDelete('documents', 'corrupt-1');
});

await test('deleteLocalDocument cascades cleanup across 5 dependent stores', async () => {
  const docId = 'local-cascade-test';
  await storage.idbPut('documents', { id: docId, isBuiltIn: false, sectionId: 'electronics', title: { ar: 'T' }, pageCount: 3 });
  await storage.idbPut('pdfFiles', { id: docId, data: new Uint8Array([1, 2, 3]) });
  await storage.idbPut('readingProgress', { id: docId, currentPage: 2 });
  await storage.idbPut('pageBookmarks', { id: 'pb-c1', docId, page: 1 });
  await storage.idbPut('pageNotes', { id: 'pn-c1', docId, page: 1, text: 'hi' });
  await storage.idbPut('highlights', { id: 'hl-c1', docId, page: 1, text: 'mark' });
  await storage.idbPut('activityLog', { id: 'act-c1', targetId: docId, type: 'open' });
  // Unrelated record must remain intact
  await storage.idbPut('pageNotes', { id: 'pn-keep', docId: 'other-doc', page: 1, text: 'keep' });

  await docMgr.deleteLocalDocument(docId);

  assert.equal(await storage.idbGet('documents', docId), null);
  assert.equal(await storage.idbGet('pdfFiles', docId), null);
  assert.equal(await storage.idbGet('readingProgress', docId), null);
  assert.equal(await storage.idbGet('pageBookmarks', 'pb-c1'), null);
  assert.equal(await storage.idbGet('pageNotes', 'pn-c1'), null);
  assert.equal(await storage.idbGet('highlights', 'hl-c1'), null);
  assert.equal(await storage.idbGet('activityLog', 'act-c1'), null);
  assert.ok(await storage.idbGet('pageNotes', 'pn-keep'));
  await storage.idbDelete('pageNotes', 'pn-keep');
});

await test('saveSection breaks self-parenting and A -> B -> A parentId cycles', async () => {
  const a = await libMgr.saveSection({ id: 'sec-a', title: { ar: 'A', en: 'A' }, parentId: null });
  const b = await libMgr.saveSection({ id: 'sec-b', title: { ar: 'B', en: 'B' }, parentId: a.id });
  const selfRef = await libMgr.saveSection({ id: 'sec-a', title: { ar: 'A' }, parentId: 'sec-a' });
  assert.equal(selfRef.parentId, null);
  const cyc = await libMgr.saveSection({ id: 'sec-a', title: { ar: 'A' }, parentId: b.id });
  assert.equal(cyc.parentId, null);
});

await test('importSectionsJson sanitizes cover URLs and strips dangerous keys', async () => {
  const bad = JSON.parse('{"sections":[{"id":"sec-imp","title":{"ar":"Imp"},"cover":"javascript:alert(1)","__proto__":{"evil":true}}]}');
  const count = await libMgr.importSectionsJson(bad, 'merge');
  assert.equal(count, 1);
  const sec = await libMgr.getSectionById('sec-imp');
  assert.equal(sec.cover, '');
  assert.equal(({}).evil, undefined);
});

console.log('\n[7/7] Search Normalization, QR Generator & Schema Consistency');
const libSearch = await import(pathToFileURL(path.join(ROOT, 'modules/library-search.js')).href);
const toolsCenter = await import(pathToFileURL(path.join(ROOT, 'modules/tools-center.js')).href);

await test('normalizeText handles Arabic diacritics, tatweel, hamzas, alef maqsura, taa marbuta', () => {
  assert.equal(libSearch.normalizeText('إِلِكْـتُرُونِيَّة'), 'الكترونيه');
  assert.equal(libSearch.normalizeText('مُقاومة ومُسْتَوى'), libSearch.normalizeText('مقاومه ومستوي'));
  assert.equal(libSearch.normalizeText('  MOSFET\u202A Driver '), 'mosfet driver');
});

await test('generateQrMatrix produces valid QR matrix dimensions for V1, V4, V6', () => {
  const m1 = toolsCenter.generateQrMatrix('Hi');
  assert.equal(m1.size, 21); // V1
  assert.equal(m1.grid.length, 21);
  const m4 = toolsCenter.generateQrMatrix('https://electrofix.local/electronics/mosfet-diagnostic-guide-0123456789');
  assert.ok(m4.size >= 29, `Expected >=29 for long text, got ${m4.size}`);
  const m6 = toolsCenter.generateQrMatrix('A'.repeat(115));
  assert.equal(m6.size, 41); // V6
});

await test('search.js uses matching schema fields (col.name, hl.text) and sanitizeRoute', () => {
  const searchSrc = readText('modules/search.js');
  assert.ok(searchSrc.includes('col.name?.ar'), 'search.js must read col.name?.ar');
  assert.ok(searchSrc.includes('hl.text'), 'search.js must read hl.text');
  assert.ok(searchSrc.includes('sanitizeRoute('), 'search.js must sanitize href routes');
});

await test('learning-center.js and progress.js use aligned quizResults payload fields', () => {
  const lcSrc = readText('modules/learning-center.js');
  const prSrc = readText('modules/progress.js');
  assert.ok(lcSrc.includes('isCustom: true'), 'learning-center.js should tag custom quiz results');
  assert.ok(lcSrc.includes('createdAt:'), 'learning-center.js must include createdAt');
  assert.ok(lcSrc.includes('titleAr:'), 'learning-center.js must include titleAr');
  assert.ok(prSrc.includes('q.score'), 'progress.js must read q.score');
});

await test('script.js escapes route errors and localizes update banner', () => {
  const src = readText('script.js');
  assert.ok(src.includes('escapeHtml(String(err?.message || err))'), 'route error boundary must escape err.message');
  assert.ok(src.includes('update-banner-text'), 'update banner text must be localized');
});

await test('pdf-viewer.js cleans scrollSaveTimer, guards disposed loads, and syncs totalPages', () => {
  const src = readText('modules/pdf-viewer.js');
  assert.ok(src.includes('let scrollSaveTimer = null;'), 'scrollSaveTimer must be hoisted to reader scope');
  assert.ok(src.includes('clearTimeout(scrollSaveTimer);'), 'scrollSaveTimer must be cleared on mode switch/destroy');
  assert.ok(src.includes('pdfLoadingTask?.destroy?.()'), 'disposed PDF load must destroy pdfLoadingTask');
  assert.ok(src.includes("if (totalEl) totalEl.textContent = String(totalPages);"), 'totalPages UI must sync after PDF loads');
  assert.ok(src.includes('document.body.appendChild(a);'), 'WebP download anchor should attach to body for Safari');
});

await test('ai-center.js caps history and settings.js preserves import report across re-render', () => {
  const aiSrc = readText('modules/ai-center.js');
  const stSrc = readText('modules/settings.js');
  assert.ok(aiSrc.includes('allHist.slice(30)'), 'aiHistory must be pruned to latest 30 entries');
  assert.ok(stSrc.includes('lastImportReport = report;'), 'settings.js must preserve import report across re-render');
});

console.log(`\n========================================`);
console.log(`ELECTROFIX TEST SUMMARY: ${passed} passed, ${failed} failed`);
console.log(`========================================\n`);

if (failed > 0) {
  for (const f of failures) {
    console.error(`FAILED: ${f.name}\n${f.err.stack}`);
  }
  process.exit(1);
}
