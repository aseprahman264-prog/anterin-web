'use client';

import {
  TrendingUp,
  CheckCircle2,
  Receipt,
  PieChart,
} from 'lucide-react';

interface ReportSummaryCardsProps {
  totalRevenue: number;
  completedCount: number;
  cancelledCount: number;
  averageOrderValue: number;
}

export default function ReportSummaryCards({
  totalRevenue,
  completedCount,
  cancelledCount,
  averageOrderValue,
}: ReportSummaryCardsProps) {
  const totalProcessed = completedCount + cancelledCount;
  const completionRate =
    totalProcessed > 0 ? Math.round((completedCount / totalProcessed) * 100) : 100;

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-3">
      {/* 1. Total Omzet Bersih */}
      <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
            <TrendingUp className="w-4 h-4" />
          </span>
          <span className="px-2 py-0.5 rounded-full bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 text-[10px] font-extrabold">
            Omzet
          </span>
        </div>
        <div>
          <p className="text-[11px] font-bold text-zinc-500">Total Omzet Bersih</p>
          <p className="text-base sm:text-lg font-extrabold text-[#1F1F1F] truncate mt-0.5 tabular-nums">
            Rp {totalRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* 2. Pesanan Selesai */}
      <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <CheckCircle2 className="w-4 h-4" />
          </span>
          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold">
            Selesai
          </span>
        </div>
        <div>
          <p className="text-[11px] font-bold text-zinc-500">Transaksi Selesai</p>
          <p className="text-base sm:text-lg font-extrabold text-[#1F1F1F] mt-0.5 tabular-nums">
            {completedCount.toLocaleString('id-ID')}{' '}
            <span className="text-xs font-bold text-zinc-400">order</span>
          </p>
        </div>
      </div>

      {/* 3. Rata-Rata Nilai Order */}
      <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="w-9 h-9 rounded-xl bg-amber-50 text-amber-500 flex items-center justify-center shrink-0">
            <Receipt className="w-4 h-4" />
          </span>
          <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-extrabold">
            Rata-rata
          </span>
        </div>
        <div>
          <p className="text-[11px] font-bold text-zinc-500">Rata-rata / Transaksi</p>
          <p className="text-base sm:text-lg font-extrabold text-[#1F1F1F] truncate mt-0.5 tabular-nums">
            Rp {Math.round(averageOrderValue).toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      {/* 4. Tingkat Penyelesaian */}
      <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-2">
        <div className="flex items-center justify-between gap-2">
          <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
            <PieChart className="w-4 h-4" />
          </span>
          <span
            className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold border ${
              cancelledCount > 0
                ? 'bg-rose-50 text-[#E60023] border-rose-200'
                : 'bg-[#E6F7E8] text-[#00880F] border-[#00AA13]/25'
            }`}
          >
            {cancelledCount} Batal
          </span>
        </div>
        <div>
          <p className="text-[11px] font-bold text-zinc-500">Tingkat Sukses Order</p>
          <p className="text-base sm:text-lg font-extrabold text-[#1F1F1F] mt-0.5 tabular-nums">
            {completionRate}%
          </p>
        </div>
      </div>
    </div>
  );
}