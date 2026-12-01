import { CASE_STUDIES } from "../data/landingData"; 
import { usePreferences } from "../preferences";

export function CaseStudiesSection() {
  const { t } = usePreferences();
  return (
    <section id="cases" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-14 sm:px-6 sm:py-16 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-sky-700">{t("{t("Практичні результати")}")}</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{t("{t("Як компанії прискорюють підготовку звітності")}")}</h2>
      </div>
      <div className="mt-8 grid gap-5 lg:grid-cols-3">
        {CASE_STUDIES.map((study) => (
          <article key={t(study.company)} className="flex min-w-0 flex-col rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{t(study.industry)}</p>
            <h3 className="mt-3 text-lg font-semibold text-slate-900">{t(study.company)}</h3>
            <p className="mt-5 text-2xl font-bold text-emerald-700">{t(study.headlineMetric)}</p>
            <p className="text-sm text-slate-500">{t(study.metricContext)}</p>
            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
              <p><strong className="text-slate-800">{t("{t("Було:")}")}</strong> {t(study.before)}</p>
              <p><strong className="text-slate-800">{t("{t("Рішення:")}")}</strong> {t(study.change)}</p>
              <p><strong className="text-slate-800">{t("{t("Результат:")}")}</strong> {t(study.outcome)}</p>
            </div>
            <blockquote className="mt-5 border-l-2 border-sky-300 pl-4 text-sm italic text-slate-600">«{t(study.quote)}»</blockquote>
            <p className="mt-3 text-sm font-semibold text-slate-900">{t(study.author)}</p>
            <p className="text-xs text-slate-500">{t(study.role)}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
