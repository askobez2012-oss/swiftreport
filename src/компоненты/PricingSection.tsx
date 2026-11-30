import { PRICING_TIERS } from "../data/landingData";

interface PricingSectionProps {
  onSelectPlan: (note: string) => void;
}

export function PricingSection({ onSelectPlan }: PricingSectionProps) {
  return (
    <section id="pricing" className="bg-slate-50 py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-3xl text-center">
          <p className="text-sm font-semibold text-sky-600">Тарифы</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Выберите подходящий формат работы</h2>
        </div>
        <div className="mt-10 grid gap-6 lg:grid-cols-3">
          {PRICING_TIERS.map((tier) => (
            <article key={tier.id} className={`relative flex flex-col rounded-2xl border bg-white p-6 shadow-sm ${tier.highlighted ? "border-sky-500 ring-2 ring-sky-100" : "border-slate-200"}`}>
              {tier.highlighted && <span className="absolute -top-3 left-6 rounded-full bg-sky-600 px-3 py-1 text-xs font-semibold text-white">Популярный</span>}
              <h3 className="text-xl font-semibold text-slate-900">{tier.name}</h3>
              <p className="mt-2 min-h-12 text-sm text-slate-600">{tier.subtitle}</p>
              <p className="mt-6 text-3xl font-bold text-slate-900">{tier.monthlyPrice}</p>
              <p className="text-xs text-slate-500">{tier.unitLabel}</p>
              <ul className="mt-6 flex-1 space-y-3 text-sm text-slate-600">
                {tier.features.map((feature) => <li key={feature} className="flex gap-2"><span className="text-emerald-600">✓</span><span>{feature}</span></li>)}
              </ul>
              <button type="button" onClick={() => onSelectPlan(`Интересует тариф «${tier.name}».`)} className="mt-8 w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">{tier.ctaLabel}</button>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
