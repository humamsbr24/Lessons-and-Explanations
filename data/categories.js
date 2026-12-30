/* ELECTROFIX — Single source of truth for navigation & taxonomy categories */

export const NAV_GROUPS = [
  { id: 'sections', label: { ar: 'الأقسام', en: 'Sections' }, items: [
    { id: 'library', route: 'library', label: { ar: 'أقسام المكتبة', en: 'Library Sections' } } ] },
  {
    id: 'core',
    label: { ar: 'الرئيسية والتعلّم', en: 'Core & Learning' },
    items: [
      { id: 'dashboard', route: 'dashboard', label: { ar: 'لوحة التحكم', en: 'Dashboard' } },
      { id: 'academy', route: 'academy', label: { ar: 'الأكاديمية', en: 'Academy' } },
      { id: 'fundamentals', route: 'fundamentals', label: { ar: 'الأساسيات', en: 'Fundamentals' } },
      { id: 'search', route: 'search', label: { ar: 'البحث الموحّد', en: 'Unified Search' } }
    ]
  },
  {
    id: 'encyclopedia',
    label: { ar: 'الموسوعات الهندسية', en: 'Encyclopedias' },
    items: [
      { id: 'components', route: 'components', label: { ar: 'موسوعة المكونات', en: 'Components' } },
      { id: 'devices', route: 'devices', label: { ar: 'موسوعة الأجهزة', en: 'Devices' } },
      { id: 'power', route: 'power', label: { ar: 'إلكترونيات القدرة', en: 'Power Electronics' } },
      { id: 'batteries', route: 'batteries', label: { ar: 'البطاريات والطاقة', en: 'Batteries & Energy' } },
      { id: 'tools', route: 'tools', label: { ar: 'الأدوات والأجهزة', en: 'Tools & Equipment' } }
    ]
  },
  {
    id: 'practice',
    label: { ar: 'التشخيص والتطبيق', en: 'Diagnostics & Lab' },
    items: [
      { id: 'diagnostics', route: 'diagnostics', label: { ar: 'مركز التشخيص', en: 'Diagnostics' } },
      { id: 'lab', route: 'lab', label: { ar: 'المختبر التفاعلي', en: 'Interactive Lab' } },
      { id: 'calculators', route: 'calculators', label: { ar: 'الحاسبات الهندسية', en: 'Calculators' } },
      { id: 'schematics', route: 'schematics', label: { ar: 'مكتبة المخططات', en: 'Schematics' } },
      { id: 'glossary', route: 'glossary', label: { ar: 'القاموس التقني', en: 'Glossary' } }
    ]
  },
  {
    id: 'personal',
    label: { ar: 'مساحة العمل', en: 'Workspace' },
    items: [
      { id: 'bookmarks', route: 'bookmarks', label: { ar: 'المفضلة', en: 'Bookmarks' } },
      { id: 'notes', route: 'notes', label: { ar: 'الملاحظات', en: 'Notes' } },
      { id: 'progress', route: 'progress', label: { ar: 'سجل التقدم', en: 'Progress' } },
      { id: 'settings', route: 'settings', label: { ar: 'الإعدادات والتثبيت', en: 'Settings & PWA' } }
    ]
  }
];

export const COMPONENT_GROUPS = [
  { id: 'all', label: { ar: 'الكل', en: 'All' } },
  { id: 'passive', label: { ar: 'عناصر سلبية', en: 'Passive' } },
  { id: 'semiconductor', label: { ar: 'أشباه موصلات', en: 'Semiconductors' } },
  { id: 'switching', label: { ar: 'تحكم وتبديل', en: 'Switching & Control' } },
  { id: 'ic', label: { ar: 'دوائر متكاملة وحساسات', en: 'ICs & Sensors' } }
];

export const DEVICE_GROUPS = [
  { id: 'all', label: { ar: 'الكل', en: 'All' } },
  { id: 'computing', label: { ar: 'الحوسبة والهواتف', en: 'Computing & Mobile' } },
  { id: 'display', label: { ar: 'الشاشات والتلفاز', en: 'Displays & TV' } },
  { id: 'network', label: { ar: 'الشبكات والمكاتب', en: 'Networking & Office' } },
  { id: 'power', label: { ar: 'الطاقة والمنزلية', en: 'Power & Appliances' } }
];

export const LEVEL_META = {
  beginner: { label: { ar: 'مبتدئ', en: 'Beginner' }, order: 1 },
  intermediate: { label: { ar: 'متوسط', en: 'Intermediate' }, order: 2 },
  advanced: { label: { ar: 'متقدم', en: 'Advanced' }, order: 3 },
  professional: { label: { ar: 'احترافي', en: 'Professional' }, order: 4 }
};
