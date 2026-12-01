export type ReportTabId = 'pnl' | 'sales' | 'inventory';

export interface ReportKpi {
  label: string;
  value: string;
  delta: string;
  positive: boolean;
}

export interface ReportRow {
  unit: string;
  source: string;
  fact: string;
  planDelta: string;
  positive: boolean;
}

export interface ReportChartBar {
  label: string;
  plan: number;
  fact: number;
}

export interface ReportPreviewData {
  id: ReportTabId;
  tabLabel: string;
  title: string;
  period: string;
  sources: string;
  assemblyTime: string;
  manualBaseline: string;
  kpis: ReportKpi[];
  chartTitle: string;
  chartBars: ReportChartBar[];
  rows: ReportRow[];
  auditNote: string;
}

export const REPORT_PREVIEWS: Record<ReportTabId, ReportPreviewData> = {
  pnl: {
    id: 'pnl',
    tabLabel: 'Управлінський P&L',
    title: 'Зведений P&L групи компаній',
    period: 'Листопад 2026 · Закриття місяця',
    sources: '1С:ERP + СберБізнес + бюджети Excel',
    assemblyTime: '4 хв 18 с',
    manualBaseline: '5 год 20 хв вручну',
    kpis: [
      { label: 'Чистий дохід', value: '148,4 млн ₽', delta: '+11,4% до плану', positive: true },
      { label: 'EBITDA', value: '31,2 млн ₽', delta: 'маржа 21,0%', positive: true },
      { label: 'Операційні витрати', value: '24,6 млн ₽', delta: '−3,1% до ліміту', positive: true },
    ],
    chartTitle: 'Дохід та EBITDA за тижнями (млн ₽)',
    chartBars: [
      { label: 'Тиж. 1', plan: 31, fact: 34 },
      { label: 'Тиж. 2', plan: 33, fact: 36 },
      { label: 'Тиж. 3', plan: 34, fact: 35 },
      { label: 'Тиж. 4', plan: 35, fact: 43 },
    ],
    rows: [
      { unit: 'Виробництво · Урал', source: '1С:ERP', fact: '68,2 млн ₽', planDelta: '+9,8%', positive: true },
      { unit: 'Оптова дистрибуція', source: '1С:УТ', fact: '52,9 млн ₽', planDelta: '+14,2%', positive: true },
      { unit: 'Корпоративний сервіс', source: 'Бітрікс24', fact: '27,3 млн ₽', planDelta: '−1,4%', positive: false },
    ],
    auditNote: 'Звірку дебіторської заборгованості та внутрішньогрупових оборотів пройдено без розбіжностей (0 помилок).',
  },
  sales: {
    id: 'sales',
    tabLabel: 'Воронка та маржа',
    title: 'Комерційний звіт B2B-відділів',
    period: 'Тиждень 48 · Щотижневий зріз',
    sources: 'Бітрікс24 + amoCRM + 1С:Бухгалтерія',
    assemblyTime: '3 хв 45 с',
    manualBaseline: '4 год 40 хв вручну',
    kpis: [
      { label: 'Закриті угоди', value: '94,8 млн ₽', delta: '+16,2% до попер. міс.', positive: true },
      { label: 'Середній цикл угоди', value: '19 днів', delta: '−4 дні', positive: true },
      { label: 'Валова маржа', value: '34,6%', delta: '+1,8 п.п.', positive: true },
    ],
    chartTitle: 'Виконання плану підрозділами (млн ₽)',
    chartBars: [
      { label: 'Москва', plan: 36, fact: 41 },
      { label: 'Санкт-Петербург', plan: 24, fact: 26 },
      { label: 'Регіони', plan: 20, fact: 19 },
      { label: 'Тендери', plan: 16, fact: 21 },
    ],
    rows: [
      { unit: 'Відділ ключових клієнтів', source: 'Бітрікс24', fact: '41,2 млн ₽', planDelta: '+13,9%', positive: true },
      { unit: 'Тендерний напрям', source: 'amoCRM', fact: '21,4 млн ₽', planDelta: '+31,0%', positive: true },
      { unit: 'Регіональна мережа', source: '1С:УТ', fact: '19,1 млн ₽', planDelta: '−4,5%', positive: false },
    ],
    auditNote: 'Усі відвантаження зіставлено з оплатами за банківськими рахунками в режимі реального часу.',
  },
  inventory: {
    id: 'inventory',
    tabLabel: 'Склад і залишки',
    title: 'Оборотність і неліквідні запаси за РЦ',
    period: 'Актуально станом на 09:00 за Києвом',
    sources: 'МойСклад + 1С:WMS + PostgreSQL',
    assemblyTime: '4 хв 50 с',
    manualBaseline: '6 год 10 хв вручну',
    kpis: [
      { label: 'Товарний запас', value: '214,0 млн ₽', delta: '42 дні оборотності', positive: true },
      { label: 'Ризик дефіциту SKU', value: '14 позицій', delta: '−28 за місяць', positive: true },
      { label: 'Неліквідні запаси понад 90 днів', value: '6,8 млн ₽', delta: '3,1% від запасу', positive: false },
    ],
    chartTitle: 'Запас і норматив за складами (млн ₽)',
    chartBars: [
      { label: 'РЦ Центр', plan: 80, fact: 78 },
      { label: 'РЦ Схід', plan: 52, fact: 58 },
      { label: 'РЦ Південь', plan: 45, fact: 44 },
      { label: 'РЦ Урал', plan: 38, fact: 34 },
    ],
    rows: [
      { unit: 'РЦ Подільськ (основний)', source: '1С:WMS', fact: '78,4 млн ₽', planDelta: 'норма 98%', positive: true },
      { unit: 'РЦ Єкатеринбург', source: 'МойСклад', fact: '58,1 млн ₽', planDelta: '+11,5% запасу', positive: false },
      { unit: 'РЦ Краснодар', source: '1С:УТ', fact: '43,9 млн ₽', planDelta: 'норма 97%', positive: true },
    ],
    auditNote: 'Автоматично сформовано реєстр переміщень і дозамовлення для 14 критичних SKU.',
  },
};

