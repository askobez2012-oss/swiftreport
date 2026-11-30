import { CAPABILITIES } from "../data/landingData";

export function CapabilitiesSection() {
  return (
    <section id="capabilities" className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
      <div className="max-w-3xl">
        <p className="text-sm font-semibold text-sky-600">Возможности платформы</p>
        <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">
          Контроль отчётности от источника до готового решения
        </h2>
      </div>
      <div className="mt-10 grid gap-5 md:grid-cols-2">
        {CAPABILITIES.map((item) => (
          <article key={item.number} className={`rounded-2xl border border-slate-200 bg-white p-6 shadow-sm ${item.spanTwo ? "md:col-span-2" : ""}`}>
            <p className="font-mono text-sm font-semibold text-sky-600">{item.number}</p>
            <h3 className="mt-3 text-xl font-semibold text-slate-900">{item.title}</h3>
            <p className="mt-3 text-sm leading-6 text-slate-600">{item.description}</p>
            <p className="mt-5 border-t border-slate-100 pt-4 text-sm font-medium text-emerald-700">{item.metric}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
