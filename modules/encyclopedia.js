/* ELECTROFIX — Unified Domain Encyclopedia (Fundamentals, Power Electronics, Batteries & Energy) */
import { LESSONS } from '../data/lessons.js';
import { LEVEL_META } from '../data/categories.js';
import { idbGetAll } from './storage.js';
import { escapeHtml, t } from './utils.js';

const DOMAIN_INFO = {
  fundamentals: {
    title: { ar: 'أساسيات الإلكترونيات', en: 'Electronics Fundamentals' },
    subtitle: {
      ar: 'الجهد والتيار والمقاومة والقدرة وقوانين أوم وكيرشوف وAC/DC والتناظرية والرقمية وتحليل الدوائر.',
      en: 'Voltage, current, resistance, power, Ohm and Kirchhoff laws, AC/DC signals, analog/digital, and circuit analysis.'
    },
    image: './assets/images/lab-instruments.jpg'
  },
  power: {
    title: { ar: 'إلكترونيات القدرة ومزودات الطاقة', en: 'Power Electronics & Supplies' },
    subtitle: {
      ar: 'المزودات الخطية وSMPS وFlyback وBuck/Boost وPFC وPWM ودوائر الحماية.',
      en: 'Linear PSUs, SMPS, Flyback, Buck/Boost, active PFC, PWM control, and protection circuits.'
    },
    image: './assets/images/smps-board.jpg',
    tableTitle: { ar: 'مقارنة سريعة بين طوبولوجيات تحويل الطاقة', en: 'Power Topology Comparison (Typical)' },
    table: [
      ['Linear', { ar: 'غير معزول (بدون محول)', en: 'Non-isolated (needs XFMR)' }, '30–60%', { ar: 'ضوضاء منخفضة جداً / تيار محدود', en: 'Ultra-low noise / low power' }],
      ['Buck', { ar: 'غير معزول', en: 'Non-isolated' }, '85–96%', { ar: 'خفض جهد DC-DC عالي الكفاءة', en: 'Efficient DC-DC step-down' }],
      ['Boost', { ar: 'غير معزول', en: 'Non-isolated' }, '82–94%', { ar: 'رفع جهد LED / PFC', en: 'LED drivers / active PFC' }],
      ['Flyback', { ar: 'معزول', en: 'Isolated' }, '78–90%', { ar: 'شواحن وأجهزة < 150W نموذجياً', en: 'Adapters & SMPS < ~150W' }],
      ['Forward', { ar: 'معزول', en: 'Isolated' }, '82–92%', { ar: 'قدرات متوسطة 100–400W', en: 'Mid-power 100–400W' }],
      ['Half / Full Bridge', { ar: 'معزول', en: 'Isolated' }, '88–95%', { ar: 'قدرات عالية / عاكسات صناعية', en: 'High-power / inverters' }]
    ]
  },
  batteries: {
    title: { ar: 'البطاريات وأنظمة الطاقة الاحتياطية', en: 'Batteries & Energy Systems' },
    subtitle: {
      ar: 'كيمياء الخلايا، أنظمة BMS، الشحن واختبار السعة والمقاومة الداخلية، UPS والعاكسات والطاقة الشمسية.',
      en: 'Cell chemistries, BMS protection, CC/CV charging, internal resistance, UPS, inverters, and solar storage.'
    },
    image: './assets/images/battery-bms.jpg',
    tableTitle: { ar: 'جدول الجهود النموذجية للخلايا الشائعة (تختلف حسب المصنّع)', en: 'Typical Nominal Cell Voltages (Check Datasheet)' },
    table: [
      ['Lead-Acid / AGM / Gel', '2.0 V / cell', '2.35–2.45 V', { ar: 'تجنب التفريغ العميق لإطالة العمر', en: 'Limit DoD to preserve cycle life' }],
      ['Lithium-Ion (NMC/LCO)', '3.6–3.7 V', '4.20 V', { ar: 'يتطلب BMS وحماية حرارة إلزامياً', en: 'Requires BMS & thermal cutoff' }],
      ['Li-Po', '3.7 V', '4.20 V', { ar: 'حساس جداً للثقب والانتفاخ', en: 'Never puncture or bend swollen pouch' }],
      ['LiFePO4', '3.2 V', '3.60–3.65 V', { ar: 'ثبات حراري وعمر دورات ممتاز', en: 'High thermal stability & cycle life' }],
      ['NiMH', '1.2 V', '~1.45 V (−ΔV)', { ar: 'لا تشحنه بشاحن ليثيوم أبداً', en: 'Never use a lithium charger' }]
    ]
  }
};

