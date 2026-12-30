/* ELECTROFIX — Academy, Fundamentals, Power Electronics, Batteries & Safety Lessons
   Enriched detailed edition with realistic studio photography galleries & bench checklists. */

export const LESSONS = [
  {
    "id": "les-voltage-current",
    "domain": "fundamentals",
    "level": "beginner",
    "durationMin": 28,
    "title": {
      "ar": "الجهد والتيار والمقاومة والقدرة والطاقة الكهربائية",
      "en": "Voltage, Current, Resistance, Power & Energy"
    },
    "image": "./assets/images/lab-instruments.jpg",
    "imageCaption": {
      "ar": "معدات القياس الأساسية على بساط مضاد للكهرباء الساكنة: جهاز القياس الرقمي DMM، مزود التيار المستمر المنظم، ومقياس LCR.",
      "en": "Core measurement bench on an anti-static ESD mat: True-RMS DMM, regulated DC bench supply, and LCR meter."
    },
    "objectives": [
      {
        "ar": "التمييز الفيزيائي الدقيق بين الجهد (فرق الكمون) والتيار (معدل تدفق الشحنة) والمقاومة.",
        "en": "Distinguish electrical potential (Voltage), charge flow rate (Current), and opposition (Resistance)."
      },
      {
        "ar": "معرفة طريقة توصيل أجهزة القياس الصحيحة دون التسبب بقصر كهربائي أو خطأ قراءة.",
        "en": "Connect voltmeters and ammeters safely without shorting rails or corrupting measurements."
      },
      {
        "ar": "التمييز بين القدرة اللحظية (W) والطاقة التراكمية (Wh / J) في حسابات البطاريات والأحمال.",
        "en": "Separate instantaneous power (W) from cumulative energy (Wh / J) for battery and thermal sizing."
      }
    ],
    "content": [
      {
        "ar": "الجهد الكهربائي (V) هو فرق الكمون أو الشغل اللازم لنقل وحدة شحنة كهربائية بين نقطتين في الدائرة: V = W / Q. لذلك لا معنى لقول \"جهد هذه النقطة 5 فولت\" دون تحديد المرجع (عادة الأرضي GND). ويُقاس الجهد دائماً بتوصيل الفولتميتر على التوازي مع النقطتين المراد قياسهما.",
        "en": "Voltage (V) is electrical potential difference — the energy per unit charge required to move charge between two points (V = W / Q). Voltage is always relative to a reference (typically GND) and is measured strictly in parallel across the target nodes."
      },
      {
        "ar": "التيار الكهربائي (I) يمثل معدل تدفق الشحنات الكهربائية عبر مقطع موصل في الثانية الواحدة: I = Q / t ويُقاس بالأمبير (A). في الدوائر العملية يظهر التيار عند وجود مسار مغلق ومقاومة محدودة؛ وتُستخدم مقاومات استشعار دقيقة (Shunt) أو ملاقط تيار (Clamp Meter) لقياسه دون إتلاف المسار.",
        "en": "Current (I) measures the rate of electric charge flowing through a conductor per second (I = Q / t, in amperes). Practical circuits measure current in series via an ammeter shunt or non-invasively with a Hall-effect clamp meter."
      },
      {
        "ar": "المقاومة (R) هي الخاصية الفيزيائية التي تعيق مرور التيار وتحوّل جزءاً من طاقته إلى حرارة. تتناسب المقاومة طردياً مع طول السلك ومقاومية مادته، وعكسياً مع مساحة مقطعه: R = ρL/A. ولهذا ترتفع خسائر الكابلات الرفيعة والطويلة عند سحب تيارات عالية.",
        "en": "Resistance (R) opposes charge flow and converts electrical energy to heat. It scales directly with conductor length and resistivity and inversely with cross-sectional area (R = ρL/A), explaining voltage sag in thin, long cables."
      },
      {
        "ar": "القدرة الكهربائية (P = V × I) تُقاس بالواط (W) وتمثل سرعة استهلاك أو تبديد الطاقة في اللحظة الواحدة. أما الطاقة (E = P × t) فتُقاس بالجول (J) أو الواط-ساعة (Wh)، وهي المعيار الفعلي لتقييم سعة البطاريات وفاتورة الكهرباء.",
        "en": "Electric power (P = V × I, watts) describes the instantaneous rate of energy transfer, while energy (E = P × t, joules or Wh) quantifies total work over time — the metric that defines battery capacity and utility billing."
      }
    ],
    "formula": "V = W / Q   |   I = Q / t   |   R = ρL / A   |   P = V × I   |   E = P × t",
    "example": {
      "ar": "مثال محلول: جهاز شبكات يعمل بجهد 12V ويسحب تيار 1.5A لمدة 4 ساعات. القدرة المستهلكة P = 12 × 1.5 = 18W. الطاقة الكلية المستهلكة E = 18W × 4h = 72Wh. لو كان يعتمد على بطارية 12V بسعة 12Ah (144Wh)، فإنه سيستهلك نحو 50% من طاقتها الاسمية.",
      "en": "Worked example: A 12V network unit draws 1.5A for 4 hours. Power P = 12 × 1.5 = 18W. Total energy E = 18 × 4 = 72Wh — roughly 50% of a nominal 12V 12Ah (144Wh) battery."
    },
    "application": {
      "ar": "عند فحص خط 5V على لوحة إلكترونية: ضع السلك الأسود في منفذ COM وعلى أرضي اللوحة، والسلك الأحمر في منفذ V/Ω وعلى نقطة الاختبار. أما عند قياس التيار باستخدام DMM فتحقق من نقل السلك الأحمر لمنفذ A/mA وافتح المسار على التوالي، ثم أعد السلك فوراً لمنفذ V/Ω بعد الانتهاء.",
      "en": "To probe a 5V rail, keep the red lead in V/Ω and measure in parallel to GND. When switching to series current mode, move the red lead to A/mA, break the path in series, and immediately return the lead to V/Ω afterward."
    },
    "checklist": [
      {
        "ar": "تأكد من ضبط القرص على وضع DC (⎓) عند فحص البطاريات واللوحات المنخفضة.",
        "en": "Select DC mode (⎓) when testing batteries and regulated PCB rails."
      },
      {
        "ar": "تأكد من عدم ترك السلك الأحمر داخل منفذ الأمبير (A) عند قياس أي مصدر جهد.",
        "en": "Verify the red lead is NOT plugged into the Amps jack before probing voltage."
      },
      {
        "ar": "استخدم مرجع أرضي مستقر ونظيف (برغي تثبيت أو مسار GND عريض) لتفادي انزلاق المجس.",
        "en": "Clip the black probe to a clean ground lug to free one hand and avoid slips."
      }
    ],
    "mistakes": [
      {
        "ar": "توصيل الفولتميتر بوضع الأوميتر أو الاستمرارية على دائرة تحت الجهد يفسد القراءة وقد يتلف الجهاز.",
        "en": "Measuring resistance or continuity on an energized PCB produces false readings and risks meter damage."
      },
      {
        "ar": "الخلط بين الجهد الفارغ (Open-Circuit Voltage) والجهد تحت الحمل؛ فكثير من البطاريات الضعيفة تظهر جهداً سليماً بلا حمل.",
        "en": "Confusing open-circuit voltage with loaded voltage; degraded supplies often sag sharply only under load."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "كيف يُقاس الجهد الكهربائي على لوحة إلكترونية؟",
          "en": "How is voltage properly measured on a PCB?"
        },
        "options": [
          {
            "ar": "على التوازي بين النقطة والمرجع الأرضي",
            "en": "In parallel between the test node and ground reference"
          },
          {
            "ar": "على التوالي بعد قطع المسار",
            "en": "In series after breaking the trace"
          },
          {
            "ar": "بوضع الأوميتر أثناء تشغيل اللوحة",
            "en": "With the ohmmeter while powered ON"
          }
        ],
        "answer": 0
      },
      {
        "q": {
          "ar": "ما الطاقة التي يستهلكها جهاز قدرته 50W لمدة ساعتين؟",
          "en": "How much energy does a 50W device consume in 2 hours?"
        },
        "options": [
          {
            "ar": "25Wh",
            "en": "25Wh"
          },
          {
            "ar": "100Wh",
            "en": "100Wh"
          },
          {
            "ar": "52Wh",
            "en": "52Wh"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-boylestad",
      "ref-horowitz"
    ],
    "relatedComponents": [
      "cmp-resistor"
    ],
    "gallery": [
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "تهيئة طاولة القياس: مصدر DC منظم، مقياس DMM رقمي، ومقياس LCR.",
          "en": "Complete bench setup: regulated DC supply, True-RMS DMM, and LCR meter."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "توصيل المجسات على التوازي لقياس فرق الجهد بدقة بالنسبة لمرجع GND.",
          "en": "Parallel probe placement measuring voltage relative to GND reference."
        }
      },
      {
        "src": "./assets/images/cmp-resistors.jpg",
        "caption": {
          "ar": "المقاومات بألوانها وقدراتها المختلفة تحدد شدة التيار وتبديد الطاقة.",
          "en": "Assorted resistor ratings governing current draw and heat dissipation."
        }
      }
    ]
  },
  {
    "id": "les-ohm-power",
    "domain": "fundamentals",
    "level": "beginner",
    "durationMin": 26,
    "title": {
      "ar": "قانون أوم وحسابات القدرة وهامش الأمان الحراري",
      "en": "Ohm’s Law, Power Dissipation & Thermal Derating"
    },
    "image": "./assets/images/passive-components-kit.jpg",
    "imageCaption": {
      "ar": "مجموعة مكونات حقيقية: مقاومات فيلم معدني وكربونية بألوان دقيقة، مكثفات كيميائية وMLCC، ملفات، دايودات زينر وتقويم، وليدات.",
      "en": "Real passive and diode reference assortment: metal-film & carbon resistors, electrolytics, MLCCs, inductors, Zeners, rectifiers, and LEDs."
    },
    "objectives": [
      {
        "ar": "تطبيق V = I × R لحل أي مجهول وإجراء التحويلات بين الوحدات (mA، kΩ، MΩ).",
        "en": "Solve V = I × R fluently including SI prefix conversions (mA, kΩ, MΩ)."
      },
      {
        "ar": "حساب التبديد الحراري P = I²R = V²/R واختيار الاستطاعة الآمنة مع هامش أمان.",
        "en": "Calculate thermal dissipation P = I²R = V²/R and apply safe power derating."
      },
      {
        "ar": "فهم سبب احتراق مقاومات التحديد والمقاومات المنخفضة Shunt في اللوحات الحقيقية.",
        "en": "Diagnose why current-limiting and sense resistors burn out in field hardware."
      }
    ],
    "content": [
      {
        "ar": "ينص قانون أوم على أن التيار المار في موصل أومي يتناسب طردياً مع الجهد وعكسياً مع المقاومة: I = V / R. عند تحليل الدوائر يجب توحيد الوحدات إلى الفولت والأمبير والأوم أولاً (مثلاً 10mA = 0.01A و4.7kΩ = 4700Ω) لتفادي أخطاء بمقدار ألف ضعف.",
        "en": "Ohm’s law states current in an ohmic element scales directly with voltage and inversely with resistance (I = V / R). Always normalize prefixes (mA, kΩ, MΩ) into base SI units before computing to avoid 1000× errors."
      },
      {
        "ar": "قانون القدرة P = V × I يتحول بتعويض قانون أوم إلى صيغتين حاسمتين في الصيانة: P = I² × R (مفيدة لمعرفة حرارة المسارات والمقاومات المتسلسلة وRDS(on) للترانزستور MOSFET) وP = V² / R (مفيدة لمقاومات التفريغ والأحمال المتوازية).",
        "en": "Substituting Ohm’s law yields two essential diagnostic power forms: P = I² × R (governs trace heating, shunts, and MOSFET conduction loss) and P = V² / R (governs bleeder resistors and fixed resistive loads)."
      },
      {
        "ar": "قاعدة التخفيف الحراري (Derating): إذا حسبت قدرة مقاومة فوجدتها 0.25W، لا تركّب مقاومة 1/4W أبداً! عند أقصى قدرة اسمية ترتفع حرارة جسم المقاومة لأكثر من 100°C وقد تسوّد اللوحة. اختر استطاعة أعلى بضعفين (2×) على الأقل — أي 0.5W أو 1W في هذا المثال.",
        "en": "Thermal derating rule: never operate a resistor continuously at 100% of its rated wattage, as surface temperatures can exceed 100°C and scorch the PCB. Select at least 2× headroom above calculated continuous dissipation."
      }
    ],
    "formula": "V = I × R   |   P = V × I = I²R = V² / R   |   P_rated ≥ 2 × P_calc",
    "example": {
      "ar": "مثال عملي: نريد تشغيل LED أزرق (Vf = 3.1V، تيار If = 15mA) من مصدر 12V. المقاومة المطلوبة: R = (12 − 3.1) / 0.015 = 593Ω → أقرب قيمة قياسية E24 هي 620Ω (تيار فعلي 14.35mA). القدرة المبددة في المقاومة: P = (12 − 3.1) × 0.01435 ≈ 0.128W → اختر مقاومة 0.25W أو 0.5W.",
      "en": "Worked example: Driving a blue LED (Vf = 3.1V, If = 15mA) from 12V requires R = (12 − 3.1) / 0.015 = 593Ω → pick standard E24 620Ω (actual 14.35mA). Dissipation is 0.128W → use a 0.25W or 0.5W resistor."
    },
    "application": {
      "ar": "إذا وجدت مقاومة محترقة على اللوحة ولا يمكنك قراءة ألوانها، فلا تخمّن قيمتها أبداً؛ لأن احتراقها يكون في الغالب نتيجة عطل ثانوي (قصر في MOSFET أو IC). ابحث عن المخطط أو قارن بلوحة مطابقة بعد إصلاح القصر الأصلي.",
      "en": "A charred resistor is rarely the root failure — it usually acts as a symptom of a downstream short (e.g. failed MOSFET or IC). Never guess its value blindly; clear the short first and verify the rating from service documentation."
    },
    "checklist": [
      {
        "ar": "تحقق من وحدة المقاومة (Ω مقابل kΩ) في شاشة DMM عند القياس.",
        "en": "Read the unit prefix (Ω vs kΩ vs MΩ) carefully on your multimeter LCD."
      },
      {
        "ar": "افحص دائماً ما إذا كانت هناك مسارات موازية داخل الدائرة تخفض قراءة المقاومة.",
        "en": "Remember parallel board paths often make in-circuit resistors read lower than nominal."
      },
      {
        "ar": "استعمل حاسبة ألوان المقاومات وحاسبة LED للتحقق من أقرب قيمة قياسية E24.",
        "en": "Cross-check color codes and E24 sizing with the built-in Calculators Suite."
      }
    ],
    "mistakes": [
      {
        "ar": "استبدال مقاومة فيوزية (Fusible Resistor) بمقاومة كربونية عادية يلغي عنصر الحماية ضد الحريق.",
        "en": "Replacing a fusible safety resistor with a standard metal/carbon resistor creates a fire hazard."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "إذا تضاعف الجهد على مقاومة ثابتة، ماذا يحدث للقدرة المبددة؟",
          "en": "If voltage across a fixed resistor doubles, what happens to dissipated power?"
        },
        "options": [
          {
            "ar": "تتضاعف مرتين",
            "en": "Doubles (2×)"
          },
          {
            "ar": "تتضاعف أربع مرات",
            "en": "Quadruples (4×)"
          },
          {
            "ar": "تبقى ثابتة",
            "en": "Stays unchanged"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-boylestad"
    ],
    "relatedComponents": [
      "cmp-resistor",
      "cmp-led"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-resistors.jpg",
        "caption": {
          "ar": "مقاومات فيلم معدني 1% وكربونية 5% ومقاومة قدرة خزفية 5W ومقاومات SMD.",
          "en": "Metal-film 1%, carbon-film 5%, 5W cement power, and SMD chip resistors."
        }
      },
      {
        "src": "./assets/images/passive-components-kit.jpg",
        "caption": {
          "ar": "أطقم المكونات القياسية E24 المستخدمة في التصميم والتعويض الآمن.",
          "en": "Standard E24 passive reference parts for prototyping and safe derated repair."
        }
      },
      {
        "src": "./assets/images/cmp-diodes-leds.jpg",
        "caption": {
          "ar": "مصابيح LED بألوان وجهود أمامية مختلفة عند حساب مقاومة التحديد.",
          "en": "Multi-color LEDs exhibiting distinct forward drops Vf for series-resistor sizing."
        }
      }
    ]
  },
  {
    "id": "les-kirchhoff",
    "domain": "fundamentals",
    "level": "beginner",
    "durationMin": 26,
    "title": {
      "ar": "قوانين كيرشوف وتحليل الهبوط غير المرغوب في الجهد",
      "en": "Kirchhoff’s Laws (KCL & KVL) & Voltage Drops"
    },
    "image": "./assets/images/multimeter-diode-test.jpg",
    "imageCaption": {
      "ar": "فحص دقيق لمسارات ووصلات لوحة إلكترونية باستخدام مجسات معدنية رفيعة ومقياس رقمي True-RMS.",
      "en": "Precision probing of PCB nodes and semiconductor junctions using fine-tip stainless probes and a True-RMS DMM."
    },
    "objectives": [
      {
        "ar": "تطبيق قانون كيرشوف للتيار (KCL) لفهم توزيع التيار في الفروع المتوازية.",
        "en": "Apply KCL to quantify branch current division in parallel loads."
      },
      {
        "ar": "تطبيق قانون كيرشوف للجهد (KVL) لاكتشاف الفقد في الوصلات والفيوزات الضعيفة.",
        "en": "Apply KVL to pinpoint unwanted voltage drops across oxidized connectors and traces."
      }
    ],
    "content": [
      {
        "ar": "ينص قانون كيرشوف للتيار (KCL) على أن مجموع التيارات الداخلة إلى أي عقدة كهربائية يساوي مجموع التيارات الخارجة منها (مبدأ حفظ الشحنة). في اللوحات الأم يوضح هذا القانون كيف يتقاسم المعالج والذاكرة والمحركات التيار الصادر عن نفس خط القدرة.",
        "en": "Kirchhoff’s Current Law (KCL) states total current entering any electrical node equals total current leaving (charge conservation). It explains how CPU, RAM, and peripherals split current supplied by a shared rail."
      },
      {
        "ar": "ينص قانون كيرشوف للجهد (KVL) على أن المجموع الجبري للجهود حول أي حلقة مغلقة يساوي صفراً (مبدأ حفظ الطاقة). هذا القانون من أقوى أدوات الصيانة: إذا أرسل المزود 12.0V ولم يصل للمحرك سوى 9.8V، فإن 2.2V مفقودة حتماً في نقطة مقاومة على التوالي (سلك رفيع، موصل متأكسد، أو نقاط تلامس ريليه متآكلة).",
        "en": "Kirchhoff’s Voltage Law (KVL) states voltages around any closed loop sum to zero (energy conservation). If a supply outputs 12.0V and the load sees 9.8V, the missing 2.2V is strictly dropped across a series impedance (oxidized connector, thin wire, or pitted relay contact)."
      },
      {
        "ar": "تطبيق مباشر لمبدأ KVL هو اختبار \"هبوط الجهد تحت الحمل\" (Voltage Drop Test): بدلاً من قياس مقاومة سلك دون طاقة، قِس الجهد مباشرة بين طرفي السلك أو الفيوز أو الريليه أثناء مرور التيار؛ أي قراءة مرتفعة (> 0.1–0.2V في خطوط الجهد المنخفض) تكشف عن وصلة ضعيفة فوراً.",
        "en": "Live voltage-drop testing applies KVL directly: probe directly across a suspected fuse, relay contact, or ground strap while energized under load. High drop reveals poor contact resistance that an unpowered continuity beep can miss."
      }
    ],
    "formula": "Σ I_in = Σ I_out (KCL)   |   Σ V_loop = 0 (KVL)",
    "example": {
      "ar": "مثال: بطارية 12V تغذي حملاً يسحب 5A عبر موصل متأكسد مقاومته 0.3Ω. هبوط الجهد فوق الموصل وحده = 5 × 0.3 = 1.5V (مع حرارة 7.5W داخل الموصل!)، فلا يصل للحمل سوى 10.5V فقط.",
      "en": "Worked example: A 5A load fed through a 0.3Ω corroded connector loses 1.5V right at the connector (generating 7.5W of localized heat), leaving only 10.5V for the load."
    },
    "application": {
      "ar": "عند تشخيص بطاريات السيارات وUPS وأعطال تلامس الريليهات، قِس هبوط الجهد بين أرجل التلامس تحت الحمل الكامل لتأكيد التآكل الداخلي.",
      "en": "Probe directly across UPS relay contacts, battery lugs, and ground straps under load to expose hidden resistive joints."
    },
    "checklist": [
      {
        "ar": "تحقق من توازن مجموع الهبوطات حول الحلقة المغلقة ومساواتها لجهد المصدر.",
        "en": "Confirm all measured drops around the loop sum back to source voltage."
      },
      {
        "ar": "افحص نقاط التلامس الساخنة حرارياً لأن أي هبوط جهد غير مقصود يولّد قدرة I²R.",
        "en": "Scan connectors thermally — unexpected voltage drop always manifests as I²R heating."
      }
    ],
    "mistakes": [
      {
        "ar": "الاعتماد على صفارة الاستمرارية وحدها؛ قد يصدر الجهاز صفارة عند مقاومة 20Ω وهي كارثية على خط تيار عالٍ.",
        "en": "Relying solely on a continuity beep, which often triggers even across 20–50Ω — fatal on high-current rails."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "مبدأ قانون كيرشوف للتيار (KCL) مبني على:",
          "en": "KCL is fundamentally a statement of:"
        },
        "options": [
          {
            "ar": "حفظ الشحنة الكهربائية",
            "en": "Conservation of electric charge"
          },
          {
            "ar": "حفظ الكتلة",
            "en": "Conservation of mass"
          },
          {
            "ar": "تردد الرنين",
            "en": "Resonance frequency"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-boylestad"
    ],
    "relatedComponents": [
      "cmp-resistor"
    ],
    "gallery": [
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "اختبار هبوط الجهد تحت الحمل بين طرفي الوصلات والفيوزات وفق قانون KVL.",
          "en": "Live voltage-drop test exposing resistive joints per Kirchhoff voltage law."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "قضبان النحاس السميكة تقلل المقاومة وهبوط الجهد في مسارات التيار العالي.",
          "en": "Heavy copper busbars minimizing I²R drop in high-current inverter paths."
        }
      },
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "قراءة التيار الكلي من المزود المخبري ومقارنته بمجموع الفروع.",
          "en": "Monitoring total bench supply current alongside branch diagnostics."
        }
      }
    ]
  },
  {
    "id": "les-ac-dc-signals",
    "domain": "fundamentals",
    "level": "beginner",
    "durationMin": 30,
    "title": {
      "ar": "التيار المتردد والمستمر AC/DC والتردد والطور والإشارات",
      "en": "AC/DC, Frequency, Phase & Periodic Signals"
    },
    "image": "./assets/images/hero-workbench.jpg",
    "imageCaption": {
      "ar": "عرض موجة PWM حقيقية ومقارنتها مع الاستجابة الزمنية على شاشة راسم الإشارة الرقمي في المختبر.",
      "en": "Real-time PWM square wave and averaged voltage ramp captured on a calibrated digital storage oscilloscope."
    },
    "objectives": [
      {
        "ar": "التمييز الدقيق بين Vrms وVpeak وVpp للإشارات الجيبية والمربعة.",
        "en": "Convert accurately between Vrms, Vpeak, and Vpp across sine and pulse signals."
      },
      {
        "ar": "فهم المفاعلة السعوية XC والحثية XL واستجابة الدوائر للتردد.",
        "en": "Explain frequency-dependent reactance XC and XL in power and audio filters."
      },
      {
        "ar": "معرفة سبب الحاجة إلى أجهزة True-RMS عند قياس إشارات العاكسات وPWM.",
        "en": "Explain why True-RMS meters are required for distorted or modified-sine waveforms."
      }
    ],
    "content": [
      {
        "ar": "في التيار المستمر (DC) يبقى اتجاه التيار ثابتاً. أما في التيار المتردد الجيبي (AC) فيعكس اتجاهه دورياً بمعدل التردد f (50Hz أو 60Hz في الشبكات المنزلية). القيمة الفعالة (RMS) هي القيمة التي تنتج نفس الحرارة في مقاومة مثل تيار مستمر مكافئ.",
        "en": "DC flows strictly in one polarity, whereas sinusoidal AC reverses periodically at line frequency (50/60 Hz). RMS value represents the equivalent DC voltage delivering identical resistive heating power."
      },
      {
        "ar": "في الموجة الجيبية النقية: Vpeak = Vrms × √2 ≈ 1.414 × Vrms، ومن القمة للقمة Vpp = 2 × Vpeak. لذا فإن كهرباء 230VAC تبلغ ذروتها الفعلية قرابة 325V! هذا يفسر لماذا تجد مكثف دخل مزود الطاقة SMPS مصنفاً على 400V أو 450V وليس 230V.",
        "en": "For pure sine waves, Vpeak = Vrms × √2. Therefore 230VAC mains peaks near 325V, explaining why SMPS primary bulk capacitors are rated 400–450V rather than 250V."
      },
      {
        "ar": "فرق الطور (Phase Shift) يصف تأخر أو تقدم موجة بالنسبة لأخرى بنفس التردد. في المكثف المثالي يسبق التيار الجهد بزاوية 90°، وفي الملف يتأخر التيار عن الجهد بزاوية 90°. وتُحسب المعاوقة الكلية عبر المثلث الاتجاهي: Z = √(R² + (XL − XC)²).",
        "en": "Phase shift quantifies timing offset between periodic waves. In ideal capacitors, current leads voltage by 90°; in inductors, current lags voltage by 90°. Total AC opposition is impedance Z = √(R² + (XL − XC)²)."
      }
    ],
    "formula": "Vpeak = Vrms × √2   |   XC = 1 / (2πfC)   |   XL = 2πfL   |   Z = √(R² + (XL−XC)²)",
    "example": {
      "ar": "مكثف تنعيم 100µF يعطي مفاعلة XC ≈ 15.9Ω عند تردد 100Hz (مناسب لمقوّم 50Hz كامل الموجة)، بينما تنخفض مفاعلته إلى 0.016Ω فقط عند تردد تبديل 100kHz، لذا يصبح مساراً شبه مثالي لتفريغ ضوضاء التبديل.",
      "en": "A 100µF capacitor exhibits ~15.9Ω reactance at 100Hz, dropping to ~0.016Ω at 100kHz — acting as an effective short-circuit path for high-frequency switching noise."
    },
    "application": {
      "ar": "عند قياس خرج عاكس موجة معدلة (Modified Sine) أو إشارة تحكم محرك VFD، ستعطيك أجهزة القياس العادية (Average-responding) قراءة خاطئة تماماً؛ يجب استخدام جهاز True-RMS أو راسم الإشارة.",
      "en": "Average-responding multimeters misread modified-sine inverters and PWM motor drives; always rely on True-RMS meters or oscilloscopes."
    },
    "checklist": [
      {
        "ar": "استخدم اقتران AC Coupling بالراسم عند فحص تموج صغير فوق جهد مستمر كبير.",
        "en": "Switch the scope channel to AC coupling to zoom into millivolt ripple on DC rails."
      },
      {
        "ar": "عاير مجس 10× بالموصل المرجعي للراسم قبل قياس أي إشارة مربعة.",
        "en": "Compensate 10× scope probe capacitance against the calibration square wave first."
      }
    ],
    "mistakes": [
      {
        "ar": "استخدام مكثف بجهد 250VDC على شبكة 230VAC مقوّمة يؤدي لانفجاره فوراً لأن جهد الذروة يتجاوز 320V.",
        "en": "Installing a 250VDC electrolytic on rectified 230VAC mains causes violent failure above 320V peak."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما جهد الذروة التقريبي لموجة جيبية بقيمة فعالة 230V RMS؟",
          "en": "Approximate peak voltage of a 230V RMS sine wave?"
        },
        "options": [
          {
            "ar": "230V",
            "en": "230V"
          },
          {
            "ar": "325V",
            "en": "325V"
          },
          {
            "ar": "460V",
            "en": "460V"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-boylestad"
    ],
    "relatedComponents": [
      "cmp-capacitor",
      "cmp-inductor"
    ],
    "gallery": [
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "مراقبة الإشارة الدورية وترددها وزمن التشغيل على شاشة راسم الإشارة.",
          "en": "Inspecting periodic pulse amplitude, period, and duty cycle on a DSO."
        }
      },
      {
        "src": "./assets/images/cmp-capacitors.jpg",
        "caption": {
          "ar": "أنواع المكثفات المسؤولة عن التنعيم والترشيح حسب تردد الإشارة.",
          "en": "Electrolytic, film, and MLCC capacitor families tuned for AC/DC filtering."
        }
      },
      {
        "src": "./assets/images/cmp-inductors.jpg",
        "caption": {
          "ar": "الملفات والمحثات تمنع التغير المفاجئ في التيار وتكبت الضوضاء عالية التردد.",
          "en": "Inductors and common-mode chokes suppressing high-frequency AC ripple."
        }
      }
    ]
  },
  {
    "id": "les-analog-digital",
    "domain": "fundamentals",
    "level": "intermediate",
    "durationMin": 30,
    "title": {
      "ar": "الإلكترونيات التناظرية والرقمية والمكبرات والبوابات",
      "en": "Analog vs Digital Electronics, Op-Amps & Logic"
    },
    "image": "./assets/images/audio-amp-pcb.jpg",
    "imageCaption": {
      "ar": "لوحة مضخم صوت تناظري Class AB توضح ترانزستورات القدرة المتماثلة، مكثفات التنعيم الرئيسية، وملفات الخرج وريليه الحماية.",
      "en": "Class AB stereo audio power amplifier board highlighting matched output pairs, dual filter capacitors, copper coils, and protection relay."
    },
    "objectives": [
      {
        "ar": "فهم العتبات المنطقية (VIH / VIL) ومقارنتها بالإشارات التناظرية المستمرة.",
        "en": "Distinguish continuous analog domains from binary logic threshold families."
      },
      {
        "ar": "حساب الكسب وتشخيص أعطال المضخمات العملياتية (Op-Amp) تحت التغذية الراجعة السالبة.",
        "en": "Calculate and troubleshoot closed-loop non-inverting/inverting op-amp stages."
      }
    ],
    "content": [
      {
        "ar": "تتعامل الدوائر التناظرية مع قيم متصلة مثل الصوت وحرارة الحساس وتيار الحمل، وهي حساسة للغاية للضوضاء والتشويه والانحراف الحراري. أما الدوائر الرقمية فتعمل بحالتين واضحتين (LOW=0 وHIGH=1) وتستخدم هوامش ضوضاء محددة في ورقة البيانات.",
        "en": "Analog circuits process continuous signals (audio, sensor voltages, current loops) sensitive to noise and linearity. Digital logic relies on discrete LOW/HIGH threshold bands with engineered noise margins."
      },
      {
        "ar": "المبدأ الذهبي للمضخم العملياتي (Op-Amp) عند وجود تغذية راجعة سالبة: يعمل الخرج تلقائياً حتى يتساوى جهدا المدخلين V+ ≈ V− ولا يسحب المدخلان تياراً يذكَر. إذا قست فرقاً كبيراً بينهما فهذا دليل عملي على تشبّع المضخم أو تلف التغذية أو قطع في مقاومة التغذية الراجعة.",
        "en": "Under negative feedback, a healthy linear op-amp forces V+ ≈ V− with negligible input current. A large persistent differential between V+ and V− reveals rail saturation, missing supply, or an open feedback resistor."
      },
      {
        "ar": "في تشخيص الإشارات الرقمية (I2C، SPI، UART): تحقق من جهد التغذية ومستوى المنطق (1.8V / 3.3V / 5V) ومقاومات الرفع (Pull-up) أولاً. وجود خط I2C مقيد عند الصفر (0V) يمنع كامل الشبكة من التواصل ويجمد الجهاز.",
        "en": "When diagnosing serial buses (I2C, SPI, UART), verify supply rails, pull-up resistors, and logic voltage compatibility (1.8V / 3.3V / 5V) first. A single shorted SDA/SCL device pulls the whole bus dead."
      }
    ],
    "formula": "Non-Inverting: Av = 1 + (Rf / Rin)   |   Inverting: Av = −(Rf / Rin)",
    "example": {
      "ar": "مضخم غير عاكس مع Rf = 9.1kΩ وRin = 1kΩ يعطي كسباً قدره 10.1×. إذا دخلت إشارة 0.2Vpp سيخرج 2.02Vpp بشرط أن يكون جهد التغذية أعلى من ذلك بهامش كافٍ.",
      "en": "A non-inverting stage with Rf = 9.1kΩ and Rin = 1kΩ yields Av = 10.1×; a 0.2Vpp input produces ~2.02Vpp provided supply headroom allows."
    },
    "application": {
      "ar": "صيانة مكبرات الصوت، دوائر استشعار التيار في الشواحن، وتشخيص خطوط الاتصال الرقمية على اللوحات الأم.",
      "en": "Audio servicing, charger current-sense conditioning, and embedded digital bus troubleshooting."
    },
    "checklist": [
      {
        "ar": "قس جهود ±V على المضخم العملياتي قبل فحص أي إشارة.",
        "en": "Measure dual ±V rails on op-amps before tracing signal waveforms."
      },
      {
        "ar": "تأكد من وجود جهد 0V تقريباً (DC Offset < 50mV) عند خرج مكبرات الصوت قبل ريليه الحماية.",
        "en": "Verify amplifier DC offset (< 50mV typ.) before connecting speakers or closing protection relays."
      }
    ],
    "mistakes": [
      {
        "ar": "ربط إشارة منطقية 5V مباشرة بمدخل متحكم 3.3V أو ذاكرة 1.8V يتلف بوابات الحماية الداخلية.",
        "en": "Driving a 1.8V or 3.3V logic pin directly from 5V damages internal ESD clamp diodes."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "أي بوابة منطقية يكون خرجها 1 فقط عندما يختلف المدخلان؟",
          "en": "Which logic gate outputs HIGH only when its two inputs differ?"
        },
        "options": [
          {
            "ar": "AND",
            "en": "AND"
          },
          {
            "ar": "XOR",
            "en": "XOR"
          },
          {
            "ar": "NAND",
            "en": "NAND"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-horowitz"
    ],
    "relatedComponents": [
      "cmp-opamp",
      "cmp-logic-ic",
      "cmp-bjt",
      "cmp-mcu"
    ],
    "gallery": [
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "مرحلة مضخم صوت تناظرية Class AB توضح الترانزستورات المتماثلة والتنعيم الثنائي.",
          "en": "Class AB stereo audio amplifier showing complementary output pairs."
        }
      },
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "مقارنة شرائح المضخم العملياتي DIP-8/SOIC-8 مع الدوائر المنطقية الرقمية.",
          "en": "DIP-8/SOIC-8 op-amp packages beside DIP-14/16 CMOS/TTL logic ICs."
        }
      },
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "متحكم دقيق LQFP وشرائح ذاكرة SPI وكريستالات التوقيت الرقمية.",
          "en": "Modern LQFP microcontroller, serial flash memory, and crystal clocks."
        }
      }
    ]
  },
  {
    "id": "les-circuit-analysis",
    "domain": "fundamentals",
    "level": "advanced",
    "durationMin": 34,
    "title": {
      "ar": "منهجية تحليل الدوائر وتتبع الأعطال على مستوى اللوحة",
      "en": "Systematic Board-Level Circuit Analysis & Tracing"
    },
    "image": "./assets/images/microscope-smd.jpg",
    "imageCaption": {
      "ar": "فحص ومعالجة شريحة QFN دقيقة تحت المجهر المجسّم باستخدام شريط سحب القصدير وملقط مضاد للكهرباء الساكنة.",
      "en": "Fine-pitch QFN inspection and copper wick pad preparation under a stereo microscope."
    },
    "objectives": [
      {
        "ar": "تقسيم أي لوحة مجهولة إلى كتل وظيفية واضحة لتسريع حصر العطل.",
        "en": "Segment unfamiliar PCBs into Input → Protection → Conversion → Control → Output blocks."
      },
      {
        "ar": "تطبيق منهجية البوابات الأربع (بصري ← ممانعة ← جهود DC ← موجات) دون استبدال عشوائي.",
        "en": "Apply the non-destructive 4-gate diagnostic protocol instead of shotgun part swapping."
      }
    ],
    "content": [
      {
        "ar": "البوابة الأولى — الفحص البصري تحت المجهر: ابحث عن آثار سوائل وأكسدة خضراء/بيضاء، مكثفات منتفخة، مقاومات محترقة، شقوق لحام حول الموصلات الثقيلة، أو ثقوب صغيرة فوق شرائح PMIC وPWM. كثير من الأعطال تُكتشف في أول 60 ثانية بالعين الخبيرة.",
        "en": "Gate 1 — Visual microscope sweep: inspect for liquid corrosion, domed caps, cracked solder joints on heavy connectors, or pin-hole burn craters on PMIC/PWM packages."
      },
      {
        "ar": "البوابة الثانية — خريطة الممانعة (دون طاقة!): باستخدام الأوميتر أو وضع الدايود، امسح جميع ملفات Buck الرئيسية ومدخل القدرة. هذه الخطوة تحميك من تغذية لوحة تحتوي قصراً حرجاً قد يحرق مساراتها الداخلية.",
        "en": "Gate 2 — Unpowered impedance sweep: measure resistance/diode-mode to ground on main rails and every Buck inductor coil before ever energizing a suspect board."
      },
      {
        "ar": "البوابة الثالثة — التغذية المتحكم بها وسحب التيار: عند غياب قصر مباشر، غذِّ اللوحة عبر مزود مخبري محدد التيار وراقب السحب في وضع الاستعداد ثم بعد ضغطة زر التشغيل. قراءة التيار تحكي بدقة في أي مرحلة توقف تسلسل الإقلاع.",
        "en": "Gate 3 — Current-limited DC bring-up: log idle standby draw and boot-press current profile on a bench PSU to pinpoint exactly which power sequence stage stalled."
      },
      {
        "ar": "البوابة الرابعة — الإشارات الديناميكية: عند ثبات جميع خطوط DC دون إقلاع، انتقل إلى راسم الإشارة ومحلل المنطق لفحص تحرير Reset، ذبذبة الكريستالة، ونشاط ناقل SPI BIOS.",
        "en": "Gate 4 — Dynamic waveforms: when all DC rails check nominal yet boot fails, inspect Reset release, crystal oscillation, and SPI BIOS bus activity via DSO or logic analyzer."
      }
    ],
    "formula": "Visual → Impedance → Current-Limited DC → Dynamic Waveforms",
    "example": {
      "ar": "مثال ميداني: لوحة لابتوب تسحب 0.00A ولا تضيء LED الشحن. قياس ممانعة خط B+ كشف 0.6Ω على الأرضي (قصر صريح). بحقن 1V بحد تيار 2A مع مراقبة بالكاميرا الحرارية ظهر مكثف سيراميكي MLCC وحيد متوهجاً بالحرارة دون المساس بأي شريحة أخرى.",
      "en": "Field example: Dead laptop pulling 0.00A. B+ read 0.6Ω to ground. Injecting 1V limited to 2A revealed a single glowing MLCC decoupling cap via thermal imaging — saving hours of blind rework."
    },
    "application": {
      "ar": "تُطبق هذه المنهجية على اللوحات الأم، الهواتف، الشاشات، الطابعات، واللوحات الصناعية حتى عند غياب المخطط الرسمي.",
      "en": "Applies universally across laptops, phones, TVs, printers, and industrial boards even without factory schematics."
    },
    "checklist": [
      {
        "ar": "دوّن قراءاتك في دفتر الملاحظات المدمج داخل التطبيق لبناء قاعدة مرجعية خاصة بك.",
        "en": "Record diode-mode baselines inside the integrated Lab Notebook for repeat models."
      },
      {
        "ar": "لا ترفع أي شريحة بالهواء الساخن قبل استبعاد قصر المكثفات المحيطة بها.",
        "en": "Rule out surrounding shorted capacitors before removing suspect QFN/BGA chips."
      }
    ],
    "mistakes": [
      {
        "ar": "حقن جهد أعلى من جهد الخط المستهدف (مثل حقن 19V على خط CPU ذي 1V) يدمّر المعالج فوراً.",
        "en": "Injecting excessive voltage into low-voltage core rails permanently destroys the SoC/CPU."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما الخطوة الأولى الموصى بها عند استلام لوحة بها أثر احتراق ومصهر مفجّر؟",
          "en": "First step upon receiving a board with a blown fuse?"
        },
        "options": [
          {
            "ar": "تبديل المصهر والتجربة فوراً",
            "en": "Replace fuse and power up immediately"
          },
          {
            "ar": "فحص بصري وقياس القصر خلف المصهر دون طاقة",
            "en": "Inspect visually and check downstream shorts unpowered"
          },
          {
            "ar": "إزالة المعالج",
            "en": "Remove the CPU immediately"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-horowitz",
      "ref-ipc-a610"
    ],
    "relatedComponents": [
      "cmp-pmic",
      "cmp-mosfet"
    ],
    "gallery": [
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "البوابة الأولى: فحص بصري دقيق تحت المجهر المجسم قبل توصيل الطاقة.",
          "en": "Gate 1: Detailed microscope sweep before ever energizing a suspect PCB."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "معالجة الشرائح السطحية الدقيقة باستخدام الهواء الساخن وشريط Kapton.",
          "en": "Precision QFN rework masked with heat-resistant amber Kapton tape."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "توثيق الأعطال البصرية: مكثف منتفخ ومسرب وMOSFET متصدع بجانب بدائل سليمة.",
          "en": "Visual fault signature comparison: damaged caps and FETs vs healthy parts."
        }
      }
    ]
  },
  {
    "id": "les-linear-psu",
    "domain": "power",
    "level": "beginner",
    "durationMin": 26,
    "title": {
      "ar": "مزودات الطاقة الخطية AC-DC والتقويم والتنعيم",
      "en": "Linear Power Supplies, Rectification & Filtering"
    },
    "image": "./assets/images/audio-amp-pcb.jpg",
    "imageCaption": {
      "ar": "مثال حقيقي لتغذية خطية متماثلة بقدرة عالية: مكثفا تنعيم كبيران يزودان مرحلة التضخيم بجهد مستمر منخفض الضوضاء.",
      "en": "High-current dual linear supply filtering stage using twin large electrolytic reservoirs for ultra-low audio noise."
    },
    "objectives": [
      {
        "ar": "تتبع مسار الطاقة الكامل: محول ← قنطرة تقويم ← مكثف تنعيم ← منظم خطي.",
        "en": "Trace energy conversion from AC transformer to regulated DC output."
      },
      {
        "ar": "حساب جهد الذروة وجهد التموج Vr(pp) والقدرة المبددة في المنظم.",
        "en": "Compute peak voltage, ripple amplitude, and linear regulator heat loss."
      }
    ],
    "content": [
      {
        "ar": "تبدأ الدائرة الخطية بمحول حديدي ثقيل (50/60Hz) يخفض جهد الشبكة ويعزل المستخدم كهربائياً، تليه قنطرة من 4 دايودات تحوّل التيار المتردد إلى نبضات موجبة متتالية بتردد مضاعف (100Hz أو 120Hz).",
        "en": "A 50/60Hz iron-core transformer steps voltage down and provides galvanic isolation. Four diodes in a bridge convert AC into pulsating DC at double line frequency (100/120 Hz)."
      },
      {
        "ar": "يقوم مكثف التنعيم الكبير بتخزين القمم وتفريغها بين النبضات؛ ومع ذلك يبقى تموج صغير يقدّر بالمعادلة Vr(pp) ≈ Iload / (2 × f × C). كلما ارتفع التيار أو جفّ المكثف (انخفضت سعته)، زاد التموج وبدأ يظهر طنين في الصوت أو إعادة تشغيل.",
        "en": "The bulk filter capacitor holds energy between peaks; residual ripple obeys Vr(pp) ≈ I / (2fC). Higher load or dried-out capacitance increases ripple, causing audible hum or regulator dropout."
      },
      {
        "ar": "يعمل المنظم الخطي (مثل عائلات 78xx أو LDO) كمقاومة متغيرة ذكية تمتص فرق الجهد الزائد وتحوّله كحرارة: Ploss = (Vin − Vout) × Iload. لذلك تتطلب المبردات المعدنية الضخمة عند التيارات العالية.",
        "en": "Linear regulators act as active series pass elements dissipating Ploss = (Vin − Vout) × Iload purely as heat — clean and quiet, but inefficient for large drop ratios."
      }
    ],
    "formula": "Vdc(pk) ≈ Vrms√2 − 1.4V   |   Vr(pp) ≈ I / (2fC)   |   Ploss = (Vin−Vout)×I",
    "example": {
      "ar": "مثال: محول ثانوي 12VAC بتيار حمل 1A ومكثف تنعيم 4700µF على 50Hz. جهد الذروة ≈ 16.97 − 1.4 = 15.57V. التموج Vr(pp) ≈ 1 / (100 × 0.0047) ≈ 2.13Vpp. أدنى جهد يدخل المنظم = 13.44V (كافٍ لمنظم 12V منخفض السقوط أو 9V قياسي).",
      "en": "Worked example: 12VAC secondary, 1A load, 4700µF cap at 50Hz → Vpk ≈ 15.6V, ripple ≈ 2.13Vpp, valley ≈ 13.4V — adequate headroom for a 9V standard regulator."
    },
    "application": {
      "ar": "مزودات المختبرات الدقيقة، أجهزة الصوت عالية النقاء، ودوائر الحساسات منخفضة الضوضاء.",
      "en": "Lab bench supplies, high-fidelity audio rails, and sensitive analog sensor references."
    },
    "checklist": [
      {
        "ar": "تحقق من أن جهد قاع التموج (Vvalley) أعلى من Vout + Vdropout للمنظم عند أقصى حمل.",
        "en": "Ensure ripple valley stays above Vout + Vdropout under maximum load."
      },
      {
        "ar": "افحص دائماً كل دايود في قنطرة التقويم بوضع الدايود عند احتراق المصهر الثانوي.",
        "en": "Test all 4 bridge diodes individually whenever a secondary fuse blows."
      }
    ],
    "mistakes": [
      {
        "ar": "نسيان وضع مكثفات الاستقرار الصغيرة (Decoupling) على دخل وخرج المنظم يسبب تذبذباً غير مرئي يدمر الدائرة.",
        "en": "Omitting local input/output stability capacitors can cause linear regulators to oscillate."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "لماذا تقل كفاءة المنظم الخطي عند فرق جهد كبير بين الدخل والخرج؟",
          "en": "Why is a linear regulator inefficient at large Vin − Vout?"
        },
        "options": [
          {
            "ar": "لأنه يحوّل فرق الجهد كحرارة",
            "en": "Because excess voltage is burned directly as heat"
          },
          {
            "ar": "لأنه يعمل بتردد عالٍ",
            "en": "Because of high switching frequency"
          },
          {
            "ar": "لوجود محول فرت",
            "en": "Because of ferrite core loss"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-horowitz",
      "ref-erickson"
    ],
    "relatedComponents": [
      "cmp-transformer",
      "cmp-diode",
      "cmp-capacitor",
      "cmp-regulator"
    ],
    "gallery": [
      {
        "src": "./assets/images/cmp-transformers-opto.jpg",
        "caption": {
          "ar": "محول حديدي 50/60Hz لخفض الجهد والعزل الكهربائي قبل قنطرة التقويم.",
          "en": "50/60Hz iron-core step-down transformer providing mains isolation."
        }
      },
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "مكثفات تنعيم كبيرة لتغذية دوائر الصوت التناظرية منخفضة الضوضاء.",
          "en": "Large dual filter capacitors feeding low-noise linear audio stages."
        }
      },
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "منظمات جهد خطية TO-220 وLDO تثبت الجهد عند الخرج مع تبديد الحرارة.",
          "en": "TO-220 linear regulators and SOT-223 LDOs used on regulated rails."
        }
      }
    ]
  },
  {
    "id": "les-smps-flyback",
    "domain": "power",
    "level": "intermediate",
    "durationMin": 36,
    "title": {
      "ar": "مزودات التبديل SMPS وطوبولوجيا Flyback المعزولة",
      "en": "SMPS Architecture & Isolated Flyback Topology"
    },
    "image": "./assets/images/smps-board.jpg",
    "imageCaption": {
      "ar": "صورة علوية حقيقية لمزود SMPS: قنطرة التقويم والمكثف الرئيسي (الجانب الساخن يساراً)، المحول الفرت الأصفر والعازل الضوئي (خط العزل)، ودايودات شوتكي ومكثفات الخرج (الجانب البارد يميناً).",
      "en": "Top-down real SMPS PCB clearly showing primary hot side (left), isolation transformer & optocoupler barrier (center), and secondary Schottky outputs (right)."
    },
    "objectives": [
      {
        "ar": "التمييز البصري والكهربائي القاطع بين الأرضي الساخن (Hot) والأرضي البارد المعزول (Cold).",
        "en": "Identify the primary (mains-live hot) vs secondary (isolated cold) boundary visually on any SMPS PCB."
      },
      {
        "ar": "فهم مراحل التشغيل: التقويم الأولي ← البدء Startup ← التبديل ← حلقة العازل الضوئي.",
        "en": "Trace startup, switching, snubber clamping, and optocoupler feedback loops."
      }
    ],
    "content": [
      {
        "ar": "تبدأ لوحة SMPS بمرحلة الحماية والتصفية (مصهر ← NTC لتيار الاندفاع ← MOV ضد الصواعق ← مرشح EMI)، ثم قنطرة تقويم ومكثف رئيسي يرفع الجهد المستمر إلى ~310–325VDC (على شبكة 230VAC دون PFC). هذا القسم كله متصل مباشرة بكهرباء المنزل!",
        "en": "SMPS front-ends stage Fuse → NTC → MOV → EMI filter → bridge rectifier → bulk cap (~310–325VDC on 230VAC non-PFC). This entire primary side is non-isolated mains live!"
      },
      {
        "ar": "يقطّع مفتاح MOSFET هذا الجهد العالي بتردد 40–130kHz عبر قلب محول فرت صغير الحجم. أثناء ON تُخزن الطاقة مغناطيسياً في الفجوة الهوائية للمحول؛ وأثناء OFF تنتقل للجانب الثانوي المعزول لتقوّمها دايودات فائقة السرعة/شوتكي.",
        "en": "The primary MOSFET chops HV DC at 40–130 kHz. During ON time energy stores in the transformer gap; during OFF time it releases across the isolated secondary winding into Schottky rectifiers."
      },
      {
        "ar": "تتحكم حلقة التغذية الراجعة في ثبات الجهد: مرجع جهد في الخرج (مثل عائلة TL431) يراقب الجهد ويشغل LED داخل العازل الضوئي (Optocoupler) الذي يرسل إشارة لمتحكم PWM لتعديل عرض النبضة دون أي تماس سلكي بين الجانبين.",
        "en": "Regulation crosses the dielectric barrier optically: a secondary shunt reference senses output voltage and modulates an optocoupler LED, informing the primary PWM controller to trim duty cycle."
      },
      {
        "ar": "تحذير تشخيصي حاسم: عند انفجار MOSFET الرئيسي غالباً ما يمر الجهد العالي عبر البوابة ويدمر مقاومة البوابة ومقاومة استشعار التيار وشريحة PWM نفسها؛ كما أن توصيل مشبك أرضي راسم الإشارة العادي بالجانب الساخن يحدث قصراً فورياً.",
        "en": "Critical bench hazard: a shorted primary MOSFET frequently cascades backward into the gate resistor, current-sense resistor, and PWM IC. Never attach an earth-grounded scope probe clip to primary nodes."
      }
    ],
    "formula": "V_bus ≈ √2 × V_ac (non-PFC)   |   η = P_out / P_in (typ. 80–90%)",
    "example": {
      "ar": "مثال: شاحن لابتوب يرمش جهد خرجه أو يتأرجح جهد Vcc على متحكم PWM بين 10V و15V (وضع Hiccup). الأسباب الأكثر ترجيحاً: مكثف تغذية Vcc المساعد جاف/مرتفع ESR، أو قصر جزئي في خرج الشاحن.",
      "en": "Worked example: Hiccup cycling on PWM IC Vcc (bouncing between UVLO thresholds) commonly indicates a dried auxiliary Vcc capacitor or an overloaded/shorted secondary rail."
    },
    "application": {
      "ar": "شواحن اللابتوب والهواتف، مزودات التلفاز، الطابعات، الشاشات، وأجهزة الشبكات الصناعية.",
      "en": "Adapters, smart TV boards, desktop PSUs, printers, and 24V industrial DIN supplies."
    },
    "checklist": [
      {
        "ar": "فرّغ المكثف الرئيسي الكبير بمقاومة تفريغ (مثلاً 10kΩ/5W) وتحقق بالأفوميتر من وصول الجهد لأقل من 5V.",
        "en": "Bleed the primary bulk cap via a discharge resistor and confirm < 5VDC by meter."
      },
      {
        "ar": "قبل تشغيل مزود أُصلح حديثاً، افحص عدم وجود قصر في الدخل والخرج واستعمل حماية تيار متسلسلة.",
        "en": "Verify both primary and secondary impedance before first power-up with series current limiting."
      }
    ],
    "mistakes": [
      {
        "ar": "استبدال مكثفات خرج SMPS بمكثفات عادية 85°C بدلاً من Low-ESR 105°C يسبب تلفها مجدداً خلال أشهر قليلة.",
        "en": "Replacing Low-ESR 105°C secondary caps with general-purpose 85°C parts leads to rapid repeat failure."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما العنصر الذي ينقل إشارة التنظيم عبر حاجز العزل في Flyback؟",
          "en": "Which component carries the feedback signal across the isolation barrier?"
        },
        "options": [
          {
            "ar": "المقاومة المتغيرة",
            "en": "Potentiometer"
          },
          {
            "ar": "العازل الضوئي Optocoupler",
            "en": "Optocoupler"
          },
          {
            "ar": "المصهر الحراري",
            "en": "Thermal fuse"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-erickson"
    ],
    "relatedComponents": [
      "cmp-mosfet",
      "cmp-transformer",
      "cmp-optocoupler",
      "cmp-pwm",
      "cmp-capacitor"
    ],
    "gallery": [
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "توزيع لوحة SMPS الكامل: الدخل الساخن، خط العزل، وخرج شوتكي البارد.",
          "en": "Real SMPS PCB architecture: hot primary, isolation gap, and cold secondary."
        }
      },
      {
        "src": "./assets/images/cmp-transformers-opto.jpg",
        "caption": {
          "ar": "محول فرت عالي التردد وعوازل ضوئية DIP-4/SMD-4 لنقل التغذية الراجعة.",
          "en": "Ferrite SMPS transformer paired with optocouplers for isolated feedback."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "تدهور مكثفات الخرج الكيميائية أحد أكثر أسباب التموج وإعادة التشغيل.",
          "en": "Dried/bulging output electrolytics causing SMPS ripple and hiccup faults."
        }
      }
    ]
  },
  {
    "id": "les-dcdc-buck-boost",
    "domain": "power",
    "level": "intermediate",
    "durationMin": 32,
    "title": {
      "ar": "محولات DC-DC: Buck وBoost وBuck-Boost والقناطر",
      "en": "DC-DC Topologies: Buck, Boost, Buck-Boost & Bridges"
    },
    "image": "./assets/images/dcdc-buck-module.jpg",
    "imageCaption": {
      "ar": "دائرة تنظيم DC-DC Buck متعددة الأطوار: ملفات قدرة محجوبة SMD، مكثفات بوليمر صلب Low-ESR، ومتحكم PWM بعبوة QFN مع فتحات تبريد نحاسية.",
      "en": "Multi-phase DC-DC Buck stage featuring shielded SMD inductors, solid polymer capacitors, QFN PWM controller, and thermal via arrays."
    },
    "objectives": [
      {
        "ar": "حساب دورة العمل المثالية وتقدير قيمة الملف المطلوب لمحولات Buck وBoost.",
        "en": "Compute ideal duty cycle and target inductance for Buck and Boost converters."
      },
      {
        "ar": "التمييز بين التبديل غير المتزامن (Schottky) والمتزامن (Low-Side MOSFET) عالي الكفاءة.",
        "en": "Contrast asynchronous Schottky-diode stages against synchronous dual-MOSFET designs."
      }
    ],
    "content": [
      {
        "ar": "يعمل محول Buck الخافض بتوصيل الجهد الأعلى عبر مفتاح PWM ثم ملف ومكثف يحولان النبضات إلى جهد مستمر نقي يساوي تقريباً Vout = D × Vin. تُستخدم دوائر Buck المتعددة الأطوار (Multi-Phase) في اللوحات الأم لتغذية المعالجات بتيارات ضخمة قد تتجاوز 100A عند جهود ~1V.",
        "en": "Buck converters chop Vin across a switch into an LC filter producing Vout ≈ D × Vin. Multi-phase VRMs interleave parallel Buck phases to supply high CPU currents cleanly with minimal ripple."
      },
      {
        "ar": "محول Boost الرافع يعكس الترتيب ليخزن التيار في الملف أولاً ثم يحرره مجموعاً مع جهد الدخل ليعطي Vout = Vin / (1 − D). يُستخدم بكثافة في محركات الإضاءة الخلفية لشاشات LED ومرحلة PFC في التلفاز ورفع جهد البطاريات.",
        "en": "Boost converters store current in the input inductor and discharge it in series with Vin toward the output (Vout ≈ Vin / (1 − D)) — ubiquitous in LED backlight drivers and active PFC."
      },
      {
        "ar": "في القدرات العالية جداً (مثل عاكسات الطاقة ومزودات الخوادم) يُستغنى عن Flyback وتُعتمد طوبولوجيات Forward وHalf-Bridge وFull-Bridge لأنها تستغل القلب المغناطيسي في اتجاهين وتخفض ذروة التيار والإجهاد على المفاتيح.",
        "en": "Higher-wattage systems transition to Forward, Half-Bridge, and Full-Bridge topologies for superior transformer utilization and dramatically reduced peak switch stress."
      }
    ],
    "formula": "Buck: D = Vout / Vin   |   Boost: D = 1 − (Vin / Vout)   |   L ≈ ΔV·D / (ΔI·f_sw)",
    "example": {
      "ar": "مثال: تصميم مرحلة خفض 12V → 5V بتيار 2A وتردد تبديل 100kHz وتموج تيار مستهدف 30% (ΔI = 0.6A): دورة العمل D = 5/12 = 41.7%، والملف L ≈ (7 × 0.417) / (0.6 × 100000) ≈ 48.6µH (اختر ملفاً قياسياً 47µH بتيار تشبع Isat ≥ 3A).",
      "en": "Worked example: 12V → 5V at 2A, 100kHz, 30% ripple (0.6A) gives D = 41.7% and L ≈ 48.6µH → select a shielded 47µH inductor with Isat ≥ 3A."
    },
    "application": {
      "ar": "اللوحات الأم، دوائر شحن الهواتف السريعة USB-PD، إضاءة الشاشات، ووحدات الطاقة الشمسية MPPT.",
      "en": "Motherboard VRMs, USB-PD chargers, display LED drivers, and MPPT solar charge controllers."
    },
    "checklist": [
      {
        "ar": "تحقق من عدم وجود قصر في MOSFET العلوي قبل التشغيل حتى لا يصل Vin مباشرة لخط المعالج.",
        "en": "Check high-side Buck MOSFET for shorts before powering on to protect low-voltage loads."
      },
      {
        "ar": "تأكد من سلامة مكثفات البوليمر/السيراميك على الخرج لتفادي التذبذب الحراري والتموج.",
        "en": "Inspect output solid polymer and MLCC banks when ripple or instability appears."
      }
    ],
    "mistakes": [
      {
        "ar": "استبدال ملف قدرة محجوب بملف ذي تيار تشبع منخفض يؤدي لتشبعه وسخونته الشديدة وانفجار المفتاح.",
        "en": "Swapping in an undersized inductor saturates the core, causing current spikes and switch failure."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "في محول Boost مثالي لرفع 12V إلى 24V، ما قيمة دورة العمل D؟",
          "en": "Ideal duty cycle D for a Boost converter stepping 12V to 24V?"
        },
        "options": [
          {
            "ar": "25%",
            "en": "25%"
          },
          {
            "ar": "50%",
            "en": "50%"
          },
          {
            "ar": "75%",
            "en": "75%"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-erickson"
    ],
    "relatedComponents": [
      "cmp-mosfet",
      "cmp-inductor",
      "cmp-diode",
      "cmp-capacitor"
    ],
    "gallery": [
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "وحدة تنظيم DC-DC Buck متعددة الأطوار مع ملفات محجوبة ومكثفات بوليمر.",
          "en": "Multi-phase Buck converter stage with shielded inductors and solid caps."
        }
      },
      {
        "src": "./assets/images/cmp-inductors.jpg",
        "caption": {
          "ar": "ملفات قدرة SMD وحلقية تختار حسب قيمة الحث وتيار التشبع Isat.",
          "en": "Shielded SMD and toroidal inductors sized by L and saturation current Isat."
        }
      },
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح Power MOSFET سريعة التبديل لرفع كفاءة التحويل فوق 90%.",
          "en": "Low-RDS(on) power MOSFETs driving synchronous switching efficiency."
        }
      }
    ]
  },
  {
    "id": "les-pfc-pwm",
    "domain": "power",
    "level": "advanced",
    "durationMin": 28,
    "title": {
      "ar": "تصحيح معامل القدرة PFC والتحكم بنبضات PWM",
      "en": "Active PFC & PWM Switching Control"
    },
    "image": "./assets/images/pcb-mosfet.jpg",
    "imageCaption": {
      "ar": "مفاتيح قدرة MOSFET مثبتة على مشتت حراري من الألمنيوم بجوار ملف حلقي نحاسي ومكثفات Low-ESR في مرحلة تحويل قدرة.",
      "en": "Power MOSFET switching stage mounted on an aluminum heatsink beside a copper toroidal inductor and Low-ESR capacitors."
    },
    "objectives": [
      {
        "ar": "تفسير قراءة ~385–400VDC على المكثف الرئيسي كدليل مباشر على عمل PFC.",
        "en": "Use the ~385–400VDC bulk bus benchmark to verify active PFC operation."
      },
      {
        "ar": "فهم العلاقة بين زمن التشغيل ton والتردد ودورة العمل Duty Cycle.",
        "en": "Analyze PWM frequency, pulse width, and duty cycle on an oscilloscope."
      }
    ],
    "content": [
      {
        "ar": "بدون PFC تسحب مزودات الطاقة تيارها على شكل نبضات حادة ضيقة عند قمم الموجة الجيبية، ما يرفع التوافقيات والتشوه في الشبكة الكهربائية. تعمل مرحلة Active PFC (غالباً محول Boost قبل المزود الرئيسي) على تشكيل سحب التيار ليصبح جيبياً مطابقاً لطور الجهد وفق معايير مثل IEEE 519.",
        "en": "Uncompensated rectifiers pull narrow current spikes at AC peaks, increasing harmonics. Active PFC (typically a Boost pre-regulator) shapes current sinusoidally in phase with line voltage."
      },
      {
        "ar": "لذلك عندما يكون تلفاز أو مزود ATX في وضع الاستعداد تقيس قرابة ~310–325VDC (على 230VAC). وبمجرد إعطاء أمر التشغيل (PS_ON) يرتفع جهد المكثف الكبير إلى قرابة ~380–400VDC! إن بقي عند 310V فهذا مؤشر مباشر على توقف مرحلة PFC.",
        "en": "Diagnostic cue on 230VAC active-PFC supplies: standby measures ~310–325VDC; asserting PS_ON boosts the bulk cap to ~380–400VDC. Staying flat at ~310V signals an inactive PFC stage."
      }
    ],
    "formula": "PF = P / S   |   D = ton / (ton + toff)   |   V_pfc ≈ 380–400VDC (typ.)",
    "example": {
      "ar": "مثال: إشارة PWM بتردد 100kHz لها زمن دوري T = 10µs. إذا كانت دورة العمل 30% فهذا يعني أن المفتاح يظل مغلقاً (موصلاً) مدة ton = 3µs ومفتوحاً مدة toff = 7µs في كل دورة.",
      "en": "Worked example: 100kHz PWM has T = 10µs. At 30% duty cycle, ton = 3µs and toff = 7µs per switching cycle."
    },
    "application": {
      "ar": "تشخيص مزودات التلفاز الكبيرة، خوادم البيانات، مزودات ATX، وشواحن المركبات الكهربائية.",
      "en": "High-wattage TV power boards, server PSUs, ATX supplies, and industrial chargers."
    },
    "checklist": [
      {
        "ar": "التزم بأقصى درجات الحذر عند قياس مكثف PFC — جهد ~400VDC ذو طاقة عالية جداً.",
        "en": "Exercise extreme HV caution around ~400VDC PFC bulk capacitors."
      },
      {
        "ar": "افحص مقاومات الاستشعار عالية القيمة (MΩ) في مسار تغذية PFC الراجعة إذا لم يرفع الجهد.",
        "en": "Inspect high-value MΩ feedback divider resistors if PFC fails to reach boost voltage."
      }
    ],
    "mistakes": [
      {
        "ar": "تركيب مقاومة عادية بدل مقاومة دقة 1% في مقسم تغذية PFC الراجعة يؤدي لاختلال جهد الناقل أو تفعيل OVP.",
        "en": "Substituting drifted/low-precision resistors in PFC feedback dividers skews the HV DC bus."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ماذا يعني قياس ~385VDC على المكثف الرئيسي في تلفاز 230VAC عند تشغيله؟",
          "en": "What does ~385VDC across the main bulk cap indicate on a running 230VAC active-PFC TV?"
        },
        "options": [
          {
            "ar": "مرحلة PFC تعمل بشكل طبيعي نموذجياً",
            "en": "Active PFC boost stage is typically operating"
          },
          {
            "ar": "انقطاع المصهر",
            "en": "Blown main fuse"
          },
          {
            "ar": "عطل البطارية",
            "en": "Dead battery"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-ieee-519",
      "ref-erickson"
    ],
    "relatedComponents": [
      "cmp-pwm",
      "cmp-mosfet",
      "cmp-igbt"
    ],
    "gallery": [
      {
        "src": "./assets/images/pcb-mosfet.jpg",
        "caption": {
          "ar": "مرحلة قدرة MOSFET على مشتت حراري بجانب ملف حلقي ومكثفات Low-ESR.",
          "en": "Power MOSFET heatsink assembly with toroidal choke and Low-ESR bank."
        }
      },
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "مراقبة عرض نبضة PWM ودورة العمل Ton/T على شاشة راسم الإشارة.",
          "en": "Oscilloscope measurement of PWM switching frequency and duty cycle."
        }
      },
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "متحكمات PWM المدمجة التي تنظم الجهد وتفعل حمايات OCP وOVP.",
          "en": "Dedicated PWM controller IC packages managing switching and protection."
        }
      }
    ]
  },
  {
    "id": "les-protection-circuits",
    "domain": "power",
    "level": "intermediate",
    "durationMin": 24,
    "title": {
      "ar": "دوائر الحماية: المصاهر وNTC وMOV وTVS وOVP/OCP/OTP",
      "en": "Input & Rail Protection: Fuse, NTC, MOV, TVS, OVP/OCP"
    },
    "image": "./assets/images/smps-board.jpg",
    "imageCaption": {
      "ar": "مكونات الحماية في مدخل الطاقة (أسفل اليسار): المصهر الزجاجي F1، المقاومة الحرارية NTC، والفاريستور الأزرق MOV لقمع الصواعق.",
      "en": "Input protection cluster on a real SMPS PCB (bottom-left): glass fuse F1, NTC inrush limiter, and blue surge-clamping MOV."
    },
    "objectives": [
      {
        "ar": "التمييز البصري والوظيفي بين المصهر والـ NTC وMOV ودايود TVS.",
        "en": "Differentiate fuses, NTC inrush limiters, MOVs, and TVS clamping diodes."
      },
      {
        "ar": "فهم سبب عدم جواز تجاوز عناصر الحماية بسلك توصيل أبداً.",
        "en": "Explain why bypassing safety protection parts introduces severe fire and shock hazards."
      }
    ],
    "content": [
      {
        "ar": "يعمل كل عنصر حماية في خط دفاع محدد: المصهر (Fuse) يقطع التيار الدائم عند القصر الكارثي. المقاومة الحرارية (NTC) تقيد تيار الاندفاع اللحظي (Inrush) أثناء شحن المكثف الكبير ثم تنخفض مقاومتها عندما تسخن. أما الفاريستور (MOV) فيقمع قفزات جهد الشبكة العابرة.",
        "en": "Input protection layers work together: the fuse disconnects sustained faults; NTC limits capacitor charging inrush; MOV clamps destructive mains voltage spikes."
      },
      {
        "ar": "على خطوط الجهد المنخفض، تحمي دايودات TVS وزينر ومفاتيح P-MOSFET الدوائر من عكس القطبية ومن نبضات التفريغ الكهروستاتيكي (ESD)، بينما تتولى شريحة التحكم مراقبة OVP (فرط الجهد)، OCP (فرط التيار)، وOTP (فرط الحرارة).",
        "en": "Low-voltage rails rely on TVS/Zener clamps and reverse-polarity MOSFETs, backed by active controller OVP, OCP, and OTP shutdown logic."
      }
    ],
    "formula": "OVP (Voltage) · OCP (Current) · OTP (Temp) · SCP (Short)",
    "example": {
      "ar": "إذا وصل جهاز لمرتفع جهد كهربائي مفاجئ فانفجر الفاريستور MOV وقطع المصهر: غالباً ما تكون بقية اللوحة سليمة إذا عملت الحماية كما صُممت! استبدل العنصرين بنفس المواصفة القياسية.",
      "en": "When a mains surge cracks the blue MOV and pops the input fuse, downstream circuitry often survives — restore both parts to identical safety ratings."
    },
    "application": {
      "ar": "مداخل كافة أجهزة الطاقة، الهواتف، السيارات، المودمات، ومعدات الأتمتة الصناعية.",
      "en": "Mains supplies, automotive modules, telecom surges, and industrial automation inputs."
    },
    "checklist": [
      {
        "ar": "استبدل المصهر البطيء (Slow-Blow T) بمصهر مماثل في التيار والجهد والسرعة.",
        "en": "Match fuse current, voltage rating, and blow characteristic (T slow-blow vs F fast)."
      }
    ],
    "mistakes": [
      {
        "ar": "تلف سلك رفيع أو قطعة قصدير مكان المصهر قد يحول قصراً بسيطاً إلى حريق شامل في اللوحة.",
        "en": "Jumpering a blown fuse with solder or wire removes the sole fire-containment safeguard."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما الوظيفة الأساسية لمقاومة NTC في مدخل مزود الطاقة SMPS؟",
          "en": "Primary role of the NTC thermistor at an SMPS AC input?"
        },
        "options": [
          {
            "ar": "تحديد تيار الاندفاع الابتدائي Inrush",
            "en": "Limit initial capacitor charging inrush current"
          },
          {
            "ar": "رفع التردد",
            "en": "Increase switching frequency"
          },
          {
            "ar": "تخزين الطاقة",
            "en": "Store bulk charge"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-erickson"
    ],
    "relatedComponents": [
      "cmp-zener",
      "cmp-scr",
      "cmp-triac",
      "cmp-mosfet"
    ],
    "gallery": [
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "مجموعة حماية الدخل: المصهر الزجاجي F1، مقاومة NTC، وفاريستور MOV الأزرق.",
          "en": "SMPS AC input protection stage: glass fuse, NTC limiter, and blue MOV."
        }
      },
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "عناصر فصل وتحكم AC: ريليهات الحماية والترياكات والثايرستور SCR.",
          "en": "Electromechanical relays, TRIACs, and SCR crowbar switching parts."
        }
      },
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "مقاومات NTC الحرارية ومقاومة استشعار التيار Shunt لمراقبة الحمل.",
          "en": "NTC inrush thermistors and low-ohm current-sense shunt resistor."
        }
      }
    ]
  },
  {
    "id": "les-battery-chemistries",
    "domain": "batteries",
    "level": "beginner",
    "durationMin": 28,
    "title": {
      "ar": "كيمياء البطاريات: الرصاص وLi-Ion وLi-Po وLiFePO4 وNiMH",
      "en": "Battery Chemistries: Lead-Acid, Lithium & NiMH"
    },
    "image": "./assets/images/battery-bms.jpg",
    "imageCaption": {
      "ar": "حزمة خلايا ليثيوم أيون 18650 ملحومة بشرائط نيكل ومتصلة بلوحة حماية BMS عبر أسلاك موازنة الجهد.",
      "en": "Spot-welded 18650 lithium-ion cell pack wired via balance leads to a compact BMS protection board."
    },
    "objectives": [
      {
        "ar": "مقارنة حدود الجهد الآمنة وكثافة الطاقة وعمر الدورات لكل كيمياء.",
        "en": "Compare safe voltage limits, energy density, and cycle life across chemistries."
      },
      {
        "ar": "اختيار البديل الآمن والمناسب لتطبيقات UPS والطاقة الشمسية والأجهزة المحمولة.",
        "en": "Match battery chemistry properly to UPS, solar, and portable load profiles."
      }
    ],
    "content": [
      {
        "ar": "بطاريات الرصاص (Flooded / AGM / Gel): تتكون بطارية 12V من 6 خلايا متسلسلة (~2.0V اسمي للخلية). تمتاز بتكلفتها المنخفضة وقدرتها على إعطاء تيار إقلاع عالٍ، لكن عمرها يتدهور سريعاً إذا تجاوز عمق التفريغ (DoD) 50%.",
        "en": "Lead-Acid (Flooded, AGM, Gel): 6 series cells (~2.0V nom/cell). Robust surge capability and low cost, but regular deep discharges beyond 50% DoD accelerate sulfation and shorten life."
      },
      {
        "ar": "بطاريات ليثيوم أيون / ليثيوم بوليمر (NMC/LCO): جهد اسمي ~3.6–3.7V، حد الشحن 4.20V ±0.05V، وحد التفريغ الآمن ~2.8–3.0V. كثافة طاقة ممتازة ولكن تتطلب نظام BMS صارماً وحماية حرارية لتفادي الانفلات الحراري.",
        "en": "Li-Ion / Li-Po: ~3.6–3.7V nominal, strict 4.20V max charge, ~2.8–3.0V cutoff. Excellent energy density but mandates BMS and temperature safeguards."
      },
      {
        "ar": "فوسفات الحديد الليثيوم (LiFePO4): جهد اسمي ~3.2V (حزمة 4S تعطينا 12.8V مناسبة لبدائل الرصاص)، وحد الشحن 3.60–3.65V. تتميز بأمان حراري استثنائي وعمر دورات يتراوح عادة بين آلاف الدورات في أنظمة الطاقة الشمسية.",
        "en": "LiFePO4: ~3.2V nominal (4S = 12.8V drop-in voltage class), 3.60–3.65V charge limit. Exceptional thermal stability and long cycle life ideal for solar storage and modern UPS."
      }
    ],
    "formula": "Wh = Ah × V_nominal   |   4S LiFePO4 = 12.8V   |   3S Li-Ion = 11.1V",
    "example": {
      "ar": "مقارنة سعة فعلية: بطارية رصاص 12V 100Ah يُنصح باستخدام 50% منها فقط (≈600Wh متاحة)، بينما بطارية LiFePO4 12.8V 100Ah تمنحك نحو 80–90% (≈1024–1152Wh متاحة) بوزن أقل بأكثر من النصف.",
      "en": "Usable energy comparison: 12V 100Ah Lead-Acid at 50% DoD offers ~600Wh, whereas 12.8V 100Ah LiFePO4 at 80–90% DoD provides >1000Wh at far lower weight."
    },
    "application": {
      "ar": "تصميم وصيانة حزم بطاريات اللابتوب والهواتف وUPS والطاقة الشمسية.",
      "en": "Servicing portable devices, backup UPS cabinets, and residential solar storage."
    },
    "checklist": [
      {
        "ar": "تحقق من تطابق نوع الشاحن مع كيمياء البطارية قبل التوصيل (لا تخلط Li-Ion مع LiFePO4 أو NiMH).",
        "en": "Always confirm charger chemistry profile matches the pack exactly."
      }
    ],
    "mistakes": [
      {
        "ar": "محاولة شحن خلية Li-Po منتفخة أو مثقوبة أو استخدام شاحن 4.20V لحزمة LiFePO4 (حدها 3.65V) خطر حريق.",
        "en": "Charging LiFePO4 to 4.2V or energizing a swollen Li-Po pouch risks fire and thermal runaway."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "أي كيمياء ليثيوم تتميز بثبات حراري أعلى وعمر دورات أطول للطاقة الشمسية؟",
          "en": "Which lithium chemistry excels in thermal stability and long solar cycle life?"
        },
        "options": [
          {
            "ar": "Li-Po",
            "en": "Li-Po"
          },
          {
            "ar": "LiFePO4",
            "en": "LiFePO4"
          },
          {
            "ar": "NiMH",
            "en": "NiMH"
          }
        ],
        "answer": 1
      }
    ],
    "references": [
      "ref-iec-62133"
    ],
    "relatedComponents": [
      "cmp-sensor",
      "cmp-mosfet"
    ],
    "gallery": [
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "حزمة خلايا ليثيوم 18650 ملحومة بشرائط نيكل ومتصلة بلوحة حماية BMS.",
          "en": "Spot-welded 18650 Li-Ion pack connected to a multi-cell BMS harness."
        }
      },
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "حساسات الحرارة NTC إلزامية لمراقبة حرارة الخلايا أثناء الشحن السريع.",
          "en": "NTC thermal sensors enforcing safe charging temperature envelopes."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "بطاريات الطاقة الاحتياطية تغذي مرحلة الرفع والعكس في أنظمة UPS.",
          "en": "Energy storage interface inside a pure sine UPS/inverter system."
        }
      }
    ]
  },
  {
    "id": "les-bms-charging",
    "domain": "batteries",
    "level": "intermediate",
    "durationMin": 30,
    "title": {
      "ar": "نظام BMS والشحن CC/CV والمقاومة الداخلية DCIR",
      "en": "BMS Protection, CC/CV Charging & Internal Resistance"
    },
    "image": "./assets/images/battery-bms.jpg",
    "imageCaption": {
      "ar": "لوحة BMS تظهر أربعة مفاتيح MOSFET للتحكم في الشحن والتفريغ وشريحة المراقبة ومقابس أسلاك الموازنة B−/B1/B2/B3/B4+.",
      "en": "BMS protection PCB displaying parallel MOSFET banks, controller IC, and multi-cell balance sensing harness."
    },
    "objectives": [
      {
        "ar": "شرح مرحلتي الشحن CC (تيار ثابت) وCV (جهد ثابت) وكشف نهاية الشحن.",
        "en": "Trace Constant-Current (CC) and Constant-Voltage (CV) lithium charging curves."
      },
      {
        "ar": "قياس المقاومة الداخلية DCIR لتقييم صحة البطارية الحقيقية تحت الحمل.",
        "en": "Measure true battery health via load-step internal resistance testing."
      }
    ],
    "content": [
      {
        "ar": "تُشحن خلايا الليثيوم بأسلوب CC/CV: في المرحلة الأولى (CC) يُثبّت التيار ويرتفع جهد الخلية تدريجياً. وعندما يبلغ الجهد 4.20V (أو 3.65V لـ LiFePO4) ينتقل الشاحن إلى مرحلة الجهد الثابت (CV) ويتناقص التيار تدريجياً حتى يبلغ نحو 0.05C فيتوقف الشحن.",
        "en": "Lithium cells charge via CC/CV: constant current lifts voltage until the cap (4.20V Li-Ion / 3.65V LiFePO4); constant voltage then tapers current down to termination (~0.05C)."
      },
      {
        "ar": "يقوم نظام BMS بمراقبة كل خلية على حدة؛ فإذا وصلت خلية واحدة فقط إلى حد الشحن الأقصى أو التفريغ الأدنى، يفصل BMS المسار فوراً عبر مفاتيح MOSFET الخلفية. وهذا يفسر لماذا تعطي بعض بطاريات اللابتوب والأدوات جهداً صفراً فجأة رغم سلامة بقية الخلايا!",
        "en": "A BMS enforces per-cell limits: a single imbalanced cell hitting cutoff trips the pack MOSFETs OFF — frequently presenting as 0V at pack terminals even when other cells are healthy."
      },
      {
        "ar": "اختبار المقاومة الداخلية هو المقياس الأدق للشيخوخة: قِس جهد البطارية فارغة (V_idle)، ثم أوصل حملاً معروفاً (I_load) واقرأ الجهد فوراً (V_load). المعادلة: R_int = (V_idle − V_load) / I_load.",
        "en": "DC internal resistance exposes aging immediately: measure idle voltage, apply a known load current, record voltage sag, and compute R_int = (V_idle − V_load) / I_load."
      }
    ],
    "formula": "R_int = (V_idle − V_load) / I_load   |   C-rate = I / Ah",
    "example": {
      "ar": "خلية 18650 جديدة عادة ما تقيس مقاومة داخلية منخفضة (عشرات الملي أوم حسب نوعها عالي التيار أو عالي السعة). ارتفاع مقاومتها لمئات الملي أوم يجعل الجهاز يطفئ نفسه فور تشغيل حمل عالٍ.",
      "en": "An aged 18650 whose internal resistance climbs several-fold will sag below cutoff voltage immediately when high-draw motors or transmitters activate."
    },
    "application": {
      "ar": "تشخيص بطاريات الهواتف واللابتوب وأجهزة UPS ومعدات الطاقة اللاسلكية.",
      "en": "Diagnosing laptop packs, cordless power tools, UPS strings, and EV/e-bike packs."
    },
    "checklist": [
      {
        "ar": "استعمل حملاً إلكترونياً DC Electronic Load مضبوطاً على حد فصل آمن لاختبار السعة الفعلية.",
        "en": "Configure low-voltage cutoff on your DC electronic load prior to capacity testing."
      },
      {
        "ar": "تأكد من سلامة حساس الحرارة NTC وتوصيل أسلاك الموازنة بالترتيب الصحيح قبل اللحام.",
        "en": "Double-check balance harness pin order before plugging into a BMS PCB."
      }
    ],
    "mistakes": [
      {
        "ar": "تجاوز لوحة BMS أو لحام خلايا متباينة في السعة والجهد على التوازي يولّد تيارات موازنة خطرة جداً.",
        "en": "Paralleling mismatched cells at different voltages creates uncontrolled high surge currents."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما خطورة بطارية ليثيوم منتفخة؟",
          "en": "What is the hazard of a swollen Li-Ion/Li-Po battery?"
        },
        "options": [
          {
            "ar": "انبعاث غازات وخطر انفلات حراري وحريق عند ثقبها أو شحنها",
            "en": "Gas venting, thermal runaway, and fire risk if punctured or charged"
          },
          {
            "ar": "زيادة سعتها",
            "en": "Increased capacity"
          },
          {
            "ar": "لا خطورة",
            "en": "No hazard"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-iec-62133"
    ],
    "relatedComponents": [
      "cmp-mosfet",
      "cmp-sensor",
      "cmp-pmic"
    ],
    "gallery": [
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "صفوف مفاتيح MOSFET في لوحة BMS ومقابس أسلاك موازنة الخلايا.",
          "en": "BMS MOSFET banks and per-cell balance sensing leads on pack PCB."
        }
      },
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "حساسات الحرارة وتيار الشحن Shunt في دوائر الحماية والشحن الذكي.",
          "en": "Current-sense shunt and NTC thermistors monitoring charge/discharge health."
        }
      },
      {
        "src": "./assets/images/lab-instruments.jpg",
        "caption": {
          "ar": "اختبار هبوط الجهد تحت الحمل لتقدير المقاومة الداخلية DCIR للخلية.",
          "en": "Bench instrumentation verifying voltage sag and DC internal resistance."
        }
      }
    ]
  },
  {
    "id": "les-ups-inverters-solar",
    "domain": "batteries",
    "level": "advanced",
    "durationMin": 34,
    "title": {
      "ar": "أنظمة UPS والعاكسات والطاقة الشمسية",
      "en": "UPS Systems, Pure Sine Inverters & Solar PV"
    },
    "image": "./assets/images/ups-inverter-board.jpg",
    "imageCaption": {
      "ar": "مقطع داخلي حقيقي لعاكس موجة جيبية نقية: قضبان نحاس سميكة للتيار العالي، صفوف MOSFET/IGBT على مشتتات ألمنيوم، محول حلقي ضخم، مكثفات DC-Link، وريليهات تحويل.",
      "en": "Internal architecture of a pure sine wave inverter/UPS: heavy copper busbars, heatsink-mounted MOSFET/IGBT switches, toroidal transformer, DC-link capacitors, and transfer relays."
    },
    "objectives": [
      {
        "ar": "تتبع المراحل الداخلية للعاكس: DC-DC Boost ← ناقل DC العالي ← H-Bridge SPWM ← مرشح LC.",
        "en": "Trace inverter energy stages from battery bus through H-bridge SPWM synthesis and LC output filter."
      },
      {
        "ar": "حساب زمن التشغيل الفعلي واختيار الموجة الجيبية النقية للأحمال الحثية وSMPS.",
        "en": "Size realistic UPS runtime accounting for DoD and efficiency."
      }
    ],
    "content": [
      {
        "ar": "يعمل عاكس الطاقة الحديثة (High-Frequency) على مرحلتين: رفع جهد البطارية (12/24/48V) إلى ناقل مستمر عالٍ (~350–400VDC) عبر محول فرت ومجموعة MOSFET قوية، ثم تقطيع هذا الناقل بقنطرة H-Bridge (IGBT أو MOSFET) بتعديل عرض النبضة الجيبي (SPWM) يليها مرشح LC لتخريج موجة جيبية نقية 50/60Hz.",
        "en": "High-frequency inverters boost low battery DC up to an HV bus (~350–400VDC), then synthesize clean 50/60Hz AC through an SPWM-driven H-bridge and LC filter."
      },
      {
        "ar": "عند تشخيص عاكس ضربت مفاتيحه، يُحظر تماماً استبدال MOSFET أو IGBT وحده والتشغيل مباشرة؛ يجب فحص جميع مقاومات البوابة ودوائر القيادة المعزولة (Opto-Drivers) أولاً للتأكد من عدم وجود توصيل متقاطع (Shoot-Through).",
        "en": "Never drop new MOSFETs/IGBTs into a blown inverter without testing every gate resistor and isolated driver IC — cross-conduction destroys fresh switches instantaneously."
      },
      {
        "ar": "سلامة الطاقة الشمسية: تظل سلاسل الألواح الشمسية (PV Strings) مولدة لجهد مستمر عالٍ ومميت في ضوء النهار حتى لو كان القاطع الرئيسي مفصولاً! كما أن القوس الكهربائي للتيار المستمر لا ينطفئ بسهولة لغياب نقاط العبور الصفري.",
        "en": "Solar PV hazard: illuminated arrays remain live at high DC voltage even with the grid offline, sustaining hazardous DC arcs that lack AC zero-crossings."
      }
    ],
    "formula": "t (hours) = (V × Ah × DoD × η) / P_load",
    "example": {
      "ar": "مثال: نظام 24V / 100Ah LiFePO4 (DoD=80%، كفاءة عاكس 88%) يغذي حملاً مستمراً 500W. الزمن المتوقع: (24 × 100 × 0.8 × 0.88) / 500 ≈ 3.38 ساعة.",
      "en": "Worked example: 24V 100Ah pack, 80% DoD, 88% inverter efficiency feeding 500W → ≈ 3.38 hours runtime."
    },
    "application": {
      "ar": "صيانة أنظمة UPS المكتبية، عاكسات المنازل، ومحطات الطاقة الشمسية الهجينة.",
      "en": "Backup UPS servicing, off-grid inverters, and hybrid solar installations."
    },
    "checklist": [
      {
        "ar": "افصل كلاً من كهرباء الشبكة AC وكابلات البطارية DC وفرّغ مكثفات DC-Link قبل الفحص.",
        "en": "Isolate BOTH AC mains and battery banks and bleed DC-link capacitors before probing."
      },
      {
        "ar": "تأكد من عدم التصاق نقاط تلامس ريليه التحويل (Transfer Relay) تحت الحمل.",
        "en": "Inspect UPS transfer relays for pitted or welded contacts causing erratic switching."
      }
    ],
    "mistakes": [
      {
        "ar": "تشغيل ثلاجة أو محرك أو مزود ATX حساس على عاكس موجة مربعة/معدلة رديء قد يسبب سخونة أو تلفاً.",
        "en": "Powering inductive motors or sensitive active-PFC PSUs on cheap modified-sine inverters risks overheating."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "أي عامل يقلل الزمن الفعلي لتشغيل العاكس مقارنة بالحساب المثالي؟",
          "en": "Which factors reduce real-world inverter runtime below ideal Wh/W?"
        },
        "options": [
          {
            "ar": "كفاءة العاكس وعمق التفريغ DoD والمقاومة الداخلية",
            "en": "Inverter efficiency, DoD limit, and internal losses"
          },
          {
            "ar": "لون الكابل",
            "en": "Cable jacket color"
          },
          {
            "ar": "درجة سطوع الشاشة فقط",
            "en": "LCD brightness only"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-ieee-519"
    ],
    "relatedComponents": [
      "cmp-igbt",
      "cmp-relay",
      "cmp-mosfet"
    ],
    "gallery": [
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "بنية داخلية لعاكس موجة جيبية نقية: محول حلقي، قضبان نحاس، وIGBT/MOSFET.",
          "en": "Internal view of a pure sine inverter showing busbars, switches, and toroid."
        }
      },
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح IGBT وMOSFET عالية الجهد المثبتة على مشتتات ألمنيوم.",
          "en": "High-voltage TO-247 IGBT and power MOSFET packages for H-bridge stages."
        }
      },
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "ريليهات التحويل السريع بين كهرباء الشبكة وخرج العاكس.",
          "en": "Transfer relays separating utility mains from synthesized inverter output."
        }
      }
    ]
  },
  {
    "id": "les-esd-safety",
    "domain": "fundamentals",
    "level": "professional",
    "durationMin": 22,
    "title": {
      "ar": "السلامة الكهربائية وحماية ESD في ورشة الصيانة الاحترافية",
      "en": "Electrical Safety, High-Voltage Hazards & ESD Protocol"
    },
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "imageCaption": {
      "ar": "ورشة صيانة حقيقية مجهّزة لفحص تلفاز LED مفتوح: إضاءة خلفية منظمة، لوحة طاقة ولوحة رئيسية مفصولتين، وأدوات قياس معزولة.",
      "en": "Organized real-world repair bench servicing an open LED TV: separated power/main boards, uniform backlight test, and insulated diagnostic tools."
    },
    "objectives": [
      {
        "ar": "معرفة أخطر مصادر الصدمة الكهربائية والحروق في أجهزة الصيانة المنزلية والصناعية.",
        "en": "Identify lethal stored-energy hazards in SMPS, CRT, microwave, and inverter gear."
      },
      {
        "ar": "تطبيق بروتوكول حماية التفريغ الكهروستاتيكي ESD لحماية المعالجات وشرائح PMIC.",
        "en": "Implement grounded ESD mats, wrist straps, and safe handling for CMOS silicon."
      }
    ],
    "content": [
      {
        "ar": "أخطر 4 دوائر في الصيانة: (1) أفران المايكروويف: مكثف بجهد ~2000V وتيار كافٍ للقتل الفوري! (2) شاشات CRT: أنبوب الصورة يحتفظ بشحنة عالية جداً حتى بعد أيام من الفصل. (3) المكثفات الرئيسية في SMPS وVFD والعاكسات (~320–800VDC). (4) بطاريات الليثيوم المثقوبة أو المنتفخة.",
        "en": "Top 4 lethal/high-risk bench hazards: (1) Microwave HV capacitor/magnetron (~2kV+ lethal), (2) CRT anodes holding charge for days, (3) SMPS/VFD DC-link capacitors (~320–800VDC), (4) Damaged/swollen lithium cells."
      },
      {
        "ar": "قاعدة اليد الواحدة عند القياسات عالية الجهد: أبقِ يدك غير المستخدمة بعيداً عن الهيكل المعدني لتقليل احتمال مرور التيار عبر الصدر والقلب. ولا تفحص الجهد العالي وأنت متعب أو بمعدات قياس غير مصنفة CAT III / CAT IV.",
        "en": "One-hand probing rule: keep your free hand off grounded chassis surfaces during live HV checks to prevent a chest-crossing current path, using only CAT III/IV rated probes."
      },
      {
        "ar": "التفريغ الكهروستاتيكي (ESD): شحنة بسيطة لا يشعر بها الإنسان (< 2000V) كافية لتخريب بوابة MOSFET أو شريحة CMOS/PMIC جزئياً فيتدهور عمرها بعد أسابيع. احرص على بساط مؤرّض وسوار معصم بمقاومة أمان 1MΩ.",
        "en": "ESD control: static shocks imperceptible to humans (< 2 kV) can cause latent gate-oxide failures in MOSFETs and PMICs. Work on grounded dissipative ESD mats with a 1MΩ series wrist strap."
      }
    ],
    "formula": "Disconnect → Discharge (Resistor) → Verify 0V → ESD Strap",
    "example": {
      "ar": "مثال عملي: لتفريغ مكثف 470µF/400V بأمان، استعمل مقاومة سلكية 10kΩ–22kΩ بقدرة 5W مثبتة بمجسات معزولة مدة 15–30 ثانية (الثابت الزمني τ ≈ 4.7s، لذا 5τ ≈ 23s) ثم أكد وصول الجهد إلى أقل من 5V بالأفوميتر.",
      "en": "Safe bleed example: discharge a 470µF/400V cap through an insulated 10kΩ/5W resistor (τ ≈ 4.7s, 5τ ≈ 23s), then confirm < 5V via DMM."
    },
    "application": {
      "ar": "بروتوكول إلزامي قبل فتح أي جهاز كهربائي أو إلكتروني في الورشة.",
      "en": "Mandatory baseline safety procedure before opening any hardware."
    },
    "checklist": [
      {
        "ar": "تفريغ المكثفات الكبيرة بمقاومة تفريغ وليس بقصر معدني مباشر (مفك!).",
        "en": "Always discharge HV capacitors through a bleed resistor, never by shorting with a screwdriver."
      },
      {
        "ar": "توفير تهوية وشفاط أبخرة لحام فعال ووعاء معدني آمن لبطاريات الليثيوم التالفة.",
        "en": "Maintain active solder fume extraction and a fire-safe container for damaged lithium packs."
      }
    ],
    "mistakes": [
      {
        "ar": "ربط سوار معصم ESD بدون مقاومة الحماية 1MΩ بالأرضي المباشر يُعرّض الفني لخطر الصدمة عند ملامسة جهد حي.",
        "en": "Never wire an ESD strap straight to mains earth without its built-in 1MΩ current-limiting resistor."
      }
    ],
    "quiz": [
      {
        "q": {
          "ar": "ما أخطر جهاز منزلي بسبب جهد وتيار المكثف العاليين والمحتفظ بهما حتى بعد فصل القابس؟",
          "en": "Which household appliance stores lethal HV energy even after unplugging?"
        },
        "options": [
          {
            "ar": "فرن المايكروويف",
            "en": "Microwave oven (HV capacitor/magnetron)"
          },
          {
            "ar": "ساعة حائط",
            "en": "Wall clock"
          },
          {
            "ar": "راوتر 12V",
            "en": "12V Wi-Fi router"
          }
        ],
        "answer": 0
      }
    ],
    "references": [
      "ref-ipc-a610",
      "ref-iec-62133"
    ],
    "relatedComponents": [
      "cmp-capacitor",
      "cmp-igbt",
      "cmp-pmic"
    ],
    "gallery": [
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "ترتيب آمن لمنصة فحص شاشة LED مفتوحة وفصل لوحة الطاقة عن الرئيسية.",
          "en": "Safe organized bench layout isolating power and main boards during TV test."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "احتياطات العمل الحراري واستخدام شريط Kapton وملقط ESD.",
          "en": "ESD tweezers, Kapton heat masking, and clean hot-air rework workflow."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "علامات فشل حرجة يجب فحصها بصرياً قبل إعادة توصيل الطاقة.",
          "en": "Critical damaged components illustrating stored-energy failure hazards."
        }
      }
    ]
  }
];
