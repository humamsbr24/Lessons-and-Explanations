/* ELECTROFIX — Authentic Engineering References & Educational Schematics Index */

export const REFERENCES = [
  {
    id: 'ref-horowitz',
    title: 'The Art of Electronics (3rd ed.)',
    author: 'Paul Horowitz & Winfield Hill',
    type: { ar: 'مرجع هندسي أكاديمي', en: 'Engineering Textbook' },
    scope: { ar: 'الدوائر التناظرية والرقمية، الترانزستورات، المكبرات، ومزودات الطاقة.', en: 'Analog and digital design, transistors, op-amps, and practical power supplies.' }
  },
  {
    id: 'ref-erickson',
    title: 'Fundamentals of Power Electronics (3rd ed.)',
    author: 'Robert W. Erickson & Dragan Maksimovic',
    type: { ar: 'مرجع إلكترونيات القدرة', en: 'Power Electronics Textbook' },
    scope: { ar: 'محولات DC-DC، التحويل غير المعزول والمعزول، التحكم والنمذجة.', en: 'DC-DC converters, isolated and non-isolated topologies, control loops, and magnetics.' }
  },
  {
    id: 'ref-iec-60617',
    title: 'IEC 60617 Graphical Symbols for Diagrams',
    author: 'International Electrotechnical Commission',
    type: { ar: 'معيار دولي', en: 'International Standard' },
    scope: { ar: 'الرموز القياسية الدولية للمكونات الإلكترونية والمخططات الكهربائية.', en: 'International standard graphical symbols for electrical and electronic schematics.' }
  },
  {
    id: 'ref-ipc-a610',
    title: 'IPC-A-610 Acceptability of Electronic Assemblies',
    author: 'IPC Association',
    type: { ar: 'معيار صناعي', en: 'Industry Standard' },
    scope: { ar: 'معايير جودة اللحام وتجميع اللوحات المطبوعة SMD وThrough-Hole.', en: 'Visual acceptability criteria for soldered through-hole and SMD PCB assemblies.' }
  },
  {
    id: 'ref-ieee-519',
    title: 'IEEE Std 519 Harmonic Control in Electric Power Systems',
    author: 'IEEE Power & Energy Society',
    type: { ar: 'معيار دولي', en: 'International Standard' },
    scope: { ar: 'ضبط التوافقيات وجودة القدرة الكهربائية في العاكسات ومزودات SMPS.', en: 'Harmonic limits and power quality considerations for inverters and SMPS systems.' }
  },
  {
    id: 'ref-iec-62133',
    title: 'IEC 62133 Secondary Cells and Batteries Safety',
    author: 'International Electrotechnical Commission',
    type: { ar: 'معيار سلامة', en: 'Safety Standard' },
    scope: { ar: 'متطلبات السلامة للخلايا والبطاريات القابلة لإعادة الشحن (Li-Ion / NiMH).', en: 'Safety requirements for portable sealed secondary lithium and NiMH cells.' }
  },
  {
    id: 'ref-boylestad',
    title: 'Introductory Circuit Analysis',
    author: 'Robert L. Boylestad',
    type: { ar: 'مرجع أساسيات', en: 'Foundations Textbook' },
    scope: { ar: 'قوانين أوم وكيرشوف وتحليل التيار المستمر والمتردد والرنّان RLC.', en: 'DC/AC circuit analysis, theorems, transients, and RLC resonance.' }
  }
];