export async function renderEncyclopedia(container, { lang, domain }) {
  const info = DOMAIN_INFO[domain] || DOMAIN_INFO.fundamentals;
  const items = LESSONS.filter((l) => l.domain === domain);
  const progress = await idbGetAll('progress');
  const doneSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));

  container.innerHTML = `
    <div class="stack">
      <section class="hero-split">
        <div class="hero-content">
          <span class="meta-line">${items.length} ${lang === 'ar' ? 'دروس هندسية مفصّلة' : 'in-depth lessons'}</span>
          <h1 class="hero-title">${escapeHtml(t(info.title, lang))}</h1>
          <p class="hero-desc">${escapeHtml(t(info.subtitle, lang))}</p>
          <div class="row-wrap">
            <a href="#lab" class="btn btn-primary">${lang === 'ar' ? 'تطبيق في المختبر التفاعلي' : 'Practice in Lab'}</a>
            <a href="#calculators" class="btn btn-secondary">${lang === 'ar' ? 'الحاسبات المرتبطة' : 'Related Calculators'}</a>
          </div>
        </div>
        <div class="hero-media">
          <img src="${info.image}" alt="${escapeHtml(t(info.title, lang))}" referrerpolicy="no-referrer" />
          <div class="hero-scrim" aria-hidden="true"></div>
        </div>
      </section>

      ${domain === 'power' ? `
        <div class="notice notice-danger">
          <span class="notice-title">${lang === 'ar' ? 'سلامة إلكترونيات القدرة' : 'Power Supply Safety'}</span>
          <span>${lang === 'ar' ? 'الجانب الابتدائي (Hot Side) متصل مباشرة بشبكة AC. استخدم محول عزل أو مجساً تفاضلياً معزولاً وتأكد من تفريغ المكثفات الرئيسية.' : 'SMPS primary circuitry is mains-live. Always bleed bulk capacitors and never clip grounded scope probes to hot nodes.'}</span>
        </div>
      ` : ''}

      ${domain === 'batteries' ? `
        <div class="notice notice-warn">
          <span class="notice-title">${lang === 'ar' ? 'سلامة البطاريات والطاقة الشمسية' : 'Battery & PV DC Safety'}</span>
          <span>${lang === 'ar' ? 'لا تشحن بطارية منتفخة أو دون جهد الأمان الأدنى. ألواح الطاقة الشمسية تبقى حية بجهد DC عالٍ في ضوء الشمس حتى مع فصل الشبكة.' : 'Never charge swollen lithium packs. Solar arrays stay live at hazardous DC voltage in daylight.'}</span>
        </div>
      ` : ''}

      <section class="grid-2">
        ${items.map((les) => {
          const done = doneSet.has(les.id);
          return `
            <a href="#academy/${escapeHtml(les.id)}" class="card card-interactive">
              ${les.image ? `<div class="card-media"><img src="${escapeHtml(les.image)}" alt="${escapeHtml(t(les.title, lang))}" loading="lazy" referrerpolicy="no-referrer" /></div>` : ''}
              <div class="meta-line">
                <span>${escapeHtml(t(LEVEL_META[les.level]?.label || les.level, lang))}</span>
                <span class="sep">·</span>
                <span>${les.durationMin} ${lang === 'ar' ? 'دقيقة' : 'min'}</span>
                <span class="sep">·</span>
                <span>${(les.gallery || []).length} ${lang === 'ar' ? 'صور' : 'photos'}</span>
                ${done ? `<span class="sep">·</span><span style="color:var(--ok);font-weight:600;">${lang === 'ar' ? 'مكتمل' : 'Completed'}</span>` : ''}
              </div>
              <h3 class="card-title">${escapeHtml(t(les.title, lang))}</h3>
              <p class="card-desc">${escapeHtml(t(les.content[0], lang))}</p>
              <div class="formula-bar">${escapeHtml(les.formula)}</div>
            </a>
          `;
        }).join('')}
      </section>

      ${info.table ? `
        <section class="stack-sm">
          <h2 class="section-title">${escapeHtml(t(info.tableTitle, lang))}</h2>
          <div class="table-wrap">
            <table class="data-table">
              <thead>
                <tr>
                  <th>${domain === 'power' ? (lang === 'ar' ? 'البنية' : 'Topology') : (lang === 'ar' ? 'الكيمياء' : 'Chemistry')}</th>
                  <th>${domain === 'power' ? (lang === 'ar' ? 'العزل' : 'Isolation') : (lang === 'ar' ? 'الجهد الاسمي' : 'Nominal')}</th>
                  <th>${domain === 'power' ? (lang === 'ar' ? 'الكفاءة النموذجية' : 'Typical Eff.') : (lang === 'ar' ? 'نهاية الشحن' : 'Full Charge')}</th>
                  <th>${lang === 'ar' ? 'الاستخدام والملاحظات' : 'Typical Notes'}</th>
                </tr>
              </thead>
              <tbody>
                ${info.table.map((row) => `
                  <tr>
                    <td class="mono" style="font-weight:600;">${escapeHtml(row[0])}</td>
                    <td>${escapeHtml(typeof row[1] === 'string' ? row[1] : t(row[1], lang))}</td>
                    <td class="num">${escapeHtml(row[2])}</td>
                    <td>${escapeHtml(t(row[3], lang))}</td>
                  </tr>
                `).join('')}
              </tbody>
            </table>
          </div>
        </section>
      ` : ''}
    </div>
  `;
}
