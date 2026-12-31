/* ELECTROFIX — Customizable Knowledge Dashboard (Real IndexedDB v3 Data Only) */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { TOOLS } from '../data/tools.js';
import { LEARNING_PATHS } from '../data/learning-paths.js';
import { idbGetAll, getSettings, saveSettings, DEFAULT_DASHBOARD_LAYOUT } from './storage.js';
import { getAllSections } from './library-manager.js';
import { getAllDocuments } from './document-manager.js';
import { getAllReadingProgress, getRecentActivity, getPageBookmarks } from './reading-progress.js';
import { escapeHtml, t, openModal, showToast, sanitizeRoute } from './utils.js';
import { icon } from './icons.js';

const WIDGET_LABELS = {
  hero: { ar: 'الواجهة الترحيبية', en: 'Hero Overview' },
  kpis: { ar: 'مؤشرات المنصة الفعلية', en: 'Platform Metrics' },
  continue: { ar: 'متابعة القراءة', en: 'Continue Reading' },
  quickTools: { ar: 'وصول سريع للمراكز', en: 'Quick Platform Access' },
  sections: { ar: 'أقسام المكتبة الرئيسية', en: 'Library Sections' },
  activity: { ar: 'آخر الأنشطة والمفضلة', en: 'Activity & Favorites' },
  tracks: { ar: 'المسارات التعليمية', en: 'Learning Tracks' },
  safety: { ar: 'تنبيه السلامة الكهربائية', en: 'Electrical Safety Notice' }
};

function normalizeLayout(saved) {
  const defaultIds = DEFAULT_DASHBOARD_LAYOUT.map((w) => w.id);
  const src = Array.isArray(saved) ? saved : DEFAULT_DASHBOARD_LAYOUT;
  const out = [];
  const seen = new Set();
  for (const item of src) {
    if (item && defaultIds.includes(item.id) && !seen.has(item.id)) {
      seen.add(item.id);
      out.push({ id: item.id, visible: item.visible !== false });
    }
  }
  for (const d of DEFAULT_DASHBOARD_LAYOUT) {
    if (!seen.has(d.id)) out.push({ id: d.id, visible: d.visible });
  }
  return out;
}

