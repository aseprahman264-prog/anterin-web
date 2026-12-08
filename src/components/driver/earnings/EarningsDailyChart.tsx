'use client';

import { BarChart3 } from 'lucide-react';

export interface DailyEarningPoint {
  dateKey: string;
  label: string;
  amount: number;
  count: number;
}

interface EarningsDailyChartProps {
  days: DailyEarningPoint[];
}

export default function EarningsDailyChart({ days }: EarningsDailyChartProps) {
  const maxAmount = Math.max(...days.map((d) => d.amount), 1);

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
            <BarChart3 className="w-4 h-4 text-emerald-600" />
            Grafik 7 Hari Terakhir
          </h2>
          <p className="text-xs text-zinc-500">Perbandingan penghasilan bersih harian</p>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 items-end h-36 pt-4 px-1">
        {days.map((day) => {
          const heightPct = day.amount > 0 ? Math.max(14, Math.round((day.amount / maxAmount) * 100)) : 6;
          return (
            <div key={day.dateKey} className="flex flex-col items-center gap-1.5 h-full justify-end">
              <span className="text-[10px] font-extrabold text-zinc-600">
                {day.amount > 0 ? `${Math.round(day.amount / 1000)}k` : '-'}
              </span>
              <div className="w-full max-w-[30px] bg-zinc-100 rounded-t-xl h-24 flex items-end overflow-hidden">
                <div
                  style={{ height: `${heightPct}%` }}
                  className={`w-full rounded-t-xl transition-all duration-300 ${
                    day.amount > 0
                      ? 'bg-gradient-to-t from-emerald-600 to-emerald-400'
                      : 'bg-zinc-200'
                  }`}
                />
              </div>
              <span className="text-[11px] font-bold text-zinc-500">{day.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}