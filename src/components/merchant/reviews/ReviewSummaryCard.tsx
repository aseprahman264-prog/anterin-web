'use client';

import { Star, ThumbsUp, MessageSquareQuote } from 'lucide-react';

interface ReviewSummaryCardProps {
  averageRating: number;
  totalReviews: number;
  starCounts: Record<number, number>;
  selectedStar: number | null;
  onSelectStar: (star: number | null) => void;
}

export default function ReviewSummaryCard({
  averageRating,
  totalReviews,
  starCounts,
  selectedStar,
  onSelectStar,
}: ReviewSummaryCardProps) {
  const positiveCount = (starCounts[5] || 0) + (starCounts[4] || 0);
  const satisfactionPct =
    totalReviews > 0 ? Math.round((positiveCount / totalReviews) * 100) : 100;

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs grid grid-cols-1 md:grid-cols-12 gap-5 items-center">
      {/* Kiri: Skor Utama Toko (Nuansa Hijau Gojek) */}
      <div className="md:col-span-5 flex flex-col items-center justify-center text-center p-4 rounded-2xl bg-emerald-50/70 border border-[#00AA13]/25 space-y-2">
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold uppercase tracking-wider">
          <Star className="w-3 h-3 fill-white" />
          <span>Rating Toko</span>
        </span>

        <div className="flex items-baseline gap-1">
          <span className="text-4xl sm:text-5xl font-extrabold text-[#1F1F1F]">
            {totalReviews > 0 ? averageRating.toFixed(1) : '0.0'}
          </span>
          <span className="text-sm font-extrabold text-zinc-400">/ 5.0</span>
        </div>

        {/* 5 Bintang Visual */}
        <div className="flex items-center gap-1">
          {[1, 2, 3, 4, 5].map((num) => {
            const filled = totalReviews > 0 && num <= Math.round(averageRating);
            return (
              <Star
                key={num}
                className={`w-4 h-4 ${
                  filled ? 'text-amber-400 fill-amber-400' : 'text-zinc-300'
                }`}
              />
            );
          })}
        </div>

        <div className="flex flex-wrap items-center justify-center gap-2 pt-1 text-[11px] font-bold text-zinc-600">
          <span className="inline-flex items-center gap-1">
            <MessageSquareQuote className="w-3.5 h-3.5 text-[#00AA13]" />
            {totalReviews} ulasan
          </span>
          <span className="text-zinc-300">•</span>
          <span className="inline-flex items-center gap-1 text-[#00AA13] font-extrabold">
            <ThumbsUp className="w-3.5 h-3.5 text-[#00AA13]" />
            {satisfactionPct}% puas
          </span>
        </div>
      </div>

      {/* Kanan: Distribusi Bintang 5 -> 1 (Bisa diklik untuk filter) */}
      <div className="md:col-span-7 space-y-2">
        <div className="flex items-center justify-between mb-1">
          <p className="text-xs font-extrabold text-[#1F1F1F]">Distribusi Penilaian Pembeli</p>
          {selectedStar !== null && (
            <button
              type="button"
              onClick={() => onSelectStar(null)}
              className="text-[11px] font-extrabold text-[#00AA13] hover:underline cursor-pointer"
            >
              Reset Filter
            </button>
          )}
        </div>

        {[5, 4, 3, 2, 1].map((star) => {
          const count = starCounts[star] || 0;
          const pct = totalReviews > 0 ? Math.round((count / totalReviews) * 100) : 0;
          const isSelected = selectedStar === star;

          return (
            <button
              key={star}
              type="button"
              onClick={() => onSelectStar(isSelected ? null : star)}
              className={`w-full flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl transition cursor-pointer ${
                isSelected
                  ? 'bg-emerald-50 border border-[#00AA13]/40'
                  : 'hover:bg-zinc-50 border border-transparent'
              }`}
            >
              <span className="w-10 flex items-center gap-1 text-xs font-extrabold text-[#1F1F1F] shrink-0">
                <span>{star}</span>
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              </span>

              <div className="flex-1 h-2.5 rounded-full bg-zinc-100 overflow-hidden">
                <div
                  style={{ width: `${pct}%` }}
                  className={`h-full rounded-full transition-all duration-300 ${
                    star >= 4
                      ? 'bg-[#00AA13]'
                      : star === 3
                      ? 'bg-amber-400'
                      : 'bg-[#E60023]'
                  }`}
                />
              </div>

              <span className="w-12 text-right text-[11px] font-extrabold text-zinc-600 shrink-0">
                {count} ({pct}%)
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}