/* ELECTROFIX — Devices Encyclopedia (17 device categories)
   Every category includes realistic multi-image reference galleries. */

export const DEVICES = [
  {
    "id": "dev-laptops",
    "group": "computing",
    "name": {
      "ar": "الحواسيب المحمولة (Laptops)",
      "en": "Laptops"
    },
    "image": "./assets/images/microscope-smd.jpg",
    "subsystems": {
      "ar": "دائرة الشحن، الخط الرئيسي B+، محولات 3.3V/5V الدائمة، دوائر VRM للمعالج والذاكرة، شريحة EC، BIOS.",
      "en": "Charger IC, main B+ rail, 3.3V/5V always-on Buck rails, CPU/RAM VRMs, EC controller, SPI BIOS."
    },
    "working": {
      "ar": "تسلسل طاقة متدرج: وصول الجهد من الشاحن ← تفعيل خطوط Always-On ← استجابة EC لزر التشغيل ← تفعيل خطوط النظام.",
      "en": "Strict power sequencing: adapter detect → always-on rails → EC power-on trigger → secondary/core rails → POST."
    },
    "faults": {
      "ar": "لا يعمل نهائياً، قصر على الخط الرئيسي، لا يشحن البطارية، يعمل دون صورة، أو انطفاء مفاجئ بسبب الحرارة.",
      "en": "Dead/no power, B+ rail short, not charging, powers on with black screen, thermal shutdown."
    },
    "measurements": {
      "ar": "افحص الممانعة على B+ وكل ملفات Buck قبل توصيل الشاحن، ثم راقب سحب التيار على المزود المخبري.",
      "en": "Measure resistance to ground on B+ and every Buck coil unpowered before applying current-limited power."
    },
    "repairSteps": [
      {
        "ar": "فحص بصري تحت المجهر للبحث عن سوائل أو تآكل أو حروق.",
        "en": "Visual microscope inspection for liquid residue, corrosion, or cracked parts."
      },
      {
        "ar": "قياس الممانعة على خطوط الطاقة الرئيسية وتحديد أي قصر.",
        "en": "Impedance sweep across major coils to isolate shorted rails."
      },
      {
        "ar": "التحقق من وجود 3.3V/5V الدائمة وقراءة استجابة BIOS.",
        "en": "Verify always-on standby rails and check BIOS/EC communication."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-psu",
      "tool-microscope",
      "tool-thermal",
      "tool-hotair",
      "tool-programmer"
    ],
    "safety": "esd",
    "gallery": [
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "فحص شرائح QFN الدقيقة ومسارات VRM على لوحة حاسوب محمول تحت المجهر.",
          "en": "Microscope inspection of fine-pitch QFN chips and VRM rails on a laptop board."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "فك وإعادة تركيب شريحة إدارة الطاقة PMIC بالهواء الساخن مع حماية Kapton.",
          "en": "Hot-air PMIC rework masked with Kapton tape to protect surrounding connectors."
        }
      },
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "شرائح SPI BIOS (SOIC-8) والملقط المعدني المستخدم للبرمجة والنسخ الاحتياطي.",
          "en": "SOIC-8 SPI BIOS memory chip alongside an SOP8 test clip for firmware backup."
        }
      }
    ]
  },
  {
    "id": "dev-desktops",
    "group": "computing",
    "name": {
      "ar": "الحواسيب المكتبية (Desktops)",
      "en": "Desktop Computers"
    },
    "image": "./assets/images/hero-workbench.jpg",
    "subsystems": {
      "ar": "مزود ATX، اللوحة الأم، دوائر VRM، الذاكرة RAM، كرت الشاشة، ووحدات التخزين.",
      "en": "ATX PSU, motherboard VRMs, RAM slots, PCIe GPU, CMOS/BIOS, storage."
    },
    "working": {
      "ar": "يستقبل مزود ATX إشارة PS_ON ويعيد إشارة PWR_OK عند استقرار خطوط 12V و5V و3.3V.",
      "en": "ATX PSU activates on PS_ON pull-low and asserts PWR_OK once 12V/5V/3.3V stabilize."
    },
    "faults": {
      "ar": "لا توجد استجابة، دوران المروحة لحظة ثم توقف، إعادة تشغيل مستمرة، أو غياب صورة.",
      "en": "No power, fan spin-and-stop, boot loops, or no display output."
    },
    "measurements": {
      "ar": "تحقق من جهود ATX و5VSB وبطارية CMOS وملفات VRM حول المعالج.",
      "en": "Verify ATX rails, 5VSB standby, CMOS cell voltage, and CPU VRM phases."
    },
    "repairSteps": [
      {
        "ar": "اعزل مزود الطاقة واختبره بشكل مستقل بحمل آمن قبل اتهام اللوحة الأم.",
        "en": "Isolate and test the ATX power supply independently before suspecting the motherboard."
      },
      {
        "ar": "أزل الكماليات وشغّل بالحد الأدنى (CPU + RAM واحدة).",
        "en": "Minimal boot test with CPU and a single known-good RAM stick."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-oscilloscope",
      "tool-thermal",
      "tool-programmer"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/hero-workbench.jpg",
        "caption": {
          "ar": "منصة تشخيص لوحة مكتبية ومزود طاقة ATX باستخدام راسم الإشارة والمقاييس.",
          "en": "Desktop ATX diagnostics bench with oscilloscope and precision meters."
        }
      },
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "دوائر VRM متعددة الأطوار المغذية للمعالج بملفات محجوبة ومكثفات بوليمر.",
          "en": "Multi-phase CPU VRM stage with shielded inductors and solid polymer caps."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مقارنة تلف مكثفات التنعيم وMOSFET الشائعة في اللوحات القديمة والمزودات.",
          "en": "Bulging electrolytic and blown MOSFET comparison seen on aged boards."
        }
      }
    ]
  },
  {
    "id": "dev-smartphones",
    "group": "computing",
    "name": {
      "ar": "الهواتف الذكية (Smartphones)",
      "en": "Smartphones"
    },
    "image": "./assets/images/microscope-smd.jpg",
    "subsystems": {
      "ar": "منفذ الشحن، IC الشحن، البطارية، PMIC، المعالج والذاكرة، دوائر الإضاءة والشبكة RF.",
      "en": "Charging port/IC, Li-Po cell, PMIC, SoC/storage, backlight boost, RF front-end."
    },
    "working": {
      "ar": "يُغذى النظام من البطارية أو مسار الشحن لتوليد خطوط جهد متعددة عبر PMIC.",
      "en": "Battery or USB charging rail feeds PMIC to distribute low-voltage rails across subsystems."
    },
    "faults": {
      "ar": "سحب تيار شحن صفر أو منخفض، قصر بسبب سائل، فقدان إضاءة، أو لا يقلع.",
      "en": "Zero/slow charging, water-damage short, no backlight, or dead boot."
    },
    "measurements": {
      "ar": "ممانعة وضع الدايود على موصل البطارية، وسحب الأمبير على USB ومزود التيار المستمر.",
      "en": "Diode-mode baseline on battery connector pins and USB/DC bench current profile."
    },
    "repairSteps": [
      {
        "ar": "افحص البطارية ومنفذ الشحن أولاً قبل أي تدخل على اللوحة.",
        "en": "Test battery voltage and charging port before board-level rework."
      },
      {
        "ar": "نظف آثار السوائل بالكحول الأيزوبروبيلي IPA تحت المجهر.",
        "en": "Inspect and clean corrosion carefully using IPA under microscope."
      }
    ],
    "tools": [
      "tool-microscope",
      "tool-psu",
      "tool-hotair",
      "tool-dmm",
      "tool-thermal"
    ],
    "safety": "battery",
    "gallery": [
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "العمل الدقيق تحت المجهر المجسم لتنظيف التآكل وفحص مسارات الشحن.",
          "en": "Stereo microscope micro-soldering and corrosion cleanup on compact PCBs."
        }
      },
      {
        "src": "./assets/images/repair-hotair-rework.jpg",
        "caption": {
          "ar": "معالجة الشرائح السطحية الدقيقة بحذر حراري وتدفق هواء مضبوط.",
          "en": "Controlled hot-air rework around delicate SMD chips and flex connectors."
        }
      },
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "فهم حزمة بطارية الليثيوم ونظام الحماية قبل قياس سحب التيار.",
          "en": "Understanding lithium cell pack protection and BMS limits before testing."
        }
      }
    ]
  },
  {
    "id": "dev-tablets",
    "group": "computing",
    "name": {
      "ar": "الأجهزة اللوحية (Tablets)",
      "en": "Tablets"
    },
    "image": "./assets/images/battery-bms.jpg",
    "subsystems": {
      "ar": "بطارية Li-Po عالية السعة، دائرة شحن، شاشة ولمس Digitizer، وPMIC.",
      "en": "High-capacity Li-Po cell, charging circuit, LCD/OLED panel, digitizer, and PMIC."
    },
    "working": {
      "ar": "مشابهة للهواتف الذكية لكن بمسارات تيار شحن وإضاءة خلفية أعلى.",
      "en": "Similar to smartphone architecture with higher charging and backlight power demands."
    },
    "faults": {
      "ar": "تلف منفذ الشحن، هبوط سعة البطارية، تعطل دائرة الإضاءة أو شاشات مكسورة.",
      "en": "Broken charge ports, degraded batteries, damaged backlight drivers, cracked glass."
    },
    "measurements": {
      "ar": "قياس جهد البطارية عند الحمل وممانعة خط الإضاءة.",
      "en": "Check cell voltage under load and backlight rail impedance."
    },
    "repairSteps": [
      {
        "ar": "تجنب ثقب أو ثني بطارية Li-Po أثناء فتح الشاشة اللاصقة!",
        "en": "Never pry against or bend the Li-Po pouch cell while opening adhesive screens!"
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-psu",
      "tool-hotair",
      "tool-microscope"
    ],
    "safety": "battery",
    "gallery": [
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "بطاريات الليثيوم ومسارات الشحن التي يجب عدم ثنيها أو ثقبها عند الفتح.",
          "en": "Lithium battery cells and balance wiring requiring careful non-prying handling."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "فحص موصلات الشاشة ومنافذ الشحن الدقيقة تحت التكبير البصري.",
          "en": "Inspecting charging port solder joints and display connectors under zoom."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "قياس ممانعة خط البطارية والإضاءة الخلفية قبل توصيل الشاحن.",
          "en": "Diode-mode baseline checks on battery and backlight connector pins."
        }
      }
    ]
  },
  {
    "id": "dev-lcd",
    "group": "display",
    "name": {
      "ar": "شاشات LCD",
      "en": "LCD Displays"
    },
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "subsystems": {
      "ar": "لوحة الكريستال السائل، لوحة T-CON، لوحة التحكم الرئيسية، مزود الطاقة، والإضاءة الخلفية.",
      "en": "Liquid crystal panel, T-CON timing board, mainboard, PSU, and backlight assembly."
    },
    "working": {
      "ar": "تقوم اللوحة الأم بإرسال إشارة LVDS/eDP إلى T-CON وتضيء الخلفية عبر شريط LED أو أنابيب CCFL.",
      "en": "Mainboard feeds LVDS/eDP to T-CON while backlight illuminates pixels from behind."
    },
    "faults": {
      "ar": "خطوط عمودية، صورة باهتة، شاشة بيضاء (انقطاع تغذية T-CON)، أو عدم إضاءة.",
      "en": "Vertical lines, dim image, white screen (missing T-CON rail), or dead backlight."
    },
    "measurements": {
      "ar": "مصهر T-CON وجهود AVDD/VGH/VGL (وفق لوحة البيانات) وخط إشارة التمكين BL_ON.",
      "en": "T-CON fuse, AVDD/VGH/VGL rails (panel-specific), and BL_ON enable signal."
    },
    "repairSteps": [
      {
        "ar": "اختبار المصباح اليدوي للتمييز بين غياب الصورة وغياب الإضاءة الخلفية.",
        "en": "Use flashlight test to separate backlight failure from panel/T-CON video failure."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-oscilloscope",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "شاشة تلفاز مفتوحة على الطاولة لتشخيص الإضاءة الخلفية ولوحة T-CON.",
          "en": "Open LCD/LED display bench setup separating backlight, power, and main boards."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "لوحة الطاقة SMPS المغذية للوحة الأم ومحرك الإضاءة الخلفية.",
          "en": "Display SMPS board generating standby and main DC rails."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص مصهر لوحة T-CON والجهود AVDD وVGH وVGL.",
          "en": "Testing T-CON SMD fuse and panel bias rails accurately."
        }
      }
    ]
  },
  {
    "id": "dev-led-display",
    "group": "display",
    "name": {
      "ar": "شاشات LED",
      "en": "LED-Backlit Displays"
    },
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "subsystems": {
      "ar": "شرائط LED، محرك تيار ثابت (Boost LED Driver)، T-CON، اللوحة الأم والمزود.",
      "en": "LED backlight strips, constant-current boost driver, T-CON, mainboard, and SMPS."
    },
    "working": {
      "ar": "تعمل شرائط LED على التوالي/التوازي وتُقاد بتيار ثابت مضبوط عبر دائرة Boost.",
      "en": "Series/parallel LED strings driven by a regulated constant-current boost converter."
    },
    "faults": {
      "ar": "صوت دون صورة، وميض ثم إطفاء، بقع زرقاء أو إضاءة غير متساوية.",
      "en": "Sound with dark screen, flash-then-off protection, blue tint, or uneven brightness."
    },
    "measurements": {
      "ar": "جهد خرج محرك LED واختبار كل شريط بشكل منفصل بفاحص LED آمن.",
      "en": "Driver output voltage swing and individual strip test with constant-current tester."
    },
    "repairSteps": [
      {
        "ar": "خفض تيار الإضاءة الخلفية بعد الاستبدال يطيل عمر الشرائط الجديدة.",
        "en": "Verify driver current setting after replacement to prevent premature LED burnout."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-esr",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "اختبار شرائط LED الخلفية وملاحظة تساوي السطوع بعد الفتح.",
          "en": "Testing individual LED backlight strips for open/shorted emitters."
        }
      },
      {
        "src": "./assets/images/cmp-diodes-leds.jpg",
        "caption": {
          "ar": "شرائط ومصابيح LED متعددة الأنواع المستخدمة في الإضاءة والمؤشرات.",
          "en": "Assorted 5mm and SMD LED packages illustrating polarity and phosphor."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "مرحلة Boost Constant-Current في لوحة الطاقة لقيادة الإضاءة.",
          "en": "SMPS board housing the constant-current backlight boost driver."
        }
      }
    ]
  },
  {
    "id": "dev-oled",
    "group": "display",
    "name": {
      "ar": "شاشات OLED",
      "en": "OLED Displays"
    },
    "image": "./assets/images/tv-led-backlight-repair.jpg",
    "subsystems": {
      "ar": "بكسلات عضوية ذاتية الإضاءة، دائرة توليد جهد ELVDD/ELVSS، ومتحكم PMIC للشاشة.",
      "en": "Self-emissive organic pixel matrix, ELVDD/ELVSS rails, and display PMIC."
    },
    "working": {
      "ar": "كل بكسل يضيء بنفسه دون حاجة لإضاءة خلفية ما يمنح تبايناً مطلقاً.",
      "en": "Each pixel emits light directly without a separate backlight layer."
    },
    "faults": {
      "ar": "تطبيع دائم (Burn-in)، خطوط خضراء أو وردية نتيجة تلف كابل COF، أو تعتيم كلي.",
      "en": "Burn-in degradation, vertical green/pink lines from COF damage, or dead panel."
    },
    "measurements": {
      "ar": "التأكد من جهود التغذية الدقيقة للوحة وفق الدليل الفني.",
      "en": "Verify display PMIC ELVDD/ELVSS rails against service documentation."
    },
    "repairSteps": [
      {
        "ar": "اللوحات المكسورة أو التالفة داخلياً تُستبدل كوحدة كاملة غالباً.",
        "en": "Internally cracked or degraded OLED panels typically require full module swap."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-microscope"
    ],
    "safety": "esd",
    "gallery": [
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "بيئة عمل نظيفة ومبطنة لتفادي إتلاف اللوحات الحساسة وشرائط COF.",
          "en": "Clean ESD-protected display bench handling fragile panel assemblies."
        }
      },
      {
        "src": "./assets/images/microscope-smd.jpg",
        "caption": {
          "ar": "فحص مسارات التوصيل الدقيقة وحواف الشاشة تحت المجهر.",
          "en": "Inspecting micro-connectors and flex bond areas under stereo optics."
        }
      },
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "شرائح PMIC الخاصة بجهود ELVDD وELVSS للشاشة.",
          "en": "Compact QFN display PMIC and serial memory package reference."
        }
      }
    ]
  },
  {
    "id": "dev-tv",
    "group": "display",
    "name": {
      "ar": "أجهزة التلفاز (Televisions)",
      "en": "Televisions"
    },
    "image": "./assets/images/smps-board.jpg",
    "subsystems": {
      "ar": "لوحة الطاقة SMPS/PFC، اللوحة الأم الذكية، محرك الإضاءة الخلفية، T-CON، ومكبرات الصوت.",
      "en": "SMPS+PFC power board, smart mainboard, LED driver, T-CON, and audio amp."
    },
    "working": {
      "ar": "توفر لوحة الطاقة جهود الاستعداد أولاً، وعند تشغيل المستخدم تفعّل إشارة PS_ON جهود العمل العالية وPFC.",
      "en": "Standby rail runs continuously; PS_ON asserts PFC, main rails, and backlight driver."
    },
    "faults": {
      "ar": "لا يوجد مؤشر استعداد، وميض اللمبة الحمراء، إعادة تشغيل متكررة، أو غياب الإضاءة.",
      "en": "No standby LED, blink-code faults, boot loop, or audio without backlight."
    },
    "measurements": {
      "ar": "فحص جهود الاستعداد والمكثفات المنتفخة، وفحص فصل الإضاءة عن اللوحة.",
      "en": "Inspect bulk caps, measure standby vs main rails, isolate backlight strings."
    },
    "repairSteps": [
      {
        "ar": "فرّغ مكثفات الجهد العالي (PFC ~380–400VDC نموذجياً) بأمان قبل اللمس!",
        "en": "Always verify high-voltage PFC bulk capacitors (~380–400VDC typ.) are discharged before handling!"
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-esr",
      "tool-oscilloscope",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "لوحة طاقة التلفاز SMPS+PFC تظهر المكثفات الكبيرة ومنطقة العزل الساخنة.",
          "en": "TV SMPS power board highlighting HV bulk caps and isolation slot."
        }
      },
      {
        "src": "./assets/images/tv-led-backlight-repair.jpg",
        "caption": {
          "ar": "اختبار الإضاءة الخلفية عند وجود صوت بدون صورة في التلفاز.",
          "en": "Diagnosing audio-with-dark-screen faults by inspecting backlight strips."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مقارنة المكثفات المنتفخة في خرج لوحة الطاقة مقابل بدائل جديدة.",
          "en": "Bulging TV PSU output capacitors vs new 105°C Low-ESR replacements."
        }
      }
    ]
  },
  {
    "id": "dev-printers",
    "group": "network",
    "name": {
      "ar": "الطابعات (Printers)",
      "en": "Printers (Inkjet & Laser)"
    },
    "image": "./assets/images/smps-board.jpg",
    "subsystems": {
      "ar": "مزود الطاقة، وحدة التنسيق Formatter، المحركات والحساسات البصرية، ووحدة الصهر الحراري Fuser (ليزر).",
      "en": "PSU, formatter board, stepper motors/optical sensors, printhead or laser fuser unit."
    },
    "working": {
      "ar": "تنسق اللوحة حركة الورق وإشارات الليزر أو الحبر مع مراقبة دقيقة لحرارة وحدة الصهر.",
      "en": "Coordinates mechanical paper feed with thermal fuser control or piezoelectric/thermal printheads."
    },
    "faults": {
      "ar": "انحشار ورق وهمي بسبب حساس تالف، خطأ حرارة Fuser، انسداد الرأس، أو عدم تشغيل.",
      "en": "False paper jams from optical flags, fuser thermistor/lamp errors, clogged heads, dead PSU."
    },
    "measurements": {
      "ar": "استمرارية السخان والمصهر الحراري، مقاومة حساس الحرارة، وجهود 24V/5V.",
      "en": "Fuser thermal fuse/lamp continuity, thermistor curve, and 24V/5V PSU rails."
    },
    "repairSteps": [
      {
        "ar": "انتبه لحرارة وحدة الصهر العالية والجهد المنزلي المباشر فيها.",
        "en": "Allow laser fuser assemblies to cool completely and isolate mains power before servicing."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "مزود الطاقة الداخلي الذي يغذي محركات الورق ولوحة التنسيق Formatter.",
          "en": "Internal printer SMPS powering stepper motors and formatter logic."
        }
      },
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "حساسات بصرية (Photo-Interrupter) وحساسات حرارة NTC لوحدة الصهر.",
          "en": "Optical slot sensors and NTC thermistors typical in printer fuser/feed paths."
        }
      },
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "عناصر TRIAC وريليهات التحكم بسخان وحدة الصهر في طابعات الليزر.",
          "en": "TRIAC and relay AC switches controlling high-wattage laser fuser heaters."
        }
      }
    ]
  },
  {
    "id": "dev-routers",
    "group": "network",
    "name": {
      "ar": "أجهزة التوجيه (Routers)",
      "en": "Routers"
    },
    "image": "./assets/images/dcdc-buck-module.jpg",
    "subsystems": {
      "ar": "محول خارجي، دوائر Buck داخلية، معالج الشبكة، ذاكرة Flash/RAM، ومضخمات Wi-Fi.",
      "en": "External DC adapter, internal Buck rails, SoC, Flash/RAM, Ethernet magnetics, RF front-end."
    },
    "working": {
      "ar": "تعمل على جهد منخفض (عادة 9–12V DC) وتخفضه داخلياً إلى 3.3V و1.8V و1.2V.",
      "en": "External DC input stepped down internally to multiple core and radio rails."
    },
    "faults": {
      "ar": "تذبذب أو انقطاع متكرر (بسبب ضعف المحول الخارجي)، وميض كل الأضواء، أو تلف منفذ WAN/LAN بعد الصواعق.",
      "en": "Random drops from weak wall adapter, bricked flash, or surge-damaged Ethernet port."
    },
    "measurements": {
      "ar": "اختبار المحول الخارجي تحت الحمل، ثم فحص منظمات Buck وذاكرة Flash.",
      "en": "Load-test the external adapter first, then inspect internal Buck caps and rails."
    },
    "repairSteps": [
      {
        "ar": "تحقق من المحول الخارجي قبل فتح الجهاز — سبب شائع جداً لعدم الاستقرار.",
        "en": "Always verify adapter voltage under load before opening the router."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-psu",
      "tool-programmer"
    ],
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "منظمات DC-DC Buck الداخلية التي تحول 12V إلى 3.3V و1.2V.",
          "en": "Internal DC-DC Buck regulators stepping adapter voltage down to core rails."
        }
      },
      {
        "src": "./assets/images/cmp-mcu-memory.jpg",
        "caption": {
          "ar": "شريحة الذاكرة SPI Flash وملقط SOP8 المستخدم في استعادة الفيرموير.",
          "en": "SOIC-8 Flash memory chip and test clip for router firmware recovery."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "اختبار المحول الخارجي تحت الحمل وفحص سلامة خط الدخل.",
          "en": "Checking external wall adapter rail sag and internal board impedance."
        }
      }
    ]
  },
  {
    "id": "dev-modems",
    "group": "network",
    "name": {
      "ar": "أجهزة المودم (Modems)",
      "en": "Modems (DSL / Fiber ONT)"
    },
    "image": "./assets/images/dcdc-buck-module.jpg",
    "subsystems": {
      "ar": "واجهة الخط (DSL أو ضوئي PON)، حماية الصواعق TVS، منظمات الطاقة، ومعالج الشبكة.",
      "en": "Line interface (DSL transformer / fiber transceiver), surge TVS, DC-DC regulators, SoC."
    },
    "working": {
      "ar": "تربط بين خط المزود (نحاسي أو ألياف) وشبكة الإيثرنت المحلية.",
      "en": "Demodulates WAN copper or optical signal into local Ethernet packets."
    },
    "faults": {
      "ar": "تلف مدخل الخط بسبب الصواعق، عدم مزامنة الإشارة، أو جفاف مكثفات التغذية.",
      "en": "Surge-damaged line interface, sync loss, or aged power capacitors."
    },
    "measurements": {
      "ar": "فحص عنصر الحماية TVS والفيوز ومقاومات الدخل وخطوط التغذية.",
      "en": "Check input surge arrestor/TVS, fuse, and DC regulator outputs."
    },
    "repairSteps": [
      {
        "ar": "لا تنظر مباشرة داخل منفذ الألياف الضوئية النشط — خطر على شبكية العين.",
        "en": "Never stare directly into an active fiber optic connector — invisible laser eye hazard."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-esr"
    ],
    "safety": "low-voltage",
    "gallery": [
      {
        "src": "./assets/images/dcdc-buck-module.jpg",
        "caption": {
          "ar": "مراحل التنظيم الداخلية ومكثفات الترشيح على لوحة مودم حديث.",
          "en": "Internal Buck conversion and filtering stages inside a modern modem."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "مكثفات التنعيم المتدهورة سبب رئيسي لانقطاع الاتصال وإعادة التشغيل.",
          "en": "Aged electrolytic caps causing modem drops and reboot loops."
        }
      },
      {
        "src": "./assets/images/multimeter-diode-test.jpg",
        "caption": {
          "ar": "فحص عناصر الحماية ضد الصواعق عند مدخل الخط.",
          "en": "Probing surge protection components along WAN input paths."
        }
      }
    ]
  },
  {
    "id": "dev-switches",
    "group": "network",
    "name": {
      "ar": "مبدلات الشبكة (Switches / PoE)",
      "en": "Network Switches"
    },
    "image": "./assets/images/smps-board.jpg",
    "subsystems": {
      "ar": "مزود طاقة داخلي، دوائر PoE (إن وجدت)، محولات الإيثرنت، ومصفوفة التبديل Switch ASIC.",
      "en": "Internal PSU, optional PoE controller (typ. 48–54V), Ethernet magnetics, switch ASIC."
    },
    "working": {
      "ar": "توجّه الإطارات بين المنافذ بسرعة عتادية، وتغذي بعض الأنواع الأجهزة عبر الكابل PoE.",
      "en": "Hardware frame switching between ports; PoE variants inject high-voltage DC safely."
    },
    "faults": {
      "ar": "تلف مزود الطاقة، تعطل منفذ مفرد، أو قصر في قناة PoE.",
      "en": "Failed PSU caps, dead individual port magnetics, or shorted PoE MOSFET."
    },
    "measurements": {
      "ar": "جهد المزود الرئيسي وخطوط PoE إن وجدت مع فحص الحرارة.",
      "en": "Main PSU rails, PoE bus voltage, and thermal scan of magnetics/PHY ICs."
    },
    "repairSteps": [
      {
        "ar": "استبدل مكثفات المزود المتدهورة وأعد اختبار كل منفذ على حدة.",
        "en": "Recap aged PSU electrolytics and verify each port link independently."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-esr",
      "tool-thermal"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "مزود الطاقة الداخلي للـ Switch ودوائر توليد خط PoE عند الحاجة.",
          "en": "Internal AC-DC PSU supplying switch ASIC and optional PoE rails."
        }
      },
      {
        "src": "./assets/images/cmp-inductors.jpg",
        "caption": {
          "ar": "ملفات وخوانق ترشيح الضوضاء EMI وممانعات التطابق.",
          "en": "Common-mode chokes and inductors filtering high-speed switching noise."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "فحص واستبدال مكثفات الخرج المنتفخة لإعادة استقرار المنافذ.",
          "en": "Replacing bulging PSU capacitors to restore stable multi-port operation."
        }
      }
    ]
  },
  {
    "id": "dev-ups",
    "group": "power",
    "name": {
      "ar": "أجهزة الطاقة الاحتياطية (UPS)",
      "en": "Uninterruptible Power Supply (UPS)"
    },
    "image": "./assets/images/battery-bms.jpg",
    "subsystems": {
      "ar": "البطارية (غالباً Lead-Acid/AGM)، دائرة الشحن، العاكس Inverter، محول التحويل، وريليه التبديل.",
      "en": "Battery bank (AGM/VRLA or LiFePO4), charger, inverter MOSFETs, transformer, transfer relays."
    },
    "working": {
      "ar": "يراقب جهد الشبكة، ويشحن البطارية، وعند الانقطاع يحوّل الحمل للعاكس خلال أجزاء من الثانية.",
      "en": "Monitors line AC, float-charges batteries, and switches load to inverter during outages."
    },
    "faults": {
      "ar": "فصل فوري عند انقطاع الكهرباء (بطارية منتهية غالباً)، صفير مستمر، عدم شحن، أو قصر في MOSFET العاكس.",
      "en": "Instant drop on outage (aged battery), continuous fault beep, no charge, shorted inverter FETs."
    },
    "measurements": {
      "ar": "جهد البطارية تحت الحمل (لا يكفي الجهد الفارغ!)، تيار الشحن، ونقاط تلامس الريليه.",
      "en": "Battery voltage under load (open-circuit V is misleading!), charge voltage, and relay contacts."
    },
    "repairSteps": [
      {
        "ar": "افصل البطارية والكهرباء قبل الفحص، وتأكد من عدم انتفاخ أو سخونة البطارية.",
        "en": "Disconnect BOTH mains and internal batteries before probing inverter power stages."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-eload",
      "tool-oscilloscope",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/battery-bms.jpg",
        "caption": {
          "ar": "فحص بنك البطاريات وأسلاك التوصيل وتجنب الانتفاخ والحرارة.",
          "en": "Battery pack inspection, harness checks, and thermal safety monitoring."
        }
      },
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "مكونات العاكس الداخلي: المحول الحلقي، قضبان النحاس، وريليهات التحويل.",
          "en": "UPS internal inverter stage with toroidal transformer and transfer relays."
        }
      },
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "ريليهات التحويل المسؤولة عن الانتقال بين الشبكة والبطارية.",
          "en": "Electromechanical relays switching load between utility and inverter."
        }
      }
    ]
  },
  {
    "id": "dev-inverters",
    "group": "power",
    "name": {
      "ar": "العاكسات (Inverters)",
      "en": "Power Inverters"
    },
    "image": "./assets/images/ups-inverter-board.jpg",
    "subsystems": {
      "ar": "مرحلة DC-DC Boost، ناقل DC العالي، قنطرة H-Bridge (IGBT/MOSFET)، مرشح LC، ومتحكم PWM.",
      "en": "DC-DC boost stage, HV DC bus, H-bridge (IGBT/MOSFET), LC sine filter, PWM/DSP control."
    },
    "working": {
      "ar": "يرفع الجهد المستمر المنخفض (12/24/48V) إلى ناقل عالٍ ثم يقطّعه بتعديل SPWM لتوليد موجة جيبية مترددة.",
      "en": "Boosts battery DC to high-voltage bus, then synthesizes AC via SPWM H-bridge modulation."
    },
    "faults": {
      "ar": "انفجار MOSFET/IGBT، رمز حماية Overload/Bus High، عدم استقرار الموجة، أو عطل المروحة.",
      "en": "Blown MOSFET/IGBT bridge, bus fault errors, distorted output sine, cooling failure."
    },
    "measurements": {
      "ar": "افحص مفاتيح القنطرة، مقاومات البوابة، ودوائر قيادة البوابة قبل تشغيل الجهاز.",
      "en": "Verify H-bridge switches, gate resistors, and driver ICs thoroughly before re-energizing."
    },
    "repairSteps": [
      {
        "ar": "التشغيل الأولي بعد الإصلاح يتم عبر مزود محدد التيار أو لمبة حماية متسلسلة تحت إشراف مؤهل.",
        "en": "First power-up requires current limiting by qualified technicians only — high energy arc hazard."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-oscilloscope",
      "tool-eload",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "توزيع قنطرة H-Bridge مع صفوف MOSFET/IGBT ومكثفات DC-Link.",
          "en": "Pure sine inverter internal layout showing H-bridge bank and busbars."
        }
      },
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح IGBT وMOSFET عالية الجهد بعبوات TO-247 للتثبيت على المشتتات.",
          "en": "Heatsink-ready TO-247 IGBT and MOSFET power switches."
        }
      },
      {
        "src": "./assets/images/cmp-caps-fault-comparison.jpg",
        "caption": {
          "ar": "آثار الانفجار الحراري التي تحتم فحص دوائر القيادة قبل التبديل.",
          "en": "Damaged power semiconductor warning against blind switch swaps."
        }
      }
    ]
  },
  {
    "id": "dev-audio",
    "group": "power",
    "name": {
      "ar": "معدات الصوت والمكبرات (Audio Equipment)",
      "en": "Audio Equipment & Amplifiers"
    },
    "image": "./assets/images/audio-amp-pcb.jpg",
    "subsystems": {
      "ar": "مزود ثنائي ±V، مرحلة ما قبل التضخيم، مرحلة القدرة Class AB/D، ودائرة حماية السماعات.",
      "en": "Dual ±V PSU, preamp stage, Class AB/D output stage, DC-offset speaker protection relay."
    },
    "working": {
      "ar": "تضخم إشارات صغيرة بالملي فولت إلى إشارات قدرة كافية لقيادة ملفات السماعات.",
      "en": "Amplifies millivolt audio signals cleanly to drive low-impedance speaker coils."
    },
    "faults": {
      "ar": "طنين (Hum بسبب مكثفات التنعيم)، تشويه، خروج جهد مستمر DC يفصل الريليه، أو احتراق الترانزستورات.",
      "en": "50/60Hz hum (filter caps), distortion, DC offset tripping relay, blown output pairs."
    },
    "measurements": {
      "ar": "تحقق من توازن ±V، وجود جهد DC عند الخرج قبل الريليه (يجب أن يكون ≈ 0V)، وشكل الموجة.",
      "en": "Measure ±V rails, DC offset at speaker relay (< 50 mV typ.), and sine clipping via DSO."
    },
    "repairSteps": [
      {
        "ar": "استخدم مقاومة حمل وهمي (Dummy Load) عند اختبار المكبر بدلاً من إتلاف سماعة حقيقية.",
        "en": "Always test repaired amplifiers into a power dummy load before attaching speakers."
      }
    ],
    "tools": [
      "tool-oscilloscope",
      "tool-funcgen",
      "tool-dmm",
      "tool-esr"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/audio-amp-pcb.jpg",
        "caption": {
          "ar": "لوحة مكبر صوت Class AB مع مكثفات تنعيم ثنائية وملفات خرج.",
          "en": "Stereo Class AB amplifier PCB with dual filter caps and output coils."
        }
      },
      {
        "src": "./assets/images/cmp-ics-regulators.jpg",
        "caption": {
          "ar": "شرائح المضخم العملياتي (Op-Amp) المستخدمة في مرحلة التكبير الأولي.",
          "en": "DIP-8/SOIC-8 op-amp ICs driving audio preamp and feedback stages."
        }
      },
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "ريليه حماية السماعات لفصل الخرج فوراً عند تسرب جهد مستمر DC.",
          "en": "Speaker-protection relay guarding voice coils against DC offset."
        }
      }
    ]
  },
  {
    "id": "dev-appliances",
    "group": "power",
    "name": {
      "ar": "الأجهزة المنزلية الإلكترونية",
      "en": "Home Appliances (Control Boards)"
    },
    "image": "./assets/images/pcb-mosfet.jpg",
    "subsystems": {
      "ar": "لوحة تحكم بمتحكم دقيق، مزود خافض/SMPS، ترياكات وريليهات، وحساسات حرارة/مستوى.",
      "en": "MCU control PCB, capacitive dropper or SMPS PSU, TRIACs/relays, NTC & hall sensors."
    },
    "working": {
      "ar": "تقرأ الحساسات وتبدّل المضخات والصمامات والسخانات والكمبريسور عبر ريليهات وترياكات.",
      "en": "Closed-loop sensor monitoring driving valves, pumps, heaters, and compressors."
    },
    "faults": {
      "ar": "لا تضيء اللوحة، عمل مستمر للسخان/المضخة، أو رموز خطأ حساس.",
      "en": "Dead display PSU, stuck heater/pump TRIAC, or sensor fault codes."
    },
    "measurements": {
      "ar": "انتبه أن مزودات الخفض السعوية غير معزولة كهربائياً عن الشبكة!",
      "en": "Warning: capacitive-dropper appliance boards are LIVE at mains potential!"
    },
    "repairSteps": [
      {
        "ar": "تحقق من سلامة المحرك/الصمام الخارجي قبل استبدال ترياك اللوحة المحترق.",
        "en": "Test external loads for shorts before replacing blown board switches."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-esr",
      "tool-soldering"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/cmp-thyristors-relays.jpg",
        "caption": {
          "ar": "ترياكات وريليهات التحكم بالمضخة والسخان وصمامات المياه.",
          "en": "Board-level TRIACs and PCB relays driving appliance motors and heaters."
        }
      },
      {
        "src": "./assets/images/cmp-sensors.jpg",
        "caption": {
          "ar": "حساسات الحرارة NTC والحساسات البصرية ومراقبة المستوى.",
          "en": "NTC thermal probes and optical sensors feeding MCU control loops."
        }
      },
      {
        "src": "./assets/images/smps-board.jpg",
        "caption": {
          "ar": "مراحل تغذية لوحة التحكم وتحذير العزل من الجهد المنزلي المباشر.",
          "en": "Control board power supply illustrating live-mains isolation boundaries."
        }
      }
    ]
  },
  {
    "id": "dev-industrial",
    "group": "power",
    "name": {
      "ar": "الإلكترونيات الصناعية (PLC / VFD)",
      "en": "Industrial Electronics (PLC / VFD)"
    },
    "image": "./assets/images/ups-inverter-board.jpg",
    "subsystems": {
      "ar": "مغيرات سرعة المحركات VFD، وحدات PLC، مزودات 24V، دوائر عزل وحماية EMI.",
      "en": "Variable frequency drives (VFD), PLCs, 24V DIN PSUs, opto-isolated I/O, EMI filters."
    },
    "working": {
      "ar": "تحكم عالي الاعتمادية في المحركات والعمليات الصناعية ضمن بيئات حرارية وكهرومغناطيسية قاسية.",
      "en": "Ruggedized automation hardware operating in harsh thermal and electrical noise environments."
    },
    "faults": {
      "ar": "فشل مكثفات DC-Link، تلف وحدات IGBT، أعطال مصادر 24V الداخلية، أو مداخل معزولة.",
      "en": "Aged DC-Link capacitor banks, failed IGBT modules, 24V PSU faults, blown I/O optos."
    },
    "measurements": {
      "ar": "تتطلب تأهيلاً متخصصاً ومعدات قياس CAT III/IV ووسائل وقاية شخصية من القوس الكهربائي.",
      "en": "Requires qualified industrial technicians, CAT III/IV instruments, and arc-flash safety procedures."
    },
    "repairSteps": [
      {
        "ar": "اتبع إجراءات القفل والوسم (LOTO) وتأكد من تفريغ مكثفات DC-Link (500–800VDC) بالكامل.",
        "en": "Follow Lockout/Tagout (LOTO) and verify complete discharge of high-energy DC-Link capacitors."
      }
    ],
    "tools": [
      "tool-dmm",
      "tool-oscilloscope",
      "tool-esr",
      "tool-thermal"
    ],
    "safety": "high-voltage",
    "gallery": [
      {
        "src": "./assets/images/ups-inverter-board.jpg",
        "caption": {
          "ar": "مكثفات DC-Link وقضبان نحاس سميكة في أجهزة التحكم الصناعي والعاكسات.",
          "en": "Heavy-duty DC-link capacitor bank and busbars inside industrial gear."
        }
      },
      {
        "src": "./assets/images/cmp-transistors.jpg",
        "caption": {
          "ar": "مفاتيح IGBT عالية القدرة المستخدمة في مغيرات السرعة VFD.",
          "en": "High-voltage TO-247 IGBTs used across industrial drive stages."
        }
      },
      {
        "src": "./assets/images/cmp-transformers-opto.jpg",
        "caption": {
          "ar": "العوازل الضوئية ومحولات النبضات لحماية مداخل PLC وقيادة البوابات.",
          "en": "Optocouplers and pulse transformers isolating industrial I/O stages."
        }
      }
    ]
  }
];
