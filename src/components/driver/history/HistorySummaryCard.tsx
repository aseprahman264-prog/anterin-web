/* eslint-disable @next/next/no-img-element */
'use client';

import { CheckCircle2, TrendingUp } from 'lucide-react';

export type HistoryFilterPeriod = 'all' | 'today' | 'week';

interface HistorySummaryCardProps {
  totalOrders: number;
  totalOngkir: number;
  period: HistoryFilterPeriod;
  onPeriodChange: (period: HistoryFilterPeriod) => void;
}

const PERIOD_OPTIONS: { key: HistoryFilterPeriod; label: string }[] = [
  { key: 'all', label: 'Semua' },
  { key: 'today', label: 'Hari Ini' },
  { key: 'week', label: '7 Hari' },
];

export default function HistorySummaryCard({
  totalOrders,
  totalOngkir,
  period,
  onPeriodChange,
}: HistorySummaryCardProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
      <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-red-600/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-emerald-500/15 blur-2xl" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="text-xs text-zinc-300 flex items-center gap-1.5 font-semibold">
            <TrendingUp className="w-4 h-4 text-emerald-400" />
            Total Pendapatan Ongkir
          </span>
          <p className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Rp {totalOngkir.toLocaleString('id-ID')}
          </p>
          <div className="pt-1">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-500/15 border border-emerald-400/35 text-emerald-300">
              <CheckCircle2 className="w-3.5 h-3.5" />
              {totalOrders} Pengantaran Selesai
            </span>
          </div>
        </div>

        <img
          src="/icons/driver/nav/riwayat.png"
          alt="Riwayat ANTERiN"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow-md"
        />
      </div>

      {/* Filter Periode */}
      <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-2">
        <span className="text-[11px] text-zinc-400 font-medium">Periode:</span>
        <div className="flex items-center gap-1.5 bg-white/5 p-1 rounded-xl border border-white/10">
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.key;
            return (
              <button
                key={opt.key}
                type="button"
                onClick={() => onPeriodChange(opt.key)}
                className={`px-3 py-1 rounded-lg text-[11px] font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-red-600 text-white shadow-xs'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}