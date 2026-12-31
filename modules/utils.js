/* ELECTROFIX — Shared Utilities, Localization, Safe Escaping & SVG Symbols */

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

export function t(val, lang = 'ar') {
  if (!val) return '';
  if (typeof val === 'string') return val;
  return val[lang] ?? val.ar ?? val.en ?? '';
}

export function uid(prefix = 'id') {
  return `${prefix}-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 7)}`;
}

export function safeDecodeURIComponent(str) {
  try {
    return decodeURIComponent(String(str ?? ''));
  } catch {
    return String(str ?? '');
  }
}

export function sanitizeUrl(raw, fallback = '') {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  if (/^\.\/[^\s"'<>]*$/.test(s) || /^\/[^\s"'<>]*$/.test(s)) return s;
  if (/^data:image\/(png|jpe?g|webp|gif);base64,[A-Za-z0-9+/=]+$/i.test(s)) return s;
  try {
    const u = new URL(s);
    if (u.protocol === 'https:' || u.protocol === 'http:') return u.href;
  } catch { /* reject invalid */ }
  return fallback;
}

export function sanitizeRoute(raw, fallback = '#dashboard') {
  const s = String(raw ?? '').trim();
  if (!s) return fallback;
  if (s.startsWith('#') && !/[\r\n]/.test(s)) return s;
  if (/^\.\/[^\s"'<>]*$/.test(s)) return s;
  return fallback;
}

const DANGEROUS_KEYS = new Set(['__proto__', 'constructor', 'prototype']);
export function stripDangerousKeys(value, depth = 0) {
  if (depth > 8 || value === null || typeof value !== 'object') return value;
  if (Array.isArray(value)) return value.map((item) => stripDangerousKeys(item, depth + 1));
  const clean = {};
  for (const key of Object.keys(value)) {
    if (DANGEROUS_KEYS.has(key)) continue;
    clean[key] = stripDangerousKeys(value[key], depth + 1);
  }
  return clean;
}

export function formatNum(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—';
  if (Math.abs(value) === 0) return '0';
  if (Math.abs(value) >= 1e6) return (value / 1e6).toFixed(decimals) + ' M';
  if (Math.abs(value) >= 1e3) return (value / 1e3).toFixed(decimals) + ' k';
  if (Math.abs(value) < 1e-6) return (value * 1e9).toFixed(decimals) + ' n';
  if (Math.abs(value) < 1e-3) return (value * 1e6).toFixed(decimals) + ' µ';
  if (Math.abs(value) < 1) return (value * 1e3).toFixed(decimals) + ' m';
  return Number(value.toFixed(decimals)).toString();
}

export function fmtFixed(value, decimals = 2) {
  if (!Number.isFinite(value)) return '—';
  return Number(value.toFixed(decimals)).toString();
}

export function safetyMeta(level, lang = 'ar') {
  const map = {
    'high-voltage': {
      cls: 'notice-danger',
      label: { ar: 'تحذير جهد عالٍ — للمؤهلين فقط', en: 'High-Voltage Hazard — Qualified Only' }
    },
    battery: {
      cls: 'notice-warn',
      label: { ar: 'تحذير طاقة بطاريات وحريق', en: 'Battery / Thermal Runaway Hazard' }
    },
    thermal: {
      cls: 'notice-warn',
      label: { ar: 'تحذير حرارة وأبخرة لحام', en: 'Thermal & Fume Safety' }
    },
    esd: {
      cls: 'notice-warn',
      label: { ar: 'حساس للتفريغ الكهروستاتيكي ESD', en: 'ESD-Sensitive Device' }
    },
    'low-voltage': {
      cls: 'notice-ok',
      label: { ar: 'فحص جهد منخفض (افصل الطاقة قبل المقاومة)', en: 'Low-Voltage (De-energize for Ω tests)' }
    }
  };
  const info = map[level] || map['low-voltage'];
  return { cls: info.cls, text: info.label[lang] || info.label.en };
}

export function showToast(message, type = 'info') {
  const region = document.getElementById('toast-region');
  if (!region) return;
  const el = document.createElement('div');
  el.className = `toast is-${type}`;
  el.textContent = message;
  region.appendChild(el);
  window.setTimeout(() => {
    el.style.opacity = '0';
    el.style.transition = 'opacity 180ms ease';
    window.setTimeout(() => el.remove(), 200);
  }, 3200);
}

export function openModal(title, bodyHtml, onMount) {
  const root = document.getElementById('modal-root');
  if (!root) return;
  root.hidden = false;
  root.innerHTML = `
    <div class="modal-card" role="dialog" aria-modal="true" aria-label="${escapeHtml(title)}">
      <div class="row-wrap" style="justify-content:space-between;align-items:center;">
        <h3>${escapeHtml(title)}</h3>
        <button type="button" class="icon-btn" id="modal-close-btn" aria-label="Close">×</button>
      </div>
      <div id="modal-body">${bodyHtml}</div>
    </div>
  `;
  const close = () => {
    root.hidden = true;
    root.innerHTML = '';
    document.removeEventListener('keydown', onKey);
  };
  const onKey = (e) => { if (e.key === 'Escape') close(); };
  document.addEventListener('keydown', onKey);
  root.querySelector('#modal-close-btn')?.addEventListener('click', close);
  root.onclick = (e) => { if (e.target === root) close(); };
  if (typeof onMount === 'function') onMount(root, close);
  return close;
}

/* Reusable multi-image realistic photo gallery + click-to-zoom lightbox */
export function renderGallery(items, lang = 'ar', title = null) {
  if (!Array.isArray(items) || !items.length) return '';
  const heading = title || (lang === 'ar' ? 'معرض الصور التوضيحية الواقعية' : 'Visual Reference Gallery');
  return `
    <section class="panel stack-sm">
      <div class="section-head" style="margin-bottom:4px;">
        <h2 class="section-title">${escapeHtml(heading)}</h2>
        <span class="meta-line">${items.length} ${lang === 'ar' ? 'صور · انقر للتكبير' : 'photos · click to zoom'}</span>
      </div>
      <div class="gallery-grid">
        ${items.map((img) => {
          const cap = t(img.caption, lang);
          return `
            <figure class="gallery-item">
              <button type="button" class="gallery-thumb" data-lightbox-src="${escapeHtml(img.src)}" data-lightbox-caption="${escapeHtml(cap)}" aria-label="${escapeHtml(cap || (lang === 'ar' ? 'تكبير الصورة' : 'Zoom photo'))}">
                <img src="${escapeHtml(img.src)}" alt="${escapeHtml(cap)}" loading="lazy" referrerpolicy="no-referrer" />
              </button>
              ${cap ? `<figcaption class="figure-caption">${escapeHtml(cap)}</figcaption>` : ''}
            </figure>
          `;
        }).join('')}
      </div>
    </section>
  `;
}

export function bindGalleryLightbox(container) {
  container.querySelectorAll('[data-lightbox-src]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const src = btn.getAttribute('data-lightbox-src');
      const caption = btn.getAttribute('data-lightbox-caption') || '';
      openModal(
        caption ? caption.slice(0, 90) : 'ELECTROFIX',
        `<figure class="figure-block">
          <img src="${escapeHtml(src)}" alt="${escapeHtml(caption)}" class="lightbox-img" referrerpolicy="no-referrer" />
          ${caption ? `<figcaption class="figure-caption" style="color:var(--text-secondary);font-size:0.88rem;">${escapeHtml(caption)}</figcaption>` : ''}
        </figure>`,
        (root) => {
          const card = root.querySelector('.modal-card');
          if (card) card.classList.add('is-lightbox');
        }
      );
    });
  });
}

export function downloadJson(filename, payload) {
  const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}

export function readJsonFile(file) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => {
      try {
        resolve(JSON.parse(String(reader.result)));
      } catch (err) {
        reject(err);
      }
    };
    reader.onerror = () => reject(reader.error);
    reader.readAsText(file);
  });
}