export interface HeroKpiItem {
  value: string;
  label: string;
  detail: string;
}

export const HERO_KPIS: HeroKpiItem[] = [
  {
    value: '4,8 ч',
    label: 'Середня економія на кожному звіті',
    detail: 'Замість ручного експорту, ВПР і повторного зведення таблиць',
  },
  {
    value: '0 помилок',
    label: 'Автоматична перевірка розбіжностей',
    detail: 'Перевірка пошкоджених формул, дублікатів і невідповідностей перед надсиланням',
  },
  {
    value: '18+ систем',
    label: 'Готові конектори до джерел даних',
    detail: '1С, Бітрікс24, amoCRM, МойСклад, PostgreSQL, Excel',
  },
  {
    value: '3 дня',
    label: 'Запуск першого контуру звітності',
    detail: 'Підключення без зупинки поточної роботи фінансової команди',
  },
];

export interface CapabilityItem {
  number: string;
  title: string;
  description: string;
  metric: string;
  spanTwo?: boolean;
}

export const CAPABILITIES: CapabilityItem[] = [
  {
    number: '01',
    title: 'Єдине зведення даних із 1С, CRM і таблиць без ВПР',
    description:
      'SwiftReport отримує первинні дані з 1С:ERP, Бітрікс24, банківських виписок і Google Таблиць, уніфікує довідники контрагентів та усуває ручне копіювання.',
    metric: '18+ готових конекторів і REST/SQL-адаптерів',
    spanTwo: true,
  },
  {
    number: '02',
    title: 'Контроль цілісності та сповіщення перед експортом',
    description:
      'Система автоматично звіряє підсумки з оборотно-сальдовими відомостями, знаходить пропущені статті витрат і позначає аномальні відхилення до того, як звіт потрапить до керівника.',
    metric: '100% простежуваність кожного показника до документа',
  },
  {
    number: '03',
    title: 'Готові шаблони для ради директорів',
    description:
      'Формує брендовані PDF-презентації, багатолистові книги XLSX зі збереженням формул і короткі дайджести в Telegram або корпоративну пошту.',
    metric: 'Експорт у PDF, XLSX і за захищеним вебпосиланням',
  },
  {
    number: '04',
    title: 'Регламентне надсилання за розкладом',
    description:
      'Налаштуйте формування звітів на 08:30 щопонеділка або 5-го числа місяця. Керівники отримуватимуть актуальний пакет документів без нагадувань аналітикам.',
    metric: 'Рольовий доступ за філіями та рівнями керівництва',
    spanTwo: true,
  },
];

