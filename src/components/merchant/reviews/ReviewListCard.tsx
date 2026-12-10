'use client';

import { Star, Utensils, MessageSquare, User } from 'lucide-react';

export interface StoreReviewItem {
  id: string;
  rating: number;
  comment: string;
  createdAt: string;
  customerName: string;
  productName: string;
  productImage: string | null;
}

interface ReviewListCardProps {
  reviews: StoreReviewItem[];
}

export default function ReviewListCard({ reviews }: ReviewListCardProps) {
  if (reviews.length === 0) {
    return (
      <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 shadow-2xs text-center space-y-2.5">
        <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#00AA13] flex items-center justify-center mx-auto">
          <MessageSquare className="w-6 h-6" />
        </div>
        <p className="text-sm font-extrabold text-[#1F1F1F]">Belum Ada Ulasan pada Filter Ini</p>
        <p className="text-xs text-zinc-500 max-w-sm mx-auto">
          Ulasan dan rating dari pembeli akan tampil otomatis setelah pelanggan menilai pesanan
          mereka.
        </p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
      {reviews.map((rev) => (
        <div
          key={rev.id}
          className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs flex flex-col justify-between gap-3 hover:border-[#00AA13]/30 transition"
        >
          <div className="space-y-2.5">
            {/* Baris Atas: Pembeli + Tanggal + Bintang */}
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-9 h-9 rounded-full bg-emerald-50 text-[#00AA13] border border-[#00AA13]/20 flex items-center justify-center shrink-0 font-extrabold text-xs">
                  <User className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                    {rev.customerName}
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    {new Date(rev.createdAt).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 px-2.5 py-1 rounded-xl bg-emerald-50 border border-[#00AA13]/25 shrink-0">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span className="text-xs font-extrabold text-[#00AA13]">
                  {Number(rev.rating).toFixed(1)}
                </span>
              </div>
            </div>

            {/* Komentar Ulasan */}
            <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed">
              {rev.comment
                ? `"${rev.comment}"`
                : 'Pembeli memberikan penilaian bintang tanpa komentar tertulis.'}
            </p>
          </div>

          {/* Footer Kartu: Produk yang Diulas */}
          <div className="pt-2.5 border-t border-zinc-100 flex items-center gap-2">
            <div className="w-7 h-7 rounded-lg bg-emerald-50 overflow-hidden flex items-center justify-center shrink-0 border border-[#00AA13]/20">
              {rev.productImage ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={rev.productImage}
                  alt={rev.productName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Utensils className="w-3.5 h-3.5 text-[#00AA13]" />
              )}
            </div>
            <span className="text-[11px] font-bold text-zinc-600 truncate">
              Menu: <strong className="text-[#1F1F1F]">{rev.productName}</strong>
            </span>
          </div>
        </div>
      ))}
    </div>
  );
}