function openDashboardCustomizer(currentLayout, lang, onSave) {
  const ar = lang === 'ar';
  let draft = currentLayout.map((w) => ({ ...w }));

  const drawBody = (mr) => {
    const list = mr.querySelector('#dc-list');
    if (!list) return;
    list.innerHTML = draft.map((w, idx) => `
      <div class="list-row customizer-row">
        <label class="row-wrap" style="gap:10px;cursor:pointer;flex:1;">
          <input type="checkbox" data-dc-toggle="${w.id}" ${w.visible ? 'checked' : ''} />
          <span>${escapeHtml(t(WIDGET_LABELS[w.id], lang))}</span>
        </label>
        <div class="row-wrap" style="gap:4px;">
          <button type="button" class="icon-btn" data-dc-up="${idx}" ${idx === 0 ? 'disabled' : ''} title="${ar ? 'لأعلى' : 'Up'}">↑</button>
          <button type="button" class="icon-btn" data-dc-down="${idx}" ${idx === draft.length - 1 ? 'disabled' : ''} title="${ar ? 'لأسفل' : 'Down'}">↓</button>
        </div>
      </div>
    `).join('');

    list.querySelectorAll('[data-dc-toggle]').forEach((chk) => {
      chk.addEventListener('change', () => {
        const id = chk.getAttribute('data-dc-toggle');
        const target = draft.find((x) => x.id === id);
        if (target) target.visible = chk.checked;
      });
    });
    list.querySelectorAll('[data-dc-up]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dc-up'));
        if (idx > 0) {
          [draft[idx - 1], draft[idx]] = [draft[idx], draft[idx - 1]];
          drawBody(mr);
        }
      });
    });
    list.querySelectorAll('[data-dc-down]').forEach((btn) => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.getAttribute('data-dc-down'));
        if (idx < draft.length - 1) {
          [draft[idx + 1], draft[idx]] = [draft[idx], draft[idx + 1]];
          drawBody(mr);
        }
      });
    });
  };

  openModal(
    ar ? 'تخصيص لوحة التحكم' : 'Customize Dashboard',
    `<div class="stack-sm">
      <p class="card-desc">${ar ? 'اختر البطاقات الظاهرة وأعد ترتيبها كما يناسب عملك اليومي. يُحفظ الترتيب محلياً في IndexedDB.' : 'Toggle widget visibility and reorder panels. Layout persists locally in IndexedDB.'}</p>
      <div class="list-rows" id="dc-list"></div>
      <div class="row-wrap" style="justify-content:space-between;">
        <button type="button" class="btn btn-ghost" id="dc-reset">${ar ? 'إعادة الافتراضي' : 'Reset Default'}</button>
        <div class="row-wrap">
          <button type="button" class="btn btn-ghost" id="dc-cancel">${ar ? 'إلغاء' : 'Cancel'}</button>
          <button type="button" class="btn btn-primary" id="dc-save">${ar ? 'حفظ الترتيب' : 'Save Layout'}</button>
        </div>
      </div>
    </div>`,
    (mr, close) => {
      drawBody(mr);
      mr.querySelector('#dc-cancel')?.addEventListener('click', close);
      mr.querySelector('#dc-reset')?.addEventListener('click', () => {
        draft = DEFAULT_DASHBOARD_LAYOUT.map((w) => ({ ...w }));
        drawBody(mr);
      });
      mr.querySelector('#dc-save')?.addEventListener('click', async () => {
        await saveSettings({ dashboardLayout: draft });
        close();
        showToast(ar ? 'تم حفظ تخطيط لوحة التحكم.' : 'Dashboard layout saved.', 'ok');
        onSave();
      });
    }
  );
}

