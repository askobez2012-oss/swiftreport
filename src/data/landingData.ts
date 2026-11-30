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
    tabLabel: 'Управленческий P&L',
    title: 'Сводный P&L по группе компаний',
    period: 'Ноябрь 2026 · Закрытие месяца',
    sources: '1С:ERP + СберБизнес + Excel-бюджеты',
    assemblyTime: '4 мин 18 сек',
    manualBaseline: '5 ч 20 мин вручную',
    kpis: [
      { label: 'Выручка нетто', value: '148,4 млн ₽', delta: '+11,4% к плану', positive: true },
      { label: 'EBITDA', value: '31,2 млн ₽', delta: 'маржа 21,0%', positive: true },
      { label: 'Операц. расходы', value: '24,6 млн ₽', delta: '−3,1% к лимиту', positive: true },
    ],
    chartTitle: 'Выручка и EBITDA по неделям (млн ₽)',
    chartBars: [
      { label: 'Нед 1', plan: 31, fact: 34 },
      { label: 'Нед 2', plan: 33, fact: 36 },
      { label: 'Нед 3', plan: 34, fact: 35 },
      { label: 'Нед 4', plan: 35, fact: 43 },
    ],
    rows: [
      { unit: 'Производство · Урал', source: '1С:ERP', fact: '68,2 млн ₽', planDelta: '+9,8%', positive: true },
      { unit: 'Оптовая дистрибуция', source: '1С:УТ', fact: '52,9 млн ₽', planDelta: '+14,2%', positive: true },
      { unit: 'Корпоративный сервис', source: 'Битрикс24', fact: '27,3 млн ₽', planDelta: '−1,4%', positive: false },
    ],
    auditNote: 'Сверка дебиторки и внутригрупповых оборотов пройдена без расхождений (0 ошибок).',
  },
  sales: {
    id: 'sales',
    tabLabel: 'Воронка и маржа',
    title: 'Коммерческий отчёт по B2B-отделам',
    period: 'Неделя 48 · Еженедельный срез',
    sources: 'Битрикс24 + amoCRM + 1С:Бухгалтерия',
    assemblyTime: '3 мин 45 сек',
    manualBaseline: '4 ч 40 мин вручную',
    kpis: [
      { label: 'Закрытые сделки', value: '94,8 млн ₽', delta: '+16,2% к пред. мес.', positive: true },
      { label: 'Ср. цикл сделки', value: '19 дней', delta: '−4 дня', positive: true },
      { label: 'Валовая маржа', value: '34,6%', delta: '+1,8 п.п.', positive: true },
    ],
    chartTitle: 'Выполнение плана по подразделениям (млн ₽)',
    chartBars: [
      { label: 'Москва', plan: 36, fact: 41 },
      { label: 'СПб', plan: 24, fact: 26 },
      { label: 'Регионы', plan: 20, fact: 19 },
      { label: 'Тендеры', plan: 16, fact: 21 },
    ],
    rows: [
      { unit: 'Отдел ключевых клиентов', source: 'Битрикс24', fact: '41,2 млн ₽', planDelta: '+13,9%', positive: true },
      { unit: 'Тендерное направление', source: 'amoCRM', fact: '21,4 млн ₽', planDelta: '+31,0%', positive: true },
      { unit: 'Региональная сеть', source: '1С:УТ', fact: '19,1 млн ₽', planDelta: '−4,5%', positive: false },
    ],
    auditNote: 'Все отгрузки сопоставлены с оплатами по расчётным счетам в режиме реального времени.',
  },
  inventory: {
    id: 'inventory',
    tabLabel: 'Склад и остатки',
    title: 'Оборачиваемость и неликвиды по РЦ',
    period: 'Актуально на 09:00 МСК',
    sources: 'МойСклад + 1С:WMS + PostgreSQL',
    assemblyTime: '4 мин 50 сек',
    manualBaseline: '6 ч 10 мин вручную',
    kpis: [
      { label: 'Товарный запас', value: '214,0 млн ₽', delta: '42 дня оборота', positive: true },
      { label: 'Риск дефицита SKU', value: '14 позиций', delta: '−28 за месяц', positive: true },
      { label: 'Неликвид > 90 дн.', value: '6,8 млн ₽', delta: '3,1% от запаса', positive: false },
    ],
    chartTitle: 'Запас vs норматив по складам (млн ₽)',
    chartBars: [
      { label: 'РЦ Центр', plan: 80, fact: 78 },
      { label: 'РЦ Восток', plan: 52, fact: 58 },
      { label: 'РЦ Юг', plan: 45, fact: 44 },
      { label: 'РЦ Урал', plan: 38, fact: 34 },
    ],
    rows: [
      { unit: 'РЦ Подольск (основной)', source: '1С:WMS', fact: '78,4 млн ₽', planDelta: 'норма 98%', positive: true },
      { unit: 'РЦ Екатеринбург', source: 'МойСклад', fact: '58,1 млн ₽', planDelta: '+11,5% запас', positive: false },
      { unit: 'РЦ Краснодар', source: '1С:УТ', fact: '43,9 млн ₽', planDelta: 'норма 97%', positive: true },
    ],
    auditNote: 'Автоматически сформирован реестр перемещений и дозаказа на 14 критических SKU.',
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
    label: 'Средняя экономия на каждом отчёте',
    detail: 'Вместо ручной выгрузки, ВПР и пересборки сводных таблиц',
  },
  {
    value: '0 ошибок',
    label: 'Автоматическая сверка расхождений',
    detail: 'Проверка битых формул, дублей и несостыковок до отправки',
  },
  {
    value: '18+ систем',
    label: 'Готовые коннекторы к данным',
    detail: '1С, Битрикс24, amoCRM, МойСклад, PostgreSQL, Excel',
  },
  {
    value: '3 дня',
    label: 'Запуск первого контура отчётности',
    detail: 'Подключение без остановки текущей работы финансистов',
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
    title: 'Единая сборка из 1С, CRM и таблиц без ВПР',
    description:
      'SwiftReport забирает первичные данные из 1С:ERP, Битрикс24, банковских выписок и Google Таблиц, приводит справочники контрагентов к единому стандарту и исключает ручное копирование.',
    metric: '18+ готовых коннекторов и REST/SQL-адаптеры',
    spanTwo: true,
  },
  {
    number: '02',
    title: 'Контроль целостности и алерты до выгрузки',
    description:
      'Система автоматически сверяет итоги с оборотками, находит пропущенные статьи затрат и подсвечивает аномальные отклонения раньше, чем отчёт попадёт к директору.',
    metric: '100% прослеживаемость каждой цифры до документа',
  },
  {
    number: '03',
    title: 'Готовые макеты для совета директоров',
    description:
      'Формирует брендированные PDF-презентации, многолистовые XLSX-книги с сохранением формул и краткие дайджесты в Telegram или корпоративную почту.',
    metric: 'Экспорт в PDF, XLSX и защищённую веб-ссылку',
  },
  {
    number: '04',
    title: 'Регламентная доставка по расписанию',
    description:
      'Настройте сборку на 08:30 каждый понедельник или 5-го числа месяца. Руководители получают актуальный пакет документов без напоминаний аналитикам.',
    metric: 'Ролевой доступ по филиалам и уровням руководства',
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
    stage: 'Выгрузка данных из 1С, CRM и банков',
    manualTime: '1 ч 20 мин',
    swiftTime: '45 сек',
    note: 'Прямая синхронизация по API и расписанию',
  },
  {
    stage: 'Нормализация справочников и очистка',
    manualTime: '1 ч 45 мин',
    swiftTime: '1 мин 10 сек',
    note: 'Автоматический мэппинг номенклатуры и юрлиц',
  },
  {
    stage: 'Расчёт KPI, маржи и план-факт отклонений',
    manualTime: '1 ч 15 мин',
    swiftTime: '1 мин 30 сек',
    note: 'Единые правила расчёта без сломанных ссылок',
  },
  {
    stage: 'Верстка PDF-отчёта, проверка и рассылка',
    manualTime: '1 ч 00 мин',
    swiftTime: '53 сек',
    note: 'Готовый пакет на почту и в мессенджер',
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
    industry: 'Промышленная дистрибуция · 12 филиалов',
    headlineMetric: '−86% времени',
    metricContext: 'сокращение цикла подготовки ежемесячного P&L',
    before:
      'Финансовый отдел из 4 человек тратил до 6 часов каждую неделю и 3 дня в начале месяца на свод выгрузок из трёх баз 1С и региональных таблиц.',
    change:
      'Подключили коннекторы SwiftReport к 1С:УТ, 1С:Бухгалтерии и системе клиент-банка, зафиксировали единый план счетов и шаблоны для акционеров.',
    outcome:
      'Еженедельный отчёт формируется за 4 минуты, высвобождено 112 часов работы аналитиков в месяц без расширения штата.',
    quote:
      'Раньше понедельник начинался со звонков филиалам и поиска расхождений в Excel. Сейчас в 09:00 у меня на столе проверенный отчёт с расшифровкой до накладной.',
    author: 'Алексей Воронов',
    role: 'Финансовый директор, ГК «ПромВектор»',
  },
  {
    company: 'Логистический оператор «ТрансЛайн»',
    industry: 'B2B-перевозки и складская логистика',
    headlineMetric: '1,68 млн ₽ / год',
    metricContext: 'подтверждённая экономия на ручной сверке рейсов',
    before:
      'Данные по маржинальности рейсов собирались вручную из TMS, топливных процессингов и Битрикс24 с задержкой до 10 дней.',
    change:
      'Настроили автоматическую консолидацию себестоимости плеча и контроль просроченной дебиторской задолженности в едином шаблоне.',
    outcome:
      'Руководство видит убыточные направления в течение 5 минут после закрытия дня; маржинальность портфеля выросла на 2,4 п.п. за квартал.',
    quote:
      'Главный эффект — не только скорость, но и доверие к цифрам. Коммерческий директор и главбух наконец смотрят в один и тот же документ.',
    author: 'Екатерина Соколова',
    role: 'Операционный директор, «ТрансЛайн»',
  },
  {
    company: 'Сеть медцентров «МедАльянс»',
    industry: 'Частная медицина · 8 клиник',
    headlineMetric: '5 минут',
    metricContext: 'сборка управленческого пакета по 8 клиникам вместо 5,5 часов',
    before:
      'Управляющие клиник присылали отчёты по загрузке кабинетов и среднему чеку в разных форматах, что приводило к ошибкам при начислении бонусов.',
    change:
      'Объединили МИС, 1С и CRM в SwiftReport с ролевым доступом: каждый главврач видит свою клинику, совет директоров — консолидированный срез.',
    outcome:
      'Полностью устранены ручные ошибки в расчётах, закрытие управленческого периода сдвинулось с 12-го на 2-й рабочий день.',
    quote:
      'Перестали тратить ресурсы дорогих специалистов на копипаст. Запустились за четыре дня без привлечения внешних интеграторов.',
    author: 'Дмитрий Кравцов',
    role: 'Управляющий партнёр, «МедАльянс»',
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
    subtitle: 'Для компаний до 50 сотрудников и 1–2 учётных баз',
    monthlyPrice: '29 000 ₽',
    annualPrice: '23 200 ₽',
    unitLabel: 'в месяц за компанию',
    features: [
      'До 5 источников данных (1С, CRM, Excel, SQL)',
      'До 15 регулярных отчётов по расписанию',
      'Экспорт в PDF, XLSX и отправка на email',
      'Контроль расхождений и история версий',
    ],
    ctaLabel: 'Выбрать Старт',
  },
  {
    id: 'business',
    name: 'Бизнес',
    subtitle: 'Для среднего бизнеса с филиалами и несколькими юрлицами',
    monthlyPrice: '64 000 ₽',
    annualPrice: '51 200 ₽',
    unitLabel: 'в месяц за компанию',
    highlighted: true,
    features: [
      'До 20 источников данных, включая 1С:ERP и WMS',
      'Неограниченное количество отчётов и шаблонов',
      'Ролевая матрица доступа по отделам и ЦФО',
      'Доставка в Telegram и Slack, алерты об отклонениях',
      'Выделенный инженер на этапе 3-дневного запуска',
    ],
    ctaLabel: 'Запросить демо Бизнес',
  },
  {
    id: 'enterprise',
    name: 'Корпоративный',
    subtitle: 'Закрытый контур On-Premise и индивидуальные SLA',
    monthlyPrice: 'По запросу',
    annualPrice: 'По запросу',
    unitLabel: 'годовая лицензия или контур РФ',
    features: [
      'Развёртывание в вашем ЦОД или частном облаке',
      'Неограниченные источники, SAP и собственные шины',
      'Соответствие требованиям 152-ФЗ и службам ИБ',
      'Интеграция с корпоративным SSO / Active Directory',
    ],
    ctaLabel: 'Обсудить внедрение',
  },
];

