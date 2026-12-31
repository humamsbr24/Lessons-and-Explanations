/* ELECTROFIX — Learning Center (Flashcards Studio + Custom Lessons & Quizzes, IndexedDB v3) */
import { idbGetAll, idbPut, idbDelete } from './storage.js';
import { escapeHtml, openModal, showToast, downloadJson, readJsonFile, uid, t } from './utils.js';
import { icon } from './icons.js';
import { LEVEL_META } from '../data/categories.js';

let activeTab = 'flashcards';
let cardFilter = 'all';
let flippedIds = new Set();

function openCardModal(existing, lang, onDone) {
  const ar = lang === 'ar';
  const isEdit = !!existing;
  openModal(
    isEdit ? (ar ? 'تعديل بطاقة تعليمية' : 'Edit Flashcard') : (ar ? 'بطاقة تعليمية جديدة' : 'New Flashcard'),
    `<form id="fc-form" class="stack-sm">
      <div class="field"><label class="field-label">${ar ? 'المجموعة / الموضوع' : 'Deck'}</label>
        <input class="input" name="deck" value="${escapeHtml(existing?.deck || (ar ? 'عام' : 'General'))}" required />
      </div>
      <div class="field"><label class="field-label">${ar ? 'الوجه الأمامي (سؤال / مصطلح)' : 'Front (Question / Term)'}</label>
        <textarea class="textarea" name="front" rows="3" required>${escapeHtml(existing?.front || '')}</textarea>
      </div>
      <div class="field"><label class="field-label">${ar ? 'الوجه الخلفي (إجابة / شرح)' : 'Back (Answer / Definition)'}</label>
        <textarea class="textarea" name="back" rows="4" required>${escapeHtml(existing?.back || '')}</textarea>
      </div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="fc-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ البطاقة' : 'Save Card'}</button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelector('#fc-cancel')?.addEventListener('click', close);
      mr.querySelector('#fc-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const rec = {
          id: existing?.id || uid('fc'),
          deck: String(fd.get('deck') || 'General').trim(),
          front: String(fd.get('front') || '').trim(),
          back: String(fd.get('back') || '').trim(),
          known: !!existing?.known,
          createdAt: existing?.createdAt || Date.now(),
          updatedAt: Date.now()
        };
        if (!rec.front || !rec.back) return;
        await idbPut('flashcards', rec);
        close();
        showToast(ar ? 'تم حفظ البطاقة محلياً.' : 'Flashcard saved locally.', 'ok');
        onDone();
      });
    }
  );
}

function openLessonModal(existing, lang, onDone) {
  const ar = lang === 'ar';
  const isEdit = !!existing;
  const q = existing?.quiz || null;
  openModal(
    isEdit ? (ar ? 'تعديل الدرس المخصص' : 'Edit Custom Lesson') : (ar ? 'إنشاء درس واختبار مخصص' : 'Create Custom Lesson & Quiz'),
    `<form id="cl-form" class="stack-sm">
      <div class="grid-2">
        <div class="field"><label class="field-label">${ar ? 'عنوان الدرس' : 'Lesson Title'}</label>
          <input class="input" name="title" value="${escapeHtml(existing?.title || '')}" required />
        </div>
        <div class="field"><label class="field-label">${ar ? 'المستوى' : 'Level'}</label>
          <select class="select" name="level">
            ${Object.entries(LEVEL_META).map(([k, v]) => `<option value="${k}" ${(existing?.level || 'beginner') === k ? 'selected' : ''}>${escapeHtml(t(v.label, lang))}</option>`).join('')}
          </select>
        </div>
      </div>
      <div class="field"><label class="field-label">${ar ? 'ملخص قصير' : 'Short Summary'}</label>
        <input class="input" name="summary" value="${escapeHtml(existing?.summary || '')}" />
      </div>
      <div class="field"><label class="field-label">${ar ? 'محتوى الدرس' : 'Lesson Content'}</label>
        <textarea class="textarea" name="body" rows="5" required>${escapeHtml(existing?.body || '')}</textarea>
      </div>
      <hr style="border:none;border-top:1px solid var(--border);margin:4px 0;" />
      <span class="meta-line">${ar ? 'اختبار اختياري (MCQ)' : 'Optional MCQ Quiz Question'}</span>
      <div class="field"><label class="field-label">${ar ? 'السؤال' : 'Question'}</label>
        <input class="input" name="qText" value="${escapeHtml(q?.question || '')}" />
      </div>
      <div class="grid-2">
        <input class="input" name="opt0" placeholder="${ar ? 'الخيار 1' : 'Option 1'}" value="${escapeHtml(q?.options?.[0] || '')}" />
        <input class="input" name="opt1" placeholder="${ar ? 'الخيار 2' : 'Option 2'}" value="${escapeHtml(q?.options?.[1] || '')}" />
        <input class="input" name="opt2" placeholder="${ar ? 'الخيار 3' : 'Option 3'}" value="${escapeHtml(q?.options?.[2] || '')}" />
        <input class="input" name="opt3" placeholder="${ar ? 'الخيار 4' : 'Option 4'}" value="${escapeHtml(q?.options?.[3] || '')}" />
      </div>
      <div class="field"><label class="field-label">${ar ? 'رقم الإجابة الصحيحة (1–4)' : 'Correct Option (1–4)'}</label>
        <select class="select" name="correctIndex">
          ${[0, 1, 2, 3].map((i) => `<option value="${i}" ${(q?.correctIndex ?? 0) === i ? 'selected' : ''}>${i + 1}</option>`).join('')}
        </select>
      </div>
      <div class="row-wrap" style="justify-content:flex-end;">
        <button type="button" class="btn btn-ghost" id="cl-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
        <button type="submit" class="btn btn-primary">${ar ? 'حفظ الدرس' : 'Save Lesson'}</button>
      </div>
    </form>`,
    (mr, close) => {
      mr.querySelector('#cl-cancel')?.addEventListener('click', close);
      mr.querySelector('#cl-form')?.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(e.target);
        const qText = String(fd.get('qText') || '').trim();
        const opts = [0, 1, 2, 3].map((i) => String(fd.get(`opt${i}`) || '').trim()).filter(Boolean);
        const quiz = qText && opts.length >= 2
          ? { question: qText, options: opts, correctIndex: Math.min(Number(fd.get('correctIndex') || 0), opts.length - 1) }
          : null;
        const rec = {
          id: existing?.id || uid('cl'),
          title: String(fd.get('title') || '').trim(),
          level: String(fd.get('level') || 'beginner'),
          summary: String(fd.get('summary') || '').trim(),
          body: String(fd.get('body') || '').trim(),
          quiz,
          createdAt: existing?.createdAt || Date.now(),
          updatedAt: Date.now()
        };
        if (!rec.title || !rec.body) return;
        await idbPut('customLessons', rec);
        close();
        showToast(ar ? 'تم حفظ الدرس المخصص.' : 'Custom lesson saved.', 'ok');
        onDone();
      });
    }
  );
}

function openStudyLessonModal(lesson, lang) {
  const ar = lang === 'ar';
  const q = lesson.quiz;
  openModal(
    lesson.title,
    `<div class="stack-sm">
      <div class="meta-line"><span>${escapeHtml(t(LEVEL_META[lesson.level]?.label || LEVEL_META.beginner.label, lang))}</span>${lesson.summary ? ` · <span>${escapeHtml(lesson.summary)}</span>` : ''}</div>
      <div class="panel" style="white-space:pre-wrap;line-height:1.7;">${escapeHtml(lesson.body)}</div>
      ${q ? `
        <div class="stack-sm" id="cl-quiz-box">
          <h3 class="card-title">${ar ? 'اختبر فهمك' : 'Quick Quiz'}</h3>
          <p>${escapeHtml(q.question)}</p>
          <div class="stack-sm">
            ${q.options.map((opt, idx) => `<button type="button" class="quiz-option" data-qi="${idx}"><span class="mono">${idx + 1}.</span><span>${escapeHtml(opt)}</span></button>`).join('')}
          </div>
          <div id="cl-quiz-feedback" class="meta-line"></div>
        </div>
      ` : ''}
    </div>`,
    (mr) => {
      if (!q) return;
      mr.querySelectorAll('[data-qi]').forEach((btn) => {
        btn.addEventListener('click', async () => {
          const idx = Number(btn.getAttribute('data-qi'));
          const ok = idx === q.correctIndex;
          mr.querySelectorAll('[data-qi]').forEach((x) => {
            const xi = Number(x.getAttribute('data-qi'));
            x.classList.toggle('is-correct', xi === q.correctIndex);
            if (xi === idx && !ok) x.classList.add('is-wrong');
          });
          const fb = mr.querySelector('#cl-quiz-feedback');
          if (fb) fb.textContent = ok ? (ar ? 'إجابة صحيحة! تم تسجيل النتيجة.' : 'Correct! Result saved.') : (ar ? 'إجابة غير صحيحة، راجع المحتوى أعلاه.' : 'Not quite — review the lesson above.');
          await idbPut('quizResults', {
            id: `custom-${lesson.id}`,
            lessonId: lesson.id,
            isCustom: true,
            titleAr: lesson.title,
            titleEn: lesson.title,
            score: ok ? 1 : 0,
            total: 1,
            createdAt: Date.now(),
            updatedAt: Date.now()
          });
        });
      });
    }
  );
}

export async function renderLearningCenter(container, { lang }) {
  const ar = lang === 'ar';
  const [cards, lessons] = await Promise.all([
    idbGetAll('flashcards'),
    idbGetAll('customLessons')
  ]);
  cards.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));
  lessons.sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0));

  const visibleCards = cards.filter((c) => (cardFilter === 'known' ? c.known : cardFilter === 'review' ? !c.known : true));
  const knownCount = cards.filter((c) => c.known).length;

  container.innerHTML = `
    <div class="page-header">
      <div>
        <h1 class="page-title">${ar ? 'مركز التعلّم والبطاقات' : 'Learning Center & Flashcards'}</h1>
        <p class="page-subtitle">${ar
          ? 'أنشئ بطاقات استذكار تفاعلية ودروساً واختبارات مخصصة محفوظة محلياً في IndexedDB مع دعم الاستيراد والتصدير.'
          : 'Build interactive flip flashcards and custom lessons with quizzes stored locally in IndexedDB with JSON import/export.'}</p>
      </div>
      <div class="row-wrap">
        <a href="#academy" class="btn btn-secondary btn-sm">${icon('academy', 14)}<span>${ar ? 'الأكاديمية الأساسية' : 'Built-in Academy'}</span></a>
        <a href="#glossary" class="btn btn-ghost btn-sm">${icon('glossary', 14)}<span>${ar ? 'القاموس' : 'Glossary'}</span></a>
      </div>
    </div>

    <div class="stack">
      <div class="segmented" role="tablist">
        <button type="button" class="seg-btn ${activeTab === 'flashcards' ? 'is-active' : ''}" data-ltab="flashcards">${ar ? `بطاقات الاستذكار (${cards.length})` : `Flashcards (${cards.length})`}</button>
        <button type="button" class="seg-btn ${activeTab === 'lessons' ? 'is-active' : ''}" data-ltab="lessons">${ar ? `الدروس والاختبارات المخصصة (${lessons.length})` : `Custom Lessons (${lessons.length})`}</button>
      </div>

      ${activeTab === 'flashcards' ? `
        <div class="row-wrap" style="justify-content:space-between;">
          <div class="chip-row">
            <button type="button" class="chip-btn ${cardFilter === 'all' ? 'is-active-chip' : ''}" data-cf="all">${ar ? 'الكل' : 'All'} (${cards.length})</button>
            <button type="button" class="chip-btn ${cardFilter === 'review' ? 'is-active-chip' : ''}" data-cf="review">${ar ? 'للمراجعة' : 'Review'} (${cards.length - knownCount})</button>
            <button type="button" class="chip-btn ${cardFilter === 'known' ? 'is-active-chip' : ''}" data-cf="known">${ar ? 'متقنة' : 'Known'} (${knownCount})</button>
          </div>
          <div class="row-wrap">
            <button type="button" class="btn btn-primary btn-sm" id="fc-add">${icon('plus', 14)}<span>${ar ? 'بطاقة جديدة' : 'New Card'}</span></button>
            <button type="button" class="btn btn-secondary btn-sm" id="fc-export">${ar ? 'تصدير JSON' : 'Export'}</button>
            <label class="btn btn-ghost btn-sm" style="cursor:pointer;"><span>${ar ? 'استيراد JSON' : 'Import'}</span><input type="file" id="fc-import" accept="application/json" hidden /></label>
          </div>
        </div>

        ${visibleCards.length ? `
          <div class="grid-3">
            ${visibleCards.map((c) => {
              const isFlipped = flippedIds.has(c.id);
              return `
                <article class="flashcard-wrap ${isFlipped ? 'is-flipped' : ''}" data-fc-card="${escapeHtml(c.id)}">
                  <div class="flashcard-inner">
                    <div class="flashcard-face flashcard-front">
                      <span class="meta-line">${escapeHtml(c.deck || '')} · ${c.known ? (ar ? 'متقنة' : 'Known') : (ar ? 'للمراجعة' : 'Review')}</span>
                      <div class="flashcard-text">${escapeHtml(c.front)}</div>
                      <span class="meta-line">${ar ? 'اضغط لقلب البطاقة' : 'Click to flip'}</span>
                    </div>
                    <div class="flashcard-face flashcard-back">
                      <span class="meta-line">${ar ? 'الإجابة' : 'Answer'}</span>
                      <div class="flashcard-text">${escapeHtml(c.back)}</div>
                    </div>
                  </div>
                  <div class="flashcard-actions">
                    <button type="button" class="btn btn-ghost btn-sm" data-fc-known="${escapeHtml(c.id)}">${c.known ? (ar ? 'إعادة للمراجعة' : 'Mark Review') : (ar ? 'أتقنتها ✓' : 'Got It ✓')}</button>
                    <button type="button" class="icon-btn" data-fc-edit="${escapeHtml(c.id)}" title="${ar ? 'تعديل' : 'Edit'}">${icon('edit', 14)}</button>
                    <button type="button" class="icon-btn" data-fc-del="${escapeHtml(c.id)}" title="${ar ? 'حذف' : 'Delete'}">${icon('trash', 14)}</button>
                  </div>
                </article>`;
            }).join('')}
          </div>
        ` : `<div class="empty-state">
          <p>${ar ? 'لا توجد بطاقات بعد. أضف أول بطاقة أو استخدم مركز الذكاء المحلي لاستخراج بطاقات من نصوصك.' : 'No flashcards yet. Add your first card or generate cards in the Local AI Center.'}</p>
          <a href="#ai-center" class="btn btn-secondary btn-sm">${ar ? 'توليد بطاقات من نص' : 'Extract from Text'}</a>
        </div>`}
      ` : `
        <div class="row-wrap" style="justify-content:flex-end;">
          <button type="button" class="btn btn-primary btn-sm" id="cl-add">${icon('plus', 14)}<span>${ar ? 'درس مخصص جديد' : 'New Custom Lesson'}</span></button>
          <button type="button" class="btn btn-secondary btn-sm" id="cl-export">${ar ? 'تصدير JSON' : 'Export'}</button>
          <label class="btn btn-ghost btn-sm" style="cursor:pointer;"><span>${ar ? 'استيراد JSON' : 'Import'}</span><input type="file" id="cl-import" accept="application/json" hidden /></label>
        </div>

        ${lessons.length ? `
          <div class="grid-2">
            ${lessons.map((l) => `
              <article class="card stack-sm">
                <div class="meta-line">
                  <span>${escapeHtml(t(LEVEL_META[l.level]?.label || LEVEL_META.beginner.label, lang))}</span>
                  ${l.quiz ? ` · <span>${ar ? 'يتضمن اختباراً' : 'Includes quiz'}</span>` : ''}
                </div>
                <h3 class="card-title">${escapeHtml(l.title)}</h3>
                <p class="card-desc line-clamp-2">${escapeHtml(l.summary || l.body)}</p>
                <div class="row-wrap" style="margin-top:auto;">
                  <button type="button" class="btn btn-primary btn-sm" data-cl-open="${escapeHtml(l.id)}">${ar ? 'دراسة الدرس' : 'Study'}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-cl-edit="${escapeHtml(l.id)}">${ar ? 'تعديل' : 'Edit'}</button>
                  <button type="button" class="btn btn-ghost btn-sm" data-cl-del="${escapeHtml(l.id)}">${ar ? 'حذف' : 'Delete'}</button>
                </div>
              </article>
            `).join('')}
          </div>
        ` : `<div class="empty-state">${ar ? 'لم تُنشئ دروساً مخصصة بعد. يمكنك بناء دروسك مع اختبارات متعددة الخيارات هنا.' : 'No custom lessons yet. Build your own lessons and MCQ quizzes here.'}</div>`}
      `}
    </div>
  `;

  container.querySelectorAll('[data-ltab]').forEach((b) => {
    b.addEventListener('click', () => { activeTab = b.getAttribute('data-ltab'); renderLearningCenter(container, { lang }); });
  });
  container.querySelectorAll('[data-cf]').forEach((b) => {
    b.addEventListener('click', () => { cardFilter = b.getAttribute('data-cf'); renderLearningCenter(container, { lang }); });
  });

  // Flashcard bindings
  container.querySelector('#fc-add')?.addEventListener('click', () => openCardModal(null, lang, () => renderLearningCenter(container, { lang })));
  container.querySelector('#fc-export')?.addEventListener('click', () => downloadJson(`electrofix-flashcards-${new Date().toISOString().slice(0, 10)}.json`, { app: 'ELECTROFIX', type: 'flashcards', items: cards }));
  container.querySelector('#fc-import')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0]; if (!file) return; e.target.value = '';
    try {
      const json = await readJsonFile(file);
      const list = Array.isArray(json) ? json : (Array.isArray(json?.items) ? json.items : []);
      let count = 0;
      for (const item of list) {
        if (item && item.front && item.back) {
          await idbPut('flashcards', { ...item, id: item.id || uid('fc'), updatedAt: Date.now() });
          count++;
        }
      }
      showToast(ar ? `تم استيراد ${count} بطاقة.` : `Imported ${count} flashcards.`, 'ok');
      renderLearningCenter(container, { lang });
    } catch { showToast(ar ? 'ملف غير صالح.' : 'Invalid JSON file.', 'error'); }
  });

  container.querySelectorAll('[data-fc-card]').forEach((el) => {
    el.querySelector('.flashcard-inner')?.addEventListener('click', () => {
      const id = el.getAttribute('data-fc-card');
      if (flippedIds.has(id)) flippedIds.delete(id); else flippedIds.add(id);
      el.classList.toggle('is-flipped', flippedIds.has(id));
    });
  });
  container.querySelectorAll('[data-fc-known]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      const id = btn.getAttribute('data-fc-known');
      const card = cards.find((c) => c.id === id);
      if (!card) return;
      await idbPut('flashcards', { ...card, known: !card.known, updatedAt: Date.now() });
      renderLearningCenter(container, { lang });
    });
  });
  container.querySelectorAll('[data-fc-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const card = cards.find((c) => c.id === btn.getAttribute('data-fc-edit'));
      if (card) openCardModal(card, lang, () => renderLearningCenter(container, { lang }));
    });
  });
  container.querySelectorAll('[data-fc-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await idbDelete('flashcards', btn.getAttribute('data-fc-del'));
      showToast(ar ? 'تم حذف البطاقة.' : 'Flashcard deleted.', 'ok');
      renderLearningCenter(container, { lang });
    });
  });

  // Custom Lessons bindings
  container.querySelector('#cl-add')?.addEventListener('click', () => openLessonModal(null, lang, () => renderLearningCenter(container, { lang })));
  container.querySelector('#cl-export')?.addEventListener('click', () => downloadJson(`electrofix-custom-lessons-${new Date().toISOString().slice(0, 10)}.json`, { app: 'ELECTROFIX', type: 'customLessons', items: lessons }));
  container.querySelector('#cl-import')?.addEventListener('change', async (e) => {
    const file = e.target.files?.[0]; if (!file) return; e.target.value = '';
    try {
      const json = await readJsonFile(file);
      const list = Array.isArray(json) ? json : (Array.isArray(json?.items) ? json.items : []);
      let count = 0;
      for (const item of list) {
        if (item && item.title && item.body) {
          await idbPut('customLessons', { ...item, id: item.id || uid('cl'), updatedAt: Date.now() });
          count++;
        }
      }
      showToast(ar ? `تم استيراد ${count} درس.` : `Imported ${count} lessons.`, 'ok');
      renderLearningCenter(container, { lang });
    } catch { showToast(ar ? 'ملف غير صالح.' : 'Invalid JSON file.', 'error'); }
  });

  container.querySelectorAll('[data-cl-open]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const l = lessons.find((x) => x.id === btn.getAttribute('data-cl-open'));
      if (l) openStudyLessonModal(l, lang);
    });
  });
  container.querySelectorAll('[data-cl-edit]').forEach((btn) => {
    btn.addEventListener('click', () => {
      const l = lessons.find((x) => x.id === btn.getAttribute('data-cl-edit'));
      if (l) openLessonModal(l, lang, () => renderLearningCenter(container, { lang }));
    });
  });
  container.querySelectorAll('[data-cl-del]').forEach((btn) => {
    btn.addEventListener('click', async () => {
      await idbDelete('customLessons', btn.getAttribute('data-cl-del'));
      showToast(ar ? 'تم حذف الدرس.' : 'Custom lesson deleted.', 'ok');
      renderLearningCenter(container, { lang });
    });
  });
}
