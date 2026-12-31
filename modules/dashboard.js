/* ELECTROFIX — Engineering Workbench Dashboard (Real Data Only) */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { TOOLS } from '../data/tools.js';
import { LEARNING_PATHS } from '../data/learning-paths.js';
import { idbGetAll } from './storage.js';
import { getAllSections } from './library-manager.js';
import { getAllDocuments } from './document-manager.js';
import { getAllReadingProgress, getRecentActivity, getPageBookmarks } from './reading-progress.js';
import { escapeHtml, t } from './utils.js';
import { icon } from './icons.js';

export async function renderDashboard(container, { lang }) {
  const ar = lang === 'ar';
  const [progress, bookmarks, notes, quizResults, sections, docs, readingRows, activities, pageMarks] = await Promise.all([
    idbGetAll('progress'),
    idbGetAll('bookmarks'),
    idbGetAll('notes'),
    idbGetAll('quizResults'),
    getAllSections({ includeHidden: false }),
    getAllDocuments(),
    getAllReadingProgress(),
    getRecentActivity(6),
    getPageBookmarks()
  ]);

  const completedSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));
  const completedCount = completedSet.size;
  const pct = LESSONS.length ? Math.round((completedCount / LESSONS.length) * 100) : 0;
  const totalPages = docs.reduce((s, d) => s + (Number(d.pageCount) || 0), 0);
  const favDocs = docs.filter((d) => d.favorite).slice(0, 4);
  const recentBookmarks = [...bookmarks].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4);
  const recentNotes = [...notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 3);
  const nextLesson = LESSONS.find((l) => !completedSet.has(l.id)) || LESSONS[0];
  const continueItems = readingRows
    .map((p) => ({ prog: p, doc: docs.find((d) => d.id === p.docId) }))
    .filter((x) => x.doc)
    .slice(0, 3);
  const keySections = sections.slice(0, 6);

  container.innerHTML = `
    <div class="stack">
      <section class="hero-split">
        <div class="hero-content">
          <span class="meta-line">${ar ? 'منصة هندسة وصيانة الإلكترونيات والمكتبة الرقمية · تعمل محلياً' : 'Electronics Engineering & Digital Library · Offline-First'}</span>
          <h1 class="hero-title">${ar ? 'منصة ELECTROFIX الهندسية المتكاملة ومكتبتك الرقمية' : 'ELECTROFIX Engineering Platform & Digital Library'}</h1>
          <p class="hero-desc">${ar
            ? 'اجمع بين الموسوعة الهندسية، مختبر الدوائر التفاعلي، 23 حاسبة هندسية، محرك تشخيص الأعطال، ومكتبة رقمية متقدمة تدعم المراجع المصوّرة وملفات PDF الحقيقية.'
            : 'Unite the electronics encyclopedia, interactive circuit lab, 23 engineering calculators, fault diagnostics, and an offline-first digital library with real PDF reader support.'}</p>
          <div class="row-wrap">
            <a href="#library" class="btn btn-primary">${icon('library', 16)}<span>${ar ? 'افتح المكتبة الرقمية' : 'Open Digital Library'}</span></a>
            <a href="#academy/${escapeHtml(nextLesson.id)}" class="btn btn-secondary">${completedCount > 0 ? (ar ? 'متابعة الأكاديمية' : 'Continue Academy') : (ar ? 'ابدأ التعلم' : 'Start Learning')}</a>
          </div>
        </div>
        <div class="hero-media">
          <img src="./assets/images/hero-workbench.jpg" alt="${ar ? 'طاولة صيانة إلكترونيات احترافية' : 'Professional electronics repair workbench'}" referrerpolicy="no-referrer" />
          <div class="hero-scrim" aria-hidden="true"></div>
        </div>
      </section>

      <section class="kpi-strip" aria-label="${ar ? 'إحصائيات المنصة الفعلية' : 'Real platform metrics'}">
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'المكتبة الرقمية' : 'Digital Library'}</span>
          <span class="kpi-value">${totalPages}</span>
          <span class="kpi-sub">${sections.length} ${ar ? 'أقسام' : 'sections'} · ${docs.length} ${ar ? 'وثائق' : 'docs'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'تقدّم الأكاديمية' : 'Academy Progress'}</span>
          <span class="kpi-value">${pct}%</span>
          <span class="kpi-sub">${completedCount} / ${LESSONS.length} ${ar ? 'دروس مكتملة' : 'lessons completed'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'الموسوعة والأدوات' : 'Encyclopedia'}</span>
          <span class="kpi-value">${COMPONENTS.length + DEVICES.length + TOOLS.length}</span>
          <span class="kpi-sub">${COMPONENTS.length} ${ar ? 'مكون' : 'components'} · ${DEVICES.length} ${ar ? 'جهاز' : 'devices'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${ar ? 'مساحة العمل المحلية' : 'Local Workspace'}</span>
          <span class="kpi-value">${bookmarks.length + pageMarks.length + notes.length}</span>
          <span class="kpi-sub">${bookmarks.length + pageMarks.length} ${ar ? 'إشارات' : 'marks'} · ${quizResults.length} ${ar ? 'اختبارات' : 'quizzes'}</span>
        </div>
      </section>

      ${continueItems.length ? `
        <section>
          <div class="section-head">
            <h2 class="section-title">${ar ? 'متابعة القراءة' : 'Continue Reading'}</h2>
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
          </div>
        </section>
      ` : ''}

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'وصول سريع لأدوات المنصة' : 'Quick Platform Access'}</h2>
          <a href="#search" class="section-link">${ar ? 'البحث الموحّد' : 'Unified Search'}</a>
        </div>
        <div class="grid-4">
          <a href="#library" class="card card-interactive">
            <div class="card-ico-box">${icon('library', 20)}</div>
            <h3 class="card-title">${ar ? 'المكتبة وملفات PDF' : 'Library & PDF Reader'}</h3>
            <p class="card-desc">${ar ? `${totalPages} صفحة مفهرسة ودعم كامل لاستيراد وقراءة ملفات PDF.` : `${totalPages} indexed pages plus real local PDF importing and viewing.`}</p>
          </a>
          <a href="#diagnostics" class="card card-interactive">
            <div class="card-ico-box">${icon('diagnostics', 20)}</div>
            <h3 class="card-title">${ar ? 'مركز التشخيص' : 'Diagnostics Center'}</h3>
            <p class="card-desc">${ar ? 'تحليل احتمالي للأعطال مع خطوات القياس وقيم مرجعية.' : 'Hypothesis-based fault trees with measurement steps.'}</p>
          </a>
          <a href="#lab" class="card card-interactive">
            <div class="card-ico-box">${icon('lab', 20)}</div>
            <h3 class="card-title">${ar ? 'المختبر التفاعلي' : 'Interactive Lab'}</h3>
            <p class="card-desc">${ar ? '13 محاكاة حية من قانون أوم إلى PWM والمنطق الرقمي.' : '13 live simulations from Ohm’s law to PWM and logic gates.'}</p>
          </a>
          <a href="#calculators" class="card card-interactive">
            <div class="card-ico-box">${icon('calculators', 20)}</div>
            <h3 class="card-title">${ar ? 'الحاسبات الهندسية' : 'Calculators Suite'}</h3>
            <p class="card-desc">${ar ? '23 حاسبة دقيقة للمقاومات، البطاريات، UPS، وBuck/Boost.' : '23 precision calculators for resistors, batteries, UPS, and Buck.'}</p>
          </a>
        </div>
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">${ar ? 'أقسام المكتبة الرئيسية' : 'Library Sections'}</h2>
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

      <section class="grid-2">
        <div class="panel stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <h2 class="section-title">${ar ? 'آخر الأنشطة' : 'Recent Activity'}</h2>
            <a href="#progress" class="section-link">${ar ? 'سجل التقدم' : 'Full log'}</a>
          </div>
          ${activities.length ? `
            <div class="list-rows">
              ${activities.map((a) => `
                <a href="${escapeHtml(a.route)}" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(lang === 'ar' ? a.titleAr : a.titleEn)}</span>
                    <span class="list-row-sub mono">${new Date(a.createdAt).toLocaleDateString()}${a.meta ? ` · ${escapeHtml(a.meta)}` : ''}</span>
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
                    <span class="meta-line">${ar ? 'مستند مفضل' : 'Favorite doc'} · ${d.type.toUpperCase()}</span>
                    <span class="list-row-title">${escapeHtml(t(d.title, lang))}</span>
                  </div>
                </a>`).join('')}
              ${recentBookmarks.slice(0, 2).map((b) => `
                <a href="${escapeHtml(b.route)}" class="list-row">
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

      <section class="notice notice-danger">
        <span class="notice-title">${ar ? 'تنبيه السلامة الكهربائية' : 'Electrical Safety Notice'}</span>
        <span>${ar
          ? 'مكثفات مزودات SMPS والعاكسات وأفران المايكروويف وشاشات CRT تختزن جهوداً قاتلة حتى بعد فصل الكهرباء. فرّغها بأمان وتحقق بالفولتميتر ولا تتعامل مع الجهد العالي إلا بتأهيل ومعدات CAT III/IV.'
          : 'Bulk capacitors in SMPS, inverters, microwave ovens, and CRT displays retain lethal energy after unplugging. Discharge safely, verify 0V by meter, and reserve mains/HV repair for qualified technicians.'}</span>
      </section>
    </div>
  `;
}
