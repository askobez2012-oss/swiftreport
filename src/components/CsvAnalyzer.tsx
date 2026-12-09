import { useEffect, useMemo, useState, type ChangeEvent } from "react";
import { Download, FileSpreadsheet, Upload, Copy, Sparkles, Sun, Moon } from "lucide-react";
import { usePreferences } from "../preferences";
import { useAuth } from "../auth";

type Report = {
  headers: string[];
  rows: string[][];
  delimiter: string;
  missing: number;
  duplicates: number;
  metricField: string;
  values: number[];
  outliers: number[];
};
type Insight = { title: string; finding: string; recommendation: string; tone: "positive" | "warning" | "neutral" };

const SAMPLE = "Date;Category;Revenue;Costs\n2026-01-01;Sales;12500;8200\n2026-01-02;Marketing;13200;8400\n2026-01-03;Operations;12800;8100\n2026-01-04;Sales;13100;8300\n2026-01-05;Finance;12900;8250\n2026-01-06;Marketing;12750;8150\n2026-01-07;Sales;13000;8350\n2026-01-08;Operations;12850;8200\n2026-01-09;Sales;98000;8400\n2026-01-10;Finance;;8300";

function parse(text: string, sep: string) {
  const out: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (c === '"' && quoted && text[i + 1] === '"') { cell += '"'; i++; }
    else if (c === '"') quoted = !quoted;
    else if (c === sep && !quoted) { row.push(cell.trim()); cell = ""; }
    else if ((c === "\n" || c === "\r") && !quoted) {
      if (c === "\r" && text[i + 1] === "\n") i++;
      row.push(cell.trim());
      if (row.some(Boolean)) out.push(row);
      row = [];
      cell = "";
    } else cell += c;
  }
  row.push(cell.trim());
  if (row.some(Boolean)) out.push(row);
  return out;
}

const num = (value: string) => {
  if (!value.trim()) return null;
  const parsed = Number(value.replace(/[\s€$₴₽]/g, "").replace(",", "."));
  return Number.isFinite(parsed) ? parsed : null;
};

function inspect(text: string): Report {
  const first = text.split(/\r?\n/, 1)[0] ?? "";
  const sep = (first.match(/;/g)?.length ?? 0) >= (first.match(/,/g)?.length ?? 0) ? ";" : ",";
  const raw = parse(text.replace(/^\uFEFF/, ""), sep);
  const headers = raw[0] ?? [];
  const rows = raw.slice(1).map((row) => headers.map((_, index) => row[index] ?? ""));
  let missing = 0;
  let duplicates = 0;
  const seen = new Set<string>();
  rows.forEach((row) => {
    missing += row.filter((value) => !value.trim()).length;
    const key = JSON.stringify(row);
    if (seen.has(key)) duplicates++;
    seen.add(key);
  });
  const metricIndex = headers.findIndex((_, index) => rows.some((row) => num(row[index] ?? "") !== null));
  const metricField = metricIndex >= 0 ? headers[metricIndex] : "";
  const values = metricIndex >= 0
    ? rows.map((row) => num(row[metricIndex] ?? "")).filter((value): value is number => value !== null)
    : [];
  const average = values.length ? values.reduce((sum, value) => sum + value, 0) / values.length : 0;
  const deviation = Math.sqrt(values.reduce((sum, value) => sum + (value - average) ** 2, 0) / (values.length || 1));
  return {
    headers, rows, delimiter: sep, missing, duplicates, metricField, values,
    outliers: deviation ? values.filter((value) => Math.abs(value - average) > 2.5 * deviation) : [],
  };
}

