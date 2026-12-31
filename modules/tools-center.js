/* ELECTROFIX — Technical Tools Center (16 Local Client-Side Utilities, Zero CDN/API) */
import { escapeHtml, showToast, t } from './utils.js';
import { icon } from './icons.js';

const TOOL_LIST = [
  { id: 'json-format', cat: 'code', label: { ar: 'منسّق JSON', en: 'JSON Formatter' } },
  { id: 'json-tree', cat: 'code', label: { ar: 'شجرة JSON', en: 'JSON Tree' } },
  { id: 'html-format', cat: 'code', label: { ar: 'منسّق HTML', en: 'HTML Formatter' } },
  { id: 'css-format', cat: 'code', label: { ar: 'منسّق CSS', en: 'CSS Formatter' } },
  { id: 'js-format', cat: 'code', label: { ar: 'منسّق JS', en: 'JS Formatter' } },
  { id: 'regex', cat: 'text', label: { ar: 'مختبر Regex', en: 'Regex Tester' } },
  { id: 'diff', cat: 'text', label: { ar: 'مقارنة النصوص', en: 'Text Diff' } },
  { id: 'markdown', cat: 'text', label: { ar: 'محرر Markdown', en: 'Markdown Editor' } },
  { id: 'base64', cat: 'encode', label: { ar: 'تشفير Base64', en: 'Base64 Codec' } },
  { id: 'url', cat: 'encode', label: { ar: 'ترميز URL', en: 'URL Codec' } },
  { id: 'qr', cat: 'encode', label: { ar: 'مولّد QR', en: 'QR Generator' } },
  { id: 'color', cat: 'convert', label: { ar: 'محوّل الألوان', en: 'Color Converter' } },
  { id: 'hash', cat: 'security', label: { ar: 'مولّد Hash', en: 'Hash Generator' } },
  { id: 'timestamp', cat: 'convert', label: { ar: 'محوّل الوقت', en: 'Timestamp Conv.' } },
  { id: 'units', cat: 'convert', label: { ar: 'محوّل الوحدات', en: 'Unit Converter' } },
  { id: 'password', cat: 'security', label: { ar: 'مولّد كلمات المرور', en: 'Password Gen.' } }
];

let activeTool = 'json-format';

function copyText(text, lang) {
  if (!text) return;
  navigator.clipboard?.writeText(text).then(
    () => showToast(lang === 'ar' ? 'تم النسخ للحافظة.' : 'Copied to clipboard.', 'ok'),
    () => showToast(lang === 'ar' ? 'تعذّر النسخ تلقائياً.' : 'Clipboard copy unavailable.', 'warn')
  );
}

/* ---------- Code Formatters ---------- */
function formatHtml(src) {
  const tokens = String(src || '').replace(/>\s+</g, '><').trim().split(/(<[^>]+>)/g).filter(Boolean);
  const voidTags = /^(area|base|br|col|embed|hr|img|input|link|meta|param|source|track|wbr)$/i;
  let indent = 0;
  const lines = [];
  for (const tok of tokens) {
    if (tok.startsWith('</')) {
      indent = Math.max(0, indent - 1);
      lines.push('  '.repeat(indent) + tok.trim());
    } else if (tok.startsWith('<!--') || tok.startsWith('<!')) {
      lines.push('  '.repeat(indent) + tok.trim());
    } else if (tok.startsWith('<')) {
      lines.push('  '.repeat(indent) + tok.trim());
      const m = tok.match(/^<([a-zA-Z0-9-]+)/);
      if (m && !tok.endsWith('/>') && !voidTags.test(m[1])) indent++;
    } else if (tok.trim()) {
      lines.push('  '.repeat(indent) + tok.trim());
    }
  }
  return lines.join('\n');
}

function formatCss(src) {
  const clean = String(src || '').replace(/\/\*[\s\S]*?\*\//g, '').replace(/\s+/g, ' ').trim();
  let indent = 0;
  let out = '';
  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (ch === '{') {
      out = out.trimEnd() + ' {\n';
      indent++;
      out += '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out = out.trimEnd() + '\n' + '  '.repeat(indent) + '}\n\n' + '  '.repeat(indent);
    } else if (ch === ';') {
      out += ';\n' + '  '.repeat(indent);
    } else {
      out += ch;
    }
  }
  return out.replace(/\n[ \t]+\n/g, '\n\n').trim();
}

function formatJs(src) {
  const s = String(src || '');
  let indent = 0;
  let out = '';
  let quote = null;
  let escape = false;
  for (let i = 0; i < s.length; i++) {
    const ch = s[i];
    if (quote) {
      out += ch;
      if (escape) escape = false;
      else if (ch === '\\') escape = true;
      else if (ch === quote) quote = null;
      continue;
    }
    if (ch === '"' || ch === "'" || ch === '`') {
      quote = ch;
      out += ch;
    } else if (ch === '{') {
      indent++;
      out = out.trimEnd() + ' {\n' + '  '.repeat(indent);
    } else if (ch === '}') {
      indent = Math.max(0, indent - 1);
      out = out.trimEnd() + '\n' + '  '.repeat(indent) + '}';
    } else if (ch === ';') {
      out += ';\n' + '  '.repeat(indent);
    } else if (ch === '\n' || ch === '\r') {
      if (!out.endsWith('\n' + '  '.repeat(indent))) out += '\n' + '  '.repeat(indent);
    } else {
      if (ch === ' ' && out.endsWith('  '.repeat(indent)) && indent > 0) continue;
      out += ch;
    }
  }
  return out.replace(/\n[ \t]+\n/g, '\n').trim();
}

/* ---------- JSON Tree ---------- */
function renderJsonTreeNode(val, key = null) {
  const keyHtml = key !== null ? `<span class="jt-key">"${escapeHtml(String(key))}"</span>: ` : '';
  if (val === null) return `<div class="jt-leaf">${keyHtml}<span class="jt-null">null</span></div>`;
  if (typeof val === 'boolean') return `<div class="jt-leaf">${keyHtml}<span class="jt-bool">${val}</span></div>`;
  if (typeof val === 'number') return `<div class="jt-leaf">${keyHtml}<span class="jt-num">${val}</span></div>`;
  if (typeof val === 'string') return `<div class="jt-leaf">${keyHtml}<span class="jt-str">"${escapeHtml(val)}"</span></div>`;
  const isArr = Array.isArray(val);
  const entries = isArr ? val.map((v, i) => [i, v]) : Object.entries(val);
  if (!entries.length) return `<div class="jt-leaf">${keyHtml}<span class="mono">${isArr ? '[]' : '{}'}</span></div>`;
  return `<details class="jt-node" open>
    <summary>${keyHtml}<span class="jt-meta">${isArr ? `Array(${entries.length})` : `Object{${entries.length}}`}</span></summary>
    <div class="jt-children">${entries.map(([k, v]) => renderJsonTreeNode(v, isArr ? k : k)).join('')}</div>
  </details>`;
}

