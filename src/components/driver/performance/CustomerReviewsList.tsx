'use client';

import Image from 'next/image';
import { MessageSquareQuote, Star } from 'lucide-react';

export interface DriverReviewItem {
  id: string;
  orderCode: string;
  rating: number;
  comment: string;
  createdAt: string;
}

interface CustomerReviewsListProps {
  reviews: DriverReviewItem[];
}

export default function CustomerReviewsList({ reviews }: CustomerReviewsListProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <MessageSquareQuote className="w-4 h-4 text-red-600" />
          Ulasan Pelanggan Terbaru
        </h2>
        <span className="text-[11px] font-bold text-zinc-400">{reviews.length} ulasan</span>
      </div>

      {reviews.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/60">
          <div className="relative w-32 h-32 mb-2">
            <Image
              src="/images/driver/reviews-empty.png?v=2"
              alt="Belum ada ulasan tertulis"
              fill
              unoptimized
              sizes="128px"
              className="object-contain"
            />
          </div>
          <p className="text-sm font-extrabold text-zinc-800">Belum Ada Ulasan Tertulis</p>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            Ulasan dan rating bintang dari pelanggan akan muncul otomatis setelah order selesai.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {reviews.map((rev) => {
            const dateStr = new Date(rev.createdAt).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={rev.id}
                className="p-4 rounded-2xl border border-zinc-100 bg-zinc-50/70 space-y-2"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-amber-400">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'fill-amber-400 text-amber-400' : 'text-zinc-300'
                        }`}
                      />
                    ))}
                    <span className="ml-1.5 text-xs font-black text-zinc-800">
                      {rev.rating.toFixed(1)}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400 font-semibold">
                    #{rev.orderCode} • {dateStr}
                  </span>
                </div>

                <p className="text-xs text-zinc-700 font-medium leading-relaxed">
                  &ldquo;{rev.comment}&rdquo;
                </p>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}