function save(name: string, body: string, type: string) {
  const url = URL.createObjectURL(new Blob([body], { type }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = name;
  anchor.click();
  URL.revokeObjectURL(url);
}

function readStoredNumber(key: string, fallback: number) {
  try {
    const value = Number(localStorage.getItem(key));
    return Number.isFinite(value) && value > 0 ? value : fallback;
  } catch {
    return fallback;
  }
}

export function CsvAnalyzer() {
  const { language, theme, setLanguage, setTheme } = usePreferences();
  const { user, saveReport } = useAuth();
  const en = language === "en";
  const [report, setReport] = useState<Report | null>(null);
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [calculatorRevision, setCalculatorRevision] = useState(0);
  const [printGeneratedAt, setPrintGeneratedAt] = useState("");

  useEffect(() => {
    const refresh = () => setCalculatorRevision((revision) => revision + 1);
    window.addEventListener("swiftreport:calculator-updated", refresh);
    return () => window.removeEventListener("swiftreport:calculator-updated", refresh);
  }, []);

  const labels = en ? {
    title: "SwiftReport CSV Analyzer",
    sub: "Analyze a spreadsheet locally in your browser. Your file is never uploaded.",
    upload: "Choose CSV file", sample: "Load sample data", empty: "Upload a CSV or load sample data to begin.",
    rows: "Rows", cols: "Columns", missing: "Empty cells", dupes: "Duplicate rows", outliers: "Sharp deviations",
    sum: "Sum", avg: "Average", min: "Minimum", max: "Maximum", preview: "Data preview",
    summary: "Executive summary", txt: "Download report (.txt)", csv: "Download findings (.csv)",
    size: "File exceeds 5 MB.", invalid: "Could not read this CSV file.",
    clean: "No empty cells or duplicate rows found.", issues: "Detected", noNums: "No numeric values found.",
    shown: "Preview shows up to 8 rows.",
    aiTitle: "AI insights & recommendations", aiSub: "Structured business takeaways from your uploaded CSV or savings calculator.",
    sourceCsv: "Source: uploaded CSV", sourceCalc: "Source: savings calculator",
    copy: "Copy executive summary", copied: "Summary copied", insight: "Finding", action: "Recommended action",
    quality: "Data quality", performance: "Key metric", volatility: "Variability", nextStep: "Business priority",
    noData: "No analysis data yet. Upload a CSV or adjust the savings calculator to generate recommendations.",
    printReport: "Download Report (PDF / Print)", exportSummary: "Export CSV",
    light: "Light", dark: "Dark", local: "Analysis is performed in your browser; no external AI service receives your file.",
  } : {
    title: "SwiftReport CSV Analyzer",
    sub: "Аналізуйте таблицю локально у браузері. Файл не передається на сервер.",
    upload: "Обрати CSV-файл", sample: "Завантажити тестовий приклад", empty: "Завантажте CSV або тестові дані, щоб почати аналіз.",
    rows: "Рядки", cols: "Стовпці", missing: "Порожні клітинки", dupes: "Дублікати рядків", outliers: "Різкі відхилення",
    sum: "Сума", avg: "Середнє", min: "Мінімум", max: "Максимум", preview: "Попередній перегляд",
    summary: "Резюме для керівника", txt: "Завантажити звіт (.txt)", csv: "Завантажити результати (.csv)",
    size: "Файл перевищує 5 МБ.", invalid: "Не вдалося прочитати CSV-файл.",
    clean: "Порожніх клітинок і дублікатів рядків не знайдено.", issues: "Виявлено", noNums: "Числових значень не знайдено.",
    shown: "Показано перші 8 рядків.",
    aiTitle: "AI-інсайти та рекомендації", aiSub: "Структуровані бізнес-висновки на основі CSV або розрахунку економії.",
    sourceCsv: "Джерело: завантажений CSV", sourceCalc: "Джерело: калькулятор економії",
    copy: "Скопіювати резюме", copied: "Резюме скопійовано", insight: "Висновок", action: "Рекомендована дія",
    quality: "Якість даних", performance: "Ключовий показник", volatility: "Варіативність", nextStep: "Пріоритет бізнесу",
    noData: "Даних для аналізу поки немає. Завантажте CSV або змініть параметри калькулятора.",
    printReport: "Завантажити звіт (PDF / Друк)", exportSummary: "Експорт у CSV",
    light: "Світла", dark: "Темна", local: "Аналіз виконується у браузері; файл не передається зовнішньому AI-сервісу.",
  };

  const metrics = useMemo(() => {
    const values = report?.values ?? [];
    return values.length ? {
      sum: values.reduce((a, b) => a + b, 0),
      avg: values.reduce((a, b) => a + b, 0) / values.length,
      min: Math.min(...values),
      max: Math.max(...values),
    } : null;
  }, [report]);

  const calculatorSettings = user?.settings;
  const calculatorReports = calculatorSettings?.reports ?? readStoredNumber("calculator.reports", 12);
  const calculatorHours = calculatorSettings?.hours ?? readStoredNumber("calculator.hours", 5);
  const calculatorHourlyRate = calculatorSettings?.hourlyRate ?? readStoredNumber("calculator.hourlyRate", 32);
  const calculatorSavedHours = Math.max(0, calculatorReports * calculatorHours - Math.max(1 / 6, calculatorReports * 5 / 60));
  const calculatorSavings = calculatorSavedHours * calculatorHourlyRate;

  const summary = report
    ? (report.missing || report.duplicates || report.outliers.length
      ? labels.issues + ": " + report.missing + " " + labels.missing.toLowerCase() + ", " + report.duplicates + " " + labels.dupes.toLowerCase() + ", " + report.outliers.length + " " + labels.outliers.toLowerCase() + "."
      : labels.clean) + " " + report.rows.length + " " + labels.rows.toLowerCase() + "."
    : "";

  const insights = useMemo<Insight[]>(() => {
    const format = (value: number) => new Intl.NumberFormat(en ? "en-US" : "uk-UA", { maximumFractionDigits: 2 }).format(value);
    if (report && metrics) {
      const totalCells = Math.max(1, report.rows.length * report.headers.length);
      const missingRate = (report.missing / totalCells) * 100;
      const qualityProblem = report.missing + report.duplicates + report.outliers.length;
      return [
        {
          title: labels.quality,
          finding: qualityProblem
            ? (en ? `${report.missing} empty cells, ${report.duplicates} duplicate rows and ${report.outliers.length} outliers were detected.` : `Виявлено ${report.missing} порожніх клітинок, ${report.duplicates} дублікатів і ${report.outliers.length} відхилень.`)
            : (en ? "No missing cells, duplicate rows or sharp deviations were detected." : "Порожніх клітинок, дублікатів і різких відхилень не виявлено."),
          recommendation: missingRate > 5
            ? (en ? "Prioritize source-data validation before consolidating this report." : "Перед консолідацією звіту налаштуйте перевірку повноти джерел.")
            : (en ? "Keep the current validation rules and review exceptions before closing the period." : "Збережіть поточні правила перевірки та переглядайте винятки перед закриттям періоду."),
          tone: qualityProblem ? "warning" : "positive",
        },
        {
          title: labels.performance,
          finding: en
            ? `${report.metricField || "Numeric metric"}: total ${format(metrics.sum)}, average ${format(metrics.avg)} across ${report.values.length} numeric values.`
            : `${report.metricField || "Числовий показник"}: сума ${format(metrics.sum)}, середнє ${format(metrics.avg)} за ${report.values.length} числовими значеннями.`,
          recommendation: en ? "Compare this metric with the previous period and the approved business target." : "Порівняйте показник із попереднім періодом і затвердженим бізнес-планом.",
          tone: "neutral",
        },
        {
          title: labels.volatility,
          finding: en
            ? `The observed range is ${format(metrics.min)}–${format(metrics.max)}; ${report.outliers.length} values are flagged as outliers.`
            : `Діапазон значень — ${format(metrics.min)}–${format(metrics.max)}; позначено відхилень: ${report.outliers.length}.`,
          recommendation: report.outliers.length
            ? (en ? "Validate flagged transactions and confirm whether they are one-off events." : "Перевірте позначені операції та з'ясуйте, чи є вони разовими подіями.")
            : (en ? "Track the range weekly to detect emerging changes early." : "Відстежуйте діапазон щотижня, щоб раніше помічати зміни."),
          tone: report.outliers.length ? "warning" : "positive",
        },
        {
          title: labels.nextStep,
          finding: en
            ? `The file contains ${report.rows.length} records and ${report.headers.length} columns; ${report.metricField ? `the first numeric field is “${report.metricField}”.` : "no numeric field was found."}`
            : `Файл містить ${report.rows.length} записів і ${report.headers.length} стовпців; ${report.metricField ? `перший числовий стовпець — «${report.metricField}».` : "числових стовпців не знайдено."}`,
          recommendation: en ? "Assign an owner to reconcile exceptions and publish a validated KPI snapshot." : "Призначте відповідального за звірку винятків і публікацію перевіреного зрізу KPI.",
          tone: "neutral",
        },
      ];
    }

    const settings = user?.settings;
    const reports = settings?.reports ?? readStoredNumber("calculator.reports", 12);
    const hours = settings?.hours ?? readStoredNumber("calculator.hours", 5);
    const hourlyRate = settings?.hourlyRate ?? readStoredNumber("calculator.hourlyRate", 32);
    const savedHours = Math.max(0, reports * hours - Math.max(1 / 6, reports * 5 / 60));
    const savings = savedHours * hourlyRate;
    return [
      {
        title: labels.performance,
        finding: en
          ? `${reports} reports per month currently require about ${format(hours)} hours each (${format(reports * hours)} hours in total).`
          : `${reports} звітів на місяць потребують близько ${format(hours)} годин кожен (${format(reports * hours)} годин загалом).`,
        recommendation: en ? "Start with the most repetitive reports and standardize their source data." : "Почніть із найчастіших звітів і стандартизуйте джерела даних.",
        tone: "neutral",
      },
      {
        title: labels.quality,
        finding: en
          ? `The estimate indicates ${format(savedHours)} hours that could be returned to the team each month.`
          : `Розрахунок показує потенціал повернення команді ${format(savedHours)} годин щомісяця.`,
        recommendation: en ? "Use the recovered capacity for review, analysis and decision support." : "Спрямуйте вивільнений час на перевірку, аналіз і підтримку рішень.",
        tone: "positive",
      },
      {
        title: labels.volatility,
        finding: en
          ? `At €${format(hourlyRate)} per hour, the estimated monthly value is €${format(savings)}.`
          : `За вартості години €${format(hourlyRate)} орієнтовний місячний ефект становить €${format(savings)}.`,
        recommendation: en ? "Validate the hourly cost and time assumptions with the finance team." : "Узгодьте припущення щодо вартості години та часу з фінансовою командою.",
        tone: "positive",
      },
      {
        title: labels.nextStep,
        finding: en ? "The estimate is a planning scenario, not a guaranteed saving." : "Це плановий сценарій, а не гарантована економія.",
        recommendation: en ? "Pilot one reporting workflow and compare actual time before and after automation." : "Запустіть пілот одного звіту й порівняйте фактичний час до та після автоматизації.",
        tone: "neutral",
      },
    ];
  }, [en, labels, metrics, report, user, calculatorRevision]);

  const copySummary = async () => {
    const text = [
      labels.aiTitle,
      ...insights.map((item, index) => `${index + 1}. ${item.title}\n${labels.insight}: ${item.finding}\n${labels.action}: ${item.recommendation}`),
    ].join("\n\n");
    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      textarea.style.position = "fixed";
      textarea.style.opacity = "0";
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      textarea.remove();
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1800);
  };

  const load = (text: string, filename: string) => {
    try {
      const parsed = inspect(text);
      if (!parsed.headers.length || !parsed.rows.length) throw new Error("Empty CSV");
      setReport(parsed);
      setName(filename);
      setError("");
      if (user) {
        const summaryText = (parsed.missing || parsed.duplicates || parsed.outliers.length
          ? labels.issues + ": " + parsed.missing + " " + labels.missing.toLowerCase() + ", " + parsed.duplicates + " " + labels.dupes.toLowerCase() + ", " + parsed.outliers.length + " " + labels.outliers.toLowerCase() + "."
          : labels.clean) + " " + parsed.rows.length + " " + labels.rows.toLowerCase() + ".";
        saveReport({
          name: filename,
          rows: parsed.rows.length,
          columns: parsed.headers.length,
          missing: parsed.missing,
          duplicates: parsed.duplicates,
          outliers: parsed.outliers.length,
          summary: summaryText,
          metrics: parsed.values.length ? {
            field: parsed.metricField,
            sum: parsed.values.reduce((a, b) => a + b, 0),
            average: parsed.values.reduce((a, b) => a + b, 0) / parsed.values.length,
            min: Math.min(...parsed.values),
            max: Math.max(...parsed.values),
          } : undefined,
        });
      }
    } catch {
      setReport(null);
      setError(labels.invalid);
    }
  };

  const onFile = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) { setError(labels.size); return; }
    setBusy(true);
    const reader = new FileReader();
    reader.onload = () => { load(String(reader.result ?? ""), file.name); setBusy(false); };
    reader.onerror = () => { setError(labels.invalid); setBusy(false); };
    reader.readAsText(file);
    event.target.value = "";
  };

  const format = (value: number) => new Intl.NumberFormat(en ? "en-US" : "uk-UA", { maximumFractionDigits: 2 }).format(value);
  const exportTxt = () => {
    if (!report) return;
    save("swiftreport-analysis.txt", [
      labels.title, name, summary,
      metrics ? labels.sum + ": " + format(metrics.sum) + "\n" + labels.avg + ": " + format(metrics.avg) + "\n" + labels.min + ": " + format(metrics.min) + "\n" + labels.max + ": " + format(metrics.max) : labels.noNums,
      labels.missing + ": " + report.missing, labels.dupes + ": " + report.duplicates, labels.outliers + ": " + report.outliers.length,
    ].join("\n"), "text/plain;charset=utf-8");
  };
  const exportCsv = () => {
    if (!report) return;
    const rows = [
      ["metric", "value"], [labels.rows, String(report.rows.length)], [labels.cols, String(report.headers.length)],
      [labels.missing, String(report.missing)], [labels.dupes, String(report.duplicates)], [labels.outliers, String(report.outliers.length)],
      ...(metrics ? [[labels.sum, String(metrics.sum)], [labels.avg, String(metrics.avg)], [labels.min, String(metrics.min)], [labels.max, String(metrics.max)]] : []),
    ];
    save("swiftreport-analysis.csv", rows.map((row) => row.map((value) => '"' + value.replace(/"/g, '""') + '"').join(",")).join("\n"), "text/csv;charset=utf-8");
  };

  const exportExecutiveCsv = () => {
    const escape = (value: string | number) => {
      const text = String(value);
      const safe = /^[=+@-]/.test(text) ? "'" + text : text;
      return '"' + safe.replace(/"/g, '""') + '"';
    };
    const rows: Array<Array<string | number>> = [
      ["SwiftReport", en ? "Management report" : "Управлінський звіт"],
      [en ? "Generated at" : "Дата формування", new Date().toLocaleString(en ? "en-US" : "uk-UA")],
      [en ? "Prepared for" : "Підготував", user ? [user.name, user.email].filter(Boolean).join(" · ") : (en ? "Guest" : "Гість")],
      [],
      [en ? "CSV analysis" : "Аналіз CSV", en ? "Value" : "Значення"],
      [en ? "Source file" : "Файл-джерело", report ? name : (en ? "No CSV uploaded" : "CSV не завантажено")],
      [labels.rows, report ? report.rows.length : 0],
      [labels.cols, report ? report.headers.length : 0],
      [labels.missing, report ? report.missing : 0],
      [labels.dupes, report ? report.duplicates : 0],
      [labels.outliers, report ? report.outliers.length : 0],
      ...(metrics ? [[labels.performance, report?.metricField ?? ""], [labels.sum, metrics.sum], [labels.avg, metrics.avg], [labels.min, metrics.min], [labels.max, metrics.max]] as Array<Array<string | number>> : []),
      [],
      [en ? "Savings calculator" : "Калькулятор економії", en ? "Value" : "Значення"],
      [en ? "Reports per month" : "Звітів на місяць", calculatorReports],
      [en ? "Hours per report" : "Годин на звіт", calculatorHours],
      [en ? "Hourly rate (€)" : "Вартість години (€)", calculatorHourlyRate],
      [en ? "Hours saved monthly" : "Заощаджено годин на місяць", Number(calculatorSavedHours.toFixed(2))],
      [en ? "Estimated monthly savings (€)" : "Орієнтовна економія на місяць (€)", Number(calculatorSavings.toFixed(2))],
      [],
      [labels.aiTitle],
      ...insights.flatMap((item) => [[item.title], [labels.insight, item.finding], [labels.action, item.recommendation]]),
    ];
    const csv = rows.map((row) => row.map(escape).join(",")).join("\r\n");
    const date = new Date();
    const datePart = [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
    save("swiftreport-summary-" + datePart + ".csv", "\uFEFF" + csv, "text/csv;charset=utf-8");
  };

  const printReport = () => {
    setPrintGeneratedAt(new Date().toLocaleString(en ? "en-US" : "uk-UA", { dateStyle: "long", timeStyle: "short" }));
    window.setTimeout(() => window.print(), 80);
  };

  return (
    <section id="csv-analyzer" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-accent">{en ? "Browser-based data check" : "Перевірка даних у браузері"}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">{labels.title}</h2>
        <p className="mt-4 text-secondary">{labels.sub}</p>
      </div>

      <div className="mt-8 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-7">
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <label className="inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-lg bg-action px-5 py-3 text-sm font-semibold text-action-contrast hover:opacity-90">
            <Upload className="h-4 w-4" aria-hidden="true" />{labels.upload}
            <input className="sr-only" type="file" accept=".csv,text/csv" onChange={onFile} aria-label={labels.upload} />
          </label>
          <button type="button" onClick={() => load(en ? SAMPLE : SAMPLE.replace("Date;Category;Revenue;Costs", "Дата;Категорія;Дохід;Витрати").replaceAll("Sales", "Продажі").replaceAll("Marketing", "Маркетинг").replaceAll("Operations", "Операції").replaceAll("Finance", "Фінанси"), "swiftreport-sample.csv")} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-5 py-3 text-sm font-semibold text-primary hover:bg-surface-alt">
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />{labels.sample}
          </button>
        </div>

        {error && <p role="alert" className="mt-4 text-sm text-red-600">{error}</p>}
        {busy && <p role="status" className="mt-4 text-sm text-secondary">{en ? "Reading file…" : "Читання файлу…"}</p>}
        {!report && !error && <p className="mt-6 text-sm text-muted">{labels.empty}</p>}

        {report && (
          <div className="mt-7 space-y-7">
            <div className="flex flex-wrap justify-between gap-2 text-sm text-secondary">
              <strong className="min-w-0 break-all text-primary">{name}</strong>
              <span>{report.rows.length} {labels.rows.toLowerCase()} · {report.headers.length} {labels.cols.toLowerCase()} · {report.delimiter}</span>
            </div>
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-5">
              {[[labels.rows, report.rows.length], [labels.cols, report.headers.length], [labels.missing, report.missing], [labels.dupes, report.duplicates], [labels.outliers, report.outliers.length]].map(([key, value]) => (
                <div key={String(key)} className="min-w-0 rounded-xl bg-surface-alt p-3 sm:p-4">
                  <p className="text-xs text-muted">{key}</p>
                  <p className="mt-1 text-2xl font-bold tabular-nums text-primary">{value}</p>
                </div>
              ))}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-primary">{en ? "Numeric indicators: " : "Показники стовпця: "}{report.metricField || "—"}</h3>
              {metrics ? (
                <div className="mt-3 grid grid-cols-2 gap-3 lg:grid-cols-4">
                  {[[labels.sum, metrics.sum], [labels.avg, metrics.avg], [labels.min, metrics.min], [labels.max, metrics.max]].map(([key, value]) => (
                    <div key={String(key)} className="min-w-0 rounded-xl border border-line p-3 sm:p-4">
                      <p className="text-xs text-muted">{key}</p>
                      <p className="mt-1 break-all text-xl font-bold tabular-nums text-primary">{format(Number(value))}</p>
                    </div>
                  ))}
                </div>
              ) : <p className="mt-2 text-sm text-muted">{labels.noNums}</p>}
            </div>

            <div>
              <h3 className="text-lg font-semibold text-primary">{labels.preview}</h3>
              <div className="mt-3 max-w-full overflow-x-auto rounded-xl border border-line">
                <table className="min-w-full text-left text-sm">
                  <thead className="bg-surface-alt"><tr>{report.headers.map((header, index) => <th key={index} scope="col" className="whitespace-nowrap px-3 py-2 font-semibold text-primary">{header || "—"}</th>)}</tr></thead>
                  <tbody>{report.rows.slice(0, 8).map((row, index) => (
                    <tr key={index} className="border-t border-line">{row.map((value, cellIndex) => <td key={cellIndex} className="whitespace-nowrap px-3 py-2 text-secondary">{value || <span className="text-red-500">∅</span>}</td>)}</tr>
                  ))}</tbody>
                </table>
              </div>
              <p className="mt-2 text-xs text-muted">{labels.shown}</p>
            </div>

            <div className="rounded-xl border border-line bg-surface-alt p-4">
              <h3 className="font-semibold text-primary">{labels.summary}</h3>
              <p className="mt-2 text-sm leading-6 text-secondary">{summary}</p>
            </div>

            <div className="flex flex-col gap-3 sm:flex-row">
              <button type="button" onClick={exportTxt} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-action-contrast"><Download className="h-4 w-4" aria-hidden="true" />{labels.txt}</button>
              <button type="button" onClick={exportCsv} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-alt"><Download className="h-4 w-4" aria-hidden="true" />{labels.csv}</button>
            </div>
          </div>
        )}
      </div>

      <section aria-labelledby="ai-insights-title" className="mt-8 rounded-2xl border border-line bg-surface p-4 shadow-sm sm:p-7">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
          <div className="min-w-0">
            <p className="inline-flex items-center gap-2 text-sm font-semibold text-accent"><Sparkles className="h-4 w-4" aria-hidden="true" />{en ? "Business intelligence" : "Аналітика для бізнесу"}</p>
            <h3 id="ai-insights-title" className="mt-2 text-2xl font-bold tracking-tight text-primary">{labels.aiTitle}</h3>
            <p className="mt-2 max-w-2xl text-sm leading-6 text-secondary">{labels.aiSub}</p>
          </div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="inline-flex rounded-lg border border-line p-1" aria-label={en ? "Insight language" : "Мова інсайтів"}>
              <button type="button" aria-pressed={!en} onClick={() => setLanguage("uk")} className={"min-h-9 rounded-md px-3 text-xs font-semibold " + (!en ? "bg-action text-action-contrast" : "text-secondary hover:bg-surface-alt")}>UK</button>
              <button type="button" aria-pressed={en} onClick={() => setLanguage("en")} className={"min-h-9 rounded-md px-3 text-xs font-semibold " + (en ? "bg-action text-action-contrast" : "text-secondary hover:bg-surface-alt")}>EN</button>
            </div>
            <button type="button" onClick={() => setTheme(theme === "light" ? "dark" : "light")} className="inline-flex min-h-11 items-center gap-2 rounded-lg border border-line px-3 text-xs font-semibold text-primary hover:bg-surface-alt" aria-label={theme === "light" ? labels.dark : labels.light}>
              {theme === "light" ? <Moon className="h-4 w-4" aria-hidden="true" /> : <Sun className="h-4 w-4" aria-hidden="true" />}
              {theme === "light" ? labels.dark : labels.light}
            </button>
          </div>
        </div>

        <div className="mt-5 flex flex-col gap-3 sm:flex-row">
          <button type="button" onClick={printReport} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-4 py-3 text-sm font-semibold text-action-contrast hover:opacity-90">
            <Download className="h-4 w-4" aria-hidden="true" />{labels.printReport}
          </button>
          <button type="button" onClick={exportExecutiveCsv} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg border border-line px-4 py-3 text-sm font-semibold text-primary hover:bg-surface-alt">
            <FileSpreadsheet className="h-4 w-4" aria-hidden="true" />{labels.exportSummary}
          </button>
        </div>

        <div className="mt-5 flex flex-wrap items-center justify-between gap-3">
          <span className="inline-flex items-center rounded-full border border-line bg-surface-alt px-3 py-1.5 text-xs font-medium text-secondary">{report && metrics ? labels.sourceCsv : labels.sourceCalc}</span>
          <button type="button" onClick={copySummary} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-action px-4 py-2.5 text-sm font-semibold text-action-contrast hover:opacity-90">
            <Copy className="h-4 w-4" aria-hidden="true" />{copied ? labels.copied : labels.copy}
          </button>
        </div>

        <div className="mt-5 grid gap-3 md:grid-cols-2">
          {insights.map((item, index) => (
            <article key={item.title} className="min-w-0 rounded-xl border border-line bg-surface-alt p-4 sm:p-5">
              <div className="flex items-start gap-3">
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-surface text-xs font-bold text-accent">{String(index + 1).padStart(2, "0")}</span>
                <div className="min-w-0">
                  <h4 className="font-semibold text-primary">{item.title}</h4>
                  <p className="mt-2 text-sm leading-6 text-secondary">{item.finding}</p>
                  <p className="mt-3 text-sm leading-6 text-primary"><span className="font-semibold text-positive">{labels.action}: </span>{item.recommendation}</p>
                </div>
              </div>
            </article>
          ))}
        </div>
        <p className="mt-4 text-xs leading-5 text-muted">{labels.local}</p>
      </section>
      <div className="print-report" aria-hidden="true">
        <header className="print-report-header">
          <strong className="print-report-brand">SwiftReport</strong>
          <div>{en ? "Management report" : "Управлінський звіт"}</div>
          <p>{en ? "Generated" : "Сформовано"}: {printGeneratedAt || new Date().toLocaleString(en ? "en-US" : "uk-UA", { dateStyle: "long", timeStyle: "short" })}</p>
          <p>{en ? "Prepared for" : "Користувач"}: {user ? [user.name, user.email].filter(Boolean).join(" · ") : (en ? "Guest" : "Гість")}</p>
        </header>
        <h2>{en ? "Management summary" : "Зведені показники"}</h2>
        <table className="print-report-table"><tbody>
          <tr><th colSpan={2}>{en ? "CSV analysis" : "Аналіз CSV"}</th></tr>
          <tr><td>{en ? "Source file" : "Файл-джерело"}</td><td>{report ? name : (en ? "No CSV uploaded" : "CSV не завантажено")}</td></tr>
          <tr><td>{labels.rows}</td><td>{report?.rows.length ?? 0}</td></tr>
          <tr><td>{labels.cols}</td><td>{report?.headers.length ?? 0}</td></tr>
          <tr><td>{labels.missing}</td><td>{report?.missing ?? 0}</td></tr>
          <tr><td>{labels.dupes}</td><td>{report?.duplicates ?? 0}</td></tr>
          <tr><td>{labels.outliers}</td><td>{report?.outliers.length ?? 0}</td></tr>
          {metrics && <><tr><td>{labels.performance}</td><td>{report?.metricField || "—"}</td></tr>
            <tr><td>{labels.sum}</td><td>{format(metrics.sum)}</td></tr><tr><td>{labels.avg}</td><td>{format(metrics.avg)}</td></tr>
            <tr><td>{labels.min}</td><td>{format(metrics.min)}</td></tr><tr><td>{labels.max}</td><td>{format(metrics.max)}</td></tr></>}
          <tr><th colSpan={2}>{en ? "Savings calculator" : "Калькулятор економії"}</th></tr>
          <tr><td>{en ? "Reports per month" : "Звітів на місяць"}</td><td>{calculatorReports}</td></tr>
          <tr><td>{en ? "Hours per report" : "Годин на звіт"}</td><td>{calculatorHours}</td></tr>
          <tr><td>{en ? "Hourly rate (€)" : "Вартість години (€)"}</td><td>{format(calculatorHourlyRate)}</td></tr>
          <tr><td>{en ? "Hours saved monthly" : "Заощаджено годин на місяць"}</td><td>{format(calculatorSavedHours)}</td></tr>
          <tr><td>{en ? "Estimated monthly savings (€)" : "Орієнтовна економія на місяць (€)"}</td><td>{format(calculatorSavings)}</td></tr>
        </tbody></table>
        <h2>{labels.aiTitle}</h2>
        <div className="print-insights">{insights.map((item) => <article key={item.title}>
          <h3>{item.title}</h3><p><strong>{labels.insight}: </strong>{item.finding}</p>
          <p><strong>{labels.action}: </strong>{item.recommendation}</p>
        </article>)}</div>
        {report && <p className="print-report-note">{labels.summary}: {summary}</p>}
      </div>

    </section>
  );
}
