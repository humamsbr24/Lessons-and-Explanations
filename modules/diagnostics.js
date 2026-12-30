/* ELECTROFIX — Local Interactive Troubleshooting & Diagnostics Engine
   Provides structured hypotheses requiring empirical measurement verification. */
import { FAULTS } from '../data/faults.js';
import { DEVICES } from '../data/devices.js';
import { COMPONENTS } from '../data/components.js';
import { TOOLS } from '../data/tools.js';
import { escapeHtml, t, safetyMeta } from './utils.js';

let selectedDevice = 'all';
let selectedFaultId = null;
let observedNote = '';

export function renderDiagnostics(container, { lang, param }) {
  if (param && FAULTS.some((f) => f.id === param)) {
    selectedFaultId = param;
  }

  const paintResults = () => {
    const out = container.querySelector('#diag-output');
    if (!out) return;
    const matched = FAULTS.filter((f) => selectedDevice === 'all' || (f.deviceIds || []).includes(selectedDevice));
    const active = matched.find((f) => f.id === selectedFaultId) || matched[0];

    const listEl = container.querySelector('#diag-fault-select');
    if (listEl) {
      listEl.innerHTML = matched.map((f) => `
        <option value="${escapeHtml(f.id)}" ${active && f.id === active.id ? 'selected' : ''}>${escapeHtml(t(f.symptom, lang))}</option>
      `).join('');
    }

    if (!active) {
      out.innerHTML = `<div class="empty-state">${lang === 'ar' ? 'لا توجد شجرة أعطال مسجلة لهذا الجهاز حالياً.' : 'No fault tree matched this filter yet.'}</div>`;
      return;
    }

    const sMeta = safetyMeta(active.safetyLevel, lang);
    const relTools = (active.tools || []).map((id) => TOOLS.find((x) => x.id === id)).filter(Boolean);
    const relCmps = (active.relatedComponents || []).map((id) => COMPONENTS.find((x) => x.id === id)).filter(Boolean);

    out.innerHTML = `
      <div class="stack">
        <div class="notice ${sMeta.cls}">
          <span class="notice-title">${escapeHtml(sMeta.text)}</span>
          <span>${escapeHtml(t(active.safetyNote, lang))}</span>
        </div>

        <div class="panel stack-sm">
          <div class="meta-line">${lang === 'ar' ? 'ملاحظة علمية: النتائج التالية احتمالات تشخيصية وليست أحكاماً مؤكدة قبل إثبات القياس المخبري.' : 'Engineering note: These are probabilistic hypotheses — confirm physically with calibrated measurements before replacing parts.'}</div>
          <h2 class="page-title" style="font-size:1.35rem;">${escapeHtml(t(active.symptom, lang))}</h2>
          ${observedNote.trim() ? `<div class="panel-subtle"><strong>${lang === 'ar' ? 'القراءة / الملاحظة المدخلة:' : 'Recorded Observation:'}</strong> ${escapeHtml(observedNote.trim())}</div>` : ''}
        </div>

        <div class="grid-2">
          <section class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'الاحتمالات الفنية والأسباب المرجّحة' : 'Technical Hypotheses & Likely Causes'}</h3>
            <ul class="prose-list">${active.hypotheses.map((h) => `<li>${escapeHtml(t(h, lang))}</li>`).join('')}</ul>
          </section>

          <section class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'القيم المرجعية (نموذجية ما لم يُذكر غير ذلك)' : 'Reference Readings (Typical Unless Stated)'}</h3>
            <ul class="prose-list">${active.referenceValues.map((rv) => `<li class="ltr" style="text-align:start;">${escapeHtml(t(rv, lang))}</li>`).join('')}</ul>
          </section>
        </div>

        <section class="panel stack-sm">
          <h3 class="section-title">${lang === 'ar' ? 'خطوات الفحص والتتبع المنهجي' : 'Step-by-Step Inspection Sequence'}</h3>
          <ol class="prose-list">${active.steps.map((s) => `<li>${escapeHtml(t(s, lang))}</li>`).join('')}</ol>
        </section>

        <div class="grid-2">
          <section class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'اختبار التأكيد والحلول المحتملة' : 'Confirmation Test & Possible Repair'}</h3>
            <p><strong>${lang === 'ar' ? 'اختبار التأكيد:' : 'Confirmation:'}</strong> ${escapeHtml(t(active.confirmation, lang))}</p>
            <p class="card-desc" style="color:var(--text);"><strong>${lang === 'ar' ? 'الحل المحتمل:' : 'Possible Resolution:'}</strong> ${escapeHtml(t(active.solutions, lang))}</p>
          </section>

          <section class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'الأدوات والمكونات المرتبطة' : 'Required Tools & Related Parts'}</h3>
            <div class="row-wrap">
              ${relTools.map((tl) => `<a href="#tools/${escapeHtml(tl.id)}" class="btn btn-secondary btn-sm">${escapeHtml(t(tl.name, lang).slice(0, 26))}</a>`).join('')}
            </div>
            <div class="row-wrap">
              ${relCmps.map((cp) => `<a href="#components/${escapeHtml(cp.id)}" class="btn btn-ghost btn-sm">${escapeHtml(t(cp.name, lang))}</a>`).join('')}
            </div>
          </section>
        </div>
      </div>
    `;
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? `مركز التشخيص المحلي للأعطال (${FAULTS.length} شجرة أعطال مرجعية)` : `Troubleshooting & Diagnostics Center (${FAULTS.length} Reference Fault Trees)`}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'اختر الجهاز والعرض الظاهري وأدخل ملاحظات القياس للحصول على خطة فحص منظمة. هذه أشجار أعطال مرجعية لأكثر الأعراض شيوعاً وليست موسوعة شاملة لكل الموديلات — يجب تأكيد كل فرضية بالقياس الفعلي ومخطط الشركة المصنّعة.' : 'Select a device class, symptom, and bench measurements for a structured inspection plan. These are reference fault trees for common symptom families — not an exhaustive model-by-model encyclopedia — and every hypothesis must be verified by measurement and official schematics.'}</p>
      </div>
    </div>

    <div class="console-split">
      <aside class="panel stack-sm">
        <h2 class="section-title">${lang === 'ar' ? 'معطيات العطل' : 'Fault Inputs'}</h2>
        <div class="field">
          <label class="field-label" for="diag-device-select">${lang === 'ar' ? 'فئة الجهاز' : 'Device Category'}</label>
          <select id="diag-device-select" class="select">
            <option value="all" ${selectedDevice === 'all' ? 'selected' : ''}>${lang === 'ar' ? 'جميع الأجهزة' : 'All Devices'}</option>
            ${DEVICES.map((d) => `<option value="${escapeHtml(d.id)}" ${selectedDevice === d.id ? 'selected' : ''}>${escapeHtml(t(d.name, lang))}</option>`).join('')}
          </select>
        </div>
        <div class="field">
          <label class="field-label" for="diag-fault-select">${lang === 'ar' ? 'العَرَض الرئيسي' : 'Primary Symptom'}</label>
          <select id="diag-fault-select" class="select"></select>
        </div>
        <div class="field">
          <label class="field-label" for="diag-obs-input">${lang === 'ar' ? 'قياساتك وملاحظاتك (اختياري)' : 'Your Measurements / Reading (optional)'}</label>
          <textarea id="diag-obs-input" class="textarea" placeholder="${lang === 'ar' ? 'مثال: خط B+ يعطي 0.4Ω على الأرضي، المصهر سليم...' : 'e.g. B+ measures 0.4Ω to GND, fuse OK...'}">${escapeHtml(observedNote)}</textarea>
        </div>
        <button type="button" class="btn btn-primary" id="diag-run-btn">${lang === 'ar' ? 'تحديث خطة التشخيص' : 'Update Diagnostic Plan'}</button>
      </aside>

      <div id="diag-output"></div>
    </div>
  `;

  paintResults();

  container.querySelector('#diag-device-select')?.addEventListener('change', (e) => {
    selectedDevice = e.target.value;
    selectedFaultId = null;
    paintResults();
  });
  container.querySelector('#diag-fault-select')?.addEventListener('change', (e) => {
    selectedFaultId = e.target.value;
    paintResults();
  });
  container.querySelector('#diag-run-btn')?.addEventListener('click', () => {
    observedNote = container.querySelector('#diag-obs-input')?.value || '';
    paintResults();
  });
}
