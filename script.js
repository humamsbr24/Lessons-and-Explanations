/* ==========================================================================
   ELECTROFIX — Single Application Entry Point
   Coordinates initialization, ES module routing, reader mode, PWA lifecycle.
   ========================================================================== */
import { COMPONENTS } from './data/components.js';
import { DEVICES } from './data/devices.js';
import { LESSONS } from './data/lessons.js';
import { FAULTS } from './data/faults.js';
import { TOOLS } from './data/tools.js';
import { GLOSSARY } from './data/glossary.js';
import { SCHEMATICS_CATALOG } from './data/references.js';

import { validateDatasets, showToast, escapeHtml } from './modules/utils.js';
import { initStorage, saveSettings } from './modules/storage.js';
import { applyPreferences, captureInstallPrompt, renderSettings } from './modules/settings.js';
import { initNavigation, parseHash, renderSidebarNav, renderMobileBottomNav, highlightActiveLinks, setSidebarCollapsed } from './modules/navigation.js';
import { renderDashboard } from './modules/dashboard.js';
import { renderEncyclopedia } from './modules/encyclopedia.js';
import { renderComponents } from './modules/components-library.js';
import { renderDevices, renderTools } from './modules/devices-library.js';
import { renderDiagnostics } from './modules/diagnostics.js';
import { renderCalculators } from './modules/calculators.js';
import { renderInteractiveLab } from './modules/interactive-lab.js';
import { renderSchematics } from './modules/schematics.js';
import { renderAcademy } from './modules/academy.js';
import { renderSearch } from './modules/search.js';
import { renderGlossary } from './modules/glossary.js';
import { renderBookmarks } from './modules/bookmarks.js';
import { renderNotes } from './modules/notes.js';
import { renderProgress } from './modules/progress.js';
import { renderLibrary } from './modules/library.js';
import { renderToolsCenter } from './modules/tools-center.js';
import { renderLearningCenter } from './modules/learning-center.js';
import { renderAiCenter } from './modules/ai-center.js';
import { destroyActiveReader } from './modules/pdf-viewer.js';
import { getAllSections } from './modules/library-manager.js';
import { getAllDocuments } from './modules/document-manager.js';
import { idbGetAll } from './modules/storage.js';

let appState = {
  prefs: { lang: 'ar', theme: 'dark', fontScale: 1, sidebarCollapsed: false },
  validation: { ok: true, issues: [] }
};

async function sidebarCounts() {
  let sectionCount = 6;
  let docCount = 6;
  let learningCount = 0;
  try {
    const [sections, docs, cards, customLessons] = await Promise.all([
      getAllSections({ includeHidden: false }),
      getAllDocuments(),
      idbGetAll('flashcards'),
      idbGetAll('customLessons')
    ]);
    sectionCount = sections.length;
    docCount = docs.length;
    learningCount = cards.length + customLessons.length;
  } catch {
    // Fallback gracefully to built-in counts
  }
  return {
    library: docCount,
    sections: sectionCount,
    components: COMPONENTS.length,
    devices: DEVICES.length,
    tools: TOOLS.length,
    academy: LESSONS.length,
    glossary: GLOSSARY.length,
    schematics: SCHEMATICS_CATALOG.length,
    calculators: 23,
    lab: 13,
    'tools-center': 16,
    learning: learningCount || undefined
  };
}

async function renderCurrentRoute(parsed = parseHash()) {
  const root = document.getElementById('view-root');
  const main = document.getElementById('main-view');
  if (!root) return;
  const { route, param, query, params } = parsed;
  const lang = appState.prefs.lang;

  const shell = document.getElementById('app-shell');
  const isReaderRoute = route === 'library' && typeof param === 'string' && param.startsWith('doc/');
  if (!isReaderRoute) destroyActiveReader();
  if (main) main.classList.toggle('is-reader-view', isReaderRoute);
  if (shell) {
    shell.classList.toggle('is-reader-active', isReaderRoute);
    if (!isReaderRoute) shell.classList.remove('is-focus-reading');
  }

  highlightActiveLinks(route);
  const counts = await sidebarCounts();
  renderSidebarNav(lang, counts);
  renderMobileBottomNav(lang);

  try {
    switch (route) {
      case 'library': await renderLibrary(root, { lang, param, query: params }); break;
      case 'sections': await renderLibrary(root, { lang, param: 'manage', sectionMode: true }); break;
      case 'dashboard': await renderDashboard(root, { lang }); break;
      case 'fundamentals': await renderEncyclopedia(root, { lang, domain: 'fundamentals' }); break;
      case 'power': await renderEncyclopedia(root, { lang, domain: 'power' }); break;
      case 'batteries': await renderEncyclopedia(root, { lang, domain: 'batteries' }); break;
      case 'components': await renderComponents(root, { lang, param }); break;
      case 'devices': await renderDevices(root, { lang, param }); break;
      case 'tools': await renderTools(root, { lang, param }); break;
      case 'diagnostics': renderDiagnostics(root, { lang, param }); break;
      case 'tools-center': renderToolsCenter(root, { lang, param }); break;
      case 'calculators': renderCalculators(root, { lang, param }); break;
      case 'lab': renderInteractiveLab(root, { lang, param }); break;
      case 'schematics': renderSchematics(root, { lang, param }); break;
      case 'academy': await renderAcademy(root, { lang, param }); break;
      case 'learning': await renderLearningCenter(root, { lang, param }); break;
      case 'ai-center': await renderAiCenter(root, { lang, param }); break;
      case 'search': await renderSearch(root, { lang, query }); break;
      case 'glossary': renderGlossary(root, { lang }); break;
      case 'bookmarks': await renderBookmarks(root, { lang }); break;
      case 'notes': await renderNotes(root, { lang }); break;
      case 'progress': await renderProgress(root, { lang }); break;
      case 'settings':
        await renderSettings(root, {
          lang,
          prefs: appState.prefs,
          validation: appState.validation,
          onPrefsChange: (next) => {
            appState.prefs = next;
            applyPreferences(next);
            renderCurrentRoute(parseHash());
          }
        });
        break;
      default:
        await renderDashboard(root, { lang });
    }
  } catch (err) {
    console.error('[ELECTROFIX] Route render error:', err);
    root.innerHTML = `<div class="notice notice-danger"><span class="notice-title">Error</span><span>${escapeHtml(String(err?.message || err))}</span></div>`;
  }
}

