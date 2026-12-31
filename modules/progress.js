/* ELECTROFIX — Academy Progress, Library Reading Progress & Quiz History */
import { LESSONS } from '../data/lessons.js';
import { LEVEL_META } from '../data/categories.js';
import { idbGetAll, idbClear } from './storage.js';
import { getAllReadingProgress, resetReadingProgress } from './reading-progress.js';
import { escapeHtml, t, showToast, openModal } from './utils.js';

export async function renderProgress(container, { lang }) {
  const ar = lang === 'ar';
  const [progress, quizzes, readingRows] = await Promise.all([
    idbGetAll('progress'),
    idbGetAll('quizResults'),
    getAllReadingProgress()
  ]);
  const doneSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));
  const pct = LESSONS.length ? Math.round((doneSet.size / LESSONS.length) * 100) : 0;
  const sortedQuizzes = [...quizzes].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'سجل التقدّم والقراءة والاختبارات' : 'Learning & Reading Progress'}</h1>
        <p class="page-subtitle">${ar ? 'تُحفظ جميع الإنجازات ومواضع القراءة والنتائج في قاعدة IndexedDB المحلية على جهازك.' : 'All achievements, last-read pages, and quiz scores persist locally in IndexedDB.'}</p>
      </div>
      <div class="row-wrap">
        <button type="button" class="btn btn-danger btn-sm" id="reset-progress-btn">${ar ? 'إعادة ضبط تقدّم الأكاديمية' : 'Reset Academy Progress'}</button>
        <button type="button" class="btn btn-secondary btn-sm" id="reset-reading-btn">${ar ? 'إعادة ضبط سجل القراءة' : 'Reset Reading History'}</button>
      </div>
    </div>

    <div class="stack">
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${ar ? 'نسبة الإنجاز الكلية للأكاديمية' : 'Overall Academy Completion'}</h2>
          <span class="mono" style="font-size:1.3rem;font-weight:700;color:var(--accent);">${pct}%</span>
        </div>
        <div class="progress-track" style="height:10px;"><div class="progress-fill" style="width:${pct}%"></div></div>
        <p class="meta-line">${doneSet.size} / ${LESSONS.length} ${ar ? 'دروس مكتملة' : 'lessons completed'}</p>
      </div>

      <section class="panel stack-sm">
        <h2 class="section-title">${ar ? 'سجل قراءة المكتبة الرقمية' : 'Digital Library Reading Progress'}</h2>
        ${readingRows.length ? `
          <div class="list-rows">
            ${readingRows.map((r) => `
              <div class="list-row">
                <a href="#library/doc/${encodeURIComponent(r.docId)}?page=${r.lastPage}" class="list-row-main" style="flex:1;">
                  <span class="list-row-title">${escapeHtml(lang === 'ar' ? (r.docTitleAr || r.docTitleEn || r.docId) : (r.docTitleEn || r.docTitleAr || r.docId))}</span>
                  <div class="meta-line">
                    <span class="mono">${r.lastPage} / ${r.totalPages} (${r.percent}%)</span>
                    <span class="sep">·</span>
                    <span class="mono">${(r.lastOpenedAt || r.updatedAt) ? new Date(r.lastOpenedAt || r.updatedAt).toLocaleDateString() : '—'}</span>
                  </div>
                  <div class="progress-track" style="margin-top:4px;"><div class="progress-fill" style="width:${r.percent}%"></div></div>
                </a>
                <button type="button" class="btn btn-ghost btn-sm" data-reset-doc="${escapeHtml(r.docId)}">${ar ? 'تصفير' : 'Reset'}</button>
              </div>
            `).join('')}
          </div>
        ` : `<p class="card-desc">${ar ? 'لم تفتح أي مستند في المكتبة بعد.' : 'You have not opened any library documents yet.'}</p>`}
      </section>

      <div class="grid-2">
        <section class="panel stack-sm">
          <h2 class="section-title">${ar ? 'التقدم حسب المستوى' : 'Breakdown by Level'}</h2>
          ${Object.entries(LEVEL_META).map(([key, meta]) => {
            const list = LESSONS.filter((l) => l.level === key);
            const done = list.filter((l) => doneSet.has(l.id)).length;
            const ratio = list.length ? Math.round((done / list.length) * 100) : 0;
            return `
              <div class="stack-sm" style="gap:6px;">
                <div class="meta-line" style="justify-content:space-between;">
                  <span>${escapeHtml(t(meta.label, lang))}</span>
                  <span class="mono">${done}/${list.length} (${ratio}%)</span>
                </div>
                <div class="progress-track"><div class="progress-fill" style="width:${ratio}%"></div></div>
              </div>`;
          }).join('')}
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${ar ? 'أحدث نتائج الاختبارات' : 'Recent Quiz Attempts'}</h2>
          ${sortedQuizzes.length ? `
            <div class="list-rows">
              ${sortedQuizzes.slice(0, 8).map((q) => {
                const qTitle = lang === 'ar' ? (q.titleAr || q.titleEn || q.lessonId || 'Quiz') : (q.titleEn || q.titleAr || q.lessonId || 'Quiz');
                const qDate = q.createdAt || q.updatedAt;
                const qHref = q.isCustom ? '#learning' : `#academy/${encodeURIComponent(q.lessonId || '')}`;
                const qScore = q.correct !== undefined ? q.correct : (q.score > q.total ? Math.round((q.score / 100) * (q.total || 1)) : (q.score ?? 0));
                return `
                <a href="${qHref}" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(qTitle)}</span>
                    <span class="list-row-sub mono">${qDate ? new Date(qDate).toLocaleDateString() : '—'}</span>
                  </div>
                  <span class="mono" style="font-weight:700;color:var(--accent);">${qScore} / ${q.total || 1}</span>
                </a>`;
              }).join('')}
            </div>
          ` : `<p class="card-desc">${ar ? 'لم تُجرَ أي اختبارات بعد.' : 'No quizzes completed yet.'}</p>`}
        </section>
      </div>
    </div>
  `;

  container.querySelectorAll('[data-reset-doc]').forEach((btn) => btn.addEventListener('click', async () => {
    await resetReadingProgress(btn.getAttribute('data-reset-doc'));
    showToast(ar ? 'تمت إعادة ضبط تقدم هذا المستند.' : 'Document reading progress reset.', 'ok');
    renderProgress(container, { lang });
  }));

  container.querySelector('#reset-progress-btn')?.addEventListener('click', () => {
    openModal(
      ar ? 'تأكيد إعادة ضبط تقدم الأكاديمية' : 'Reset Academy Progress',
      `<div class="stack-sm">
        <p>${ar ? 'سيتم مسح جميع الدروس المكتملة ونتائج الاختبارات المحلية.' : 'This clears completed lessons and quiz history locally.'}</p>
        <div class="row-wrap" style="justify-content:flex-end;">
          <button type="button" class="btn btn-ghost" id="rp-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
          <button type="button" class="btn btn-danger" id="rp-confirm">${ar ? 'تأكيد' : 'Confirm'}</button>
        </div>
      </div>`,
      (mr, close) => {
        mr.querySelector('#rp-cancel')?.addEventListener('click', close);
        mr.querySelector('#rp-confirm')?.addEventListener('click', async () => {
          await idbClear('progress');
          await idbClear('quizResults');
          close();
          showToast(ar ? 'تمت إعادة ضبط التقدم.' : 'Progress cleared.', 'ok');
          renderProgress(container, { lang });
        });
      }
    );
  });

  container.querySelector('#reset-reading-btn')?.addEventListener('click', () => {
    openModal(
      ar ? 'تأكيد إعادة ضبط سجل القراءة' : 'Reset Reading History',
      `<div class="stack-sm">
        <p>${ar ? 'سيتم مسح آخر صفحة وصلت إليها في جميع المستندات.' : 'This resets your last-read page across all documents.'}</p>
        <div class="row-wrap" style="justify-content:flex-end;">
          <button type="button" class="btn btn-ghost" id="rr-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
          <button type="button" class="btn btn-danger" id="rr-confirm">${ar ? 'تأكيد' : 'Confirm'}</button>
        </div>
      </div>`,
      (mr, close) => {
        mr.querySelector('#rr-cancel')?.addEventListener('click', close);
        mr.querySelector('#rr-confirm')?.addEventListener('click', async () => {
          await idbClear('readingProgress');
          close();
          showToast(ar ? 'تم مسح سجل القراءة.' : 'Reading history cleared.', 'ok');
          renderProgress(container, { lang });
        });
      }
    );
  });
}
