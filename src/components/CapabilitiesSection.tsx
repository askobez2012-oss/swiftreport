import { CAPABILITIES } from "../data/landingData"; 
import { usePreferences } from "../preferences";

export function CapabilitiesSection() {
  const { t } = usePreferences();
  return (
    <section id="capabilities" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-accent">{t("Можливості платформи")}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-primary sm:text-4xl">{t("Контроль звітності — від джерела даних до готового рішення")}</h2>
      </div>
      <div className="mt-8 grid gap-4 md:grid-cols-2">
        {CAPABILITIES.map((item) => (
          <article key={item.number} className={`min-w-0 rounded-2xl border border-line bg-surface p-5 shadow-sm transition-shadow hover:shadow-md sm:p-6 ${item.spanTwo ? "md:col-span-2" : ""}`}>
            <p className="font-mono text-sm font-semibold text-sky-700">{item.number}</p>
            <h3 className="mt-3 text-lg font-semibold text-slate-900 sm:text-xl">{t(item.title)}</h3>
            <p className="mt-3 break-words text-sm leading-6 text-secondary">{t(item.description)}</p>
            <p className="mt-5 border-t border-line pt-4 text-sm font-medium text-positive">{t(item.metric)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
