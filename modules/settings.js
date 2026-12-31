/* ELECTROFIX — Settings, Preferences, PWA Install, Offline Packs, Validated Backup & GitHub Pages Guide */
import { escapeHtml, showToast, downloadJson, readJsonFile, openModal } from './utils.js';
import {
  getSettings,
  saveSettings,
  exportAllData,
  validateBackupPayload,
  importAllData,
  getStorageSummary,
  idbPut,
  idbGet
} from './storage.js';

let deferredInstallPrompt = null;
let lastImportReport = null;

export function captureInstallPrompt() {
  const installBtn = document.getElementById('pwa-install-btn');
  const isStandalone = window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true;

  window.addEventListener('beforeinstallprompt', (e) => {
    e.preventDefault();
    deferredInstallPrompt = e;
    if (installBtn && !isStandalone) installBtn.hidden = false;
  });

  window.addEventListener('appinstalled', () => {
    deferredInstallPrompt = null;
    if (installBtn) installBtn.hidden = true;
    showToast(document.documentElement.lang === 'ar' ? 'تم تثبيت ELECTROFIX على جهازك بنجاح.' : 'ELECTROFIX installed successfully.', 'ok');
  });

  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (installBtn && isIOS && !isStandalone) {
    installBtn.hidden = false;
  }

  installBtn?.addEventListener('click', () => triggerInstall(document.documentElement.lang || 'ar'));
}

export async function triggerInstall(lang = 'ar') {
  if (deferredInstallPrompt) {
    deferredInstallPrompt.prompt();
    await deferredInstallPrompt.userChoice;
    deferredInstallPrompt = null;
    const btn = document.getElementById('pwa-install-btn');
    if (btn) btn.hidden = true;
    return;
  }
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent);
  if (isIOS) {
    openModal(
      lang === 'ar' ? 'تثبيت ELECTROFIX على iPhone / iPad' : 'Install on iPhone / iPad',
      `<ol class="prose-list">
        <li>${lang === 'ar' ? 'افتح المنصة في متصفح Safari.' : 'Open ELECTROFIX in Safari.'}</li>
        <li>${lang === 'ar' ? 'اضغط زر المشاركة (Share) في شريط المتصفح.' : 'Tap the Share icon in Safari toolbar.'}</li>
        <li>${lang === 'ar' ? 'اختر "إضافة إلى الشاشة الرئيسية" (Add to Home Screen).' : 'Choose "Add to Home Screen".'}</li>
        <li>${lang === 'ar' ? 'اضغط "إضافة" لتعمل المنصة كتطبيق مستقل دون اتصال.' : 'Tap Add to run standalone offline.'}</li>
      </ol>`
    );
  } else {
    openModal(
      lang === 'ar' ? 'تثبيت التطبيق على Windows / سطح المكتب' : 'Install on Windows / Desktop',
      `<ol class="prose-list">
        <li>${lang === 'ar' ? 'في Chrome أو Edge، انقر أيقونة التثبيت في شريط العنوان أو القائمة ⋮ ← تثبيت التطبيق.' : 'In Chrome or Edge, click the Install icon in the address bar or Menu → Install App.'}</li>
        <li>${lang === 'ar' ? 'بعد التثبيت يعمل التطبيق في نافذة مستقلة مع تخزين محلي كامل.' : 'Once installed, it launches standalone with full offline caching.'}</li>
      </ol>`
    );
  }
}

