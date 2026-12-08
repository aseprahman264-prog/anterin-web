'use client';

import { Award, ShieldCheck, Star } from 'lucide-react';

interface PerformanceScoreHeaderProps {
  rating: number;
  totalReviews: number;
  completionRate: number;
}

export default function PerformanceScoreHeader({
  rating,
  totalReviews,
  completionRate,
}: PerformanceScoreHeaderProps) {
  const isPriority = rating >= 4.7 && completionRate >= 90;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-amber-400/15 blur-2xl" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/10 border border-white/15 text-zinc-200">
          <Award className="w-3.5 h-3.5 text-amber-400" />
          {isPriority ? 'Mitra Prioritas ANTERiN' : 'Mitra Reguler ANTERiN'}
        </span>

        <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
          <ShieldCheck className="w-3.5 h-3.5 text-emerald-400" />
          Akun Sehat
        </span>
      </div>

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-zinc-400">Rating Kepuasan Pelanggan</p>
          <div className="flex items-center gap-2.5">
            <span className="text-4xl sm:text-5xl font-black tracking-tight text-white">
              {rating.toFixed(2)}
            </span>
            <div className="space-y-0.5">
              <div className="flex items-center gap-0.5 text-amber-400">
                {[1, 2, 3, 4, 5].map((star) => (
                  <Star
                    key={star}
                    className={`w-4 h-4 ${
                      star <= Math.round(rating) ? 'fill-amber-400 text-amber-400' : 'text-zinc-600'
                    }`}
                  />
                ))}
              </div>
              <p className="text-[11px] text-zinc-400 font-semibold">
                Dari {totalReviews} ulasan pelanggan
              </p>
            </div>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 text-right shrink-0">
          <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
            Penyelesaian
          </p>
          <p className="text-xl sm:text-2xl font-black text-emerald-400">{completionRate}%</p>
        </div>
      </div>
    </div>
  );
}