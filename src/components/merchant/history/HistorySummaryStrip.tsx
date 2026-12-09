'use client';

import { CheckCircle2, XCircle, Banknote } from 'lucide-react';

interface HistorySummaryStripProps {
  completedCount: number;
  cancelledCount: number;
  totalArchivedRevenue: number;
}

export default function HistorySummaryStrip({
  completedCount,
  cancelledCount,
  totalArchivedRevenue,
}: HistorySummaryStripProps) {
  return (
    <div className="grid grid-cols-3 gap-2.5 sm:gap-3">
      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1.5">
        <span className="w-8 h-8 rounded-xl bg-emerald-50 text-[#2ECC71] flex items-center justify-center">
          <CheckCircle2 className="w-4 h-4" />
        </span>
        <div>
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500">Order Selesai</p>
          <p className="text-sm sm:text-lg font-extrabold text-[#1F1F1F]">
            {completedCount.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1.5">
        <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#E60023] flex items-center justify-center">
          <XCircle className="w-4 h-4" />
        </span>
        <div>
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500">Dibatalkan</p>
          <p className="text-sm sm:text-lg font-extrabold text-[#1F1F1F]">
            {cancelledCount.toLocaleString('id-ID')}
          </p>
        </div>
      </div>

      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-1.5">
        <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
          <Banknote className="w-4 h-4" />
        </span>
        <div>
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500">Total Omzet</p>
          <p className="text-xs sm:text-base font-extrabold text-[#2ECC71] truncate">
            Rp {totalArchivedRevenue.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
}