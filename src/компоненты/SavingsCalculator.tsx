import { useMemo, useState } from "react";

interface SavingsCalculatorProps {
  onApplyCalculation: (note: string) => void;
}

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

  const note = `Расчёт экономии: ${reports} отчётов в месяц, ${hours} часов вручную на отчёт, экономия около ${Math.round(result.savedHours)} часов и €${Math.round(result.savings)} в месяц.`;

  return (
    <section id="calculator" className="bg-slate-50 py-16">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
        <div>
          <p className="text-sm font-semibold text-sky-600">Калькулятор экономии</p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">Сколько времени и бюджета можно вернуть команде?</h2>
          <p className="mt-4 text-slate-600">Измените параметры, чтобы оценить эффект автоматизации регулярной отчётности.</p>
        </div>
        <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
          <label className="block text-sm font-medium text-slate-700">Отчётов в месяц: {reports}
            <input className="mt-2 w-full" type="range" min="1" max="100" value={reports} onChange={(e) => setReports(Number(e.target.value))} />
          </label>
          <label className="mt-5 block text-sm font-medium text-slate-700">Часов на один отчёт: {hours}
            <input className="mt-2 w-full" type="range" min="1" max="20" value={hours} onChange={(e) => setHours(Number(e.target.value))} />
          </label>
          <label className="mt-5 block text-sm font-medium text-slate-700">Стоимость часа, €: {hourlyRate}
            <input className="mt-2 w-full" type="range" min="10" max="150" step="2" value={hourlyRate} onChange={(e) => setHourlyRate(Number(e.target.value))} />
          </label>
          <div className="mt-6 grid grid-cols-2 gap-4 border-t border-slate-100 pt-5">
            <div><p className="text-sm text-slate-500">Сэкономлено часов</p><p className="mt-1 text-2xl font-bold text-slate-900">{Math.round(result.savedHours)}</p></div>
            <div><p className="text-sm text-slate-500">Экономия в месяц</p><p className="mt-1 text-2xl font-bold text-emerald-700">€{Math.round(result.savings).toLocaleString("en-US")}</p></div>
          </div>
          <button type="button" onClick={() => onApplyCalculation(note)} className="mt-6 w-full rounded-lg bg-slate-900 px-5 py-3 text-sm font-semibold text-white hover:bg-slate-700">Обсудить мой расчёт</button>
        </div>
      </div>
    </section>
  );
}