function registerServiceWorker() {
  if (!('serviceWorker' in navigator)) return;
  window.addEventListener('load', async () => {
    try {
      const reg = await navigator.serviceWorker.register('./service-worker.js');
      const banner = document.getElementById('update-banner');
      const applyBtn = document.getElementById('update-apply-btn');

      const promptUpdate = (worker) => {
        if (!banner || !applyBtn) return;
        const ar = appState.prefs.lang === 'ar';
        const txt = document.getElementById('update-banner-text');
        if (txt) txt.textContent = ar ? 'يتوفر تحديث جديد للمنصة.' : 'A new platform update is available.';
        applyBtn.textContent = ar ? 'تحديث الآن' : 'Update Now';
        banner.hidden = false;
        applyBtn.onclick = () => {
          worker.postMessage({ type: 'SKIP_WAITING' });
          banner.hidden = true;
        };
      };

      if (reg.waiting) promptUpdate(reg.waiting);
      reg.addEventListener('updatefound', () => {
        const nw = reg.installing;
        if (!nw) return;
        nw.addEventListener('statechange', () => {
          if (nw.state === 'installed' && navigator.serviceWorker.controller) {
            promptUpdate(nw);
          }
        });
      });

      const hadController = !!navigator.serviceWorker.controller;
      let refreshing = false;
      navigator.serviceWorker.addEventListener('controllerchange', () => {
        if (!hadController || refreshing) return;
        refreshing = true;
        window.location.reload();
      });
    } catch (err) {
      console.warn('[ELECTROFIX] Service worker skipped:', err?.message || err);
    }
  });
}

function bindShellControls() {
  document.getElementById('lang-toggle')?.addEventListener('click', async () => {
    const nextLang = appState.prefs.lang === 'ar' ? 'en' : 'ar';
    appState.prefs = await saveSettings({ lang: nextLang });
    applyPreferences(appState.prefs);
    renderCurrentRoute(parseHash());
  });

  document.getElementById('theme-toggle')?.addEventListener('click', async () => {
    const nextTheme = appState.prefs.theme === 'dark' ? 'light' : 'dark';
    appState.prefs = await saveSettings({ theme: nextTheme });
    applyPreferences(appState.prefs);
  });

  document.getElementById('sidebar-collapse-btn')?.addEventListener('click', async () => {
    const nextCollapsed = !appState.prefs.sidebarCollapsed;
    appState.prefs = await saveSettings({ sidebarCollapsed: nextCollapsed });
    setSidebarCollapsed(nextCollapsed);
  });

  window.addEventListener('online', () => {
    applyPreferences(appState.prefs);
    showToast(appState.prefs.lang === 'ar' ? 'تم استعادة الاتصال.' : 'Back online.', 'ok');
  });
  window.addEventListener('offline', () => {
    applyPreferences(appState.prefs);
    showToast(appState.prefs.lang === 'ar' ? 'أنت تعمل الآن دون اتصال من الذاكرة المحلية.' : 'Offline mode — running from local cache.', 'warn');
  });
}

function installGlobalErrorHandlers() {
  window.addEventListener('unhandledrejection', (e) => {
    console.error('[ELECTROFIX] Unhandled promise rejection:', e.reason);
  });
  window.addEventListener('error', (e) => {
    console.error('[ELECTROFIX] Runtime error:', e.message);
  });
}

async function bootstrap() {
  installGlobalErrorHandlers();
  appState.validation = validateDatasets({
    components: COMPONENTS,
    devices: DEVICES,
    lessons: LESSONS,
    faults: FAULTS,
    tools: TOOLS,
    glossary: GLOSSARY,
    schematics: SCHEMATICS_CATALOG
  });

  try {
    appState.prefs = await initStorage();
  } catch (err) {
    console.warn('[ELECTROFIX] IndexedDB unavailable, falling back to session defaults:', err?.message);
  }

  applyPreferences(appState.prefs);
  bindShellControls();
  captureInstallPrompt();
  initNavigation((parsed) => renderCurrentRoute(parsed));
  registerServiceWorker();
  await renderCurrentRoute(parseHash());
}

bootstrap();