export function applyPreferences(prefs) {
  const html = document.documentElement;
  const lang = prefs.lang === 'en' ? 'en' : 'ar';
  html.lang = lang;
  html.dir = lang === 'ar' ? 'rtl' : 'ltr';
  html.setAttribute('data-theme', prefs.theme === 'light' ? 'light' : 'dark');
  html.style.setProperty('--base-scale', String(prefs.fontScale || 1));

  const shell = document.getElementById('app-shell');
  if (shell) shell.classList.toggle('is-sidebar-collapsed', !!prefs.sidebarCollapsed);

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', prefs.theme === 'light' ? '#F4F6F9' : '#090F17');

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) langBtn.textContent = lang === 'ar' ? 'EN' : 'عربي';

  const themeLabel = document.getElementById('theme-toggle-label');
  if (themeLabel) {
    themeLabel.textContent = prefs.theme === 'light'
      ? (lang === 'ar' ? 'داكن' : 'Dark')
      : (lang === 'ar' ? 'فاتح' : 'Light');
  }

  const labels = {
    'nav.library': { ar: 'المكتبة', en: 'Library' },
    'nav.academy': { ar: 'الأكاديمية', en: 'Academy' },
    'nav.components': { ar: 'المكونات', en: 'Components' },
    'nav.lab': { ar: 'المختبر', en: 'Lab' },
    'nav.calculators': { ar: 'الحاسبات', en: 'Calculators' },
    'nav.diagnostics': { ar: 'التشخيص', en: 'Diagnostics' },
    'nav.searchAction': { ar: 'بحث موحّد', en: 'Search' },
    'action.install': { ar: 'تثبيت', en: 'Install' },
    'footer.copy': {
      ar: 'أكاديمية صيانة وهندسة الإلكترونيات والمكتبة الرقمية — تعمل محلياً بالكامل دون اتصال',
      en: 'Electronics Repair Academy & Digital Library — Local Offline-First'
    },
    'footer.docs': { ar: 'التثبيت والنسخ الاحتياطي', en: 'Install & Backup' }
  };
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (labels[key]) el.textContent = labels[key][lang];
  });

  const conn = document.getElementById('connection-label');
  if (conn) {
    conn.textContent = navigator.onLine
      ? (lang === 'ar' ? 'متصل — التخزين المحلي جاهز' : 'Online — Local storage ready')
      : (lang === 'ar' ? 'دون اتصال — الذاكرة المحلية' : 'Offline — Local cache');
    conn.classList.toggle('is-offline', !navigator.onLine);
  }
}

function sendSwMessage(message) {
  return new Promise((resolve) => {
    if (!navigator.serviceWorker || !navigator.serviceWorker.controller) {
      resolve(null);
      return;
    }
    const ch = new MessageChannel();
    ch.port1.onmessage = (e) => resolve(e.data);
    navigator.serviceWorker.controller.postMessage(message, [ch.port2]);
    setTimeout(() => resolve(null), 4000);
  });
}

