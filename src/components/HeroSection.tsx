import { ArrowRight, Activity, Check, Database, RefreshCw } from "lucide-react";
import { usePreferences } from "../preferences";
import { HERO_KPIS } from "../data/landingData";

interface HeroSectionProps {
  onStartTrial?: () => void;
  onOpenDemo?: (presetNote?: string) => void;
  onScrollToCalculator?: () => void;
}

export function HeroSection({ onStartTrial, onOpenDemo, onScrollToCalculator }: HeroSectionProps) {
  const { t, language } = usePreferences();
  const copy = (uk: string, en: string) => language === "en" ? en : uk;
  const handlePrimaryAction = () => onOpenDemo ? onOpenDemo() : onStartTrial?.();

  return (
    <section id="top" className="hero-shell relative isolate w-full scroll-mt-20 overflow-hidden pb-12 pt-10 sm:pb-16 sm:pt-14 lg:pt-20">
      <div className="hero-content relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-10">
          <div className="min-w-0">
            <p className="hero-eyebrow inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-[.16em]">
              <span className="h-1.5 w-1.5 rounded-full bg-current shadow-[0_0_12px_currentColor]" />
              {t("B2B-платформа корпоративної звітності · SwiftReport")}
            </p>
            <h1 className="hero-title mt-5 max-w-2xl break-words font-display text-[clamp(2rem,7vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight">
              {t("Звіт за 5 хвилин замість 5 годин")}
            </h1>
            <p className="hero-copy mt-5 max-w-xl text-base leading-relaxed sm:text-lg">
              {t("SwiftReport автоматично підключається до ваших ERP, CRM, банківських виписок і таблиць, звіряє розбіжності та формує готові фінансові й управлінські звіти для керівництва.")}
            </p>
            <div className="mt-8 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center">
              <button type="button" onClick={handlePrimaryAction} className="hero-primary-action inline-flex min-h-12 items-center justify-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold text-white transition-all focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-sky-400">
                <span>{t("Отримати тестовий звіт")}</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
              </button>
              <a href="#calculator" onClick={(event) => { if (onScrollToCalculator) { event.preventDefault(); onScrollToCalculator(); } }} className="hero-secondary-action inline-flex min-h-12 items-center justify-center rounded-xl px-4 py-3 text-center text-sm font-semibold transition-all">
                {t("Переглянути калькулятор економії")}
              </a>
            </div>
            <div className="hero-trust-row mt-6 flex flex-wrap items-center gap-x-5 gap-y-2 text-xs font-medium">
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5" />{copy("Безпечне підключення", "Secure integration")}</span>
              <span className="inline-flex items-center gap-1.5"><Check className="h-3.5 w-3.5" />{copy("Без зміни ваших процесів", "No workflow disruption")}</span>
            </div>
          </div>

          <div className="hero-visual-wrap relative min-w-0">
            <div className="hero-visual relative overflow-hidden rounded-2xl p-4 shadow-2xl backdrop-blur-xl sm:p-5">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div className="flex items-center gap-2.5">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl border border-sky-400/20 bg-sky-400/10 text-sky-300"><Activity size={18} /></div>
                  <div>
                    <p className="text-sm font-semibold text-white">{copy("Фінансовий звіт", "Financial overview")}</p>
                    <p className="mt-0.5 text-[10px] tracking-wide text-slate-400">SWIFTREPORT / LIVE</p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/20 bg-emerald-400/10 px-2.5 py-1 text-[10px] font-semibold text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 shadow-[0_0_8px_#34D399]" />{copy("Система активна", "System operational")}
                </span>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <span className="hero-status-chip"><Check size={11} />{copy("1С підключено", "1C connected")}</span>
                <span className="hero-status-chip"><Check size={11} />{copy("0 розбіжностей", "0 discrepancies")}</span>
                <span className="hero-status-chip"><RefreshCw size={11} />{copy("Оновлено за 5 хв", "Updated 5 min ago")}</span>
              </div>

              <div className="mt-4 grid grid-cols-3 gap-2">
                <div className="hero-report-kpi">
                  <span className="hero-report-label">P&amp;L</span>
                  <strong>₴ 12.8M</strong>
                  <span className="hero-report-positive">+12.6%</span>
                </div>
                <div className="hero-report-kpi">
                  <span className="hero-report-label">Cash Flow</span>
                  <strong>₴ 4.2M</strong>
                  <span className="hero-report-positive">+8.3%</span>
                </div>
                <div className="hero-report-kpi">
                  <span className="hero-report-label">EBITDA</span>
                  <strong>24%</strong>
                  <span className="hero-report-positive">+24%</span>
                </div>
              </div>

              <div className="hero-chart-panel mt-3 rounded-xl border border-white/10 p-3 sm:p-4">
                <div className="mb-2 flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-semibold text-slate-200">{copy("Фінансова динаміка", "Financial performance")}</p>
                    <p className="mt-0.5 text-[10px] text-slate-500">{copy("Дохід · останні 6 місяців", "Revenue · last 6 months")}</p>
                  </div>
                  <span className="rounded-md bg-sky-400/10 px-2 py-1 font-mono text-[10px] text-sky-300">+18.4%</span>
                </div>
                <svg viewBox="0 0 520 126" role="img" aria-label={copy("Графік зростання фінансових показників", "Financial performance trend chart")} className="h-auto w-full overflow-visible">
                  <defs>
                    <linearGradient id="heroChartFill" x1="0" x2="0" y1="0" y2="1"><stop offset="0%" stopColor="#38BDF8" stopOpacity=".28" /><stop offset="100%" stopColor="#38BDF8" stopOpacity="0" /></linearGradient>
                    <linearGradient id="heroChartLine" x1="0" x2="1"><stop offset="0%" stopColor="#2563EB" /><stop offset="100%" stopColor="#38BDF8" /></linearGradient>
                  </defs>
                  {[24, 56, 88].map(y => <line key={y} x1="8" x2="512" y1={y} y2={y} stroke="white" strokeOpacity=".08" strokeDasharray="3 5" />)}
                  <path d="M8 100 C48 94 55 83 91 86 S145 70 176 76 S230 58 260 63 S315 48 344 53 S400 30 430 38 S480 15 512 19 L512 118 L8 118Z" fill="url(#heroChartFill)" />
                  <path d="M8 100 C48 94 55 83 91 86 S145 70 176 76 S230 58 260 63 S315 48 344 53 S400 30 430 38 S480 15 512 19" fill="none" stroke="url(#heroChartLine)" strokeWidth="3" strokeLinecap="round" />
                  <circle cx="512" cy="19" r="4.5" fill="#38BDF8" stroke="#0F172A" strokeWidth="3" />
                  <g fill="#64748B" fontSize="9"><text x="8" y="126">JUN</text><text x="105" y="126">JUL</text><text x="205" y="126">AUG</text><text x="305" y="126">SEP</text><text x="405" y="126">OCT</text><text x="490" y="126">NOV</text></g>
                </svg>
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-between gap-3 border-t border-white/10 pt-3">
                <div className="flex items-center gap-2 text-[10px] text-slate-400"><Database size={13} className="text-sky-300" />{copy("Синхронізація джерел", "Source synchronization")}</div>
                <div className="flex items-center gap-1.5 text-[10px] font-medium text-emerald-300"><span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />{copy("Усі системи синхронізовано", "All systems synchronized")}</div>
              </div>
              <div className="mt-3 grid grid-cols-3 gap-2">
                {["1С:ERP", copy("Банки", "Banks"), "CRM"].map((source) => <div key={source} className="flex items-center justify-center gap-1.5 rounded-lg border border-white/[.07] bg-white/[.035] px-2 py-2 text-[10px] text-slate-400"><Check size={10} className="text-emerald-400" />{source}</div>)}
              </div>
            </div>
            <div aria-hidden="true" className="hero-visual-glow pointer-events-none absolute -inset-5 -z-10 rounded-[2rem]" />
          </div>
        </div>

        <div className="hero-kpis mt-10 grid grid-cols-1 gap-3 min-[480px]:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-4">
          {HERO_KPIS.map((item, index) => (
            <div key={t(item.label)} className="hero-kpi-card group min-w-0 rounded-2xl p-4 transition-all duration-300 sm:p-5">
              <div className="mb-3 flex items-center justify-between gap-2">
                <span className="hero-kpi-index font-mono text-[10px] tracking-[.16em]">0{index + 1} / METRIC</span>
                <span className="hero-kpi-indicator h-1.5 w-1.5 rounded-full" />
              </div>
              <div className="hero-kpi-value font-mono text-3xl font-semibold tracking-tight tabular-nums sm:text-[2rem]">{t(item.value)}</div>
              <p className="hero-kpi-label mt-2 text-sm font-semibold leading-relaxed">{t(item.label)}</p>
              <p className="hero-kpi-detail mt-1 text-xs leading-relaxed">{t(item.detail)}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
