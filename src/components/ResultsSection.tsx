import { CASE_STUDIES } from '../data/landingData';

export function ResultsSection() {
  return (
    <section id="results" className="mx-auto max-w-[1200px] px-6 py-16 lg:py-24">
      <div className="border-t border-white/[0.08] pt-16">
        <p className="text-xs font-medium text-sky-200">Результати впровадження</p>
        <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] text-balance md:text-4xl">
          Підтверджена економія часу на реальних B2B-процесах
        </h2>

        <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-2">
          {CASE_STUDIES.map((study) => (
            <article
              key={study.id}
              className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:p-8"
            >
              <div>
                <p className="text-xs font-medium text-[#9CA3AF]">{study.industry}</p>
                <h3 className="mt-2 font-display text-xl font-semibold text-[#F4F5F7]">
                  {study.company}
                </h3>

                <div className="mt-5 grid grid-cols-1 gap-4 border-y border-white/[0.08] py-4 sm:grid-cols-2">
                  <div>
                    <p className="font-mono text-lg font-semibold text-amber-300 tabular-nums">
                      {study.headlineMetric}
                    </p>
                  </div>
                  <div>
                    <p className="font-mono text-lg font-semibold text-emerald-200 tabular-nums">
                      {study.secondaryMetric}
                    </p>
                  </div>
                </div>

                <div className="mt-5 space-y-3 text-sm leading-relaxed text-[#B4BAC5]">
                  <p>
                    <span className="font-medium text-[#E5E7EB]">Було: </span>
                    {study.beforeText}
                  </p>
                  <p>
                    <span className="font-medium text-[#E5E7EB]">Результат: </span>
                    {study.outcomeText}
                  </p>
                </div>
              </div>

              <div className="mt-6 border-t border-white/[0.08] pt-4">
                <p className="text-sm font-medium text-[#F4F5F7]">{study.authorName}</p>
                <p className="text-xs text-[#9CA3AF]">{study.authorRole}</p>
              </div>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
