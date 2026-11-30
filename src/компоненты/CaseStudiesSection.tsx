import { CASE_STUDIES } from "../data/landingData";

export function CaseStudiesSection() {
  return (
    <section id="cases" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-sky-600">Практические результаты</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">Как компании ускоряют подготовку отчётности</h2>
      </div>
      <div className="mt-10 grid gap-6 lg:grid-cols-3">
        {CASE_STUDIES.map((study) => (
          <article key={study.company} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
            <p className="text-xs font-semibold uppercase tracking-wide text-sky-700">{study.industry}</p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">{study.company}</h3>
            <p className="mt-5 text-2xl font-bold text-emerald-700">{study.headlineMetric}</p>
            <p className="text-sm text-slate-500">{study.metricContext}</p>
            <div className="mt-5 space-y-3 text-sm leading-6 text-slate-600">
              <p><strong className="text-slate-800">Было:</strong> {study.before}</p>
              <p><strong className="text-slate-800">Решение:</strong> {study.change}</p>
              <p><strong className="text-slate-800">Результат:</strong> {study.outcome}</p>
            </div>
            <blockquote className="mt-5 border-l-2 border-sky-300 pl-4 text-sm italic text-slate-600">«{study.quote}»</blockquote>
            <p className="mt-3 text-sm font-semibold text-slate-900">{study.author}</p>
            <p className="text-xs text-slate-500">{study.role}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