export const INTEGRATIONS = [
  '1С:ERP и УТ',
  '1С:Бухгалтерия',
  'Битрикс24',
  'amoCRM',
  'МойСклад',
  'PostgreSQL',
  'ClickHouse',
  'MS SQL Server',
  'Excel / XLSX',
  'Google Таблицы',
  'Яндекс Метрика',
  'Клиент-банк API',
];

export interface FaqItem {
  id: string;
  question: string;
  answer: string;
}

export const FAQ_ITEMS: FaqItem[] = [
  {
    id: '1c-integration',
    question: 'Потребуется ли дорабатывать 1С или останавливать работу бухгалтерии при подключении?',
    answer:
      'Нет. SwiftReport подключается через штатные интерфейсы (OData, REST API или реплику базы данных) в режиме чтения. Ваши базы 1С:ERP, 1С:УТ и 1С:Бухгалтерия продолжают работать в обычном режиме без нагрузки на проведение документов.',
  },
  {
    id: 'security-152fz',
    question: 'Как обеспечивается безопасность финансовых данных и соответствие 152-ФЗ?',
    answer:
      'В облачной версии данные передаются по шифрованным каналам TLS 1.3 и хранятся в сертифицированных ЦОД на территории РФ в соответствии с 152-ФЗ. Для компаний с повышенными требованиями службы ИБ доступна поставка On-Premise на ваши собственные серверы без выхода во внешний интернет.',
  },
  {
    id: 'bi-difference',
    question: 'Чем SwiftReport отличается от классических BI-систем вроде Power BI или DataLens?',
    answer:
      'BI-системы созданы для интерактивного исследования дашбордов аналитиками, но руководителям к планёрке нужен готовый, сверенный документ. SwiftReport за 5 минут собирает регламентный пакет: сверяет контрольные суммы между источниками, формирует брендированный PDF и XLSX с формулами и рассылает по расписанию.',
  },
  {
    id: 'launch-timeline',
    question: 'Что именно входит в запуск за 3 рабочих дня и кто настраивает первые шаблоны?',
    answer:
      'На 1-й день мы подключаем источники данных и проверяем справочники контрагентов и статей. На 2-й день наш инженер переносит логику вашего текущего Excel-отчёта в шаблон SwiftReport и настраивает правила сверки. На 3-й день команда получает первый автоматический выпуск и проходит 60-минутное обучение.',
  },
  {
    id: 'discrepancies',
    question: 'Как система находит ошибки и расхождения до отправки отчёта руководству?',
    answer:
      'Перед публикацией срабатывают настроенные вами контрольные правила: сверка итогов P&L с оборотно-сальдовой ведомостью, проверка неразнесённых контрагентов, контроль отрицательных остатков и дублей сделок. При выявлении расхождения ответственный аналитик получает уведомление со ссылкой на конкретный документ.',
  },
  {
    id: 'formats-access',
    question: 'В каких форматах выгружаются отчёты и можно ли ограничить доступ по филиалам?',
    answer:
      'Готовые отчёты выгружаются в PDF для совета директоров, многолистовой Excel (XLSX) с сохранёнными формулами и по защищённой веб-ссылке. Ролевая матрица позволяет автоматически формировать персональные срезы: например, руководитель региона видит только свой филиал, а финансовый директор — свод по группе компаний.',
  },
];