/* Data Integrity Validator executed at startup */
export function validateDatasets({ components, devices, lessons, faults, tools, glossary, schematics }) {
  const issues = [];
  const checkUnique = (arr, name) => {
    const seen = new Set();
    for (const item of arr) {
      if (!item || !item.id) {
        issues.push(`${name}: missing id`);
      } else if (seen.has(item.id)) {
        issues.push(`${name}: duplicate id ${item.id}`);
      } else {
        seen.add(item.id);
      }
    }
    return seen;
  };
  const cmpIds = checkUnique(components, 'components');
  const devIds = checkUnique(devices, 'devices');
  const lesIds = checkUnique(lessons, 'lessons');
  checkUnique(faults, 'faults');
  const toolIds = checkUnique(tools, 'tools');
  checkUnique(glossary, 'glossary');
  checkUnique(schematics, 'schematics');

  for (const c of components) {
    for (const l of (c.relatedLessons || [])) {
      if (!lesIds.has(l)) issues.push(`component ${c.id} missing lesson ${l}`);
    }
    for (const tl of (c.relatedTools || [])) {
      if (!toolIds.has(tl)) issues.push(`component ${c.id} missing tool ${tl}`);
    }
  }
  for (const d of devices) {
    for (const tl of (d.tools || [])) {
      if (!toolIds.has(tl)) issues.push(`device ${d.id} missing tool ${tl}`);
    }
  }
  for (const f of faults) {
    for (const dv of (f.deviceIds || [])) {
      if (!devIds.has(dv)) issues.push(`fault ${f.id} missing device ${dv}`);
    }
    for (const cp of (f.relatedComponents || [])) {
      if (!cmpIds.has(cp)) issues.push(`fault ${f.id} missing component ${cp}`);
    }
    for (const tl of (f.tools || [])) {
      if (!toolIds.has(tl)) issues.push(`fault ${f.id} missing tool ${tl}`);
    }
  }
  return { ok: issues.length === 0, issues };
}

