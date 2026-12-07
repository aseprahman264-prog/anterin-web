'use client';

import { Star, X, Utensils, Plus, Ban, MessageSquare } from 'lucide-react';
import { getProductRatingInfo } from '@/components/customer/home/ProductFeedCard';

interface DetailReviewItem {
  id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
  profiles?: {
    full_name?: string | null;
  } | null;
}

export interface DetailModalProduct {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  image_url?: string | null;
  is_available?: boolean | null;
  merchants?: {
    store_name?: string;
    is_open?: boolean;
  } | null;
  product_reviews?: DetailReviewItem[];
}

interface ProductDetailModalProps {
  product: DetailModalProduct | null;
  onClose: () => void;
  onAddToCart: (product: DetailModalProduct) => void;
}

export default function ProductDetailModal({
  product,
  onClose,
  onAddToCart,
}: ProductDetailModalProps) {
  if (!product) return null;

  const info = getProductRatingInfo(product);
  const typedReviews = info.reviews as DetailReviewItem[];
  const isAvailable = product.is_available ?? true;
  const isStoreOpen = product.merchants?.is_open ?? true;
  const canOrder = isAvailable && isStoreOpen;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200/80 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-page-enter"
      >
        <div className="relative h-44 sm:h-48 bg-[#FFF5F6] shrink-0">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${!canOrder ? 'grayscale opacity-55' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#E60023]/40 gap-1">
              <Utensils className="w-10 h-10" />
              <span className="text-xs font-bold">Belum ada foto produk</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/25 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-white/90 text-[#1F1F1F] hover:bg-white flex items-center justify-center shadow-sm transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
                {product.merchants?.store_name}
              </span>
              <h2 className="font-extrabold text-base sm:text-lg leading-tight truncate">
                {product.name}
              </h2>
              <p className="text-sm font-extrabold text-white mt-0.5">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            </div>

            {canOrder ? (
              <button
                type="button"
                onClick={() => {
                  onAddToCart(product);
                  onClose();
                }}
                className="px-3.5 py-2 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white text-xs font-extrabold flex items-center gap-1 shadow-md shrink-0 cursor-pointer transition"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Tambah</span>
              </button>
            ) : (
              <span className="px-3 py-1.5 rounded-full bg-zinc-800/90 text-zinc-200 text-xs font-extrabold flex items-center gap-1 shrink-0">
                <Ban className="w-3.5 h-3.5" />
                <span>{!isStoreOpen ? 'Toko Tutup' : 'Stok Habis'}</span>
              </span>
            )}
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {product.description && (
            <p className="text-xs text-zinc-600 leading-relaxed">{product.description}</p>
          )}

          <div className="p-3.5 rounded-2xl bg-gradient-to-r from-[#FFF5F6] via-white to-emerald-50/70 border border-zinc-200/80 flex items-center gap-4">
            <div className="text-center shrink-0 pr-3 border-r border-zinc-200">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="text-2xl font-extrabold text-[#1F1F1F]">
                  {info.count > 0 ? info.avg : '0.0'}
                </span>
              </div>
              <p className="text-[10px] font-bold text-zinc-500 mt-0.5">
                dari 5.0 ({info.count} ulasan)
              </p>
            </div>

            <div className="flex-1 space-y-1">
              {[5, 4, 3, 2, 1].map((star, idx) => {
                const countStar = info.breakdown[idx];
                const pct = info.count > 0 ? (countStar / info.count) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-1.5 text-[10px]">
                    <span className="font-extrabold text-[#1F1F1F] w-3">{star}</span>
                    <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 shrink-0" />
                    <div className="flex-1 h-1.5 rounded-full bg-zinc-200/70 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-[#2ECC71] transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-zinc-500 font-bold w-4 text-right">{countStar}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5">
            <h3 className="text-xs font-extrabold text-[#1F1F1F] flex items-center justify-between">
              <span>Ulasan Pembeli Terverifikasi</span>
              <span className="text-[11px] font-extrabold text-[#2ECC71]">
                {info.count} Ulasan
              </span>
            </h3>

            {typedReviews.length === 0 ? (
              <div className="text-center py-6 px-4 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200 space-y-1.5">
                <div className="w-9 h-9 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center mx-auto">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <p className="text-xs font-extrabold text-[#1F1F1F]">
                  Belum ada ulasan untuk menu ini
                </p>
                <p className="text-[11px] text-zinc-500">
                  Ulasan hanya dapat ditulis setelah pembeli menyelesaikan pesanan.
                </p>
              </div>
            ) : (
              typedReviews.map((rev) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-zinc-50/90 border border-zinc-200/70 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-[#2ECC71] text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                        {(rev.profiles?.full_name || 'P').charAt(0).toUpperCase()}
                      </div>
                      <span className="text-xs font-extrabold text-[#1F1F1F] truncate">
                        {rev.profiles?.full_name || 'Pelanggan'}
                      </span>
                    </div>
                    <span className="text-[10px] text-zinc-400 font-semibold shrink-0">
                      {new Date(rev.created_at).toLocaleDateString('id-ID', {
                        day: 'numeric',
                        month: 'short',
                        year: 'numeric',
                      })}
                    </span>
                  </div>

                  <div className="flex items-center gap-0.5">
                    {[1, 2, 3, 4, 5].map((s) => (
                      <Star
                        key={s}
                        className={`w-3 h-3 ${
                          s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300'
                        }`}
                      />
                    ))}
                  </div>

                  <p className="text-xs text-zinc-700 leading-relaxed">
                    {rev.comment || 'Memberikan rating tanpa komentar tertulis.'}
                  </p>
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}