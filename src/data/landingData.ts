export interface NavLink {
  label: string;
  href: string;
}

export interface HeroMetric {
  value: string;
  label: string;
  accentClass: string;
}

export interface ReportRow {
  metric: string;
  plan: string;
  fact: string;
  delta: string;
  isPositive: boolean;
}

export interface ReportTab {
  id: 'pnl' | 'cashflow' | 'unit';
  label: string;
  period: string;
  rows: ReportRow[];
}

export interface ServiceModule {
  id: string;
  index: string;
  title: string;
  summary: string;
  price: string;
  deliverables: string[];
  featured: boolean;
}

export interface CaseStudy {
  id: string;
  company: string;
  industry: string;
  headlineMetric: string;
  secondaryMetric: string;
  beforeText: string;
  outcomeText: string;
  authorName: string;
  authorRole: string;
}

export const NAV_LINKS: NavLink[] = [
  { label: 'Про нас', href: '#about' },
  { label: 'Послуги', href: '#services' },
  { label: 'Результати', href: '#results' },
  { label: 'Як нас знайти', href: '#find-us' },
  { label: 'Контакти', href: '#contact' },
];

export const HERO_METRICS: HeroMetric[] = [
  {
    value: '5 хв',
    label: 'середній час формування місячного P&L',
    accentClass: 'text-amber-300',
  },
  {
    value: '120+',
    label: 'готових конекторів до ERP, CRM та банків',
    accentClass: 'text-sky-200',
  },
  {
    value: '99.98%',
    label: 'точність автоматичної звірки проводок',
    accentClass: 'text-emerald-200',
  },
  {
    value: '64 год',
    label: 'середня економія аналітика щомісяця',
    accentClass: 'text-[#F4F5F7]',
  },
];

export const REPORT_TABS: ReportTab[] = [
  {
    id: 'pnl',
    label: 'P&L Звіт',
    period: 'Жовтень 2026 · Автоматично за 4 хв 12 сек',
    rows: [
      { metric: 'Чистий дохід (Net Revenue)', plan: '€420 000', fact: '€448 600', delta: '+6.8%', isPositive: true },
      { metric: 'Валова маржа (Gross Margin)', plan: '41.5%', fact: '43.9%', delta: '+2.4 п.п.', isPositive: true },
      { metric: 'Операційні витрати (OPEX)', plan: '€118 000', fact: '€114 200', delta: '-3.2% економії', isPositive: true },
      { metric: 'EBITDA', plan: '€56 300', fact: '€82 735', delta: '+46.9%', isPositive: true },
    ],
  },
  {
    id: 'cashflow',
    label: 'Рух коштів',
    period: 'Жовтень 2026 · Звірено з 6 банківськими рахунками',
    rows: [
      { metric: 'Надходження від клієнтів', plan: '€405 000', fact: '€431 400', delta: '+6.5%', isPositive: true },
      { metric: 'Оплата постачальникам', plan: '€215 000', fact: '€209 800', delta: '-2.4% від плану', isPositive: true },
      { metric: 'Операційний грошовий потік', plan: '€74 000', fact: '€96 150', delta: '+29.9%', isPositive: true },
      { metric: 'Залишок на рахунках (EOP)', plan: '€310 000', fact: '€338 920', delta: '+9.3%', isPositive: true },
    ],
  },
  {
    id: 'unit',
    label: 'Юніт-економіка',
    period: 'Q3 2026 · Когортний зріз B2B-клієнтів',
    rows: [
      { metric: 'Середній чек (ARPA)', plan: '€1 450', fact: '€1 620', delta: '+11.7%', isPositive: true },
      { metric: 'Вартість залучення (CAC)', plan: '€1 100', fact: '€940', delta: '-14.5% нижче', isPositive: true },
      { metric: 'Життєва цінність (LTV)', plan: '€18 200', fact: '€21 400', delta: '+17.6%', isPositive: true },
      { metric: 'Співвідношення LTV / CAC', plan: '16.5x', fact: '22.8x', delta: '+6.3x', isPositive: true },
    ],
  },
];