export const SCHEMATICS_CATALOG = [
  {
    id: 'sch-linear-psu',
    category: 'power',
    title: { ar: 'مزود طاقة خطي منظم (تعليمي)', en: 'Regulated Linear Power Supply (Educational)' },
    description: {
      ar: 'مخطط تعليمي عام يوضح محول الخفض، قنطرة التقويم الكاملة، مكثف التنعيم، ومنظم جهد خطي ثلاثي الأطراف مع مكثفات إزالة التموج.',
      en: 'Generic educational block showing step-down transformer, bridge rectifier, bulk filter capacitor, and three-terminal linear regulator.'
    },
    attributionNote: {
      ar: 'مخطط تعليمي عام — غير منسوب لأي جهاز تجاري محدد. راجع ورقة البيانات الرسمية للمنظم قبل التنفيذ.',
      en: 'Generic educational reference — not attributed to a proprietary commercial device. Consult official IC datasheet before building.'
    },
    safety: 'high-voltage',
    relatedComponents: ['cmp-transformer', 'cmp-diode', 'cmp-capacitor', 'cmp-regulator'],
    relatedLessons: ['les-linear-psu']
  },
  {
    id: 'sch-flyback-smps',
    category: 'power',
    title: { ar: 'بنية مزود تبديل معزول Flyback (تعليمي)', en: 'Isolated Flyback SMPS Topology (Educational)' },
    description: {
      ar: 'يبين المنطقة الساخنة (Primary) والباردة (Secondary)، عزل المحول، دائرة الإخماد Snubber، ومسار التغذية الراجعة عبر العازل الضوئي.',
      en: 'Illustrates Primary (hot) and Secondary (isolated) grounds, switching MOSFET, snubber, transformer isolation, and optocoupler feedback.'
    },
    attributionNote: {
      ar: 'بنية تعليمية قياسية لدارات Flyback — القيم العملية تعتمد على حسابات القدرة ونواة المحول.',
      en: 'Standard educational topology — actual values depend on power stage design and official controller datasheet.'
    },
    safety: 'high-voltage',
    relatedComponents: ['cmp-mosfet', 'cmp-transformer', 'cmp-optocoupler', 'cmp-pwm', 'cmp-diode'],
    relatedLessons: ['les-smps-flyback']
  },
  {
    id: 'sch-buck-converter',
    category: 'power',
    title: { ar: 'محوّل خافض متزامن / غير متزامن Buck', en: 'Buck Step-Down DC-DC Converter' },
    description: {
      ar: 'دائرة خفض جهد مستمر توضح مفتاح التبديل، دايود شوتكي الحر، الملف الخازن للطاقة، ومكثف الخرج.',
      en: 'Non-isolated step-down converter highlighting high-side switch, freewheeling Schottky diode, energy-storage inductor, and output capacitor.'
    },
    attributionNote: {
      ar: 'مخطط تعليمي نظري غير مرتبط برقم قطعة أو لوحة أم محددة.',
      en: 'Generic educational topology not tied to any specific OEM board or part number.'
    },
    safety: 'low-voltage',
    relatedComponents: ['cmp-mosfet', 'cmp-diode', 'cmp-inductor', 'cmp-capacitor', 'cmp-pwm'],
    relatedLessons: ['les-dcdc-buck-boost']
  },
  {
    id: 'sch-liion-charger',
    category: 'charging',
    title: { ar: 'كتلة شحن خلية ليثيوم أيون أحادية (CC/CV)', en: 'Single-Cell Li-Ion CC/CV Charger Block' },
    description: {
      ar: 'مبدأ الشحن بالتيار الثابت ثم الجهد الثابت مع استشعار الحرارة NTC وحماية فصل البطارية.',
      en: 'Constant-current / constant-voltage charging concept with thermistor sensing and cell protection cutoff.'
    },
    attributionNote: {
      ar: 'مخطط مبادئ عام — لا يُعد بديلاً عن دارة الحماية المعتمدة وفق IEC 62133.',
      en: 'Conceptual educational block — never bypass certified cell protection circuitry.'
    },
    safety: 'battery',
    relatedComponents: ['cmp-mosfet', 'cmp-pmic', 'cmp-sensor', 'cmp-led'],
    relatedLessons: ['les-bms-charging']
  },
  {
    id: 'sch-protection-stage',
    category: 'protection',
    title: { ar: 'حماية عكس القطبية والجهد الزائد', en: 'Reverse Polarity & Overvoltage Protection' },
    description: {
      ar: 'مصهر حراري/زجاجي متبوع بمقوم أو MOSFET لمنع عكس القطبية ودايود TVS/Zener لقمع النبضات العابرة.',
      en: 'Input fuse, P-channel MOSFET reverse polarity guard, and TVS/Zener transient voltage clamping stage.'
    },
    attributionNote: {
      ar: 'مخطط مرجعي تعليمي عام يوضح تسلسل عناصر الحماية.',
      en: 'Generic reference schematic illustrating standard input protection layering.'
    },
    safety: 'low-voltage',
    relatedComponents: ['cmp-mosfet', 'cmp-zener', 'cmp-diode'],
    relatedLessons: ['les-protection-circuits']
  },
  {
    id: 'sch-opamp-noninv',
    category: 'amplifiers',
    title: { ar: 'مضخم عملياتي غير عاكس (Non-Inverting)', en: 'Non-Inverting Op-Amp Stage' },
    description: {
      ar: 'دائرة تضخيم جهد بممانعة دخل عالية ومعامل كسب يحدد بالمقاومتين Rf وRin وفق العلاقة Av = 1 + Rf/Rin.',
      en: 'High input-impedance voltage amplifier with closed-loop gain Av = 1 + Rf/Rin.'
    },
    attributionNote: {
      ar: 'نموذج دائرة خطية مثالية — يجب مراعاة عرض النطاق GBW وحدود الجهد في القطعة الفعلية.',
      en: 'Ideal linear model — real designs must consider GBW, slew rate, and supply rails from official datasheet.'
    },
    safety: 'low-voltage',
    relatedComponents: ['cmp-opamp', 'cmp-resistor', 'cmp-capacitor'],
    relatedLessons: ['les-analog-digital']
  },
  {
    id: 'sch-sr-latch',
    category: 'logic',
    title: { ar: 'دائرة تثبيت رقمية SR NOR Latch', en: 'Digital SR NOR Latch Circuit' },
    description: {
      ar: 'أبسط وحدة ذاكرة ثنائية الاستقرار مبنية من بوابتي NOR بتغذية راجعة متقاطعة.',
      en: 'Fundamental bistable memory cell built from two cross-coupled NOR gates.'
    },
    attributionNote: {
      ar: 'مخطط منطقي تعليمي قياسي (تجنب الحالة غير المحددة S=1, R=1).',
      en: 'Standard textbook logic diagram (avoid forbidden state S=1, R=1).'
    },
    safety: 'low-voltage',
    relatedComponents: ['cmp-logic-ic'],
    relatedLessons: ['les-analog-digital']
  },
  {
    id: 'sch-bridge-rectifier',
    category: 'power',
    title: { ar: 'قنطرة تقويم كاملة الموجة مع مرشح π', en: 'Full-Wave Bridge Rectifier & Pi Filter' },
    description: {
      ar: 'أربع دايودات لتحويل التيار المتردد إلى نبضي موحد الاتجاه ثم مرشح C-L-C لخفض التموج.',
      en: 'Four-diode bridge converting AC into pulsating DC followed by a C-L-C ripple-reduction filter.'
    },
    attributionNote: {
      ar: 'مخطط تعليمي عام — جهد الذروة بعد التنعيم يقارب Vrms × 1.414 مطروحاً منه هبوط الدايودين.',
      en: 'Educational diagram — peak DC approximates Vrms × 1.414 minus two diode drops.'
    },
    safety: 'high-voltage',
    relatedComponents: ['cmp-diode', 'cmp-capacitor', 'cmp-inductor'],
    relatedLessons: ['les-linear-psu']
  }
];
