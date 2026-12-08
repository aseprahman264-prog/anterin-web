'use client';

import Link from 'next/link';
import { ArrowUpRight, Bike, CalendarRange, TrendingUp } from 'lucide-react';

export type EarningsPeriod = 'today' | 'week' | 'month';

interface EarningsSummaryHeaderProps {
  period: EarningsPeriod;
  setPeriod: (p: EarningsPeriod) => void;
  totalNet: number;
  totalOrders: number;
  avgPerOrder: number;
}

const PERIOD_OPTIONS: { id: EarningsPeriod; label: string }[] = [
  { id: 'today', label: 'Hari Ini' },
  { id: 'week', label: '7 Hari' },
  { id: 'month', label: 'Bulan Ini' },
];

export default function EarningsSummaryHeader({
  period,
  setPeriod,
  totalNet,
  totalOrders,
  avgPerOrder,
}: EarningsSummaryHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl" />

      {/* Baris Atas: Filter Periode + Tombol Tarik Dana */}
      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <div className="inline-flex items-center p-1 rounded-2xl bg-white/10 border border-white/10">
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-white text-zinc-900 shadow-xs'
                    : 'text-zinc-300 hover:text-white'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <Link
          href="/driver/withdraw"
          className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black transition shadow-md shadow-emerald-500/20"
        >
          Tarik Saldo <ArrowUpRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {/* Total Pendapatan Bersih */}
      <div className="relative z-10 space-y-1">
        <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
          <CalendarRange className="w-3.5 h-3.5 text-emerald-400" />
          Total Pendapatan Bersih
        </span>
        <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
          Rp {totalNet.toLocaleString('id-ID')}
        </h1>
      </div>

      {/* Statistik Ringkas Bawah */}
      <div className="relative z-10 grid grid-cols-2 gap-3 pt-1">
        <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center shrink-0">
            <Bike className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Order Selesai
            </p>
            <p className="text-sm font-black text-white">{totalOrders} Order</p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-3">
          <div className="w-8 h-8 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Rata-rata / Order
            </p>
            <p className="text-sm font-black text-white">
              Rp {avgPerOrder.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}