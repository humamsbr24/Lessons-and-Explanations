/* ELECTROFIX — Tools & Lab Equipment Encyclopedia (13 instruments)
   Every instrument includes realistic multi-image reference galleries. */

export const TOOLS = [
  {
    "id": "tool-dmm",
    "category": "measurement",
    "name": {
      "ar": "جهاز القياس الرقمي متعدد الوظائف (DMM)",
      "en": "Digital Multimeter (True-RMS)"
    },
    "image": "./assets/images/lab-instruments.jpg",
    "purpose": {
      "ar": "قياس الجهد المستمر والمتردد، التيار، المقاومة، الاستمرارية، فحص الدايودات والسعة.",
      "en": "Measures AC/DC voltage, current, resistance, continuity, diode forward drop, and capacitance."
    },
    "specsNote": {
      "ar": "اختر جهازاً بفئة أمان CAT III / CAT IV عند التعامل مع الجهد المنزلي، وميزة True-RMS للإشارات غير الجيبية.",
      "en": "Use CAT III / CAT IV rated meters for mains measurements and True-RMS for distorted/PWM waveforms."
    },
    "usage": [
      {
        "ar": "تحقق من منفذ السلك الأحمر (V/Ω مقابل A/mA) قبل كل قياس.",
        "en": "Verify red lead jack (V/Ω vs A/mA) before every measurement."
      },
      {
        "ar": "لا تقس المقاومة أو الاستمرارية على دائرة تحت الجهد.",
        "en": "Never measure resistance or continuity on a powered circuit."
      },
      {
        "ar": "استخدم وضع الدايود لاكتشاف قصر أشباه الموصلات (انخفاض قريب من 0.000V).",
        "en": "Use diode mode to catch shorted semiconductors (near 0.000V reading)."
      }
    ],
    "mistakes": {
      "ar": "وضع السلك في فتحة التيار ثم ملامسة طرفي مصدر الجهد يؤدي لقصر كهربائي وانصهار المصهر.",
      "en": "Leaving probes in the amps jack across a voltage rail creates a direct short circuit."
    },
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "جهاز DMM الرقمي True-RMS ضمن معدات القياس الأساسية على طاولة الصيانة.",
          "en": "True-RMS DMM positioned on an anti-static repair workbench."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص الدايودات والمسارات الدقيقة باستخدام مجسات معدنية رفيعة.",
          "en": "Precision diode-mode probing using sharp stainless test leads."
        }
      }
    ]
  },
  {
    "id": "tool-oscilloscope",
    "category": "measurement",
    "name": {
      "ar": "راسم الإشارة الرقمي (Oscilloscope)",
      "en": "Digital Storage Oscilloscope (DSO)"
    },
    "image": "./assets/images/hero-workbench.jpg",
    "purpose": {
      "ar": "عرض الإشارات الزمنية: PWM، التموج، نبضات البوابة MOSFET، الكريستالات، وبروتوكولات I2C/SPI.",
      "en": "Visualizes time-domain signals: PWM, rail ripple, MOSFET gate drive, crystals, and serial buses."
    },
    "specsNote": {
      "ar": "عرض النطاق الترددي النموذجي لورشة الصيانة العامة 50–100MHz مع مجس 10× معوض.",
      "en": "A 50–100 MHz bandwidth DSO with properly compensated 10× probes covers most repair diagnostics."
    },
    "usage": [
      {
        "ar": "تذكر أن مشبك الأرضي لمجس الراسم العادي متصل بالأرضي الواقي للكهرباء (Earth Ground).",
        "en": "Remember standard scope probe ground clips are tied to mains Protective Earth."
      },
      {
        "ar": "استخدم محول عزل أو مجس تفاضلي عند فحص الجانب الساخن في SMPS.",
        "en": "Use a differential probe (never float the scope improperly) when probing SMPS primary hot sides."
      },
      {
        "ar": "فعّل اقتران AC عند قياس التموج الصغير فوق خط جهد مستمر.",
        "en": "Switch to AC coupling when measuring small ripple riding on a DC rail."
      }
    ],
    "mistakes": {
      "ar": "توصيل مشبك الأرضي بالجانب الساخن لمزود SMPS يتلف المجس أو اللوحة فوراً.",
      "en": "Clipping probe ground to an SMPS primary hot node causes an immediate short fault."
    },
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "عرض موجات PWM والاستجابة الزمنية بوضوح على شاشة راسم الإشارة.",
          "en": "Capturing live PWM waveforms on a digital storage oscilloscope."
        }
      },
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "تكامل الراسم مع مزود الطاقة المخبري وجهاز DMM أثناء التشخيص.",
          "en": "Oscilloscope integrated beside DC bench supply and multimeter."
        }
      }
    ]
  },
  {
    "id": "tool-lcr",
    "category": "measurement",
    "name": {
      "ar": "مقياس LCR الدقيق",
      "en": "LCR Meter"
    },
    "image": "./assets/images/passive-components-kit.jpg",
    "purpose": {
      "ar": "قياس الملفات والمكثفات والمقاومات بدقة عند ترددات اختبار قياسية (100Hz / 1kHz / 100kHz).",
      "en": "Accurately measures inductance (L), capacitance (C), resistance (R), Q factor, and dissipation factor D."
    },
    "specsNote": {
      "ar": "القيم الدقيقة تتطلب فحص المكثفات خارج الدائرة لتجنب التوازي مع عناصر أخرى.",
      "en": "Most accurate out-of-circuit to prevent parallel board paths from skewing readings."
    },
    "usage": [
      {
        "ar": "فرّغ المكثف بالكامل قبل توصيله بمقياس LCR.",
        "en": "Fully discharge capacitors before attaching LCR leads."
      },
      {
        "ar": "قم بمعايرة الفتح والقصر (Open/Short calibration) قبل القياسات الصغيرة.",
        "en": "Run Open/Short calibration before low-value SMD measurements."
      }
    ],
    "mistakes": {
      "ar": "إدخال مكثف مشحون يتلف دوائر القياس الحساسة في الجهاز.",
      "en": "Connecting a charged capacitor can destroy the meter front-end."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/passive-components-kit.jpg",
        "caption": {
          "ar": "قياس المقاومات والمكثفات والملفات بدقة قبل تركيبها على اللوحة.",
          "en": "Precision characterization of passive components prior to installation."
        }
      },
      {
        "src": "./assets/images/cmp-inductors.jpg",
        "caption": {
          "ar": "كشف قصر اللفات الجزئي في الملفات عبر قياس الحث L وعامل الجودة Q.",
          "en": "Checking inductor value L and Q factor to expose shorted turns."
        }
      }
    ]
  },
  {
    "id": "tool-esr",
    "category": "measurement",
    "name": {
      "ar": "مقياس المقاومة المكافئة المتسلسلة (ESR)",
      "en": "ESR Meter"
    },
    "image": "./assets/images/multimeter-diode-test.jpg",
    "purpose": {
      "ar": "كشف المكثفات الكيميائية الجافة أو المتدهورة داخل الدائرة غالباً دون فكها.",
      "en": "Detects dried-out or degraded electrolytic capacitors, often usable in-circuit at low test voltage."
    },
    "specsNote": {
      "ar": "يستخدم جهداً اختبارياً منخفضاً (~100mV) حتى لا يفتح وصلات الدايودات والترانزستورات.",
      "en": "Uses low AC test signal (~100 mV) so semiconductor junctions stay biased off."
    },
    "usage": [
      {
        "ar": "فرّغ المكثف قبل الفحص دوماً حتى لو كان داخل الدائرة.",
        "en": "Always discharge capacitors prior to probing."
      },
      {
        "ar": "قارن القراءة بجدول القيم النموذجية أو بورقة بيانات المكثف نفسه (Low-ESR مقابل العام).",
        "en": "Compare readings against the specific datasheet (standard vs low-ESR series)."
      }
    ],
    "mistakes": {
      "ar": "تجاهل المكثفات المتصلة على التوازي، فقد تظهر قراءة منخفضة تخفي مكثفاً تالفاً.",
      "en": "Parallel capacitor banks can mask a single failed capacitor with a low composite reading."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مسبار ESR يكشف المكثف التالف مرتفع المقاومة الداخلية حتى دون انتفاخ واضح.",
          "en": "ESR probe diagnosing dried electrolytic capacitors compared to healthy parts."
        }
      },
      {
        "src": "./assets/images/cmp-capacitors.jpg",
        "caption": {
          "ar": "اختبار عائلات المكثفات الكيميائية والبوليمر خارج أو داخل الدائرة.",
          "en": "Verifying electrolytic and solid polymer capacitors across voltage classes."
        }
      }
    ]
  },
  {
    "id": "tool-eload",
    "category": "power",
    "name": {
      "ar": "الحمل الإلكتروني المستمر (DC Electronic Load)",
      "en": "DC Electronic Load"
    },
    "image": "./assets/images/battery-bms.jpg",
    "purpose": {
      "ar": "اختبار مزودات الطاقة والبطاريات والعاكسات تحت تيار ثابت أو قدرة ثابتة أو مقاومة ثابتة.",
      "en": "Load-tests power supplies, chargers, and batteries in CC, CV, CR, or CP mode."
    },
    "specsNote": {
      "ar": "يتيح قياس سعة البطارية الفعلية (Ah / Wh) ومنحنى هبوط الجهد تحت الحمل.",
      "en": "Enables true capacity verification (Ah/Wh) and dynamic voltage sag characterization."
    },
    "usage": [
      {
        "ar": "اضبط حد جهد الفصل الأدنى (Cut-off) عند اختبار بطاريات الليثيوم لمنع التفريغ العميق.",
        "en": "Set low-voltage cutoff protection when testing Li-Ion cells to prevent over-discharge."
      },
      {
        "ar": "تأكد من القطبية وعدم تجاوز القدرة الحرارية القصوى للجهاز.",
        "en": "Verify polarity and never exceed rated continuous dissipation wattage."
      }
    ],
    "mistakes": {
      "ar": "توصيل الحمل على مصدر متردد AC يؤدي لإتلاف مرحلة MOSFET فوراً.",
      "en": "Applying AC to a DC electronic load destroys its MOSFET bank."
    },
    "safety": "battery",
    "gallery": [
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "اختبار تفريغ حزم بطاريات الليثيوم تحت تيار ثابت لقياس السعة الفعلية.",
          "en": "Evaluating lithium pack sag and true Wh capacity under constant load."
        }
      },
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "استخدام الحمل الإلكتروني مع مزود التيار المستمر لاختبار كفاءة المزودات.",
          "en": "Pairing DC electronic loads with bench supplies for PSU regulation tests."
        }
      }
    ]
  },
  {
    "id": "tool-psu",
    "category": "power",
    "name": {
      "ar": "مزود الطاقة المخبري المنظم (Bench Power Supply)",
      "en": "Regulated DC Bench Power Supply"
    },
    "image": "./assets/images/lab-instruments.jpg",
    "purpose": {
      "ar": "تغذية الدوائر بأمان مع تحديد دقيق للجهد والتيار (CC/CV) وكشف دوائر القصر عبر حقن الجهد.",
      "en": "Powers circuits safely with adjustable voltage/current limits (CC/CV) and supports controlled short injection."
    },
    "specsNote": {
      "ar": "مزود مخبري 0–30V / 0–5A مع حماية فصل للتيار يعد حجر الأساس في أي ورشة.",
      "en": "A 0–30V / 0–5A unit with crisp current limiting is foundational on any repair bench."
    },
    "usage": [
      {
        "ar": "اضبط حد الجهد أقل أو مساوياً لجهد الخط المستهدف قبل توصيل اللوحة.",
        "en": "Always pre-set voltage at or below target rail rating before connecting the PCB."
      },
      {
        "ar": "عند حقن الجهد لكشف القصر، ابدأ بجهد منخفض (مثل 1V) وتدرج بحذر.",
        "en": "During voltage injection for shorts, start low (e.g. 1V) and limit current cautiously."
      }
    ],
    "mistakes": {
      "ar": "رفع الجهد أثناء حقن خط 1V لمعالج قد يحرق المعالج فوراً.",
      "en": "Injecting high voltage into a low-voltage CPU core rail permanently destroys the silicon."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "مزود الطاقة المخبري CC/CV لتغذية اللوحات بأمان مع تحديد دقيق للتيار.",
          "en": "Current-limited CC/CV bench power supply preventing catastrophic shorts."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "مراقبة الجهد والتيار أثناء حقن خطوط الطاقة لاكتشاف القصر.",
          "en": "Cross-checking rail voltage and current draw during short tracing."
        }
      }
    ]
  },
  {
    "id": "tool-funcgen",
    "category": "measurement",
    "name": {
      "ar": "مولد الإشارات والدوال (Function Generator)",
      "en": "Function / Signal Generator"
    },
    "image": "./assets/images/audio-amp-pcb.jpg",
    "purpose": {
      "ar": "توليد موجات جيبية ومربعة ومثلثة لاختبار المكبرات والمرشحات ودوائر PWM.",
      "en": "Generates sine, square, triangle, and PWM test signals for testing amplifiers and filters."
    },
    "specsNote": {
      "ar": "تحقق من ممانعة الخرج (50Ω مقابل High-Z) حتى تطابق سعة الجهد المتوقعة.",
      "en": "Match output termination setting (50Ω vs High-Z) to prevent 2× amplitude confusion."
    },
    "usage": [
      {
        "ar": "ابدأ بسعة منخفضة عند حقن إشارة في مدخل مضخم صوتي.",
        "en": "Start at low amplitude when injecting into audio preamplifier inputs."
      }
    ],
    "mistakes": {
      "ar": "توصيل خرج مولد الإشارة مباشرة بجهد مستمر مرتفع قد يتلف مرحلة الخرج.",
      "en": "Back-feeding DC voltage into the generator output can damage its driver stage."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "حقن إشارة اختبار جيبية في مدخل مكبر صوت لتتبع التشويه.",
          "en": "Injecting clean sine test tones into audio preamp stages."
        }
      },
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "مقارنة موجة الدخل والخرج على شاشة راسم الإشارة.",
          "en": "Observing amplifier gain and clipping on the oscilloscope screen."
        }
      }
    ]
  },
  {
    "id": "tool-logic-analyzer",
    "category": "measurement",
    "name": {
      "ar": "محلل المنطق الرقمي (Logic Analyzer)",
      "en": "USB Logic Analyzer"
    },
    "image": "./assets/images/dcdc-buck-module.jpg",
    "purpose": {
      "ar": "التقاط وفك تشفير الإشارات الرقمية المتعددة: I2C وSPI وUART وCAN وPWM.",
      "en": "Captures and decodes multi-channel digital protocols including I2C, SPI, UART, and PWM."
    },
    "specsNote": {
      "ar": "يجب أن يتوافق مستوى الجهد المنطقي (1.8V / 3.3V / 5V) مع حدود الدخل للجهاز.",
      "en": "Confirm logic threshold voltage compatibility (1.8V / 3.3V / 5V) with target rails."
    },
    "usage": [
      {
        "ar": "صِل خط الأرضي GND أولاً بين اللوحة ومحلل المنطق.",
        "en": "Connect common GND reference between target board and analyzer first."
      }
    ],
    "mistakes": {
      "ar": "تجاهل معدل أخذ العينات (يجب أن يفوق تردد الإشارة بـ 4–10 أضعاف على الأقل).",
      "en": "Undersampling causes missed edges; sample at 4–10× the target clock rate."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "التقاط إشارات SPI Flash وI2C من أرجل الذاكرة والمتحكم الدقيق.",
          "en": "Capturing SPI Flash and I2C clock/data frames from IC pins."
        }
      },
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "التحقق من خطوط التمكين وإشارات التحكم الرقمية على اللوحة.",
          "en": "Probing digital enable and telemetry lines on modern power modules."
        }
      }
    ]
  },
  {
    "id": "tool-thermal",
    "category": "diagnostics",
    "name": {
      "ar": "الكاميرا الحرارية (Thermal Camera)",
      "en": "Infrared Thermal Imaging Camera"
    },
    "image": "./assets/images/pcb-mosfet.jpg",
    "purpose": {
      "ar": "تحديد المكونات الساخنة بسبب القصر أو التسريب بسرعة ودون تلامس.",
      "en": "Rapidly pinpoints shorted capacitors, leaking ICs, or overloaded traces non-destructively."
    },
    "specsNote": {
      "ar": "الأسطح المعدنية اللامعة تعكس الحرارة (انبعاثية منخفضة) وقد تعطي قراءات مضللة.",
      "en": "Shiny metallic shields have low emissivity and reflect ambient IR, skewing temperature readings."
    },
    "usage": [
      {
        "ar": "ادمج الكاميرا الحرارية مع مزود طاقة محدد التيار لرصد نقطة الحرارة الأولى.",
        "en": "Pair thermal imaging with current-limited injection to spot the earliest heating source."
      }
    ],
    "mistakes": {
      "ar": "الاعتقاد أن أسخن مكون هو دائماً السبب؛ قد يكون مصدراً يغذي عنصراً آخر مقصوراً.",
      "en": "Assuming the hottest part is always faulty — a healthy regulator heating up can feed a shorted load."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/pcb-mosfet.jpg",
        "caption": {
          "ar": "رصد المكونات الساخنة في مراحل القدرة ومفاتيح MOSFET.",
          "en": "Spotting overloaded MOSFETs and hot tracks on high-current PCBs."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "الأثر الحراري المباشر يكشف المكثف المقصور قبل احتراق المسار.",
          "en": "Thermal hotspots expose leaking MLCCs and failed switches rapidly."
        }
      }
    ]
  },
  {
    "id": "tool-soldering",
    "category": "rework",
    "name": {
      "ar": "محطة اللحام المنظمة حرارياً",
      "en": "Temperature-Controlled Soldering Station"
    },
    "image": "./assets/images/hero-workbench.jpg",
    "purpose": {
      "ar": "لحام وفك المكونات بأداء حراري مستقر دون إتلاف المسارات النحاسية.",
      "en": "Precision soldering and rework with closed-loop thermal recovery to protect copper pads."
    },
    "specsNote": {
      "ar": "استخدم رؤوساً مناسبة لحجم الوصلة ومادة Flux مناسبة ومعيار IPC-A-610 للفحص البصري.",
      "en": "Select tip geometry to match pad thermal mass; inspect joints per IPC-A-610 guidance."
    },
    "usage": [
      {
        "ar": "تأكد من وجود تهوية وشفاط أبخرة لحام فعال (Fume Extractor).",
        "en": "Always run active fume extraction when soldering with rosin or no-clean flux."
      },
      {
        "ar": "لا تضغط بقوة على الرأس؛ الحرارة المنقولة عبر القصدير هي التي تنجز اللحام.",
        "en": "Avoid pressing hard; a clean, tinned tip transfers heat cleanly without lifting pads."
      }
    ],
    "mistakes": {
      "ar": "رفع الحرارة بشكل مبالغ فيه يؤدي لانفصال وسادات النحاس (Lifted Pads).",
      "en": "Excessive temperature delaminates adhesive and lifts delicate PCB copper pads."
    },
    "safety": "thermal",
    "gallery": [
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "محطة لحام منظمة حرارياً مدمجة على طاولة العمل المضادة للساكنة.",
          "en": "Temperature-controlled soldering station on an ESD-safe workbench."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "استخدام الفلكس النظيف والأدوات الدقيقة للحصول على لحام مطابق لـ IPC.",
          "en": "Clean fluxed joints and fine tweezers yielding IPC-grade fillets."
        }
      }
    ]
  },
  {
    "id": "tool-hotair",
    "category": "rework",
    "name": {
      "ar": "محطة الهواء الساخن (Hot Air Station)",
      "en": "Hot Air Rework Station"
    },
    "image": "./assets/images/microscope-smd.jpg",
    "purpose": {
      "ar": "فك وإعادة تركيب شرائح SMD وQFN وSOIC والمكونات السطحية متعددة الأطراف.",
      "en": "Reflows and removes SMD components such as QFN, SOIC, QFP, and connectors."
    },
    "specsNote": {
      "ar": "اضبط تدفق الهواء بحيث لا يطير المكونات الصغيرة المجاورة، مع حماية الأجزاء البلاستيكية بشريط Kapton.",
      "en": "Keep airflow gentle to avoid blowing adjacent 0402 parts; mask connectors with Kapton tape."
    },
    "usage": [
      {
        "ar": "حرّك الفوهة بشكل دائري متوازن وانتظر انصهار القصدير بالكامل قبل الرفع.",
        "en": "Move the nozzle smoothly in circles and verify all joints reflow before lifting the IC."
      }
    ],
    "mistakes": {
      "ar": "سحب الشريحة قبل انصهار كافة الأرجل يقتلع مسارات اللوحة بالكامل.",
      "en": "Pulling an IC before full reflow rips SMD pads and internal copper traces."
    },
    "safety": "thermal",
    "gallery": [
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "فك وإعادة لحام شريحة QFN باستخدام فوهة الهواء الساخن وشريط Kapton.",
          "en": "Precision hot-air QFN removal protected with amber Kapton masking."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "مراقبة انصهار القصدير ورفع الشريحة بهدوء تحت المجهر المجسم.",
          "en": "Verifying full solder reflow under stereo optics before lifting the IC."
        }
      }
    ]
  },
  {
    "id": "tool-microscope",
    "category": "rework",
    "name": {
      "ar": "المجهر المجسّم (Stereo Microscope)",
      "en": "Trinocular Stereo Microscope"
    },
    "image": "./assets/images/microscope-smd.jpg",
    "purpose": {
      "ar": "فحص اللحام الدقيق، الشقوق الشعرية، التآكل، وتنفيذ لحام SMD والوصلات الدقيقة.",
      "en": "Enables inspection of hairline cracks, corrosion, micro-soldering, and fine-pitch SMD pads."
    },
    "specsNote": {
      "ar": "تكبير بصري 7×–45× مع مسافة عمل مريحة (90–110mm) وإضاءة حلقية قابلة للتعتيم.",
      "en": "Optical zoom 7×–45× with ample working distance (90–110 mm) lets tools fit easily underneath."
    },
    "usage": [
      {
        "ar": "استخدم عدسة واقية للعدسة الشيئية لمنع وصول أبخرة Flux إليها.",
        "en": "Fit a sacrificial glass guard over the objective lens to block flux splatter."
      }
    ],
    "mistakes": {
      "ar": "عدم معايرة التركيز البؤري للعينين يسبب إرهاقاً شديداً للنظر.",
      "en": "Improper diopter adjustment causes rapid eye strain during long board sessions."
    },
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "المجهر المجسم يتيح رؤية الشقوق الشعرية والتآكل واللحام الدقيق بوضوح.",
          "en": "Trinocular stereo microscope revealing hairline cracks and SMD bridges."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "تنفيذ عمليات الاستبدال الدقيق بمساحة عمل مريحة أسفل العدسة.",
          "en": "Ample working distance supporting hot-air rework and tweezers."
        }
      }
    ]
  },
  {
    "id": "tool-programmer",
    "category": "rework",
    "name": {
      "ar": "مبرمجات الذاكرة والمتحكمات (SPI/EEPROM/NAND)",
      "en": "IC Memory & MCU Programmers"
    },
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "purpose": {
      "ar": "قراءة وحفظ وكتابة ملفات BIOS وEEPROM وFlash وبرمجة المتحكمات عند أعطال الفيرموير.",
      "en": "Reads, backs up, verifies, and flashes SPI BIOS, EEPROM, and microcontroller firmware."
    },
    "specsNote": {
      "ar": "تحقق دوماً من جهد التشغيل الرسمي للذاكرة (1.8V مقابل 3.3V) قبل التوصيل.",
      "en": "Confirm exact supply voltage (1.8V vs 3.3V) from the official datasheet prior to connection."
    },
    "usage": [
      {
        "ar": "احتفظ بنسخة احتياطية كاملة (Backup) وتحقق منها مرتين قبل أي مسح أو كتابة.",
        "en": "Always take and double-verify a backup dump before erasing or flashing a chip."
      }
    ],
    "mistakes": {
      "ar": "توصيل شريحة 1.8V على مبرمج مضبوط على 3.3V يحرقها فوراً.",
      "en": "Connecting a 1.8V SPI chip directly to a 3.3V programmer rail destroys it immediately."
    },
    "safety": "esd",
    "gallery": [
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "قراءة وبرمجة شرائح SPI BIOS وEEPROM بملقط SOP8 المعدني.",
          "en": "Reading and flashing SOIC-8 SPI BIOS/EEPROM via SOP8 test clip."
        }
      },
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "إصلاح أعطال الفيرموير في الشاشات الذكية واللوحات الأم بعد النسخ الاحتياطي.",
          "en": "Recovering corrupted TV and board firmware after verified backup."
        }
      }
    ]
  }
];