export const NAV_LINKS = [
  { href: "#capabilities", label: "Возможности" },
  { href: "#calculator", label: "Калькулятор" },
  { href: "#cases", label: "Кейсы" },
  { href: "#pricing", label: "Тарифы" },
  { href: "#faq", label: "Вопросы" },
];


export interface ServiceModule { id: string; index: string; title: string; price: string; summary: string; deliverables: string[]; }
export const SERVICE_MODULES: ServiceModule[] = [
{ id:'consolidation', index:'01.', title:'Консолідація фінансових даних', price:'від 29 000 ₽ / міс', summary:'Збирайте фінансові показники з облікових систем, банків і таблиць в одному узгодженому звіті.', deliverables:['Єдиний P&L та Cash Flow','Звірка джерел і валют','Експорт PDF та XLSX'] },
{ id:'board-deck', index:'02.', title:'Звіти для ради директорів', price:'від 19 000 ₽ / міс', summary:'Формуйте структуровані пакети управлінської звітності для керівництва та власників бізнесу.', deliverables:['Брендовані звіти','Ключові KPI та динаміка','План-факт аналіз'] },
{ id:'reconciliation', index:'03.', title:'Контроль і звірка показників', price:'від 15 000 ₽ / міс', summary:'Виявляйте розбіжності між джерелами до публікації звіту та зберігайте історію перевірок.', deliverables:['Контрольні правила','Пошук дублів і відхилень','Журнал перевірок'] },
{ id:'portal', index:'04.', title:'Портал звітності та автоматизація', price:'За запитом', summary:'Надавайте командам доступ до актуальних звітів з рольовими обмеженнями та регулярним оновленням.', deliverables:['Персональні панелі','Рольовий доступ','Автоматичне оновлення'] },
];
export const REPORT_TABS: Array<{ id: ReportTabId; label: string }> = Object.values(REPORT_PREVIEWS).map(({ id, tabLabel }) => ({ id, label: tabLabel }));
