/* ELECTROFIX — Schematics Library & IEC Symbols Reference (Inline Educational SVGs) */
import { SCHEMATICS_CATALOG } from '../data/references.js';
import { COMPONENTS } from '../data/components.js';
import { escapeHtml, t, renderComponentSymbol, safetyMeta } from './utils.js';

let activeCat = 'all';
let zoom = 1;

function getSchematicSvg(id) {
  const s = (inner) => `<svg viewBox="0 0 720 300" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" style="color:var(--text);">${inner}</svg>`;
  switch (id) {
    case 'sch-linear-psu':
      return s(`
        <text x="20" y="34" fill="var(--text-muted)" stroke="none" font-size="13" font-family="monospace">AC Mains</text>
        <line x1="20" y1="90" x2="90" y2="90"/><line x1="20" y1="190" x2="90" y2="190"/>
        <path d="M90 90 A14 12 0 0 1 90 114 A14 12 0 0 1 90 138 A14 12 0 0 1 90 162 A14 12 0 0 1 90 190"/>
        <line x1="118" y1="84" x2="118" y2="196" stroke="var(--accent)"/><line x1="128" y1="84" x2="128" y2="196" stroke="var(--accent)"/>
        <path d="M156 90 A14 12 0 0 0 156 114 A14 12 0 0 0 156 138 A14 12 0 0 0 156 162 A14 12 0 0 0 156 190"/>
        <line x1="156" y1="90" x2="215" y2="90"/><line x1="156" y1="190" x2="215" y2="190"/>
        <rect x="215" y="96" width="90" height="88" rx="6" fill="var(--bg-panel)"/>
        <text x="260" y="145" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="13" font-family="monospace">Bridge</text>
        <line x1="305" y1="110" x2="660" y2="110"/><line x1="305" y1="170" x2="660" y2="170"/>
        <line x1="365" y1="110" x2="365" y2="132"/><line x1="348" y1="132" x2="382" y2="132"/><line x1="348" y1="146" x2="382" y2="146"/><line x1="365" y1="146" x2="365" y2="170"/>
        <text x="365" y="200" text-anchor="middle" fill="var(--text-muted)" stroke="none" font-size="12" font-family="monospace">C_bulk</text>
        <rect x="445" y="84" width="110" height="52" rx="6" fill="var(--bg-panel)" stroke="var(--accent)"/>
        <text x="500" y="114" text-anchor="middle" fill="var(--text)" stroke="none" font-size="13" font-family="monospace">Linear VREG</text>
        <line x1="500" y1="136" x2="500" y2="170"/>
        <text x="630" y="96" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">+Vout</text>
        <text x="630" y="196" fill="var(--text-muted)" stroke="none" font-size="13" font-family="monospace">GND</text>
      `);
    case 'sch-flyback-smps':
      return s(`
        <rect x="18" y="24" width="320" height="252" rx="8" stroke="var(--danger)" stroke-dasharray="6 5" fill="var(--danger-soft)"/>
        <text x="34" y="48" fill="var(--danger)" stroke="none" font-size="13" font-family="monospace">HOT PRIMARY (Mains Live)</text>
        <rect x="382" y="24" width="320" height="252" rx="8" stroke="var(--ok)" stroke-dasharray="6 5" fill="var(--ok-soft)"/>
        <text x="400" y="48" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">ISOLATED SECONDARY</text>
        <rect x="40" y="84" width="84" height="54" rx="5" fill="var(--bg-elevated)"/><text x="82" y="116" text-anchor="middle" fill="var(--text)" stroke="none" font-size="12" font-family="monospace">Rectifier</text>
        <rect x="155" y="176" width="94" height="46" rx="5" fill="var(--bg-elevated)" stroke="var(--accent)"/><text x="202" y="204" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="12" font-family="monospace">PWM IC</text>
        <rect x="230" y="84" width="76" height="54" rx="5" fill="var(--bg-elevated)" stroke="var(--warn)"/><text x="268" y="116" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="12" font-family="monospace">MOSFET</text>
        <rect x="330" y="76" width="60" height="104" rx="4" fill="var(--bg-elevated)" stroke="var(--accent)"/><text x="360" y="132" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="11" font-family="monospace">T1</text>
        <rect x="328" y="198" width="64" height="44" rx="4" fill="var(--bg-elevated)" stroke="var(--ok)"/><text x="360" y="224" text-anchor="middle" fill="var(--ok)" stroke="none" font-size="11" font-family="monospace">OPTO</text>
        <rect x="440" y="84" width="94" height="54" rx="5" fill="var(--bg-elevated)"/><text x="487" y="116" text-anchor="middle" fill="var(--text)" stroke="none" font-size="12" font-family="monospace">Schottky</text>
        <rect x="570" y="84" width="94" height="54" rx="5" fill="var(--bg-elevated)" stroke="var(--ok)"/><text x="617" y="116" text-anchor="middle" fill="var(--ok)" stroke="none" font-size="12" font-family="monospace">Output +V</text>
        <rect x="460" y="198" width="130" height="44" rx="5" fill="var(--bg-elevated)"/><text x="525" y="224" text-anchor="middle" fill="var(--text)" stroke="none" font-size="12" font-family="monospace">Vref Feedback</text>
        <line x1="124" y1="111" x2="230" y2="111"/><line x1="306" y1="111" x2="330" y2="111"/>
        <line x1="390" y1="111" x2="440" y2="111"/><line x1="534" y1="111" x2="570" y2="111"/>
        <line x1="202" y1="176" x2="268" y2="138"/><line x1="460" y1="220" x2="392" y2="220"/><line x1="328" y1="220" x2="249" y2="205"/>
        <line x1="617" y1="138" x2="560" y2="198"/>
      `);
    case 'sch-buck-converter':
      return s(`
        <line x1="40" y1="100" x2="180" y2="100"/><text x="36" y="86" fill="var(--accent)" stroke="none" font-size="14" font-family="monospace">+Vin</text>
        <rect x="180" y="76" width="98" height="48" rx="6" fill="var(--bg-panel)" stroke="var(--warn)"/>
        <text x="229" y="105" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="13" font-family="monospace">Switch Q1</text>
        <line x1="278" y1="100" x2="390" y2="100"/>
        <line x1="330" y1="100" x2="330" y2="210"/>
        <polygon points="315,170 345,170 330,142" fill="var(--accent)" fill-opacity="0.2" stroke="var(--accent)"/>
        <line x1="312" y1="142" x2="348" y2="142" stroke="var(--accent)"/>
        <text x="275" y="162" fill="var(--text-muted)" stroke="none" font-size="12" font-family="monospace">Schottky</text>
        <path d="M390 100 A14 14 0 0 1 418 100 A14 14 0 0 1 446 100 A14 14 0 0 1 474 100 A14 14 0 0 1 502 100" stroke="var(--ok)"/>
        <text x="446" y="76" text-anchor="middle" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Inductor L</text>
        <line x1="502" y1="100" x2="660" y2="100"/><text x="615" y="86" fill="var(--ok)" stroke="none" font-size="14" font-family="monospace">+Vout</text>
        <line x1="560" y1="100" x2="560" y2="142"/><line x1="540" y1="142" x2="580" y2="142"/><line x1="540" y1="158" x2="580" y2="158"/><line x1="560" y1="158" x2="560" y2="210"/>
        <line x1="40" y1="210" x2="660" y2="210"/>
      `);
    case 'sch-liion-charger':
      return s(`
        <rect x="40" y="96" width="110" height="72" rx="6" fill="var(--bg-panel)"/><text x="95" y="136" text-anchor="middle" fill="var(--text)" stroke="none" font-size="13" font-family="monospace">5V USB In</text>
        <rect x="210" y="76" width="160" height="112" rx="8" fill="var(--bg-panel)" stroke="var(--accent)"/>
        <text x="290" y="124" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="14" font-family="monospace">CC / CV</text>
        <text x="290" y="148" text-anchor="middle" fill="var(--text-muted)" stroke="none" font-size="11" font-family="monospace">Charger Controller</text>
        <rect x="435" y="96" width="110" height="72" rx="6" fill="var(--bg-panel)" stroke="var(--warn)"/><text x="490" y="136" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="13" font-family="monospace">BMS Protect</text>
        <rect x="590" y="96" width="90" height="72" rx="6" fill="var(--ok-soft)" stroke="var(--ok)"/><text x="635" y="136" text-anchor="middle" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Li-Ion</text>
        <line x1="150" y1="132" x2="210" y2="132"/><line x1="370" y1="132" x2="435" y2="132"/><line x1="545" y1="132" x2="590" y2="132"/>
        <text x="490" y="216" text-anchor="middle" fill="var(--text-muted)" stroke="none" font-size="12" font-family="monospace">NTC Thermistor Cutoff + Overvoltage / Undervoltage Protection</text>
      `);
    case 'sch-protection-stage':
      return s(`
        <line x1="40" y1="110" x2="130" y2="110"/><rect x="130" y="92" width="90" height="36" rx="18" fill="var(--bg-panel)" stroke="var(--warn)"/><text x="175" y="115" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="13" font-family="monospace">FUSE</text>
        <line x1="220" y1="110" x2="360" y2="110"/><line x1="295" y1="110" x2="295" y2="210"/><rect x="275" y="140" width="40" height="44" fill="var(--bg-panel)" stroke="var(--accent)"/><text x="330" y="166" fill="var(--accent)" stroke="none" font-size="12" font-family="monospace">TVS</text>
        <rect x="360" y="84" width="150" height="52" rx="6" fill="var(--bg-panel)" stroke="var(--ok)"/><text x="435" y="115" text-anchor="middle" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Reverse Guard FET</text>
        <line x1="510" y1="110" x2="660" y2="110"/><line x1="40" y1="210" x2="660" y2="210"/>
        <text x="615" y="94" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Protected +V</text>
      `);
    case 'sch-opamp-noninv':
      return s(`
        <line x1="80" y1="110" x2="240" y2="110"/><text x="42" y="115" fill="var(--accent)" stroke="none" font-size="14" font-family="monospace">Vin</text>
        <polygon points="240,70 240,190 420,130" fill="var(--bg-panel)" stroke="var(--accent)"/>
        <text x="260" y="116" fill="var(--text)" stroke="none" font-size="18">+</text><text x="260" y="162" fill="var(--text)" stroke="none" font-size="20">−</text>
        <line x1="420" y1="130" x2="620" y2="130"/><text x="630" y="135" fill="var(--ok)" stroke="none" font-size="14" font-family="monospace">Vout</text>
        <polyline points="240,156 190,156 190,235 470,235 470,130"/>
        <rect x="290" y="218" width="90" height="34" fill="var(--bg-panel)" stroke="var(--warn)"/><text x="335" y="240" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="13" font-family="monospace">Rf</text>
        <rect x="140" y="185" width="34" height="50" fill="var(--bg-panel)" stroke="var(--ok)"/><text x="112" y="215" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Rin</text>
        <line x1="157" y1="235" x2="157" y2="270"/><line x1="190" y1="235" x2="157" y2="235"/><line x1="138" y1="270" x2="176" y2="270"/>
      `);
    case 'sch-sr-latch':
      return s(`
        <rect x="220" y="64" width="160" height="64" rx="14" fill="var(--bg-panel)" stroke="var(--accent)"/><text x="300" y="102" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="15" font-family="monospace">NOR 1</text>
        <rect x="220" y="176" width="160" height="64" rx="14" fill="var(--bg-panel)" stroke="var(--accent)"/><text x="300" y="214" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="15" font-family="monospace">NOR 2</text>
        <line x1="100" y1="84" x2="220" y2="84"/><text x="64" y="88" fill="var(--text)" stroke="none" font-size="14" font-family="monospace">R</text>
        <line x1="100" y1="224" x2="220" y2="224"/><text x="64" y="228" fill="var(--text)" stroke="none" font-size="14" font-family="monospace">S</text>
        <line x1="380" y1="96" x2="580" y2="96"/><text x="595" y="102" fill="var(--ok)" stroke="none" font-size="14" font-family="monospace">Q</text>
        <line x1="380" y1="208" x2="580" y2="208"/><text x="595" y="214" fill="var(--warn)" stroke="none" font-size="14" font-family="monospace">Q̅</text>
        <polyline points="460,96 460,152 170,152 170,192 220,192" stroke="var(--ok)"/>
        <polyline points="490,208 490,164 150,164 150,112 220,112" stroke="var(--warn)"/>
      `);
    default:
      return s(`
        <line x1="40" y1="90" x2="150" y2="90"/><line x1="40" y1="190" x2="150" y2="190"/>
        <rect x="150" y="70" width="140" height="140" rx="10" fill="var(--bg-panel)" stroke="var(--accent)"/>
        <text x="220" y="146" text-anchor="middle" fill="var(--accent)" stroke="none" font-size="14" font-family="monospace">Full-Wave Bridge</text>
        <line x1="290" y1="100" x2="640" y2="100"/><line x1="290" y1="180" x2="640" y2="180"/>
        <rect x="350" y="120" width="18" height="40" fill="var(--ok)"/><rect x="520" y="120" width="18" height="40" fill="var(--ok)"/>
        <rect x="410" y="80" width="80" height="40" rx="5" fill="var(--bg-panel)" stroke="var(--warn)"/><text x="450" y="105" text-anchor="middle" fill="var(--warn)" stroke="none" font-size="12" font-family="monospace">Choke L</text>
        <text x="580" y="86" fill="var(--ok)" stroke="none" font-size="13" font-family="monospace">Filtered DC</text>
      `);
  }
}

