import { useState } from "react"; 
import { usePreferences } from "../preferences";
import { ChevronDown } from "lucide-react";
import { FAQ_ITEMS } from "../data/landingData";

interface FaqSectionProps { onOpenDemo: (presetNote?: string) => void; }

export function FaqSection({ onOpenDemo }: FaqSectionProps) {
  const { t } = usePreferences();
  const [openId, setOpenId] = useState<string | null>(FAQ_ITEMS[0]?.id ?? null);
  return (
    <section id="faq" className="scroll-mt-20 border-y border-slate-200 bg-white py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl grid-cols-1 gap-8 px-4 sm:px-6 lg:grid-cols-12 lg:gap-12 lg:px-8">
        <div className="min-w-0 lg:col-span-5">
          <p className="text-sm font-semibold text-sky-700">{t("Поширені запитання")}</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900 sm:text-4xl">{t("Відповіді щодо інтеграції, безпеки та запуску")}</h2>
          <p className="mt-3 text-base leading-relaxed text-slate-600">{t("Зібрали ключові технічні й організаційні деталі, які найчастіше уточнюють фінансові директори, головні бухгалтери та керівники ІТ-відділів.")}</p>
          <button type="button" onClick={() => onOpenDemo(t("Обговорити ваш сценарій на демо"))} className="mt-6 inline-flex min-h-11 items-center justify-center rounded-xl border border-slate-300 bg-white px-5 py-2.5 text-sm font-semibold text-slate-800 transition-colors hover:border-slate-400 hover:bg-slate-50">{t("Обговорити ваш сценарій на демо")}</button>
        </div>
        <div className="min-w-0 lg:col-span-7">
          <div className="divide-y divide-slate-200 border-y border-slate-200">
            {FAQ_ITEMS.map((item, index) => {
              const isOpen = openId === item.id;
              const panelId = `faq-panel-${item.id}`;
              return <div key={item.id} className="py-1">
                <h3><button type="button" aria-expanded={isOpen} aria-controls={panelId} onClick={() => setOpenId((current) => current === item.id ? null : item.id)} className="flex min-h-12 w-full items-start justify-between gap-3 rounded-lg py-4 text-left hover:text-sky-700">
                  <span className="flex min-w-0 items-baseline gap-3"><span className="shrink-0 font-mono text-xs font-semibold text-sky-700 tabular-nums">{String(index + 1).padStart(2, "0")}.</span><span className="break-words font-display text-base font-bold text-slate-900 sm:text-lg">{t(item.question)}</span></span>
                  <ChevronDown aria-hidden="true" className={`mt-1 h-5 w-5 shrink-0 text-slate-400 transition-transform ${isOpen ? "rotate-180 text-sky-700" : ""}`} />
                </button></h3>
                {isOpen && <div id={panelId} className="pb-5 pl-8 pr-2 text-sm leading-relaxed text-slate-600 sm:text-base">{t(item.answer)}</div>}
              </div>;
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