export interface ComparisonStep {
  stage: string;
  manualTime: string;
  swiftTime: string;
  note: string;
}

export const WORKFLOW_COMPARISON: ComparisonStep[] = [
  {
    stage: 'Експорт даних із 1С, CRM і банків',
    manualTime: '1 год 20 хв',
    swiftTime: '45 сек',
    note: 'Пряма синхронізація через API за розкладом',
  },
  {
    stage: 'Нормалізація довідників та очищення даних',
    manualTime: '1 год 45 хв',
    swiftTime: '1 хв 10 с',
    note: 'Автоматичне зіставлення номенклатури та юридичних осіб',
  },
  {
    stage: 'Розрахунок KPI, маржі та відхилень план/факт',
    manualTime: '1 год 15 хв',
    swiftTime: '1 хв 30 с',
    note: 'Єдині правила розрахунку без пошкоджених посилань',
  },
  {
    stage: 'Формування PDF-звіту, перевірка та надсилання',
    manualTime: '1 год 00 хв',
    swiftTime: '53 сек',
    note: 'Готовий пакет на пошту та в месенджер',
  },
];

export interface CaseStudyItem {
  company: string;
  industry: string;
  headlineMetric: string;
  metricContext: string;
  before: string;
  change: string;
  outcome: string;
  quote: string;
  author: string;
  role: string;
}

export const CASE_STUDIES: CaseStudyItem[] = [
  {
    company: 'ГК «ПромВектор»',
    industry: 'Промислова дистрибуція · 12 філій',
    headlineMetric: '−86% часу',
    metricContext: 'скорочення циклу підготовки щомісячного P&L',
    before:
      'Фінансовий відділ із 4 людей витрачав до 6 годин щотижня та 3 дні на початку місяця на зведення даних із трьох баз 1С і регіональних таблиць.',
    change:
      'Підключили конектори SwiftReport до 1С:УТ, 1С:Бухгалтерії та системи клієнт-банку, узгодили єдиний план рахунків і шаблони для акціонерів.',
    outcome:
      'Щотижневий звіт формується за 4 хвилини, щомісяця вивільняється 112 годин роботи аналітиків без збільшення штату.',
    quote:
      'Раніше понеділок починався з дзвінків філіям і пошуку розбіжностей в Excel. Тепер о 09:00 я маю перевірений звіт із деталізацією до накладної.',
    author: 'Олексій Воронов',
    role: 'Фінансовий директор, ГК «ПромВектор»',
  },
  {
    company: 'Логістичний оператор «ТрансЛайн»',
    industry: 'B2B-перевезення та складська логістика',
    headlineMetric: '1,68 млн ₽ / рік',
    metricContext: 'підтверджена економія на ручній звірці рейсів',
    before:
      'Дані про маржинальність рейсів збиралися вручну з TMS, паливних процесингів і Бітрікс24 із затримкою до 10 днів.',
    change:
      'Налаштували автоматичну консолідацію собівартості маршрутів і контроль простроченої дебіторської заборгованості в єдиному шаблоні.',
    outcome:
      'Керівництво бачить збиткові напрямки протягом 5 хвилин після завершення дня; маржинальність портфеля зросла на 2,4 в. п. за квартал.',
    quote:
      'Головний ефект — не лише швидкість, а й довіра до цифр. Комерційний директор і головний бухгалтер нарешті працюють з одним документом.',
    author: 'Катерина Соколова',
    role: 'Операційний директор, «ТрансЛайн»',
  },
  {
    company: 'Мережа медцентрів «МедАльянс»',
    industry: 'Приватна медицина · 8 клінік',
    headlineMetric: '5 хвилин',
    metricContext: 'формування управлінського пакета для 8 клінік замість 5,5 годин',
    before:
      'Керівники клінік надсилали звіти про завантаженість кабінетів і середній чек у різних форматах, що призводило до помилок під час нарахування бонусів.',
    change:
      'Об’єднали МІС, 1С і CRM у SwiftReport із рольовим доступом: кожен головний лікар бачить свою клініку, рада директорів — зведені дані.',
    outcome:
      'Повністю усунено ручні помилки в розрахунках, закриття управлінського періоду перенесено з 12-го на 2-й робочий день.',
    quote:
      'Ми перестали витрачати час висококваліфікованих фахівців на копіювання даних. Запустилися за чотири дні без залучення зовнішніх інтеграторів.',
    author: 'Дмитро Кравцов',
    role: 'Керівний партнер, «МедАльянс»',
  },
];

