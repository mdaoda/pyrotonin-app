// قاعدة بيانات أسئلة وأخطاء PYROTONIN (العربية الفصحى)
// جميع نواتج الأكواد تم التحقق منها بتشغيلها فعلياً عبر Python 3

window.PYRO_CONFIG = {
  appName: "PYROTONIN",
  tagline: "بَرْمِج طريقك نحو السعادة",
  tiktokHandle: "@pyrotonin",
  tiktokUrl: "https://www.tiktok.com/@pyrotonin",
  // ضع لاحقاً معرّفات AdSense (للويب) أو AdMob (عند التحويل بـ Capacitor)
  ads: {
    provider: "demo", // "demo" | "adsense" | "admob"
    bannerClient: "",
    bannerSlot: "",
    rewardedDurationMs: 2400
  }
};

window.PYRO_CATEGORIES = [
  { id: "basics", title: "الأساسيات", desc: "الأنواع والعمليات", color: "#45B6C9", bg: "rgba(69,182,201,0.12)" },
  { id: "traps", title: "فخاخ شائعة", desc: "ألغاز للمتابعين", color: "#F27D3D", bg: "rgba(242,125,61,0.12)" },
  { id: "lists", title: "القوائم والقواميس", desc: "الفهرسة وget", color: "#34D399", bg: "rgba(52,211,153,0.12)" },
  { id: "loops", title: "الحلقات والدوال", desc: "range وdef", color: "#F59E0B", bg: "rgba(245,158,11,0.12)" }
];

