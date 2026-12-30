/* ELECTROFIX — Interactive Circuit Lab (13 Live Simulations with Animated SVG Waveforms) */
import { escapeHtml, fmtFixed, formatNum, t } from './utils.js';

const LABS = [
  { id: 'ohm', name: { ar: '1. قانون أوم وتدفق التيار', en: '1. Ohm’s Law Circuit' } },
  { id: 'series', name: { ar: '2. دوائر التوالي', en: '2. Series Circuits' } },
  { id: 'parallel', name: { ar: '3. دوائر التوازي', en: '3. Parallel Circuits' } },
  { id: 'divider', name: { ar: '4. مقسم الجهد والحمل', en: '4. Voltage Divider' } },
  { id: 'led', name: { ar: '5. دائرة LED وحماية التيار', en: '5. LED Circuit' } },
  { id: 'rectifier', name: { ar: '6. التقويم (نصف / كامل الموجة)', en: '6. Rectifiers' } },
  { id: 'filter', name: { ar: '7. مرشح RC واستجابة التردد', en: '7. RC Filters (Bode)' } },
  { id: 'rlc', name: { ar: '8. RC / RL / RLC والرنين', en: '8. RC / RL / RLC Transient' } },
  { id: 'bjt', name: { ar: '9. مفتاح الترانزستور BJT', en: '9. BJT Switch' } },
  { id: 'mosfet', name: { ar: '10. قيادة بوابة MOSFET', en: '10. MOSFET Gate Drive' } },
  { id: 'pwm', name: { ar: '11. راسم إشارة PWM', en: '11. PWM Signal Generator' } },
  { id: 'buckboost', name: { ar: '12. محول Buck / Boost', en: '12. Buck / Boost Stage' } },
  { id: 'logic', name: { ar: '13. مختبر البوابات المنطقية', en: '13. Logic Gates Truth Lab' } }
];

let activeLab = 'ohm';

