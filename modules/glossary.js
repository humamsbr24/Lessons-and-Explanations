/* ELECTROFIX — Bilingual Arabic / English Technical Glossary */
import { GLOSSARY } from '../data/glossary.js';
import { escapeHtml, t, showToast } from './utils.js';

let termFilter = '';

export function renderGlossary(container, { lang }) {
  const paint = () => {
    const q = termFilter.trim().toLowerCase();
    const list = GLOSSARY.filter((g) => !q || `${g.termEn} ${g.termAr} ${g.def.ar} ${g.def.en}`.toLowerCase().includes(q));
    const el = container.querySelector('#glossary-body');
    if (!el) return;
    if (!list.length) {
      el.innerHTML = `<div class="empty-state">${lang === 'ar' ? 'لا توجد مصطلحات مطابقة.' : 'No matching terms.'}</div>`;
      return;
    }
    el.innerHTML = `
      <div class="table-wrap">
        <table class="data-table">
          <thead>
            <tr>
              <th>${lang === 'ar' ? 'المصطلح الإنجليزي' : 'English Term'}</th>
              <th>${lang === 'ar' ? 'المقابل العربي' : 'Arabic Term'}</th>
              <th>${lang === 'ar' ? 'التعريف الهندسي' : 'Definition'}</th>
              <th>${lang === 'ar' ? 'المعادلة' : 'Formula'}</th>
              <th></th>
            </tr>
          </thead>
          <tbody>
            ${list.map((g) => `
              <tr>
                <td class="ltr" style="font-weight:600;white-space:nowrap;">${escapeHtml(g.termEn)}</td>
                <td style="font-weight:600;">${escapeHtml(g.termAr)}</td>
                <td>${escapeHtml(t(g.def, lang))}</td>
                <td class="mono" style="white-space:nowrap;direction:ltr;">${escapeHtml(g.formula)}</td>
                <td><button type="button" class="btn btn-ghost btn-sm" data-copy="${escapeHtml(g.termEn + ' — ' + g.termAr)}">${lang === 'ar' ? 'نسخ' : 'Copy'}</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    el.querySelectorAll('[data-copy]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        try {
          await navigator.clipboard.writeText(btn.getAttribute('data-copy'));
          showToast(lang === 'ar' ? 'تم نسخ المصطلح.' : 'Term copied.', 'ok');
        } catch {
          showToast(lang === 'ar' ? 'تعذّر النسخ التلقائي.' : 'Clipboard unavailable.', 'warn');
        }
      });
    });
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'القاموس التقني العربي–الإنجليزي' : 'Bilingual Technical Glossary'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? `${GLOSSARY.length} مصطلحاً هندسياً أساسياً مع المعادلات العلمية.` : `${GLOSSARY.length} core electronics terms with exact definitions and equations.`}</p>
      </div>
    </div>
    <div class="stack">
      <input type="search" class="input" id="glossary-search" value="${escapeHtml(termFilter)}" placeholder="${lang === 'ar' ? 'ابحث بالعربية أو الإنجليزية (ESR, PWM, BMS)...' : 'Search Arabic or English (ESR, PWM, BMS)...'}" />
      <div id="glossary-body"></div>
    </div>
  `;

  paint();
  container.querySelector('#glossary-search')?.addEventListener('input', (e) => {
    termFilter = e.target.value;
    paint();
  });
}