/* ---------- Line Diff (LCS) ---------- */
function computeLineDiff(aText, bText) {
  const a = String(aText || '').split('\n');
  const b = String(bText || '').split('\n');
  const m = a.length;
  const n = b.length;
  const dp = Array.from({ length: m + 1 }, () => new Uint16Array(n + 1));
  for (let i = m - 1; i >= 0; i--) {
    for (let j = n - 1; j >= 0; j--) {
      if (a[i] === b[j]) dp[i][j] = dp[i + 1][j + 1] + 1;
      else dp[i][j] = Math.max(dp[i + 1][j], dp[i][j + 1]);
    }
  }
  const out = [];
  let i = 0;
  let j = 0;
  while (i < m && j < n) {
    if (a[i] === b[j]) {
      out.push({ type: 'eq', line: a[i], lnA: i + 1, lnB: j + 1 });
      i++; j++;
    } else if (dp[i + 1][j] >= dp[i][j + 1]) {
      out.push({ type: 'del', line: a[i], lnA: i + 1, lnB: '' });
      i++;
    } else {
      out.push({ type: 'add', line: b[j], lnA: '', lnB: j + 1 });
      j++;
    }
  }
  while (i < m) { out.push({ type: 'del', line: a[i], lnA: i + 1, lnB: '' }); i++; }
  while (j < n) { out.push({ type: 'add', line: b[j], lnA: '', lnB: j + 1 }); j++; }
  return out;
}

