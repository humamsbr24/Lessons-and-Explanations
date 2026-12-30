/* ELECTROFIX — Learning Progress & Quiz History Tracker */
import { LESSONS } from '../data/lessons.js';
import { LEVEL_META } from '../data/categories.js';
import { idbGetAll, idbClear } from './storage.js';
import { escapeHtml, t, showToast } from './utils.js';

export async function renderProgress(container, { lang }) {
  const [progress, quizzes] = await Promise.all([
    idbGetAll('progress'),
    idbGetAll('quizResults')
  ]);
  const doneSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));
  const pct = LESSONS.length ? Math.round((doneSet.size / LESSONS.length) * 100) : 0;
  const sortedQuizzes = [...quizzes].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0));

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'سجل التقدّم والاختبارات' : 'Learning Progress & Quiz History'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'تُحفظ جميع الإنجازات والنتائج في قاعدة IndexedDB المحلية على جهازك.' : 'All progress and quiz scores are persisted locally in IndexedDB.'}</p>
      </div>
      <button type="button" class="btn btn-danger btn-sm" id="reset-progress-btn">${lang === 'ar' ? 'إعادة ضبط التقدّم' : 'Reset Progress'}</button>
    </div>

    <div class="stack">
      <div class="panel stack-sm">
        <div class="row-wrap" style="justify-content:space-between;">
          <h2 class="section-title">${lang === 'ar' ? 'نسبة الإنجاز الكلية' : 'Overall Completion'}</h2>
          <span class="mono" style="font-size:1.3rem;font-weight:700;color:var(--accent);">${pct}%</span>
        </div>
        <div class="progress-track" style="height:12px;"><div class="progress-fill" style="width:${pct}%"></div></div>
        <p class="meta-line">${doneSet.size} / ${LESSONS.length} ${lang === 'ar' ? 'دروس مكتملة' : 'lessons completed'}</p>
      </div>

      <div class="grid-2">
        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'التقدم حسب المستوى' : 'Breakdown by Level'}</h2>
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
          <h2 class="section-title">${lang === 'ar' ? 'أحدث نتائج الاختبارات' : 'Recent Quiz Attempts'}</h2>
          ${sortedQuizzes.length ? `
            <div class="list-rows">
              ${sortedQuizzes.slice(0, 8).map((q) => `
                <a href="#academy/${escapeHtml(q.lessonId)}" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(lang === 'ar' ? q.titleAr : q.titleEn)}</span>
                    <span class="list-row-sub mono">${new Date(q.createdAt).toLocaleDateString()}</span>
                  </div>
                  <span class="mono" style="font-weight:700;color:var(--accent);">${q.score} / ${q.total}</span>
                </a>
              `).join('')}
            </div>
          ` : `<p class="card-desc">${lang === 'ar' ? 'لم تُجرَ أي اختبارات بعد.' : 'No quizzes completed yet.'}</p>`}
        </section>
      </div>
    </div>
  `;

  container.querySelector('#reset-progress-btn')?.addEventListener('click', async () => {
    await idbClear('progress');
    await idbClear('quizResults');
    showToast(lang === 'ar' ? 'تمت إعادة ضبط التقدم.' : 'Progress cleared.', 'ok');
    renderProgress(container, { lang });
  });
}