window.PYRO_QUESTIONS = [
  {
    id: 1, cat: "basics", level: "مبتدئ",
    title: "ما ناتج هذا الكود؟",
    code: 'print("Py" * 3)',
    options: ["PyPyPy", "Py3", "Py * 3", "TypeError"],
    answer: 0,
    hint: "علامة الضرب (*) مع النصوص لا تجري عملية حسابية، بل تكرّر النص.",
    explain: "في لغة بايثون، ضرب نص بعدد صحيح يُكرّر النص بذلك العدد؛ لذلك تُطبع كلمة Py ثلاث مرات متتالية: PyPyPy."
  },
  {
    id: 2, cat: "basics", level: "مبتدئ",
    title: "ما القيمة التي ستُطبع على الشاشة؟",
    code: "x = 10\ny = 3\nprint(x // y)",
    options: ["3.33", "3", "4", "1"],
    answer: 1,
    hint: "انتبه إلى وجود شرطتين مائلتين (//) وليس شرطة واحدة.",
    explain: "المعامل // هو القسمة الصحيحة (Floor Division)؛ يحذف الجزء العشري ويُرجع الناتج الصحيح فقط وهو 3."
  },
  {
    id: 3, cat: "basics", level: "متوسط",
    title: "ما نوع البيانات الناتج عن القسمة؟",
    code: "print(type(5 / 2).__name__)",
    options: ["int", "float", "double", "number"],
    answer: 1,
    hint: "القسمة العادية (/) في بايثون 3 تُرجع نوعاً عشرياً دائماً.",
    explain: "في بايثون 3، تُعيد عملية القسمة العادية / عدداً عشرياً دائماً من النوع float."
  },
  {
    id: 4, cat: "basics", level: "مبتدئ",
    title: "ما القيمة المنطقية للنص الفارغ؟",
    code: 'print(bool(""))',
    options: ["True", "False", "None", "Error"],
    answer: 1,
    hint: "في بايثون، تُعدّ القيم الفارغة خاطئة منطقياً (Falsy).",
    explain: 'أي نص فارغ "" أو قائمة فارغة [] يُحوَّل إلى False عند تمريره إلى الدالة bool().'
  },
  {
    id: 5, cat: "basics", level: "مبتدئ",
    title: "كم يبلغ طول هذا النص؟",
    code: 'text = "Pyro"\nprint(len(text))',
    options: ["3", "4", "5", "Error"],
    answer: 1,
    hint: "الدالة len() تحسب عدد الأحرف الموجودة داخل النص.",
    explain: "النص \"Pyro\" يتكوّن من 4 أحرف (P, y, r, o)، لذلك تُعيد len(text) القيمة 4."
  },
  {
    id: 6, cat: "traps", level: "مبتدئ",
    title: "انتبه! ما ناتج هذه العملية؟",
    code: 'print("5" + "5")',
    options: ["10", "55", "5 5", "TypeError"],
    answer: 1,
    hint: "كلا الرقمين موضوعان داخل علامتي تنصيص.",
    explain: "علامتا التنصيص تجعلان القيمتين نصوصاً (str)، لذا فإن + تقوم بدمج النصين معاً فتصبح النتيجة 55."
  },
  {
    id: 7, cat: "traps", level: "متوسط",
    title: "تحدٍ ذكي! ما طول القائمة a؟",
    code: "a = [1, 2]\nb = a\nb.append(3)\nprint(len(a))",
    options: ["2", "3", "1", "Error"],
    answer: 1,
    hint: "هل أنشأت العبارة b = a نسخة جديدة، أم مرجعاً لنفس القائمة؟",
    explain: "العبارة b = a تجعل المتغيرين يشيران إلى القائمة نفسها في الذاكرة؛ لذا فإن إضافة 3 إلى b تُضاف فعلياً إلى a ليصبح طولها 3."
  },
  {
    id: 8, cat: "traps", level: "متوسط",
    title: "تذكّر أولوية العمليات الحسابية!",
    code: "print(10 % 3 + 2 * 2)",
    options: ["6", "5", "8", "10"],
    answer: 1,
    hint: "نفّذ باقي القسمة (%) والضرب (*) أولاً، ثم اجمع الناتجين.",
    explain: "باقي قسمة 10 على 3 هو 1، ونتيجة 2 * 2 هي 4، ومجموعهما يساوي 5."
  },
  {
    id: 9, cat: "traps", level: "متقدم",
    title: "ما ناتج جمع القيم المنطقية؟",
    code: "print(True + True + False)",
    options: ["True", "2", "1", "TypeError"],
    answer: 1,
    hint: "في بايثون، تُعامل القيمة True كـ 1 وFalse كـ 0 عند الجمع.",
    explain: "نوع bool يرث من int في بايثون؛ لذا فإن True + True + False يساوي 1 + 1 + 0 = 2."
  },
  {
    id: 10, cat: "traps", level: "متقدم",
    title: "ما ناتج مقارنة القائمتين؟",
    code: "x = [1, 2]\ny = [1, 2]\nprint(x is y)",
    options: ["True", "False", "None", "Error"],
    answer: 1,
    hint: "العامل (==) يقارن المحتوى، أمّا (is) فيقارن موقع الكائن في الذاكرة.",
    explain: "القائمتان x وy متساويتان في القيمة (x == y تعطي True)، لكنهما كائنان مختلفان في الذاكرة، لذا فإن x is y تُعيد False."
  },
  {
    id: 11, cat: "lists", level: "مبتدئ",
    title: "ما العنصر الذي سيُطبع؟",
    code: "nums = [1, 2, 3, 4]\nprint(nums[-2])",
    options: ["2", "3", "4", "IndexError"],
    answer: 1,
    hint: "الفهرسة السالبة تبدأ من نهاية القائمة: ‎-1‎ هو العنصر الأخير.",
    explain: "الفهرس ‎-1‎ يشير إلى 4، والفهرس ‎-2‎ يشير إلى العنصر قبل الأخير وهو 3."
  },
  {
    id: 12, cat: "lists", level: "متوسط",
    title: "ماذا تفعل الدالة get هنا؟",
    code: 'd = {"a": 1, "b": 2}\nprint(d.get("c", 0))',
    options: ["KeyError", "None", "0", "1"],
    answer: 2,
    hint: 'المفتاح "c" غير موجود، لكن هناك قيمة افتراضية مرّرناها.',
    explain: 'الدالة get تمنع حدوث KeyError؛ وعندما لا تجد المفتاح "c" تُرجع القيمة الافتراضية 0.'
  },
  {
    id: 13, cat: "lists", level: "متوسط",
    title: "ما الحرف الناتج عن الفهرسة المزدوجة؟",
    code: 'words = ["a", "bb", "ccc"]\nprint(words[1][0])',
    options: ["a", "b", "c", "IndexError"],
    answer: 1,
    hint: "words[1] يعطيك الكلمة الثانية، ثم [0] يأخذ أول حرف منها.",
    explain: 'العنصر ذو الفهرس 1 هو النص "bb"، وأول حرف فيه (الفهرس 0) هو الحرف b.'
  },
  {
    id: 14, cat: "lists", level: "متوسط",
    title: "ما ناتج التقطيع (Slicing) التالي؟",
    code: "nums = [10, 20, 30, 40]\nprint(nums[1:3])",
    options: ["[20, 30]", "[20, 30, 40]", "[10, 20, 30]", "[30, 40]"],
    answer: 0,
    hint: "في التقطيع، الفهرس الأول داخل النطاق، والأخير غير مشمول.",
    explain: "التقطيع [1:3] يأخذ العناصر ذات الفهرس 1 و2 فقط، فتكون النتيجة [20, 30]."
  },
  {
    id: 15, cat: "lists", level: "متقدم",
    title: "كم عنصراً يبقى في المجموعة (set)؟",
    code: "s = {1, 2, 2, 3, 3, 3}\nprint(len(s))",
    options: ["6", "3", "4", "1"],
    answer: 1,
    hint: "المجموعات (set) في بايثون لا تحتفظ بالعناصر المكرّرة.",
    explain: "تُزيل المجموعة القيم المكرّرة تلقائياً فتبقى العناصر {1, 2, 3}، وطولها 3."
  },
  {
    id: 16, cat: "loops", level: "مبتدئ",
    title: "ما المجموع النهائي للمتغير total؟",
    code: "total = 0\nfor i in range(4):\n    total += i\nprint(total)",
    options: ["10", "6", "4", "3"],
    answer: 1,
    hint: "الدالة range(4) تولّد الأرقام من 0 وحتى 3 فقط.",
    explain: "تجمع الحلقة القيم 0 + 1 + 2 + 3، والنتيجة النهائية هي 6."
  },
  {
    id: 17, cat: "loops", level: "متوسط",
    title: "ما ناتج استدعاء الدالة؟",
    code: "def f(x, y=2):\n    return x ** y\nprint(f(3))",
    options: ["6", "9", "8", "TypeError"],
    answer: 1,
    hint: "للمتغير y قيمة افتراضية، والعامل ** يعني الأُس.",
    explain: "عند تمرير 3 فقط تأخذ y قيمتها الافتراضية 2، فيصبح الحساب 3 أُس 2 ويساوي 9."
  },
  {
    id: 18, cat: "loops", level: "متوسط",
    title: "كم مرة تُنفَّذ عبارة print؟",
    code: "for i in range(1, 6, 2):\n    print(i)",
    options: ["2", "3", "4", "5"],
    answer: 1,
    hint: "الرقم الثالث (2) هو مقدار الخطوة بين كل رقم وآخر.",
    explain: "تولّد range(1, 6, 2) القيم: 1 ثم 3 ثم 5، أي تُطبع 3 مرات."
  },
  {
    id: 19, cat: "loops", level: "متوسط",
    title: "ماذا تعيد الدالة التي لا تحتوي على return؟",
    code: "def greet():\n    x = 5\nprint(greet())",
    options: ["5", "None", "0", "Error"],
    answer: 1,
    hint: "كل دالة في بايثون تُعيد قيمة افتراضية إذا لم يُكتب return.",
    explain: "عندما تنتهي الدالة بدون عبارة return، فإن بايثون تُعيد القيمة الخاصة None تلقائياً."
  },
  {
    id: 20, cat: "loops", level: "متقدم",
    title: "ما ناتج قائمة التوليد المختصرة؟",
    code: "print([x * 2 for x in range(3)])",
    options: ["[0, 2, 4]", "[2, 4, 6]", "[0, 1, 2]", "[0, 2, 4, 6]"],
    answer: 0,
    hint: "range(3) تعطي 0 و1 و2، وكل قيمة تُضرب في 2.",
    explain: "يُضرب كل عنصر من range(3) في 2 فتنتج القائمة [0, 2, 4]."
  }
];

