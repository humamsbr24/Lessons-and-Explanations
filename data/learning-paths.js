/* ELECTROFIX — Structured Academy Learning Paths */

export const LEARNING_PATHS = [
  {
    id: 'path-foundation',
    level: 'beginner',
    title: { ar: 'مسار أساسيات الإلكترونيات', en: 'Electronics Foundations Track' },
    description: {
      ar: 'يبني فهماً عميقاً للجهد والتيار والمقاومة وقانون أوم وكيرشوف والإشارات المترددة والمستمرة قبل فتح أي جهاز.',
      en: 'Builds rigorous intuition for voltage, current, resistance, Ohm and Kirchhoff laws, and AC/DC signals before opening hardware.'
    },
    estimatedHours: 8,
    lessonIds: ['les-voltage-current', 'les-ohm-power', 'les-kirchhoff', 'les-ac-dc-signals', 'les-analog-digital'],
    componentIds: ['cmp-resistor', 'cmp-capacitor', 'cmp-led', 'cmp-diode'],
    toolIds: ['tool-dmm', 'tool-psu']
  },
  {
    id: 'path-power-smps',
    level: 'intermediate',
    title: { ar: 'مسار إلكترونيات القدرة وSMPS', en: 'Power Electronics & SMPS Track' },
    description: {
      ar: 'يتدرج من دوائر التقويم والتنظيم الخطي إلى مزودات التبديل Flyback وBuck/Boost وتصحيح معامل القدرة PFC.',
      en: 'Progresses from rectification and linear regulation to Flyback SMPS, Buck/Boost converters, and active PFC stages.'
    },
    estimatedHours: 12,
    lessonIds: ['les-linear-psu', 'les-smps-flyback', 'les-dcdc-buck-boost', 'les-pfc-pwm', 'les-protection-circuits'],
    componentIds: ['cmp-mosfet', 'cmp-transformer', 'cmp-optocoupler', 'cmp-pwm', 'cmp-zener'],
    toolIds: ['tool-oscilloscope', 'tool-esr', 'tool-thermal']
  },
  {
    id: 'path-batteries',
    level: 'advanced',
    title: { ar: 'مسار البطاريات وأنظمة الطاقة', en: 'Batteries & Energy Systems Track' },
    description: {
      ar: 'يغطي كيمياء البطاريات الشائعة ونظام BMS وقياس المقاومة الداخلية وتصميم وفحص UPS والعاكسات والطاقة الشمسية.',
      en: 'Covers major cell chemistries, BMS protection, internal resistance testing, UPS, inverters, and solar topologies.'
    },
    estimatedHours: 10,
    lessonIds: ['les-battery-chemistries', 'les-bms-charging', 'les-ups-inverters-solar'],
    componentIds: ['cmp-igbt', 'cmp-mosfet', 'cmp-relay', 'cmp-sensor'],
    toolIds: ['tool-eload', 'tool-dmm', 'tool-lcr']
  },
  {
    id: 'path-board-repair',
    level: 'professional',
    title: { ar: 'مسار الصيانة الاحترافية على مستوى اللوحة', en: 'Professional Board-Level Repair Track' },
    description: {
      ar: 'منهجية القياس دون إتلاف المكونات، تتبع القصر، لحام SMD تحت المجهر، وفحص خطوط الطاقة في اللوحات الأم.',
      en: 'Non-destructive measurement methodology, short-circuit localization, microscope SMD rework, and motherboard rail tracing.'
    },
    estimatedHours: 14,
    lessonIds: ['les-circuit-analysis', 'les-smps-flyback', 'les-protection-circuits', 'les-esd-safety'],
    componentIds: ['cmp-pmic', 'cmp-mcu', 'cmp-memory', 'cmp-opamp', 'cmp-logic-ic'],
    toolIds: ['tool-microscope', 'tool-hotair', 'tool-soldering', 'tool-programmer', 'tool-logic-analyzer']
  }
];
