import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { REPORT_TABS, SERVICE_MODULES } from '../data/landingData';
import { ResilientImage } from './ResilientImage';

interface ServicesSectionProps {
  onSelectService: (serviceTitle: string, prefillNote?: string) => void;
}

export function ServicesSection({ onSelectService }: ServicesSectionProps) {
  const [activeTabId, setActiveTabId] = useState<'pnl' | 'cashflow' | 'unit'>('pnl');
  const [reportsPerMonth, setReportsPerMonth] = useState<number>(12);
  const [hoursPerReport, setHoursPerReport] = useState<number>(5);

  const activeReport = REPORT_TABS.find((t) => t.id === activeTabId) ?? REPORT_TABS[0];

  const manualHoursMonth = reportsPerMonth * hoursPerReport;
  const swiftHoursMonth = Math.max(1, Math.round((reportsPerMonth * 5) / 60));
  const savedHoursMonth = Math.max(0, manualHoursMonth - swiftHoursMonth);
  const estimatedEurSaved = savedHoursMonth * 32;

  const moduleOne = SERVICE_MODULES[0];
  const moduleTwo = SERVICE_MODULES[1];
  const moduleThree = SERVICE_MODULES[2];
  const moduleFour = SERVICE_MODULES[3];

  const handleCalculatorSelect = () => {
    const note = `Розрахунок економії: ${reportsPerMonth} звітів/міс × ${hoursPerReport} год вручну = ${savedHoursMonth} год економії на місяць (~€${estimatedEurSaved}).`;
    onSelectService(moduleFour.title, note);
  };

  return (
    <section id="services" className="mx-auto max-w-[1200px] px-6 py-20 lg:py-24">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <p className="text-xs font-medium text-sky-200">Продукти та послуги</p>
          <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#F4F5F7] text-balance md:text-4xl">
            Модулі автоматизації B2B-звітності
          </h2>
        </div>
        <p className="max-w-md text-sm leading-relaxed text-[#9CA3AF]">
          Підключайте окремий модуль під нагальне завдання або запускайте комплексну систему
          управлінської аналітики для всієї компанії.
        </p>
      </div>

      {/* Asymmetric Bento Grid */}
      <div className="mt-10 grid grid-cols-1 gap-6 lg:grid-cols-3">
        {/* Module 01: Featured Wide Card with Interactive Report Preview */}
        <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:col-span-2 lg:p-8">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                <span className="mr-2 font-mono text-sm text-amber-300 tabular-nums">
                  {moduleOne.index}
                </span>
                {moduleOne.title}
              </h3>
              <span className="font-mono text-sm font-medium text-sky-200 tabular-nums whitespace-nowrap shrink-0">
                {moduleOne.price}
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B4BAC5]">
              {moduleOne.summary}
            </p>

            {/* Interactive Report Preview + Visual */}
            <div className="mt-6 grid grid-cols-1 gap-6 border-t border-white/[0.08] pt-6 md:grid-cols-12 md:items-stretch">
              <div className="overflow-hidden rounded-lg border border-white/[0.08] bg-[#090A0D] md:col-span-5">
                <ResilientImage
                  src="/src/assets/images/service_consolidation_1795606277397.jpg"
                  alt="Планшет зі зведеним фінансовим звітом P&L у SwiftRtport"
                  fallbackLabel="Консолідований P&L звіт"
                  className="aspect-[4/3] h-full w-full object-cover"
                />
              </div>

              <div className="flex flex-col justify-between rounded-lg border border-white/[0.08] bg-[#0D0F14] p-4 md:col-span-7">
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div
                      role="tablist"
                      aria-label="Приклад структури звіту"
                      className="inline-flex items-center gap-1 rounded-lg bg-[#161922] p-1"
                    >
                      {REPORT_TABS.map((tab) => {
                        const isActive = tab.id === activeTabId;
                        return (
                          <button
                            key={tab.id}
                            type="button"
                            role="tab"
                            aria-selected={isActive}
                            onClick={() => setActiveTabId(tab.id)}
                            className={`rounded-md px-3 py-1.5 text-xs font-medium transition-colors duration-150 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300 ${
                              isActive
                                ? 'bg-amber-400 text-[#090A0D]'
                                : 'text-[#B4BAC5] hover:text-white'
                            }`}
                          >
                            {tab.label}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  <p className="mt-3 text-xs text-[#9CA3AF]">{activeReport.period}</p>

                  <div className="mt-3 overflow-x-auto">
                    <table className="w-full text-left text-xs">
                      <thead>
                        <tr className="border-b border-white/[0.08] text-[#9CA3AF]">
                          <th className="py-2 pr-3 font-medium">Показник</th>
                          <th className="py-2 px-2 text-right font-medium">План</th>
                          <th className="py-2 px-2 text-right font-medium">Факт</th>
                          <th className="py-2 pl-2 text-right font-medium">Відхилення</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-white/[0.06] font-mono tabular-nums">
                        {activeReport.rows.map((row) => (
                          <tr key={row.metric}>
                            <td className="py-2 pr-3 font-sans text-[#E5E7EB]">{row.metric}</td>
                            <td className="py-2 px-2 text-right text-sky-200">{row.plan}</td>
                            <td className="py-2 px-2 text-right text-[#F4F5F7]">{row.fact}</td>
                            <td className="py-2 pl-2 text-right text-emerald-200">
                              {row.delta}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <p className="text-xs text-[#9CA3AF]">
              <span>Мультивалютна переоцінка</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span>Експорт PDF / XLSX</span>
            </p>
            <button
              type="button"
              onClick={() => onSelectService(moduleOne.title)}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors duration-150 hover:border-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Обрати цей модуль</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Module 02: Board Deck Card */}
        <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:col-span-1">
          <div>
            <div className="flex items-baseline justify-between gap-3">
              <h3 className="font-display text-lg font-semibold text-[#F4F5F7]">
                <span className="mr-2 font-mono text-sm text-amber-300 tabular-nums">
                  {moduleTwo.index}
                </span>
                {moduleTwo.title}
              </h3>
            </div>
            <p className="mt-1 font-mono text-xs font-medium text-sky-200 tabular-nums">
              {moduleTwo.price}
            </p>

            <div className="mt-4 overflow-hidden rounded-lg border border-white/[0.08] bg-[#090A0D]">
              <ResilientImage
                src="/src/assets/images/service_board_deck_1795606277617.jpg"
                alt="Підготовлений фінансовий звіт для ради директорів"
                fallbackLabel="Пакет для ради директорів"
                className="aspect-[4/3] w-full object-cover"
              />
            </div>

            <p className="mt-4 text-sm leading-relaxed text-[#B4BAC5]">{moduleTwo.summary}</p>

            <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-[#9CA3AF]">
              {moduleTwo.deliverables.map((item) => (
                <li key={item}>— {item}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-2">
            <button
              type="button"
              onClick={() => onSelectService(moduleTwo.title)}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors duration-150 hover:border-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Обрати цей модуль</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Module 03: Reconciliation */}
        <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:col-span-1">
          <div>
            <h3 className="font-display text-lg font-semibold text-[#F4F5F7]">
              <span className="mr-2 font-mono text-sm text-amber-300 tabular-nums">
                {moduleThree.index}
              </span>
              {moduleThree.title}
            </h3>
            <p className="mt-1 font-mono text-xs font-medium text-sky-200 tabular-nums">
              {moduleThree.price}
            </p>

            <p className="mt-4 text-sm leading-relaxed text-[#B4BAC5]">{moduleThree.summary}</p>

            <div className="mt-5 border-t border-white/[0.08] pt-4">
              <p className="text-xs font-medium text-[#E5E7EB]">Підтримувані джерела</p>
              <p className="mt-2 text-xs leading-relaxed text-[#9CA3AF]">
                <span>SAP</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>BAS / 1С</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>Odoo</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>HubSpot</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>Salesforce</span>
                <span aria-hidden="true" className="mx-1.5 text-white/25">
                  ·
                </span>
                <span>Банківські API</span>
              </p>
            </div>

            <ul className="mt-4 space-y-2 border-t border-white/[0.08] pt-4 text-xs text-[#9CA3AF]">
              {moduleThree.deliverables.map((item) => (
                <li key={item}>— {item}</li>
              ))}
            </ul>
          </div>

          <div className="mt-6 pt-2">
            <button
              type="button"
              onClick={() => onSelectService(moduleThree.title)}
              className="inline-flex min-h-[40px] w-full items-center justify-center gap-1.5 rounded-lg border border-white/15 px-4 py-2 text-xs font-semibold text-[#F4F5F7] transition-colors duration-150 hover:border-amber-400 hover:text-amber-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-300"
            >
              <span>Обрати цей модуль</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>

        {/* Module 04: White-label Portals + Interactive ROI Calculator */}
        <article className="flex flex-col justify-between rounded-xl border border-white/[0.08] bg-[#111318] p-6 lg:col-span-2 lg:p-8">
          <div>
            <div className="flex flex-wrap items-baseline justify-between gap-4">
              <h3 className="font-display text-xl font-semibold text-[#F4F5F7]">
                <span className="mr-2 font-mono text-sm text-amber-300 tabular-nums">
                  {moduleFour.index}
                </span>
                {moduleFour.title}
              </h3>
              <span className="font-mono text-sm font-medium text-sky-200 tabular-nums whitespace-nowrap shrink-0">
                {moduleFour.price}
              </span>
            </div>

            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-[#B4BAC5]">
              {moduleFour.summary}
            </p>

            {/* Interactive Time-Savings Calculator */}
            <div className="mt-6 grid grid-cols-1 gap-6 rounded-lg border border-white/[0.08] bg-[#0D0F14] p-5 md:grid-cols-12">
              <div className="space-y-5 md:col-span-7">
                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="reports-range" className="font-medium text-[#E5E7EB]">
                      Регулярних звітів на місяць
                    </label>
                    <span className="font-mono font-semibold text-amber-300 tabular-nums">
                      {reportsPerMonth} звітів
                    </span>
                  </div>
                  <input
                    id="reports-range"
                    type="range"
                    min={4}
                    max={40}
                    step={2}
                    value={reportsPerMonth}
                    onChange={(e) => setReportsPerMonth(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>

                <div>
                  <div className="flex items-center justify-between text-xs">
                    <label htmlFor="hours-range" className="font-medium text-[#E5E7EB]">
                      Середній час ручного зведення 1 звіту
                    </label>
                    <span className="font-mono font-semibold text-sky-200 tabular-nums">
                      {hoursPerReport} год
                    </span>
                  </div>
                  <input
                    id="hours-range"
                    type="range"
                    min={2}
                    max={12}
                    step={1}
                    value={hoursPerReport}
                    onChange={(e) => setHoursPerReport(Number(e.target.value))}
                    className="mt-2 h-2 w-full cursor-pointer accent-amber-400"
                  />
                </div>
              </div>

              <div className="flex flex-col justify-between border-t border-white/[0.08] pt-4 md:col-span-5 md:border-t-0 md:border-l md:pl-6 md:pt-0">
                <div>
                  <p className="text-xs text-[#9CA3AF]">Результат зі SwiftRtport (5 хв/звіт)</p>
                  <div className="mt-2 font-mono text-2xl font-semibold text-emerald-200 tabular-nums">
                    {savedHoursMonth} год / міс
                  </div>
                  <p className="mt-1 text-xs text-[#B4BAC5]">звільненого часу аналітиків</p>
                </div>

                <div className="mt-4 border-t border-white/[0.06] pt-3">
                  <p className="text-xs text-[#9CA3AF]">Орієнтовна економія бюджету</p>
                  <p className="mt-0.5 font-mono text-base font-medium text-sky-200 tabular-nums">
                    ~€{estimatedEurSaved.toLocaleString('uk-UA')} / міс
                  </p>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-white/[0.08] pt-5">
            <p className="text-xs text-[#9CA3AF]">
              <span>Власний домен</span>
              <span aria-hidden="true" className="mx-2 text-white/25">
                ·
              </span>
              <span>Рольовий доступ RBAC</span>
            </p>
            <button
              type="button"
              onClick={handleCalculatorSelect}
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-lg bg-amber-400 px-4 py-2 text-xs font-semibold text-[#090A0D] transition-colors duration-150 hover:bg-amber-300 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-amber-200"
            >
              <span>Передати розрахунок у заявку</span>
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        </article>
      </div>
    </section>
  );
}
