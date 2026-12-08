'use client';

import { CheckCircle2, Flame, ThumbsUp, XCircle } from 'lucide-react';

interface PerformanceMetricsGridProps {
  completedCount: number;
  cancelledCount: number;
  completionRate: number;
  fiveStarCount: number;
}

export default function PerformanceMetricsGrid({
  completedCount,
  cancelledCount,
  completionRate,
  fiveStarCount,
}: PerformanceMetricsGridProps) {
  const metrics = [
    {
      label: 'Order Selesai',
      value: `${completedCount}`,
      sub: 'Total pengantaran sukses',
      icon: CheckCircle2,
      color: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
    {
      label: 'Tingkat Sukses',
      value: `${completionRate}%`,
      sub: 'Target minimal 85%',
      icon: Flame,
      color: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      label: 'Bintang 5',
      value: `${fiveStarCount}`,
      sub: 'Penilaian sempurna',
      icon: ThumbsUp,
      color: 'text-blue-600 bg-blue-50 border-blue-100',
    },
    {
      label: 'Dibatalkan',
      value: `${cancelledCount}`,
      sub: 'Order batal / ditolak',
      icon: XCircle,
      color: 'text-rose-600 bg-rose-50 border-rose-100',
    },
  ];

  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {metrics.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.label}
            className="bg-white p-4 rounded-3xl border border-zinc-200/85 shadow-xs space-y-2.5"
          >
            <div className={`w-9 h-9 rounded-2xl border flex items-center justify-center ${item.color}`}>
              <Icon className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xl font-black text-zinc-900">{item.value}</p>
              <p className="text-xs font-extrabold text-zinc-700">{item.label}</p>
              <p className="text-[10px] text-zinc-400 font-medium mt-0.5">{item.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}