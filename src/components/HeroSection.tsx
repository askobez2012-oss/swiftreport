import { ArrowRight, Check } from "lucide-react";
import { usePreferences } from "../preferences";
import { HERO_KPIS } from "../data/landingData";
import { ResilientImage } from "./ResilientImage";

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
      <svg
        aria-hidden="true"
        focusable="false"
        className="hero-light-arcs pointer-events-none absolute inset-0 z-0 h-full w-full"
        viewBox="0 0 1440 700"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="hero-wave-steel" x1="0" y1="0" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--hero-wave-start)" stopOpacity=".9" />
            <stop offset="52%" stopColor="var(--hero-wave-mid)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--hero-wave-end)" stopOpacity=".9" />
          </linearGradient>
          <linearGradient id="hero-wave-silver" x1="0" y1="1" x2="1" y2="0">
            <stop offset="0%" stopColor="var(--hero-wave-end)" stopOpacity=".9" />
            <stop offset="48%" stopColor="var(--hero-wave-mid)" stopOpacity="1" />
            <stop offset="100%" stopColor="var(--hero-wave-start)" stopOpacity=".9" />
          </linearGradient>
        </defs>
        <g className="hero-wave hero-wave-one">
          <path d="M-120 390 C180 110 360 150 610 340 S1050 590 1560 230" />
        </g>
        <g className="hero-wave hero-wave-two">
          <path d="M-100 500 C210 230 420 205 670 360 S1110 570 1540 330" />
        </g>
        <g className="hero-wave hero-wave-three">
          <path d="M-140 260 C180 500 410 510 690 300 S1120 110 1580 440" />
        </g>
        <g className="hero-wave hero-wave-four">
          <path d="M-100 610 C250 360 440 330 720 455 S1150 650 1550 390" />
        </g>
        <g className="hero-wave hero-wave-five">
          <path d="M-120 175 C220 420 430 420 700 235 S1120 60 1560 265" />
        </g>
      </svg>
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
            <div className="hero-photo-frame relative aspect-[16/10] w-full overflow-hidden rounded-2xl">
              <ResilientImage
                src="/src/assets/images/hero_analytics_workspace_1795606276382.jpg"
                alt={t("Робоче місце фінансового директора з аналітичною панеллю SwiftReport")}
                fallbackLabel={t("Аналітична панель SwiftReport")}
                className="h-full w-full object-cover"
              />
              <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/85 via-slate-950/10 to-transparent" />
              <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
                <p className="text-xs font-medium leading-relaxed text-white sm:text-sm">
                  {t("Консолідація P&L і Cash Flow · Оновлення за 5 хв · Експорт PDF / XLSX")}
                </p>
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
