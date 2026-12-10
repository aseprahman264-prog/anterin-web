'use client';

import { BarChart3 } from 'lucide-react';

export interface DailySalesPoint {
  dateKey: string;
  label: string;
  revenue: number;
  orders: number;
}

interface DailySalesChartCardProps {
  points: DailySalesPoint[];
}

export default function DailySalesChartCard({ points }: DailySalesChartCardProps) {
  const maxRevenue = Math.max(...points.map((p) => p.revenue), 1);

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
            <BarChart3 className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">
              Grafik Omzet 7 Hari Terakhir
            </h2>
            <p className="text-[11px] text-zinc-500">
              Perbandingan pendapatan harian dari transaksi selesai
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-7 gap-2 sm:gap-3 pt-4 pb-1 items-end h-48">
        {points.map((day) => {
          const heightPct = day.revenue > 0 ? Math.max(12, Math.round((day.revenue / maxRevenue) * 100)) : 6;
          return (
            <div
              key={day.dateKey}
              className="flex flex-col items-center justify-end h-full gap-1.5 group"
            >
              <span className="text-[9px] sm:text-[10px] font-extrabold text-zinc-600 text-center leading-tight tabular-nums">
                {day.revenue > 0
                  ? `${day.revenue >= 1000 ? `${Math.round(day.revenue / 1000)}rb` : day.revenue}`
                  : '0'}
              </span>

              <div className="w-full max-w-[38px] flex-1 flex items-end justify-center bg-zinc-50 rounded-xl p-1">
                <div
                  style={{ height: `${heightPct}%` }}
                  title={`${day.label}: Rp ${day.revenue.toLocaleString('id-ID')} (${day.orders} order)`}
                  className={`w-full rounded-lg transition-all duration-300 ${
                    day.revenue > 0
                      ? 'bg-gradient-to-t from-[#00880F] to-[#00AA13] group-hover:from-[#006B0B] group-hover:to-[#00AA13]'
                      : 'bg-zinc-200/80'
                  }`}
                />
              </div>

              <div className="text-center">
                <p className="text-[10px] sm:text-[11px] font-extrabold text-[#1F1F1F]">
                  {day.label}
                </p>
                <p className="text-[9px] font-semibold text-zinc-400">{day.orders} ord</p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}