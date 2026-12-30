/* ELECTROFIX — Devices Encyclopedia (17 categories) & Tools/Equipment Encyclopedia (13 instruments) */
import { DEVICES } from '../data/devices.js';
import { DEVICE_GROUPS } from '../data/categories.js';
import { TOOLS } from '../data/tools.js';
import { isBookmarked, toggleBookmark } from './storage.js';
import { escapeHtml, t, safetyMeta, showToast, renderGallery, bindGalleryLightbox } from './utils.js';

let deviceGroup = 'all';
let deviceSearch = '';

export async function renderDevices(container, { lang, param }) {
  if (param) {
    const dev = DEVICES.find((d) => d.id === param);
    if (dev) {
      await renderDeviceDetail(container, dev, lang);
      return;
    }
  }

  const paint = () => {
    const q = deviceSearch.trim().toLowerCase();
    const list = DEVICES.filter((d) => {
      if (deviceGroup !== 'all' && d.group !== deviceGroup) return false;
      if (!q) return true;
      return d.name.ar.toLowerCase().includes(q) || d.name.en.toLowerCase().includes(q) || d.faults.ar.toLowerCase().includes(q) || d.faults.en.toLowerCase().includes(q);
    });
    const grid = container.querySelector('#devices-grid');
    if (!grid) return;
    if (!list.length) {
      grid.innerHTML = `<div class="empty-state">${lang === 'ar' ? 'لا توجد أجهزة مطابقة.' : 'No matching devices.'}</div>`;
      return;
    }
    grid.innerHTML = list.map((d) => `
      <a href="#devices/${escapeHtml(d.id)}" class="card card-interactive">
        ${d.image ? `<div class="card-media"><img src="${d.image}" alt="${escapeHtml(t(d.name, lang))}" referrerpolicy="no-referrer" /></div>` : ''}
        <div class="meta-line">
          <span>${escapeHtml(t(DEVICE_GROUPS.find((g) => g.id === d.group)?.label || d.group, lang))}</span>
          <span class="sep">·</span>
          <span>${(d.tools || []).length} ${lang === 'ar' ? 'أدوات' : 'tools'}</span>
          <span class="sep">·</span>
          <span>${(d.gallery || []).length} ${lang === 'ar' ? 'صور' : 'photos'}</span>
        </div>
        <h3 class="card-title">${escapeHtml(t(d.name, lang))}</h3>
        <p class="card-desc">${escapeHtml(t(d.subsystems, lang))}</p>
      </a>
    `).join('');
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'موسوعة الأجهزة الإلكترونية' : 'Devices Encyclopedia'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? '17 فئة من الأجهزة الحاسوبية والمرئية والشبكات والطاقة مع المكونات الرئيسية، نقاط القياس، وخطوات الإصلاح وتحذيرات السلامة.' : '17 device categories covering subsystems, common failures, diagnostic points, repair sequences, and safety warnings.'}</p>
      </div>
    </div>

    <div class="filter-bar">
      <div class="segmented">
        ${DEVICE_GROUPS.map((g) => `
          <button type="button" class="seg-btn ${deviceGroup === g.id ? 'is-active' : ''}" data-dgroup="${g.id}">${escapeHtml(t(g.label, lang))}</button>
        `).join('')}
      </div>
      <div style="flex:1;min-width:220px;">
        <input type="search" class="input" id="dev-filter-input" value="${escapeHtml(deviceSearch)}" placeholder="${lang === 'ar' ? 'ابحث باسم الجهاز أو العطل...' : 'Search devices or symptoms...'}" />
      </div>
    </div>

    <div id="devices-grid" class="grid-3"></div>
  `;

  paint();
  container.querySelectorAll('[data-dgroup]').forEach((btn) => {
    btn.addEventListener('click', () => {
      deviceGroup = btn.getAttribute('data-dgroup');
      container.querySelectorAll('[data-dgroup]').forEach((b) => b.classList.toggle('is-active', b === btn));
      paint();
    });
  });
  container.querySelector('#dev-filter-input')?.addEventListener('input', (e) => {
    deviceSearch = e.target.value;
    paint();
  });
}

async function renderDeviceDetail(container, dev, lang) {
  const saved = await isBookmarked(dev.id);
  const sMeta = safetyMeta(dev.safety, lang);
  const relTools = (dev.tools || []).map((id) => TOOLS.find((tl) => tl.id === id)).filter(Boolean);

  container.innerHTML = `
    <div class="detail-back">
      <a href="#devices" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'العودة لموسوعة الأجهزة' : 'Back to Devices'}</a>
    </div>
    <div class="page-header">
      <div>
        <span class="meta-line ltr">${escapeHtml(lang === 'ar' ? dev.name.en : dev.name.ar)}</span>
        <h1 class="page-title">${escapeHtml(t(dev.name, lang))}</h1>
      </div>
      <div class="row-wrap">
        <a href="#diagnostics" class="btn btn-secondary">${lang === 'ar' ? 'فتح التشخيص' : 'Open Diagnostics'}</a>
        <button type="button" class="btn ${saved ? 'btn-primary' : 'btn-secondary'}" id="dev-bookmark-btn">
          ${saved ? (lang === 'ar' ? 'محفوظ' : 'Saved') : (lang === 'ar' ? 'حفظ' : 'Bookmark')}
        </button>
      </div>
    </div>

    <div class="stack">
      <div class="notice ${sMeta.cls}">
        <span class="notice-title">${escapeHtml(sMeta.text)}</span>
        <span>${lang === 'ar' ? 'استشر الدليل الفني الرسمي للموديل للحصول على القيم الدقيقة والمخططات المعتمدة.' : 'Always consult the official service manual for model-specific voltages and schematics.'}</span>
      </div>

      <div class="detail-grid">
        <div class="stack">
          <section class="panel stack-sm">
            <h2 class="section-title">${lang === 'ar' ? 'المكونات الرئيسية وطريقة العمل' : 'Key Subsystems & Operation'}</h2>
            <p>${escapeHtml(t(dev.subsystems, lang))}</p>
            <p class="card-desc">${escapeHtml(t(dev.working, lang))}</p>
          </section>

          <section class="panel stack-sm">
            <h2 class="section-title">${lang === 'ar' ? 'الأعطال الشائعة وطرق القياس' : 'Common Faults & Measurement Points'}</h2>
            <p>${escapeHtml(t(dev.faults, lang))}</p>
            <div class="panel-subtle"><p class="card-desc" style="color:var(--text);">${escapeHtml(t(dev.measurements, lang))}</p></div>
          </section>

          <section class="panel stack-sm">
            <h2 class="section-title">${lang === 'ar' ? 'خطوات الإصلاح المنهجية' : 'Repair Workflow'}</h2>
            <ol class="prose-list">
              ${dev.repairSteps.map((s) => `<li>${escapeHtml(t(s, lang))}</li>`).join('')}
            </ol>
          </section>

          ${renderGallery(dev.gallery, lang, lang === 'ar' ? 'صور توضيحية للأعطال والمكونات الداخلية' : 'Device Visual Reference Gallery')}
        </div>

        <aside class="stack">
          ${dev.image ? `<div class="card-media"><img src="${dev.image}" alt="${escapeHtml(t(dev.name, lang))}" referrerpolicy="no-referrer" /></div>` : ''}
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'الأدوات المطلوبة' : 'Required Tools'}</h3>
            <div class="list-rows">
              ${relTools.map((tl) => `<a href="#tools/${escapeHtml(tl.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(tl.name, lang))}</span></a>`).join('')}
            </div>
          </div>
        </aside>
      </div>
    </div>
  `;

  container.querySelector('#dev-bookmark-btn')?.addEventListener('click', async () => {
    const added = await toggleBookmark({
      id: dev.id,
      type: lang === 'ar' ? 'جهاز' : 'Device',
      route: `#devices/${dev.id}`,
      titleAr: dev.name.ar,
      titleEn: dev.name.en
    });
    showToast(added ? (lang === 'ar' ? 'تم الحفظ.' : 'Saved.') : (lang === 'ar' ? 'تمت الإزالة.' : 'Removed.'), 'ok');
    renderDeviceDetail(container, dev, lang);
  });

  bindGalleryLightbox(container);
}

