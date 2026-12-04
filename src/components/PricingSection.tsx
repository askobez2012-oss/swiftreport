import { PRICING_TIERS } from "../data/landingData";
import { usePreferences } from "../preferences";

interface PricingSectionProps { onSelectPlan: (note: string) => void; }

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
 const { t, language } = usePreferences();
  return (
    <section id="pricing" className="scroll-mt-20 bg-surface-alt py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-accent">{t("Тарифи")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t("Оберіть зручний формат співпраці")}</h2>
        </div>
        <div className="mt-8 grid gap-5 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <article key={tier.id} className={`relative flex min-w-0 flex-col rounded-2xl border bg-surface p-5 shadow-sm sm:p-6 ${tier.highlighted ? "border-accent ring-2 ring-accent/20" : "border-line"}`}>
              {tier.highlighted && <span className="absolute -top-3 left-5 rounded-full bg-action px-3 py-1 text-xs font-semibold text-action-contrast">{t("Популярний")}</span>}
              <h3 className="text-xl font-semibold text-primary">{t(tier.name)}</h3>
              <p className="mt-2 min-h-12 text-sm text-secondary">{t(tier.subtitle)}</p>
              <p className="mt-6 break-words text-3xl font-bold text-primary">{t(tier.monthlyPrice)}</p>
              <p className="text-xs text-muted">{t(tier.unitLabel)}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-secondary">
                {tier.features.map((feature) => <li key={t(feature)} className="flex gap-2"><span className="shrink-0 text-positive" aria-hidden="true">✓</span><span>{t(feature)}</span></li>)}
              </ul>
              <button type="button" onClick={() => onSelectPlan(language === "en" ? `Interested in the ${t(tier.name)} plan.` : `Цікавить тариф «${t(tier.name)}».`)} className="mt-8 min-h-11 w-full rounded-lg bg-action px-5 py-3 text-sm font-semibold text-action-contrast hover:opacity-90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent">{t(tier.ctaLabel)}</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
