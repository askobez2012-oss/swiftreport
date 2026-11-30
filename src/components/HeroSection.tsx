import { ArrowRight } from 'lucide-react';
import { HERO_KPIS } from '../data/landingData';
import { ResilientImage } from './ResilientImage';

interface HeroSectionProps {
  onStartTrial?: () => void;
  onOpenDemo?: (presetNote?: string) => void;
  onScrollToCalculator?: () => void;
}

export function HeroSection({ onStartTrial, onOpenDemo, onScrollToCalculator }: HeroSectionProps) {
  const handlePrimaryAction = () => {
    if (onOpenDemo) onOpenDemo();
    else onStartTrial?.();
  };
  return (
    <section id="top" className="bg-slate-900 text-white">
      <div className="mx-auto max-w-[1200px] px-6 pt-12 pb-16 lg:pt-20 lg:pb-24">
      <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:items-stretch">
        {/* Left column: Value Proposition */}
        <div className="flex flex-col justify-between lg:col-span-6">
          <div>
            <p className="text-xs font-semibold text-[#F8FAFC]">
              <span>B2B-сервіс корпоративної звітності</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span className="text-[#FBBF24]">SwiftReport</span>
            </p>

            <h1 className="mt-5 font-display text-[clamp(2.25rem,4vw,3.75rem)] font-bold leading-[1.08] tracking-tight text-[#FFFFFF] text-balance">
              Звіт за <span className="text-[#FBBF24]">5 хвилин</span>{' '}
              <span className="text-[#FBBF24]">замість 5 годин</span>
            </h1>

            <p className="mt-6 max-w-xl text-base leading-relaxed text-[#CBD5E1] md:text-lg">
              SwiftReport автоматично підключається до ваших ERP, CRM, банківських виписок і таблиць,
              звіряє розбіжності та формує готові фінансові й управлінські звіти для керівництва.
            </p>
          </div>

          <div className="mt-10 flex flex-wrap items-center gap-6">
            <button
              type="button"
              onClick={handlePrimaryAction}
              className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-lg bg-amber-400 px-6 py-3 text-sm font-semibold text-[#090A0D] transition-colors duration-150 hover:bg-amber-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200 focus-visible:ring-offset-2 focus-visible:ring-offset-[#090A0D]"
            >
              <span>Отримати тестовий звіт</span>
              <ArrowRight className="h-4 w-4" aria-hidden="true" />
            </button>

            <a
              href="#calculator"
              onClick={(event) => {
                if (onScrollToCalculator) {
                  event.preventDefault();
                  onScrollToCalculator();
                }
              }}
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[#F8FAFC] transition-colors duration-150 hover:text-amber-300 whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 rounded-sm"
            >
              Переглянути модулі звітності
            </a>
          </div>
        </div>

        {/* Right column: Dominant 16:9 visual carrier */}
        <div className="lg:col-span-6">
          <div className="relative aspect-video w-full overflow-hidden rounded-xl border border-white/[0.08] bg-[#111318] lg:aspect-auto lg:h-full lg:min-h-[380px]">
            <ResilientImage
              src="/src/assets/images/hero_analytics_workspace_1795606276382.jpg"
              alt="Робоче місце фінансового директора з аналітичною панеллю SwiftReport"
              fallbackLabel="Аналітична панель SwiftReport"
              className="h-full w-full object-cover"
            />
            <div
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#090A0D]/90 via-[#090A0D]/25 to-transparent"
            />
            <div className="absolute inset-x-0 bottom-0 p-5 md:p-6">
              <p className="text-xs font-medium text-[#E5E7EB]">
                <span>Консолідація P&L і Cash Flow</span>
                <span aria-hidden="true" className="mx-2 text-white/40">
                  ·
                </span>
                <span className="text-emerald-200">Оновлення за 5 хв</span>
                <span aria-hidden="true" className="mx-2 text-white/40">
                  ·
                </span>
                <span>Експорт PDF / XLSX</span>
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Full-width 4-column quantified metrics bar below hero split */}
      <div className="mt-14 grid grid-cols-2 gap-6 border-y border-white/20 py-8 lg:grid-cols-4 lg:gap-8">
        {HERO_KPIS.map((item) => (
          <div key={item.label} className="space-y-1.5">
            <div
              className="font-mono text-2xl font-semibold tracking-tight tabular-nums text-[#FBBF24] md:text-3xl"
            >
              {item.value}
            </div>
            <p className="text-xs font-medium leading-relaxed text-[#F8FAFC] md:text-sm">{item.label}</p>
            <p className="text-xs leading-relaxed text-[#CBD5E1]">{item.detail}</p>
          </div>
        ))}
      </div>
      </div>
    </section>
  );
}