export async function renderTools(container, { lang, param }) {
  if (param) {
    const tool = TOOLS.find((tl) => tl.id === param);
    if (tool) {
      const sMeta = safetyMeta(tool.safety, lang);
      container.innerHTML = `
        <div class="detail-back"><a href="#tools" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'العودة للأدوات' : 'Back to Tools'}</a></div>
        <div class="page-header">
          <div>
            <span class="meta-line ltr">${escapeHtml(lang === 'ar' ? tool.name.en : tool.name.ar)}</span>
            <h1 class="page-title">${escapeHtml(t(tool.name, lang))}</h1>
          </div>
        </div>
        <div class="detail-grid">
          <div class="stack">
            <div class="notice ${sMeta.cls}"><span class="notice-title">${escapeHtml(sMeta.text)}</span></div>
            <section class="panel stack-sm">
              <h2 class="section-title">${lang === 'ar' ? 'الوظيفة والمواصفات' : 'Purpose & Specifications'}</h2>
              <p>${escapeHtml(t(tool.purpose, lang))}</p>
              <p class="card-desc">${escapeHtml(t(tool.specsNote, lang))}</p>
            </section>
            <section class="panel stack-sm">
              <h2 class="section-title">${lang === 'ar' ? 'إرشادات الاستخدام الصحيح' : 'Proper Operating Guide'}</h2>
              <ol class="prose-list">${tool.usage.map((u) => `<li>${escapeHtml(t(u, lang))}</li>`).join('')}</ol>
            </section>
            <section class="notice notice-warn">
              <span class="notice-title">${lang === 'ar' ? 'أخطاء شائعة يجب تجنبها' : 'Common Mistakes to Avoid'}</span>
              <span>${escapeHtml(t(tool.mistakes, lang))}</span>
            </section>
            ${renderGallery(tool.gallery, lang, lang === 'ar' ? 'صور استخدام الأداة في المختبر' : 'Instrument Bench Gallery')}
          </div>
          <aside>${tool.image ? `<div class="card-media"><img src="${tool.image}" alt="${escapeHtml(t(tool.name, lang))}" referrerpolicy="no-referrer" /></div>` : ''}</aside>
        </div>
      `;
      bindGalleryLightbox(container);
      return;
    }
  }

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'الأدوات ومعدات المختبر' : 'Tools & Lab Equipment'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'دليل عملي لـ 13 جهاز قياس ولحام وإعادة تصنيع SMD مع الأخطاء الشائعة ومتطلبات السلامة.' : 'Practical guide to 13 diagnostic, power, and SMD rework instruments with common pitfalls and safety rules.'}</p>
      </div>
    </div>
    <div class="grid-3">
      ${TOOLS.map((tl) => `
        <a href="#tools/${escapeHtml(tl.id)}" class="card card-interactive">
          ${tl.image ? `<div class="card-media"><img src="${tl.image}" alt="${escapeHtml(t(tl.name, lang))}" referrerpolicy="no-referrer" /></div>` : ''}
          <span class="meta-line">${escapeHtml(tl.category)} <span class="sep">·</span> ${(tl.gallery || []).length} ${lang === 'ar' ? 'صور' : 'photos'}</span>
          <h3 class="card-title">${escapeHtml(t(tl.name, lang))}</h3>
          <p class="card-desc">${escapeHtml(t(tl.purpose, lang))}</p>
        </a>
      `).join('')}
    </div>
  `;
}
