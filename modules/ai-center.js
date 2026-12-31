/* ELECTROFIX — Optional Local AI Center (100% Offline Deterministic Text Processing)
   No external API calls, no API keys in client code, no data leaves the browser. */
import { GLOSSARY } from '../data/glossary.js';
import { COMPONENTS } from '../data/components.js';
import { normalizeText } from './library-search.js';
import { idbGetAll, idbPut, idbDelete, idbClear } from './storage.js';
import { escapeHtml, showToast, uid } from './utils.js';
import { icon } from './icons.js';

const STOP_WORDS = new Set([
  'the', 'and', 'for', 'with', 'that', 'this', 'from', 'are', 'was', 'were', 'have', 'has', 'had', 'not', 'but', 'you', 'your', 'can', 'will', 'into', 'over', 'when', 'then', 'than', 'also', 'use', 'used', 'using', 'more', 'most', 'some', 'such',
  'في', 'من', 'على', 'إلى', 'الى', 'عن', 'مع', 'هذا', 'هذه', 'ذلك', 'تلك', 'التي', 'الذي', 'أن', 'ان', 'أو', 'او', 'ثم', 'بل', 'لكن', 'لا', 'ما', 'هو', 'هي', 'هم', 'كما', 'بين', 'عند', 'قد', 'تم', 'يتم', 'كل', 'أي', 'اي', 'بعد', 'قبل', 'حتى'
]);

function splitSentences(text) {
  return String(text || '')
    .split(/(?<=[.!؟?\n])\s+/)
    .map((s) => s.trim())
    .filter((s) => s.length >= 12);
}

function extractKeywords(text, limit = 12) {
  const words = normalizeText(text).split(/[^a-z0-9\u0600-\u06FF]+/i).filter((w) => w.length >= 3 && !STOP_WORDS.has(w) && !/^\d+$/.test(w));
  const freq = new Map();
  for (const w of words) freq.set(w, (freq.get(w) || 0) + 1);
  return [...freq.entries()]
    .sort((a, b) => b[1] - a[1])
    .slice(0, limit)
    .map(([term, count]) => ({ term, count }));
}

function summarizeLocal(text, maxSentences = 3) {
  const sentences = splitSentences(text);
  if (sentences.length <= maxSentences) return sentences.join(' ');
  const kws = new Map(extractKeywords(text, 20).map((k) => [k.term, k.count]));
  const scored = sentences.map((s, idx) => {
    const words = normalizeText(s).split(/[^a-z0-9\u0600-\u06FF]+/i);
    let score = idx === 0 ? 1.5 : 0;
    for (const w of words) if (kws.has(w)) score += kws.get(w);
    return { s, idx, score: score / Math.max(4, Math.sqrt(words.length)) };
  });
  return scored
    .sort((a, b) => b.score - a.score)
    .slice(0, maxSentences)
    .sort((a, b) => a.idx - b.idx)
    .map((x) => x.s)
    .join('\n• ');
}

function explainTechnical(text, lang) {
  const ar = lang === 'ar';
  const norm = normalizeText(text);
  const matches = [];
  for (const g of GLOSSARY) {
    const enKey = normalizeText(g.termEn.split('(')[0]);
    const arKey = normalizeText(g.termAr);
    if ((enKey.length >= 2 && norm.includes(enKey)) || (arKey.length >= 3 && norm.includes(arKey))) {
      matches.push({
        title: ar ? `${g.termAr} (${g.termEn})` : `${g.termEn} (${g.termAr})`,
        body: ar ? g.def.ar : g.def.en,
        formula: g.formula && g.formula !== '—' ? g.formula : ''
      });
    }
  }
  for (const c of COMPONENTS) {
    const enKey = normalizeText(c.name.en);
    const arKey = normalizeText(c.name.ar);
    if ((enKey.length >= 3 && norm.includes(enKey)) || (arKey.length >= 3 && norm.includes(arKey))) {
      matches.push({
        title: `${ar ? c.name.ar : c.name.en} (${c.designator})`,
        body: `${ar ? c.function.ar : c.function.en} — ${ar ? c.faults.ar : c.faults.en}`,
        formula: ''
      });
    }
  }
  return matches.slice(0, 8);
}

