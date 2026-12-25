export const SECTIONS = [
  {
    id: 'arithmetic',
    title: 'الحساب والعمليات',
    shortTitle: 'الحساب',
    description: 'الكسور، النسب المئوية، التناسب الطردي والعكسي، وترتيب العمليات الحسابية.',
    icon: 'calculator',
    color: 'linear-gradient(145deg, #14b8a6, #0f766e)',
    chipBg: '#ccfbf1',
    chipText: '#115e59',
    quickTip: 'حوّل النسب المئوية الشائعة إلى كسور (٢٥٪ = ربع، ٢٠٪ = خُمس) لتوفير الوقت.',
  },
  {
    id: 'algebra',
    title: 'الجبر والمعادلات',
    shortTitle: 'الجبر',
    description: 'المعادلات الخطية والتربيعية، المتباينات، الأسس، والمتتابعات العددية.',
    icon: 'sigma',
    color: 'linear-gradient(145deg, #0ea5e9, #0369a1)',
    chipBg: '#e0f2fe',
    chipText: '#075985',
    quickTip: 'استراتيجية «التجريب في الخيارات» تحل معظم معادلات الجبر خلال ثوانٍ.',
  },
  {
    id: 'geometry',
    title: 'الهندسة والقياس',
    shortTitle: 'الهندسة',
    description: 'الزوايا، المثلثات، الدوائر باستخدام نق، المساحات، المحيطات، والمجسمات.',
    icon: 'compass',
    color: 'linear-gradient(145deg, #f97316, #c2410c)',
    chipBg: '#ffedd5',
    chipText: '#9a3412',
    quickTip: 'احفظ ثلاثيات فيثاغورس الشهيرة: (٣، ٤، ٥) و (٦، ٨، ١٠) و (٥، ١٢، ١٣).',
  },
  {
    id: 'statistics',
    title: 'الإحصاء والرسوم البيانية',
    shortTitle: 'الإحصاء',
    description: 'المتوسط الحسابي، الوسيط، الاحتمالات، وقراءة الأعمدة والمنحنيات البيانية.',
    icon: 'barChart',
    color: 'linear-gradient(145deg, #8b5cf6, #6d28d9)',
    chipBg: '#ede9fe',
    chipText: '#5b21b6',
    quickTip: 'تذكّر القانون الذهبي: المجموع = المتوسط الحسابي × عدد القيم.',
  },
  {
    id: 'comparisons',
    title: 'المقارنات الكمية',
    shortTitle: 'المقارنات',
    description: 'وازن بين القيمة الأولى والقيمة الثانية واكتشف متى تكون المعطيات غير كافية.',
    icon: 'scale',
    color: 'linear-gradient(145deg, #eab308, #b45309)',
    chipBg: '#fef9c3',
    chipText: '#854d0e',
    quickTip: 'جرّب أرقاماً موجبة وسالبة وكسراً بين (٠ و ١) قبل الجزم بأن المعطيات كافية.',
  },
  {
    id: 'word',
    title: 'المسائل اللفظية والحياتية',
    shortTitle: 'المسائل اللفظية',
    description: 'السرعة والمسافة والزمن، معدلات العمل، مسائل الأعمار والأموال، والأيام.',
    icon: 'clock',
    color: 'linear-gradient(145deg, #10b981, #047857)',
    chipBg: '#d1fae5',
    chipText: '#065f46',
    quickTip: 'المسافة = السرعة × الزمن. وفي العمل المشترك: الزمن = حاصل الضرب ÷ المجموع.',
  },
];

export const SECTION_BY_ID = Object.fromEntries(SECTIONS.map((s) => [s.id, s]));

export const DIFFICULTIES = ['سهل', 'متوسط', 'متقدم'];

export const COMPARISON_OPTIONS = [
  'القيمة الأولى أكبر',
  'القيمة الثانية أكبر',
  'القيمتان متساويتان',
  'المعطيات غير كافية',
];
