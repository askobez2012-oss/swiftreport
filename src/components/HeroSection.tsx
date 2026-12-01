import { ArrowRight } from "lucide-react"; 
import { usePreferences } from "../preferences";
import { HERO_KPIS } from "../data/landingData";
import { ResilientImage } from "./ResilientImage";

interface HeroSectionProps {
  onStartTrial?: () => void;
  onOpenDemo?: (presetNote?: string) => void;
  onScrollToCalculator?: () => void;
}

export function HeroSection({ onStartTrial, onOpenDemo, onScrollToCalculator }: HeroSectionProps) {
  const { t } = usePreferences();
  const handlePrimaryAction = () => onOpenDemo ? onOpenDemo() : onStartTrial?.();
  return (
    <section id="top" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-20">
      <div className="grid min-w-0 grid-cols-1 gap-8 lg:grid-cols-2 lg:items-center lg:gap-10">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{t("B2B-платформа корпоративної звітності · SwiftReport")}</p>
          <h1 className="mt-5 max-w-2xl break-words font-display text-[clamp(2rem,7vw,3.75rem)] font-extrabold leading-[1.08] tracking-tight text-slate-900">{t("Звіт за 5 хвилин замість 5 годин")}</h1>
          <p className="mt-5 max-w-xl text-base leading-relaxed text-slate-600 sm:text-lg">{t("SwiftReport автоматично підключається до ваших ERP, CRM, банківських виписок і таблиць, звіряє розбіжності та формує готові фінансові й управлінські звіти для керівництва.")}</p>
          <div className="mt-8 flex flex-col items-stretch gap-3 min-[420px]:flex-row min-[420px]:flex-wrap min-[420px]:items-center">
            <button type="button" onClick={handlePrimaryAction} className="inline-flex min-h-11 items-center justify-center gap-2 rounded-lg bg-amber-400 px-5 py-3 text-sm font-semibold text-slate-950 transition-colors hover:bg-amber-300">
              <span>{t("Отримати тестовий звіт")}</span><ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>
            <a href="#calculator" onClick={(event) => { if (onScrollToCalculator) { event.preventDefault(); onScrollToCalculator(); } }} className="inline-flex min-h-11 items-center justify-center rounded-lg px-3 py-2 text-center text-sm font-semibold text-slate-700 transition-colors hover:text-sky-700">{t("Переглянути калькулятор економії")}</a>
          </div>
        </div>
        <div className="min-w-0">
          <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-slate-200 bg-slate-900 shadow-lg">
            <ResilientImage src="/src/assets/images/hero_analytics_workspace_1795606276382.jpg" alt={t("Робоче місце фінансового директора з аналітичною панеллю SwiftReport")} fallbackLabel={t("Аналітична панель SwiftReport")} className="h-full w-full object-cover" />
            <div aria-hidden="true" className="pointer-events-none absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent" />
            <div className="absolute inset-x-0 bottom-0 p-4 sm:p-6">
              <p className="text-xs font-medium leading-relaxed text-white sm:text-sm">{t("Консолідація P&L і Cash Flow · Оновлення за 5 хв · Експорт PDF / XLSX")}</p>
            </div>
          </div>
        </div>
      </div>
      <div className="mt-10 grid grid-cols-1 gap-5 border-y border-slate-200 py-7 min-[480px]:grid-cols-2 lg:mt-14 lg:grid-cols-4 lg:gap-7">
        {HERO_KPIS.map((item) => (
          <div key={t(item.label)} className="min-w-0 space-y-1.5">
            <div className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-slate-800 sm:text-3xl">{t(item.value)}</div>
            <p className="text-sm font-semibold leading-relaxed text-slate-800">{t(item.label)}</p>
            <p className="text-xs leading-relaxed text-slate-500">{t(item.detail)}</p>
          </div>
        ))}
      </div>
    </section>
  );
}
