/* ELECTROFIX — Settings, Preferences, PWA Install, Offline Packs, Backup & Deployment Guide */
import { escapeHtml, t, showToast, downloadJson, readJsonFile, openModal } from './utils.js';
import { getSettings, saveSettings, exportAllData, importAllData, getStorageSummary, idbPut, idbGet } from './storage.js';

let deferredInstallPrompt = null;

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
        <li>${lang === 'ar' ? 'بعد التثبيت يعمل التطبيق في نافذة مستقلة مع تخزين محلي کامل.' : 'Once installed, it launches standalone with full offline caching.'}</li>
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

  const metaTheme = document.querySelector('meta[name="theme-color"]');
  if (metaTheme) metaTheme.setAttribute('content', prefs.theme === 'light' ? '#F5F7FA' : '#0B111A');

  const langBtn = document.getElementById('lang-toggle');
  if (langBtn) langBtn.textContent = lang === 'ar' ? 'EN' : 'عربي';

  const themeLabel = document.getElementById('theme-toggle-label');
  if (themeLabel) {
    themeLabel.textContent = prefs.theme === 'light'
      ? (lang === 'ar' ? 'داكن' : 'Dark')
      : (lang === 'ar' ? 'فاتح' : 'Light');
  }

  // Update static translated labels in shell
  const labels = {
    'nav.academy': { ar: 'الأكاديمية', en: 'Academy' },
    'nav.components': { ar: 'المكونات', en: 'Components' },
    'nav.lab': { ar: 'المختبر', en: 'Lab' },
    'nav.calculators': { ar: 'الحاسبات', en: 'Calculators' },
    'nav.diagnostics': { ar: 'التشخيص', en: 'Diagnostics' },
    'nav.searchAction': { ar: 'بحث موحّد', en: 'Search' },
    'action.install': { ar: 'تثبيت', en: 'Install' },
    'footer.copy': {
      ar: 'أكاديمية صيانة وهندسة الإلكترونيات الاحترافية — تعمل محلياً بالكامل دون اتصال',
      en: 'Professional Electronics Repair & Engineering Academy — Local Offline-First'
    },
    'footer.docs': { ar: 'التثبيت والنشر', en: 'Install & Deploy' }
  };
  document.querySelectorAll('[data-i18n]').forEach((el) => {
    const key = el.getAttribute('data-i18n');
    if (labels[key]) el.textContent = labels[key][lang];
  });

  const conn = document.getElementById('connection-label');
  if (conn) {
    conn.textContent = navigator.onLine
      ? (lang === 'ar' ? 'متصل — التخزين المحلي جاهز' : 'Online — Local storage ready')
      : (lang === 'ar' ? 'وضع دون اتصال — يعمل من الذاكرة المحلية' : 'Offline Mode — Serving from local cache');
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
  const summary = await getStorageSummary();
  const packRecord = await idbGet('offlinePacks', 'media-hd');
  const cacheStats = await sendSwMessage({ type: 'GET_CACHE_STATS' });

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'الإعدادات والتخزين والتثبيت' : 'Settings, Offline Storage & PWA'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'إدارة اللغة والمظهر، النسخ الاحتياطي في IndexedDB، حزم المحتوى دون اتصال، ودليل النشر على GitHub Pages.' : 'Manage language, theme, IndexedDB backups, offline media packs, and GitHub Pages deployment.'}</p>
      </div>
    </div>

    <div class="stack">
      <div class="grid-2">
        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'التفضيلات العامة' : 'Display Preferences'}</h2>
          <div class="field">
            <label class="field-label" for="pref-lang">${lang === 'ar' ? 'اللغة والاتجاه' : 'Language & Direction'}</label>
            <select id="pref-lang" class="select">
              <option value="ar" ${prefs.lang === 'ar' ? 'selected' : ''}>العربية (RTL)</option>
              <option value="en" ${prefs.lang === 'en' ? 'selected' : ''}>English (LTR)</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="pref-theme">${lang === 'ar' ? 'المظهر' : 'Theme'}</label>
            <select id="pref-theme" class="select">
              <option value="dark" ${prefs.theme === 'dark' ? 'selected' : ''}>${lang === 'ar' ? 'داكن (هندسي)' : 'Dark (Engineering)'}</option>
              <option value="light" ${prefs.theme === 'light' ? 'selected' : ''}>${lang === 'ar' ? 'فاتح (مخبري)' : 'Light (Lab)'}</option>
            </select>
          </div>
          <div class="field">
            <label class="field-label" for="pref-scale">
              <span>${lang === 'ar' ? 'حجم الخط' : 'Font Scale'}</span>
              <span class="mono">${Math.round((prefs.fontScale || 1) * 100)}%</span>
            </label>
            <input type="range" id="pref-scale" min="0.9" max="1.2" step="0.05" value="${prefs.fontScale || 1}" />
          </div>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'التثبيت وحزم العمل دون اتصال' : 'PWA Install & Offline Packs'}</h2>
          <p class="card-desc">${lang === 'ar'
            ? 'جميع بياناتك محفوظة في IndexedDB، بينما تُحفظ ملفات التطبيق والصور في Cache Storage عبر Service Worker.'
            : 'All user records live in IndexedDB, while static code and photos are cached in Cache Storage via Service Worker.'}</p>
          <div class="meta-line">
            <span>${lang === 'ar' ? 'الملفات الأساسية:' : 'Core files:'} <bdi class="mono">${cacheStats ? cacheStats.coreCount : '—'}</bdi></span>
            <span class="sep">·</span>
            <span>${lang === 'ar' ? 'صور المختبر:' : 'Media pack:'} <bdi class="mono">${cacheStats ? cacheStats.mediaCount : (packRecord ? packRecord.count : 0)}</bdi>/24</span>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary" id="btn-install-guide">${lang === 'ar' ? 'تثبيت التطبيق (iPhone / Windows)' : 'Install App (iPhone / Windows)'}</button>
            <button type="button" class="btn btn-secondary" id="btn-cache-pack">${lang === 'ar' ? 'تنزيل حزمة الصور دون اتصال' : 'Cache Offline Media Pack'}</button>
            <button type="button" class="btn btn-danger" id="btn-clear-cache">${lang === 'ar' ? 'تحديث الذاكرة المؤقتة' : 'Reset Cache'}</button>
          </div>
        </section>
      </div>

      <section class="panel stack-sm">
        <h2 class="section-title">${lang === 'ar' ? 'النسخ الاحتياطي والاستعادة (IndexedDB)' : 'Backup & Restore (IndexedDB)'}</h2>
        <div class="result-grid">
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'المفضلة' : 'Bookmarks'}</span><span class="result-value">${summary.counts.bookmarks || 0}</span></div>
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'الملاحظات' : 'Notes'}</span><span class="result-value">${summary.counts.notes || 0}</span></div>
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'الدروس المكتملة' : 'Completed Lessons'}</span><span class="result-value">${summary.counts.progress || 0}</span></div>
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'الاختبارات' : 'Quiz Attempts'}</span><span class="result-value">${summary.counts.quizResults || 0}</span></div>
        </div>
        ${summary.quota ? `<p class="meta-line">${lang === 'ar' ? 'الاستخدام المحلي التقديري:' : 'Estimated local usage:'} <bdi class="mono">${summary.quota.usageKB} KB / ${summary.quota.quotaMB} MB</bdi></p>` : ''}
        <div class="row-wrap">
          <button type="button" class="btn btn-primary" id="btn-export-backup">${lang === 'ar' ? 'تصدير نسخة احتياطية JSON' : 'Export JSON Backup'}</button>
          <label class="btn btn-secondary" style="cursor:pointer;">
            <span>${lang === 'ar' ? 'استعادة نسخة JSON' : 'Restore JSON Backup'}</span>
            <input type="file" id="input-import-backup" accept="application/json" hidden />
          </label>
        </div>
      </section>

      <section class="panel stack-sm">
        <h2 class="section-title">${lang === 'ar' ? 'دليل النشر على GitHub Pages وحزمة ELECTROFIX' : 'GitHub Pages Deployment & Package'}</h2>
        <ol class="prose-list">
          <li>${lang === 'ar' ? 'انقل محتويات مجلد ELECTROFIX (بما فيها index.html وstyle.css وscript.js وmanifest.json وservice-worker.js والمجلدات) إلى مستودع GitHub جديد.' : 'Upload the ELECTROFIX folder contents (index.html, style.css, script.js, manifest.json, service-worker.js, and subfolders) to a GitHub repository.'}</li>
          <li>${lang === 'ar' ? 'من إعدادات المستودع ← Pages ← اختر الفرع main والمجلد الجذر / (root) ثم Save.' : 'In Repository Settings → Pages → set Branch to main and Folder to / (root), then click Save.'}</li>
          <li>${lang === 'ar' ? 'تستخدم جميع المسارات صيغة نسبية (./) لذا سيعمل التطبيق داخل المسار https://USERNAME.github.io/REPOSITORY/ دون الحاجة لأي خادم خلفي.' : 'All asset and module imports use relative paths (./), working natively at https://USERNAME.github.io/REPOSITORY/ with zero backend.'}</li>
        </ol>
        <div class="meta-line">
          <span>${lang === 'ar'
            ? 'يعمل التطبيق مباشرة من الملفات الثابتة دون npm أو خادم خلفي أو مفاتيح API.'
            : 'Runs directly from static files with zero npm build, backend, or API keys.'}</span>
        </div>
      </section>

      <section class="notice ${validation?.ok ? 'notice-ok' : 'notice-warn'}">
        <span class="notice-title">${validation?.ok
          ? (lang === 'ar' ? 'فحص سلامة البيانات والروابط الداخلية: سليم' : 'Internal Data & Cross-Link Integrity Check: Passed')
          : (lang === 'ar' ? 'ملاحظات سلامة البيانات' : 'Data Integrity Notices')}</span>
        <span>${validation?.ok
          ? (lang === 'ar' ? 'جميع المعرّفات فريدة، وجميع الروابط المتقاطعة بين الدروس والمكونات والأدوات والأعطال مطابقة.' : 'All IDs are unique and every lesson, component, tool, and fault cross-link resolved cleanly.')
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
      showToast(lang === 'ar' ? `تم حفظ ${res.count} من ${res.total} صور للعمل دون اتصال.` : `Cached ${res.count}/${res.total} media assets offline.`, 'ok');
      renderSettings(container, ctx);
    } else {
      showToast(lang === 'ar' ? 'تعذّر الوصول إلى Service Worker حالياً (جرّب بعد تحديث الصفحة).' : 'Service worker not active yet — reload and try again.', 'warn');
    }
  });
  container.querySelector('#btn-clear-cache')?.addEventListener('click', async () => {
    await sendSwMessage({ type: 'CLEAR_CACHE' });
    showToast(lang === 'ar' ? 'تم مسح الذاكرة المؤقتة؛ سيتم إعادة البناء عند التحديث.' : 'Cache cleared; will refresh on reload.', 'ok');
  });
  container.querySelector('#btn-export-backup')?.addEventListener('click', async () => {
    const data = await exportAllData();
    downloadJson(`electrofix-backup-${new Date().toISOString().slice(0, 10)}.json`, data);
    showToast(lang === 'ar' ? 'تم تصدير النسخة الاحتياطية بنجاح.' : 'Backup exported.', 'ok');
  });
  container.querySelector('#input-import-backup')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    try {
      const payload = await readJsonFile(file);
      await importAllData(payload);
      const next = await getSettings();
      onPrefsChange(next);
      showToast(lang === 'ar' ? 'تمت استعادة البيانات من النسخة الاحتياطية.' : 'Backup restored successfully.', 'ok');
    } catch {
      showToast(lang === 'ar' ? 'ملف النسخة الاحتياطية غير صالح.' : 'Invalid backup JSON file.', 'error');
    }
  });
}