export function renderSchematics(container, { lang, param }) {
  if (param) {
    const sch = SCHEMATICS_CATALOG.find((s) => s.id === param);
    if (sch) {
      zoom = 1;
      const sMeta = safetyMeta(sch.safety, lang);
      container.innerHTML = `
        <div class="detail-back"><a href="#schematics" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'العودة لمكتبة المخططات' : 'Back to Schematics'}</a></div>
        <div class="page-header">
          <div>
            <h1 class="page-title">${escapeHtml(t(sch.title, lang))}</h1>
            <p class="page-subtitle">${escapeHtml(t(sch.description, lang))}</p>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-secondary btn-sm" id="sch-z-out">−</button>
            <button type="button" class="btn btn-secondary btn-sm" id="sch-z-reset">100%</button>
            <button type="button" class="btn btn-secondary btn-sm" id="sch-z-in">+</button>
          </div>
        </div>
        <div class="stack">
          <div class="schematic-viewport">
            <div class="schematic-svg-wrap" id="sch-wrap">${getSchematicSvg(sch.id)}</div>
          </div>
          <div class="notice ${sMeta.cls}">
            <span class="notice-title">${escapeHtml(sMeta.text)}</span>
            <span>${escapeHtml(t(sch.attributionNote, lang))}</span>
          </div>
        </div>
      `;
      const applyZ = () => {
        const w = container.querySelector('#sch-wrap');
        if (w) w.style.transform = `scale(${zoom})`;
      };
      container.querySelector('#sch-z-in')?.addEventListener('click', () => { zoom = Math.min(2, +(zoom + 0.2).toFixed(2)); applyZ(); });
      container.querySelector('#sch-z-out')?.addEventListener('click', () => { zoom = Math.max(0.6, +(zoom - 0.2).toFixed(2)); applyZ(); });
      container.querySelector('#sch-z-reset')?.addEventListener('click', () => { zoom = 1; applyZ(); });
      return;
    }
  }

  const cats = [
    { id: 'all', l: { ar: 'الكل', en: 'All' } },
    { id: 'power', l: { ar: 'طاقة وSMPS', en: 'Power & SMPS' } },
    { id: 'charging', l: { ar: 'شحن وبطاريات', en: 'Charging' } },
    { id: 'protection', l: { ar: 'حماية', en: 'Protection' } },
    { id: 'amplifiers', l: { ar: 'مكبرات', en: 'Amplifiers' } },
    { id: 'logic', l: { ar: 'منطق رقمي', en: 'Logic' } }
  ];

  const paint = () => {
    const grid = container.querySelector('#sch-grid');
    if (!grid) return;
    const list = SCHEMATICS_CATALOG.filter((s) => activeCat === 'all' || s.category === activeCat);
    grid.innerHTML = list.map((s) => `
      <a href="#schematics/${escapeHtml(s.id)}" class="card card-interactive">
        <div class="stage-canvas" style="padding:10px;">${getSchematicSvg(s.id)}</div>
        <h3 class="card-title">${escapeHtml(t(s.title, lang))}</h3>
        <p class="card-desc">${escapeHtml(t(s.description, lang))}</p>
      </a>
    `).join('');
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'مكتبة المخططات والرموز القياسية' : 'Schematics & Electronic Symbols Library'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'مخططات SVG تعليمية عامة عالية الدقة مع ملاحظات إسناد واضحة — غير منسوبة لأجهزة تجارية دون مصدر.' : 'Clean inline SVG educational topologies with explicit attribution notes, plus standard IEC-inspired symbols.'}</p>
      </div>
    </div>

    <div class="stack">
      <div class="segmented">
        ${cats.map((c) => `<button type="button" class="seg-btn ${activeCat === c.id ? 'is-active' : ''}" data-sc="${c.id}">${escapeHtml(t(c.l, lang))}</button>`).join('')}
      </div>
      <div id="sch-grid" class="grid-2"></div>

      <section class="stack-sm">
        <h2 class="section-title">${lang === 'ar' ? 'مرجع الرموز الإلكترونية القياسية (قابلة للنقر)' : 'Interactive Electronic Symbols Chart'}</h2>
        <div class="grid-4">
          ${COMPONENTS.slice(0, 16).map((c) => `
            <a href="#components/${escapeHtml(c.id)}" class="card card-interactive" style="padding:14px;align-items:center;text-align:center;">
              <div style="color:var(--accent);">${renderComponentSymbol(c.symbol, 96)}</div>
              <span class="mono" style="font-size:0.78rem;color:var(--text-muted);">${escapeHtml(c.designator)}</span>
              <span style="font-size:0.84rem;font-weight:600;">${escapeHtml(t(c.name, lang))}</span>
            </a>
          `).join('')}
        </div>
      </section>
    </div>
  `;
  paint();
  container.querySelectorAll('[data-sc]').forEach((b) => b.addEventListener('click', () => {
    activeCat = b.getAttribute('data-sc');
    container.querySelectorAll('[data-sc]').forEach((x) => x.classList.toggle('is-active', x === b));
    paint();
  }));
}
