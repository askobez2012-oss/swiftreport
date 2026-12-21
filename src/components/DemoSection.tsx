import { useEffect, useState, type FormEvent } from "react";
import { usePreferences } from "../preferences";

export type CalculatorValues = { reports: number; hours: number; hourlyRate: number };
interface DemoSectionProps { presetNote: string; onOpenDemo: () => void }
interface DemoModalProps {
  isOpen: boolean;
  presetNote: string;
  calculator?: CalculatorValues;
  onClose: () => void;
}

export function DemoSection({ presetNote, onOpenDemo }: DemoSectionProps) {
  const { t } = usePreferences();
  return <section id="demo" className="scroll-mt-20 bg-slate-900 py-14 text-white sm:py-16">
    <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
      <p className="text-sm font-semibold text-sky-300">{t("Наступний крок")}</p>
      <h2 className="mt-2 text-3xl font-bold sm:text-4xl">{t("Подивіться, як SwiftReport працює з вашою звітністю")}</h2>
      <p className="mt-4 text-slate-300">{t("Підготуйте приклад завдання — обговоримо інтеграцію, формат звітів і строки запуску.")}</p>
      {presetNote && <p className="mx-auto mt-5 max-w-2xl break-words rounded-lg bg-white/10 p-3 text-sm text-slate-200">{presetNote}</p>}
      <button type="button" onClick={onOpenDemo} className="mt-6 rounded-xl bg-sky-500 px-6 py-3 font-semibold text-slate-950">{t("Отримати тестовий звіт")}</button>
    </div>
  </section>;
}

export function DemoModal({ isOpen, presetNote, calculator, onClose }: DemoModalProps) {
  const { language } = usePreferences();
  const copy = (uk: string, en: string) => language === "en" ? en : uk;
  const [name, setName] = useState("");
  const [contact, setContact] = useState("");
  const [comment, setComment] = useState("");
  const [status, setStatus] = useState<"idle" | "sending" | "sent" | "error">("idle");

  useEffect(() => {
    if (!isOpen) return;
    const onKey = (event: KeyboardEvent) => { if (event.key === "Escape") onClose(); };
    window.addEventListener("keydown", onKey);
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => { window.removeEventListener("keydown", onKey); document.body.style.overflow = previous; };
  }, [isOpen, onClose]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setStatus("sending");
    try {
      const response = await fetch("/api/notify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: name.trim(), contact: contact.trim(), comment: comment.trim(),
          message: presetNote, calculator }),
      });
      if (!response.ok) throw new Error("Request failed");
      setStatus("sent");
      setName(""); setContact(""); setComment("");
    } catch { setStatus("error"); }
  }

  if (!isOpen) return null;
  const inputClass = "mt-1 w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-slate-900";
  return <div className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-slate-950/70 p-3 sm:p-4"
    role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) onClose(); }}>
    <section role="dialog" aria-modal="true" aria-labelledby="demo-modal-title"
      className="my-auto w-full max-w-lg rounded-2xl bg-white p-5 text-slate-900 shadow-2xl sm:p-6">
      <div className="flex items-start justify-between gap-4">
        <h2 id="demo-modal-title" className="text-xl font-bold sm:text-2xl">{copy("Запросити демонстрацію", "Request a demonstration")}</h2>
        <button type="button" onClick={() => { if (status === "sent") setStatus("idle"); onClose(); }}
          aria-label={copy("Закрити вікно", "Close dialog")} className="min-h-10 min-w-10 rounded-lg px-3 py-1 text-xl hover:bg-slate-100">×</button>
      </div>
      {status === "sent" ? <div role="status" className="mt-4">
        <p>{copy("Дякуємо! Заявку надіслано.", "Thank you! Your request was sent.")}</p>
        <button type="button" onClick={() => { setStatus("idle"); onClose(); }}
          className="mt-4 rounded-lg bg-slate-900 px-5 py-2 text-white">{copy("Закрити", "Close")}</button>
      </div> : <form onSubmit={submit} className="mt-4 space-y-3">
        <p className="text-sm text-slate-600">{copy("Залиште контакти, щоб обговорити автоматизацію звітності.", "Leave your contact details to discuss reporting automation.")}</p>
        {presetNote && <p className="break-words rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{presetNote}</p>}
        <label className="block text-sm font-medium">{copy("Ім’я", "Name")}
          <input required minLength={2} maxLength={120} value={name} onChange={e => setName(e.target.value)} className={inputClass} autoComplete="name" />
        </label>
        <label className="block text-sm font-medium">{copy("Контакт (email або телефон)", "Contact (email or phone)")}
          <input required maxLength={200} value={contact} onChange={e => setContact(e.target.value)} className={inputClass} />
        </label>
        <label className="block text-sm font-medium">{copy("Коментар (необов’язково)", "Comment (optional)")}
          <textarea maxLength={1500} rows={3} value={comment} onChange={e => setComment(e.target.value)} className={inputClass} />
        </label>
        {status === "error" && <p role="alert" className="text-sm text-red-700">{copy("Не вдалося надіслати заявку. Спробуйте ще раз.", "Could not send the request. Please try again.")}</p>}
        <button type="submit" disabled={status === "sending"} className="min-h-11 w-full rounded-lg bg-slate-900 px-5 py-3 font-semibold text-white disabled:opacity-60">
          {status === "sending" ? copy("Надсилаємо…", "Sending…") : copy("Надіслати заявку", "Send request")}
        </button>
      </form>}
    </section>
  </div>;
}