export interface PricingTier {
  id: string;
  name: string;
  subtitle: string;
  monthlyPrice: string;
  annualPrice: string;
  unitLabel: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
}

export const PRICING_TIERS: PricingTier[] = [
  {
    id: 'start',
    name: 'Старт',
    subtitle: 'Для компаній до 50 співробітників і 1–2 облікових баз',
    monthlyPrice: '29 000 ₽',
    annualPrice: '23 200 ₽',
    unitLabel: 'на місяць за компанію',
    features: [
      'До 5 джерел даних (1С, CRM, Excel, SQL)',
      'До 15 регулярних звітів за розкладом',
      'Експорт у PDF, XLSX і надсилання на email',
      'Контроль розбіжностей та історія версій',
    ],
    ctaLabel: 'Обрати Старт',
  },
  {
    id: 'business',
    name: 'Бизнес',
    subtitle: 'Для середнього бізнесу з філіями та кількома юридичними особами',
    monthlyPrice: '64 000 ₽',
    annualPrice: '51 200 ₽',
    unitLabel: 'на місяць за компанію',
    highlighted: true,
    features: [
      'До 20 джерел даних, зокрема 1С:ERP і WMS',
      'Необмежена кількість звітів і шаблонів',
      'Рольова матриця доступу за відділами та центрами фінансової відповідальності',
      'Надсилання в Telegram і Slack, сповіщення про відхилення',
      'Персональний інженер під час триденного запуску',
    ],
    ctaLabel: 'Замовити демо для Бізнесу',
  },
  {
    id: 'enterprise',
    name: 'Корпоративний',
    subtitle: 'Ізольоване середовище On-Premise та індивідуальні SLA',
    monthlyPrice: 'За запитом',
    annualPrice: 'За запитом',
    unitLabel: 'річна ліцензія або локальне середовище',
    features: [
      'Розгортання у вашому ЦОД або приватній хмарі',
      'Необмежена кількість джерел, SAP і власні шини даних',
      'Відповідність вимогам 152-ФЗ та політикам інформаційної безпеки',
      'Інтеграція з корпоративним SSO / Active Directory',
    ],
    ctaLabel: 'Обговорити впровадження',
  },
];