/* ---------- Safe Markdown Renderer ---------- */
function renderSafeMarkdown(md) {
  const esc = escapeHtml(String(md || ''));
  const codeBlocks = [];
  let text = esc.replace(/```([\s\S]*?)```/g, (_, code) => {
    const idx = codeBlocks.length;
    codeBlocks.push(`<pre class="formula-box"><code>${code.trim()}</code></pre>`);
    return `@@CODE_${idx}@@`;
  });

  const inline = (line) => line
    .replace(/`([^`]+)`/g, '<code class="mono md-inline-code">$1</code>')
    .replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>')
    .replace(/\*([^*]+)\*/g, '<em>$1</em>')
    .replace(/\[([^\]]+)\]\((https?:\/\/[^\s)]+|#[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>');

  const lines = text.split('\n');
  const html = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (/^@@CODE_\d+@@$/.test(line)) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(codeBlocks[Number(line.match(/\d+/)[0])]);
    } else if (/^###\s+/.test(line)) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<h4>${inline(line.replace(/^###\s+/, ''))}</h4>`);
    } else if (/^##\s+/.test(line)) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<h3>${inline(line.replace(/^##\s+/, ''))}</h3>`);
    } else if (/^#\s+/.test(line)) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<h2>${inline(line.replace(/^#\s+/, ''))}</h2>`);
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) { html.push('<ul class="prose-list">'); inList = true; }
      html.push(`<li>${inline(line.replace(/^[-*]\s+/, ''))}</li>`);
    } else if (/^&gt;\s?/.test(line)) {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<blockquote class="md-quote">${inline(line.replace(/^&gt;\s?/, ''))}</blockquote>`);
    } else if (!line) {
      if (inList) { html.push('</ul>'); inList = false; }
    } else {
      if (inList) { html.push('</ul>'); inList = false; }
      html.push(`<p>${inline(line)}</p>`);
    }
  }
  if (inList) html.push('</ul>');
  return html.join('\n');
}

/* ---------- Color Helpers ---------- */
function hexToRgb(hex) {
  const clean = String(hex || '').replace('#', '').trim();
  const full = clean.length === 3 ? clean.split('').map((c) => c + c).join('') : clean;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const n = parseInt(full, 16);
  return { r: (n >> 16) & 255, g: (n >> 8) & 255, b: n & 255 };
}
function rgbToHex({ r, g, b }) {
  const toH = (v) => Math.max(0, Math.min(255, Math.round(v))).toString(16).padStart(2, '0');
  return `#${toH(r)}${toH(g)}${toH(b)}`.toUpperCase();
}
function rgbToHsl({ r, g, b }) {
  const rn = r / 255; const gn = g / 255; const bn = b / 255;
  const max = Math.max(rn, gn, bn); const min = Math.min(rn, gn, bn);
  const d = max - min;
  let h = 0; let s = 0; const l = (max + min) / 2;
  if (d !== 0) {
    s = d / (1 - Math.abs(2 * l - 1));
    if (max === rn) h = ((gn - bn) / d + 6) % 6;
    else if (max === gn) h = (bn - rn) / d + 2;
    else h = (rn - gn) / d + 4;
    h *= 60;
  }
  return { h: Math.round(h), s: Math.round(s * 100), l: Math.round(l * 100) };
}
function hslToRgb({ h, s, l }) {
  const hn = ((h % 360) + 360) % 360;
  const sn = s / 100; const ln = l / 100;
  const c = (1 - Math.abs(2 * ln - 1)) * sn;
  const x = c * (1 - Math.abs(((hn / 60) % 2) - 1));
  const m = ln - c / 2;
  let r = 0; let g = 0; let b = 0;
  if (hn < 60) [r, g, b] = [c, x, 0];
  else if (hn < 120) [r, g, b] = [x, c, 0];
  else if (hn < 180) [r, g, b] = [0, c, x];
  else if (hn < 240) [r, g, b] = [0, x, c];
  else if (hn < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  return { r: Math.round((r + m) * 255), g: Math.round((g + m) * 255), b: Math.round((b + m) * 255) };
}
function relLum({ r, g, b }) {
  const ch = (v) => { const s = v / 255; return s <= 0.03928 ? s / 12.92 : ((s + 0.055) / 1.055) ** 2.4; };
  return 0.2126 * ch(r) + 0.7152 * ch(g) + 0.0722 * ch(b);
}
function contrastRatio(rgb1, rgb2) {
  const l1 = relLum(rgb1); const l2 = relLum(rgb2);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

/* ---------- Pure JS QR Code Generator (ISO/IEC 18004, V1–V6, Byte Mode, EC-L) ---------- */
const GF_EXP = new Uint8Array(512);
const GF_LOG = new Uint8Array(256);
(() => {
  let x = 1;
  for (let i = 0; i < 255; i++) {
    GF_EXP[i] = x;
    GF_LOG[x] = i;
    x <<= 1;
    if (x & 0x100) x ^= 0x11d;
  }
  for (let i = 255; i < 512; i++) GF_EXP[i] = GF_EXP[i - 255];
})();
const gfMul = (a, b) => (a && b ? GF_EXP[GF_LOG[a] + GF_LOG[b]] : 0);

function rsEncode(data, ecLen) {
  let gen = [1];
  for (let i = 0; i < ecLen; i++) {
    const next = new Array(gen.length + 1).fill(0);
    const root = GF_EXP[i];
    for (let j = 0; j < gen.length; j++) {
      next[j] ^= gen[j];
      next[j + 1] ^= gfMul(gen[j], root);
    }
    gen = next;
  }
  const rem = new Uint8Array(ecLen);
  for (let i = 0; i < data.length; i++) {
    const factor = data[i] ^ rem[0];
    rem.copyWithin(0, 1);
    rem[ecLen - 1] = 0;
    for (let j = 0; j < ecLen; j++) rem[j] ^= gfMul(gen[j + 1], factor);
  }
  return rem;
}

const QR_SPECS = [
  { v: 1, size: 21, dataBytes: 19, ecPerBlock: 7, blocks: 1, align: [] },
  { v: 2, size: 25, dataBytes: 34, ecPerBlock: 10, blocks: 1, align: [6, 18] },
  { v: 3, size: 29, dataBytes: 55, ecPerBlock: 15, blocks: 1, align: [6, 22] },
  { v: 4, size: 33, dataBytes: 80, ecPerBlock: 20, blocks: 1, align: [6, 26] },
  { v: 5, size: 37, dataBytes: 108, ecPerBlock: 26, blocks: 1, align: [6, 30] },
  { v: 6, size: 41, dataBytes: 136, ecPerBlock: 18, blocks: 2, align: [6, 34] }
];

function formatBits(mask) {
  // EC-L = 01
  const data = (0b01 << 3) | mask;
  let rem = data << 10;
  for (let i = 14; i >= 10; i--) {
    if ((rem >> i) & 1) rem ^= 0x537 << (i - 10);
  }
  return ((data << 10) | rem) ^ 0x5412;
}

export function generateQrMatrix(text) {
  const bytes = new TextEncoder().encode(String(text || ''));
  const spec = QR_SPECS.find((s) => bytes.length <= s.dataBytes - 2);
  if (!spec) throw new Error('Text too long for QR Version 1–6 (max 134 UTF-8 bytes).');

  // Bitstream: Byte mode (0100), 8-bit length, data, terminator, padding
  const bits = [];
  const pushBits = (val, len) => { for (let i = len - 1; i >= 0; i--) bits.push((val >> i) & 1); };
  pushBits(0b0100, 4);
  pushBits(bytes.length, 8);
  for (const b of bytes) pushBits(b, 8);
  const maxBits = spec.dataBytes * 8;
  for (let i = 0; i < 4 && bits.length < maxBits; i++) bits.push(0);
  while (bits.length % 8 !== 0) bits.push(0);
  const codewords = [];
  for (let i = 0; i < bits.length; i += 8) {
    let cw = 0;
    for (let j = 0; j < 8; j++) cw = (cw << 1) | bits[i + j];
    codewords.push(cw);
  }
  const pads = [0xec, 0x11];
  for (let p = 0; codewords.length < spec.dataBytes; p++) codewords.push(pads[p % 2]);

  // Split blocks & compute RS EC
  const blkLen = spec.dataBytes / spec.blocks;
  const dataBlocks = [];
  const ecBlocks = [];
  for (let b = 0; b < spec.blocks; b++) {
    const slice = Uint8Array.from(codewords.slice(b * blkLen, (b + 1) * blkLen));
    dataBlocks.push(slice);
    ecBlocks.push(rsEncode(slice, spec.ecPerBlock));
  }
  const finalBytes = [];
  for (let i = 0; i < blkLen; i++) for (const db of dataBlocks) finalBytes.push(db[i]);
  for (let i = 0; i < spec.ecPerBlock; i++) for (const eb of ecBlocks) finalBytes.push(eb[i]);

  const N = spec.size;
  const grid = Array.from({ length: N }, () => new Int8Array(N).fill(-1));
  const reserved = Array.from({ length: N }, () => new Uint8Array(N));

  const setFixed = (r, c, v) => {
    if (r >= 0 && r < N && c >= 0 && c < N) { grid[r][c] = v ? 1 : 0; reserved[r][c] = 1; }
  };
  const drawFinder = (r0, c0) => {
    for (let dr = -1; dr <= 7; dr++) {
      for (let dc = -1; dc <= 7; dc++) {
        const inside = dr >= 0 && dr <= 6 && dc >= 0 && dc <= 6;
        const onBorder = dr === 0 || dr === 6 || dc === 0 || dc === 6;
        const inCore = dr >= 2 && dr <= 4 && dc >= 2 && dc <= 4;
        setFixed(r0 + dr, c0 + dc, inside && (onBorder || inCore));
      }
    }
  };
  drawFinder(0, 0);
  drawFinder(0, N - 7);
  drawFinder(N - 7, 0);

  // Timing patterns
  for (let i = 8; i < N - 8; i++) {
    setFixed(6, i, i % 2 === 0);
    setFixed(i, 6, i % 2 === 0);
  }
  // Dark module
  setFixed(4 * spec.v + 9, 8, 1);

  // Alignment patterns
  for (const ar of spec.align) {
    for (const ac of spec.align) {
      if ((ar === 6 && ac === 6) || (ar === 6 && ac === N - 7) || (ar === N - 7 && ac === 6)) continue;
      for (let dr = -2; dr <= 2; dr++) {
        for (let dc = -2; dc <= 2; dc++) {
          const val = Math.max(Math.abs(dr), Math.abs(dc)) !== 1;
          setFixed(ar + dr, ac + dc, val);
        }
      }
    }
  }

  // Reserve format info cells
  for (let i = 0; i < 9; i++) {
    if (i !== 6) { reserved[8][i] = 1; reserved[i][8] = 1; }
  }
  for (let i = 0; i < 8; i++) {
    reserved[8][N - 1 - i] = 1;
    reserved[N - 1 - i][8] = 1;
  }

  // Place data bits (zigzag upward/downward)
  const bitStream = [];
  for (const byte of finalBytes) for (let i = 7; i >= 0; i--) bitStream.push((byte >> i) & 1);
  let bi = 0;
  let up = true;
  for (let col = N - 1; col >= 1; col -= 2) {
    if (col === 6) col--;
    for (let step = 0; step < N; step++) {
      const r = up ? N - 1 - step : step;
      for (const c of [col, col - 1]) {
        if (!reserved[r][c]) {
          grid[r][c] = bi < bitStream.length ? bitStream[bi++] : 0;
        }
      }
    }
    up = !up;
  }

  const maskFns = [
    (r, c) => (r + c) % 2 === 0,
    (r) => r % 2 === 0,
    (_, c) => c % 3 === 0,
    (r, c) => (r + c) % 3 === 0,
    (r, c) => (Math.floor(r / 2) + Math.floor(c / 3)) % 2 === 0,
    (r, c) => ((r * c) % 2 + (r * c) % 3) === 0,
    (r, c) => (((r * c) % 2 + (r * c) % 3) % 2) === 0,
    (r, c) => (((r + c) % 2 + (r * c) % 3) % 2) === 0
  ];

  const applyMaskAndFormat = (maskIdx) => {
    const m = grid.map((row) => Int8Array.from(row));
    const fn = maskFns[maskIdx];
    for (let r = 0; r < N; r++) {
      for (let c = 0; c < N; c++) {
        if (!reserved[r][c] && fn(r, c)) m[r][c] ^= 1;
      }
    }
    const fmt = formatBits(maskIdx);
    const fBit = (k) => (fmt >> k) & 1;
    // Top-left horizontal & vertical
    const tlCoordsH = [0, 1, 2, 3, 4, 5, 7, 8];
    tlCoordsH.forEach((c, i) => { m[8][c] = fBit(14 - i); });
    const tlCoordsV = [7, 5, 4, 3, 2, 1, 0];
    tlCoordsV.forEach((r, i) => { m[r][8] = fBit(6 - i); });
    // Bottom-left vertical (bits 14..8) & top-right horizontal (bits 7..0)
    for (let i = 0; i < 7; i++) m[N - 1 - i][8] = fBit(14 - i);
    for (let i = 0; i < 8; i++) m[8][N - 8 + i] = fBit(7 - i);
    return m;
  };

  let bestMask = 0;
  let bestScore = Infinity;
  let bestGrid = null;
  for (let k = 0; k < 8; k++) {
    const cand = applyMaskAndFormat(k);
    let score = 0;
    for (let r = 0; r < N; r++) {
      let run = 1;
      for (let c = 1; c < N; c++) {
        if (cand[r][c] === cand[r][c - 1]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    for (let c = 0; c < N; c++) {
      let run = 1;
      for (let r = 1; r < N; r++) {
        if (cand[r][c] === cand[r - 1][c]) run++;
        else { if (run >= 5) score += run - 2; run = 1; }
      }
      if (run >= 5) score += run - 2;
    }
    if (score < bestScore) { bestScore = score; bestMask = k; bestGrid = cand; }
  }
  return { grid: bestGrid, size: N, version: spec.v, mask: bestMask };
}

function qrToSvg(qr, cellPx = 8) {
  const qz = 4;
  const dim = (qr.size + qz * 2) * cellPx;
  let paths = '';
  for (let r = 0; r < qr.size; r++) {
    for (let c = 0; c < qr.size; c++) {
      if (qr.grid[r][c]) {
        paths += `M${(c + qz) * cellPx},${(r + qz) * cellPx}h${cellPx}v${cellPx}h-${cellPx}z`;
      }
    }
  }
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${dim} ${dim}" width="${Math.min(dim, 280)}" height="${Math.min(dim, 280)}" shape-rendering="crispEdges"><rect width="${dim}" height="${dim}" fill="#ffffff"/><path d="${paths}" fill="#0a0f18"/></svg>`;
}

/* ---------- Unit Converter Specs ---------- */
const UNIT_GROUPS = {
  length: { label: { ar: 'الطول', en: 'Length' }, units: { m: 1, cm: 0.01, mm: 0.001, km: 1000, in: 0.0254, ft: 0.3048 } },
  mass: { label: { ar: 'الكتلة', en: 'Mass' }, units: { kg: 1, g: 0.001, mg: 1e-6, lb: 0.453592, oz: 0.0283495 } },
  data: { label: { ar: 'البيانات', en: 'Data' }, units: { B: 1, KB: 1024, MB: 1024 ** 2, GB: 1024 ** 3, TB: 1024 ** 4 } },
  power: { label: { ar: 'القدرة', en: 'Power' }, units: { W: 1, mW: 0.001, kW: 1000, MW: 1e6, hp: 745.7 } },
  freq: { label: { ar: 'التردد', en: 'Frequency' }, units: { Hz: 1, kHz: 1e3, MHz: 1e6, GHz: 1e9 } },
  electrical: { label: { ar: 'الجهد / المقاومة', en: 'Voltage / Ω' }, units: { 'V/Ω': 1, 'mV/mΩ': 0.001, 'kV/kΩ': 1000, 'MV/MΩ': 1e6 } },
  temp: { label: { ar: 'الحرارة', en: 'Temperature' }, units: { C: 1, F: 1, K: 1 } }
};

function convertTemp(val, from, to) {
  let c = val;
  if (from === 'F') c = (val - 32) * (5 / 9);
  else if (from === 'K') c = val - 273.15;
  if (to === 'F') return c * (9 / 5) + 32;
  if (to === 'K') return c + 273.15;
  return c;
}

/* ---------- Main Render ---------- */
export function renderToolsCenter(container, { lang }) {
  const ar = lang === 'ar';

  const drawTool = () => {
    const pane = container.querySelector('#tc-pane');
    if (!pane) return;

    switch (activeTool) {
      case 'json-format':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'منسّق ومدقّق JSON' : 'JSON Formatter & Validator'}</h2>
            <textarea class="textarea mono" id="jf-in" rows="8" placeholder='{"app":"ELECTROFIX","pages":347,"offline":true}'>{"app":"ELECTROFIX","version":3,"library":{"sections":6,"pages":347}}</textarea>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="jf-pretty">${ar ? 'تنسيق (Pretty)' : 'Format'}</button>
              <button type="button" class="btn btn-secondary" id="jf-mini">${ar ? 'ضغط (Minify)' : 'Minify'}</button>
              <button type="button" class="btn btn-ghost" id="jf-copy">${icon('copy', 14)}<span>${ar ? 'نسخ' : 'Copy'}</span></button>
            </div>
            <div id="jf-status" class="meta-line"></div>
            <pre class="formula-box tc-out" id="jf-out"></pre>
          </div>`;
        {
          const run = (spaces) => {
            try {
              const obj = JSON.parse(pane.querySelector('#jf-in').value);
              const out = JSON.stringify(obj, null, spaces);
              pane.querySelector('#jf-out').textContent = out;
              pane.querySelector('#jf-status').textContent = ar ? `JSON صالح (${out.length} حرف)` : `Valid JSON (${out.length} chars)`;
            } catch (e) {
              pane.querySelector('#jf-status').textContent = `${ar ? 'خطأ:' : 'Error:'} ${e.message}`;
              pane.querySelector('#jf-out').textContent = '';
            }
          };
          pane.querySelector('#jf-pretty').onclick = () => run(2);
          pane.querySelector('#jf-mini').onclick = () => run(0);
          pane.querySelector('#jf-copy').onclick = () => copyText(pane.querySelector('#jf-out').textContent, lang);
          run(2);
        }
        break;

      case 'json-tree':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'عارض شجرة JSON التفاعلي' : 'Interactive JSON Tree Viewer'}</h2>
            <textarea class="textarea mono" id="jt-in" rows="6">{"platform":"ELECTROFIX","sections":["electronics","windows","servers","dev","ai"],"stats":{"pages":347,"tools":16,"offline":true}}</textarea>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="jt-build">${ar ? 'بناء الشجرة' : 'Render Tree'}</button>
              <button type="button" class="btn btn-secondary" id="jt-expand">${ar ? 'توسيع الكل' : 'Expand All'}</button>
              <button type="button" class="btn btn-ghost" id="jt-collapse">${ar ? 'طي الكل' : 'Collapse All'}</button>
            </div>
            <div id="jt-view" class="panel jt-root"></div>
          </div>`;
        {
          const build = () => {
            const view = pane.querySelector('#jt-view');
            try {
              const obj = JSON.parse(pane.querySelector('#jt-in').value);
              view.innerHTML = renderJsonTreeNode(obj);
            } catch (e) {
              view.innerHTML = `<span class="notice notice-danger">${escapeHtml(e.message)}</span>`;
            }
          };
          pane.querySelector('#jt-build').onclick = build;
          pane.querySelector('#jt-expand').onclick = () => pane.querySelectorAll('#jt-view details').forEach((d) => { d.open = true; });
          pane.querySelector('#jt-collapse').onclick = () => pane.querySelectorAll('#jt-view details').forEach((d) => { d.open = false; });
          build();
        }
        break;

      case 'html-format':
      case 'css-format':
      case 'js-format': {
        const samples = {
          'html-format': '<div class="card"><h2>ELECTROFIX</h2><p>Offline-first <strong>library</strong></p></div>',
          'css-format': '.card{display:flex;gap:12px;padding:16px;border:1px solid #334}.card:hover{border-color:#0af}',
          'js-format': 'function add(a,b){if(a>0){return a+b;}return b;}console.log(add(2,3));'
        };
        const fnMap = { 'html-format': formatHtml, 'css-format': formatCss, 'js-format': formatJs };
        const titles = {
          'html-format': ar ? 'منسّق HTML' : 'HTML Formatter',
          'css-format': ar ? 'منسّق CSS' : 'CSS Formatter',
          'js-format': ar ? 'منسّق JavaScript' : 'JavaScript Formatter'
        };
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${titles[activeTool]}</h2>
            <textarea class="textarea mono" id="cf-in" rows="7">${escapeHtml(samples[activeTool])}</textarea>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="cf-run">${ar ? 'تنسيق الكود' : 'Format Code'}</button>
              <button type="button" class="btn btn-ghost" id="cf-copy">${icon('copy', 14)}<span>${ar ? 'نسخ الناتج' : 'Copy Output'}</span></button>
            </div>
            <pre class="formula-box tc-out" id="cf-out"></pre>
          </div>`;
        const run = () => { pane.querySelector('#cf-out').textContent = fnMap[activeTool](pane.querySelector('#cf-in').value); };
        pane.querySelector('#cf-run').onclick = run;
        pane.querySelector('#cf-copy').onclick = () => copyText(pane.querySelector('#cf-out').textContent, lang);
        run();
        break;
      }

      case 'regex':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'مختبر التعبيرات النمطية (Regex)' : 'Regex Tester'}</h2>
            <div class="search-controls-grid">
              <input type="text" class="input mono" id="rx-pat" value="\\b(MOSFET|SMPS|UPS)\\b" placeholder="Pattern..." />
              <input type="text" class="input mono" id="rx-flags" value="gi" placeholder="Flags (gimsu)" />
            </div>
            <textarea class="textarea mono" id="rx-text" rows="5">Check the MOSFET gate driver inside the SMPS and verify the UPS battery pack.</textarea>
            <div id="rx-meta" class="meta-line"></div>
            <div class="panel tc-highlight-box mono" id="rx-preview"></div>
          </div>`;
        {
          const run = () => {
            const pat = pane.querySelector('#rx-pat').value;
            const flRaw = pane.querySelector('#rx-flags').value.replace(/[^dgimsuvy]/g, '');
            const flags = flRaw.includes('g') ? flRaw : `${flRaw}g`;
            const text = pane.querySelector('#rx-text').value;
            try {
              const rx = new RegExp(pat, flags);
              let out = '';
              let last = 0;
              let count = 0;
              let m;
              while ((m = rx.exec(text)) !== null) {
                if (m[0].length === 0) { rx.lastIndex++; continue; }
                out += escapeHtml(text.slice(last, m.index)) + `<mark class="search-mark">${escapeHtml(m[0])}</mark>`;
                last = m.index + m[0].length;
                count++;
                if (count > 300) break;
              }
              out += escapeHtml(text.slice(last));
              pane.querySelector('#rx-preview').innerHTML = out;
              pane.querySelector('#rx-meta').textContent = ar ? `عدد التطابقات: ${count}` : `Matches found: ${count}`;
            } catch (e) {
              pane.querySelector('#rx-meta').textContent = e.message;
              pane.querySelector('#rx-preview').textContent = text;
            }
          };
          ['#rx-pat', '#rx-flags', '#rx-text'].forEach((s) => pane.querySelector(s).addEventListener('input', run));
          run();
        }
        break;

      case 'diff':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'مقارنة النصوص (Line Diff)' : 'Text Diff Viewer'}</h2>
            <div class="grid-2">
              <textarea class="textarea mono" id="df-a" rows="7">voltage = 12\ncurrent = 2\npower = voltage * current\nmode = "buck"</textarea>
              <textarea class="textarea mono" id="df-b" rows="7">voltage = 24\ncurrent = 2\nefficiency = 0.92\npower = voltage * current\nmode = "buck"</textarea>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="df-run">${ar ? 'مقارنة الآن' : 'Compare'}</button>
              <span class="meta-line mono" id="df-stats"></span>
            </div>
            <div class="diff-view mono" id="df-out"></div>
          </div>`;
        {
          const run = () => {
            const rows = computeLineDiff(pane.querySelector('#df-a').value, pane.querySelector('#df-b').value);
            const adds = rows.filter((r) => r.type === 'add').length;
            const dels = rows.filter((r) => r.type === 'del').length;
            pane.querySelector('#df-stats').textContent = `+${adds} / -${dels}`;
            pane.querySelector('#df-out').innerHTML = rows.map((r) => `
              <div class="diff-line diff-${r.type}">
                <span class="diff-gutter">${r.type === 'add' ? '+' : r.type === 'del' ? '-' : ' '}</span>
                <span class="diff-code">${escapeHtml(r.line)}</span>
              </div>`).join('');
          };
          pane.querySelector('#df-run').onclick = run;
          run();
        }
        break;

      case 'markdown':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'محرر Markdown بمعاينة فورية آمنة' : 'Markdown Editor (Safe Preview)'}</h2>
            <div class="grid-2">
              <textarea class="textarea mono" id="md-in" rows="12"># ملاحظة فحص SMPS\n\n- تحقق من **الفيوز** و*المكثف الرئيسي*\n- احسب القدرة: \`P = V * I\`\n\n> فرّغ المكثفات دائماً قبل القياس\n\n\`\`\`\nVout = D * Vin\n\`\`\`</textarea>
              <div class="panel md-preview" id="md-out"></div>
            </div>
          </div>`;
        {
          const run = () => { pane.querySelector('#md-out').innerHTML = renderSafeMarkdown(pane.querySelector('#md-in').value); };
          pane.querySelector('#md-in').addEventListener('input', run);
          run();
        }
        break;

      case 'base64':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'ترميز وفك Base64 (دعم كامل للعربية UTF-8)' : 'Base64 Encoder / Decoder (UTF-8)'}</h2>
            <textarea class="textarea mono" id="b64-in" rows="4">ELECTROFIX — منصة الهندسة</textarea>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="b64-enc">${ar ? 'ترميز إلى Base64' : 'Encode'}</button>
              <button type="button" class="btn btn-secondary" id="b64-dec">${ar ? 'فك Base64' : 'Decode'}</button>
              <button type="button" class="btn btn-ghost" id="b64-copy">${icon('copy', 14)}<span>${ar ? 'نسخ' : 'Copy'}</span></button>
            </div>
            <pre class="formula-box tc-out" id="b64-out"></pre>
          </div>`;
        {
          const encode = (s) => {
            const bytes = new TextEncoder().encode(s);
            let bin = '';
            bytes.forEach((b) => { bin += String.fromCharCode(b); });
            return btoa(bin);
          };
          const decode = (s) => {
            const bin = atob(s.trim());
            const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
            return new TextDecoder().decode(bytes);
          };
          pane.querySelector('#b64-enc').onclick = () => {
            pane.querySelector('#b64-out').textContent = encode(pane.querySelector('#b64-in').value);
          };
          pane.querySelector('#b64-dec').onclick = () => {
            try { pane.querySelector('#b64-out').textContent = decode(pane.querySelector('#b64-in').value); }
            catch (e) { pane.querySelector('#b64-out').textContent = e.message; }
          };
          pane.querySelector('#b64-copy').onclick = () => copyText(pane.querySelector('#b64-out').textContent, lang);
          pane.querySelector('#b64-out').textContent = encode(pane.querySelector('#b64-in').value);
        }
        break;

      case 'url':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'ترميز وفك روابط URL' : 'URL Encoder / Decoder'}</h2>
            <textarea class="textarea mono" id="url-in" rows="4">https://humamsbr24.github.io/Lessons-and-Explanations/?q=مكثف كهربائي</textarea>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="url-enc-c">${ar ? 'ترميز مكون (Component)' : 'Encode Component'}</button>
              <button type="button" class="btn btn-secondary" id="url-enc-u">${ar ? 'ترميز رابط كامل' : 'Encode URI'}</button>
              <button type="button" class="btn btn-secondary" id="url-dec">${ar ? 'فك الترميز' : 'Decode'}</button>
              <button type="button" class="btn btn-ghost" id="url-copy">${icon('copy', 14)}<span>${ar ? 'نسخ' : 'Copy'}</span></button>
            </div>
            <pre class="formula-box tc-out" id="url-out"></pre>
          </div>`;
        {
          const out = pane.querySelector('#url-out');
          const inp = pane.querySelector('#url-in');
          pane.querySelector('#url-enc-c').onclick = () => { out.textContent = encodeURIComponent(inp.value); };
          pane.querySelector('#url-enc-u').onclick = () => { out.textContent = encodeURI(inp.value); };
          pane.querySelector('#url-dec').onclick = () => {
            try { out.textContent = decodeURIComponent(inp.value); } catch (e) { out.textContent = e.message; }
          };
          pane.querySelector('#url-copy').onclick = () => copyText(out.textContent, lang);
          out.textContent = encodeURI(inp.value);
        }
        break;

      case 'qr':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'مولّد رمز QR محلي (دون خادم)' : 'Local QR Code Generator (Offline)'}</h2>
            <input type="text" class="input mono" id="qr-in" value="https://humamsbr24.github.io/Lessons-and-Explanations/" placeholder="${ar ? 'أدخل نصاً أو رابطاً (حتى 134 بايت)...' : 'Enter text or URL (max 134 bytes)...'}" />
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="qr-gen">${ar ? 'توليد الرمز' : 'Generate QR'}</button>
              <button type="button" class="btn btn-secondary" id="qr-dl-svg">${ar ? 'تنزيل SVG' : 'Download SVG'}</button>
              <button type="button" class="btn btn-ghost" id="qr-dl-png">${ar ? 'تنزيل PNG' : 'Download PNG'}</button>
            </div>
            <div id="qr-meta" class="meta-line"></div>
            <div class="qr-preview-box" id="qr-box"></div>
          </div>`;
        {
          let lastSvg = '';
          let lastQr = null;
          const run = () => {
            const box = pane.querySelector('#qr-box');
            const meta = pane.querySelector('#qr-meta');
            try {
              const qr = generateQrMatrix(pane.querySelector('#qr-in').value.trim() || 'ELECTROFIX');
              lastQr = qr;
              lastSvg = qrToSvg(qr, 8);
              box.innerHTML = lastSvg;
              meta.textContent = `QR V${qr.version} (${qr.size}×${qr.size}) · EC-L · Mask ${qr.mask}`;
            } catch (e) {
              lastSvg = '';
              lastQr = null;
              box.innerHTML = `<span class="notice notice-danger">${escapeHtml(e.message)}</span>`;
              meta.textContent = '';
            }
          };
          pane.querySelector('#qr-gen').onclick = run;
          pane.querySelector('#qr-dl-svg').onclick = () => {
            if (!lastSvg) return;
            const blob = new Blob([lastSvg], { type: 'image/svg+xml' });
            const a = document.createElement('a');
            a.href = URL.createObjectURL(blob);
            a.download = 'electrofix-qr.svg';
            a.click();
            setTimeout(() => URL.revokeObjectURL(a.href), 2000);
          };
          pane.querySelector('#qr-dl-png').onclick = () => {
            if (!lastQr) return;
            const scale = 10; const qz = 4; const dim = (lastQr.size + qz * 2) * scale;
            const c = document.createElement('canvas'); c.width = dim; c.height = dim;
            const ctx = c.getContext('2d');
            ctx.fillStyle = '#ffffff'; ctx.fillRect(0, 0, dim, dim);
            ctx.fillStyle = '#0a0f18';
            for (let r = 0; r < lastQr.size; r++) for (let col = 0; col < lastQr.size; col++) {
              if (lastQr.grid[r][col]) ctx.fillRect((col + qz) * scale, (r + qz) * scale, scale, scale);
            }
            const a = document.createElement('a');
            a.href = c.toDataURL('image/png');
            a.download = 'electrofix-qr.png';
            a.click();
          };
          run();
        }
        break;

      case 'color':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'محوّل الألوان وحاسبة التباين WCAG' : 'Color Converter & WCAG Contrast'}</h2>
            <div class="grid-2">
              <div class="field">
                <label class="field-label">${ar ? 'اللون الأساسي (Foreground)' : 'Primary Color'}</label>
                <div class="row-wrap">
                  <input type="color" id="clr-pick" value="#1D9BF0" style="width:48px;height:40px;border:none;background:none;cursor:pointer;" />
                  <input type="text" class="input mono" id="clr-hex" value="#1D9BF0" />
                </div>
              </div>
              <div class="field">
                <label class="field-label">${ar ? 'لون الخلفية للمقارنة' : 'Background for Contrast'}</label>
                <div class="row-wrap">
                  <input type="color" id="clr-bg-pick" value="#090F17" style="width:48px;height:40px;border:none;background:none;cursor:pointer;" />
                  <input type="text" class="input mono" id="clr-bg-hex" value="#090F17" />
                </div>
              </div>
            </div>
            <div class="result-grid" id="clr-out"></div>
            <div class="panel" id="clr-sample" style="text-align:center;font-weight:600;padding:18px;">ELECTROFIX — معاينة التباين / Contrast Preview</div>
          </div>`;
        {
          const update = () => {
            const rgb = hexToRgb(pane.querySelector('#clr-hex').value);
            const bgRgb = hexToRgb(pane.querySelector('#clr-bg-hex').value);
            if (!rgb || !bgRgb) return;
            const hsl = rgbToHsl(rgb);
            const ratio = contrastRatio(rgb, bgRgb);
            const grade = ratio >= 7 ? 'AAA' : ratio >= 4.5 ? 'AA' : ratio >= 3 ? 'AA Large' : 'Fail';
            pane.querySelector('#clr-out').innerHTML = `
              <div class="result-box"><span class="result-label">HEX</span><span class="result-value mono">${rgbToHex(rgb)}</span></div>
              <div class="result-box"><span class="result-label">RGB</span><span class="result-value mono">${rgb.r}, ${rgb.g}, ${rgb.b}</span></div>
              <div class="result-box"><span class="result-label">HSL</span><span class="result-value mono">${hsl.h}°, ${hsl.s}%, ${hsl.l}%</span></div>
              <div class="result-box"><span class="result-label">WCAG Contrast</span><span class="result-value mono">${ratio.toFixed(2)}:1 (${grade})</span></div>
            `;
            const sample = pane.querySelector('#clr-sample');
            sample.style.color = rgbToHex(rgb);
            sample.style.backgroundColor = rgbToHex(bgRgb);
            const backHex = rgbToHex(hslToRgb(hsl));
            sample.title = backHex;
          };
          pane.querySelector('#clr-pick').oninput = (e) => { pane.querySelector('#clr-hex').value = e.target.value.toUpperCase(); update(); };
          pane.querySelector('#clr-bg-pick').oninput = (e) => { pane.querySelector('#clr-bg-hex').value = e.target.value.toUpperCase(); update(); };
          pane.querySelector('#clr-hex').oninput = update;
          pane.querySelector('#clr-bg-hex').oninput = update;
          update();
        }
        break;

      case 'hash':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'مولّد البصمات (Web Crypto Hash)' : 'Hash Generator (Web Crypto API)'}</h2>
            <textarea class="textarea mono" id="hs-in" rows="4">ELECTROFIX Professional</textarea>
            <button type="button" class="btn btn-primary" id="hs-run" style="align-self:flex-start;">${ar ? 'حساب SHA' : 'Compute Hashes'}</button>
            <div class="list-rows" id="hs-out"></div>
          </div>`;
        {
          const run = async () => {
            const out = pane.querySelector('#hs-out');
            if (!crypto?.subtle) {
              out.innerHTML = `<div class="list-row">${ar ? 'Web Crypto غير متاح في هذا السياق (يتطلب HTTPS أو localhost).' : 'Web Crypto requires HTTPS or localhost.'}</div>`;
              return;
            }
            const data = new TextEncoder().encode(pane.querySelector('#hs-in').value);
            const algos = ['SHA-1', 'SHA-256', 'SHA-384', 'SHA-512'];
            const rows = [];
            for (const alg of algos) {
              const buf = await crypto.subtle.digest(alg, data);
              const hex = Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
              rows.push(`<div class="list-row" style="flex-wrap:wrap;gap:8px;"><div class="list-row-main" style="min-width:0;flex:1;"><span class="meta-line">${alg}</span><span class="mono" style="word-break:break-all;font-size:0.78rem;">${hex}</span></div><button type="button" class="btn btn-ghost btn-sm" data-copy-hash="${hex}">${ar ? 'نسخ' : 'Copy'}</button></div>`);
            }
            out.innerHTML = rows.join('');
            out.querySelectorAll('[data-copy-hash]').forEach((b) => { b.onclick = () => copyText(b.getAttribute('data-copy-hash'), lang); });
          };
          pane.querySelector('#hs-run').onclick = run;
          run();
        }
        break;

      case 'timestamp':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'محوّل الطابع الزمني (Unix ↔ Date)' : 'Timestamp Converter'}</h2>
            <div class="row-wrap">
              <input type="text" class="input mono" id="ts-in" value="${Math.floor(Date.now() / 1000)}" style="max-width:260px;" />
              <button type="button" class="btn btn-primary" id="ts-now">${ar ? 'الآن' : 'Now'}</button>
              <button type="button" class="btn btn-secondary" id="ts-conv">${ar ? 'تحويل' : 'Convert'}</button>
            </div>
            <div class="result-grid" id="ts-out"></div>
          </div>`;
        {
          const run = () => {
            const raw = pane.querySelector('#ts-in').value.trim();
            let d;
            if (/^-?\d+$/.test(raw)) {
              const num = Number(raw);
              d = new Date(Math.abs(num) > 1e12 ? num : num * 1000);
            } else {
              d = new Date(raw);
            }
            if (Number.isNaN(d.getTime())) {
              pane.querySelector('#ts-out').innerHTML = `<div class="notice notice-danger">${ar ? 'قيمة تاريخ أو طابع زمني غير صالحة.' : 'Invalid timestamp or date string.'}</div>`;
              return;
            }
            pane.querySelector('#ts-out').innerHTML = `
              <div class="result-box"><span class="result-label">Unix (sec)</span><span class="result-value mono">${Math.floor(d.getTime() / 1000)}</span></div>
              <div class="result-box"><span class="result-label">Unix (ms)</span><span class="result-value mono">${d.getTime()}</span></div>
              <div class="result-box"><span class="result-label">ISO / UTC</span><span class="result-value mono" style="font-size:0.84rem;">${d.toISOString()}</span></div>
              <div class="result-box"><span class="result-label">${ar ? 'التوقيت المحلي' : 'Local'}</span><span class="result-value mono" style="font-size:0.84rem;">${d.toLocaleString()}</span></div>
            `;
          };
          pane.querySelector('#ts-now').onclick = () => { pane.querySelector('#ts-in').value = String(Math.floor(Date.now() / 1000)); run(); };
          pane.querySelector('#ts-conv').onclick = run;
          run();
        }
        break;

      case 'units':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'محوّل الوحدات الهندسية' : 'Engineering Unit Converter'}</h2>
            <div class="grid-4">
              <div class="field"><label class="field-label">${ar ? 'الفئة' : 'Category'}</label>
                <select class="select" id="un-cat">${Object.entries(UNIT_GROUPS).map(([k, v]) => `<option value="${k}">${escapeHtml(t(v.label, lang))}</option>`).join('')}</select>
              </div>
              <div class="field"><label class="field-label">${ar ? 'القيمة' : 'Value'}</label><input type="number" class="input mono" id="un-val" value="1" step="any" /></div>
              <div class="field"><label class="field-label">${ar ? 'من' : 'From'}</label><select class="select mono" id="un-from"></select></div>
              <div class="field"><label class="field-label">${ar ? 'إلى' : 'To'}</label><select class="select mono" id="un-to"></select></div>
            </div>
            <div class="result-box"><span class="result-label">${ar ? 'النتيجة' : 'Converted Result'}</span><span class="result-value mono" id="un-out">—</span></div>
          </div>`;
        {
          const catEl = pane.querySelector('#un-cat');
          const fromEl = pane.querySelector('#un-from');
          const toEl = pane.querySelector('#un-to');
          const valEl = pane.querySelector('#un-val');
          const outEl = pane.querySelector('#un-out');
          const populateUnits = () => {
            const keys = Object.keys(UNIT_GROUPS[catEl.value].units);
            fromEl.innerHTML = keys.map((k) => `<option value="${k}">${k}</option>`).join('');
            toEl.innerHTML = keys.map((k, i) => `<option value="${k}" ${i === 1 ? 'selected' : ''}>${k}</option>`).join('');
            calc();
          };
          const calc = () => {
            const v = parseFloat(valEl.value);
            if (!Number.isFinite(v)) { outEl.textContent = '—'; return; }
            const cat = catEl.value;
            const res = cat === 'temp'
              ? convertTemp(v, fromEl.value, toEl.value)
              : (v * UNIT_GROUPS[cat].units[fromEl.value]) / UNIT_GROUPS[cat].units[toEl.value];
            outEl.textContent = `${Number(res.toPrecision(8))} ${toEl.value}`;
          };
          catEl.onchange = populateUnits;
          [fromEl, toEl, valEl].forEach((el) => el.addEventListener('input', calc));
          populateUnits();
        }
        break;

      case 'password':
        pane.innerHTML = `
          <div class="stack-sm">
            <h2 class="section-title">${ar ? 'مولّد كلمات المرور الآمن (CSPRNG)' : 'Secure Password Generator'}</h2>
            <div class="field">
              <label class="field-label"><span>${ar ? 'الطول' : 'Length'}</span><span class="mono" id="pw-len-lbl">16</span></label>
              <input type="range" id="pw-len" min="8" max="64" value="16" />
            </div>
            <div class="row-wrap">
              <label class="row-wrap" style="gap:6px;"><input type="checkbox" id="pw-up" checked /> A-Z</label>
              <label class="row-wrap" style="gap:6px;"><input type="checkbox" id="pw-lo" checked /> a-z</label>
              <label class="row-wrap" style="gap:6px;"><input type="checkbox" id="pw-num" checked /> 0-9</label>
              <label class="row-wrap" style="gap:6px;"><input type="checkbox" id="pw-sym" checked /> !@#$%</label>
            </div>
            <div class="row-wrap">
              <button type="button" class="btn btn-primary" id="pw-gen">${ar ? 'توليد جديد' : 'Generate'}</button>
              <button type="button" class="btn btn-secondary" id="pw-copy">${icon('copy', 14)}<span>${ar ? 'نسخ' : 'Copy'}</span></button>
            </div>
            <div class="formula-box mono" id="pw-out" style="font-size:1.05rem;word-break:break-all;"></div>
            <div class="stack-sm">
              <div class="progress-track"><div class="progress-fill" id="pw-meter" style="width:0%"></div></div>
              <span class="meta-line" id="pw-entropy"></span>
            </div>
          </div>`;
        {
          const gen = () => {
            let pool = '';
            if (pane.querySelector('#pw-up').checked) pool += 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
            if (pane.querySelector('#pw-lo').checked) pool += 'abcdefghijklmnopqrstuvwxyz';
            if (pane.querySelector('#pw-num').checked) pool += '0123456789';
            if (pane.querySelector('#pw-sym').checked) pool += '!@#$%^&*()-_=+[]{}';
            if (!pool) pool = 'abcdefghijklmnopqrstuvwxyz';
            const len = Number(pane.querySelector('#pw-len').value);
            pane.querySelector('#pw-len-lbl').textContent = String(len);
            const arr = new Uint32Array(len);
            crypto.getRandomValues(arr);
            const pw = Array.from(arr, (n) => pool[n % pool.length]).join('');
            pane.querySelector('#pw-out').textContent = pw;
            const entropy = Math.round(len * Math.log2(pool.length));
            const pct = Math.min(100, Math.round((entropy / 128) * 100));
            pane.querySelector('#pw-meter').style.width = `${pct}%`;
            const strength = entropy >= 80 ? (ar ? 'قوية جداً' : 'Very Strong') : entropy >= 60 ? (ar ? 'قوية' : 'Strong') : (ar ? 'متوسطة' : 'Moderate');
            pane.querySelector('#pw-entropy').textContent = `${strength} · ~${entropy} bits`;
          };
          pane.querySelector('#pw-gen').onclick = gen;
          pane.querySelector('#pw-len').oninput = gen;
          ['#pw-up', '#pw-lo', '#pw-num', '#pw-sym'].forEach((s) => pane.querySelector(s).addEventListener('change', gen));
          pane.querySelector('#pw-copy').onclick = () => copyText(pane.querySelector('#pw-out').textContent, lang);
          gen();
        }
        break;
    }
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'مركز الأدوات التقنية (16 أداة محلية)' : 'Technical Tools Center (16 Local Tools)'}</h1>
        <p class="page-subtitle">${ar
          ? 'جميع الأدوات تعمل محلياً بالكامل داخل المتصفح دون إرسال بيانات لأي خادم خارجي ودون الاعتماد على CDN.'
          : 'All 16 developer & engineering utilities run 100% locally in your browser with zero external APIs or CDN dependencies.'}</p>
      </div>
    </div>

    <div class="stack">
      <div class="chip-row" role="tablist" aria-label="${ar ? 'قائمة الأدوات' : 'Tools selector'}">
        ${TOOL_LIST.map((tl) => `<button type="button" class="chip-btn ${activeTool === tl.id ? 'is-active-chip' : ''}" data-tc-id="${tl.id}">${escapeHtml(t(tl.label, lang))}</button>`).join('')}
      </div>
      <div class="panel" id="tc-pane"></div>
    </div>
  `;

  container.querySelectorAll('[data-tc-id]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeTool = btn.getAttribute('data-tc-id');
      container.querySelectorAll('[data-tc-id]').forEach((x) => x.classList.toggle('is-active-chip', x === btn));
      drawTool();
    });
  });

  drawTool();
}
