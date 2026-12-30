/* ELECTROFIX — Engineering Calculators Suite (23 Verified Engineering Calculators) */
import { escapeHtml, fmtFixed, formatNum, t } from './utils.js';

const COLOR_BANDS = [
  { key: 'black', label: { ar: 'أسود (0)', en: 'Black (0)' }, hex: '#1E242B', digit: 0, mult: 1, tol: null },
  { key: 'brown', label: { ar: 'بني (1)', en: 'Brown (1)' }, hex: '#7C4A22', digit: 1, mult: 10, tol: '±1%' },
  { key: 'red', label: { ar: 'أحمر (2)', en: 'Red (2)' }, hex: '#C62828', digit: 2, mult: 100, tol: '±2%' },
  { key: 'orange', label: { ar: 'برتقالي (3)', en: 'Orange (3)' }, hex: '#EF6C00', digit: 3, mult: 1e3, tol: null },
  { key: 'yellow', label: { ar: 'أصفر (4)', en: 'Yellow (4)' }, hex: '#EAB308', digit: 4, mult: 1e4, tol: null },
  { key: 'green', label: { ar: 'أخضر (5)', en: 'Green (5)' }, hex: '#16A34A', digit: 5, mult: 1e5, tol: '±0.5%' },
  { key: 'blue', label: { ar: 'أزرق (6)', en: 'Blue (6)' }, hex: '#2563EB', digit: 6, mult: 1e6, tol: '±0.25%' },
  { key: 'violet', label: { ar: 'بنفسجي (7)', en: 'Violet (7)' }, hex: '#7C3AED', digit: 7, mult: 1e7, tol: '±0.1%' },
  { key: 'gray', label: { ar: 'رمادي (8)', en: 'Gray (8)' }, hex: '#64748B', digit: 8, mult: null, tol: '±0.05%' },
  { key: 'white', label: { ar: 'أبيض (9)', en: 'White (9)' }, hex: '#F1F5F9', digit: 9, mult: null, tol: null },
  { key: 'gold', label: { ar: 'ذهبي', en: 'Gold' }, hex: '#C9A227', digit: null, mult: 0.1, tol: '±5%' },
  { key: 'silver', label: { ar: 'فضي', en: 'Silver' }, hex: '#94A3B8', digit: null, mult: 0.01, tol: '±10%' }
];

const CAP_TOL = { B: '±0.1pF', C: '±0.25pF', D: '±0.5pF', F: '±1%', G: '±2%', J: '±5%', K: '±10%', M: '±20%', Z: '+80%/−20%' };
const AWG_TABLE = [
  { awg: 10, area: 5.26, ohmKm: 3.28, maxA: 30 },
  { awg: 12, area: 3.31, ohmKm: 5.21, maxA: 20 },
  { awg: 14, area: 2.08, ohmKm: 8.29, maxA: 15 },
  { awg: 16, area: 1.31, ohmKm: 13.17, maxA: 10 },
  { awg: 18, area: 0.823, ohmKm: 20.95, maxA: 7 },
  { awg: 20, area: 0.518, ohmKm: 33.31, maxA: 5 },
  { awg: 22, area: 0.326, ohmKm: 52.96, maxA: 3 },
  { awg: 24, area: 0.205, ohmKm: 84.22, maxA: 2 },
  { awg: 26, area: 0.129, ohmKm: 133.9, maxA: 1 }
];

const E24 = [10,11,12,13,15,16,18,20,22,24,27,30,33,36,39,43,47,51,56,62,68,75,82,91];
function nearestE24(r) {
  if (!Number.isFinite(r) || r <= 0) return 0;
  const pow = Math.pow(10, Math.floor(Math.log10(r)) - 1);
  const norm = r / pow;
  let best = E24[0], diff = Infinity;
  for (const v of E24) {
    const d = Math.abs(v - norm);
    if (d < diff) { diff = d; best = v; }
  }
  return best * pow;
}

