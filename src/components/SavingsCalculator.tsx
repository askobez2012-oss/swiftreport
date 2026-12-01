import { useMemo, useState } from "react";

interface SavingsCalculatorProps { onApplyCalculation: (note: string) => void; }

export function SavingsCalculator({ onApplyCalculation }: SavingsCalculatorProps) {
  const [reports, setReports] = useState(12);
  const [hours, setHours] = useState(5);
  const [hourlyRate, setHourlyRate] = useState(32);
  const result = useMemo(() => {
    const manualHours = reports * hours;
    const automatedHours = Math.max(1 / 6, reports * 5 / 60);
    const savedHours = Math.max(0, manualHours - automatedHours);
    return { savedHours, savings: savedHours * hourlyRate };
  }, [reports, hours, hourlyRate]);
  const note = `Розрахунок економії: ${reports} звітів на місяць, ${hours} годин вручну на звіт, економія близько ${Math.round(result.savedHours)} годин і €${Math.round(result.savings)} на місяць.`;

  return (
    <section id="calculator" className="scroll-mt-20 bg-slate-100/70 py-14 sm:py-16">
      <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div className="min-w-0">
          <p className="text-sm font-semibold text-sky-700">Калькулятор економії</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Скільки часу та бюджету можна повернути команді?</h2>
          <p className="mt-4 text-slate-600">Змініть параметри, щоб оцінити ефект автоматизації регулярної звітності.</p>
        </div>
        <div className="min-w-0 rounded-2xl border border-slate-200 bg-white p-5 shadow-sm sm:p-6">
          <label className="block text-sm font-medium text-slate-700">Звітів на місяць: {reports}
            <input aria-label="Кількість звітів на місяць" className="mt-2 w-full accent-sky-600" type="range" min="1" max="100" value={reports} onChange={(e) => setReports(Number(e.target.value))} />
          </label>
          <label className="mt-5 block text-sm font-medium text-slate-700">Годин на один звіт: {hours}
            <input aria-label="Годин на один звіт" className="mt-2 w-full accent-sky-600" type="range" min="1" max="20" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          </label>
          <label className="mt-5 block text-sm font-medium text-slate-700">Вартість години, €: {hourlyRate}
            <input aria-label="Вартість години роботи" className="mt-2 w-full accent-sky-600" type="range" min="10" max="150" step="2" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} />
          </label>
          <div className="mt-6 grid grid-cols-1 gap-4 border-t border-slate-100 pt-5 sm:grid-cols-2">
            <div><p className="text-sm text-slate-500">Заощаджено годин</p><p className="mt-1 text-2xl font-bold text-slate-900">{Math.round(result.savedHours)}</p></div>
            <div><p className="text-sm text-slate-500">Економія на місяць</p><p className="mt-1 text-2xl font-bold text-emerald-700">€{Math.round(result.savings).toLocaleString("uk-UA")}</p></div>
          </div>
          <button type="button" onClick={() => onApplyCalculation(note)} className="mt-6 min-h-11 w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-sky-500">Обговорити мій розрахунок</button>
        </div>
      </div>
    </section>
  );
}
