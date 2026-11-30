interface DemoSectionProps {
  presetNote: string;
}

interface DemoModalProps {
  isOpen: boolean;
  presetNote: string;
  onClose: () => void;
}

export function DemoSection({ presetNote }: DemoSectionProps) {
  return (
    <section id="demo" className="bg-slate-900 py-16 text-white">
      <div className="mx-auto max-w-4xl px-4 text-center sm:px-6">
        <p className="text-sm font-semibold text-sky-300">Следующий шаг</p>
        <h2 className="mt-2 text-3xl font-bold sm:text-4xl">Посмотрите, как SwiftReport работает с вашей отчётностью</h2>
        <p className="mt-4 text-slate-300">Подготовьте пример задачи — обсудим интеграцию, формат отчётов и сроки запуска.</p>
        {presetNote && <p className="mx-auto mt-5 max-w-2xl rounded-lg bg-white/10 p-3 text-sm text-slate-200">{presetNote}</p>}
      </div>
    </section>
  );
}

export function DemoModal({ isOpen, presetNote, onClose }: DemoModalProps) {
  if (!isOpen) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/70 p-4" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose(); }}>
      <section role="dialog" aria-modal="true" aria-labelledby="demo-modal-title" className="w-full max-w-lg rounded-2xl bg-white p-6 text-slate-900 shadow-2xl">
        <div className="flex items-start justify-between gap-4">
          <h2 id="demo-modal-title" className="text-2xl font-bold">Запросить демонстрацию</h2>
          <button type="button" onClick={onClose} aria-label="Закрыть окно" className="rounded-lg px-3 py-1 text-xl hover:bg-slate-100">×</button>
        </div>
        <p className="mt-4 text-sm leading-6 text-slate-600">Мы покажем сценарий автоматизации и ответим на вопросы по подключению.</p>
        {presetNote && <p className="mt-4 rounded-lg bg-slate-50 p-3 text-sm text-slate-700">{presetNote}</p>}
        <a href="mailto:hello@swiftrtport.com?subject=Запрос%20демонстрации" className="mt-6 inline-flex w-full justify-center rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">Написать команде</a>
      </section>
    </div>
  );
}