window.PYRO_ERRORS = [
  {
    name: "IndentationError",
    short: "خطأ في المسافات البادئة",
    meaning: "تعتمد لغة بايثون على المسافات في بداية السطر لتحديد الكتل البرمجية داخل if وfor وdef.",
    bad: "if 5 > 2:\nprint('صح')",
    fix: "if 5 > 2:\n    print('صح')"
  },
  {
    name: "TypeError",
    short: "عدم توافق أنواع البيانات",
    meaning: "يحدث عندما تحاول تنفيذ عملية غير مسموحة بين نوعين مختلفين مثل جمع نص مع رقم مباشرة.",
    bad: 'age = 20\nprint("العمر: " + age)',
    fix: 'age = 20\nprint("العمر: " + str(age))'
  },
  {
    name: "IndexError",
    short: "الفهرس خارج حدود القائمة",
    meaning: "تحاول الوصول إلى عنصر برقْم غير موجود في القائمة. تذكّر أن العدّ يبدأ من الصفر!",
    bad: "nums = [10, 20]\nprint(nums[2])",
    fix: "nums = [10, 20]\nprint(nums[1])  # الناتج 20"
  },
  {
    name: "KeyError",
    short: "مفتاح غير موجود في القاموس",
    meaning: "طلبت قيمة مفتاح غير موجود داخل dict. استخدم الدالة get() لتجنّب توقف البرنامج.",
    bad: 'user = {"name": "علي"}\nprint(user["email"])',
    fix: 'user = {"name": "علي"}\nprint(user.get("email", "غير متوفر"))'
  },
  {
    name: "NameError",
    short: "متغير أو دالة غير معرّفة",
    meaning: "استخدمت اسماً قبل تعريفه، أو هناك خطأ إملائي في حرف واحد (بايثون حساسة لحالة الأحرف).",
    bad: "score = 10\nprint(Score)",
    fix: "score = 10\nprint(score)"
  },
  {
    name: "SyntaxError",
    short: "خطأ في صياغة الكود",
    meaning: "نقص في علامة ترقيم مثل النقطتين الرأسيتين (:) أو قوس غير مغلق أو علامة تنصيص ناقصة.",
    bad: 'if x == 5\n    print("خمسة")',
    fix: 'if x == 5:\n    print("خمسة")'
  },
  {
    name: "ValueError",
    short: "نوع صحيح لكن قيمة غير صالحة",
    meaning: "مثلاً محاولة تحويل نص غير رقمي مثل \"abc\" إلى عدد صحيح باستخدام int().",
    bad: 'num = int("abc")',
    fix: 'raw = "42"\nnum = int(raw) if raw.isdigit() else 0'
  },
  {
    name: "ZeroDivisionError",
    short: "القسمة على صفر غير ممكنة",
    meaning: "حاول البرنامج قسمة عدد على صفر؛ تحقّق من المقام قبل تنفيذ القسمة.",
    bad: "result = 10 / 0",
    fix: "b = 0\nresult = 10 / b if b != 0 else 0"
  }
];

window.PYRO_LEADERBOARD = [
  { name: "أحمد الساعدي", handle: "@ahmed_py", xp: 680, streak: 14 },
  { name: "سارة العتيبي", handle: "@sara_codes", xp: 590, streak: 11 },
  { name: "يوسف الدليمي", handle: "@yousef_dev", xp: 470, streak: 9 },
  { name: "مريم الحسن", handle: "@mariam_py", xp: 320, streak: 6 }
];
