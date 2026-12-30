/* ELECTROFIX — Engineering Workbench Dashboard */
import { COMPONENTS } from '../data/components.js';
import { DEVICES } from '../data/devices.js';
import { LESSONS } from '../data/lessons.js';
import { TOOLS } from '../data/tools.js';
import { LEARNING_PATHS } from '../data/learning-paths.js';
import { idbGetAll } from './storage.js';
import { escapeHtml, t } from './utils.js';

export async function renderDashboard(container, { lang }) {
  const [progress, bookmarks, notes, quizResults] = await Promise.all([
    idbGetAll('progress'),
    idbGetAll('bookmarks'),
    idbGetAll('notes'),
    idbGetAll('quizResults')
  ]);

  const completedSet = new Set(progress.filter((p) => p.completed).map((p) => p.id));
  const completedCount = completedSet.size;
  const pct = LESSONS.length ? Math.round((completedCount / LESSONS.length) * 100) : 0;
  const recentNotes = [...notes].sort((a, b) => (b.updatedAt || 0) - (a.updatedAt || 0)).slice(0, 3);
  const recentBookmarks = [...bookmarks].sort((a, b) => (b.createdAt || 0) - (a.createdAt || 0)).slice(0, 4);
  const nextLesson = LESSONS.find((l) => !completedSet.has(l.id)) || LESSONS[0];

  container.innerHTML = `
    <div class="stack">
      <section class="hero-split">
        <div class="hero-content">
          <span class="meta-line">${lang === 'ar' ? 'منصة هندسة وصيانة الإلكترونيات · تعمل محلياً دون اتصال' : 'Electronics Engineering & Repair Academy · Offline-First'}</span>
          <h1 class="hero-title">${lang === 'ar' ? 'تعلّم هندسة الإلكترونيات وتشخيص الأعطال بدقة مخبرية' : 'Master Electronics Engineering & Board-Level Diagnostics'}</h1>
          <p class="hero-desc">${lang === 'ar'
            ? 'مرجع هندسي ثنائي اللغة يضم موسوعة المكونات والأجهزة، مختبر دوائر تفاعلي، 23 حاسبة هندسية، محرك تشخيص أعطال، ومخططات تعليمية مع تخزين محلي كامل.'
            : 'A bilingual technical reference uniting component and device encyclopedias, an interactive circuit lab, 23 engineering calculators, local fault diagnostics, and educational schematics.'}</p>
          <div class="row-wrap">
            <a href="#academy/${escapeHtml(nextLesson.id)}" class="btn btn-primary">${completedCount > 0
              ? (lang === 'ar' ? 'متابعة الدرس التالي' : 'Continue Learning')
              : (lang === 'ar' ? 'ابدأ المسار التأسيسي' : 'Start Learning Path')}</a>
            <a href="#lab" class="btn btn-secondary">${lang === 'ar' ? 'افتح المختبر التفاعلي' : 'Open Interactive Lab'}</a>
          </div>
        </div>
        <div class="hero-media">
          <img src="./assets/images/hero-workbench.jpg" alt="${lang === 'ar' ? 'طاولة صيانة إلكترونيات مع راسم إشارة ومكواة لحام' : 'Electronics engineering workbench with oscilloscope and soldering station'}" referrerpolicy="no-referrer" />
          <div class="hero-scrim" aria-hidden="true"></div>
        </div>
      </section>

      <section class="kpi-strip" aria-label="${lang === 'ar' ? 'إحصائيات المنصة' : 'Academy statistics'}">
        <div class="kpi-cell">
          <span class="kpi-label">${lang === 'ar' ? 'تقدّم الأكاديمية' : 'Academy Progress'}</span>
          <span class="kpi-value">${pct}%</span>
          <span class="kpi-sub">${completedCount} / ${LESSONS.length} ${lang === 'ar' ? 'دروس مكتملة' : 'lessons completed'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${lang === 'ar' ? 'عائلات المكونات' : 'Component Families'}</span>
          <span class="kpi-value">${COMPONENTS.length}</span>
          <span class="kpi-sub">${lang === 'ar' ? 'مع رموز وطرق فحص' : 'with symbols & test guides'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${lang === 'ar' ? 'فئات الأجهزة والأدوات' : 'Devices & Lab Tools'}</span>
          <span class="kpi-value">${DEVICES.length + TOOLS.length}</span>
          <span class="kpi-sub">${DEVICES.length} ${lang === 'ar' ? 'جهاز' : 'devices'} · ${TOOLS.length} ${lang === 'ar' ? 'أداة' : 'tools'}</span>
        </div>
        <div class="kpi-cell">
          <span class="kpi-label">${lang === 'ar' ? 'الاختبارات المنجزة' : 'Quiz Attempts'}</span>
          <span class="kpi-value">${quizResults.length}</span>
          <span class="kpi-sub">${bookmarks.length} ${lang === 'ar' ? 'مفضلة' : 'saved'} · ${notes.length} ${lang === 'ar' ? 'ملاحظات' : 'notes'}</span>
        </div>
      </section>

      <section class="notice notice-danger">
        <span class="notice-title">${lang === 'ar' ? 'تنبيه السلامة الكهربائية' : 'Electrical Safety Notice'}</span>
        <span>${lang === 'ar'
          ? 'مكثفات مزودات SMPS والعاكسات وأفران المايكروويف وشاشات CRT تختزن جهوداً قاتلة حتى بعد فصل الكهرباء. فرّغها بأمان وتحقق بالفولتميتر ولا تتعامل مع الجهد العالي إلا بتأهيل ومعدات CAT III/IV.'
          : 'Bulk capacitors in SMPS, inverters, microwave ovens, and CRT displays retain lethal energy after unplugging. Discharge safely, verify 0V by meter, and reserve mains/HV repair for qualified technicians.'}</span>
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">${lang === 'ar' ? 'وصول سريع للأدوات الهندسية' : 'Quick Engineering Tools'}</h2>
          <a href="#calculators" class="section-link">${lang === 'ar' ? 'عرض 23 حاسبة' : 'All 23 calculators'}</a>
        </div>
        <div class="grid-4">
          <a href="#diagnostics" class="card card-interactive">
            <h3 class="card-title">${lang === 'ar' ? 'مركز التشخيص' : 'Diagnostics Center'}</h3>
            <p class="card-desc">${lang === 'ar' ? 'تحليل احتمالي للأعطال مع خطوات القياس وقيم مرجعية.' : 'Hypothesis-based fault trees with measurement steps.'}</p>
          </a>
          <a href="#lab" class="card card-interactive">
            <h3 class="card-title">${lang === 'ar' ? 'المختبر التفاعلي' : 'Interactive Lab'}</h3>
            <p class="card-desc">${lang === 'ar' ? '13 محاكاة حية من قانون أوم إلى PWM وBuck/Boost والمنطق.' : '13 live simulations from Ohm’s law to PWM and logic gates.'}</p>
          </a>
          <a href="#calculators" class="card card-interactive">
            <h3 class="card-title">${lang === 'ar' ? 'الحاسبات الهندسية' : 'Calculators Suite'}</h3>
            <p class="card-desc">${lang === 'ar' ? 'أوم، مقسم الجهد، ألوان المقاومات، البطاريات، UPS، Buck.' : 'Ohm, divider, resistor colors, batteries, UPS, Buck/Boost.'}</p>
          </a>
          <a href="#schematics" class="card card-interactive">
            <h3 class="card-title">${lang === 'ar' ? 'مكتبة المخططات' : 'Schematics Library'}</h3>
            <p class="card-desc">${lang === 'ar' ? 'مخططات SVG تعليمية قياسية ورموز IEC قابلة للتكبير.' : 'Zoomable educational SVG circuits and IEC symbol chart.'}</p>
          </a>
        </div>
      </section>

      <section>
        <div class="section-head">
          <h2 class="section-title">${lang === 'ar' ? 'المسارات التعليمية المتدرجة' : 'Structured Learning Tracks'}</h2>
          <a href="#academy" class="section-link">${lang === 'ar' ? 'فتح الأكاديمية' : 'Open Academy'}</a>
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
                  <span>${path.estimatedHours} ${lang === 'ar' ? 'ساعات' : 'hours'}</span>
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

      <section class="grid-2">
        <div class="panel stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <h2 class="section-title">${lang === 'ar' ? 'المفضلة الأخيرة' : 'Recent Bookmarks'}</h2>
            <a href="#bookmarks" class="section-link">${lang === 'ar' ? 'إدارة المفضلة' : 'Manage'}</a>
          </div>
          ${recentBookmarks.length ? `
            <div class="list-rows">
              ${recentBookmarks.map((b) => `
                <a href="${escapeHtml(b.route)}" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(lang === 'ar' ? (b.titleAr || b.titleEn) : (b.titleEn || b.titleAr))}</span>
                    <span class="list-row-sub">${escapeHtml(b.type)}</span>
                  </div>
                </a>
              `).join('')}
            </div>
          ` : `<p class="card-desc">${lang === 'ar' ? 'لا توجد عناصر محفوظة بعد. اضغط زر الحفظ داخل أي درس أو مكون.' : 'No saved items yet. Bookmark any lesson or component for quick access.'}</p>`}
        </div>

        <div class="panel stack-sm">
          <div class="section-head" style="margin-bottom:4px;">
            <h2 class="section-title">${lang === 'ar' ? 'آخر الملاحظات' : 'Latest Lab Notes'}</h2>
            <a href="#notes" class="section-link">${lang === 'ar' ? 'دفتر الملاحظات' : 'Open Notebook'}</a>
          </div>
          ${recentNotes.length ? `
            <div class="list-rows">
              ${recentNotes.map((n) => `
                <a href="#notes" class="list-row">
                  <div class="list-row-main">
                    <span class="list-row-title">${escapeHtml(n.title)}</span>
                    <span class="list-row-sub">${escapeHtml((n.body || '').slice(0, 72))}</span>
                  </div>
                </a>
              `).join('')}
            </div>
          ` : `<p class="card-desc">${lang === 'ar' ? 'سجّل قراءات القياس والأعطال الخاصة بك داخل دفتر الملاحظات المحلي.' : 'Record bench measurements and repair logs inside your local notebook.'}</p>`}
        </div>
      </section>
    </div>
  `;
}