export async function renderDashboard(container, { lang }) {
  const ar = lang === 'ar';
  const [
    prefs, progress, bookmarks, notes, pageNotes, quizResults,
    sections, docs, readingRows, activities, pageMarks, highlights, flashcards, customLessons
  ] = await Promise.all([
    getSettings(),
    idbGetAll('progress'),
    idbGetAll('bookmarks'),
    idbGetAll('notes'),
    idbGetAll('pageNotes'),
    idbGetAll('quizResults'),
    getAllSections({ includeHidden: false }),
    getAllDocuments({ includeArchived: true, includeTrashed: false }),
    getAllReadingProgress(),
    getRecentActivity(6),
    getPageBookmarks(),
    idbGetAll('highlights'),
    idbGetAll('flashcards'),
    idbGetAll('customLessons')
  ]);

  const layout = normalizeLayout(prefs.dashboardLayout);
  const completedSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));
  const completedCount = completedSet.size;
  const pct = LESSONS.length ? Math.round((completedCount / LESSONS.length) * 100) : 0;
  const totalPages = docs.reduce((s, d) => s + (Number(d.pageCount) || 0), 0);
  const localPdfCount = docs.filter((d) => d.type === 'pdf').length;
  const subSectionCount = sections.filter((s) => !!s.parentId).length;
  const pinnedDocs = docs.filter((d) => d.pinned).slice(0, 3);
  const favDocs = docs.filter((d) => d.favorite).slice(0, 4);
  const recentBookmarks = [...bookmarks].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4);
  const recentNotes = [...notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 3);
  const nextLesson = LESSONS.find((l) => !completedSet.has(l.id)) || LESSONS[0];
  const continueItems = readingRows
    .map((p) => ({ prog: p, doc: docs.find((d) => d.id === p.docId) }))
    .filter((x) => x.doc)
    .slice(0, 3);

  // Rank most-used sections based on reading progress & document count
  const sectionHits = new Map();
  for (const r of readingRows) {
    if (r.sectionId) sectionHits.set(r.sectionId, (sectionHits.get(r.sectionId) || 0) + 1);
  }
  const keySections = [...sections]
    .sort((a, b) => (sectionHits.get(b.id) || 0) - (sectionHits.get(a.id) || 0))
    .slice(0, 6);

  const widgets = {
    hero: `
      <section class="hero-split">
        <div class="hero-content">
          <div class="row-wrap" style="justify-content:space-between;align-items:center;">
            <span class="meta-line">${ar ? 'منصة هندسة ومعرفة محلية · Offline-First' : 'Engineering & Knowledge Platform · Offline-First'}</span>
            <button type="button" class="btn btn-ghost btn-sm" id="btn-customize-dashboard">${icon('sliders', 14)}<span>${ar ? 'تخصيص اللوحة' : 'Customize'}</span></button>
          </div>
          <h1 class="hero-title">${ar ? 'ELECTROFIX Professional — منصة المعرفة والمكتبة الرقمية' : 'ELECTROFIX Professional — Knowledge & Library Platform'}</h1>
          <p class="hero-desc">${ar
            ? 'اجمع بين المكتبة الرقمية المتقدمة، عارض PDF/WebP الاحترافي، 16 أداة تقنية محلية، مركز التعلّم والبطاقات، الموسوعة الهندسية، ومحرك تشخيص الأعطال دون خادم خارجي.'
            : 'Unite the advanced digital library, dual-page PDF/WebP reader, 16 offline technical tools, learning flashcards, electronics encyclopedia, and fault diagnostics.'}</p>
          <div class="row-wrap">
            <a href="#library" class="btn btn-primary">${icon('library', 16)}<span>${ar ? 'افتح المكتبة الرقمية' : 'Open Digital Library'}</span></a>
            <a href="#tools-center" class="btn btn-secondary">${icon('wrench', 15)}<span>${ar ? 'مركز الأدوات (16)' : 'Tools Center (16)'}</span></a>
            <a href="#academy/${escapeHtml(nextLesson.id)}" class="btn btn-ghost">${completedCount > 0 ? (ar ? 'متابعة الأكاديمية' : 'Continue Academy') : (ar ? 'ابدأ التعلم' : 'Start Learning')}</a>
          </div>
        </div>
        <div class="hero-media">
          <img src="./assets/images/hero-workbench.jpg" alt="${ar ? 'طاولة صيانة إلكترونيات احترافية' : 'Professional electronics repair workbench'}" referrerpolicy="no-referrer" />
          <div class="hero-scrim" aria-hidden="true"></div>
        </div>
      </section>
    `,
    kpis: `
      <section class="kpi-strip" aria-label="${ar ? 'إحصائيات المنصة الفعلية' : 'Real platform metrics'}">
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'المكتبة الرقمية' : 'Digital Library'}</span>
          <span class="kpi-value">${totalPages}</span>
          <span class="kpi-sub">${docs.length} ${ar ? 'وثائق' : 'docs'} · ${localPdfCount} PDF · ${sections.length} ${ar ? 'أقسام' : 'sections'}${subSectionCount ? ` (${subSectionCount} ${ar ? 'فرعي' : 'sub'})` : ''}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'التعلّم والتقدّم' : 'Learning Progress'}</span>
          <span class="kpi-value">${pct}%</span>
          <span class="kpi-sub">${completedCount}/${LESSONS.length} ${ar ? 'دروس' : 'lessons'} · ${flashcards.length} ${ar ? 'بطاقة' : 'cards'} · ${customLessons.length} ${ar ? 'مخصص' : 'custom'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'الموسوعة والأدوات' : 'Encyclopedia'}</span>
          <span class="kpi-value">${COMPONENTS.length + DEVICES.length + TOOLS.length}</span>
          <span class="kpi-sub">${COMPONENTS.length} ${ar ? 'مكون' : 'cmp'} · ${DEVICES.length} ${ar ? 'جهاز' : 'dev'} · 16 ${ar ? 'أداة تقنية' : 'tech tools'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'المعرفة الشخصية' : 'Personal Workspace'}</span>
          <span class="kpi-value">${bookmarks.length + pageMarks.length + notes.length + pageNotes.length + highlights.length}</span>
          <span class="kpi-sub">${notes.length + pageNotes.length} ${ar ? 'ملاحظات' : 'notes'} · ${highlights.length} ${ar ? 'تظليلات' : 'quotes'} · ${quizResults.length} ${ar ? 'اختبارات' : 'quizzes'}</span>
        </div>
      </section>
    `,
    continue: (continueItems.length || pinnedDocs.length) ? `
      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'متابعة القراءة والمستندات المثبّتة' : 'Continue Reading & Pinned'}</h2>
          <a href="#library" class="section-link">${ar ? 'فتح المكتبة' : 'Open Library'}</a>
        </div>
        <div class="grid-3">
          ${continueItems.map(({ doc, prog }) => `
            <a href="#library/doc/${encodeURIComponent(doc.id)}?page=${prog.lastPage}" class="card card-interactive">
              <div class="meta-line">
                <span>${doc.type === 'pdf' ? 'PDF' : 'WebP'}</span>
                <span class="sep">·</span>
                <span class="mono">${prog.lastPage} / ${prog.totalPages}</span>
                <span class="sep">·</span>
                <span class="mono">${prog.percent}%</span>
              </div>
              <h3 class="card-title">${escapeHtml(t(doc.title, lang))}</h3>
              <div class="progress-track"><div class="progress-fill" style="width:${prog.percent}%"></div></div>
            </a>
          `).join('')}
          ${!continueItems.length ? pinnedDocs.map((doc) => `
            <a href="#library/doc/${encodeURIComponent(doc.id)}" class="card card-interactive">
              <div class="meta-line">${icon('pin', 12)} <span>${ar ? 'مثبّت' : 'Pinned'}</span> · <span>${escapeHtml((doc.type || 'pdf').toUpperCase())}</span></div>
              <h3 class="card-title">${escapeHtml(t(doc.title, lang))}</h3>
              <span class="meta-line mono">${doc.pageCount} ${ar ? 'صفحة' : 'pages'}</span>
            </a>
          `).join('') : ''}
        </div>
      </section>
    ` : '',
    quickTools: `
      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'مراكز المنصة الرئيسية' : 'Platform Centers'}</h2>
          <a href="#search" class="section-link">${ar ? 'البحث الموحّد' : 'Unified Search'}</a>
        </div>
        <div class="grid-4">
          <a href="#library" class="card card-interactive">
            <div class="card-ico-box">${icon('library', 20)}</div>
            <h3 class="card-title">${ar ? 'المكتبة وقارئ PDF' : 'Library & Reader'}</h3>
            <p class="card-desc">${ar ? `${totalPages} صفحة مفهرسة مع عرض صفحتين، تمرير مستمر، تظليل ووضع ليلي.` : `${totalPages} pages with dual view, continuous scroll, highlights & night mode.`}</p>
          </a>
          <a href="#tools-center" class="card card-interactive">
            <div class="card-ico-box">${icon('wrench', 20)}</div>
            <h3 class="card-title">${ar ? 'مركز الأدوات التقنية' : 'Technical Tools'}</h3>
            <p class="card-desc">${ar ? '16 أداة محلية: JSON، Regex، Diff، Markdown، QR، Hash، ألوان وكلمات مرور.' : '16 offline tools: JSON, Regex, Diff, Markdown, QR, Hash, Color & Password.'}</p>
          </a>
          <a href="#learning" class="card card-interactive">
            <div class="card-ico-box">${icon('flashcards', 20)}</div>
            <h3 class="card-title">${ar ? 'مركز التعلّم' : 'Learning Center'}</h3>
            <p class="card-desc">${ar ? 'بطاقات استذكار تفاعلية ودروس واختبارات مخصصة محفوظة محلياً.' : 'Interactive flip flashcards plus custom lessons and quizzes.'}</p>
          </a>
          <a href="#ai-center" class="card card-interactive">
            <div class="card-ico-box">${icon('brain', 20)}</div>
            <h3 class="card-title">${ar ? 'الذكاء المحلي' : 'Local AI Center'}</h3>
            <p class="card-desc">${ar ? 'تلخيص، شرح تقني، توليد أسئلة وبطاقات وإعادة صياغة محلياً بالكامل.' : 'Offline summarization, technical explanation, quiz & flashcard extraction.'}</p>
          </a>
        </div>
      </section>
    `,
    sections: `
      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'أقسام المكتبة الأكثر استخداماً' : 'Library Sections'}</h2>
          <a href="#sections" class="section-link">${ar ? 'إدارة الأقسام' : 'Manage Sections'}</a>
        </div>
        <div class="grid-3">
          ${keySections.map((s) => {
            const sDocs = docs.filter((d) => d.sectionId === s.id);
            const sPages = sDocs.reduce((sum, d) => sum + (Number(d.pageCount) || 0), 0);
            return `
              <a href="#library/section/${encodeURIComponent(s.id)}" class="card card-interactive">
                <div class="row-wrap" style="gap:10px;">
                  <div class="section-card-icon" style="width:38px;height:38px;">${icon(s.icon || 'folder', 18)}</div>
                  <div style="min-width:0;flex:1;">
                    <h3 class="card-title" style="white-space:nowrap;overflow:hidden;text-overflow:ellipsis;">${escapeHtml(t(s.title, lang))}</h3>
                    <span class="meta-line mono">${sDocs.length} ${ar ? 'وثيقة' : 'docs'} · ${sPages} ${ar ? 'ص' : 'p'}</span>
                  </div>
                </div>
              </a>`;
          }).join('')}
        </div>
      </section>
    `,
    activity: `
      <section class="grid-2">
        <div class="panel stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <h2 class="section-title">${ar ? 'آخر الأنشطة' : 'Recent Activity'}</h2>
            <a href="#progress" class="section-link">${ar ? 'سجل التقدم' : 'Full log'}</a>
          </div>
          ${activities.length ? `
            <div class="list-rows">
              ${activities.map((a) => `
                <a href="${escapeHtml(sanitizeRoute(a.route, '#library'))}" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(lang === 'ar' ? a.titleAr : a.titleEn)}</span>
                    <span class="list-row-sub mono">${a.createdAt ? new Date(a.createdAt).toLocaleDateString() : '—'}${a.meta ? ` · ${escapeHtml(a.meta)}` : ''}</span>
                  </div>
                </a>`).join('')}
            </div>
          ` : `<p class="card-desc">${ar ? 'ابدأ بفتح مرجع في المكتبة أو استيراد ملف PDF لتظهر أنشطتك الفعلية هنا.' : 'Open a reference in the library or import a PDF to see your real activity here.'}</p>`}
        </div>

        <div class="panel stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <h2 class="section-title">${ar ? 'المفضلة والملاحظات الأخيرة' : 'Favorites & Recent Notes'}</h2>
            <a href="#bookmarks" class="section-link">${ar ? 'إدارة' : 'Manage'}</a>
          </div>
          ${(favDocs.length || recentBookmarks.length || recentNotes.length) ? `
            <div class="list-rows">
              ${favDocs.slice(0, 2).map((d) => `
                <a href="#library/doc/${encodeURIComponent(d.id)}" class="list-row">
                  <div class="list-row-main">
                    <span class="meta-line">${ar ? 'مستند مفضل' : 'Favorite doc'} · ${escapeHtml((d.type || 'pdf').toUpperCase())}</span>
                    <span class="list-row-title">${escapeHtml(t(d.title, lang))}</span>
                  </div>
                </a>`).join('')}
              ${recentBookmarks.slice(0, 2).map((b) => `
                <a href="${escapeHtml(sanitizeRoute(b.route, '#bookmarks'))}" class="list-row">
                  <div class="list-row-main">
                    <span class="meta-line">${escapeHtml(b.type)}</span>
                    <span class="list-row-title">${escapeHtml(lang === 'ar' ? (b.titleAr || b.titleEn) : (b.titleEn || b.titleAr))}</span>
                  </div>
                </a>`).join('')}
              ${recentNotes.slice(0, 1).map((n) => `
                <a href="#notes" class="list-row">
                  <div class="list-row-main">
                    <span class="meta-line">${ar ? 'ملاحظة' : 'Note'}</span>
                    <span class="list-row-title">${escapeHtml(n.title)}</span>
                  </div>
                </a>`).join('')}
            </div>
          ` : `<p class="card-desc">${ar ? 'لا توجد عناصر محفوظة بعد. يمكنك تمييز الدروس والمكونات والمستندات بنجمة للوصول السريع.' : 'No saved items yet. Star lessons, components, or documents for quick access.'}</p>`}
        </div>
      </section>
    `,
    tracks: `
      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'المسارات التعليمية المتدرجة' : 'Structured Learning Tracks'}</h2>
          <a href="#academy" class="section-link">${ar ? 'فتح الأكاديمية' : 'Open Academy'}</a>
        </div>
        <div class="grid-2">
          ${LEARNING_PATHS.map((path) => {
            const done = path.lessonIds.filter((id) => completedSet.has(id)).length;
            const total = path.lessonIds.length;
            const ratio = total ? Math.round((done / total) * 100) : 0;
            return `
              <a href="#academy" class="card card-interactive">
                <div class="meta-line">
                  <span>${t(path.level === 'beginner' ? { ar: 'مبتدئ', en: 'Beginner' } : path.level === 'intermediate' ? { ar: 'متوسط', en: 'Intermediate' } : path.level === 'advanced' ? { ar: 'متقدم', en: 'Advanced' } : { ar: 'احترافي', en: 'Professional' }, lang)}</span>
                  <span class="sep">·</span>
                  <span>${path.estimatedHours} ${ar ? 'ساعات' : 'hours'}</span>
                  <span class="sep">·</span>
                  <span class="mono">${done}/${total}</span>
                </div>
                <h3 class="card-title">${escapeHtml(t(path.title, lang))}</h3>
                <p class="card-desc">${escapeHtml(t(path.description, lang))}</p>
                <div class="progress-track"><div class="progress-fill" style="width:${ratio}%"></div></div>
              </a>
            `;
          }).join('')}
        </div>
      </section>
    `,
    safety: `
      <section class="notice notice-danger">
        <span class="notice-title">${ar ? 'تنبيه السلامة الكهربائية' : 'Electrical Safety Notice'}</span>
        <span>${ar
          ? 'مكثفات مزودات SMPS والعاكسات وأفران المايكروويف وشاشات CRT تختزن جهوداً قاتلة حتى بعد فصل الكهرباء. فرّغها بأمان وتحقق بالفولتميتر ولا تتعامل مع الجهد العالي إلا بتأهيل ومعدات CAT III/IV.'
          : 'Bulk capacitors in SMPS, inverters, microwave ovens, and CRT displays retain lethal energy after unplugging. Discharge safely, verify 0V by meter, and reserve mains/HV repair for qualified technicians.'}</span>
      </section>
    `
  };

  const renderedBlocks = layout
    .filter((w) => w.visible && widgets[w.id])
    .map((w) => widgets[w.id])
    .join('');

  const heroHiddenBar = !layout.find((w) => w.id === 'hero')?.visible
    ? `<div class="row-wrap" style="justify-content:flex-end;"><button type="button" class="btn btn-secondary btn-sm" id="btn-customize-dashboard">${icon('sliders', 14)}<span>${ar ? 'تخصيص لوحة التحكم' : 'Customize Dashboard'}</span></button></div>`
    : '';

  container.innerHTML = `<div class="stack">${heroHiddenBar}${renderedBlocks}</div>`;

  container.querySelector('#btn-customize-dashboard')?.addEventListener('click', () => {
    openDashboardCustomizer(layout, lang, () => renderDashboard(container, { lang }));
  });
}