export function renderInteractiveLab(container, { lang }) {
  const mount = () => {
    const stage = container.querySelector('#lab-stage');
    if (!stage) return;
    switch (activeLab) {
      case 'ohm': labOhm(stage, lang); break;
      case 'series': labSeries(stage, lang); break;
      case 'parallel': labParallel(stage, lang); break;
      case 'divider': labDivider(stage, lang); break;
      case 'led': labLed(stage, lang); break;
      case 'rectifier': labRectifier(stage, lang); break;
      case 'filter': labFilter(stage, lang); break;
      case 'rlc': labRlc(stage, lang); break;
      case 'bjt': labBjt(stage, lang); break;
      case 'mosfet': labMosfet(stage, lang); break;
      case 'pwm': labPwm(stage, lang); break;
      case 'buckboost': labBuckBoost(stage, lang); break;
      case 'logic': labLogic(stage, lang); break;
      default: labOhm(stage, lang);
    }
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'المختبر التفاعلي للدوائر' : 'Interactive Circuit Lab'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? '13 محاكاة حية — غيّر القيم بالمنزلقات وشاهد استجابة التيار والجهد والموجات لحظياً.' : '13 live simulations — adjust parameters to watch current flow, voltages, and waveforms update in real time.'}</p>
      </div>
    </div>

    <div class="console-split">
      <aside class="panel stack-sm" style="max-height:74vh;overflow-y:auto;">
        ${LABS.map((lb) => `
          <button type="button" class="sidenav-link ${lb.id === activeLab ? 'is-active' : ''}" data-lab="${lb.id}" style="border:none;width:100%;text-align:start;cursor:pointer;background:${lb.id === activeLab ? 'var(--accent-soft)' : 'transparent'};">
            <span>${escapeHtml(t(lb.name, lang))}</span>
          </button>
        `).join('')}
      </aside>
      <div id="lab-stage"></div>
    </div>
  `;

  mount();
  container.querySelectorAll('[data-lab]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLab = btn.getAttribute('data-lab');
      container.querySelectorAll('[data-lab]').forEach((b) => {
        const isOn = b.getAttribute('data-lab') === activeLab;
        b.classList.toggle('is-active', isOn);
        b.style.background = isOn ? 'var(--accent-soft)' : 'transparent';
      });
      mount();
    });
  });
}

function sliderRow(id, label, min, max, step, val, unit) {
  return `
    <div class="field">
      <label class="field-label" for="${id}"><span>${label}</span><span class="mono" id="${id}-lbl">${val} ${unit}</span></label>
      <input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}" />
    </div>`;
}

function labShell(stage, title, controlsHtml) {
  stage.innerHTML = `
    <div class="stack">
      <div class="stage-canvas" id="lab-svg-box"></div>
      <div class="panel stack-sm">
        <h2 class="section-title">${title}</h2>
        <div class="grid-2">${controlsHtml}</div>
        <div class="result-grid" id="lab-readouts"></div>
      </div>
    </div>`;
}

function labOhm(stage, lang) {
  labShell(stage, lang === 'ar' ? 'قانون أوم وسرعة تدفق التيار' : 'Ohm’s Law & Current Flow',
    sliderRow('lo-v', 'V', 1, 30, 0.5, 12, 'V') + sliderRow('lo-r', 'R', 10, 1000, 10, 100, 'Ω'));
  const draw = () => {
    const v = parseFloat(stage.querySelector('#lo-v').value);
    const r = parseFloat(stage.querySelector('#lo-r').value);
    const i = v / r, p = v * i;
    stage.querySelector('#lo-v-lbl').textContent = `${v} V`;
    stage.querySelector('#lo-r-lbl').textContent = `${r} Ω`;
    const dur = Math.max(0.25, Math.min(3.5, 0.25 / Math.max(0.01, i)));
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 560 220" aria-label="Ohm circuit">
        <rect x="80" y="38" width="400" height="144" rx="10" fill="none" stroke="var(--border-strong)" stroke-width="4"/>
        <rect x="80" y="38" width="400" height="144" rx="10" fill="none" stroke="var(--accent)" stroke-width="3" class="wire-flow" style="--flow-duration:${dur}s"/>
        <rect x="52" y="88" width="56" height="44" rx="6" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2.5"/>
        <text x="80" y="114" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="14">${v}V</text>
        <rect x="230" y="160" width="100" height="44" rx="6" fill="var(--bg-elevated)" stroke="var(--warn)" stroke-width="2.5"/>
        <text x="280" y="187" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="14">R = ${r}Ω</text>
        <text x="280" y="28" text-anchor="middle" fill="var(--accent)" font-family="monospace" font-size="15">I = ${formatNum(i, 2)}A  →</text>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Current I = V / R</span><span class="result-value">${formatNum(i, 3)}A</span></div>
      <div class="result-box"><span class="result-label">Power P = V × I</span><span class="result-value">${formatNum(p, 3)}W</span></div>
      <div class="result-box"><span class="result-label">Thermal Note</span><span class="result-value" style="color:${p > 2 ? 'var(--danger)' : 'var(--ok)'};">${p > 2 ? 'High' : 'Safe'}</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labSeries(stage, lang) {
  labShell(stage, lang === 'ar' ? 'توزيع الجهد في دائرة توالي' : 'Series Voltage Drops',
    sliderRow('ls-v', 'Vs', 3, 24, 1, 12, 'V') + sliderRow('ls-r1', 'R1', 100, 1000, 50, 200, 'Ω') +
    sliderRow('ls-r2', 'R2', 100, 1000, 50, 300, 'Ω') + sliderRow('ls-r3', 'R3', 100, 1000, 50, 500, 'Ω'));
  const draw = () => {
    const v = +stage.querySelector('#ls-v').value, r1 = +stage.querySelector('#ls-r1').value, r2 = +stage.querySelector('#ls-r2').value, r3 = +stage.querySelector('#ls-r3').value;
    const rt = r1 + r2 + r3, i = v / rt;
    stage.querySelector('#ls-v-lbl').textContent = `${v} V`;
    stage.querySelector('#ls-r1-lbl').textContent = `${r1} Ω`;
    stage.querySelector('#ls-r2-lbl').textContent = `${r2} Ω`;
    stage.querySelector('#ls-r3-lbl').textContent = `${r3} Ω`;
    const bar = (val, label, col) => {
      const w = Math.max(4, (val / v) * 380);
      return `<div style="display:flex;align-items:center;gap:12px;"><span class="mono" style="width:76px;font-size:0.82rem;">${label}</span><div style="flex:1;height:20px;background:var(--bg-panel);border-radius:4px;overflow:hidden;"><div style="width:${(w / 380) * 100}%;height:100%;background:${col};"></div></div><span class="mono" style="width:70px;text-align:end;">${fmtFixed(val, 2)}V</span></div>`;
    };
    stage.querySelector('#lab-svg-box').innerHTML = `<div class="stack-sm">${bar(i * r1, 'V(R1)', 'var(--accent)')}${bar(i * r2, 'V(R2)', 'var(--warn)')}${bar(i * r3, 'V(R3)', 'var(--ok)')}</div>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Total R</span><span class="result-value">${rt} Ω</span></div>
      <div class="result-box"><span class="result-label">Series I</span><span class="result-value">${formatNum(i, 2)}A</span></div>
      <div class="result-box"><span class="result-label">KVL Sum</span><span class="result-value">${fmtFixed(i * r1 + i * r2 + i * r3, 2)} V</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labParallel(stage, lang) {
  labShell(stage, lang === 'ar' ? 'توزيع التيارات على التوازي' : 'Parallel Branch Currents',
    sliderRow('lp-v', 'Vs', 3, 24, 1, 12, 'V') + sliderRow('lp-r1', 'R1', 50, 1000, 50, 200, 'Ω') +
    sliderRow('lp-r2', 'R2', 50, 1000, 50, 400, 'Ω'));
  const draw = () => {
    const v = +stage.querySelector('#lp-v').value, r1 = +stage.querySelector('#lp-r1').value, r2 = +stage.querySelector('#lp-r2').value;
    const i1 = v / r1, i2 = v / r2, it = i1 + i2, req = (r1 * r2) / (r1 + r2);
    stage.querySelector('#lp-v-lbl').textContent = `${v} V`;
    stage.querySelector('#lp-r1-lbl').textContent = `${r1} Ω`;
    stage.querySelector('#lp-r2-lbl').textContent = `${r2} Ω`;
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 560 210">
        <line x1="60" y1="40" x2="480" y2="40" stroke="var(--accent)" stroke-width="3"/>
        <line x1="60" y1="170" x2="480" y2="170" stroke="var(--border-strong)" stroke-width="3"/>
        <line x1="60" y1="40" x2="60" y2="170" stroke="var(--accent)" stroke-width="3"/>
        <rect x="34" y="84" width="52" height="42" rx="6" fill="var(--bg-elevated)" stroke="var(--accent)" stroke-width="2"/>
        <text x="60" y="110" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="13">${v}V</text>
        <line x1="250" y1="40" x2="250" y2="170" stroke="var(--warn)" stroke-width="3"/>
        <rect x="218" y="82" width="64" height="46" rx="6" fill="var(--bg-elevated)" stroke="var(--warn)" stroke-width="2"/>
        <text x="250" y="103" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="11">R1 ${r1}Ω</text>
        <text x="250" y="120" text-anchor="middle" fill="var(--warn)" font-family="monospace" font-size="11">${formatNum(i1, 1)}A</text>
        <line x1="420" y1="40" x2="420" y2="170" stroke="var(--ok)" stroke-width="3"/>
        <rect x="388" y="82" width="64" height="46" rx="6" fill="var(--bg-elevated)" stroke="var(--ok)" stroke-width="2"/>
        <text x="420" y="103" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="11">R2 ${r2}Ω</text>
        <text x="420" y="120" text-anchor="middle" fill="var(--ok)" font-family="monospace" font-size="11">${formatNum(i2, 1)}A</text>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Req</span><span class="result-value">${fmtFixed(req, 1)} Ω</span></div>
      <div class="result-box"><span class="result-label">I Total (KCL)</span><span class="result-value">${formatNum(it, 2)}A</span></div>
      <div class="result-box"><span class="result-label">Total Power</span><span class="result-value">${fmtFixed(v * it, 2)} W</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labDivider(stage, lang) {
  labShell(stage, lang === 'ar' ? 'تأثير الحمل على مقسم الجهد' : 'Loaded vs Unloaded Voltage Divider',
    sliderRow('ld-vin', 'Vin', 5, 24, 1, 12, 'V') + sliderRow('ld-r1', 'R1', 1, 20, 1, 10, 'kΩ') +
    sliderRow('ld-r2', 'R2', 1, 20, 1, 10, 'kΩ') + sliderRow('ld-rl', 'Load RL', 1, 100, 1, 10, 'kΩ'));
  const draw = () => {
    const vin = +stage.querySelector('#ld-vin').value, r1 = +stage.querySelector('#ld-r1').value, r2 = +stage.querySelector('#ld-r2').value, rl = +stage.querySelector('#ld-rl').value;
    stage.querySelector('#ld-vin-lbl').textContent = `${vin} V`;
    stage.querySelector('#ld-r1-lbl').textContent = `${r1} kΩ`;
    stage.querySelector('#ld-r2-lbl').textContent = `${r2} kΩ`;
    stage.querySelector('#ld-rl-lbl').textContent = `${rl} kΩ`;
    const vu = vin * (r2 / (r1 + r2));
    const re = (r2 * rl) / (r2 + rl);
    const vl = vin * (re / (r1 + re));
    stage.querySelector('#lab-svg-box').innerHTML = `
      <div class="stack-sm">
        <div class="meta-line">Unloaded Vout: <bdi class="mono">${fmtFixed(vu, 2)} V</bdi> · Loaded Vout: <bdi class="mono">${fmtFixed(vl, 2)} V</bdi> · Sag: <bdi class="mono">${fmtFixed(((vu - vl) / vu) * 100, 1)}%</bdi></div>
        <div class="progress-track" style="height:18px;"><div class="progress-fill" style="width:${(vu / vin) * 100}%;opacity:0.45;"></div></div>
        <div class="progress-track" style="height:18px;"><div class="progress-fill" style="width:${(vl / vin) * 100}%;background:var(--warn);"></div></div>
      </div>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Unloaded Vout</span><span class="result-value">${fmtFixed(vu, 2)} V</span></div>
      <div class="result-box"><span class="result-label">Loaded Vout</span><span class="result-value">${fmtFixed(vl, 2)} V</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labLed(stage, lang) {
  labShell(stage, lang === 'ar' ? 'دائرة حماية LED ومراقبة شدة التيار' : 'LED Current Limiter Lab',
    sliderRow('ll-vs', 'Vs', 3, 24, 0.5, 9, 'V') + sliderRow('ll-vf', 'Vf', 1.8, 3.6, 0.1, 2.0, 'V') +
    sliderRow('ll-r', 'R', 50, 1000, 10, 470, 'Ω'));
  const draw = () => {
    const vs = +stage.querySelector('#ll-vs').value, vf = +stage.querySelector('#ll-vf').value, r = +stage.querySelector('#ll-r').value;
    stage.querySelector('#ll-vs-lbl').textContent = `${vs} V`;
    stage.querySelector('#ll-vf-lbl').textContent = `${vf} V`;
    stage.querySelector('#ll-r-lbl').textContent = `${r} Ω`;
    const iMa = vs > vf ? ((vs - vf) / r) * 1000 : 0;
    const status = iMa === 0 ? 'OFF' : iMa > 25 ? 'OVERCURRENT' : 'SAFE';
    const col = status === 'OVERCURRENT' ? 'var(--danger)' : status === 'SAFE' ? 'var(--ok)' : 'var(--text-muted)';
    const glow = Math.min(1, iMa / 20);
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 420 130">
        <line x1="30" y1="65" x2="390" y2="65" stroke="var(--border-strong)" stroke-width="3"/>
        <circle cx="290" cy="65" r="${20 + glow * 16}" fill="${col}" opacity="${0.15 + glow * 0.45}"/>
        <circle cx="290" cy="65" r="14" fill="${col}"/>
        <rect x="120" y="45" width="90" height="40" rx="6" fill="var(--bg-elevated)" stroke="var(--warn)" stroke-width="2"/>
        <text x="165" y="70" text-anchor="middle" fill="var(--text)" font-family="monospace" font-size="13">${r}Ω</text>
        <text x="290" y="114" text-anchor="middle" fill="${col}" font-family="monospace" font-size="13">${status}</text>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">LED Current</span><span class="result-value">${fmtFixed(iMa, 1)} mA</span></div>
      <div class="result-box"><span class="result-label">Status</span><span class="result-value" style="color:${col};">${status}</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labRectifier(stage, lang) {
  let mode = 'full';
  stage.innerHTML = `
    <div class="stack">
      <div class="stage-canvas" id="lab-svg-box"></div>
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${lang === 'ar' ? 'راسم إشارة دوائر التقويم' : 'Rectifier Oscilloscope View'}</h2>
          <div class="segmented">
            <button type="button" class="seg-btn" data-rm="half">${lang === 'ar' ? 'نصف موجة' : 'Half-Wave'}</button>
            <button type="button" class="seg-btn is-active" data-rm="full">${lang === 'ar' ? 'كامل الموجة (قنطرة)' : 'Full-Wave Bridge'}</button>
          </div>
        </div>
        ${sliderRow('lr-vrms', 'Vrms', 6, 30, 1, 12, 'V') + sliderRow('lr-c', 'Filter C', 0, 2200, 100, 0, 'µF')}
        <div class="result-grid" id="lab-readouts"></div>
      </div>
    </div>`;
  const draw = () => {
    const vrms = +stage.querySelector('#lr-vrms').value, cuf = +stage.querySelector('#lr-c').value;
    stage.querySelector('#lr-vrms-lbl').textContent = `${vrms} V`;
    stage.querySelector('#lr-c-lbl').textContent = `${cuf} µF`;
    const vpk = vrms * Math.SQRT2 - (mode === 'full' ? 1.4 : 0.7);
    const ptsAc = [], ptsDc = [];
    const W = 560, H = 180, mid = H / 2, amp = 68;
    for (let x = 0; x <= W; x += 4) {
      const th = (x / W) * 4 * Math.PI;
      const s = Math.sin(th);
      ptsAc.push(`${x},${mid - s * amp}`);
      let d = mode === 'full' ? Math.abs(s) : Math.max(0, s);
      if (cuf > 0) {
        const ripple = Math.min(0.45, 90 / (cuf + 80));
        d = Math.max(1 - ripple, d);
      }
      ptsDc.push(`${x},${mid - d * (amp * 0.92)}`);
    }
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="0" y1="${mid}" x2="${W}" y2="${mid}" stroke="var(--border-strong)" stroke-dasharray="4 4"/>
        <polyline fill="none" stroke="var(--text-muted)" stroke-width="1.8" opacity="0.6" points="${ptsAc.join(' ')}"/>
        <polyline fill="none" stroke="var(--accent)" stroke-width="2.8" points="${ptsDc.join(' ')}"/>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Peak DC (after drops)</span><span class="result-value">${fmtFixed(Math.max(0, vpk), 2)} V</span></div>
      <div class="result-box"><span class="result-label">Topology</span><span class="result-value">${mode === 'full' ? 'Bridge' : 'Half'}</span></div>`;
  };
  stage.querySelectorAll('[data-rm]').forEach((b) => b.addEventListener('click', () => {
    mode = b.getAttribute('data-rm');
    stage.querySelectorAll('[data-rm]').forEach((x) => x.classList.toggle('is-active', x === b));
    draw();
  }));
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labFilter(stage, lang) {
  let type = 'lp';
  stage.innerHTML = `
    <div class="stack">
      <div class="stage-canvas" id="lab-svg-box"></div>
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${lang === 'ar' ? 'منحنى Bode لمرشح RC' : 'RC Filter Magnitude Response'}</h2>
          <div class="segmented">
            <button type="button" class="seg-btn is-active" data-ft="lp">Low-Pass</button>
            <button type="button" class="seg-btn" data-ft="hp">High-Pass</button>
          </div>
        </div>
        ${sliderRow('lf-r', 'R', 100, 10000, 100, 1000, 'Ω') + sliderRow('lf-c', 'C', 0.01, 2.2, 0.01, 0.1, 'µF')}
        <div class="result-grid" id="lab-readouts"></div>
      </div>
    </div>`;
  const draw = () => {
    const r = +stage.querySelector('#lf-r').value, cuf = +stage.querySelector('#lf-c').value;
    stage.querySelector('#lf-r-lbl').textContent = `${r} Ω`;
    stage.querySelector('#lf-c-lbl').textContent = `${cuf} µF`;
    const fc = 1 / (2 * Math.PI * r * cuf * 1e-6);
    const W = 560, H = 190, pts = [];
    for (let x = 0; x <= W; x += 6) {
      const dec = (x / W) * 4 - 2; // 0.01*fc .. 100*fc
      const ratio = Math.pow(10, dec);
      const mag = type === 'lp' ? 1 / Math.sqrt(1 + ratio * ratio) : ratio / Math.sqrt(1 + ratio * ratio);
      const db = Math.max(-40, 20 * Math.log10(Math.max(1e-4, mag)));
      const y = 20 + ((-db) / 40) * 145;
      pts.push(`${x},${y}`);
    }
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="${W / 2}" y1="16" x2="${W / 2}" y2="170" stroke="var(--warn)" stroke-dasharray="4 4"/>
        <text x="${W / 2 + 6}" y="30" fill="var(--warn)" font-family="monospace" font-size="11">fc (-3dB)</text>
        <polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pts.join(' ')}"/>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Cutoff fc (-3 dB)</span><span class="result-value">${formatNum(fc, 2)}Hz</span></div>
      <div class="result-box"><span class="result-label">Slope</span><span class="result-value">20 dB/dec</span></div>`;
  };
  stage.querySelectorAll('[data-ft]').forEach((b) => b.addEventListener('click', () => {
    type = b.getAttribute('data-ft');
    stage.querySelectorAll('[data-ft]').forEach((x) => x.classList.toggle('is-active', x === b));
    draw();
  }));
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labRlc(stage, lang) {
  labShell(stage, lang === 'ar' ? 'منحنى شحن RC وتردد رنين LC' : 'RC Charging & RLC Resonance',
    sliderRow('lrl-r', 'R', 100, 10000, 100, 1000, 'Ω') + sliderRow('lrl-c', 'C', 1, 100, 1, 10, 'µF') +
    sliderRow('lrl-l', 'L', 10, 1000, 10, 100, 'µH'));
  const draw = () => {
    const r = +stage.querySelector('#lrl-r').value, c = +stage.querySelector('#lrl-c').value * 1e-6, l = +stage.querySelector('#lrl-l').value * 1e-6;
    stage.querySelector('#lrl-r-lbl').textContent = `${r} Ω`;
    stage.querySelector('#lrl-c-lbl').textContent = `${c * 1e6} µF`;
    stage.querySelector('#lrl-l-lbl').textContent = `${l * 1e6} µH`;
    const tau = r * c, f0 = 1 / (2 * Math.PI * Math.sqrt(l * c));
    const W = 560, H = 170, pts = [];
    for (let x = 0; x <= W; x += 6) {
      const k = (x / W) * 5;
      const y = 150 - (1 - Math.exp(-k)) * 124;
      pts.push(`${x},${y}`);
    }
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="0" y1="26" x2="${W}" y2="26" stroke="var(--ok)" stroke-dasharray="4 4"/>
        <text x="10" y="20" fill="var(--ok)" font-family="monospace" font-size="11">100% Vs (≈ 5τ)</text>
        <polyline fill="none" stroke="var(--accent)" stroke-width="3" points="${pts.join(' ')}"/>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Time Constant τ</span><span class="result-value">${formatNum(tau, 2)}s</span></div>
      <div class="result-box"><span class="result-label">5τ Settle</span><span class="result-value">${formatNum(5 * tau, 2)}s</span></div>
      <div class="result-box"><span class="result-label">RLC Resonance f0</span><span class="result-value">${formatNum(f0, 2)}Hz</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labBjt(stage, lang) {
  labShell(stage, lang === 'ar' ? 'تحليل حالات مفتاح BJT (Cutoff / Active / Sat)' : 'BJT Switching Regions',
    sliderRow('lb-vb', 'V_base', 0, 5, 0.1, 3.3, 'V') + sliderRow('lb-rb', 'R_base', 1, 100, 1, 10, 'kΩ') +
    sliderRow('lb-beta', 'β (hFE)', 20, 300, 10, 100, ''));
  const draw = () => {
    const vb = +stage.querySelector('#lb-vb').value, rb = +stage.querySelector('#lb-rb').value * 1000, beta = +stage.querySelector('#lb-beta').value;
    stage.querySelector('#lb-vb-lbl').textContent = `${vb} V`;
    stage.querySelector('#lb-rb-lbl').textContent = `${rb / 1000} kΩ`;
    stage.querySelector('#lb-beta-lbl').textContent = `${beta}`;
    const ib = vb > 0.7 ? (vb - 0.7) / rb : 0;
    const icMax = 0.05; // 50mA load limit demo
    const icIdeal = ib * beta;
    const region = ib === 0 ? 'CUTOFF' : icIdeal >= icMax ? 'SATURATION' : 'ACTIVE';
    const col = region === 'SATURATION' ? 'var(--ok)' : region === 'ACTIVE' ? 'var(--warn)' : 'var(--text-muted)';
    stage.querySelector('#lab-svg-box').innerHTML = `<div style="text-align:center;padding:24px;"><div class="mono" style="font-size:1.5rem;color:${col};font-weight:700;">${region}</div><p class="card-desc">Load limit demo: 50 mA</p></div>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Base Ib</span><span class="result-value">${formatNum(ib, 2)}A</span></div>
      <div class="result-box"><span class="result-label">Collector Ic</span><span class="result-value">${fmtFixed(Math.min(icMax, icIdeal) * 1000, 1)} mA</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labMosfet(stage, lang) {
  labShell(stage, lang === 'ar' ? 'تأثير Vgs على RDS(on) وخسائر MOSFET' : 'MOSFET Gate Drive & Conduction Loss',
    sliderRow('lm-vgs', 'Vgs', 0, 12, 0.2, 10, 'V') + sliderRow('lm-vth', 'Vgs(th)', 1.5, 4.5, 0.1, 2.5, 'V') +
    sliderRow('lm-id', 'Load Id', 1, 20, 1, 8, 'A'));
  const draw = () => {
    const vgs = +stage.querySelector('#lm-vgs').value, vth = +stage.querySelector('#lm-vth').value, id = +stage.querySelector('#lm-id').value;
    stage.querySelector('#lm-vgs-lbl').textContent = `${vgs} V`;
    stage.querySelector('#lm-vth-lbl').textContent = `${vth} V`;
    stage.querySelector('#lm-id-lbl').textContent = `${id} A`;
    const state = vgs < vth ? 'OFF' : vgs < vth + 2.5 ? 'LINEAR (HOT!)' : 'ENHANCED ON';
    const rds = vgs < vth ? Infinity : vgs < vth + 2.5 ? 0.35 : 0.025;
    const ploss = Number.isFinite(rds) ? id * id * rds : 0;
    const col = state === 'ENHANCED ON' ? 'var(--ok)' : state === 'OFF' ? 'var(--text-muted)' : 'var(--danger)';
    stage.querySelector('#lab-svg-box').innerHTML = `<div style="text-align:center;padding:24px;"><div class="mono" style="font-size:1.5rem;color:${col};font-weight:700;">${state}</div><p class="card-desc">Illustrative curve: ensure datasheet Vgs(drive) for full enhancement.</p></div>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Approx. RDS(on)</span><span class="result-value">${Number.isFinite(rds) ? `${(rds * 1000).toFixed(0)} mΩ` : 'Open'}</span></div>
      <div class="result-box"><span class="result-label">Conduction Loss</span><span class="result-value">${fmtFixed(ploss, 2)} W</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labPwm(stage, lang) {
  labShell(stage, lang === 'ar' ? 'مولد وراسم إشارة PWM' : 'Live PWM Oscilloscope',
    sliderRow('lpw-d', 'Duty Cycle', 5, 95, 1, 40, '%') + sliderRow('lpw-f', 'Frequency', 1, 200, 1, 50, 'kHz'));
  const draw = () => {
    const d = +stage.querySelector('#lpw-d').value, f = +stage.querySelector('#lpw-f').value;
    stage.querySelector('#lpw-d-lbl').textContent = `${d} %`;
    stage.querySelector('#lpw-f-lbl').textContent = `${f} kHz`;
    const W = 560, H = 160, cycles = 5, cw = W / cycles;
    let path = '';
    for (let i = 0; i < cycles; i++) {
      const x0 = i * cw, x1 = x0 + cw * (d / 100), x2 = (i + 1) * cw;
      path += `${i === 0 ? 'M' : 'L'}${x0},130 L${x0},30 L${x1},30 L${x1},130 L${x2},130 `;
    }
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <line x1="0" y1="${130 - d}" x2="${W}" y2="${130 - d}" stroke="var(--warn)" stroke-dasharray="5 5"/>
        <path d="${path}" fill="none" stroke="var(--accent)" stroke-width="3"/>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Period T</span><span class="result-value">${fmtFixed(1000 / f, 2)} µs</span></div>
      <div class="result-box"><span class="result-label">Vavg (5V rail)</span><span class="result-value">${fmtFixed((5 * d) / 100, 2)} V</span></div>
      <div class="result-box"><span class="result-label">ton</span><span class="result-value">${fmtFixed((1000 / f) * (d / 100), 2)} µs</span></div>`;
  };
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labBuckBoost(stage, lang) {
  let mode = 'buck';
  stage.innerHTML = `
    <div class="stack">
      <div class="stage-canvas" id="lab-svg-box"></div>
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${lang === 'ar' ? 'محاكاة Buck / Boost المثالية' : 'Ideal Buck / Boost Stage'}</h2>
          <div class="segmented">
            <button type="button" class="seg-btn is-active" data-bm="buck">Buck</button>
            <button type="button" class="seg-btn" data-bm="boost">Boost</button>
          </div>
        </div>
        ${sliderRow('lbb-vin', 'Vin', 3, 24, 1, 12, 'V') + sliderRow('lbb-d', 'Duty D', 10, 85, 1, 42, '%')}
        <div class="result-grid" id="lab-readouts"></div>
      </div>
    </div>`;
  const draw = () => {
    const vin = +stage.querySelector('#lbb-vin').value, d = +stage.querySelector('#lbb-d').value / 100;
    stage.querySelector('#lbb-vin-lbl').textContent = `${vin} V`;
    stage.querySelector('#lbb-d-lbl').textContent = `${Math.round(d * 100)} %`;
    const vout = mode === 'buck' ? vin * d : vin / (1 - d);
    const W = 560, H = 140;
    let pts = '';
    for (let i = 0; i <= 5; i++) {
      const x0 = i * 95;
      pts += `${x0},105 ${x0 + 95 * d},35 `;
    }
    stage.querySelector('#lab-svg-box').innerHTML = `
      <svg viewBox="0 0 ${W} ${H}">
        <polyline fill="none" stroke="var(--ok)" stroke-width="2.6" points="${pts}"/>
        <text x="14" y="22" fill="var(--ok)" font-family="monospace" font-size="12">Inductor Current Ripple Waveform (CCM)</text>
      </svg>`;
    stage.querySelector('#lab-readouts').innerHTML = `
      <div class="result-box"><span class="result-label">Ideal Vout</span><span class="result-value">${fmtFixed(vout, 2)} V</span></div>
      <div class="result-box"><span class="result-label">Formula</span><span class="result-value" style="font-size:0.95rem;">${mode === 'buck' ? 'D × Vin' : 'Vin / (1−D)'}</span></div>`;
  };
  stage.querySelectorAll('[data-bm]').forEach((b) => b.addEventListener('click', () => {
    mode = b.getAttribute('data-bm');
    stage.querySelectorAll('[data-bm]').forEach((x) => x.classList.toggle('is-active', x === b));
    draw();
  }));
  stage.querySelectorAll('input').forEach((el) => el.addEventListener('input', draw));
  draw();
}

function labLogic(stage, lang) {
  let a = 0, b = 1, gate = 'AND';
  const GATES = {
    AND: (x, y) => x & y,
    OR: (x, y) => x | y,
    NOT: (x) => (x ? 0 : 1),
    NAND: (x, y) => ((x & y) ? 0 : 1),
    NOR: (x, y) => ((x | y) ? 0 : 1),
    XOR: (x, y) => x ^ y
  };
  const draw = () => {
    const out = GATES[gate](a, b);
    stage.innerHTML = `
      <div class="stack">
        <div class="stage-canvas" style="display:flex;align-items:center;justify-content:center;gap:28px;flex-wrap:wrap;padding:34px 20px;">
          <div class="stack-sm">
            <button type="button" class="switch-btn ${a ? 'is-high' : ''}" id="lg-a">A = ${a}</button>
            ${gate !== 'NOT' ? `<button type="button" class="switch-btn ${b ? 'is-high' : ''}" id="lg-b">B = ${b}</button>` : ''}
          </div>
          <div class="panel" style="min-width:130px;text-align:center;">
            <div class="mono" style="font-size:1.35rem;font-weight:700;color:var(--accent);">${gate}</div>
          </div>
          <div class="switch-btn ${out ? 'is-high' : ''}" style="cursor:default;display:flex;align-items:center;justify-content:center;">Q = ${out}</div>
        </div>
        <div class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'اختر البوابة المنطقية' : 'Select Logic Gate'}</h2>
          <div class="segmented">
            ${Object.keys(GATES).map((g) => `<button type="button" class="seg-btn ${gate === g ? 'is-active' : ''}" data-g="${g}">${g}</button>`).join('')}
          </div>
          <div class="table-wrap">
            <table class="data-table">
              <thead><tr><th>A</th>${gate !== 'NOT' ? '<th>B</th>' : ''}<th>Q (${gate})</th></tr></thead>
              <tbody>
                ${(gate === 'NOT' ? [[0], [1]] : [[0,0],[0,1],[1,0],[1,1]]).map((row) => {
                  const isActive = row[0] === a && (gate === 'NOT' || row[1] === b);
                  const res = GATES[gate](row[0], row[1]);
                  return `<tr style="${isActive ? 'background:var(--accent-soft);font-weight:600;' : ''}"><td class="num">${row[0]}</td>${gate !== 'NOT' ? `<td class="num">${row[1]}</td>` : ''}<td class="num">${res}</td></tr>`;
                }).join('')}
              </tbody>
            </table>
          </div>
        </div>
      </div>`;
    stage.querySelector('#lg-a')?.addEventListener('click', () => { a = a ? 0 : 1; draw(); });
    stage.querySelector('#lg-b')?.addEventListener('click', () => { b = b ? 0 : 1; draw(); });
    stage.querySelectorAll('[data-g]').forEach((btn) => btn.addEventListener('click', () => { gate = btn.getAttribute('data-g'); draw(); }));
  };
  draw();
}