function extractFlashcardsFromText(text, lang) {
  const ar = lang === 'ar';
  const cards = [];
  const lines = String(text || '').split('\n').map((l) => l.trim()).filter(Boolean);
  for (const line of lines) {
    const m = line.match(/^([^:=—-]{2,60})[:=—-]\s*(.{6,})$/);
    if (m) {
      cards.push({ front: m[1].trim(), back: m[2].trim() });
    }
  }
  if (!cards.length) {
    const matched = explainTechnical(text, lang);
    for (const item of matched) {
      cards.push({ front: ar ? `ما هو: ${item.title}؟` : `What is: ${item.title}?`, back: item.body + (item.formula ? ` (${item.formula})` : '') });
    }
  }
  return cards.slice(0, 10);
}

function generateQuizFromText(text, lang) {
  const ar = lang === 'ar';
  const cards = extractFlashcardsFromText(text, lang);
  const kws = extractKeywords(text, 8).map((k) => k.term);
  const questions = [];
  for (let i = 0; i < Math.min(3, cards.length); i++) {
    const c = cards[i];
    const distractors = GLOSSARY
      .filter((g) => normalizeText(g.def.ar) !== normalizeText(c.back) && normalizeText(g.def.en) !== normalizeText(c.back))
      .slice(i * 2, i * 2 + 3)
      .map((g) => (ar ? g.def.ar : g.def.en));
    const options = [c.back, ...distractors].slice(0, 4);
    questions.push({ question: c.front, options, correct: c.back });
  }
  if (!questions.length && kws.length >= 2) {
    const sentences = splitSentences(text);
    const s = sentences[0] || text;
    const kw = kws[0];
    const blanked = s.replace(new RegExp(kw, 'i'), '_____');
    questions.push({
      question: ar ? `أكمل المصطلح المفقود: ${blanked}` : `Fill the missing key term: ${blanked}`,
      options: kws.slice(0, 4),
      correct: kw
    });
  }
  return questions;
}

function rewriteNotes(text, style) {
  const sentences = splitSentences(text);
  if (!sentences.length) return String(text || '').trim();
  if (style === 'steps') return sentences.map((s, i) => `${i + 1}. ${s}`).join('\n');
  if (style === 'checklist') return sentences.map((s) => `☐ ${s}`).join('\n');
  return sentences.map((s) => `• ${s}`).join('\n');
}

const MODES = [
  { id: 'summarize', label: { ar: 'تلخيص النص', en: 'Summarize' } },
  { id: 'explain', label: { ar: 'شرح تقني', en: 'Explain Terms' } },
  { id: 'quiz', label: { ar: 'توليد أسئلة', en: 'Generate Quiz' } },
  { id: 'flashcards', label: { ar: 'توليد بطاقات', en: 'Flashcards' } },
  { id: 'keywords', label: { ar: 'كلمات مفتاحية', en: 'Keywords' } },
  { id: 'rewrite', label: { ar: 'إعادة صياغة', en: 'Rewrite Notes' } }
];

let activeMode = 'summarize';
let rewriteStyle = 'bullets';