const CALCS = [
  { id: 'ohm', cat: 'basics', name: { ar: 'قانون أوم', en: 'Ohm’s Law' }, formula: 'V = I × R   |   P = V × I',
    fields: [
      { id: 'v', label: { ar: 'الجهد V (فولت)', en: 'Voltage V (V)' }, def: 12 },
      { id: 'r', label: { ar: 'المقاومة R (أوم)', en: 'Resistance R (Ω)' }, def: 100 }
    ],
    solve: ({ v, r }) => {
      if (r <= 0) return { err: { ar: 'يجب أن تكون المقاومة أكبر من صفر.', en: 'Resistance must be > 0.' } };
      const i = v / r;
      return { res: [{ l: 'I (Current)', val: `${formatNum(i, 3)}A` }, { l: 'P (Power)', val: `${formatNum(v * i, 3)}W` }, { l: 'G (Conductance)', val: `${formatNum(1 / r, 3)}S` }] };
    }
  },
  { id: 'power', cat: 'basics', name: { ar: 'حاسبة القدرة', en: 'Power Calculator' }, formula: 'P = V × I   |   R = V / I',
    fields: [
      { id: 'v', label: { ar: 'الجهد (V)', en: 'Voltage (V)' }, def: 24 },
      { id: 'i', label: { ar: 'التيار (A)', en: 'Current (A)' }, def: 2.5 },
      { id: 'pf', label: { ar: 'معامل القدرة PF (AC)', en: 'Power Factor PF' }, def: 1 }
    ],
    solve: ({ v, i, pf }) => {
      if (v < 0 || i < 0 || pf <= 0 || pf > 1) return { err: { ar: 'تحقق من القيم: الجهد والتيار ≥ 0 ومعامل القدرة بين 0 و1.', en: 'Check inputs: V/I ≥ 0 and PF in (0, 1].' } };
      const s = v * i;
      return { res: [{ l: 'P (Active)', val: `${fmtFixed(s * pf)} W` }, { l: 'S (Apparent)', val: `${fmtFixed(s)} VA` }, { l: 'R eq (DC)', val: i > 0 ? `${fmtFixed(v / i)} Ω` : '—' }] };
    }
  },
  { id: 'resistance', cat: 'basics', name: { ar: 'مقاومة السلك', en: 'Wire Resistance' }, formula: 'R = (ρ × L) / A  (Copper ρ = 0.0172 Ω·mm²/m)',
    fields: [
      { id: 'len', label: { ar: 'الطول L (متر)', en: 'Length L (m)' }, def: 10 },
      { id: 'area', label: { ar: 'المقطع A (mm²)', en: 'Cross-section A (mm²)' }, def: 1.5 },
      { id: 'rho', label: { ar: 'المقاومية ρ (0.0172 للنحاس)', en: 'Resistivity ρ (Cu=0.0172)' }, def: 0.0172 }
    ],
    solve: ({ len, area, rho }) => {
      if (area <= 0 || len < 0) return { err: { ar: 'تحقق من القيم الموجبة.', en: 'Values must be positive.' } };
      return { res: [{ l: 'R (Single wire)', val: `${fmtFixed((rho * len) / area, 4)} Ω` }, { l: 'R (Round trip)', val: `${fmtFixed((2 * rho * len) / area, 4)} Ω` }] };
    }
  },
  { id: 'series-parallel', cat: 'basics', name: { ar: 'التوالي والتوازي (R / C)', en: 'Series / Parallel Network' }, formula: 'R_s = ΣR  |  1/R_p = Σ(1/R)  |  C_p = ΣC',
    fields: [
      { id: 'a', label: { ar: 'العنصر الأول (Ω أو µF)', en: 'Value 1 (Ω or µF)' }, def: 100 },
      { id: 'b', label: { ar: 'العنصر الثاني (Ω أو µF)', en: 'Value 2 (Ω or µF)' }, def: 220 },
      { id: 'c', label: { ar: 'العنصر الثالث (0 إذا لم يوجد)', en: 'Value 3 (0 if unused)' }, def: 0 }
    ],
    solve: ({ a, b, c }) => {
      const vals = [a, b, c].filter((x) => x > 0);
      if (vals.length < 2) return { err: { ar: 'أدخل قيمتين موجبتين على الأقل.', en: 'Enter at least 2 positive values.' } };
      const sum = vals.reduce((s, x) => s + x, 0);
      const inv = 1 / vals.reduce((s, x) => s + 1 / x, 0);
      return { res: [{ l: 'R Series / C Parallel', val: fmtFixed(sum, 2) }, { l: 'R Parallel / C Series', val: fmtFixed(inv, 2) }] };
    }
  },
  { id: 'capacitor', cat: 'passive', name: { ar: 'حاسبة المكثف (Xc / الطاقة)', en: 'Capacitor (Xc & Energy)' }, formula: 'XC = 1 / (2πfC)   |   E = ½ C V²',
    fields: [
      { id: 'cuf', label: { ar: 'السعة C (µF)', en: 'Capacitance C (µF)' }, def: 100 },
      { id: 'f', label: { ar: 'التردد f (Hz)', en: 'Frequency f (Hz)' }, def: 100 },
      { id: 'v', label: { ar: 'الجهد V (فولت)', en: 'Voltage V (V)' }, def: 35 }
    ],
    solve: ({ cuf, f, v }) => {
      if (cuf <= 0 || f <= 0) return { err: { ar: 'السعة والتردد يجب أن يكونا > 0.', en: 'C and f must be > 0.' } };
      const c = cuf * 1e-6;
      const xc = 1 / (2 * Math.PI * f * c);
      const energy = 0.5 * c * v * v;
      return { res: [{ l: 'XC (Reactance)', val: `${fmtFixed(xc, 3)} Ω` }, { l: 'Stored Energy', val: `${formatNum(energy, 3)}J` }, { l: 'Charge Q', val: `${formatNum(c * v, 3)}C` }] };
    }
  },
  { id: 'inductor', cat: 'passive', name: { ar: 'حاسبة الملف (XL / الطاقة)', en: 'Inductor (XL & Energy)' }, formula: 'XL = 2πfL   |   E = ½ L I²',
    fields: [
      { id: 'luh', label: { ar: 'الحث L (µH)', en: 'Inductance L (µH)' }, def: 47 },
      { id: 'f', label: { ar: 'التردد f (Hz)', en: 'Frequency f (Hz)' }, def: 100000 },
      { id: 'i', label: { ar: 'التيار I (A)', en: 'Current I (A)' }, def: 2 }
    ],
    solve: ({ luh, f, i }) => {
      if (luh <= 0 || f <= 0) return { err: { ar: 'الحث والتردد يجب أن يكونا > 0.', en: 'L and f must be > 0.' } };
      const l = luh * 1e-6;
      return { res: [{ l: 'XL (Reactance)', val: `${fmtFixed(2 * Math.PI * f * l, 3)} Ω` }, { l: 'Stored Energy', val: `${formatNum(0.5 * l * i * i, 3)}J` }] };
    }
  },
  { id: 'divider', cat: 'basics', name: { ar: 'مقسم الجهد (مع الحمل)', en: 'Voltage Divider (Loaded)' }, formula: 'Vout = Vin × (R2 || RL) / (R1 + (R2 || RL))',
    fields: [
      { id: 'vin', label: { ar: 'جهد الدخل Vin (V)', en: 'Vin (V)' }, def: 12 },
      { id: 'r1', label: { ar: 'المقاومة العلوية R1 (Ω)', en: 'R1 (Ω)' }, def: 10000 },
      { id: 'r2', label: { ar: 'المقاومة السفلية R2 (Ω)', en: 'R2 (Ω)' }, def: 10000 },
      { id: 'rl', label: { ar: 'الحمل RL (0 = دون حمل)', en: 'Load RL (0 = unloaded)' }, def: 0 }
    ],
    solve: ({ vin, r1, r2, rl }) => {
      if (r1 <= 0 || r2 <= 0) return { err: { ar: 'أدخل قيماً موجبة للمقاومات.', en: 'Resistors must be > 0.' } };
      const rEff = rl > 0 ? (r2 * rl) / (r2 + rl) : r2;
      const vout = vin * (rEff / (r1 + rEff));
      return { res: [{ l: 'Vout', val: `${fmtFixed(vout, 3)} V` }, { l: 'Unloaded Vout', val: `${fmtFixed(vin * (r2 / (r1 + r2)), 3)} V` }, { l: 'Idle Current', val: `${formatNum(vin / (r1 + rEff), 2)}A` }] };
    }
  },
  { id: 'led', cat: 'basics', name: { ar: 'مقاومة LED', en: 'LED Series Resistor' }, formula: 'R = (Vs − Vf) / If   |   P = (Vs − Vf) × If',
    fields: [
      { id: 'vs', label: { ar: 'جهد المصدر Vs (V)', en: 'Supply Vs (V)' }, def: 12 },
      { id: 'vf', label: { ar: 'جهد الليد Vf (V)', en: 'LED Vf (V)' }, def: 2.0 },
      { id: 'ifma', label: { ar: 'تيار الليد If (mA)', en: 'Current If (mA)' }, def: 15 }
    ],
    solve: ({ vs, vf, ifma }) => {
      if (vs <= vf || ifma <= 0) return { err: { ar: 'يجب أن يكون Vs أعلى من Vf والتيار موجباً.', en: 'Vs must exceed Vf and If > 0.' } };
      const i = ifma / 1000;
      const r = (vs - vf) / i;
      const p = (vs - vf) * i;
      return { res: [{ l: 'Exact R', val: `${fmtFixed(r, 1)} Ω` }, { l: 'Nearest E24', val: `${fmtFixed(nearestE24(r), 0)} Ω` }, { l: 'Resistor Power', val: `${fmtFixed(p * 1000, 1)} mW` }, { l: 'Recommended Rating', val: p > 0.25 ? '≥ 1 W' : p > 0.12 ? '≥ 0.5 W' : '0.25 W' }] };
    }
  },
  { id: 'rc', cat: 'passive', name: { ar: 'الثابت الزمني RC', en: 'RC Time Constant' }, formula: 'τ = R × C   |   5τ ≈ 99.3%   |   fc = 1 / (2πRC)',
    fields: [
      { id: 'r', label: { ar: 'المقاومة R (Ω)', en: 'Resistance R (Ω)' }, def: 10000 },
      { id: 'cuf', label: { ar: 'السعة C (µF)', en: 'Capacitance C (µF)' }, def: 10 }
    ],
    solve: ({ r, cuf }) => {
      if (r <= 0 || cuf <= 0) return { err: { ar: 'القيم يجب أن تكون موجبة.', en: 'Values must be > 0.' } };
      const tau = r * cuf * 1e-6;
      return { res: [{ l: 'τ (63.2%)', val: `${formatNum(tau, 3)}s` }, { l: '5τ (Full)', val: `${formatNum(5 * tau, 3)}s` }, { l: 'fc (-3dB)', val: `${formatNum(1 / (2 * Math.PI * tau), 2)}Hz` }] };
    }
  },
  { id: 'freq', cat: 'passive', name: { ar: 'التردد والزمن الدوري وطول الموجة', en: 'Frequency / Period / λ' }, formula: 'T = 1 / f   |   λ = c / f',
    fields: [
      { id: 'f', label: { ar: 'التردد f (Hz)', en: 'Frequency f (Hz)' }, def: 100000 }
    ],
    solve: ({ f }) => {
      if (f <= 0) return { err: { ar: 'التردد يجب أن يكون > 0.', en: 'Frequency must be > 0.' } };
      return { res: [{ l: 'Period T', val: `${formatNum(1 / f, 3)}s` }, { l: 'Wavelength λ', val: `${formatNum(299792458 / f, 2)}m` }, { l: 'Angular ω', val: `${formatNum(2 * Math.PI * f, 2)}rad/s` }] };
    }
  },
  { id: 'transformer', cat: 'power', name: { ar: 'المحول الكهربائي (اللفات والجهد)', en: 'Transformer Ratio' }, formula: 'Vs / Vp = Ns / Np = Ip / Is (ideal)',
    fields: [
      { id: 'vp', label: { ar: 'جهد الابتدائي Vp (V)', en: 'Primary Vp (V)' }, def: 230 },
      { id: 'vs', label: { ar: 'جهد الثانوي Vs (V)', en: 'Secondary Vs (V)' }, def: 12 },
      { id: 'is', label: { ar: 'تيار الثانوي Is (A)', en: 'Secondary Is (A)' }, def: 2 }
    ],
    solve: ({ vp, vs, is }) => {
      if (vp <= 0 || vs <= 0 || is < 0) return { err: { ar: 'الجهود يجب أن تكون > 0 والتيار ≥ 0.', en: 'Voltages must be > 0 and Is ≥ 0.' } };
      const ratio = vp / vs;
      return { res: [{ l: 'Turns Ratio Np:Ns', val: `${fmtFixed(ratio, 2)} : 1` }, { l: 'Primary Current Ip', val: `${fmtFixed(is / ratio, 3)} A` }, { l: 'VA Rating', val: `${fmtFixed(vs * is, 1)} VA` }] };
    }
  },
  { id: 'bat-runtime', cat: 'battery', name: { ar: 'زمن تشغيل البطارية', en: 'Battery Runtime' }, formula: 't = (Ah × DoD) / I_load',
    fields: [
      { id: 'ah', label: { ar: 'السعة (Ah)', en: 'Capacity (Ah)' }, def: 50 },
      { id: 'i', label: { ar: 'تيار الحمل (A)', en: 'Load Current (A)' }, def: 5 },
      { id: 'dod', label: { ar: 'عمق التفريغ DoD (%)', en: 'DoD (%)' }, def: 80 }
    ],
    solve: ({ ah, i, dod }) => {
      if (ah <= 0 || i <= 0 || dod <= 0 || dod > 100) return { err: { ar: 'تحقق من المدخلات.', en: 'Invalid input.' } };
      const h = (ah * (dod / 100)) / i;
      return { res: [{ l: 'Runtime', val: `${fmtFixed(h, 2)} h` }, { l: 'Minutes', val: `${fmtFixed(h * 60, 0)} min` }, { l: 'C-Rate', val: `${fmtFixed(i / ah, 2)} C` }] };
    }
  },
  { id: 'bat-capacity', cat: 'battery', name: { ar: 'سعة البطارية (Ah ↔ Wh)', en: 'Battery Capacity (Ah/Wh)' }, formula: 'Wh = Ah × V   |   Ah = Wh / V',
    fields: [
      { id: 'v', label: { ar: 'الجهد الاسمي V (فولت)', en: 'Nominal Voltage (V)' }, def: 12.8 },
      { id: 'ah', label: { ar: 'السعة Ah (أمبير-ساعة)', en: 'Capacity (Ah)' }, def: 100 }
    ],
    solve: ({ v, ah }) => {
      if (v <= 0 || ah <= 0) return { err: { ar: 'القيم يجب أن تكون موجبة.', en: 'Values must be > 0.' } };
      return { res: [{ l: 'Energy Wh', val: `${fmtFixed(v * ah, 1)} Wh` }, { l: 'Energy kWh', val: `${fmtFixed((v * ah) / 1000, 3)} kWh` }, { l: 'mAh', val: `${fmtFixed(ah * 1000, 0)} mAh` }] };
    }
  },
  { id: 'watt-hour', cat: 'battery', name: { ar: 'حاسبة الواط-ساعة والتكلفة', en: 'Watt-Hour & Energy Cost' }, formula: 'kWh = (W × hours × days) / 1000',
    fields: [
      { id: 'w', label: { ar: 'القدرة (W)', en: 'Power (W)' }, def: 150 },
      { id: 'h', label: { ar: 'ساعات التشغيل يومياً', en: 'Hours / day' }, def: 8 },
      { id: 'cost', label: { ar: 'سعر الكيلوواط-ساعة', en: 'Cost per kWh' }, def: 0.15 }
    ],
    solve: ({ w, h, cost }) => {
      if (w < 0 || h < 0 || h > 24 || cost < 0) return { err: { ar: 'تحقق من القيم: القدرة والتكلفة ≥ 0 والساعات بين 0 و24.', en: 'Check inputs: W and cost ≥ 0, hours in [0, 24].' } };
      const day = (w * h) / 1000;
      return { res: [{ l: 'Daily Energy', val: `${fmtFixed(day, 2)} kWh` }, { l: 'Monthly (30d)', val: `${fmtFixed(day * 30, 1)} kWh` }, { l: 'Est. Monthly Cost', val: fmtFixed(day * 30 * cost, 2) }] };
    }
  },
  { id: 'ups-runtime', cat: 'battery', name: { ar: 'زمن تشغيل UPS والعاكس', en: 'UPS / Inverter Runtime' }, formula: 't = (V × Ah × DoD × η) / P_load',
    fields: [
      { id: 'v', label: { ar: 'جهد البطارية (12/24/48V)', en: 'Battery Bus (V)' }, def: 24 },
      { id: 'ah', label: { ar: 'السعة (Ah)', en: 'Ah' }, def: 100 },
      { id: 'loadw', label: { ar: 'الحمل (W)', en: 'Load (W)' }, def: 400 },
      { id: 'eff', label: { ar: 'كفاءة العاكس (%)', en: 'Inverter Eff. (%)' }, def: 85 },
      { id: 'dod', label: { ar: 'عمق التفريغ DoD (%)', en: 'DoD (%)' }, def: 70 }
    ],
    solve: ({ v, ah, loadw, eff, dod }) => {
      if (v <= 0 || ah <= 0 || loadw <= 0 || eff <= 0 || eff > 100 || dod <= 0 || dod > 100) {
        return { err: { ar: 'تحقق من الجهد والسعة والحمل والكفاءة (≤100%) وDoD (≤100%).', en: 'Check V, Ah, load > 0, and eff/DoD in (0, 100].' } };
      }
      const usableWh = v * ah * (dod / 100) * (eff / 100);
      const tH = usableWh / loadw;
      return { res: [{ l: 'Usable Energy', val: `${fmtFixed(usableWh, 0)} Wh` }, { l: 'Runtime', val: `${fmtFixed(tH, 2)} h` }, { l: 'DC Draw', val: `${fmtFixed(loadw / (v * eff / 100), 1)} A` }] };
    }
  },
  { id: 'vdrop', cat: 'wiring', name: { ar: 'هبوط الجهد في الكابل', en: 'Cable Voltage Drop' }, formula: 'Vdrop = (2 × L × I × ρ) / A   (Copper)',
    fields: [
      { id: 'v', label: { ar: 'جهد المصدر (V)', en: 'Source Voltage (V)' }, def: 12 },
      { id: 'i', label: { ar: 'التيار (A)', en: 'Current (A)' }, def: 10 },
      { id: 'len', label: { ar: 'المسافة باتجاه واحد (m)', en: 'One-way length (m)' }, def: 5 },
      { id: 'area', label: { ar: 'مقطع السلك (mm²)', en: 'Wire Area (mm²)' }, def: 2.5 }
    ],
    solve: ({ v, i, len, area }) => {
      if (v <= 0 || i < 0 || len < 0 || area <= 0) return { err: { ar: 'تحقق من القيم: الجهد والمقطع > 0 والتيار والطول ≥ 0.', en: 'V and area must be > 0; I and length ≥ 0.' } };
      const vd = (2 * len * i * 0.0172) / area;
      const pct = (vd / v) * 100;
      return { res: [{ l: 'V Drop', val: `${fmtFixed(vd, 3)} V` }, { l: 'Drop %', val: `${fmtFixed(pct, 2)} %` }, { l: 'Load Voltage', val: `${fmtFixed(v - vd, 2)} V` }] };
    }
  },
  { id: 'awg', cat: 'wiring', name: { ar: 'اختيار مقطع السلك (AWG)', en: 'Wire Gauge Selector (AWG)' }, formula: 'Sizing for ampacity & ≤ 3% voltage drop (Cu)',
    fields: [
      { id: 'v', label: { ar: 'الجهد (V)', en: 'Voltage (V)' }, def: 12 },
      { id: 'i', label: { ar: 'التيار (A)', en: 'Current (A)' }, def: 8 },
      { id: 'len', label: { ar: 'المسافة باتجاه واحد (m)', en: 'One-way length (m)' }, def: 3 },
      { id: 'maxpct', label: { ar: 'أقصى هبوط مسموح (%)', en: 'Max Drop (%)' }, def: 3 }
    ],
    solve: ({ v, i, len, maxpct }) => {
      if (v <= 0 || i <= 0 || len < 0 || maxpct <= 0 || maxpct >= 100) {
        return { err: { ar: 'تحقق من القيم: الجهد والتيار > 0 ونسبة الهبوط بين 0 و100.', en: 'Check inputs: V and I > 0, drop % in (0, 100).' } };
      }
      const maxVd = v * (maxpct / 100);
      const minArea = (2 * len * i * 0.0172) / Math.max(0.01, maxVd);
      const pick = [...AWG_TABLE].reverse().find((row) => row.area >= minArea && row.maxA >= i);
      if (!pick) {
        return {
          res: [
            { l: 'Min Area (for drop)', val: `${fmtFixed(minArea, 2)} mm²` },
            { l: 'Suggested AWG', val: '> AWG 10 (heavier)' },
            { l: 'Notice', val: 'Exceeds table (max 30A / 5.26 mm²)' }
          ]
        };
      }
      return { res: [{ l: 'Min Area (for drop)', val: `${fmtFixed(minArea, 2)} mm²` }, { l: 'Suggested AWG', val: `AWG ${pick.awg}` }, { l: 'Actual Area', val: `${pick.area} mm²` }] };
    }
  },
  { id: 'pwm', cat: 'power', name: { ar: 'حاسبة PWM ودورة العمل', en: 'PWM Duty Cycle' }, formula: 'T = 1/f  |  ton = D × T  |  Vavg = D × Vpk',
    fields: [
      { id: 'fkhz', label: { ar: 'التردد (kHz)', en: 'Frequency (kHz)' }, def: 50 },
      { id: 'duty', label: { ar: 'دورة العمل D (%)', en: 'Duty Cycle (%)' }, def: 35 },
      { id: 'vpk', label: { ar: 'جهد الذروة (V)', en: 'Peak Voltage (V)' }, def: 12 }
    ],
    solve: ({ fkhz, duty, vpk }) => {
      if (fkhz <= 0 || duty < 0 || duty > 100) return { err: { ar: 'تأكد من صحة التردد ودورة العمل.', en: 'Check f and duty cycle.' } };
      const tUs = 1000 / fkhz;
      const onUs = tUs * (duty / 100);
      return { res: [{ l: 'Period T', val: `${fmtFixed(tUs, 2)} µs` }, { l: 'ton', val: `${fmtFixed(onUs, 2)} µs` }, { l: 'toff', val: `${fmtFixed(tUs - onUs, 2)} µs` }, { l: 'Vavg', val: `${fmtFixed(vpk * duty / 100, 2)} V` }] };
    }
  },
  { id: 'buck-boost', cat: 'power', name: { ar: 'محوّل Buck / Boost', en: 'Buck / Boost Converter' }, formula: 'Buck: D = Vout/Vin  |  Boost: D = 1 − Vin/Vout',
    fields: [
      { id: 'vin', label: { ar: 'جهد الدخل Vin (V)', en: 'Vin (V)' }, def: 12 },
      { id: 'vout', label: { ar: 'جهد الخرج Vout (V)', en: 'Vout (V)' }, def: 5 },
      { id: 'iout', label: { ar: 'تيار الخرج Iout (A)', en: 'Iout (A)' }, def: 2 },
      { id: 'fkhz', label: { ar: 'تردد التبديل (kHz)', en: 'f_sw (kHz)' }, def: 100 }
    ],
    solve: ({ vin, vout, iout, fkhz }) => {
      if (vin <= 0 || vout <= 0 || fkhz <= 0) return { err: { ar: 'القيم يجب أن تكون موجبة.', en: 'Must be > 0.' } };
      const isBuck = vout <= vin;
      const d = isBuck ? vout / vin : 1 - vin / vout;
      const deltaI = Math.max(0.1, iout * 0.3);
      const lH = isBuck ? ((vin - vout) * d) / (deltaI * fkhz * 1e3) : (vin * d) / (deltaI * fkhz * 1e3);
      return { res: [{ l: 'Mode', val: isBuck ? 'Buck' : 'Boost' }, { l: 'Ideal Duty D', val: `${fmtFixed(d * 100, 1)} %` }, { l: 'Inductor L (30% ΔI)', val: `${formatNum(lH, 1)}H` }] };
    }
  },
  { id: 'efficiency', cat: 'power', name: { ar: 'الكفاءة والقدرة المفقودة', en: 'Efficiency & Losses' }, formula: 'η = (Pout / Pin) × 100%   |   Ploss = Pin − Pout',
    fields: [
      { id: 'pin', label: { ar: 'القدرة الداخلة Pin (W)', en: 'Input Pin (W)' }, def: 100 },
      { id: 'pout', label: { ar: 'القدرة الخارجة Pout (W)', en: 'Output Pout (W)' }, def: 87 }
    ],
    solve: ({ pin, pout }) => {
      if (pin <= 0 || pout < 0) return { err: { ar: 'تحقق من المدخلات: Pin > 0 وPout ≥ 0.', en: 'Invalid input: Pin > 0 and Pout ≥ 0.' } };
      if (pout > pin) return { err: { ar: 'لا يمكن أن تتجاوز القدرة الخارجة Pout القدرة الداخلة Pin (كفاءة > 100%).', en: 'Output power cannot exceed input power (η > 100%).' } };
      return { res: [{ l: 'Efficiency η', val: `${fmtFixed((pout / pin) * 100, 2)} %` }, { l: 'Heat Loss', val: `${fmtFixed(pin - pout, 2)} W` }] };
    }
  },
  { id: 'ripple', cat: 'power', name: { ar: 'جهد التموج (Ripple)', en: 'Rectifier Ripple Voltage' }, formula: 'Vr(pp) ≈ I / (f_ripple × C)',
    fields: [
      { id: 'i', label: { ar: 'تيار الحمل I (A)', en: 'Load Current (A)' }, def: 1.5 },
      { id: 'f', label: { ar: 'تردد التموج (100=50Hz كامل)', en: 'Ripple f (100=50Hz FW)' }, def: 100 },
      { id: 'cuf', label: { ar: 'المكثف C (µF)', en: 'Filter Cap (µF)' }, def: 2200 }
    ],
    solve: ({ i, f, cuf }) => {
      if (f <= 0 || cuf <= 0) return { err: { ar: 'التردد والسعة > 0.', en: 'f and C must be > 0.' } };
      const vr = i / (f * cuf * 1e-6);
      return { res: [{ l: 'Vr (p-p)', val: `${fmtFixed(vr, 2)} Vpp` }, { l: 'Vr (RMS approx)', val: `${fmtFixed(vr / (2 * Math.sqrt(3)), 2)} V` }] };
    }
  },
  { id: 'resistor-code', cat: 'decoders', name: { ar: 'ألوان المقاومات (4/5 حلقات)', en: 'Resistor Color Code' }, formula: 'Interactive 4-band & 5-band decoder', special: 'resistor' },
  { id: 'cap-code', cat: 'decoders', name: { ar: 'كود المكثفات (3 أرقام)', en: 'Capacitor Code Decoder' }, formula: 'XY × 10^Z pF  (e.g. 104J = 100nF ±5%)', special: 'capcode' }
];