export const INTEGRATIONS = [
  '1С:ERP та УТ',
  '1С:Бухгалтерія',
  'Бітрікс24',
  'amoCRM',
  'МойСклад',
  'PostgreSQL',
  'ClickHouse',
  'MS SQL Server',
  'Excel / XLSX',
  'Google Таблиці',
  'Яндекс Метрика',
  'API клієнт-банку',
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: '1c-integration',
    question: 'Чи потрібно доопрацьовувати 1С або зупиняти роботу бухгалтерії під час підключення?',
    answer:
      'Ні. SwiftReport підключається через стандартні інтерфейси (OData, REST API або репліку бази даних) у режимі читання. Ваші системи 1С продовжують працювати у звичайному режимі без втручання в облікові процеси.',
  },
  {
    id: 'security-152fz',
    question: 'Як забезпечується безпека фінансових даних і відповідність 152-ФЗ?',
    answer:
      'У хмарній версії дані передаються зашифрованими каналами TLS 1.3 та зберігаються в сертифікованих дата-центрах відповідно до застосовних вимог законодавства. Для компаній із підвищеними вимогами безпеки доступне розгортання On-Premise на власних серверах.',
  },
  {
    id: 'bi-difference',
    question: 'Чим SwiftReport відрізняється від класичних BI-систем, як-от Power BI або DataLens?',
    answer:
      'BI-системи створені для інтерактивного аналізу дашбордів, але керівникам до наради потрібен готовий перевірений документ. SwiftReport за 5 хвилин збирає регламентний пакет: звіряє контрольні суми між джерелами, формує брендовані PDF і XLSX із формулами та надсилає їх за розкладом.',
  },
  {
    id: 'launch-timeline',
    question: 'Що саме входить до запуску за 3 робочі дні та хто налаштовує перші шаблони?',
    answer:
      'У перший день ми підключаємо джерела даних і перевіряємо довідники контрагентів та статей. У другий — наш інженер переносить логіку вашого Excel-звіту до шаблону SwiftReport і налаштовує правила звірки. У третій — команда отримує перший автоматичний звіт і проходить 60-хвилинне навчання.',
  },
  {
    id: 'discrepancies',
    question: 'Як система знаходить помилки та розбіжності до надсилання звіту керівництву?',
    answer:
      'Перед публікацією спрацьовують налаштовані вами контрольні правила: звірка підсумків P&L з оборотно-сальдовою відомістю, перевірка нерознесених контрагентів, контроль від’ємних залишків і дублікатів угод. У разі розбіжності відповідальний аналітик отримує сповіщення з посиланням на відповідний документ.',
  },
  {
    id: 'formats-access',
    question: 'У яких форматах експортуються звіти та чи можна обмежити доступ за філіями?',
    answer:
      'Готові звіти експортуються у PDF для ради директорів, багатолистовий Excel (XLSX) зі збереженими формулами або через захищене вебпосилання. Рольова матриця дає змогу автоматично формувати персональні зрізи: наприклад, керівник регіону бачить лише свою філію, а фінансовий директор — зведені дані групи компаній.',
  },
];


export const NAV_LINKS = [
  { href: "#capabilities", label: "Можливості" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#cases", label: "Кейси" },
  { href: "#pricing", label: "Тарифи" },
  { href: "#faq", label: "Запитання" },
  { href: "#csv-analyzer", label: "Аналізатор CSV" },
];


export interface ServiceModule { id: string; index: string; title: string; price: string; summary: string; deliverables: string[]; }
export const SERVICE_MODULES: ServiceModule[] = [
{ id:'consolidation', index:'01.', title:'Консолідація фінансових даних', price:'від 29 000 ₽ / міс', summary:'Збирайте фінансові показники з облікових систем, банків і таблиць в одному узгодженому звіті.', deliverables:['Єдиний P&L та Cash Flow','Звірка джерел і валют','Експорт PDF та XLSX'] },
{ id:'board-deck', index:'02.', title:'Звіти для ради директорів', price:'від 19 000 ₽ / міс', summary:'Формуйте структуровані пакети управлінської звітності для керівництва та власників бізнесу.', deliverables:['Брендовані звіти','Ключові KPI та динаміка','План-факт аналіз'] },
{ id:'reconciliation', index:'03.', title:'Контроль і звірка показників', price:'від 15 000 ₽ / міс', summary:'Виявляйте розбіжності між джерелами до публікації звіту та зберігайте історію перевірок.', deliverables:['Контрольні правила','Пошук дублів і відхилень','Журнал перевірок'] },
{ id:'portal', index:'04.', title:'Портал звітності та автоматизація', price:'За запитом', summary:'Надавайте командам доступ до актуальних звітів з рольовими обмеженнями та регулярним оновленням.', deliverables:['Персональні панелі','Рольовий доступ','Автоматичне оновлення'] },
];
export const REPORT_TABS: Array<{ id: ReportTabId; label: string }> = Object.values(REPORT_PREVIEWS).map(({ id, tabLabel }) => ({ id, label: tabLabel }));