export async function renderAiCenter(container, { lang }) {
  const ar = lang === 'ar';
  let history = (await idbGetAll('aiHistory')).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 8);
  const sampleText = ar
    ? 'ESR: المقاومة المكافئة المتسلسلة داخل المكثف وتزداد مع جفافه.\nPWM: تعديل عرض النبضة للتحكم بمتوسط الجهد أو القدرة عند تردد ثابت.\nSMPS: مزود طاقة بالتبديل عالي الكفاءة يعتمد على محولات فرت صغيرة ومكثف رئيسي يحتاج لتفريغ آمن قبل الفحص.\nMOSFET: ترانزستور يُفحص بتحرير الشحنة من البوابة ثم قياس Drain-Source.'
    : 'ESR: Equivalent Series Resistance inside a capacitor that rises as electrolytics dry out.\nPWM: Pulse Width Modulation controlling average voltage by varying duty cycle at fixed frequency.\nSMPS: Switched-Mode Power Supply using high-frequency switching and ferrite transformers.\nMOSFET: Transistor checked by discharging the gate and verifying Drain-Source conduction.';

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'مركز الذكاء المحلي (Offline AI)' : 'Local Offline AI Study Center'}</h1>
        <p class="page-subtitle">${ar
          ? 'معالجة نصوص هندسية محلية بالكامل داخل المتصفح للتلخيص، الشرح التقني، استخراج الكلمات المفتاحية، توليد الأسئلة والبطاقات وإعادة الصياغة.'
          : '100% browser-local text processing for summarization, technical term lookup, keywords, quiz/flashcard extraction, and note rewriting.'}</p>
      </div>
    </div>

    <div class="stack">
      <div class="notice notice-ok">
        <span class="notice-title">${ar ? 'الخصوصية والأمان: معالجة محلية 100%' : 'Privacy Guarantee: 100% Local Processing'}</span>
        <span>${ar
          ? 'لا يتم استخدام أي مفاتيح API ولا تُرسل أي نصوص أو مستندات خارج جهازك. يعمل هذا المركز عبر خوارزميات لغوية وقواعد المعرفة الهندسية المحلية فقط.'
          : 'No API keys are stored and no text leaves your device. Powered purely by local extractive algorithms and the built-in engineering glossary.'}</span>
      </div>

      <div class="chip-row">
        ${MODES.map((m) => `<button type="button" class="chip-btn ${activeMode === m.id ? 'is-active-chip' : ''}" data-ai-mode="${m.id}">${escapeHtml(ar ? m.label.ar : m.label.en)}</button>`).join('')}
      </div>

      <div class="grid-2">
        <div class="panel stack-sm">
          <label class="field-label" for="ai-input">${ar ? 'النص أو الملاحظة التقنية' : 'Input Text or Technical Note'}</label>
          <textarea class="textarea" id="ai-input" rows="9">${escapeHtml(sampleText)}</textarea>
          <div class="row-wrap" style="justify-content:space-between;">
            <select class="select" id="ai-rewrite-style" style="max-width:190px;" ${activeMode === 'rewrite' ? '' : 'hidden'}>
              <option value="bullets" ${rewriteStyle === 'bullets' ? 'selected' : ''}>${ar ? 'نقاط منظمة' : 'Bullet List'}</option>
              <option value="steps" ${rewriteStyle === 'steps' ? 'selected' : ''}>${ar ? 'خطوات مرقمة' : 'Numbered Steps'}</option>
              <option value="checklist" ${rewriteStyle === 'checklist' ? 'selected' : ''}>${ar ? 'قائمة تحقق' : 'Action Checklist'}</option>
            </select>
            <button type="button" class="btn btn-primary" id="ai-run">${icon('brain', 15)}<span>${ar ? 'تشغيل المعالجة المحلية' : 'Run Local Analysis'}</span></button>
          </div>
        </div>

        <div class="panel stack-sm">
          <div class="row-wrap" style="justify-content:space-between;">
            <h2 class="section-title">${ar ? 'النتيجة' : 'Output'}</h2>
            <button type="button" class="btn btn-ghost btn-sm" id="ai-save-cards" hidden>${icon('plus', 14)}<span>${ar ? 'حفظ كل البطاقات بمركز التعلّم' : 'Save All to Flashcards'}</span></button>
          </div>
          <div id="ai-output" class="stack-sm">
            <p class="card-desc">${ar ? 'اضغط "تشغيل المعالجة المحلية" لعرض النتائج.' : 'Click "Run Local Analysis" to generate output.'}</p>
          </div>
        </div>
      </div>

      <section class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${ar ? 'سجل التحليلات المحلية' : 'Local History'}</h2>
          ${history.length ? `<button type="button" class="btn btn-ghost btn-sm" id="ai-clear-hist">${ar ? 'مسح السجل' : 'Clear History'}</button>` : ''}
        </div>
        <div id="ai-history-list">
          ${history.length ? `<div class="list-rows">${history.map((h) => `
            <button type="button" class="list-row rdr-search-hit" data-ai-hist="${escapeHtml(h.id)}">
              <div class="list-row-main">
                <span class="meta-line">${escapeHtml(h.mode)} · ${h.createdAt ? new Date(h.createdAt).toLocaleString() : '—'}</span>
                <span class="list-row-title line-clamp-2">${escapeHtml(h.inputPreview)}</span>
              </div>
            </button>`).join('')}</div>`
            : `<p class="card-desc">${ar ? 'لا يوجد سجل محفوظ بعد.' : 'No saved local runs yet.'}</p>`}
        </div>
      </section>
    </div>
  `;

  let lastGeneratedCards = [];

  const runAnalysis = async (saveToHist = true) => {
    const text = container.querySelector('#ai-input')?.value.trim() || '';
    const out = container.querySelector('#ai-output');
    const saveCardsBtn = container.querySelector('#ai-save-cards');
    if (!text || !out) return;
    if (saveCardsBtn) saveCardsBtn.hidden = true;
    lastGeneratedCards = [];

    let previewText = '';
    if (activeMode === 'summarize') {
      const res = summarizeLocal(text, 3);
      previewText = res;
      out.innerHTML = `<div class="formula-box" style="white-space:pre-wrap;direction:${ar ? 'rtl' : 'ltr'};">• ${escapeHtml(res)}</div>`;
    } else if (activeMode === 'explain') {
      const matches = explainTechnical(text, lang);
      previewText = matches.map((m) => m.title).join(', ');
      out.innerHTML = matches.length
        ? matches.map((m) => `<div class="card"><h3 class="card-title">${escapeHtml(m.title)}</h3><p class="card-desc">${escapeHtml(m.body)}</p>${m.formula ? `<span class="mono">${escapeHtml(m.formula)}</span>` : ''}</div>`).join('')
        : `<p class="card-desc">${ar ? 'لم يُعثر على مصطلحات هندسية مطابقة في القاموس المحلي. جرّب إدراج كلمات مثل MOSFET أو ESR أو PWM أو SMPS.' : 'No matching terms found in the built-in glossary. Try MOSFET, ESR, PWM, or SMPS.'}</p>`;
    } else if (activeMode === 'keywords') {
      const kws = extractKeywords(text, 14);
      previewText = kws.map((k) => k.term).join(', ');
      out.innerHTML = `<div class="chip-row">${kws.map((k) => `<span class="chip-btn">${escapeHtml(k.term)} <span class="mono">(${k.count})</span></span>`).join('')}</div>`;
    } else if (activeMode === 'flashcards') {
      lastGeneratedCards = extractFlashcardsFromText(text, lang);
      previewText = `${lastGeneratedCards.length} cards`;
      if (saveCardsBtn && lastGeneratedCards.length) saveCardsBtn.hidden = false;
      out.innerHTML = lastGeneratedCards.length
        ? lastGeneratedCards.map((c) => `<div class="card"><strong>${escapeHtml(c.front)}</strong><p class="card-desc">${escapeHtml(c.back)}</p></div>`).join('')
        : `<p class="card-desc">${ar ? 'استخدم صيغة (المصطلح: التعريف) في كل سطر لاستخراج البطاقات بدقة.' : 'Use "Term: Definition" lines to extract flashcards cleanly.'}</p>`;
    } else if (activeMode === 'quiz') {
      const qs = generateQuizFromText(text, lang);
      previewText = `${qs.length} questions`;
      out.innerHTML = qs.length
        ? qs.map((q, i) => `<div class="card stack-sm"><strong>${i + 1}. ${escapeHtml(q.question)}</strong><ul class="prose-list">${q.options.map((o) => `<li>${escapeHtml(o)} ${o === q.correct ? '✓' : ''}</li>`).join('')}</ul></div>`).join('')
        : `<p class="card-desc">${ar ? 'أدخل جملاً تعريفية واضحة بصيغة (مصطلح: شرح) لتوليد الأسئلة.' : 'Enter clear definition lines ("Term: explanation") to generate quiz items.'}</p>`;
    } else if (activeMode === 'rewrite') {
      const res = rewriteNotes(text, rewriteStyle);
      previewText = res;
      out.innerHTML = `<div class="formula-box" style="white-space:pre-wrap;direction:${ar ? 'rtl' : 'ltr'};">${escapeHtml(res)}</div>`;
    }

    if (saveToHist) {
      try {
        const entry = {
          id: uid('ai'),
          mode: activeMode,
          inputPreview: text.slice(0, 120),
          input: text,
          outputPreview: String(previewText || '').slice(0, 140),
          createdAt: Date.now()
        };
        await idbPut('aiHistory', entry);
        const allHist = (await idbGetAll('aiHistory')).sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));
        if (allHist.length > 30) {
          for (const old of allHist.slice(30)) await idbDelete('aiHistory', old.id);
        }
        history = allHist.slice(0, 8);
        const histEl = container.querySelector('#ai-history-list');
        if (histEl) {
          histEl.innerHTML = `<div class="list-rows">${history.map((h) => `
            <button type="button" class="list-row rdr-search-hit" data-ai-hist="${escapeHtml(h.id)}">
              <div class="list-row-main">
                <span class="meta-line">${escapeHtml(h.mode)} · ${h.createdAt ? new Date(h.createdAt).toLocaleString() : '—'}</span>
                <span class="list-row-title line-clamp-2">${escapeHtml(h.inputPreview)}</span>
              </div>
            </button>`).join('')}</div>`;
          histEl.querySelectorAll('[data-ai-hist]').forEach((btn) => {
            btn.addEventListener('click', () => {
              const h = history.find((x) => x.id === btn.getAttribute('data-ai-hist'));
              if (!h) return;
              activeMode = h.mode;
              const inp = container.querySelector('#ai-input');
              if (inp) inp.value = h.input || '';
              container.querySelectorAll('[data-ai-mode]').forEach((x) => x.classList.toggle('is-active-chip', x.getAttribute('data-ai-mode') === activeMode));
              runAnalysis(false);
            });
          });
        }
      } catch (err) {
        showToast(String(err?.message || err), 'warn');
      }
    }
  };

  container.querySelectorAll('[data-ai-mode]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeMode = btn.getAttribute('data-ai-mode');
      container.querySelectorAll('[data-ai-mode]').forEach((x) => x.classList.toggle('is-active-chip', x === btn));
      const styleSel = container.querySelector('#ai-rewrite-style');
      if (styleSel) styleSel.hidden = activeMode !== 'rewrite';
      runAnalysis(false);
    });
  });

  container.querySelector('#ai-rewrite-style')?.addEventListener('change', (e) => {
    rewriteStyle = e.target.value;
    runAnalysis(false);
  });

  container.querySelector('#ai-run')?.addEventListener('click', () => runAnalysis(true));

  container.querySelector('#ai-save-cards')?.addEventListener('click', async () => {
    const btn = container.querySelector('#ai-save-cards');
    if (!lastGeneratedCards.length) return;
    if (btn) btn.disabled = true;
    try {
      for (const c of lastGeneratedCards) {
        await idbPut('flashcards', {
          id: uid('fc'),
          deck: ar ? 'مولّدة محلياً' : 'Local AI',
          front: c.front,
          back: c.back,
          known: false,
          createdAt: Date.now(),
          updatedAt: Date.now()
        });
      }
      showToast(ar ? `تم حفظ ${lastGeneratedCards.length} بطاقة في مركز التعلّم.` : `Saved ${lastGeneratedCards.length} flashcards.`, 'ok');
    } catch (err) {
      showToast(String(err?.message || err), 'error');
    } finally {
      if (btn) btn.disabled = false;
    }
  });

  container.querySelector('#ai-clear-hist')?.addEventListener('click', async () => {
    await idbClear('aiHistory');
    renderAiCenter(container, { lang });
  });

  container.querySelectorAll('[data-ai-hist]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const h = history.find((x) => x.id === btn.getAttribute('data-ai-hist'));
      if (!h) return;
      activeMode = h.mode;
      const inp = container.querySelector('#ai-input');
      if (inp) inp.value = h.input || '';
      container.querySelectorAll('[data-ai-mode]').forEach((x) => x.classList.toggle('is-active-chip', x.getAttribute('data-ai-mode') === activeMode));
      runAnalysis(false);
    });
  });
}