export const SERVICE_MODULES: ServiceModule[] = [
  {
    id: 'consolidation',
    index: '01.',
    title: 'Фінансова консолідація P&L та Cash Flow',
    summary:
      'Зведення даних з кількох юридичних осіб, валют та облікових баз у єдиний управлінський стандарт без ручного копіювання формул.',
    price: 'від €290 / міс',
    deliverables: [
      'Автоматична мультивалютна переоцінка',
      'Виключення внутрішньогрупових оборотів',
      'Миттєвий експорт у PDF, XLSX та веб-посилання',
    ],
    featured: true,
  },
  {
    id: 'board-deck',
    index: '02.',
    title: 'Пакет для ради директорів (Board Deck)',
    summary:
      'Щотижневі та щомісячні презентаційні звіти для власників та інвесторів за фіксованим графіком з акцентом на відхилення Plan/Fact.',
    price: 'від €450 / міс',
    deliverables: [
      'Брендовані PDF-звіти за розкладом',
      'Автоматичні нотатки до ключових змін',
      'Контроль версій та прав доступу',
    ],
    featured: false,
  },
  {
    id: 'reconciliation',
    index: '03.',
    title: 'Автозвірка ERP, CRM та банківських виписок',
    summary:
      'Пошук розбіжностей між відвантаженнями в CRM, первинними документами в ERP та фактичними оплатами на банківських рахунках.',
    price: 'від €190 / міс',
    deliverables: [
      'Конектори до SAP, BAS/1С, Odoo, HubSpot, Stripe',
      'Повідомлення про аномалії в Slack або пошту',
      'Трасування кожного показника до проводки',
    ],
    featured: false,
  },
  {
    id: 'portals',
    index: '04.',
    title: 'Клієнтські аналітичні портали (White-Label)',
    summary:
      'Захищені інтерактивні портали під вашим доменом для прозорої звітності перед клієнтами, дистрибʼюторами або франшизами.',
    price: 'від €590 / міс',
    deliverables: [
      'Власний домен і корпоративна айдентика',
      'Рольовий доступ (RBAC) для зовнішніх партнерів',
      'API для вбудовування у ваші сервіси',
    ],
    featured: true,
  },
];

export const CASE_STUDIES: CaseStudy[] = [
  {
    id: 'cargoline',
    company: 'Логістична група «КаргоЛайн»',
    industry: 'Транспорт та логістика · 14 філій',
    headlineMetric: '−98% часу на підготовку',
    secondaryMetric: '0 помилок звірки за 9 місяців',
    beforeText:
      'Раніше фінансовий відділ витрачав щопонеділка по 6 годин на ручне зведення 14 таблиць Excel з регіональних хабів перед нарадою керівництва.',
    outcomeText:
      'Після підключення SwiftRtport консолідований звіт рентабельності маршрутів формується автоматично за 4 хвилини щоранку о 08:30.',
    authorName: 'Олександр Мельник',
    authorRole: 'Фінансовий директор (CFO), «КаргоЛайн»',
  },
  {
    id: 'primetrade',
    company: 'Дистрибʼютор «ПраймТрейд»',
    industry: 'B2B-дистрибуція · 1 800 активних SKU',
    headlineMetric: '180 год економії щокварталу',
    secondaryMetric: '+4.2% валової маржинальності за 6 міс',
    beforeText:
      'Аналітики не встигали оперативно звіряти накладні з 4 облікових баз та маркетингові ретро-бонуси, через що втрачалась маржа по окремих категоріях.',
    outcomeText:
      'Автоматична щоденна звірка виявила збиткові позиції у перший тиждень роботи та вивільнила 180 годин команди контролінгу щокварталу.',
    authorName: 'Ірина Савченко',
    authorRole: 'Керівниця відділу контролінгу, «ПраймТрейд»',
  },
];