let activeCalcId = 'ohm';

export function renderCalculators(container, { lang }) {
  const renderActive = () => {
    const calc = CALCS.find((c) => c.id === activeCalcId) || CALCS[0];
    const body = container.querySelector('#calc-workspace');
    if (!body) return;

    if (calc.special === 'resistor') {
      renderResistorDecoder(body, lang);
      return;
    }
    if (calc.special === 'capcode') {
      renderCapDecoder(body, lang);
      return;
    }

    body.innerHTML = `
      <div class="panel stack-sm">
        <h2 class="section-title">${escapeHtml(t(calc.name, lang))}</h2>
        <div class="formula-bar">${escapeHtml(calc.formula)}</div>
        <div class="grid-2" id="calc-fields">
          ${calc.fields.map((f) => `
            <div class="field">
              <label class="field-label" for="cf-${f.id}">${escapeHtml(t(f.label, lang))}</label>
              <input type="number" step="any" class="input mono" id="cf-${f.id}" value="${f.def}" />
            </div>
          `).join('')}
        </div>
        <div id="calc-error" class="notice notice-danger" hidden></div>
        <div id="calc-results" class="result-grid"></div>
      </div>
    `;

    const compute = () => {
      const vals = {};
      for (const f of calc.fields) {
        vals[f.id] = parseFloat(body.querySelector(`#cf-${f.id}`)?.value);
      }
      const errBox = body.querySelector('#calc-error');
      const resBox = body.querySelector('#calc-results');
      if (Object.values(vals).some((n) => !Number.isFinite(n))) {
        errBox.hidden = false;
        errBox.textContent = lang === 'ar' ? 'أدخل أرقاماً صالحة في جميع الحقول.' : 'Please enter valid numbers in all fields.';
        resBox.innerHTML = '';
        return;
      }
      const out = calc.solve(vals);
      if (out.err) {
        errBox.hidden = false;
        errBox.textContent = t(out.err, lang);
        resBox.innerHTML = '';
        return;
      }
      errBox.hidden = true;
      resBox.innerHTML = out.res.map((r) => `
        <div class="result-box">
          <span class="result-label">${escapeHtml(r.l)}</span>
          <span class="result-value">${escapeHtml(r.val)}</span>
        </div>
      `).join('');
    };

    body.querySelectorAll('input').forEach((inp) => inp.addEventListener('input', compute));
    compute();
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'الحاسبات الهندسية (23 حاسبة)' : 'Engineering Calculators (23 Tools)'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'كل حاسبة تعرض المعادلة والوحدات وتتحقق من صحة المدخلات فورياً.' : 'Every calculator displays its formula, units, and validates inputs live.'}</p>
      </div>
    </div>

    <div class="console-split">
      <aside class="panel stack-sm" style="max-height:74vh;overflow-y:auto;">
        ${CALCS.map((c, idx) => `
          <button type="button" class="sidenav-link ${c.id === activeCalcId ? 'is-active' : ''}" data-calc="${c.id}" style="border:none;width:100%;text-align:start;cursor:pointer;background:${c.id === activeCalcId ? 'var(--accent-soft)' : 'transparent'};">
            <span>${idx + 1}. ${escapeHtml(t(c.name, lang))}</span>
          </button>
        `).join('')}
      </aside>
      <div id="calc-workspace"></div>
    </div>
  `;

  renderActive();
  container.querySelectorAll('[data-calc]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeCalcId = btn.getAttribute('data-calc');
      container.querySelectorAll('[data-calc]').forEach((b) => {
        const active = b.getAttribute('data-calc') === activeCalcId;
        b.classList.toggle('is-active', active);
        b.style.background = active ? 'var(--accent-soft)' : 'transparent';
      });
      renderActive();
    });
  });
}

function renderResistorDecoder(body, lang) {
  let mode = 4;
  let b1 = 'brown', b2 = 'black', b3 = 'black', mult = 'red', tol = 'gold';
  const colorByKey = (k) => COLOR_BANDS.find((b) => b.key === k) || COLOR_BANDS[0];

  const draw = () => {
    const d1 = colorByKey(b1), d2 = colorByKey(b2), d3 = colorByKey(b3), m = colorByKey(mult), tl = colorByKey(tol);
    const baseVal = mode === 5 ? (d1.digit * 100 + d2.digit * 10 + d3.digit) : (d1.digit * 10 + d2.digit);
    const ohms = baseVal * (m.mult ?? 1);
    const bands = mode === 5 ? [d1, d2, d3, m, tl] : [d1, d2, m, tl];

    const bandX = mode === 5 ? [142, 178, 214, 250, 316] : [146, 192, 238, 312];
    body.innerHTML = `
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${lang === 'ar' ? 'حاسبة ألوان المقاومات' : 'Resistor Color Code Decoder'}</h2>
          <div class="segmented">
            <button type="button" class="seg-btn ${mode === 4 ? 'is-active' : ''}" data-mode="4">4 ${lang === 'ar' ? 'حلقات' : 'Bands'}</button>
            <button type="button" class="seg-btn ${mode === 5 ? 'is-active' : ''}" data-mode="5">5 ${lang === 'ar' ? 'حلقات' : 'Bands'}</button>
          </div>
        </div>

        <div class="stage-canvas" style="display:flex;justify-content:center;">
          <svg viewBox="0 0 460 120" width="420" aria-label="Resistor color bands">
            <line x1="20" y1="60" x2="110" y2="60" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
            <line x1="350" y1="60" x2="440" y2="60" stroke="#94A3B8" stroke-width="8" stroke-linecap="round"/>
            <rect x="110" y="28" width="240" height="64" rx="22" fill="#D8B98A" stroke="#8C6D46" stroke-width="2.5"/>
            ${bands.map((bd, i) => `<rect x="${bandX[i]}" y="29" width="18" height="62" fill="${bd.hex}"/>`).join('')}
          </svg>
        </div>

        <div class="result-grid">
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'القيمة الأومية' : 'Resistance'}</span><span class="result-value">${formatNum(ohms, 2)}Ω</span></div>
          <div class="result-box"><span class="result-label">${lang === 'ar' ? 'نسبة الدقة' : 'Tolerance'}</span><span class="result-value">${tl.tol || '—'}</span></div>
        </div>

        <div class="band-grid">
          ${makeSelect('b1', lang === 'ar' ? 'الحلقة 1' : 'Band 1', COLOR_BANDS.filter((x) => x.digit !== null && x.digit > 0), b1, lang)}
          ${makeSelect('b2', lang === 'ar' ? 'الحلقة 2' : 'Band 2', COLOR_BANDS.filter((x) => x.digit !== null), b2, lang)}
          ${mode === 5 ? makeSelect('b3', lang === 'ar' ? 'الحلقة 3' : 'Band 3', COLOR_BANDS.filter((x) => x.digit !== null), b3, lang) : ''}
          ${makeSelect('mult', lang === 'ar' ? 'المضاعف' : 'Multiplier', COLOR_BANDS.filter((x) => x.mult !== null), mult, lang)}
          ${makeSelect('tol', lang === 'ar' ? 'الدقة' : 'Tolerance', COLOR_BANDS.filter((x) => x.tol !== null), tol, lang)}
        </div>
      </div>
    `;
    body.querySelectorAll('[data-mode]').forEach((btn) => btn.addEventListener('click', () => { mode = Number(btn.getAttribute('data-mode')); draw(); }));
    body.querySelector('#rb-b1')?.addEventListener('change', (e) => { b1 = e.target.value; draw(); });
    body.querySelector('#rb-b2')?.addEventListener('change', (e) => { b2 = e.target.value; draw(); });
    body.querySelector('#rb-b3')?.addEventListener('change', (e) => { b3 = e.target.value; draw(); });
    body.querySelector('#rb-mult')?.addEventListener('change', (e) => { mult = e.target.value; draw(); });
    body.querySelector('#rb-tol')?.addEventListener('change', (e) => { tol = e.target.value; draw(); });
  };
  draw();
}

function makeSelect(id, label, list, selected, lang) {
  return `
    <div class="field">
      <label class="field-label" for="rb-${id}">${label}</label>
      <select class="select" id="rb-${id}">
        ${list.map((o) => `<option value="${o.key}" ${o.key === selected ? 'selected' : ''}>${escapeHtml(t(o.label, lang))}</option>`).join('')}
      </select>
    </div>`;
}

function renderCapDecoder(body, lang) {
  body.innerHTML = `
    <div class="panel stack-sm">
      <h2 class="section-title">${lang === 'ar' ? 'فك كود المكثفات (EIA 3-Digit)' : 'Capacitor Code Decoder'}</h2>
      <div class="formula-bar">Example: 104J = 10 × 10⁴ pF = 100,000 pF = 100 nF = 0.1 µF (±5%)</div>
      <div class="field">
        <label class="field-label" for="cap-code-in">${lang === 'ar' ? 'أدخل الكود المطبوع على المكثف' : 'Printed Capacitor Code'}</label>
        <input type="text" id="cap-code-in" class="input mono" value="104K" maxlength="5" />
      </div>
      <div id="cap-code-out" class="result-grid"></div>
    </div>
  `;
  const run = () => {
    const raw = (body.querySelector('#cap-code-in')?.value || '').trim().toUpperCase();
    const out = body.querySelector('#cap-code-out');
    const m = raw.match(/^(\d{2})(\d)([A-Z])?$/);
    if (!m) {
      out.innerHTML = `<div class="notice notice-warn">${lang === 'ar' ? 'أدخل 3 أرقام مثل 104 أو 473 مع حرف دقة اختياري مثل J/K/M.' : 'Enter 3 digits (e.g. 104, 473) with optional tolerance letter.'}</div>`;
      return;
    }
    const pf = parseInt(m[1], 10) * Math.pow(10, parseInt(m[2], 10));
    const nf = pf / 1000;
    const uf = pf / 1e6;
    const tol = m[3] ? (CAP_TOL[m[3]] || 'Unknown') : '—';
    out.innerHTML = `
      <div class="result-box"><span class="result-label">Picofarads (pF)</span><span class="result-value">${pf.toLocaleString()} pF</span></div>
      <div class="result-box"><span class="result-label">Nanofarads (nF)</span><span class="result-value">${fmtFixed(nf, 3)} nF</span></div>
      <div class="result-box"><span class="result-label">Microfarads (µF)</span><span class="result-value">${fmtFixed(uf, 6)} µF</span></div>
      <div class="result-box"><span class="result-label">Tolerance</span><span class="result-value">${tol}</span></div>
    `;
  };
  body.querySelector('#cap-code-in')?.addEventListener('input', run);
  run();
}
