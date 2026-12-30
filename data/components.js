/* ELECTROFIX — Components Encyclopedia (22 component families)
   All values explicitly distinguish typical ranges from official datasheet specs.
   Each family carries dedicated realistic macro photography + multi-image gallery. */

export const COMPONENTS = [
  {
    "id": "cmp-resistor",
    "group": "passive",
    "symbol": "resistor",
    "name": {
      "ar": "المقاومة الكهربائية",
      "en": "Resistor"
    },
    "designator": "R",
    "image": "./assets/images/cmp-resistors.jpg",
    "function": {
      "ar": "تحديد التيار، تقسيم الجهد، ضبط الانحياز، وتفريغ المكثفات.",
      "en": "Current limiting, voltage division, biasing, pull-up/pull-down, and bleeder discharge."
    },
    "working": {
      "ar": "تحول جزءاً من الطاقة الكهربائية إلى حرارة تبعاً لقانون أوم V = I × R وقانون القدرة P = I² × R.",
      "en": "Dissipates electrical energy as heat proportionally to resistance per Ohm’s law (V = I × R)."
    },
    "specs": {
      "ar": "قيم نموذجية شائعة: 0.1Ω إلى 10MΩ · دقة 1% (فيلم معدني) أو 5% (كربوني) · قدرة 1/8W إلى 5W+. راجع ورقة البيانات لمعامل الحرارة والجهد الأقصى.",
      "en": "Typical range: 0.1Ω–10MΩ · Tolerance 1% (metal film) or 5% (carbon) · 1/8W–5W+. Check official datasheet for max working voltage."
    },
    "testing": [
      {
        "ar": "افصل الطاقة تماماً وفرّغ المكثفات المجاورة.",
        "en": "De-energize the board and discharge nearby bulk capacitors."
      },
      {
        "ar": "قس المقاومة بالأوميتر؛ القياس داخل الدائرة قد يظهر أقل من القيمة الاسمية بسبب المسارات الموازية.",
        "en": "Measure with an ohmmeter; in-circuit readings may read lower due to parallel paths."
      },
      {
        "ar": "ارفع طرفاً واحداً عند الشك في الانجراف أو الفتح الجزئي.",
        "en": "Lift one lead if suspecting drift or partial open-circuit."
      }
    ],
    "faults": {
      "ar": "قطع كامل (Open)، ارتفاع قيمة المقاومة بسبب الحرارة، أو احتراق بصري عند التيار الزائد.",
      "en": "Open circuit, upward resistance drift from thermal stress, or charring under overload."
    },
    "damageSigns": {
      "ar": "سواد في الجسم، تشقق الطلاء، أو اختفاء ألوان الحلقات.",
      "en": "Dark discoloration, cracked coating, or faded color bands."
    },
    "replacement": {
      "ar": "طابق القيمة الأومية والدقة والقدرة (أو قدرة أعلى قليلاً) ونوع المقاومة (Fusible / Current Sense).",
      "en": "Match resistance, tolerance, wattage (equal or higher), and specialty type (fusible, pulse-proof, or sense)."
    },
    "applications": {
      "ar": "مقيدات تيار LED، مقسمات التغذية الراجعة، مقاومات استشعار التيار Shunt.",
      "en": "LED current limiters, feedback dividers, and current-sense shunts."
    },
    "example": {
      "ar": "حساب مقاومة ليد أحمر (Vf ≈ 2V) على 5V بتيار 15mA: R = (5 − 2) / 0.015 = 200Ω.",
      "en": "Red LED (Vf ≈ 2V) on 5V at 15mA: R = (5 − 2) / 0.015 = 200Ω (choose nearest E24: 220Ω)."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-ohm-power",
      "les-kirchhoff"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-lcr"
    ],
    "relatedSchematics": [
      "sch-opamp-noninv"
    ],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-resistors.jpg",
        "caption": {
          "ar": "مقاومات فيلم معدني (زرقاء 1%)، كربونية (5%)، مقاومة قدرة خزفية 5W، ومقاومة SMD 103.",
          "en": "Metal-film (blue 1%), carbon-film (5%), 5W ceramic power resistor, and SMD 103 chip resistor."
        }
      },
      {
        "src": "./assets/images/passive-components-kit.jpg",
        "caption": {
          "ar": "مقارنة حجمية للمقاومات مع بقية العناصر الخاملة على بساط ESD.",
          "en": "Size comparison of resistors alongside passive components on an ESD mat."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص المقاومة وقراءة القيمة باستخدام مجسات دقيقة وجهاز DMM رقمي.",
          "en": "Precision resistance and continuity probing with fine-tip DMM leads."
        }
      }
    ]
  },
  {
    "id": "cmp-capacitor",
    "group": "passive",
    "symbol": "capacitor",
    "name": {
      "ar": "المكثف الكهربائي",
      "en": "Capacitor"
    },
    "designator": "C",
    "image": "./assets/images/cmp-capacitors.jpg",
    "function": {
      "ar": "تخزين الشحنة مؤقتاً، تنعيم الجهد، ترشيح الضوضاء، وحجب التيار المستمر مع تمرير المتردد.",
      "en": "Temporary charge storage, rail smoothing, decoupling, noise filtering, and AC coupling."
    },
    "working": {
      "ar": "يخزن الطاقة في مجال كهربائي بين لوحين عازلين. العلاقة الأساسية I = C × dV/dt.",
      "en": "Stores energy in an electric field between plates separated by a dielectric (I = C × dV/dt)."
    },
    "specs": {
      "ar": "أنواع شائعة: MLCC سيراميكي، فيلم، كيميائي (Electrolytic)، بوليمر صلب، تانتالم. انتبه للجهد الأقصى ودرجة الحرارة (105°C للمزودات) وESR.",
      "en": "Types: MLCC ceramic, film, aluminum electrolytic, solid polymer, tantalum. Verify voltage rating, 105°C temp rating, and ESR in datasheet."
    },
    "testing": [
      {
        "ar": "فرّغ المكثف بأمان بمقاومة تفريغ (لا تقصره بمفك أبداً لمكثفات الجهد العالي!).",
        "en": "Safely discharge via a bleed resistor (never short high-voltage bulk caps with a screwdriver)."
      },
      {
        "ar": "استخدم مقياس ESR لاكتشاف الجفاف داخل الدائرة ومقياس LCR لقياس السعة الدقيقة.",
        "en": "Use an ESR meter to spot dried-out electrolytics and an LCR meter for out-of-circuit capacitance."
      },
      {
        "ar": "افحص وجود قصر بوضع الاستمرارية، خاصة في مكثفات SMD السيراميكية على خطوط الطاقة.",
        "en": "Check for shorts in continuity/resistance mode, common in MLCC decoupling caps."
      }
    ],
    "faults": {
      "ar": "انتفاخ أو تسريب إلكتروليت، ارتفاع ESR، فقدان السعة، أو قصر كامل في MLCC والتانتالم.",
      "en": "Bulging/venting, high ESR, capacitance loss, or dead short (especially MLCC and tantalum)."
    },
    "damageSigns": {
      "ar": "سطح علوي منتفخ، مادة بنية جافة، تشقق جسم MLCC أو علامة حرق.",
      "en": "Domed top vent, leaked electrolyte crust, or cracked SMD ceramic body."
    },
    "replacement": {
      "ar": "طابق السعة، واجعل الجهد المقدر مساوياً أو أعلى، واختر Low-ESR مصنف 105°C لدارات SMPS.",
      "en": "Match capacitance, equal or higher voltage rating, and 105°C Low-ESR series for switching supplies."
    },
    "applications": {
      "ar": "مكثفات الخرج في SMPS، مكثفات إزالة الاقتران بجوار ICs، مرشحات الصوت.",
      "en": "SMPS bulk/output filtering, IC bypass decoupling, audio coupling, and RC timing."
    },
    "example": {
      "ar": "ارتفاع ESR في مكثفات خرج SMPS يؤدي لتموج عالٍ وإعادة تشغيل عشوائية للجهاز.",
      "en": "Degraded high-ESR secondary electrolytics cause high ripple and random system reboots."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-ac-dc-signals",
      "les-linear-psu",
      "les-smps-flyback"
    ],
    "relatedTools": [
      "tool-esr",
      "tool-lcr",
      "tool-dmm"
    ],
    "relatedSchematics": [
      "sch-linear-psu",
      "sch-bridge-rectifier"
    ],
    "relatedFaults": [
      "flt-psu-ripple",
      "flt-laptop-short"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-capacitors.jpg",
        "caption": {
          "ar": "مكثفات كيميائية ألمنيوم، بوليمر صلب، فيلم أصفر وأزرق، تانتالم برتقالي، وسيراميك MLCC.",
          "en": "Aluminum electrolytic, solid polymer, film box, tantalum, and ceramic MLCC capacitors."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مقارنة تلف واقعية: مكثف كيميائي منتفخ ومسرب للإلكتروليت مقابل مكثف سليم جديد.",
          "en": "Real failure comparison: bulging vented electrolytic vs fresh low-ESR replacement."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "موقع مكثفات الجهد العالي ومكثفات التنعيم الثانوية على لوحة SMPS حقيقية.",
          "en": "Bulk HV and secondary Low-ESR capacitor layout on an actual SMPS PCB."
        }
      }
    ]
  },
  {
    "id": "cmp-inductor",
    "group": "passive",
    "symbol": "inductor",
    "name": {
      "ar": "الملف الكهربائي (المحث)",
      "en": "Inductor / Choke"
    },
    "designator": "L",
    "image": "./assets/images/cmp-inductors.jpg",
    "function": {
      "ar": "تخزين الطاقة مغناطيسياً، تنعيم التيار في محولات DC-DC، وكبت التداخل الكهرومغناطيسي EMI.",
      "en": "Magnetic energy storage, current smoothing in DC-DC converters, and EMI suppression."
    },
    "working": {
      "ar": "يقاوم التغير المفاجئ في التيار وفق العلاقة V = L × dI/dt وتزداد مفاعلته مع التردد XL = 2πfL.",
      "en": "Opposes sudden changes in current (V = L × dI/dt) with reactance XL = 2πfL."
    },
    "specs": {
      "ar": "يحدد بقيمة الحث (µH/mH)، تيار التشبع Isat، وتيار الحرارة Irms، ومقاومة السلك DCR.",
      "en": "Specified by inductance, saturation current (Isat), RMS current, and DC resistance (DCR)."
    },
    "testing": [
      {
        "ar": "افحص الاستمرارية ومقاومة DCR بالأوميتر (غالباً منخفضة جداً).",
        "en": "Verify continuity and low DCR on an ohmmeter."
      },
      {
        "ar": "استخدم LCR لقياس الحث عند تردد الاختبار المناسب ومراقبة عامل الجودة Q.",
        "en": "Use an LCR meter to catch shorted turns (reduced L and sharply dropped Q factor)."
      }
    ],
    "faults": {
      "ar": "انقطاع السلك، تلامس اللفات (Shorted Turns)، أو تشقق قلب الفرت بسبب الحرارة أو الصدمة.",
      "en": "Open winding, shorted turns reducing inductance, or cracked ferrite core."
    },
    "damageSigns": {
      "ar": "رائحة ورنيش محترق، سواد في العازل، أو تشقق ميكانيكي واضح.",
      "en": "Burnt varnish odor, darkened enamel wire, or broken ferrite bobbin."
    },
    "replacement": {
      "ar": "لا تستبدل الملف بمجرد سلك توصيل! طابق الحث وتيار التشبع والحجم.",
      "en": "Never bypass a Buck/Boost inductor with a jumper; match L, Isat, and core material."
    },
    "applications": {
      "ar": "محولات Buck وBoost، مرشحات الدخل Common-Mode Choke، ومرشحات الصوت.",
      "en": "Buck/Boost power stages, common-mode EMI filters, and RF matching."
    },
    "example": {
      "ar": "فحص ملف Buck بالأوميتر لا يكتشف دائماً قصر اللفات الجزئي؛ يلزم قياس L/Q أو فحص الحرارة.",
      "en": "A continuity beep cannot detect shorted turns; compare inductance/Q or monitor under load."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-dcdc-buck-boost",
      "les-ac-dc-signals"
    ],
    "relatedTools": [
      "tool-lcr",
      "tool-dmm"
    ],
    "relatedSchematics": [
      "sch-buck-converter",
      "sch-bridge-rectifier"
    ],
    "relatedFaults": [
      "flt-psu-ripple"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-inductors.jpg",
        "caption": {
          "ar": "ملف حلقي نحاسي، خانق EMI مشترك، ملف محوري أخضر، وملفات قدرة SMD محجوبة.",
          "en": "Toroidal copper inductor, common-mode EMI choke, axial choke, and shielded SMD Buck inductors."
        }
      },
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "ملفات قدرة محجوبة SMD مركبة داخل دائرة DC-DC Buck متعددة الأطوار.",
          "en": "Shielded SMD power inductors installed inside a multi-phase DC-DC Buck converter."
        }
      },
      {
        "src": "./assets/images/pcb-mosfet.jpg",
        "caption": {
          "ar": "ملف حلقي كبير بجانب مفاتيح MOSFET ومكثفات Low-ESR في مرحلة قدرة.",
          "en": "High-current toroidal choke beside heatsinked MOSFETs in a power conversion stage."
        }
      }
    ]
  },
  {
    "id": "cmp-diode",
    "group": "semiconductor",
    "symbol": "diode",
    "name": {
      "ar": "الدايود (الثنائي)",
      "en": "Diode (Rectifier / Schottky)"
    },
    "designator": "D",
    "image": "./assets/images/cmp-diodes-leds.jpg",
    "function": {
      "ar": "تمرير التيار في اتجاه واحد فقط، تقويم AC إلى DC، وحماية من الجهد العكسي.",
      "en": "Unidirectional conduction, AC rectification, flyback clamping, and reverse protection."
    },
    "working": {
      "ar": "وصلة P-N تنحاز أمامياً عند تجاوز Vf (نموذجياً ~0.6–0.7V للسيليكون، ~0.2–0.45V لشوتكي).",
      "en": "P-N junction conducts above Vf (typ. ~0.6–0.7V Si, ~0.2–0.45V Schottky)."
    },
    "specs": {
      "ar": "الجهد العكسي الأقصى VRRM، التيار المتوسط IF، وزمن التعافي العكسي trr (مهم في التبديل السريع).",
      "en": "Key ratings: reverse voltage VRRM, average forward current IF, and reverse recovery time trr."
    },
    "testing": [
      {
        "ar": "استخدم وضع الدايود في DMM: في الانحياز الأمامي يظهر Vf الطبيعي، وفي العكسي OL.",
        "en": "DMM diode mode: expect typical Vf forward, OL reverse (best tested out-of-circuit)."
      },
      {
        "ar": "قراءة قريبة من 0.000V في الاتجاهين تشير لقصر؛ OL في الاتجاهين تشير لقطع.",
        "en": "Near 0.000V both ways indicates shorted; OL both ways indicates open."
      }
    ],
    "faults": {
      "ar": "قصر تام (الأكثر شيوعاً بعد الارتفاع الحراري أو الصواعق) أو فتح أو تسريب عكسي.",
      "en": "Short circuit (most common), open junction, or elevated reverse leakage."
    },
    "damageSigns": {
      "ar": "تشقق العبوة أو قصر واضح في الدائرة.",
      "en": "Split epoxy body or visibly burned anode/cathode pad."
    },
    "replacement": {
      "ar": "طابق النوع (Fast Recovery / Schottky / Standard) وجهد VRRM وتيار IF على الأقل.",
      "en": "Match recovery speed (do NOT replace fast/Schottky diodes with slow 1N400x in SMPS)."
    },
    "applications": {
      "ar": "قنطرة التقويم، دايود الخرج في SMPS، وحماية ملف الريليه.",
      "en": "Bridge rectifiers, SMPS secondary outputs, and relay flyback suppression."
    },
    "example": {
      "ar": "تركيب دايود تقويم بطيء مكان دايود فائق السرعة في SMPS يؤدي لسخونة مفرطة واحتراقه فوراً.",
      "en": "Substituting a slow rectifier into a high-frequency SMPS secondary causes immediate overheating."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-linear-psu",
      "les-smps-flyback"
    ],
    "relatedTools": [
      "tool-dmm"
    ],
    "relatedSchematics": [
      "sch-bridge-rectifier",
      "sch-buck-converter"
    ],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-diodes-leds.jpg",
        "caption": {
          "ar": "دايودات تقويم محورية، دايودات شوتكي TO-220، قنطرة تقويم رباعية، وليدات.",
          "en": "Axial rectifier diodes, TO-220 Schottky diodes, bridge rectifier, and LEDs."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص انحياز الدايود الأمامي Vf بوضع الدايود في جهاز DMM الرقمي.",
          "en": "Testing forward voltage drop Vf in DMM diode mode."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "قنطرة التقويم في الدخل ودايودات شوتكي السريعة في خرج مزود التبديل.",
          "en": "Input bridge rectifier and fast secondary Schottky diodes on an SMPS board."
        }
      }
    ]
  },
  {
    "id": "cmp-zener",
    "group": "semiconductor",
    "symbol": "zener",
    "name": {
      "ar": "دايود زينر",
      "en": "Zener Diode"
    },
    "designator": "ZD",
    "image": "./assets/images/cmp-diodes-leds.jpg",
    "function": {
      "ar": "تثبيت جهد مرجعي أو تقييد قمم الجهد الزائد عبر العمل في الانحياز العكسي.",
      "en": "Voltage reference regulation and low-power overvoltage clamping in reverse breakdown."
    },
    "working": {
      "ar": "يوصل عكسياً بجهد شبه ثابت Vz عند توصيله مع مقاومة تحدد التيار.",
      "en": "Conducts cleanly in reverse bias at rated Vz when paired with a series current-limiting resistor."
    },
    "specs": {
      "ar": "يُعرف بجهد زينر Vz والقدرة الحرارية (مثلاً 0.5W أو 1W). تحقق من الرقم المطبوع في الكتالوج الرسمي.",
      "en": "Rated by Zener voltage Vz and max power (e.g. 0.5W / 1W). Confirm markings via official datasheet."
    },
    "testing": [
      {
        "ar": "بوضع الدايود يفحص كدايود عادي أمامياً، ولتأكيد Vz يلزم مصدر مستمر مع مقاومة 1kΩ.",
        "en": "Diode mode checks forward junction; confirming Vz requires a DC source through a current-limit resistor."
      }
    ],
    "faults": {
      "ar": "قصر إلى الأرضي (يُسقط خط الجهد إلى صفر) أو تلف حراري يغير Vz.",
      "en": "Shorted to ground (collapsing rail) or thermal breakdown causing drifted Vz."
    },
    "damageSigns": {
      "ar": "علامات حرارة موضعية أو سواد أسفل الدايود على اللوحة.",
      "en": "Localized PCB browning underneath glass/SMD package."
    },
    "replacement": {
      "ar": "طابق Vz والقدرة المبددة؛ تجنب استبداله بدايود عادي.",
      "en": "Match exact Vz voltage and equal or higher power rating."
    },
    "applications": {
      "ar": "حماية بوابات MOSFET، مراجع جهد بسيطة، ودوائر تحسس الجهد.",
      "en": "MOSFET gate clamping, simple voltage references, and OVP crowbar triggers."
    },
    "example": {
      "ar": "قصر زينر حماية بوابة MOSFET قد يمنع وصول نبضة التبديل ويبقي المزود صامتاً.",
      "en": "A shorted gate-clamp Zener holds Vgs near 0V, preventing an SMPS switch from starting."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-protection-circuits"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-psu"
    ],
    "relatedSchematics": [
      "sch-protection-stage"
    ],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-diodes-leds.jpg",
        "caption": {
          "ar": "دايودات زينر الزجاجية البرتقالية ذات الشريط الأسود للكاثود بجانب دايودات التقويم.",
          "en": "Orange glass Zener diodes with cathode band alongside rectifier packages."
        }
      },
      {
        "src": "./assets/images/passive-components-kit.jpg",
        "caption": {
          "ar": "مقارنة حجم دايودات زينر مع المقاومات والمكثفات في طقم المختبر.",
          "en": "Compact Zener glass packages contrasted with resistors and capacitors."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص وصلة الدايود الأمامية وكشف القصر على مسار بوابة MOSFET.",
          "en": "Checking Zener forward junction and gate-clamp shorts on PCB."
        }
      }
    ]
  },
  {
    "id": "cmp-led",
    "group": "semiconductor",
    "symbol": "led",
    "name": {
      "ar": "الصمام الثنائي الباعث للضوء (LED)",
      "en": "Light Emitting Diode (LED)"
    },
    "designator": "LED",
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "function": {
      "ar": "إضاءة المؤشرات، إضاءة خلفية الشاشات LCD/TV، والإنارة عالية الكفاءة.",
      "en": "Status indication, LCD/TV backlights, and solid-state illumination."
    },
    "working": {
      "ar": "يبعث فوتونات ضوئية عند انحيازه أمامياً؛ الجهد Vf يعتمد على اللون (~1.8–2.2V أحمر، ~3.0–3.4V أبيض/أزرق نموذجياً).",
      "en": "Emits light under forward bias; typical Vf ranges ~1.8–2.2V (red) to ~3.0–3.4V (blue/white)."
    },
    "specs": {
      "ar": "يجب تحديد التيار دوماً بمقاومة أو محرك تيار ثابت (Constant Current Driver).",
      "en": "Always drive with a series resistor or constant-current driver per datasheet max If."
    },
    "testing": [
      {
        "ar": "استخدم وضع الدايود في DMM (قد لا يضيء الأبيض إذا كان جهد الاختبار أقل من 3V) أو فاحص ليدات محدد التيار.",
        "en": "Test with DMM diode mode (higher Vf white LEDs need a dedicated constant-current LED tester)."
      }
    ],
    "faults": {
      "ar": "فتح كامل (انطفاء شريط إضاءة التلفاز كله) أو قصر جزئي أو خفوت وتغير اللون للأزرق.",
      "en": "Open circuit (killing entire series string), short, dimming, or blue phosphor shift."
    },
    "damageSigns": {
      "ar": "نقطة سوداء صغيرة داخل العدسة الصفراء أو تغير لون الشريط حرارياً.",
      "en": "Tiny black burnt dot inside phosphor or yellowed lens frame."
    },
    "replacement": {
      "ar": "طابق الجهد (3V/6V) والتيار والمقاس والقطبية؛ في التلفاز يُفضل استبدال كامل الطقم لتجنب تفاوت الإضاءة.",
      "en": "Match Vf (e.g. 3V vs 6V), current, footprint, and polarity; replace full TV backlight sets when aged."
    },
    "applications": {
      "ar": "إضاءة خلفية التلفاز والشاشات، مؤشرات اللوحات، وكشافات LED.",
      "en": "Display backlights, panel indicators, and lighting arrays."
    },
    "example": {
      "ar": "وجود صوت وصورة باهتة جداً عند تسليط ضوء خارجي على شاشة LCD يشير غالباً لعطل شريط LED أو محرك الإضاءة.",
      "en": "Sound with faint flashlight image on an LED TV points to open backlight LEDs or driver fault."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-ohm-power"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-psu"
    ],
    "relatedSchematics": [
      "sch-liion-charger"
    ],
    "relatedFaults": [
      "flt-tv-no-backlight"
    ],
    "gallery": [
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "شرائط إضاءة خلفية LED حقيقية مفتوحة للفحص داخل تلفاز على طاولة الصيانة.",
          "en": "Real TV LED backlight strips opened and illuminated during bench diagnostics."
        }
      },
      {
        "src": "./assets/images/cmp-diodes-leds.jpg",
        "caption": {
          "ar": "مصابيح LED بألوان متعددة 5mm وشرائط SMD 5050 ذات أقطاب محددة.",
          "en": "5mm diffused multi-color LEDs and white SMD 5050 LED strip modules."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص استمرارية وقطبية الليدات وتحديد المصباح المفتوح أو المقصور.",
          "en": "Checking LED polarity and identifying open or shorted emitters."
        }
      }
    ]
  },
  {
    "id": "cmp-bjt",
    "group": "semiconductor",
    "symbol": "bjt",
    "name": {
      "ar": "الترانزستور ثنائي القطب (BJT)",
      "en": "Bipolar Junction Transistor (BJT)"
    },
    "designator": "Q",
    "image": "./assets/images/cmp-transistors.jpg",
    "function": {
      "ar": "تضخيم الإشارات التناظرية أو العمل كمفتاح بتحكم تيار القاعدة.",
      "en": "Analog signal amplification and current-controlled switching (NPN / PNP)."
    },
    "working": {
      "ar": "تيار صغير بالقاعدة Ib يتحكم بتيار أكبر بين المجمع والباعث Ic = β × Ib.",
      "en": "Small base current Ib modulates larger collector-emitter current (Ic = β × Ib)."
    },
    "specs": {
      "ar": "المعاملات: Vceo، Ic(max)، القدرة Ptot، ومعامل الكسب hFE. تحقق من ترتيب الأرجل في ورقة البيانات.",
      "en": "Check Vceo, Ic(max), Ptot, hFE, and exact pinout in the official datasheet (pinouts vary by package!)."
    },
    "testing": [
      {
        "ar": "بوضع الدايود قس وصلتي B-E وB-C (هبوط سيليكوني ~0.6–0.7V بالاتجاه الصحيح)، ويجب أن تكون C-E مفتوحة.",
        "en": "In diode mode verify B-E and B-C junctions (~0.6–0.7V); C-E must read open in both directions."
      }
    ],
    "faults": {
      "ar": "قصر C-E أو B-E، أو فتح إحدى الوصلات، أو تدهور الكسب.",
      "en": "Shorted C-E or B-E junction, open base lead, or degraded gain."
    },
    "damageSigns": {
      "ar": "انفجار العبوة البلاستيكية أو سخونة زائدة دون حمل.",
      "en": "Cracked plastic casing or immediate overheating under idle bias."
    },
    "replacement": {
      "ar": "طابق القطبية NPN/PNP وترتيب الأرجل وجهد Vceo وتيار Ic.",
      "en": "Match NPN/PNP polarity, pinout, voltage, current, and transition frequency fT."
    },
    "applications": {
      "ar": "مكبرات الصوت، قيادة الريليه، دوائر التنظيم والتثبيت الخطي.",
      "en": "Audio driver stages, relay switches, and linear regulators."
    },
    "example": {
      "ar": "عند استخدام BJT كمفتاح يُفضل أن يكون Ib ≈ Ic / 10 لضمان التشبع الكامل وتقليل الحرارة.",
      "en": "For saturated switching drive, design Ib ≈ Ic / 10 to minimize Vce(sat) heating."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-analog-digital"
    ],
    "relatedTools": [
      "tool-dmm"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-audio-distort"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "ترانزستورات BJT صغيرة TO-92 وقدرة متوسطة بجوار MOSFET ومشتت ألمنيوم.",
          "en": "Small-signal TO-92 BJTs and medium power transistors beside MOSFETs and heatsink."
        }
      },
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "استخدام ترانزستورات القدرة المتماثلة في مرحلة خرج مضخم صوت Class AB.",
          "en": "Matched complementary output transistor pairs inside a Class AB audio amplifier."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص وصلتي B-E وB-C للتمييز بين الترانزستور السليم والمقصور.",
          "en": "Testing B-E and B-C junctions in diode mode to confirm device integrity."
        }
      }
    ]
  },
  {
    "id": "cmp-mosfet",
    "group": "semiconductor",
    "symbol": "mosfet",
    "name": {
      "ar": "ترانزستور MOSFET",
      "en": "Power MOSFET"
    },
    "designator": "Q",
    "image": "./assets/images/cmp-transistors.jpg",
    "function": {
      "ar": "مفتاح تبديل سريع عالي الكفاءة في مزودات SMPS، محولات Buck/Boost، BMS، واللوحات الأم.",
      "en": "High-efficiency fast switching in SMPS, DC-DC converters, BMS packs, and motor drives."
    },
    "working": {
      "ar": "يتحكم جهد البوابة (Vgs) في توصيل قناة Drain-Source بمقاومة منخفضة جداً RDS(on) دون استهلاك تيار مستمر في البوابة.",
      "en": "Voltage-controlled gate (Vgs) modulates Drain-Source channel resistance RDS(on) with negligible DC gate current."
    },
    "specs": {
      "ar": "انتبه إلى: Vds، Id، RDS(on)، جهد التشغيل الكامل Vgs(drive)، وشحنة البوابة Qg. راجع الداتاشيت الرسمي لـ N/P-Channel.",
      "en": "Verify Vds, Id, RDS(on) at your actual gate drive voltage, and Qg in the official datasheet."
    },
    "testing": [
      {
        "ar": "فرّغ شحنة البوابة بملامستها للمصدر Source قبل القياس.",
        "en": "Discharge the gate to source before testing."
      },
      {
        "ar": "قس دايود الجسم الداخلي (Body Diode) بين S وD بوضع الدايود؛ أي قصر قريب من 0V بين G-S أو D-S يعني تلفاً.",
        "en": "Verify body diode between S and D; near-0V readings across D-S or G-S confirm a shorted MOSFET."
      }
    ],
    "faults": {
      "ar": "قصر D-S مع احتراق مقاومة البوابة/متحكم PWM أحياناً عند تسرب الجهد العالي للبوابة.",
      "en": "Shorted D-S (often cascading back through the gate to destroy the PWM controller IC!)."
    },
    "damageSigns": {
      "ar": "تشقق العبوة أو ثقب حرق أو تضرر مسار البوابة.",
      "en": "Burn crater on package, blown PCB trace, or charred gate resistor."
    },
    "replacement": {
      "ar": "لا تستبدل MOSFET قبل فحص مقاومة البوابة وشريحة PWM! طابق N/P والجهد والتيار وRDS(on).",
      "en": "Always check gate resistors and driver IC before powering a new MOSFET! Match channel, Vds, Id, and RDS(on)."
    },
    "applications": {
      "ar": "مزودات الحاسوب والشواحن، اللوحات الأم، دوائر حماية BMS، العاكسات.",
      "en": "SMPS primaries, laptop VRMs, BMS switching banks, and DC motor H-bridges."
    },
    "example": {
      "ar": "قصر MOSFET علوي في دائرة VRM باللابتوب قد يمرر 19V مباشرة إلى خط المعالج (1V)؛ افحص الممانعة دوماً.",
      "en": "A shorted high-side VRM MOSFET can dump 19V onto a 1V CPU core rail — verify resistance before replacing."
    },
    "safety": "esd",
    "relatedLessons": [
      "les-smps-flyback",
      "les-dcdc-buck-boost",
      "les-bms-charging"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-oscilloscope",
      "tool-thermal"
    ],
    "relatedSchematics": [
      "sch-flyback-smps",
      "sch-buck-converter",
      "sch-protection-stage"
    ],
    "relatedFaults": [
      "flt-smps-dead",
      "flt-laptop-short",
      "flt-inverter-fault"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح Power MOSFET بعبوات TO-247 وTO-220 وSMD DPAK مع مشتت حراري.",
          "en": "Power MOSFETs in TO-247, TO-220, and SMD DPAK packages with aluminum heatsink."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مقارنة تلف حقيقية: MOSFET سطحي متصدع ومحترق مقابل ترانزستور سليم جديد.",
          "en": "Failure comparison: cracked scorched SMD MOSFET beside a healthy TO-220 part."
        }
      },
      {
        "src": "./assets/images/pcb-mosfet.jpg",
        "caption": {
          "ar": "تركيب مفاتيح MOSFET على مشتت ألمنيوم داخل لوحة قدرة حقيقية.",
          "en": "Heatsink-mounted power MOSFETs on a real switching PCB stage."
        }
      }
    ]
  },
  {
    "id": "cmp-igbt",
    "group": "switching",
    "symbol": "igbt",
    "name": {
      "ar": "ترانزستور IGBT",
      "en": "Insulated Gate Bipolar Transistor (IGBT)"
    },
    "designator": "Q",
    "image": "./assets/images/cmp-transistors.jpg",
    "function": {
      "ar": "تبديل جهود وتيارات عالية جداً في العاكسات الشمسية، مغيرات السرعة VFD، وأجهزة اللحام.",
      "en": "High-voltage, high-current switching in inverters, VFDs, induction heaters, and welders."
    },
    "working": {
      "ar": "يجمع بين دخل MOSFET المعزول (سهولة القيادة) وخرج BJT المنخفض الفقد عند الجهود العالية (>600V).",
      "en": "Combines an insulated MOS gate input with bipolar output conduction for high-voltage (>600V) efficiency."
    },
    "specs": {
      "ar": "الجهد Vces، التيار Ic، وجهد التشبع Vce(sat). استخدم دوائر قيادة بوابة معزولة عند التشغيل.",
      "en": "Rated by Vces, Ic, Vce(sat), and switching tail time. Requires proper isolated gate driver stages."
    },
    "testing": [
      {
        "ar": "تحقق من عدم وجود قصر بين G-E أو C-E بوضع المقاومة والدايود بعد فصل الجهاز وتفريغ المكثفات.",
        "en": "Verify no shorts across G-E or C-E after full discharge of DC link capacitors."
      }
    ],
    "faults": {
      "ar": "قصر تام C-E يصاحبه غالباً تلف شريحة قيادة البوابة أو مقاومات التخميد.",
      "en": "Catastrophic C-E short commonly taking out gate resistors and opto-drivers."
    },
    "damageSigns": {
      "ar": "انفجار ميكانيكي للعلبة أو ذوبان أطراف التثبيت.",
      "en": "Blown-off package face or arced leads."
    },
    "replacement": {
      "ar": "يجب فحص موجة القيادة بالراسم باستخدام مجس تفاضلي معزول قبل تركيب IGBT جديد وإلا سينفجر فوراً.",
      "en": "Confirm clean gate drive waveform safely before powering new IGBTs — avoid blind swaps."
    },
    "applications": {
      "ar": "العاكسات الشمسية، محركات التيار المتردد، أفران الحث، آلات اللحام.",
      "en": "Solar inverters, industrial VFDs, induction cooktops, and welding inverters."
    },
    "example": {
      "ar": "تبديل IGBT متضرر في عاكس دون فحص معزل القيادة (Opto-driver) يعيد العطل في لحظة التشغيل.",
      "en": "Replacing shorted inverter IGBTs without testing gate driver supply/opto causes instant re-failure."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-ups-inverters-solar",
      "les-pfc-pwm"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-oscilloscope"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-inverter-fault"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح IGBT وMOSFET بعبوات TO-247 للجهود والتيارات الصناعية العالية.",
          "en": "High-voltage TO-247 IGBT and MOSFET switches built for heavy heatsink mounting."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "صفوف مفاتيح IGBT/MOSFET في قنطرة عاكس موجة جيبية نقية مع قضبان نحاس.",
          "en": "IGBT/MOSFET H-bridge banks mounted along copper busbars inside a pure sine inverter."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "آثار التلف الحراري والشق الناتج عن التوصيل المتقاطع أو ارتفاع التيار.",
          "en": "Thermal blast damage illustrating why gate drivers must be checked before replacement."
        }
      }
    ]
  },
  {
    "id": "cmp-scr",
    "group": "switching",
    "symbol": "scr",
    "name": {
      "ar": "الثايرستور (SCR)",
      "en": "Silicon Controlled Rectifier (SCR)"
    },
    "designator": "SCR",
    "image": "./assets/images/cmp-thyristors-relays.jpg",
    "function": {
      "ar": "تحكم بالقدرة في التيار المتردد ودوائر الحماية Crowbar عند ارتفاع الجهد.",
      "en": "Phase-angle AC power control and overvoltage crowbar protection."
    },
    "working": {
      "ar": "يبقى مغلقاً حتى تصله نبضة بوابة، ثم يظل موصلاً (Latching) حتى ينخفض التيار تحت تيار التماسك Ih.",
      "en": "Latches ON after a gate pulse and remains conducting until current drops below holding current Ih."
    },
    "specs": {
      "ar": "جهد الذروة العكسي/الأمامي، تيار التشغيل IT، وتيار البوابة Igt.",
      "en": "Check blocking voltage VDRM/VRRM, RMS current IT, and gate trigger Igt in datasheet."
    },
    "testing": [
      {
        "ar": "بوضع الدايود تحقق من وصلة G-K (هبوط دايود) ومن عدم وجود قصر A-K.",
        "en": "Verify G-K junction drop and open A-K path; latch test requires low-voltage DC lamp load."
      }
    ],
    "faults": {
      "ar": "قصر دائم A-K أو فقدان حساسية البوابة.",
      "en": "Permanently latched short across A-K or failed gate trigger."
    },
    "damageSigns": {
      "ar": "تغير لون السطح أو انصهار المسار عند تفعيل Crowbar.",
      "en": "Heat discoloration or blown upstream fuse."
    },
    "replacement": {
      "ar": "طابق جهد الذروة وتيار الحمل وحساسية البوابة Igt.",
      "en": "Match voltage rating, current capacity, and gate trigger sensitivity."
    },
    "applications": {
      "ar": "شواحن البطاريات الصناعية، بادئات المحركات، وحماية Crowbar.",
      "en": "Industrial rectifiers, soft-starters, and overvoltage crowbar circuits."
    },
    "example": {
      "ar": "قصر SCR في حماية الخرج يؤدي لإطفاء المزود عبر تفعيل حماية القصر فور التشغيل.",
      "en": "A shorted crowbar SCR instantly clamps the output rail and trips upstream OCP."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-protection-circuits"
    ],
    "relatedTools": [
      "tool-dmm"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "مفاتيح ثايرستور SCR وترياك بعبوة TO-220 بجانب ريليهات كهرومغناطيسية.",
          "en": "TO-220 SCR thyristors and TRIAC packages alongside PCB power relays."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "تطبيقات حماية Crowbar والتحكم في القدرة داخل وحدات الطاقة والعاكسات.",
          "en": "High-energy switching and crowbar protection context inside power equipment."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "التأكد من عدم وجود قصر بين الأنود والكاثود قبل التوصيل.",
          "en": "Verifying open A-K path and gate junction continuity before powering."
        }
      }
    ]
  },
  {
    "id": "cmp-triac",
    "group": "switching",
    "symbol": "triac",
    "name": {
      "ar": "الترياك (TRIAC)",
      "en": "TRIAC"
    },
    "designator": "TR",
    "image": "./assets/images/cmp-thyristors-relays.jpg",
    "function": {
      "ar": "مفتاح إلكتروني ثنائي الاتجاه للتحكم بالجهد المتردد AC (خافت الإضاءة، مراوح، غسالات).",
      "en": "Bidirectional AC switch for dimmers, fans, appliance heaters, and pumps."
    },
    "working": {
      "ar": "يسمح بتمرير نصفي الموجة المترددة عند قدح البوابة عبر متحكم أو DIAC أو معزل ضوئي.",
      "en": "Conducts in both AC half-cycles when triggered via DIAC, MCU, or zero-cross opto-triac."
    },
    "specs": {
      "ar": "انتبه لتيار MT1-MT2، جهد القطع، وتيار القدح Igt (فئة Logic / Snubberless).",
      "en": "Match blocking voltage, RMS current, and gate sensitivity (standard vs snubberless)."
    },
    "testing": [
      {
        "ar": "افحص MT1-MT2 بعد فصل الكهرباء؛ يجب ألا يوجد قصر بينهما، وتظهر مقاومة منخفضة نسبياً بين G وMT1.",
        "en": "With power removed, MT1-MT2 must be open; G-MT1 shows low resistance/diode signature."
      }
    ],
    "faults": {
      "ar": "قصر دائم يجعل المحرك أو السخان يعمل بلا توقف، أو فتح يمنع التشغيل.",
      "en": "Shorted MT1-MT2 leaves appliances stuck ON; open prevents activation."
    },
    "damageSigns": {
      "ar": "انفجار العبوة بسبب قصر خارجي في المضخة أو الصمام.",
      "en": "Split package often triggered by a shorted appliance solenoid or motor."
    },
    "replacement": {
      "ar": "افحص الحمل الخارجي (المضخة/القفل) قبل تركيب ترياك جديد.",
      "en": "Always test the external appliance load before replacing a blown TRIAC."
    },
    "applications": {
      "ar": "لوحات الغسالات والمكيفات وخافتات الإضاءة.",
      "en": "Washer/dryer boards, AC fan speed controls, and dimmers."
    },
    "example": {
      "ar": "بقاء سخان الغسالة يعمل باستمرار غالباً يشير لقصر الترياك أو التصاق نقاط تلامس الريليه.",
      "en": "Continuous heater activation commonly stems from a shorted TRIAC or welded relay."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-protection-circuits"
    ],
    "relatedTools": [
      "tool-dmm"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-appliance-stuck"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "عناصر ترياك TO-220 للتحكم بالتيار المتردد AC في الغسالات والمكيفات والمصابيح.",
          "en": "TO-220 TRIAC bidirectional AC switches alongside electromechanical relays."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "التمييز بين مرحلة التحكم المنخفض وخطوط AC الحية في لوحات القدرة.",
          "en": "Respecting mains-live isolation boundaries on AC control boards."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص MT1-MT2 لكشف القصر الدائم المسؤول عن عمل السخان أو المضخة بلا توقف.",
          "en": "Checking MT1-MT2 for dead shorts causing stuck-ON appliance loads."
        }
      }
    ]
  },
  {
    "id": "cmp-relay",
    "group": "switching",
    "symbol": "relay",
    "name": {
      "ar": "الريليه (المرحّل الكهرومغناطيسي)",
      "en": "Electromechanical Relay"
    },
    "designator": "K",
    "image": "./assets/images/cmp-thyristors-relays.jpg",
    "function": {
      "ar": "فصل وتوصيل أحمال تيار عالٍ أو جهد عالٍ بإشارة تحكم صغيرة معزولة.",
      "en": "Galvanically isolated switching of high-power AC/DC loads using a low-power coil."
    },
    "working": {
      "ar": "عند تغذية الملف ينشأ مجال مغناطيسي يغلق نقاط التلامس الميكانيكية (NO / NC).",
      "en": "Energizing the coil actuates spring-loaded metallic contacts (NO/NC)."
    },
    "specs": {
      "ar": "جهد الملف (5V / 12V / 24V DC)، وقدرة التلامس (مثال 10A/250VAC). راجع نوع الحمل (مقاوم مقابل حثي).",
      "en": "Check coil voltage (5/12/24V) and contact rating (resistive vs inductive loads)."
    },
    "testing": [
      {
        "ar": "قس مقاومة الملف بالأوميتر، ثم غذّه بجهده الاسمي وتحقق من صوت الطقطقة ومقاومة التلامس (قريبة من 0Ω).",
        "en": "Check coil resistance, energize safely at rated voltage, and confirm contact resistance < 0.2Ω."
      }
    ],
    "faults": {
      "ar": "احتراق/التصاق نقاط التلامس (Welded Contacts)، تأكسد يزيد المقاومة، أو قطع الملف.",
      "en": "Welded contacts, oxidized high-resistance contacts, or open coil winding."
    },
    "damageSigns": {
      "ar": "صوت طقطقة دون وصول جهد للخرج، أو رائحة شرارة وحرارة على الأرجل.",
      "en": "Clicks audibly without passing load current, or scorched PCB solder pins."
    },
    "replacement": {
      "ar": "تأكد من عمل دايود الحماية المعاكس (Flyback Diode) بجوار الملف وطابق ترتيب الأرجل.",
      "en": "Confirm coil flyback diode health and match coil voltage, contact rating, and pin footprint."
    },
    "applications": {
      "ar": "أجهزة UPS، المكيفات، الغسالات، وحماية مكبرات الصوت.",
      "en": "UPS transfer switches, HVAC compressors, appliances, and speaker protection."
    },
    "example": {
      "ar": "في UPS قد يصدر الريليه صوت تحويل مع عدم ثبات الخرج نتيجة تآكل نقاط التلامس.",
      "en": "A worn UPS transfer relay clicks yet drops load voltage due to pitted contacts."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-ups-inverters-solar"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-psu"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-appliance-stuck",
      "flt-inverter-fault"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "ريليهات PCB مغلقة وريليه شفاف يوضح الملف النحاسي ونقاط التلامس الداخلية.",
          "en": "Sealed PCB relays next to a transparent relay exposing copper coil and contacts."
        }
      },
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "ريليه حماية السماعات داخل مضخم صوت لمنع وصول الجهد المستمر DC.",
          "en": "Speaker-protection relay mounted beside amplifier output terminals."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "ريليهات التحويل عالية التيار داخل لوحة عاكس وUPS.",
          "en": "High-current transfer relays inside a UPS inverter chassis."
        }
      }
    ]
  },
  {
    "id": "cmp-transformer",
    "group": "passive",
    "symbol": "transformer",
    "name": {
      "ar": "المحول الكهربائي",
      "en": "Transformer (LF / Ferrite HF)"
    },
    "designator": "T",
    "image": "./assets/images/cmp-transformers-opto.jpg",
    "function": {
      "ar": "رفع أو خفض الجهد المتردد وتأمين عزل كهربائي بين الدخل والخرج.",
      "en": "Steps AC voltage up/down and provides galvanic isolation between primary and secondary."
    },
    "working": {
      "ar": "الحث الكهرومغناطيسي المتبادل بين الملف الابتدائي والثانوي بنسبة اللفات Vs/Vp = Ns/Np.",
      "en": "Mutual magnetic induction across primary/secondary windings (Vs/Vp = Ns/Np)."
    },
    "specs": {
      "ar": "محولات التردد المنخفض (50/60Hz) بقلب حديدي ثقيل؛ محولات SMPS عالية التردد بقلب فرت.",
      "en": "Iron-core for 50/60Hz line power; compact ferrite core for high-frequency SMPS switching."
    },
    "testing": [
      {
        "ar": "افصل الطاقة تماماً وقس مقاومة كل ملف واستمرارية اللفات، وتأكد من عزل الملفات عن القلب وعن بعضها.",
        "en": "De-energize and measure winding resistance, continuity, and primary-to-secondary insulation."
      }
    ],
    "faults": {
      "ar": "قطع الملف الابتدائي (انقطاع المصهر الحراري الداخلي)، أو قصر بين اللفات.",
      "en": "Open primary (often blown internal thermal fuse) or shorted winding turns."
    },
    "damageSigns": {
      "ar": "انتفاخ الشريط الأصفر، رائحة عزل محترق، أو طنين وحرارة غير طبيعية.",
      "en": "Charred bobbin tape, burnt resin smell, or excessive hum and heating."
    },
    "replacement": {
      "ar": "محولات SMPS مخصصة هندسياً ولا تُستبدل إلا بنفس الرقم أو قطعة مطابقة كلياً لترتيب الأرجل والفجوة الهوائية.",
      "en": "SMPS transformers are custom-wound; only replace with exact matched part numbers."
    },
    "applications": {
      "ar": "المزودات الخطية، شواحن SMPS، أجهزة UPS، وعوازل الإشارة.",
      "en": "Linear PSUs, SMPS chargers, UPS systems, and gate-drive isolation."
    },
    "example": {
      "ar": "غالباً ما يكون تلف محول SMPS نادراً مقارنة بمكثفات الخرج ومفتاح MOSFET.",
      "en": "SMPS transformers fail rarely compared to surrounding electrolytics and primary MOSFETs."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-linear-psu",
      "les-smps-flyback"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-lcr"
    ],
    "relatedSchematics": [
      "sch-linear-psu",
      "sch-flyback-smps"
    ],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transformers-opto.jpg",
        "caption": {
          "ar": "محول فرت أصفر عالي التردد SMPS بجانب محول حديدي 50Hz ومحول نبضات صغير.",
          "en": "Yellow ferrite HF SMPS transformer next to a 50Hz laminated iron-core transformer and pulse coil."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "دور محول الفرت في إنشاء حاجز العزل بين الجانب الساخن والبارد في SMPS.",
          "en": "Ferrite transformer forming the primary-to-secondary safety isolation boundary."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "محول حلقي ضخم لرفع الجهد والقدرة العالية داخل عاكس طاقة.",
          "en": "Heavy toroidal power transformer installed inside a UPS/inverter frame."
        }
      }
    ]
  },
  {
    "id": "cmp-optocoupler",
    "group": "semiconductor",
    "symbol": "optocoupler",
    "name": {
      "ar": "العازل الضوئي (Optocoupler)",
      "en": "Optocoupler / Optoisolator"
    },
    "designator": "U / PC",
    "image": "./assets/images/cmp-transformers-opto.jpg",
    "function": {
      "ar": "نقل إشارة التغذية الراجعة أو التحكم عبر حاجز عزل كهربائي بين الجانب البارد والساخن.",
      "en": "Transfers feedback or control signals optically across an electrical isolation barrier."
    },
    "working": {
      "ar": "LED داخلي يضيء داخل العبوة المظلمة ليفتح ترانزستور ضوئي على الطرف الآخر دون اتصال سلكي.",
      "en": "Internal LED illuminates a phototransistor across a dielectric gap with zero conductive path."
    },
    "specs": {
      "ar": "جهد العزل (عادة عدة كيلوفولت) ونسبة نقل التيار CTR. راجع الداتاشيت الأصلي.",
      "en": "Rated by isolation voltage (often kV) and Current Transfer Ratio (CTR)."
    },
    "testing": [
      {
        "ar": "افحص طرف LED (عادة النقطة 1 و2) بوضع الدايود، والترانزستور (3 و4) خارج الدائرة مع تغذية LED عبر مقاومة.",
        "en": "Test internal LED (pins 1–2) in diode mode; verify phototransistor conduction out-of-circuit while driving LED."
      }
    ],
    "faults": {
      "ar": "تدهور CTR مع الحرارة والعمر، فتح LED الداخلي، أو قصر الترانزستور الضوئي.",
      "en": "CTR aging degradation, open LED, or shorted phototransistor causing lost regulation."
    },
    "damageSigns": {
      "ar": "تأرجح جهد خرج SMPS أو ارتفاعه فوق الطبيعي.",
      "en": "Unstable, oscillating, or runaway SMPS output voltage."
    },
    "replacement": {
      "ar": "استبدل بنفس فئة CTR وجهد العزل وترتيب الأرجل.",
      "en": "Match package pinout, isolation rating, and CTR bin."
    },
    "applications": {
      "ar": "حلقة التغذية الراجعة في SMPS، وحماية مداخل المتحكمات الصناعية.",
      "en": "SMPS feedback loops and PLC digital input isolation."
    },
    "example": {
      "ar": "تلف العازل الضوئي أو مرجع الجهد القابل للبرمجة (مثل TL431) يسبب ظاهرة الحجب أو ارتفاع الجهد بالخرج.",
      "en": "A faulty optocoupler or shunt reference causes hiccup cycling or excessive output voltage."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-smps-flyback"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-psu"
    ],
    "relatedSchematics": [
      "sch-flyback-smps"
    ],
    "relatedFaults": [
      "flt-smps-dead",
      "flt-psu-ripple"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transformers-opto.jpg",
        "caption": {
          "ar": "عوازل ضوئية رباعية الأرجل DIP-4 وSMD-4 بجانب محول الفرت لنقل التغذية الراجعة.",
          "en": "4-pin DIP and SMD optocouplers beside a ferrite transformer for isolated feedback."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "موضع العازل الضوئي فوق شق العزل المفرغ في لوحة مزود SMPS حقيقية.",
          "en": "Optocoupler straddling the milled PCB isolation slot on a real SMPS."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص طرف LED الداخلي بوضع الدايود قبل اختبار الترانزستور الضوئي.",
          "en": "Probing internal optocoupler LED pins in diode mode."
        }
      }
    ]
  },
  {
    "id": "cmp-regulator",
    "group": "ic",
    "symbol": "regulator",
    "name": {
      "ar": "منظم الجهد الخطي (Linear Regulator)",
      "en": "Linear Voltage Regulator (LDO / Fixed)"
    },
    "designator": "U / VR",
    "image": "./assets/images/cmp-ics-regulators.jpg",
    "function": {
      "ar": "توفير جهد مستمر نظيف وخالٍ من التموج منخفض الضوضاء للدوائر الحساسة.",
      "en": "Produces clean, low-noise regulated DC rails from a higher DC input."
    },
    "working": {
      "ar": "يبدد فرق الجهد الزائد كحرارة: Ploss = (Vin − Vout) × Iload.",
      "en": "Acts as an automatically controlled series element dissipating (Vin − Vout) × Iload as heat."
    },
    "specs": {
      "ar": "جهد الخرج، أقصى تيار، جهد السقوط Dropout، ومتطلبات مكثفات الاستقرار في الداتاشيت.",
      "en": "Check dropout voltage, max current, thermal limit, and required stability capacitors."
    },
    "testing": [
      {
        "ar": "قس جهد الدخل والخرج والأرضي (GND)؛ إذا كان الدخل صحيحاً والخرج صفراً، افحص عدم وجود قصر بالخرج أولاً.",
        "en": "Measure Vin, Vout, and GND reference; if Vout = 0V, check output rail for downstream shorts first."
      }
    ],
    "faults": {
      "ar": "قصر بين الدخل والخرج (يصل جهد الدخل كاملاً للدوائر الحساسة!) أو فتح حراري.",
      "en": "Shorted pass element dumping Vin onto low-voltage logic, or open thermal failure."
    },
    "damageSigns": {
      "ar": "سخونة عالية جداً أو انهيار جهد الخرج عند الحمل.",
      "en": "Extreme heat dissipation or sagging output under light load."
    },
    "replacement": {
      "ar": "طابق الجهد، القطبية، التيار، وترتيب الأرجل (تختلف بين عائلات المنظمات!).",
      "en": "Verify exact output voltage, pinout, and capacitor ESR requirements."
    },
    "applications": {
      "ar": "تغذية دوائر الصوت التناظرية، المستشعرات، والمتحكمات الدقيقة.",
      "en": "Analog audio rails, RF stages, sensors, and MCU logic supplies."
    },
    "example": {
      "ar": "تشغيل منظم خطي لتخفيض 12V إلى 3.3V بتيار 1A يبدد 8.7W كحرارة — استعمل Buck بدلاً منه.",
      "en": "Stepping 12V to 3.3V at 1A linearly wastes 8.7W as heat — prefer a Buck converter."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-linear-psu"
    ],
    "relatedTools": [
      "tool-dmm",
      "tool-thermal"
    ],
    "relatedSchematics": [
      "sch-linear-psu"
    ],
    "relatedFaults": [
      "flt-psu-ripple"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "منظمات جهد خطية TO-220 (مثل 7805) ومنظمات LDO السطحية SOT-223.",
          "en": "TO-220 linear regulators alongside SOT-223 surface-mount LDO packages."
        }
      },
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "مقارنة حجم وتصميم منظم Buck التبديلي عالي الكفاءة مقابل المنظم الخطي.",
          "en": "Switching Buck module contrasted with linear dissipation stages."
        }
      },
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "قياس استقرار جهد الخرج والتموج تحت الحمل على منصة القياس.",
          "en": "Verifying regulated DC rail stability using bench supply and DMM."
        }
      }
    ]
  },
  {
    "id": "cmp-opamp",
    "group": "ic",
    "symbol": "opamp",
    "name": {
      "ar": "المضخم العملياتي (Op-Amp)",
      "en": "Operational Amplifier"
    },
    "designator": "U",
    "image": "./assets/images/cmp-ics-regulators.jpg",
    "function": {
      "ar": "تضخيم الإشارات التناظرية، المقارنة، الترشيح الفعّال، وقياس التيار.",
      "en": "Analog amplification, active filtering, buffering, and current-sense conditioning."
    },
    "working": {
      "ar": "بتغذية راجعة سالبة يعمل المضخم على مساواة جهد المدخلين (+ و−).",
      "en": "Under negative feedback, drives its output so inverting and non-inverting inputs equalize."
    },
    "specs": {
      "ar": "جهد التغذية، Rail-to-Rail، عرض النطاق GBW، وجهد الإزاحة Vos.",
      "en": "Confirm single vs dual supply, input common-mode range, GBW, and slew rate."
    },
    "testing": [
      {
        "ar": "تحقق من وجود جهود التغذية أولاً، ثم قارن جهدي المدخلين والخرج مقارنةً بنظرية الدائرة.",
        "en": "Verify supply rails first, then compare V+, V−, and Vout against expected feedback math."
      }
    ],
    "faults": {
      "ar": "تعلق الخرج عند أحد طرفي التغذية (Rail Saturation) أو ضوضاء وتشويه صوتي.",
      "en": "Output stuck latched at supply rail, high DC offset, or distorted waveform."
    },
    "damageSigns": {
      "ar": "ارتفاع حرارة الشريحة أو تشويه الصوت عند إزالة الإشارة.",
      "en": "Overheating package or distorted signal output with clean input."
    },
    "replacement": {
      "ar": "طابق عدد القنوات (Single/Dual/Quad) وترتيب الأرجل وجهود التغذية.",
      "en": "Match channel count, package pinout, and supply voltage range."
    },
    "applications": {
      "ar": "مكبرات الصوت، دوائر استشعار التيار، ومقارنات الحماية.",
      "en": "Audio preamps, instrumentation sensing, and feedback compensators."
    },
    "example": {
      "ar": "في مضخم غير عاكس (Rf = 9kΩ, Rin = 1kΩ) يكون الكسب Av = 1 + 9 = 10.",
      "en": "Non-inverting amp with Rf = 9kΩ, Rin = 1kΩ yields voltage gain Av = 10."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-analog-digital"
    ],
    "relatedTools": [
      "tool-oscilloscope",
      "tool-dmm",
      "tool-funcgen"
    ],
    "relatedSchematics": [
      "sch-opamp-noninv"
    ],
    "relatedFaults": [
      "flt-audio-distort"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "شرائح DIP-8 وSOIC-8 للمضخمات العملياتية مع أداة فك الشرائح.",
          "en": "DIP-8 and SOIC-8 op-amp and analog IC packages with extraction tool."
        }
      },
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "تطبيق عملي للمضخمات في معالجة الإشارة الصوتية داخل مكبر حقيقي.",
          "en": "Analog preamp and signal conditioning circuitry on an audio PCB."
        }
      },
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "مراقبة الإشارة الدخلية والخرجية بالراسم لرصد التشويه أو التشبّع.",
          "en": "Oscilloscope waveform verification checking clipping and DC offset."
        }
      }
    ]
  },
  {
    "id": "cmp-logic-ic",
    "group": "ic",
    "symbol": "ic",
    "name": {
      "ar": "الدوائر المنطقية الرقمية (Logic ICs)",
      "en": "Logic Integrated Circuits"
    },
    "designator": "U",
    "image": "./assets/images/cmp-ics-regulators.jpg",
    "function": {
      "ar": "تنفيذ العمليات المنطقية، العد، الفصل/التبديل، وتكوين الذاكرة الرقمية.",
      "en": "Digital gating, buffering, shifting, latching, and level translation."
    },
    "working": {
      "ar": "تتعامل مع مستويين منطقيين (0 و1) تحددهما عائلة الشريحة (TTL / CMOS).",
      "en": "Processes binary logic thresholds defined by the family (TTL, HCMOS, LVC, etc.)."
    },
    "specs": {
      "ar": "تحقق من نطاق الجهد (1.8V / 3.3V / 5V) ومستوى عتبات الدخل VIH/VIL في الداتاشيت.",
      "en": "Verify Vcc range and logic thresholds (VIH/VIL) per official family datasheet."
    },
    "testing": [
      {
        "ar": "استخدم راسم الإشارة أو محلل المنطق للتحقق من وجود التغذية والنبضات ومطابقة جدول الحقيقة.",
        "en": "Check Vcc/GND first, then probe inputs and outputs against the truth table using DSO or logic analyzer."
      }
    ],
    "faults": {
      "ar": "ثبات الخرج عند مستوى واحد رغم تغير الدخل، أو قصر جزئي في خط التغذية.",
      "en": "Stuck-at-0/1 output pin or ESD-damaged floating input drawing excess current."
    },
    "damageSigns": {
      "ar": "سخونة طفيفة أو تجميد اتصال I2C/SPI على اللوحة.",
      "en": "Warm package or hung digital bus lines."
    },
    "replacement": {
      "ar": "طابق العائلة المنطقية والسرعة والجهد؛ لا تركب CMOS عادية مكان LVC ذات تحمل 5V.",
      "en": "Match exact family, voltage tolerance, and pinout."
    },
    "applications": {
      "ar": "لوحات التحكم، دوائر التوقيت، وعازلات الإشارة الرقمية.",
      "en": "Control boards, multiplexers, decoders, and voltage translators."
    },
    "example": {
      "ar": "استخدم مختبر البوابات المنطقية لفهم جدول الحقيقة لبوابات AND/OR/NAND/NOR/XOR.",
      "en": "Use the Interactive Lab Logic Gates bench to verify truth tables live."
    },
    "safety": "esd",
    "relatedLessons": [
      "les-analog-digital"
    ],
    "relatedTools": [
      "tool-logic-analyzer",
      "tool-oscilloscope"
    ],
    "relatedSchematics": [
      "sch-sr-latch"
    ],
    "relatedFaults": [],
    "gallery": [
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "دوائر منطقية DIP-14 وDIP-16 من عائلات CMOS وTTL على بساط مضاد للساكنة.",
          "en": "DIP-14 and DIP-16 logic IC packages resting on an ESD-safe workbench mat."
        }
      },
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "مقارنة الدوائر المنطقية التقليدية مع المتحكمات الحديثة QFP وذاكرة SPI.",
          "en": "Classic discrete logic contrasted against integrated LQFP MCUs and serial flash."
        }
      },
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "استخدام راسم الإشارة للتحقق من النبضات والعتبات المنطقية.",
          "en": "Checking digital pulse timing and logic levels with an oscilloscope."
        }
      }
    ]
  },
  {
    "id": "cmp-pwm",
    "group": "ic",
    "symbol": "ic",
    "name": {
      "ar": "متحكمات PWM",
      "en": "PWM Controller ICs"
    },
    "designator": "U / IC",
    "image": "./assets/images/cmp-ics-regulators.jpg",
    "function": {
      "ar": "توليد نبضات قيادة مفتاح التبديل والتحكم بدورة العمل لتحقيق استقرار الجهد في SMPS.",
      "en": "Generates regulated PWM gate drive pulses maintaining constant SMPS output voltage."
    },
    "working": {
      "ar": "يراقب تيار التبديل وتغذية الخرج الراجعة ويعدل عرض النبضة أو التردد مع حمايات OCP/OVP.",
      "en": "Monitors primary current sense and feedback loop to modulate duty cycle with OCP/OVP protection."
    },
    "specs": {
      "ar": "يجب مطابقة تردد التبديل ونوع الحماية وترتيب الأرجل من ورقة البيانات الرسمية.",
      "en": "Match exact part number, switching frequency, startup voltage, and pinout from official datasheet."
    },
    "testing": [
      {
        "ar": "قس جهد التغذية Vcc على الشريحة (تأكد من استقراره وليس تذبذب Startup/Hiccup).",
        "en": "Measure controller Vcc for steady rail vs hiccup startup cycling (using safe isolation practices)."
      },
      {
        "ar": "عند وجود قصر بـ MOSFET، افحص غالباً تلف طرف Gate ومقاومة Current Sense.",
        "en": "After a MOSFET short, check gate drive output and current-sense resistor values."
      }
    ],
    "faults": {
      "ar": "عدم بدء التشغيل بسبب فتح مقاومة Startup، أو احتراق داخلي نتيجة ارتداد الجهد العالي.",
      "en": "No startup from open startup resistor, or blown silicon after MOSFET failure."
    },
    "damageSigns": {
      "ar": "ثقب حراري أو شق واضح على سطح الشريحة.",
      "en": "Pinpoint burn crater or split IC surface."
    },
    "replacement": {
      "ar": "لا تستبدل بموديل مختلف دون مطابقة كاملة لورقة البيانات الرسمية.",
      "en": "Never swap pin-similar PWM controllers without datasheet verification."
    },
    "applications": {
      "ar": "شواحن اللابتوب والهاتف، مزودات ATX، التلفاز، ودوائر الإضاءة.",
      "en": "Adapters, desktop PSUs, TV power boards, and LED drivers."
    },
    "example": {
      "ar": "تأرجح جهد Vcc بين قيمة البدء والهبوط غالباً يعني عدم وصول تغذية الملف المساعد أو قصر بالخرج.",
      "en": "Pulsing Vcc usually indicates auxiliary winding dropout or a secondary overload."
    },
    "safety": "high-voltage",
    "relatedLessons": [
      "les-smps-flyback",
      "les-pfc-pwm"
    ],
    "relatedTools": [
      "tool-oscilloscope",
      "tool-dmm"
    ],
    "relatedSchematics": [
      "sch-flyback-smps",
      "sch-buck-converter"
    ],
    "relatedFaults": [
      "flt-smps-dead"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "متحكمات PWM بعبوات SOIC-8 وDIP-8 بجانب منظمات الجهد.",
          "en": "SOIC-8 and DIP-8 PWM controller ICs arranged beside regulator packages."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "موقع متحكم PWM في الجانب الساخن قريباً من بوابة MOSFET والمحول.",
          "en": "PWM controller positioned on the primary hot side near the switch MOSFET."
        }
      },
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "متحكم PWM مدمج داخل مرحلة تنظيم DC-DC Buck متعددة الأطوار.",
          "en": "Integrated multi-phase Buck PWM controller on a compact power module."
        }
      }
    ]
  },
  {
    "id": "cmp-pmic",
    "group": "ic",
    "symbol": "ic",
    "name": {
      "ar": "شريحة إدارة الطاقة (PMIC)",
      "en": "Power Management IC (PMIC)"
    },
    "designator": "U",
    "image": "./assets/images/cmp-mcu-memory.jpg",
    "function": {
      "ar": "توليد وتسلسل عشرات خطوط الجهد المنخفض وإدارة الشحن ووضع السكون في الهواتف واللوحات الذكية.",
      "en": "Orchestrates multi-rail Buck/LDO power sequencing, charging, and sleep states in modern devices."
    },
    "working": {
      "ar": "تستلم جهد البطارية أو الخط الرئيسي وتنتج الجهود المطلوبة بتتابع زمني دقيق.",
      "en": "Steps main system bus voltage down into strictly sequenced CPU, RAM, and peripheral rails."
    },
    "specs": {
      "ar": "غالباً بعبوة QFN أو BGA وتحتاج لمجهر ومحطة هواء ساخن وخبرة عالية في لحام SMD.",
      "en": "Typically QFN or BGA packaged; requires stereo microscope and hot-air rework skill."
    },
    "testing": [
      {
        "ar": "قس ممانعة جميع الملفات المحيطة بـ PMIC أولاً للتمييز بين قصر بالخرج وتلف بالشريحة نفسها.",
        "en": "Check impedance to ground on every surrounding Buck inductor before blaming the PMIC itself."
      },
      {
        "ar": "راقب سحب التيار على المزود المخبري عند الضغط على زر التشغيل.",
        "en": "Observe bench PSU current draw signature during power-button press."
      }
    ],
    "faults": {
      "ar": "قصر داخلي بسبب تسرب سائل أو ارتفاع جهد الشاحن، أو فقدان خط تمكين Enable.",
      "en": "Internal rail short from liquid ingress or surge, or missing enable/clock handshake."
    },
    "damageSigns": {
      "ar": "ارتفاع حرارة الشريحة فور توصيل البطارية وقبل التشغيل.",
      "en": "Immediate heating on standby prior to pressing power."
    },
    "replacement": {
      "ar": "تأكد من عدم وجود قصر في المكثفات والملفات قبل استبدال PMIC.",
      "en": "Clear downstream shorted capacitors before installing a replacement PMIC."
    },
    "applications": {
      "ar": "الهواتف الذكية، الأجهزة اللوحية، اللابتوب، وأجهزة التوجيه.",
      "en": "Smartphones, tablets, ultrabooks, and embedded SoCs."
    },
    "example": {
      "ar": "سحب تيار عالٍ ثابت فور توصيل المزود (قبل الضغط على الباور) يشير لخط رئيسي مقصور غالباً.",
      "en": "Immediate high standby current before power-on signals a short on the main primary rail."
    },
    "safety": "esd",
    "relatedLessons": [
      "les-esd-safety"
    ],
    "relatedTools": [
      "tool-microscope",
      "tool-hotair",
      "tool-thermal",
      "tool-psu"
    ],
    "relatedSchematics": [
      "sch-liion-charger"
    ],
    "relatedFaults": [
      "flt-laptop-short",
      "flt-phone-no-power"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "شريحة PMIC بعبوة QFN مربعة تظهر وسادة التبريد السفلية والأرجل الدقيقة.",
          "en": "Compact QFN PMIC package showing exposed thermal ground pad and perimeter pins."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "استبدال شريحة QFN بالهواء الساخن وحماية الموصلات المجاورة بشريط Kapton.",
          "en": "Precision hot-air rework of a QFN IC masked with heat-resistant Kapton tape."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "فحص اللحام والتآكل حول شريحة QFN تحت المجهر المجسم.",
          "en": "Microscope inspection and solder-wick pad preparation for fine-pitch ICs."
        }
      }
    ]
  },
  {
    "id": "cmp-memory",
    "group": "ic",
    "symbol": "ic",
    "name": {
      "ar": "شرائح الذاكرة (EEPROM / SPI Flash / NAND)",
      "en": "Memory ICs (EEPROM / Flash)"
    },
    "designator": "U",
    "image": "./assets/images/cmp-mcu-memory.jpg",
    "function": {
      "ar": "تخزين البرمجيات الثابتة BIOS وإعدادات الجهاز وبيانات التشغيل.",
      "en": "Stores firmware, BIOS/UEFI images, calibration tables, and non-volatile user data."
    },
    "working": {
      "ar": "ذاكرة غير متطايرة تحتفظ بالبيانات دون طاقة وتُقرأ عبر SPI أو I2C أو ناقل أسرع.",
      "en": "Non-volatile storage accessed via SPI, I2C, eMMC, or parallel interfaces."
    },
    "specs": {
      "ar": "فرق جوهري بين شرائح 1.8V و3.3V — الخطأ في الجهد يتلف الشريحة فوراً.",
      "en": "Critical distinction between 1.8V and 3.3V variants — verify datasheet before programming."
    },
    "testing": [
      {
        "ar": "تحقق من وجود جهد التغذية وإشارات الساعة والبيانات بالراسم أو محلل المنطق قبل الافتراض بتلف الفيرموير.",
        "en": "Confirm supply rail and CS/CLK/DATA activity before attributing faults to corrupted firmware."
      }
    ],
    "faults": {
      "ar": "تلف بيانات الفيرموير بسبب انقطاع الكهرباء أثناء التحديث، أو تلف خلايا الذاكرة مع الزمن.",
      "en": "Corrupted firmware after interrupted updates, or worn-out flash blocks."
    },
    "damageSigns": {
      "ar": "عدم إقلاع رغم سلامة جميع خطوط الجهد.",
      "en": "All power rails normal yet device refuses to POST or boot."
    },
    "replacement": {
      "ar": "خذ نسخة احتياطية كاملة أولاً قبل المسح أو البرمجة.",
      "en": "Always archive a verified backup dump before erasing or replacing."
    },
    "applications": {
      "ar": "BIOS اللوحات الأم، أجهزة الراوتر، التلفاز الذكي، والطابعات.",
      "en": "Laptop BIOS, routers, smart TVs, and printers."
    },
    "example": {
      "ar": "عند سلامة خطوط الطاقة باللابتوب مع إضاءة مؤشر الباور وعدم عرض صورة، يكون فحص/إعادة برمجة BIOS خطوة تشخيصية محتملة.",
      "en": "Normal power rails with black screen may warrant checking BIOS chip activity and integrity."
    },
    "safety": "esd",
    "relatedLessons": [
      "les-analog-digital"
    ],
    "relatedTools": [
      "tool-programmer",
      "tool-logic-analyzer",
      "tool-hotair"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-laptop-no-display"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "شرائح SPI Flash وEEPROM بعبوة SOIC-8 مع ملقط القراءة SOP8 المعدني.",
          "en": "SOIC-8 SPI Flash and EEPROM chips alongside a spring-loaded SOP8 test clip."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "فك وإعادة لحام شرائح الذاكرة السطحية بدقة عبر محطة الهواء الساخن.",
          "en": "Careful SMD memory chip removal with temperature-controlled hot air."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "تنظيف الوسادات النحاسية والتأكد من عدم تلامس الأرجل تحت المجهر.",
          "en": "Verifying clean tinned pads and zero solder bridges under stereo zoom."
        }
      }
    ]
  },
  {
    "id": "cmp-mcu",
    "group": "ic",
    "symbol": "ic",
    "name": {
      "ar": "المتحكم الدقيق (Microcontroller)",
      "en": "Microcontroller (MCU)"
    },
    "designator": "U / MCU",
    "image": "./assets/images/cmp-mcu-memory.jpg",
    "function": {
      "ar": "العقل المنفذ لإدارة اللوحة، قراءة المستشعرات، تشغيل الشاشات، وإصدار أوامر التبديل والحماية.",
      "en": "Executes embedded control loops, reads sensors, manages UI, and enforces safety cutoffs."
    },
    "working": {
      "ar": "يدمج معالجاً وذاكرة ومؤقتات ومنافذ I/O في شريحة واحدة تتطلب تغذية وإشارة إعادة ضبط Reset وساعة Clock.",
      "en": "Integrates CPU, memory, timers, and peripherals requiring Vdd, Reset, and Clock to run."
    },
    "specs": {
      "ar": "تحقق من جهود Vdd وReset وتردد الكريستالة من ورقة البيانات الرسمية.",
      "en": "Verify Vdd, Reset release voltage, and oscillator frequency via datasheet."
    },
    "testing": [
      {
        "ar": "المثلث الذهبي لتشخيص MCU: 1) تغذية سليمة 2) تحرير خط Reset 3) نبض الكريستالة/الساعة.",
        "en": "Core MCU bring-up triad: (1) valid Vdd, (2) released Reset, (3) active Clock oscillator."
      }
    ],
    "faults": {
      "ar": "تلف منفذ إدخال بسبب جهد زائد، قصر داخلي، أو عطل الكريستالة.",
      "en": "Blown GPIO protection diodes, internal power short, or dead crystal oscillator."
    },
    "damageSigns": {
      "ar": "ارتفاع حرارة الشريحة بوضع الاستعداد أو استمرار تجمد اللوحة.",
      "en": "Hot package in standby or completely unresponsive board."
    },
    "replacement": {
      "ar": "العديد من المتحكمات تأتي فارغة وتحتاج برمجة مصنعية خاصة لا تتوفر علناً دائماً.",
      "en": "Many MCUs require proprietary firmware that is not publicly available."
    },
    "applications": {
      "ar": "الغسالات، المكيفات، العاكسات الشمسية، أجهزة القياس، والروبوتات.",
      "en": "Home appliances, inverters, instruments, and embedded controllers."
    },
    "example": {
      "ar": "توقف الغسالة عن الاستجابة قد يكون بسبب فقدان جهد 5V المغذي للـ MCU وليس تلف المعالج نفسه.",
      "en": "A dead appliance UI often traces back to a failed 5V supply rather than a dead MCU."
    },
    "safety": "esd",
    "relatedLessons": [
      "les-analog-digital",
      "les-esd-safety"
    ],
    "relatedTools": [
      "tool-oscilloscope",
      "tool-logic-analyzer",
      "tool-programmer"
    ],
    "relatedSchematics": [],
    "relatedFaults": [
      "flt-appliance-stuck"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "متحكم دقيق LQFP متعدد الأرجل بجانب الكريستالات 16MHz و32.768kHz.",
          "en": "Multi-pin LQFP microcontroller beside 16MHz and 32.768kHz crystal oscillators."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "معالجة دقيقة للشرائح متعددة الأرجل دون إتلاف المكونات المجاورة.",
          "en": "Controlled hot-air rework protecting nearby connectors with Kapton tape."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "فحص استقامة الأرجل وجودة اللحام الدقيق تحت التكبير العالي.",
          "en": "Fine-pitch lead alignment and solder fillet inspection under stereo optics."
        }
      }
    ]
  },
  {
    "id": "cmp-sensor",
    "group": "ic",
    "symbol": "sensor",
    "name": {
      "ar": "الحساسات الإلكترونية (Sensors)",
      "en": "Electronic Sensors (NTC / Hall / Current)"
    },
    "designator": "RT / U",
    "image": "./assets/images/cmp-sensors.jpg",
    "function": {
      "ar": "تحويل الكميات الفيزيائية (حرارة، تيار، مجال مغناطيسي، ضغط) إلى إشارة كهربائية.",
      "en": "Converts physical quantities (temperature, current, magnetic field, light) into electrical signals."
    },
    "working": {
      "ar": "مثال: حساس NTC تنخفض مقاومته بارتفاع الحرارة؛ حساس Hall يغير خرجه بوجود مجال مغناطيسي.",
      "en": "Example: NTC thermistors decrease resistance as temperature rises; Hall sensors detect flux."
    },
    "specs": {
      "ar": "طابق قيمة المقاومة الاسمية (مثلاً 10kΩ @ 25°C ومعامل B) من المواصفة.",
      "en": "Verify nominal value (e.g. 10kΩ @ 25°C and Beta curve) against official specification."
    },
    "testing": [
      {
        "ar": "لحساس NTC: قس مقاومته ثم دفّئه بلطف وتحقق من انخفاض القراءة بسلاسة.",
        "en": "For NTC: measure resistance and gently warm it to confirm smooth downward response."
      }
    ],
    "faults": {
      "ar": "انجراف القراءة (يعطي قراءة حرارة خاطئة للمتحكم)، قطع، أو تأكسد الأطراف.",
      "en": "Resistance drift, open wire, or corroded connector terminals."
    },
    "damageSigns": {
      "ar": "رموز خطأ حراري على شاشة الجهاز أو توقف الشحن في البطارية.",
      "en": "Over-temperature error codes or refused battery charging."
    },
    "replacement": {
      "ar": "لا تقصر حساس NTC بسلك! طابق المقاومة والمنحنى B.",
      "en": "Never bypass a thermal sensor with a jumper — match resistance curve exactly."
    },
    "applications": {
      "ar": "حماية بطاريات Li-Ion، المكيفات، الطابعات، والغسالات.",
      "en": "Battery pack thermistors, HVAC units, printer fusers, and appliances."
    },
    "example": {
      "ar": "انقطاع حساس حرارة البطارية يوقف الشحن فوراً لحماية الخلايا من الانفلات الحراري.",
      "en": "An open NTC pin forces chargers to halt charging immediately as a safety interlock."
    },
    "safety": "low-voltage",
    "relatedLessons": [
      "les-bms-charging"
    ],
    "relatedTools": [
      "tool-dmm"
    ],
    "relatedSchematics": [
      "sch-liion-charger"
    ],
    "relatedFaults": [
      "flt-battery-no-charge"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "حساسات NTC حرارية، مسبار معدني، حساسات هول، حساس بصري، ومقاومة Shunt.",
          "en": "NTC disc thermistors, metal probe, Hall sensors, photo-interrupter, and shunt resistor."
        }
      },
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "تطبيق حساس الحرارة NTC لحماية حزمة خلايا ليثيوم أيون داخل نظام BMS.",
          "en": "Thermal NTC monitoring protecting lithium-ion cell packs via BMS."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص تغير مقاومة حساس الحرارة بسلاسة أثناء التدفئة اللطيفة.",
          "en": "Confirming smooth resistance change on an NTC sensor using a DMM."
        }
      }
    ]
  }
];
