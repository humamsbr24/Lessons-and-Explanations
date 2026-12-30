/* ELECTROFIX — Academy Learning Paths, Interactive Lessons & Quiz Engine */
import { LESSONS } from '../data/lessons.js';
import { LEARNING_PATHS } from '../data/learning-paths.js';
import { COMPONENTS } from '../data/components.js';
import { REFERENCES } from '../data/references.js';
import { LEVEL_META } from '../data/categories.js';
import { idbGetAll, idbPut, idbDelete, isBookmarked, toggleBookmark } from './storage.js';
import { escapeHtml, t, showToast, renderGallery, bindGalleryLightbox } from './utils.js';

let activeLevel = 'all';

export async function renderAcademy(container, { lang, param }) {
  if (param) {
    const lesson = LESSONS.find((l) => l.id === param);
    if (lesson) {
      await renderLessonDetail(container, lesson, lang);
      return;
    }
  }

  const progress = await idbGetAll('progress');
  const doneSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));

  const renderList = () => {
    const target = container.querySelector('#academy-lessons');
    if (!target) return;
    const filtered = LESSONS.filter((l) => activeLevel === 'all' || l.level === activeLevel);
    target.innerHTML = filtered.map((l) => {
      const done = doneSet.has(l.id);
      return `
        <a href="#academy/${escapeHtml(l.id)}" class="card card-interactive">
          ${l.image ? `<div class="card-media"><img src="${escapeHtml(l.image)}" alt="${escapeHtml(t(l.title, lang))}" loading="lazy" referrerpolicy="no-referrer" /></div>` : ''}
          <div class="meta-line">
            <span>${escapeHtml(t(LEVEL_META[l.level]?.label || l.level, lang))}</span>
            <span class="sep">·</span>
            <span>${l.durationMin} ${lang === 'ar' ? 'دقيقة' : 'min'}</span>
            <span class="sep">·</span>
            <span>${(l.quiz || []).length} ${lang === 'ar' ? 'سؤال' : 'quiz'}</span>
            <span class="sep">·</span>
            <span>${(l.gallery || []).length} ${lang === 'ar' ? 'صور' : 'photos'}</span>
            ${done ? `<span class="sep">·</span><span style="color:var(--ok);font-weight:600;">${lang === 'ar' ? 'مكتمل' : 'Done'}</span>` : ''}
          </div>
          <h3 class="card-title">${escapeHtml(t(l.title, lang))}</h3>
          <p class="card-desc">${escapeHtml(t(l.objectives[0], lang))}</p>
        </a>
      `;
    }).join('');
  };

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${lang === 'ar' ? 'أكاديمية ELECTROFIX' : 'ELECTROFIX Academy'}</h1>
        <p class="page-subtitle">${lang === 'ar' ? 'مسارات تعليمية متدرجة من المبتدئ حتى الاحتراف مع أهداف تعلم، أمثلة عملية، واختبارات تقييمية تُحفظ محلياً.' : 'Structured curriculum from Beginner to Professional with objectives, worked examples, and persistent local quizzes.'}</p>
      </div>
    </div>

    <div class="stack">
      <section>
        <h2 class="section-title" style="margin-bottom:14px;">${lang === 'ar' ? 'المسارات المعتمدة' : 'Learning Tracks'}</h2>
        <div class="grid-2">
          ${LEARNING_PATHS.map((p) => {
            const done = p.lessonIds.filter((id) => doneSet.has(id)).length;
            const total = p.lessonIds.length;
            const ratio = total ? Math.round((done / total) * 100) : 0;
            return `
              <div class="panel stack-sm">
                <div class="meta-line">
                  <span>${escapeHtml(t(LEVEL_META[p.level]?.label || p.level, lang))}</span>
                  <span class="sep">·</span>
                  <span>${p.estimatedHours} ${lang === 'ar' ? 'ساعات' : 'hrs'}</span>
                  <span class="sep">·</span>
                  <span class="mono">${done}/${total}</span>
                </div>
                <h3 class="card-title">${escapeHtml(t(p.title, lang))}</h3>
                <p class="card-desc">${escapeHtml(t(p.description, lang))}</p>
                <div class="progress-track"><div class="progress-fill" style="width:${ratio}%"></div></div>
                <div class="row-wrap">
                  ${p.lessonIds.slice(0, 3).map((id) => {
                    const ls = LESSONS.find((x) => x.id === id);
                    return ls ? `<a href="#academy/${escapeHtml(ls.id)}" class="btn btn-secondary btn-sm">${escapeHtml(t(ls.title, lang).slice(0, 28))}</a>` : '';
                  }).join('')}
                </div>
              </div>
            `;
          }).join('')}
        </div>
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">${lang === 'ar' ? 'جميع الدروس' : 'All Lessons'}</h2>
          <div class="segmented">
            <button type="button" class="seg-btn ${activeLevel === 'all' ? 'is-active' : ''}" data-lvl="all">${lang === 'ar' ? 'الكل' : 'All'}</button>
            ${Object.entries(LEVEL_META).map(([k, v]) => `
              <button type="button" class="seg-btn ${activeLevel === k ? 'is-active' : ''}" data-lvl="${k}">${escapeHtml(t(v.label, lang))}</button>
            `).join('')}
          </div>
        </div>
        <div id="academy-lessons" class="grid-3"></div>
      </section>
    </div>
  `;

  renderList();
  container.querySelectorAll('[data-lvl]').forEach((btn) => {
    btn.addEventListener('click', () => {
      activeLevel = btn.getAttribute('data-lvl');
      container.querySelectorAll('[data-lvl]').forEach((b) => b.classList.toggle('is-active', b === btn));
      renderList();
    });
  });
}

async function renderLessonDetail(container, lesson, lang) {
  const progress = await idbGetAll('progress');
  const isDone = progress.some((p) => p.id === lesson.id && p.completed);
  const saved = await isBookmarked(lesson.id);
  const relCmps = (lesson.relatedComponents || []).map((id) => COMPONENTS.find((c) => c.id === id)).filter(Boolean);
  const relRefs = (lesson.references || []).map((id) => REFERENCES.find((r) => r.id === id)).filter(Boolean);

  container.innerHTML = `
    <div class="detail-back">
      <a href="#academy" class="btn btn-secondary btn-sm">${lang === 'ar' ? 'العودة للأكاديمية' : 'Back to Academy'}</a>
    </div>

    <div class="page-header">
      <div>
        <div class="meta-line">
          <span>${escapeHtml(t(LEVEL_META[lesson.level]?.label || lesson.level, lang))}</span>
          <span class="sep">·</span>
          <span>${lesson.durationMin} ${lang === 'ar' ? 'دقيقة' : 'min'}</span>
          <span class="sep">·</span>
          <span>${escapeHtml(lesson.domain)}</span>
        </div>
        <h1 class="page-title">${escapeHtml(t(lesson.title, lang))}</h1>
      </div>
      <div class="row-wrap">
        <button type="button" class="btn ${saved ? 'btn-secondary' : 'btn-ghost'}" id="les-bm-btn">${saved ? (lang === 'ar' ? 'محفوظ' : 'Saved') : (lang === 'ar' ? 'حفظ' : 'Bookmark')}</button>
        <button type="button" class="btn ${isDone ? 'btn-secondary' : 'btn-primary'}" id="les-done-btn">${isDone ? (lang === 'ar' ? 'مكتمل (إلغاء)' : 'Completed (Undo)') : (lang === 'ar' ? 'تحديد كمكتمل' : 'Mark Complete')}</button>
      </div>
    </div>

    <div class="detail-grid">
      <div class="stack">
        ${lesson.image ? `
          <figure class="figure-block">
            <div class="card-media" style="aspect-ratio:16/9;"><img src="${lesson.image}" alt="${escapeHtml(t(lesson.title, lang))}" referrerpolicy="no-referrer" /></div>
            ${lesson.imageCaption ? `<figcaption class="figure-caption">${escapeHtml(t(lesson.imageCaption, lang))}</figcaption>` : ''}
          </figure>
        ` : ''}

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'أهداف التعلّم' : 'Learning Objectives'}</h2>
          <ul class="prose-list">${lesson.objectives.map((o) => `<li>${escapeHtml(t(o, lang))}</li>`).join('')}</ul>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'الشرح الهندسي التفصيلي' : 'Detailed Technical Explanation'}</h2>
          ${lesson.content.map((p) => `<p style="line-height:1.82;">${escapeHtml(t(p, lang))}</p>`).join('')}
          <div class="formula-bar">${escapeHtml(lesson.formula)}</div>
        </section>

        <section class="panel stack-sm">
          <h2 class="section-title">${lang === 'ar' ? 'مثال محلول وتطبيق ميداني' : 'Worked Example & Practical Application'}</h2>
          <p style="line-height:1.78;">${escapeHtml(t(lesson.example, lang))}</p>
          <div class="panel-subtle"><p class="card-desc" style="color:var(--text);line-height:1.72;">${escapeHtml(t(lesson.application, lang))}</p></div>
        </section>

        ${renderGallery(lesson.gallery, lang, lang === 'ar' ? 'صور توضيحية واقعية للدرس' : 'Lesson Visual Photo Gallery')}

        ${(lesson.checklist || []).length ? `
          <section class="panel stack-sm">
            <h2 class="section-title">${lang === 'ar' ? 'قائمة التحقق المخبرية (Bench Checklist)' : 'Bench Verification Checklist'}</h2>
            <ol class="prose-list">${lesson.checklist.map((item) => `<li>${escapeHtml(t(item, lang))}</li>`).join('')}</ol>
          </section>
        ` : ''}

        ${(lesson.mistakes || []).length ? `
          <section class="notice notice-warn">
            <span class="notice-title">${lang === 'ar' ? 'أخطاء شائعة يجب تجنّبها' : 'Common Pitfalls to Avoid'}</span>
            <ul class="prose-list" style="margin-top:6px;">${lesson.mistakes.map((m) => `<li>${escapeHtml(t(m, lang))}</li>`).join('')}</ul>
          </section>
        ` : ''}

        ${(lesson.quiz || []).length ? `
          <section class="panel stack-sm" id="quiz-section">
            <h2 class="section-title">${lang === 'ar' ? 'اختبار فهم الدرس' : 'Lesson Quiz'}</h2>
            ${lesson.quiz.map((qq, qi) => `
              <div class="stack-sm" style="padding-top:8px;">
                <p style="font-weight:600;">${qi + 1}. ${escapeHtml(t(qq.q, lang))}</p>
                <div class="stack-sm">
                  ${qq.options.map((opt, oi) => `
                    <button type="button" class="quiz-option" data-qi="${qi}" data-oi="${oi}">
                      <span class="mono">${String.fromCharCode(65 + oi)}.</span>
                      <span>${escapeHtml(t(opt, lang))}</span>
                    </button>
                  `).join('')}
                </div>
              </div>
            `).join('')}
            <div class="row-wrap" style="padding-top:8px;">
              <button type="button" class="btn btn-primary" id="submit-quiz-btn">${lang === 'ar' ? 'تحقق من الإجابات وحفظ النتيجة' : 'Check Answers & Save Score'}</button>
              <span id="quiz-score-out" class="mono"></span>
            </div>
          </section>
        ` : ''}
      </div>

      <aside class="stack">
        ${relCmps.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'المكونات المرتبطة' : 'Related Components'}</h3>
            <div class="list-rows">
              ${relCmps.map((c) => `<a href="#components/${escapeHtml(c.id)}" class="list-row"><span class="list-row-title">${escapeHtml(t(c.name, lang))}</span><span class="mono" style="color:var(--text-muted);">${escapeHtml(c.designator)}</span></a>`).join('')}
            </div>
          </div>
        ` : ''}

        ${relRefs.length ? `
          <div class="panel stack-sm">
            <h3 class="section-title">${lang === 'ar' ? 'المراجع المعتمدة' : 'References'}</h3>
            <div class="stack-sm">
              ${relRefs.map((r) => `
                <div>
                  <div style="font-weight:600;font-size:0.86rem;" class="ltr">${escapeHtml(r.title)}</div>
                  <div class="meta-line">${escapeHtml(r.author)} · ${escapeHtml(t(r.type, lang))}</div>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      </aside>
    </div>
  `;

  container.querySelector('#les-done-btn')?.addEventListener('click', async () => {
    if (isDone) await idbDelete('progress', lesson.id);
    else await idbPut('progress', { id: lesson.id, completed: true, titleAr: lesson.title.ar, titleEn: lesson.title.en, completedAt: Date.now() });
    showToast(isDone ? (lang === 'ar' ? 'أُلغي إكمال الدرس.' : 'Lesson unmarked.') : (lang === 'ar' ? 'أحسنت! تم حفظ التقدم.' : 'Lesson marked complete!'), 'ok');
    renderLessonDetail(container, lesson, lang);
  });

  container.querySelector('#les-bm-btn')?.addEventListener('click', async () => {
    const added = await toggleBookmark({
      id: lesson.id,
      type: lang === 'ar' ? 'درس' : 'Lesson',
      route: `#academy/${lesson.id}`,
      titleAr: lesson.title.ar,
      titleEn: lesson.title.en
    });
    showToast(added ? (lang === 'ar' ? 'تم الحفظ.' : 'Saved.') : (lang === 'ar' ? 'تمت الإزالة.' : 'Removed.'), 'ok');
    renderLessonDetail(container, lesson, lang);
  });

  const selections = {};
  container.querySelectorAll('.quiz-option').forEach((btn) => {
    btn.addEventListener('click', () => {
      const qi = Number(btn.getAttribute('data-qi'));
      const oi = Number(btn.getAttribute('data-oi'));
      selections[qi] = oi;
      container.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach((b) => {
        b.style.borderColor = Number(b.getAttribute('data-oi')) === oi ? 'var(--accent)' : '';
        b.style.background = Number(b.getAttribute('data-oi')) === oi ? 'var(--accent-soft)' : '';
      });
    });
  });

  container.querySelector('#submit-quiz-btn')?.addEventListener('click', async () => {
    let correct = 0;
    (lesson.quiz || []).forEach((qq, qi) => {
      const chosen = selections[qi];
      if (chosen === qq.answer) correct++;
      container.querySelectorAll(`.quiz-option[data-qi="${qi}"]`).forEach((b) => {
        const oi = Number(b.getAttribute('data-oi'));
        b.classList.remove('is-correct', 'is-wrong');
        b.style.borderColor = '';
        b.style.background = '';
        if (oi === qq.answer) b.classList.add('is-correct');
        else if (oi === chosen) b.classList.add('is-wrong');
      });
    });
    const total = lesson.quiz.length;
    const out = container.querySelector('#quiz-score-out');
    if (out) out.textContent = `${correct} / ${total}`;
    await idbPut('quizResults', {
      id: `${lesson.id}-${Date.now()}`,
      lessonId: lesson.id,
      titleAr: lesson.title.ar,
      titleEn: lesson.title.en,
      score: correct,
      total,
      createdAt: Date.now()
    });
    showToast(lang === 'ar' ? `النتيجة: ${correct}/${total} — تم الحفظ في سجل التقدم.` : `Score: ${correct}/${total} — Saved.`, 'ok');
  });

  bindGalleryLightbox(container);
}