export async function renderSettings(container, ctx) {
  const { lang, prefs, onPrefsChange, validation } = ctx;
  const ar = lang === 'ar';
  const summary = await getStorageSummary();
  const packRecord = await idbGet('offlinePacks', 'media-hd');
  const cacheStats = await sendSwMessage({ type: 'GET_CACHE_STATS' });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'الإعدادات والتخزين والنسخ الاحتياطي' : 'Settings, Storage & Backups'}</h1>
        <p class="page-subtitle">${ar ? 'تحكم في اللغة والمظهر، إدارة ذاكرة IndexedDB المحلية، النسخ الاحتياطي الآمن، حزم العمل دون اتصال، والنشر على GitHub Pages.' : 'Manage display preferences, local IndexedDB storage, validated backups, offline caching, and GitHub Pages deployment.'}</p>
      </div>
    </div>

    <div class="stack">
      <div class="grid-2">
        <section class="panel stack-sm">
          <h2 class="section-title">${ar ? 'التفضيلات العامة' : 'Display Preferences'}</h2>
          <div class="field">
            <label class="field-label" for="pref-lang">${ar ? 'اللغة والاتجاه' : 'Language & Direction'}</label>
            <select id="pref-lang" class="select">
              <option value="ar" ${prefs.lang === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
              <option value="en" ${prefs.lang === 'en' ? 'selected' : ''}>English (LTR)</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="pref-theme">${ar ? 'المظهر' : 'Theme'}</label>
            <select id="pref-theme" class="select">
              <option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>${ar ? 'داكن (هندسي)' : 'Dark (Engineering)'}</option>
              <option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>${ar ? 'فاتح (مخبري)' : 'Light (Lab)'}</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="pref-scale">
              <span>${ar ? 'حجم الخط' : 'Font Scale'}</span>
              <span class="mono">${Math.round((prefs.fontScale || 1) * 100)}%</span>
            </label>
            <input type="range" id="pref-scale" min="0.9" max="1.2" step="0.05" value="${prefs.fontScale || 1}" />
          </div>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${ar ? 'التثبيت وحزم العمل دون اتصال' : 'PWA Install & Offline Packs'}</h2>
          <p class="card-desc">${ar
            ? 'جميع بياناتك وملفات PDF المستوردة محفوظة محلياً في IndexedDB، بينما تُحفظ ملفات المنصة وصور المختبر في Cache Storage عبر Service Worker.'
            : 'All user data and imported PDFs live locally in IndexedDB, while platform code and photos are cached in Cache Storage via Service Worker.'}</p>
          <div class="meta-line">
            <span>${ar ? 'الملفات الأساسية:' : 'Core files:'} <bdi class="mono">${cacheStats ? cacheStats.coreCount : '—'}</bdi></span>
            <span class="sep">·</span>
            <span>${ar ? 'صور المختبر:' : 'Media pack:'} <bdi class="mono">${cacheStats ? cacheStats.mediaCount : (packRecord ? packRecord.count : 0)}</bdi>/24</span>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary" id="btn-install-guide">${ar ? 'تثبيت التطبيق' : 'Install App'}</button>
            <button type="button" class="btn btn-secondary" id="btn-cache-pack">${ar ? 'تنزيل حزمة الصور' : 'Cache Media Pack'}</button>
            <button type="button" class="btn btn-danger" id="btn-clear-cache">${ar ? 'تحديث الذاكرة المؤقتة' : 'Reset Cache'}</button>
          </div>
        </section>
      </div>

      <section class="panel stack-sm">
        <h2 class="section-title">${ar ? 'النسخ الاحتياطي والاستعادة (مع التحقق المسبق)' : 'Backup & Restore (Validated)'}</h2>
        <div class="result-grid">
          <div class="result-box"><span class="result-label">${ar ? 'الأقسام / المجموعات' : 'Sections / Collections'}</span><span class="result-value">${(summary.counts.librarySections || 0) + (summary.counts.collections || 0)}</span></div>
          <div class="result-box"><span class="result-label">${ar ? 'الوثائق / PDF' : 'Docs / PDFs'}</span><span class="result-value">${summary.counts.documents || 0} / ${summary.counts.pdfFiles || 0}</span></div>
          <div class="result-box"><span class="result-label">${ar ? 'الإشارات والتظليل' : 'Marks & Quotes'}</span><span class="result-value">${(summary.counts.bookmarks || 0) + (summary.counts.pageBookmarks || 0) + (summary.counts.highlights || 0)}</span></div>
          <div class="result-box"><span class="result-label">${ar ? 'الملاحظات' : 'Notes'}</span><span class="result-value">${(summary.counts.notes || 0) + (summary.counts.pageNotes || 0)}</span></div>
          <div class="result-box"><span class="result-label">${ar ? 'سجل القراءة' : 'Reading Progress'}</span><span class="result-value">${summary.counts.readingProgress || 0}</span></div>
          <div class="result-box"><span class="result-label">${ar ? 'البطاقات والدروس' : 'Cards & Lessons'}</span><span class="result-value">${(summary.counts.flashcards || 0) + (summary.counts.customLessons || 0)}</span></div>
        </div>
        ${summary.quota ? `<p class="meta-line">${ar ? 'الاستخدام المحلي التقديري:' : 'Estimated local usage:'} <bdi class="mono">${summary.quota.usageMB} MB / ${summary.quota.quotaMB} MB</bdi> · IndexedDB v${summary.schemaVersion || 3}</p>` : ''}
        ${summary.upgradeBlocked ? `<div class="notice notice-warn"><span>${ar ? 'يوجد تبويب آخر مفتوح يستخدم إصداراً أقدم من قاعدة البيانات — أغلق التبويبات الأخرى وأعد تحميل الصفحة.' : 'Another open tab is holding an older database version — close other tabs and reload.'}</span></div>` : ''}
        <p class="card-desc">${ar
          ? 'ملاحظة مهمة: تصدير JSON يشمل بيانات الأقسام، المجموعات، المفضلة، الملاحظات، التظليلات، البطاقات، الدروس المخصصة، وفهارس القراءة. ملفات PDF الثنائية الكبيرة تبقى داخل IndexedDB على هذا الجهاز ويمكن تحميل كل ملف منها بشكل مستقل من المكتبة.'
          : 'Note: JSON backups include sections, collections, metadata, bookmarks, notes, highlights, flashcards, custom lessons, and reading logs. Binary PDF files remain in local IndexedDB and can be downloaded individually.'}</p>
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" data-export-scope="all">${ar ? 'تصدير نسخة كاملة' : 'Export Full Backup'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-export-scope="library">${ar ? 'تصدير بيانات المكتبة' : 'Export Library'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-export-scope="sections">${ar ? 'تصدير الأقسام' : 'Export Sections'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-export-scope="bookmarks">${ar ? 'تصدير المفضلة' : 'Export Bookmarks'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-export-scope="reading">${ar ? 'تصدير سجل القراءة' : 'Export Reading Log'}</button>
          <button type="button" class="btn btn-secondary btn-sm" data-export-scope="learning">${ar ? 'تصدير التعلّم' : 'Export Learning'}</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            <span>${ar ? 'استيراد نسخة JSON' : 'Import JSON Backup'}</span>
            <input type="file" id="input-import-backup" accept="application/json" hidden />
          </label>
        </div>
        <div id="backup-report" class="notice notice-ok" ${lastImportReport ? '' : 'hidden'}>
          ${lastImportReport ? `<span class="notice-title">${ar ? 'تقرير نتيجة الاستيراد' : 'Import Report'} (${escapeHtml(lastImportReport.mode)})</span><span>${escapeHtml(Object.entries(lastImportReport.imported || {}).map(([k, v]) => `${k}: ${v}`).join(' · '))}</span>` : ''}
        </div>
      </section>

      <section class="panel stack-sm">
        <h2 class="section-title">${ar ? 'دليل النشر على GitHub Pages وحول التخزين المحلي' : 'GitHub Pages Deployment & Local Privacy'}</h2>
        <ol class="prose-list">
          <li>${ar ? 'ارفع محتويات المشروع (بما فيها index.html وstyle.css وscript.js وmanifest.json وservice-worker.js والمجلدات assets وdata وicons وmodules وvendor) إلى مستودع GitHub.' : 'Upload the project files (index.html, style.css, script.js, manifest.json, service-worker.js, and assets, data, icons, modules, vendor folders) to GitHub.'}</li>
          <li>${ar ? 'من إعدادات المستودع ← Pages ← اختر الفرع main والمجلد الجذر / (root) ثم Save.' : 'In Repository Settings → Pages → set Branch to main and Folder to / (root), then click Save.'}</li>
          <li>${ar ? 'تستخدم جميع الوحدات وPDF.js مسارات نسبية (./) لذا تعمل المنصة مباشرة دون خادم خلفي أو npm أو مفاتيح API.' : 'All modules and self-hosted PDF.js use relative paths (./), working natively without any backend, npm runtime, or API keys.'}</li>
        </ol>
      </section>

      <section class="notice ${validation?.ok ? 'notice-ok' : 'notice-warn'}">
        <span class="notice-title">${validation?.ok
          ? (ar ? 'فحص سلامة البيانات والروابط الداخلية: سليم' : 'Internal Data & Cross-Link Integrity Check: Passed')
          : (ar ? 'ملاحظات سلامة البيانات' : 'Data Integrity Notices')}</span>
        <span>${validation?.ok
          ? (ar ? 'جميع المعرّفات فريدة، وجميع الروابط المتقاطعة بين الدروس والمكونات والأدوات والأعطال مطابقة.' : 'All IDs are unique and every lesson, component, tool, and fault cross-link resolved cleanly.')
          : escapeHtml((validation?.issues || []).join(' · '))}</span>
      </section>
    </div>
  `;

  container.querySelector('#pref-lang')?.addEventListener('change', async (e) => {
    const next = await saveSettings({ lang: e.target.value });
    onPrefsChange(next);
  });
  container.querySelector('#pref-theme')?.addEventListener('change', async (e) => {
    const next = await saveSettings({ theme: e.target.value });
    onPrefsChange(next);
  });
  container.querySelector('#pref-scale')?.addEventListener('input', async (e) => {
    const val = parseFloat(e.target.value);
    document.documentElement.style.setProperty('--base-scale', String(val));
    await saveSettings({ fontScale: val });
  });
  container.querySelector('#btn-install-guide')?.addEventListener('click', () => triggerInstall(lang));
  container.querySelector('#btn-cache-pack')?.addEventListener('click', async () => {
    const res = await sendSwMessage({ type: 'CACHE_MEDIA_PACK' });
    if (res && res.ok) {
      await idbPut('offlinePacks', { id: 'media-hd', count: res.count, total: res.total, updatedAt: Date.now() });
      showToast(ar ? `تم حفظ ${res.count} من ${res.total} صور للعمل دون اتصال.` : `Cached ${res.count}/${res.total} media assets offline.`, 'ok');
      renderSettings(container, ctx);
    } else {
      showToast(ar ? 'تعذّر الوصول إلى Service Worker حالياً.' : 'Service worker not active yet — reload and try again.', 'warn');
    }
  });
  container.querySelector('#btn-clear-cache')?.addEventListener('click', async () => {
    await sendSwMessage({ type: 'CLEAR_CACHE' });
    showToast(ar ? 'تم مسح الذاكرة المؤقتة؛ سيتم إعادة البناء عند التحديث.' : 'Cache cleared; will refresh on reload.', 'ok');
  });

  container.querySelectorAll('[data-export-scope]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const scope = btn.getAttribute('data-export-scope');
      const data = await exportAllData(scope);
      downloadJson(`electrofix-${scope}-${new Date().toISOString().slice(0, 10)}.json`, data);
      showToast(ar ? 'تم تصدير النسخة الاحتياطية بنجاح.' : 'Backup exported successfully.', 'ok');
    });
  });

  container.querySelector('#input-import-backup')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    try {
      const payload = await readJsonFile(file);
      const check = validateBackupPayload(payload);
      if (!check.valid) {
        openModal(
          ar ? 'ملف نسخة احتياطية غير صالح' : 'Invalid Backup File',
          `<div class="stack-sm">
            <p class="card-desc">${escapeHtml(check.errors.join(' · '))}</p>
            <div class="row-wrap" style="justify-content:flex-end;">
              <button type="button" class="btn btn-primary" id="bk-ok">${ar ? 'إغلاق' : 'Close'}</button>
            </div>
          </div>`,
          (mr, close) => mr.querySelector('#bk-ok')?.addEventListener('click', close)
        );
        return;
      }

      const rowsHtml = Object.entries(check.summary).map(([k, v]) => `<li><span class="mono">${escapeHtml(k)}</span>: <strong class="mono">${v}</strong>${check.duplicates?.[k] ? ` <span class="meta-line">(${check.duplicates[k]} ${ar ? 'مكرر سيتم تجاهله' : 'duplicates skipped'})</span>` : ''}</li>`).join('');
      const dupTotal = Object.values(check.duplicates || {}).reduce((a, b) => a + b, 0);
      openModal(
        ar ? 'تأكيد استيراد النسخة الاحتياطية' : 'Confirm Backup Import',
        `<div class="stack-sm">
          <p class="card-desc">${ar
            ? `تم التحقق من سلامة الملف (${check.totalRecords} سجل${dupTotal ? ` · ${dupTotal} مكرر` : ''}). اختر طريقة الاستيراد دون فقدان بياناتك الحالية إلا إذا اخترت الاستبدال الكامل:`
            : `Backup file verified (${check.totalRecords} records${dupTotal ? ` · ${dupTotal} duplicates` : ''}). Choose Merge to keep existing records, or Replace to overwrite matching stores:`}</p>
          <ul class="prose-list">${rowsHtml}</ul>
          <div class="row-wrap" style="justify-content:flex-end;">
            <button type="button" class="btn btn-ghost" id="bk-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
            <button type="button" class="btn btn-primary" id="bk-merge">${ar ? 'دمج مع البيانات الحالية' : 'Merge Safely'}</button>
            <button type="button" class="btn btn-danger" id="bk-replace">${ar ? 'استبدال السجلات' : 'Replace Existing'}</button>
          </div>
        </div>`,
        (mr, close) => {
          const runImport = async (mode) => {
            try {
              const report = await importAllData(payload, mode);
              lastImportReport = report;
              close();
              const next = await getSettings();
              onPrefsChange(next);
              showToast(ar ? 'اكتمل استيراد النسخة الاحتياطية.' : 'Backup import completed.', 'ok');
            } catch (err) {
              close();
              showToast(String(err?.message || err), 'error');
            }
          };
          mr.querySelector('#bk-cancel')?.addEventListener('click', close);
          mr.querySelector('#bk-merge')?.addEventListener('click', () => runImport('merge'));
          mr.querySelector('#bk-replace')?.addEventListener('click', () => runImport('replace'));
        }
      );
    } catch {
      showToast(ar ? 'تعذّر قراءة ملف JSON.' : 'Could not parse JSON backup file.', 'error');
    }
  });
}
