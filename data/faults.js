/* ELECTROFIX — Troubleshooting Fault-Tree Database
   All outcomes are diagnostic hypotheses requiring confirmation measurements. */

export const FAULTS = [
  {
    id: 'flt-smps-dead',
    deviceCategory: 'power',
    deviceIds: ['dev-tv', 'dev-desktops', 'dev-switches', 'dev-appliances'],
    symptom: { ar: 'الجهاز لا يعمل إطلاقاً / لا يوجد جهد خرج', en: 'Completely dead / Zero output voltage' },
    readingHint: { ar: 'مثال: المصهر مفتوح أو الجهد على المكثف الرئيسي ~310–325VDC دون خرج ثانوي', en: 'e.g. Blown fuse or ~310–325VDC on bulk cap with 0V secondary' },
    safetyLevel: 'high-voltage',
    safetyNote: {
      ar: 'خطر جهد عالٍ: المكثف الرئيسي قد يحتفظ بجهد ~320–400VDC حتى بعد فصل الكهرباء. فرّغه بأمان بمقاومة تفريغ وتحقق بالفولتميتر قبل اللمس.',
      en: 'High-voltage hazard: Primary bulk capacitors may stay charged at ~320–400VDC after unplugging. Safely bleed and confirm ~0V before probing.'
    },
    hypotheses: [
      { ar: 'قصر في مفتاح التبديل الرئيسي MOSFET أو قنطرة التقويم أدى لانفجار المصهر.', en: 'Shorted primary switching MOSFET or bridge rectifier blowing the mains fuse.' },
      { ar: 'فتح في مقاومة بدء التشغيل Startup أو تلف متحكم PWM.', en: 'Open startup resistor or failed PWM controller IC.' },
      { ar: 'قصر في دايود الخرج الثانوي يفعّل حماية القصر فوراً (وضع Hiccup).', en: 'Shorted secondary Schottky diode triggering controller OCP/hiccup shutdown.' }
    ],
    steps: [
      { ar: '1. افحص المصهر الرئيسي وNTC وMOV وقنطرة التقويم بوضع الاستمرارية/الدايود دون كهرباء.', en: '1. Unpowered check of fuse, NTC, MOV, and bridge rectifier.' },
      { ar: '2. افحص وجود قصر بين D-S أو G-S على MOSFET الرئيسي.', en: '2. Check primary MOSFET for D-S or G-S shorts.' },
      { ar: '3. افحص دايودات الخرج الثانوي ومكثفاته لاستبعاد قصر الحمل.', en: '3. Check secondary output diodes and rails for shorts to cold GND.' },
      { ar: '4. (للمؤهلين فقط) قس جهد التغذية Vcc على متحكم PWM للتمييز بين انقطاع البدء ووضع الحماية المتكرر.', en: '4. (Qualified tech only) Observe PWM IC Vcc for steady rail vs hiccup cycling.' }
    ],
    referenceValues: [
      { ar: 'المصهر السليم: < 1Ω (نموذجياً)', en: 'Good fuse: < 1Ω (typical)' },
      { ar: 'المكثف الرئيسي (شبكة 230VAC دون PFC): ~310–325VDC (نموذجي)', en: 'Bulk cap (230VAC, no PFC): ~310–325VDC (typical)' },
      { ar: 'دايود سليم بالوضع الأمامي: ~0.2–0.7V (حسب النوع)', en: 'Healthy diode Vf: ~0.2–0.7V (Schottky vs Si)' }
    ],
    tools: ['tool-dmm', 'tool-esr', 'tool-oscilloscope'],
    confirmation: { ar: 'تأكيد استقرار جهود الخرج تحت حمل اختباري مناسب قبل إعادة تجميع الجهاز.', en: 'Verify regulated output under an appropriate test load prior to reassembly.' },
    solutions: { ar: 'استبدل المصهر + العنصر المقصور فقط بعد إزالة سبب القصر والتحقق من مقاومة البوابة ومقاومة الاستشعار.', en: 'Replace fuse alongside root shorted component(s) and verify gate/sense resistors.' },
    relatedComponents: ['cmp-mosfet', 'cmp-pwm', 'cmp-diode', 'cmp-optocoupler', 'cmp-capacitor']
  },
  {
    id: 'flt-psu-ripple',
    deviceCategory: 'power',
    deviceIds: ['dev-tv', 'dev-routers', 'dev-switches', 'dev-desktops'],
    symptom: { ar: 'إعادة تشغيل متكررة / تشوش / عدم استقرار الجهد', en: 'Random reboots / Instability / High ripple' },
    readingHint: { ar: 'مثال: الجهد يهبط تحت الحمل أو يظهر تموج واضح على الراسم', en: 'e.g. Rail sags under load or high AC ripple on oscilloscope' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'فرّغ المكثفات قبل القياس بمقياس ESR أو LCR.', en: 'Discharge capacitors fully before attaching ESR or LCR meters.' },
    hypotheses: [
      { ar: 'جفاف وارتفاع ESR في مكثفات التنعيم الثانوية.', en: 'Aged, high-ESR secondary electrolytic filter capacitors.' },
      { ar: 'تدهور العازل الضوئي Optocoupler أو مرجع الجهد في حلقة التغذية الراجعة.', en: 'Degraded optocoupler CTR or drifting shunt reference in feedback loop.' },
      { ar: 'ضعف أو هبوط المحول الخارجي تحت الحمل.', en: 'Weak external adapter sagging under transient load.' }
    ],
    steps: [
      { ar: '1. فحص بصري لأي انتفاخ أو تسريب في المكثفات الكيميائية.', en: '1. Visually inspect electrolytic caps for bulging vents or leaked crust.' },
      { ar: '2. قياس ESR للمكثفات الرئيسية ومقارنتها بورقة البيانات أو الجداول النموذجية.', en: '2. Measure ESR of secondary filter caps against series datasheet.' },
      { ar: '3. مراقبة التموج AC-coupled على راسم الإشارة أثناء تحميل المزود.', en: '3. Inspect rail ripple (AC-coupled DSO) under nominal load.' }
    ],
    referenceValues: [
      { ar: 'جهد الخرج المنظم: عادة ضمن ±5% من القيمة الاسمية', en: 'Regulated rail tolerance: typically within ±5% nominal' },
      { ar: 'التموج يعتمد على التصميم (راجع ورقة بيانات المزود).', en: 'Acceptable ripple varies by rail design — verify OEM spec.' }
    ],
    tools: ['tool-esr', 'tool-oscilloscope', 'tool-eload', 'tool-dmm'],
    confirmation: { ar: 'انخفاض التموج وثبات الجهد تحت الحمل الكامل لفترة اختبار مستمرة.', en: 'Sustained stability and clean ripple under full rated test load.' },
    solutions: { ar: 'استبدال المكثفات بموديل Low-ESR مصنف 105°C مطابق أو أعلى بالجهد.', en: 'Replace with 105°C rated Low-ESR series of equal/higher voltage.' },
    relatedComponents: ['cmp-capacitor', 'cmp-optocoupler', 'cmp-regulator']
  },
  {
    id: 'flt-laptop-short',
    deviceCategory: 'computing',
    deviceIds: ['dev-laptops', 'dev-smartphones', 'dev-tablets'],
    symptom: { ar: 'قصر على الخط الرئيسي / انطفاء لمبة الشاحن عند التوصيل', en: 'Main rail short / Charger LED shuts off on plug-in' },
    readingHint: { ar: 'مثال: مقاومة قريبة من 0–5Ω بين خط B+ والأرضي', en: 'e.g. Near 0–5Ω resistance from B+ main rail to GND' },
    safetyLevel: 'esd',
    safetyNote: { ar: 'عند حقن الجهد ابدأ دوماً بجهد منخفض (مثل 1V) وتيار محدد حتى لا تتلف المعالج أو المسارات الداخلية.', en: 'Start voltage injection low (e.g. 1V, current-limited) to prevent burning PCB traces or silicon.' },
    hypotheses: [
      { ar: 'مكثف MLCC سيراميكي مقصور على الخط الرئيسي B+ (أكثر الأسباب شيوعاً).', en: 'Shorted MLCC decoupling capacitor on the main B+ rail (most common).' },
      { ar: 'MOSFET علوي مقصور في إحدى مراحل Buck.', en: 'Shorted high-side Buck MOSFET.' },
      { ar: 'تلف شريحة الشحن أو PMIC داخلياً.', en: 'Internally shorted charger IC or PMIC.' }
    ],
    steps: [
      { ar: '1. قس المقاومة على جميع ملفات Buck لمعرفة إن كان القصر ممتداً لخط المعالج أم محصوراً في B+.', en: '1. Check impedance across all Buck coils first to rule out CPU-side pass-through shorts.' },
      { ar: '2. افصل ملف الخط الرئيسي إن وجد لعزل جهة الدخل عن جهة الحمل.', en: '2. Open a series shunt/jumper pad if available to isolate fault side.' },
      { ar: '3. احقن جهداً منخفضاً محدد التيار وراقب أول عنصر يسخن بالكاميرا الحرارية.', en: '3. Inject current-limited low voltage and locate the first warming component thermally.' }
    ],
    referenceValues: [
      { ar: 'خط B+ السليم: عادة مئات الأوم إلى كيلو أوم (يختلف حسب التصميم).', en: 'Healthy B+: typically hundreds of Ω to kΩ+ (model-dependent).' },
      { ar: 'ملاحظة: خطوط معالج CPU/GPU قد تكون منخفضة جداً بطبيعتها (بضع أومات).', en: 'Note: CPU/GPU core coils naturally measure very low resistance (a few ohms).' }
    ],
    tools: ['tool-dmm', 'tool-psu', 'tool-thermal', 'tool-microscope'],
    confirmation: { ar: 'عودة مقاومة الخط لمستواها الطبيعي وغياب أي سحب تيار غير مبرر في وضع الاستعداد.', en: 'Impedance restores and standby current returns near zero before booting.' },
    solutions: { ar: 'استبدال المكثف أو المفتاح التالف وإزالة أي بقايا كربون محترقة تحت الشريحة.', en: 'Remove shorted component, clean charred pad area, and verify neighboring rails.' },
    relatedComponents: ['cmp-capacitor', 'cmp-mosfet', 'cmp-pmic']
  },
  {
    id: 'flt-laptop-no-display',
    deviceCategory: 'computing',
    deviceIds: ['dev-laptops', 'dev-desktops'],
    symptom: { ar: 'الجهاز يعمل وتدور المروحة لكن دون صورة', en: 'Powers on / Fans spin, no display output' },
    readingHint: { ar: 'مثال: سحب تيار ثابت دون قفزات الإقلاع أو شاشة سوداء بالكامل', en: 'e.g. Static current draw or blank LCD with external HDMI test pending' },
    safetyLevel: 'esd',
    safetyNote: { ar: 'استخدم سوار ESD وافصل البطارية والشاحن عند فك كابل الشاشة eDP/LVDS.', en: 'Always disconnect battery and charger before unplugging eDP/LVDS cables.' },
    hypotheses: [
      { ar: 'عطل ذاكرة RAM أو تلامس ضعيف في المنفذ.', en: 'Faulty or poorly seated RAM module.' },
      { ar: 'فقدان أحد خطوط الجهد الثانوية (Vcore / RAM / iGPU).', en: 'Missing secondary power rail (CPU core, RAM, or GPU).' },
      { ar: 'تلف بيانات BIOS أو خلل في إضاءة الشاشة فقط.', en: 'Corrupted SPI BIOS firmware or dark panel backlight.' }
    ],
    steps: [
      { ar: '1. اختبر خرج شاشة خارجية HDMI لتمييز عطل الشاشة الداخلية عن عطل اللوحة.', en: '1. Test external HDMI/DisplayPort output to isolate internal panel faults.' },
      { ar: '2. أعد تركيب ذاكرة RAM وجرب وحدة معروفة السلامة.', en: '2. Reseat/swap RAM slots with a known-good stick.' },
      { ar: '3. قس جهود ملفات Buck جميعها وتحقق من إشارة الساعة ونشاط BIOS.', en: '3. Verify all secondary Buck rail voltages and probe SPI BIOS chip activity.' }
    ],
    referenceValues: [
      { ar: 'لا توجد قيمة واحدة لكل الأجهزة؛ يجب التحقق من ملف الجهد الخاص بالموديل.', en: 'Rail voltages vary by platform generation — consult official schematic/datasheet.' }
    ],
    tools: ['tool-dmm', 'tool-oscilloscope', 'tool-programmer', 'tool-logic-analyzer'],
    confirmation: { ar: 'ظهور صورة BIOS / POST على الشاشة الداخلية والخارجية معاً.', en: 'Stable POST display on internal and external screens.' },
    solutions: { ar: 'استبدال الرام أو إصلاح الخط المفقود أو إعادة برمجة BIOS بعد حفظ نسخة احتياطية.', en: 'Replace RAM, restore missing Buck rail, or reflash verified BIOS backup.' },
    relatedComponents: ['cmp-memory', 'cmp-pmic', 'cmp-mosfet']
  },
  {
    id: 'flt-tv-no-backlight',
    deviceCategory: 'display',
    deviceIds: ['dev-tv', 'dev-led-display', 'dev-lcd'],
    symptom: { ar: 'يوجد صوت وصورة خافتة جداً (الإضاءة الخلفية مطفأة)', en: 'Audio works, faint image under flashlight (no backlight)' },
    readingHint: { ar: 'مثال: ارتفاع جهد خرج الإضاءة لحظة التشغيل ثم هبوطه لحالة الحماية', en: 'e.g. LED driver boosts momentarily then drops into shutdown' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'خرج محرك LED قد يتجاوز 100VDC؛ كما أن ألواح التلفاز هشة جداً أثناء الفك.', en: 'LED driver output rails can exceed 100VDC; LCD glass panels crack easily if flexed.' },
    hypotheses: [
      { ar: 'احتراق/فتح واحد أو أكثر من ليدات الإضاءة الخلفية على الشريط.', en: 'Open LED bead(s) inside the backlight array.' },
      { ar: 'تلف دائرة Boost LED Driver أو فتح مقاومة استشعار التيار.', en: 'Failed backlight boost driver IC, MOSFET, or current-sense resistor.' }
    ],
    steps: [
      { ar: '1. أجرِ اختبار المصباح اليدوي في غرفة مظلمة لتأكيد وجود صورة خلف الشاشة.', en: '1. Confirm faint raster image via flashlight test.' },
      { ar: '2. افحص إشارة BL_ON القادمة من اللوحة الأم.', en: '2. Verify BL_ON enable signal from mainboard.' },
      { ar: '3. اختبر كل شريط LED خارجياً بفاحص LED محدد التيار قبل فك اللوحة.', en: '3. Test LED strings safely using a constant-current LED tester.' }
    ],
    referenceValues: [
      { ar: 'قارن الجهد الأمامي بين القنوات المتماثلة في نفس الشاشة؛ عدم التماثل يشير لليد تالف.', en: 'Compare forward voltage symmetry across parallel LED strings.' }
    ],
    tools: ['tool-dmm', 'tool-soldering'],
    confirmation: { ar: 'إضاءة متجانسة وخالية من البقع مع استقرار التيار عند التشغيل المستمر.', en: 'Even brightness with verified safe driver current.' },
    solutions: { ar: 'استبدال كامل طقم شرائط LED المتقادم مع التأكد من عدم تجاوز التيار المقنن.', en: 'Replace complete aged backlight strip sets to match color and lifespan.' },
    relatedComponents: ['cmp-led', 'cmp-mosfet', 'cmp-inductor']
  },
  {
    id: 'flt-battery-no-charge',
    deviceCategory: 'power',
    deviceIds: ['dev-smartphones', 'dev-tablets', 'dev-laptops', 'dev-ups'],
    symptom: { ar: 'البطارية لا تشحن أو تنخفض فجأة عند سحب الحمل', en: 'Battery refuses to charge or collapses under load' },
    readingHint: { ar: 'مثال: جهد سليم فارغاً ويهبط سريعاً عند التشغيل', en: 'e.g. Acceptable idle voltage yet rapid drop when load attaches' },
    safetyLevel: 'battery',
    safetyNote: { ar: 'لا تشحن أبداً خلية ليثيوم منتفخة أو مثقوبة أو دون جهد الأمان الأدنى. خطر حريق وانفلات حراري.', en: 'Never force-charge swollen, punctured, or deeply over-discharged lithium cells — fire/explosion hazard.' },
    hypotheses: [
      { ar: 'ارتفاع المقاومة الداخلية للخلية بسبب التقدم بالعمر.', en: 'High internal resistance from cell aging.' },
      { ar: 'فصل حماية BMS أو تلف حساس الحرارة NTC.', en: 'Tripped BMS protection FET or open/drifted NTC thermistor.' },
      { ar: 'ضعف الشاحن/الكابل أو تلف منفذ الشحن.', en: 'Worn charging port, poor cable, or weak adapter.' }
    ],
    steps: [
      { ar: '1. افحص الشاحن والكابل أولاً وراقب تيار الشحن الحقيقي.', en: '1. Test adapter and cable current capability first.' },
      { ar: '2. افحص شكل البطارية (انتفاخ) وقس جهدها فارغة وتحت حمل خفيف.', en: '2. Inspect physically for swelling, then measure idle vs loaded voltage.' },
      { ar: '3. تحقق من قراءة حساس NTC وقيمة المقاومة الداخلية DCIR.', en: '3. Verify NTC thermistor resistance and calculate Rint = ΔV / ΔI.' }
    ],
    referenceValues: [
      { ar: 'Li-Ion اسمي: ~3.7V · شحن كامل: 4.20V · LiFePO4: ~3.2V / 3.65V.', en: 'Li-Ion: ~3.7V nom / 4.20V full · LiFePO4: ~3.2V nom / 3.65V full.' }
    ],
    tools: ['tool-dmm', 'tool-eload', 'tool-psu'],
    confirmation: { ar: 'اختبار سعة تفريغ كامل تحت الحمل ومراقبة عدم ارتفاع الحرارة.', en: 'Controlled capacity test confirming stable voltage curve and safe temperature.' },
    solutions: { ar: 'استبدال الخلايا المتدهورة أو الحساس/منفذ الشحن المعطل.', en: 'Replace degraded cell pack, port, or faulty NTC sensor.' },
    relatedComponents: ['cmp-sensor', 'cmp-pmic', 'cmp-mosfet']
  },
  {
    id: 'flt-inverter-fault',
    deviceCategory: 'power',
    deviceIds: ['dev-inverters', 'dev-ups'],
    symptom: { ar: 'العاكس يعطي خطأ قصر / Overload أو يفجر المفاتيح فور التشغيل', en: 'Inverter trips Overload or blows MOSFETs/IGBTs' },
    readingHint: { ar: 'مثال: مصهر البطارية مفجّر أو قصر بين أرجل قنطرة H-Bridge', en: 'e.g. Blown DC fuse or dead shorts across H-bridge switches' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'طاقة البطارية والعاكس قادرة على إحداث أقواس كهربائية وحروق شديدة. للفنيين المؤهلين فقط.', en: 'High fault-current energy from battery banks and HV DC buses — qualified technicians only.' },
    hypotheses: [
      { ar: 'قصر في ترانزستور أو أكثر من مرحلة Boost أو H-Bridge.', en: 'Shorted switch(es) in DC-DC boost or AC H-bridge.' },
      { ar: 'تلف شريحة قيادة البوابة أو مقاوماتها ما يسبب توصيلاً غير متزامن (Shoot-Through).', en: 'Damaged gate drivers/resistors causing shoot-through cross-conduction.' },
      { ar: 'عطل مروحة التبريد أو حساس الحرارة.', en: 'Failed cooling fan or thermal shutdown trigger.' }
    ],
    steps: [
      { ar: '1. افصل البطاريات والكهرباء وفرّغ مكثفات الناقل العالي تماماً.', en: '1. Isolate battery & AC, fully discharge HV DC bus caps.' },
      { ar: '2. افحص جميع مفاتيح MOSFET/IGBT ومقاومات البوابة.', en: '2. Test every MOSFET/IGBT and associated gate resistor.' },
      { ar: '3. تأكد من تماثل موجات القيادة بالراسم قبل تشغيل القدرة الكاملة.', en: '3. Confirm symmetrical clean gate drive waveforms before powering output stage.' }
    ],
    referenceValues: [
      { ar: 'يجب أن تتطابق مقاومات البوابة وقنوات القيادة في كل ذراع.', en: 'Gate resistors and drive signals must match symmetrically across arms.' }
    ],
    tools: ['tool-dmm', 'tool-oscilloscope', 'tool-eload', 'tool-thermal'],
    confirmation: { ar: 'اختبار تشغيل خالٍ من الحمل ثم حمل متدرج مع مراقبة الحرارة والموجة.', en: 'No-load baseline check followed by stepped load and thermal soak test.' },
    solutions: { ar: 'استبدال طقم المفاتيح المتماثل وإصلاح دوائر القيادة المرافقة.', en: 'Replace matched switch sets and repair damaged driver stages together.' },
    relatedComponents: ['cmp-igbt', 'cmp-mosfet', 'cmp-relay']
  },
  {
    id: 'flt-audio-distort',
    deviceCategory: 'power',
    deviceIds: ['dev-audio'],
    symptom: { ar: 'طنين عالٍ / تشويه صوت / فصل ريليه حماية السماعات', en: 'Loud hum / Distortion / Speaker relay stays open' },
    readingHint: { ar: 'مثال: وجود جهد DC قبل ريليه الخرج أو عدم توازن ±V', en: 'e.g. DC voltage detected ahead of speaker protection relay' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'استخدم حملاً وهمياً بدلاً من توصيل السماعات أثناء اختبار أعطال DC Offset.', en: 'Use a dummy load resistor instead of real speakers while testing DC offset faults.' },
    hypotheses: [
      { ar: 'قصر ترانزستور خرج يمرر جهد التغذية المستمر نحو السماعة.', en: 'Shorted output transistor dumping DC rail toward speaker relay.' },
      { ar: 'جفاف مكثفات التنعيم الرئيسية مسبباً طنين 50/60/100Hz.', en: 'Aged bulk filter caps injecting 50/60/100Hz supply hum.' }
    ],
    steps: [
      { ar: '1. قس توازن خطوط ±V الرئيسية.', en: '1. Verify symmetrical positive/negative supply rails.' },
      { ar: '2. قس جهد DC عند نقطة الخرج قبل ريليه الحماية.', en: '2. Measure DC offset ahead of speaker protection relay.' },
      { ar: '3. احقن موجة جيبية صغيرة وتابعها بالراسم لتحديد مرحلة التشويه.', en: '3. Inject low sine signal and trace clipping stage via oscilloscope.' }
    ],
    referenceValues: [
      { ar: 'انحراف DC السليم عند خرج المكبر: قريب من 0V (عادة < 50mV).', en: 'Healthy DC offset at speaker output: near 0V (typically < 50 mV).' }
    ],
    tools: ['tool-oscilloscope', 'tool-funcgen', 'tool-dmm', 'tool-esr'],
    confirmation: { ar: 'إغلاق الريليه بانتظام وموجة جيبية نقية دون تشويه عند الحمل الاسمي.', en: 'Relay latches cleanly with undistorted sine output across dummy load.' },
    solutions: { ar: 'استبدال أزواج الخرج المتماثلة أو مكثفات التنعيم وتعديل تيار الانحياز وفق دليل الخدمة.', en: 'Replace matched output pairs/filter caps and check bias per service manual.' },
    relatedComponents: ['cmp-bjt', 'cmp-opamp', 'cmp-capacitor']
  },
  {
    id: 'flt-appliance-stuck',
    deviceCategory: 'power',
    deviceIds: ['dev-appliances'],
    symptom: { ar: 'سخان أو مضخة تعمل باستمرار أو لا تستجيب للأوامر', en: 'Heater/pump stuck ON or fails to respond' },
    readingHint: { ar: 'مثال: استمرار خروج الجهد نحو الحمل حتى دون أمر من المتحكم', en: 'e.g. Mains power continuously fed to load regardless of MCU command' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'لوحات الأجهزة المنزلية قد تكون غير معزولة عن كهرباء الشبكة بالكامل.', en: 'Many appliance control boards are mains-referenced (non-isolated).' },
    hypotheses: [
      { ar: 'قصر دائم في الترياك TRIAC أو التصاق نقاط تلامس الريليه.', en: 'Shorted TRIAC switch or welded relay contacts.' },
      { ar: 'تلف مقاوم البوابة أو الترانزستور القائد للريليه.', en: 'Damaged gate resistor or relay driver transistor.' }
    ],
    steps: [
      { ar: '1. افحص الحمل الخارجي أولاً للتأكد من عدم وجود قصر فيه.', en: '1. Test the external pump/heater/solenoid first for shorts or earth leakage.' },
      { ar: '2. قس الترياك بين MT1 وMT2 والريليه دون طاقة.', en: '2. Check TRIAC MT1-MT2 and relay contacts unpowered.' }
    ],
    referenceValues: [
      { ar: 'ترياك سليم غير مشغل: مقاومة عالية (مفتوح) بين MT1 وMT2.', en: 'Healthy un-triggered TRIAC: open between MT1 and MT2.' }
    ],
    tools: ['tool-dmm', 'tool-soldering'],
    confirmation: { ar: 'استجابة التشغيل والإيقاف بدقة لأوامر اللوحة.', en: 'Accurate ON/OFF load cycling under controller commands.' },
    solutions: { ar: 'استبدال الترياك/الريليه بعد التحقق من سلامة الحمل الخارجي.', en: 'Swap failed TRIAC/relay only after clearing external load shorts.' },
    relatedComponents: ['cmp-triac', 'cmp-relay', 'cmp-mcu']
  },
  {
    id: 'flt-phone-no-power',
    deviceCategory: 'computing',
    deviceIds: ['dev-smartphones', 'dev-tablets'],
    symptom: { ar: 'الهاتف لا يستجيب لزر التشغيل أو الشاحن', en: 'Phone dead — no response to power or charger' },
    readingHint: { ar: 'مثال: سحب تيار ثابت صفر أو تيار عالٍ فور توصيل المزود', en: 'e.g. 0 mA on power press or instant high draw before button press' },
    safetyLevel: 'battery',
    safetyNote: { ar: 'افحص البطارية بصرياً ولا تحاول إيقاظ بطارية منتفخة أو تالفة.', en: 'Never attempt to jump-start swollen or physically damaged Li-Po cells.' },
    hypotheses: [
      { ar: 'بطارية فارغة تماماً تحت حد الإقلاع أو منفصلة.', en: 'Deeply depleted battery below boot threshold or loose flex.' },
      { ar: 'قصر على الخط الرئيسي بعد سقوط أو تسرب سائل.', en: 'Primary rail short after impact or liquid ingress.' },
      { ar: 'تلف شريحة الشحن أو PMIC.', en: 'Failed charging IC or PMIC.' }
    ],
    steps: [
      { ar: '1. افصل البطارية وقس جهدها وممانعة موصلها بوضع الدايود.', en: '1. Measure battery voltage and connector diode-mode readings.' },
      { ar: '2. غذِّ اللوحة بمزود مخبري محدد التيار وراقب السحب قبل وبعد ضغطة التشغيل.', en: '2. Power via current-limited bench PSU and observe idle vs boot-press current.' }
    ],
    referenceValues: [
      { ar: 'تيار الاستعداد قبل الضغط على زر الباور يجب أن يكون ≈ 0.00A (نموذجي).', en: 'Idle current prior to power press should read near 0.00A (typical).' }
    ],
    tools: ['tool-dmm', 'tool-psu', 'tool-microscope', 'tool-thermal'],
    confirmation: { ar: 'ظهور شعار الإقلاع واستقرار الشحن ضمن القيم الطبيعية للجهاز.', en: 'Clean boot logo and normal negotiated USB charging current.' },
    solutions: { ar: 'استبدال البطارية أو إزالة المكثف المقصور أو إصلاح مسار الشحن.', en: 'Replace battery, clear shorted rail cap, or rework charging stage.' },
    relatedComponents: ['cmp-pmic', 'cmp-capacitor', 'cmp-sensor']
  },
  {
    id: 'flt-pfc-inactive',
    deviceCategory: 'power',
    deviceIds: ['dev-tv', 'dev-desktops', 'dev-industrial'],
    symptom: { ar: 'جهد المكثف الرئيسي يبقى ~315VDC ولا يرتفع إلى ~380–400VDC (توقف PFC)', en: 'Bulk cap stays at ~315VDC instead of boosting to ~380–400VDC (PFC inactive)' },
    readingHint: { ar: 'مثال: وجود جهد وضع الاستعداد Standby، لكن عند أمر التشغيل PS_ON لا يعمل رفع الجهد PFC', en: 'e.g. Standby rail present, yet PS_ON fails to raise bulk bus to PFC level' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'دائرة PFC متصلة مباشرة بالشبكة الكهربائية غير المعزولة. لا توصل أرضي راسم الإشارة مباشرة بالجانب الساخن دون محول عزل أو مسبار تفاضلي.', en: 'PFC sits on the non-isolated hot primary. Never clip a grounded oscilloscope probe to hot primary without proper differential probing or isolation.' },
    hypotheses: [
      { ar: 'عدم وصول تغذية Vcc إلى متحكم PFC (بسبب مفتاح تشغيل Standby أو مقاومة).', en: 'Missing Vcc supply to the PFC controller IC (open resistor or standby opto switch).' },
      { ar: 'تلف سلسلة مقاومات الاستشعار عالية القيمة (HV Divider) التي تقيس جهد الخرج.', en: 'Drifted or open high-value feedback sense resistors on the HV bus.' },
      { ar: 'فتح دايود الرفع السريع Boost Diode أو قصر/فتح في MOSFET الرفع ومقاومة الاستشعار.', en: 'Failed PFC boost diode, switching MOSFET, or open current-sense shunt resistor.' }
    ],
    steps: [
      { ar: '1. افحص مقاومات استشعار الجهد العالي (عادة عدة مقاومات على التوالي) بعد تفريغ المكثف بالكامل.', en: '1. With bulk caps discharged, verify high-value sense resistor chains (often series SMD parts).' },
      { ar: '2. افحص دايود Boost السريع ومفتاح MOSFET ومقاومة Shunt بحثاً عن قصر أو فتح.', en: '2. Check PFC boost diode, MOSFET, and low-ohm sense resistor for shorts/opens.' },
      { ar: '3. تأكد من وصول جهد Vcc إلى شريحة PFC لحظة تفعيل إشارة التشغيل PS_ON.', en: '3. Confirm Vcc reaches the PFC IC when PS_ON transitions active.' }
    ],
    referenceValues: [
      { ar: 'شبكة 230VAC دون PFC: ~310–325VDC · مع PFC نشط: ~380–400VDC (نموذجي).', en: '230VAC idle: ~310–325VDC · Active PFC bus: ~380–400VDC (typical).' }
    ],
    tools: ['tool-dmm', 'tool-oscilloscope', 'tool-esr'],
    confirmation: { ar: 'ارتفاع الجهد إلى القيمة التصميمية (~385–395VDC) وثباته تحت الحمل الكامل.', en: 'Regulated ~385–395VDC bus maintained cleanly under rated load.' },
    solutions: { ar: 'تنظيف الغراء الموصل إن وجد، استبدال المقاومات المنحرفة أو طقم PFC التالف مع التحقق من بوابة القيادة.', en: 'Clean conductive aging glue, replace drifted sense strings or failed PFC switch/diode/IC.' },
    relatedComponents: ['cmp-mosfet', 'cmp-diode', 'cmp-inductor', 'cmp-capacitor', 'cmp-pwm']
  },
  {
    id: 'flt-router-adapter-sag',
    deviceCategory: 'network',
    deviceIds: ['dev-routers', 'dev-modems', 'dev-switches'],
    symptom: { ar: 'الراوتر أو المودم يفصل الإنترنت ويعيد التشغيل عند زيادة الضغط', en: 'Router / modem drops link or reboots under Wi-Fi / traffic load' },
    readingHint: { ar: 'مثال: المحول الخارجي يعطي 12V دون حمل ويهبط إلى < 10.5V أثناء الإقلاع', en: 'e.g. Adapter reads 12V unloaded yet drops below 10.5V during radio startup' },
    safetyLevel: 'low-voltage',
    safetyNote: { ar: 'تأكد من قطبية القابس (Center Positive عادة) وجهد المحول قبل تجربة محول بديل.', en: 'Confirm barrel polarity (typically center-positive) and rated voltage before substituting an adapter.' },
    hypotheses: [
      { ar: 'ضعف مكثف الخرج في المحول الخارجي أو ارتفاع تموج الجهد.', en: 'Aged output filter cap inside external wall adapter causing high ripple/sag.' },
      { ar: 'تدهور مكثفات التنعيم بجانب منظمات Buck الداخلية على لوحة الراوتر.', en: 'Dried internal decoupling caps beside on-board Buck regulators.' },
      { ar: 'تلامس سيئ أو لحام بارد في مدخل الطاقة DC Jack.', en: 'Cracked solder joints on the DC barrel jack.' }
    ],
    steps: [
      { ar: '1. جرّب أولاً محولاً معروف السلامة مطابقاً بالجهد وأعلى أو مساوياً بالأمبير.', en: '1. Swap in a known-good adapter with matching voltage and equal/higher current rating.' },
      { ar: '2. قس خطوط الخرج الداخلية (5V / 3.3V / 1.2V) تحت التشغيل وراقب أي هبوط أو تموج.', en: '2. Measure internal Buck rails (5V / 3.3V / 1.2V) under active Wi-Fi traffic.' },
      { ar: '3. افحص مدخل الطاقة DC Jack والملفات تحت المجهر بحثاً عن تشققات لحام.', en: '3. Inspect DC jack pins and inductor joints under microscope for ring cracks.' }
    ],
    referenceValues: [
      { ar: 'جهد المحول تحت الحمل الاسمي يجب أن يبقى ضمن ±5% (مثال 12V: بين 11.4V و12.6V).', en: 'Adapter under load should remain within ±5% (12V rail: 11.4–12.6V).' }
    ],
    tools: ['tool-dmm', 'tool-psu', 'tool-esr', 'tool-oscilloscope'],
    confirmation: { ar: 'عمل الجهاز باستمرار تحت ضغط الشبكة دون إعادة تشغيل مع حرارة طبيعية.', en: 'Continuous uptime under full network/Wi-Fi load with normal thermals.' },
    solutions: { ar: 'استبدال المحول الضعيف أو مكثفات التنعيم الداخلية وإعادة لحام مدخل الطاقة.', en: 'Replace weak adapter, swap degraded Low-ESR caps, or reflow cracked jack pads.' },
    relatedComponents: ['cmp-capacitor', 'cmp-regulator', 'cmp-inductor']
  },
  {
    id: 'flt-printer-fuser-error',
    deviceCategory: 'office',
    deviceIds: ['dev-printers'],
    symptom: { ar: 'طابعة الليزر تعطي خطأ وحدة التثبيت Fuser أو لا تسخن', en: 'Laser printer reports Fuser error or fails to reach temperature' },
    readingHint: { ar: 'مثال: استمرارية مصباح الهالوجين أو الثرموستات مفتوحة (OL)', en: 'e.g. Open halogen lamp/ceramic heater or tripped thermal fuse (OL)' },
    safetyLevel: 'high-voltage',
    safetyNote: { ar: 'وحدة التثبيت Fuser تعمل بجهد الشبكة المباشر وتصل حرارتها إلى ~180–200°C. افصل الكهرباء وانتظر حتى تبرد تماماً قبل الفك.', en: 'Fuser units run on direct mains voltage and reach ~180–200°C. Unplug and allow full cooldown before servicing.' },
    hypotheses: [
      { ar: 'احتراق مصباح/سخان التسخين أو فصل الثرموستات الحراري للحماية.', en: 'Open halogen/ceramic heater element or blown thermal fuse/cutoff switch.' },
      { ar: 'انحراف قراءة حساس الحرارة الثرمستور NTC أو تراكم الحبر عليه.', en: 'Contaminated or drifted NTC thermistor reading incorrect temperature.' },
      { ar: 'عطل دائرة الترياك TRIAC أو العازل الضوئي على لوحة الطاقة.', en: 'Failed TRIAC or zero-cross optocoupler driver on the formatter/power board.' }
    ],
    steps: [
      { ar: '1. افحص الاستمرارية على طرفي السخان والثرموستات الحراري بعد فصل الوحدة.', en: '1. Measure continuity across heater terminals and thermal cutoff with fuser unplugged.' },
      { ar: '2. نظف حساس الثرمستور وقس مقاومته في حرارة الغرفة مع مقارنة تغيرها عند تسخين يدوي خفيف.', en: '2. Clean toner crust from thermistor and check NTC resistance drop under gentle warmth.' },
      { ar: '3. إن كان السخان سليماً، فافحص الترياك ومقاومة البوابة على لوحة التغذية.', en: '3. If heater checks out, inspect TRIAC driver stage and optocoupler on power PCB.' }
    ],
    referenceValues: [
      { ar: 'السخان السليم يعطي مقاومة منخفضة (بضع عشرات الأوم عادة، حسب القدرة والجهد).', en: 'Healthy mains heater typically reads low tens of ohms (model/voltage-dependent).' }
    ],
    tools: ['tool-dmm', 'tool-soldering'],
    confirmation: { ar: 'اختفاء رمز الخطأ وتثبيت الحبر بشكل متجانس على الورق دون تلطخ.', en: 'Error code clears and toner fuses uniformly without smearing.' },
    solutions: { ar: 'استبدال السخان/الثرموستات أو حساس NTC أو الترياك مع فحص سبب فرط الحرارة قبل التشغيل.', en: 'Replace failed heater/cutoff/thermistor or TRIAC after verifying thermal control loop.' },
    relatedComponents: ['cmp-sensor', 'cmp-triac', 'cmp-optocoupler']
  },
  {
    id: 'flt-lcd-white-screen',
    deviceCategory: 'display',
    deviceIds: ['dev-lcd', 'dev-tv', 'dev-laptops'],
    symptom: { ar: 'شاشة بيضاء أو خطوط عمودية ملونة مع وجود إضاءة خلفية سليمة', en: 'Solid white screen or vertical color bars (backlight OK)' },
    readingHint: { ar: 'مثال: غياب جهد VGH أو VGL أو تلف مصهر لوحة T-CON', en: 'e.g. Missing VGH/VGL bias rails or open SMD fuse on T-CON board' },
    safetyLevel: 'esd',
    safetyNote: { ar: 'كابلات Ribbon وشرائط COF هشة للغاية ولا تتحمل الثني الحاد أو الرطوبة. استخدم سوار ESD أثناء العمل على لوحة T-CON.', en: 'COF/FPC ribbon bonds tear easily and corrode from moisture. Practice strict ESD control on T-CON boards.' },
    hypotheses: [
      { ar: 'احتراق مصهر التغذية SMD على لوحة T-CON بسبب قصر في مكثف سيراميكي.', en: 'Blown SMD input fuse on T-CON board due to a shorted MLCC capacitor.' },
      { ar: 'غياب أحد جهود انحياز اللوحة (AVDD / VGH / VGL) بسبب تلف متحكم DC-DC.', en: 'Missing panel bias rails (AVDD / VGH / VGL) from failed T-CON DC-DC PMIC.' },
      { ar: 'أكسدة أو ضعف تلامس كابل LVDS / eDP أو تلف شريط COF جانبي.', en: 'Oxidized LVDS/eDP connector pins or damaged panel COF bond.' }
    ],
    steps: [
      { ar: '1. افحص مصهر T-CON وممانعة خطوط التغذية AVDD وVGH وVGL تجاه الأرضي.', en: '1. Check T-CON input fuse and impedance to GND on AVDD, VGH, and VGL test points.' },
      { ar: '2. نظف وأعد تركيب كابل LVDS / eDP وتحقق من وصول جهد تغذية اللوحة (5V أو 12V).', en: '2. Clean/reseat LVDS or eDP cable and verify main panel Vin (commonly 5V or 12V).' },
      { ar: '3. افصل أحد شريطي الخرج نحو اللوحة مؤقتاً (في الشاشات ذات الشريطين) لتحديد إن كان القصر في اللوحة أم T-CON.', en: '3. On dual-flex panels, isolate one side flex at a time to determine panel vs T-CON short.' }
    ],
    referenceValues: [
      { ar: 'قيم نموذجية شائعة (تختلف حسب الشاشة): AVDD ~14–17V · VGH ~24–32V · VGL ~−6 إلى −10V.', en: 'Typical examples (panel-specific): AVDD ~14–17V · VGH ~24–32V · VGL ~−6 to −10V.' }
    ],
    tools: ['tool-dmm', 'tool-microscope', 'tool-thermal'],
    confirmation: { ar: 'عودة الصورة المتكاملة بألوان طبيعية دون وميض أو خطوط عمودية.', en: 'Clean full image with accurate color and zero vertical artifacts.' },
    solutions: { ar: 'إزالة المكثف المقصور واستبدال المصهر أو لوحة T-CON المطابقة.', en: 'Remove shorted MLCC and replace fuse or exact-match T-CON board.' },
    relatedComponents: ['cmp-capacitor', 'cmp-pmic', 'cmp-inductor', 'cmp-diode']
  }
];
