/* ELECTROFIX — Single Hash Router & Responsive Collapsible Navigation Controller */
import { NAV_GROUPS } from '../data/categories.js';
import { t, escapeHtml, safeDecodeURIComponent } from './utils.js';
import { icon } from './icons.js';

let routeHandler = null;
let initialized = false;

export function parseHash() {
  const raw = (window.location.hash || '#dashboard').replace(/^#\/?/, '').trim();
  if (!raw) return { route: 'dashboard', param: null, query: '', params: {} };

  const [pathPart, queryStr = ''] = raw.split('?');
  const [route, ...rest] = pathPart.split('/');
  const sp = new URLSearchParams(queryStr);
  const paramsObj = {};
  for (const [k, v] of sp.entries()) paramsObj[k] = v;

  return {
    route: route || 'dashboard',
    param: rest.length ? safeDecodeURIComponent(rest.join('/')) : (sp.get('id') || null),
    query: sp.get('q') || '',
    params: paramsObj
  };
}

export function navigateTo(route, param = null) {
  const target = param ? `#${route}/${param}` : `#${route}`;
  if (window.location.hash === target) {
    if (routeHandler) routeHandler(parseHash());
  } else {
    window.location.hash = target;
  }
  closeMobileSidebar();
}

export function renderSidebarNav(lang, counts = {}) {
  const nav = document.getElementById('sidebar-nav');
  if (!nav) return;
  const current = parseHash().route;
  nav.innerHTML = NAV_GROUPS.map((group) => `
    <div class="nav-group">
      <div class="nav-group-label">${escapeHtml(t(group.label, lang))}</div>
      <div class="nav-group-list">
        ${group.items.map((item) => {
          const cnt = counts[item.id];
          const label = t(item.label, lang);
          return `
            <a href="#${item.route}" class="sidenav-link ${current === item.route ? 'is-active' : ''}" data-route="${item.route}" title="${escapeHtml(label)}">
              <span class="sidenav-lead">
                ${icon(item.icon || 'folder', 18, 'sidenav-ico')}
                <span class="sidenav-text">${escapeHtml(label)}</span>
              </span>
              ${cnt !== undefined ? `<span class="sidenav-count">${cnt}</span>` : ''}
            </a>`;
        }).join('')}
      </div>
    </div>
  `).join('');
}

export function renderMobileBottomNav(lang) {
  const nav = document.getElementById('mobile-bottom-nav');
  if (!nav) return;
  const current = parseHash().route;
  const ar = lang === 'ar';
  const items = [
    { route: 'dashboard', icon: 'dashboard', label: ar ? 'الرئيسية' : 'Home' },
    { route: 'library', icon: 'library', label: ar ? 'المكتبة' : 'Library' },
    { route: 'academy', icon: 'academy', label: ar ? 'الأكاديمية' : 'Academy' },
    { route: 'components', icon: 'components', label: ar ? 'المكونات' : 'Parts' },
    { route: 'diagnostics', icon: 'diagnostics', label: ar ? 'التشخيص' : 'Diag' }
  ];
  nav.innerHTML = items.map((item) => `
    <a href="#${item.route}" class="bottom-nav-link ${current === item.route ? 'is-active' : ''}" data-route="${item.route}">
      ${icon(item.icon, 20)}
      <span class="bottom-nav-label">${escapeHtml(item.label)}</span>
    </a>
  `).join('');
}

export function highlightActiveLinks(route) {
  document.querySelectorAll('[data-route]').forEach((el) => {
    const isMatch = el.getAttribute('data-route') === route;
    if (el.classList.contains('topnav-link') || el.classList.contains('sidenav-link') || el.classList.contains('bottom-nav-link')) {
      el.classList.toggle('is-active', isMatch);
    }
  });
}

export function setSidebarCollapsed(collapsed) {
  const shell = document.getElementById('app-shell');
  const btn = document.getElementById('sidebar-collapse-btn');
  if (shell) shell.classList.toggle('is-sidebar-collapsed', !!collapsed);
  if (btn) btn.setAttribute('aria-pressed', String(!!collapsed));
}

export function openMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebar-backdrop');
  const btn = document.getElementById('mobile-menu-btn');
  if (sb) sb.classList.add('is-open');
  if (bd) bd.hidden = false;
  if (btn) btn.setAttribute('aria-expanded', 'true');
}

export function closeMobileSidebar() {
  const sb = document.getElementById('sidebar');
  const bd = document.getElementById('sidebar-backdrop');
  const btn = document.getElementById('mobile-menu-btn');
  if (sb) sb.classList.remove('is-open');
  if (bd) bd.hidden = true;
  if (btn) btn.setAttribute('aria-expanded', 'false');
}

export function initNavigation(onRoute) {
  routeHandler = onRoute;
  if (initialized) return;
  initialized = true;

  window.addEventListener('hashchange', () => {
    const parsed = parseHash();
    highlightActiveLinks(parsed.route);
    closeMobileSidebar();
    if (routeHandler) routeHandler(parsed);
    const main = document.getElementById('main-view');
    if (main) main.scrollTop = 0;
    window.scrollTo({ top: 0, behavior: 'auto' });
  });

  document.getElementById('mobile-menu-btn')?.addEventListener('click', () => {
    const sb = document.getElementById('sidebar');
    if (sb?.classList.contains('is-open')) closeMobileSidebar();
    else openMobileSidebar();
  });

  document.getElementById('sidebar-backdrop')?.addEventListener('click', closeMobileSidebar);

  document.getElementById('sidebar')?.addEventListener('click', (e) => {
    if (e.target.closest('a[data-route]')) closeMobileSidebar();
  });
}
