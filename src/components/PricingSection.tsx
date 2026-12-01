import { PRICING_TIERS } from "../data/landingData";
import { usePreferences } from "../preferences";

interface PricingSectionProps { onSelectPlan: (note: string) => void; }

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
 const { t, language } = usePreferences();
  return (
    <section id="pricing" className="scroll-mt-20 bg-slate-100/70 py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-sky-700">{t("Тарифи")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{t("Оберіть зручний формат співпраці")}</h2>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <article key={tier.id} className={`relative flex min-w-0 flex-col rounded-2xl border bg-white p-5 shadow-sm sm:p-6 ${tier.highlighted ? "border-sky-500 ring-2 ring-sky-100" : "border-slate-200"}`}>
              {tier.highlighted && <span className="absolute -top-3 left-5 rounded-full bg-sky-600 px-3 py-1 text-xs font-semibold text-white">{t("Популярний")}</span>}
              <h3 className="text-xl font-semibold text-slate-900">{t(tier.name)}</h3>
              <p className="mt-2 min-h-12 text-sm text-slate-600">{t(tier.subtitle)}</p>
              <p className="mt-6 break-words text-3xl font-bold text-slate-900">{t(tier.monthlyPrice)}</p>
              <p className="text-xs text-slate-500">{t(tier.unitLabel)}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-600">
                {tier.features.map((feature) => <li key={t(feature)} className="flex gap-2"><span className="shrink-0 text-emerald-600" aria-hidden="true">✓</span><span>{t(feature)}</span></li>)}
              </ul>
              <button type="button" onClick={() => onSelectPlan(language === "en" ? `Interested in the ${t(tier.name)} plan.` : `Цікавить тариф «${t(tier.name)}».`)} className="mt-8 min-h-11 w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">{t(tier.ctaLabel)}</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
