/* ELECTROFIX — Single source of truth for navigation & taxonomy categories */

export const NAV_GROUPS = [
  {
    id: 'core',
    label: { ar: 'الرئيسية والمكتبة', en: 'Core & Library' },
    items: [
      { id: 'dashboard', route: 'dashboard', icon: 'dashboard', label: { ar: 'لوحة التحكم', en: 'Dashboard' } },
      { id: 'library', route: 'library', icon: 'library', label: { ar: 'المكتبة الرقمية', en: 'Digital Library' } },
      { id: 'sections', route: 'sections', icon: 'sections', label: { ar: 'إدارة الأقسام', en: 'Sections' } },
      { id: 'search', route: 'search', icon: 'search', label: { ar: 'البحث الموحّد', en: 'Unified Search' } }
    ]
  },
  {
    id: 'encyclopedia',
    label: { ar: 'الموسوعة والأكاديمية', en: 'Encyclopedia & Academy' },
    items: [
      { id: 'academy', route: 'academy', icon: 'academy', label: { ar: 'الأكاديمية', en: 'Academy' } },
      { id: 'fundamentals', route: 'fundamentals', icon: 'book', label: { ar: 'الموسوعة الأساسية', en: 'Fundamentals' } },
      { id: 'components', route: 'components', icon: 'components', label: { ar: 'المكونات', en: 'Components' } },
      { id: 'devices', route: 'devices', icon: 'devices', label: { ar: 'الأجهزة', en: 'Devices' } },
      { id: 'power', route: 'power', icon: 'power', label: { ar: 'إلكترونيات القدرة', en: 'Power Electronics' } },
      { id: 'batteries', route: 'batteries', icon: 'battery', label: { ar: 'البطاريات والطاقة', en: 'Batteries & Energy' } },
      { id: 'tools', route: 'tools', icon: 'tools', label: { ar: 'الأدوات والأجهزة', en: 'Tools & Equipment' } }
    ]
  },
  {
    id: 'practice',
    label: { ar: 'التشخيص والأدوات والتطبيق', en: 'Diagnostics, Tools & Lab' },
    items: [
      { id: 'diagnostics', route: 'diagnostics', icon: 'diagnostics', label: { ar: 'التشخيص', en: 'Diagnostics' } },
      { id: 'tools-center', route: 'tools-center', icon: 'wrench', label: { ar: 'مركز الأدوات التقنية', en: 'Tools Center' } },
      { id: 'calculators', route: 'calculators', icon: 'calculators', label: { ar: 'الحاسبات', en: 'Calculators' } },
      { id: 'lab', route: 'lab', icon: 'lab', label: { ar: 'المختبر', en: 'Interactive Lab' } },
      { id: 'schematics', route: 'schematics', icon: 'schematics', label: { ar: 'المخططات', en: 'Schematics' } },
      { id: 'learning', route: 'learning', icon: 'flashcards', label: { ar: 'مركز التعلّم', en: 'Learning Center' } },
      { id: 'ai-center', route: 'ai-center', icon: 'brain', label: { ar: 'الذكاء المحلي', en: 'Local AI Center' } },
      { id: 'glossary', route: 'glossary', icon: 'glossary', label: { ar: 'القاموس التقني', en: 'Glossary' } }
    ]
  },
  {
    id: 'personal',
    label: { ar: 'مساحة العمل المحلية', en: 'Local Workspace' },
    items: [
      { id: 'bookmarks', route: 'bookmarks', icon: 'bookmark', label: { ar: 'المفضلة والإشارات', en: 'Bookmarks' } },
      { id: 'notes', route: 'notes', icon: 'note', label: { ar: 'الملاحظات', en: 'Notes' } },
      { id: 'progress', route: 'progress', icon: 'progress', label: { ar: 'سجل التقدم والقراءة', en: 'Progress' } },
      { id: 'settings', route: 'settings', icon: 'settings', label: { ar: 'الإعدادات', en: 'Settings & PWA' } }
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