/* Clean IEC-inspired SVG schematic symbol renderer */
export function renderComponentSymbol(symbol, size = 120) {
  const common = `viewBox="0 0 120 64" width="${size}" height="${Math.round(size * 0.53)}" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"`;
  const shapes = {
    resistor: `<line x1="8" y1="32" x2="28" y2="32"/><rect x="28" y="21" width="64" height="22" rx="2"/><line x1="92" y1="32" x2="112" y2="32"/>`,
    capacitor: `<line x1="10" y1="32" x2="52" y2="32"/><line x1="52" y1="12" x2="52" y2="52"/><line x1="68" y1="12" x2="68" y2="52"/><line x1="68" y1="32" x2="110" y2="32"/>`,
    inductor: `<line x1="8" y1="36" x2="22" y2="36"/><path d="M22 36 A9.5 11 0 0 1 41 36 A9.5 11 0 0 1 60 36 A9.5 11 0 0 1 79 36 A9.5 11 0 0 1 98 36"/><line x1="98" y1="36" x2="112" y2="36"/>`,
    diode: `<line x1="10" y1="32" x2="45" y2="32"/><polygon points="45,16 45,48 75,32" fill="currentColor" fill-opacity="0.16"/><line x1="75" y1="16" x2="75" y2="48"/><line x1="75" y1="32" x2="110" y2="32"/>`,
    zener: `<line x1="10" y1="32" x2="45" y2="32"/><polygon points="45,16 45,48 75,32" fill="currentColor" fill-opacity="0.16"/><path d="M68 14 L75 18 L75 46 L82 50"/><line x1="75" y1="32" x2="110" y2="32"/>`,
    led: `<line x1="10" y1="36" x2="44" y2="36"/><polygon points="44,21 44,51 72,36" fill="currentColor" fill-opacity="0.16"/><line x1="72" y1="21" x2="72" y2="51"/><line x1="72" y1="36" x2="110" y2="36"/><path d="M64 16 L76 6 M76 6 L70 6 M76 6 L76 12"/><path d="M76 20 L88 10 M88 10 L82 10 M88 10 L88 16"/>`,
    bjt: `<circle cx="60" cy="32" r="24" stroke-opacity="0.45"/><line x1="18" y1="32" x2="48" y2="32"/><line x1="48" y1="18" x2="48" y2="46"/><line x1="48" y1="24" x2="74" y2="12"/><line x1="74" y1="12" x2="74" y2="6"/><line x1="48" y1="40" x2="74" y2="52"/><line x1="74" y1="52" x2="74" y2="58"/><polygon points="64,43 72,51 60,51" fill="currentColor"/>`,
    mosfet: `<circle cx="62" cy="32" r="24" stroke-opacity="0.45"/><line x1="18" y1="42" x2="46" y2="42"/><line x1="46" y1="18" x2="46" y2="46"/><line x1="52" y1="16" x2="52" y2="26"/><line x1="52" y1="28" x2="52" y2="36"/><line x1="52" y1="38" x2="52" y2="48"/><line x1="52" y1="21" x2="76" y2="21"/><line x1="76" y1="21" x2="76" y2="6"/><line x1="52" y1="43" x2="76" y2="43"/><line x1="76" y1="43" x2="76" y2="58"/><line x1="52" y1="32" x2="76" y2="32"/><line x1="76" y1="32" x2="76" y2="43"/><polygon points="56,32 65,28 65,36" fill="currentColor"/>`,
    igbt: `<circle cx="62" cy="32" r="24" stroke-opacity="0.45"/><line x1="18" y1="32" x2="46" y2="32"/><line x1="46" y1="18" x2="46" y2="46"/><line x1="53" y1="16" x2="53" y2="48"/><line x1="53" y1="22" x2="76" y2="10"/><line x1="76" y1="10" x2="76" y2="5"/><line x1="53" y1="42" x2="76" y2="54"/><line x1="76" y1="54" x2="76" y2="59"/><polygon points="65,44 74,52 61,52" fill="currentColor"/>`,
    scr: `<line x1="10" y1="32" x2="44" y2="32"/><polygon points="44,16 44,48 74,32" fill="currentColor" fill-opacity="0.16"/><line x1="74" y1="16" x2="74" y2="48"/><line x1="74" y1="32" x2="110" y2="32"/><polyline points="74,40 88,54 102,54"/>`,
    triac: `<line x1="10" y1="32" x2="42" y2="32"/><polygon points="42,14 42,32 76,23" fill="currentColor" fill-opacity="0.14"/><polygon points="76,32 76,50 42,41" fill="currentColor" fill-opacity="0.14"/><line x1="42" y1="14" x2="42" y2="50"/><line x1="76" y1="14" x2="76" y2="50"/><line x1="76" y1="32" x2="110" y2="32"/><polyline points="76,46 90,58 102,58"/>`,
    relay: `<rect x="20" y="16" width="28" height="32" rx="2"/><line x1="34" y1="6" x2="34" y2="16"/><line x1="34" y1="48" x2="34" y2="58"/><line x1="48" y1="32" x2="68" y2="32" stroke-dasharray="4 4"/><line x1="76" y1="10" x2="76" y2="24"/><line x1="76" y1="42" x2="76" y2="56"/><line x1="76" y1="42" x2="96" y2="20"/>`,
    transformer: `<path d="M40 12 A9 7 0 0 1 40 24 A9 7 0 0 1 40 36 A9 7 0 0 1 40 48"/><line x1="14" y1="12" x2="40" y2="12"/><line x1="14" y1="48" x2="40" y2="48"/><line x1="56" y1="10" x2="56" y2="50"/><line x1="64" y1="10" x2="64" y2="50"/><path d="M80 12 A9 7 0 0 0 80 24 A9 7 0 0 0 80 36 A9 7 0 0 0 80 48"/><line x1="80" y1="12" x2="106" y2="12"/><line x1="80" y1="48" x2="106" y2="48"/>`,
    optocoupler: `<rect x="22" y="10" width="76" height="44" rx="4" stroke-dasharray="4 3" stroke-opacity="0.65"/><polygon points="36,22 36,42 50,32" fill="currentColor" fill-opacity="0.2"/><line x1="50" y1="22" x2="50" y2="42"/><line x1="12" y1="27" x2="36" y2="27"/><line x1="12" y1="37" x2="36" y2="37"/><path d="M55 27 L66 22 M55 36 L66 31" stroke-width="1.8"/><line x1="74" y1="20" x2="74" y2="44"/><line x1="74" y1="26" x2="106" y2="18"/><line x1="74" y1="38" x2="106" y2="46"/>`,
    regulator: `<rect x="34" y="14" width="52" height="32" rx="3" fill="currentColor" fill-opacity="0.1"/><line x1="10" y1="30" x2="34" y2="30"/><line x1="86" y1="30" x2="110" y2="30"/><line x1="60" y1="46" x2="60" y2="58"/><text x="60" y="34" text-anchor="middle" font-size="11" fill="currentColor" stroke="none" font-family="monospace">VREG</text>`,
    opamp: `<polygon points="30,10 30,54 88,32" fill="currentColor" fill-opacity="0.12"/><line x1="10" y1="22" x2="30" y2="22"/><line x1="10" y1="42" x2="30" y2="42"/><line x1="88" y1="32" x2="110" y2="32"/><text x="38" y="27" font-size="13" fill="currentColor" stroke="none">+</text><text x="38" y="46" font-size="14" fill="currentColor" stroke="none">−</text>`,
    ic: `<rect x="34" y="10" width="52" height="44" rx="4" fill="currentColor" fill-opacity="0.1"/><line x1="18" y1="20" x2="34" y2="20"/><line x1="18" y1="32" x2="34" y2="32"/><line x1="18" y1="44" x2="34" y2="44"/><line x1="86" y1="20" x2="102" y2="20"/><line x1="86" y1="32" x2="102" y2="32"/><line x1="86" y1="44" x2="102" y2="44"/><circle cx="44" cy="20" r="2.2" fill="currentColor"/>`,
    sensor: `<circle cx="60" cy="32" r="20" fill="currentColor" fill-opacity="0.1"/><line x1="14" y1="32" x2="40" y2="32"/><line x1="80" y1="32" x2="106" y2="32"/><path d="M50 38 L58 24 L66 36 L72 26"/>`
  };
  return `<svg ${common}>${shapes[symbol] || shapes.ic}</svg>`;
}
