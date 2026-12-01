import { useEffect } from "react"; 
import { usePreferences } from "../preferences";

interface DemoSectionProps { presetNote: string; }
interface DemoModalProps { isOpen: boolean; presetNote: string; onClose: () => void; }

export function DemoSection({ presetNote }: DemoSectionProps) {
  const { t } = usePreferences();
  return (
    <section id="demo" className="scroll-mt-20 bg-slate-900 py-14 text-white sm:py-16">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-sm font-semibold text-sky-300">{t("Наступний крок")}</p>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("Подивіться, як SwiftReport працює з вашою звітністю")}</h2>
        <p className="mt-4 text-slate-300">{t("Підготуйте приклад завдання — обговоримо інтеграцію, формат звітів і строки запуску.")}</p>
        {presetNote && <p className="mx-auto mt-5 max-w-2xl break-words rounded-lg bg-white/10 p-3 text-sm text-slate-200">{presetNote}</p>}
      </div>
    </section>
  );
}

export function DemoModal({ isOpen, presetNote, onClose }: DemoModalProps) {
  const { t } = usePreferences();
  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { document.body.style.overflow = previousOverflow; };
  }, [isOpen]);

  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 sm:p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="demo-modal-title" className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 text-slate-900 shadow-2xl sm:p-6">
        <div className="flex items-start justify-between gap-4">
          <h2 id="demo-modal-title" className="text-xl font-bold sm:text-2xl">{t("Запросити демонстрацію")}</h2>
          <button type="button" onClick={onClose} aria-label="{t("Закрити вікно")}" className="min-h-10 min-w-10 rounded-lg px-3 py-1 text-xl hover:bg-slate-100">×</button>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">{t("Ми покажемо сценарій автоматизації та відповімо на запитання щодо підключення.")}</p>
        {presetNote && <p className="mt-4 break-words rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{presetNote}</p>}
        <a href="mailto:hello@swiftreport.com?subject=Запит%20демонстрації" className="mt-6 inline-flex min-h-11 w-full items-center justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">{t("Написати команді")}</a>
      </section>
    </div>
  );
}
