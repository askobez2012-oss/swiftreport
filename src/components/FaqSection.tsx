import { useState } from 'react';
import { ChevronDown } from 'lucide-react';
import { FAQ_ITEMS } from '../data/landingData';

interface FaqSectionProps {
  onOpenDemo: (presetNote?: string) => void;
}

export function FaqSection({ onOpenDemo }: FaqSectionProps) {
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);

  const toggleItem = (id: string) => {
    setOpenId((prev) => (prev === id ? null : id));
  };

  return (
    <section id="faq" className="border-b border-slate-200 bg-white py-16 sm:py-20">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          <div className="lg:col-span-5">
            <p className="text-xs font-medium text-slate-500 sm:text-sm">
              Частые вопросы
            </p>
            <h2 className="mt-2 font-display text-2xl font-bold tracking-tight text-[#0F172A] text-balance sm:text-3xl lg:text-4xl">
              Ответы на вопросы по интеграции, безопасности и запуску
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-600">
              Собрали ключевые технические и организационные детали, которые чаще всего уточняют
              финансовые директора, главные бухгалтеры и руководители ИТ-отделов.
            </p>

            <div className="mt-6">
              <button
                type="button"
                onClick={() => onOpenDemo('Консультация по интеграции и ответам на вопросы')}
                className="inline-flex min-h-[44px] items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-[#0F172A] transition-colors duration-150 hover:border-slate-400 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] focus-visible:ring-offset-2"
              >
                Обсудить ваш сценарий на демо
              </button>
            </div>
          </div>

          <div className="lg:col-span-7">
            <div className="divide-y divide-slate-200 border-y border-slate-200">
              {FAQ_ITEMS.map((item, index) => {
                const isOpen = openId === item.id;
                const numberLabel = String(index + 1).padStart(2, '0');
                return (
                  <div key={item.id} className="py-1">
                    <h3>
                      <button
                        type="button"
                        aria-expanded={isOpen}
                        aria-controls={`faq-panel-${item.id}`}
                        onClick={() => toggleItem(item.id)}
                        className="flex w-full items-start justify-between gap-4 py-4 text-left transition-colors hover:text-[#1D4ED8] cursor-pointer focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#1D4ED8] rounded-lg"
                      >
                        <span className="flex items-baseline gap-3">
                          <span className="font-mono text-xs font-semibold text-[#1D4ED8] tabular-nums shrink-0">
                            {numberLabel}.
                          </span>
                          <span className="font-display text-base font-bold text-[#0F172A] sm:text-lg">
                            {item.question}
                          </span>
                        </span>
                        <ChevronDown
                          aria-hidden="true"
                          className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform duration-200 ${
                            isOpen ? 'rotate-180 text-[#1D4ED8]' : ''
                          }`}
                        />
                      </button>
                    </h3>

                    {isOpen && (
                      <div
                        id={`faq-panel-${item.id}`}
                        className="pb-5 pl-8 pr-6 text-sm leading-relaxed text-slate-600 sm:text-base"
                      >
                        {item.answer}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
