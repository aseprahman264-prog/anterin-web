'use client';

import { Star, Utensils, X, Plus, Minus, Store, User, MessageSquare } from 'lucide-react';

export interface DetailModalReview {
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
  product_reviews?: DetailModalReview[];
}

interface ProductDetailModalProps {
  product: DetailModalProduct | null;
  qty?: number;
  onClose: () => void;
  onAddToCart: () => void;
  onUpdateQty?: (delta: number) => void;
}

function maskName(name?: string | null): string {
  const clean = (name || 'Pelanggan').trim();
  if (clean.length <= 2) return `${clean.charAt(0)}***`;
  return `${clean.charAt(0).toLowerCase()}*****${clean.slice(-1).toLowerCase()}`;
}

export default function ProductDetailModal({
  product,
  qty = 0,
  onClose,
  onAddToCart,
  onUpdateQty,
}: ProductDetailModalProps) {
  if (!product) return null;

  const isAvailable = product.is_available ?? true;
  const isStoreOpen = product.merchants?.is_open ?? true;
  const canOrder = isAvailable && isStoreOpen;

  const reviews = product.product_reviews || [];
  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 5), 0) / reviews.length).toFixed(1)
      : '5.0';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-black/55 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4 animate-fade-in"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200/80 overflow-hidden shadow-2xl flex flex-col max-h-[88vh]"
      >
        {/* Foto Produk */}
        <div className="relative h-56 sm:h-64 w-full bg-[#FFF5F6] shrink-0">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${!canOrder ? 'grayscale opacity-60' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
              <Utensils className="w-12 h-12" />
            </div>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Tutup Detail"
            className="absolute top-3 right-3 w-8 h-8 rounded-full bg-white/95 hover:bg-white text-[#1F1F1F] flex items-center justify-center shadow-md cursor-pointer transition"
          >
            <X className="w-4 h-4" />
          </button>

          {!canOrder && (
            <div className="absolute bottom-3 left-3 px-3 py-1 rounded-full bg-black/75 text-white text-xs font-extrabold">
              {!isStoreOpen ? 'Toko Sedang Tutup' : 'Stok Habis'}
            </div>
          )}
        </div>

        {/* Konten Scrollable: Nama, Harga, Deskripsi & Ulasan */}
        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          <div className="space-y-1">
            {product.merchants?.store_name && (
              <p className="text-[11px] font-bold text-zinc-500 inline-flex items-center gap-1">
                <Store className="w-3 h-3 text-[#E60023]" />
                <span>{product.merchants.store_name}</span>
              </p>
            )}

            <h3 className="text-base sm:text-lg font-extrabold text-[#1F1F1F] leading-snug">
              {product.name}
            </h3>

            <div className="flex items-center justify-between pt-0.5">
              <p className="text-base sm:text-lg font-extrabold text-[#E60023]">
                Rp {product.price.toLocaleString('id-ID')}
              </p>

              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-lg bg-amber-50 border border-amber-200/70 text-xs font-extrabold text-[#1F1F1F]">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                <span>{avgRating}</span>
                <span className="text-zinc-400 font-semibold">({reviews.length})</span>
              </div>
            </div>
          </div>

          {/* Deskripsi Produk */}
          <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70 space-y-1">
            <p className="text-[11px] font-extrabold text-zinc-500 uppercase tracking-wide">
              Deskripsi Menu
            </p>
            <p className="text-xs text-[#1F1F1F] leading-relaxed">
              {product.description?.trim()
                ? product.description
                : 'Menu spesial pilihan dari mitra toko kami, disajikan hangat dan segar saat dipesan.'}
            </p>
          </div>

          {/* Ulasan Pembeli untuk Produk Ini */}
          <div className="space-y-2">
            <h4 className="text-xs font-extrabold text-[#1F1F1F]">
              Ulasan Pembeli ({reviews.length})
            </h4>

            {reviews.length === 0 ? (
              <div className="py-5 text-center rounded-2xl border border-dashed border-zinc-200 text-zinc-400 space-y-1">
                <MessageSquare className="w-5 h-5 mx-auto opacity-60" />
                <p className="text-[11px] font-semibold">Belum ada ulasan untuk menu ini.</p>
              </div>
            ) : (
              <div className="divide-y divide-zinc-100 border border-zinc-200/70 rounded-2xl px-3">
                {reviews.map((rev) => (
                  <div key={rev.id} className="py-2.5 flex items-start gap-2">
                    <div className="w-6 h-6 rounded-full bg-[#FFF5F6] text-[#E60023] flex items-center justify-center shrink-0 mt-0.5">
                      <User className="w-3 h-3" />
                    </div>
                    <div className="min-w-0 flex-1 space-y-0.5">
                      <div className="flex items-center justify-between gap-2">
                        <p className="text-[11px] font-bold text-[#1F1F1F] truncate">
                          {maskName(rev.profiles?.full_name)}
                        </p>
                        <div className="flex items-center gap-0.5 shrink-0">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-2.5 h-2.5 ${
                                s <= (rev.rating || 5)
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-zinc-200 fill-zinc-200'
                              }`}
                            />
                          ))}
                        </div>
                      </div>
                      {rev.comment && (
                        <p className="text-xs text-zinc-600 leading-relaxed">{rev.comment}</p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Footer Tombol Tambah ke Keranjang */}
        <div className="p-3.5 sm:p-4 border-t border-zinc-100 bg-white shrink-0">
          {!canOrder ? (
            <button
              type="button"
              disabled
              className="w-full py-3 rounded-full bg-zinc-200 text-zinc-500 text-xs font-extrabold cursor-not-allowed"
            >
              {!isStoreOpen ? 'Toko Sedang Tutup' : 'Menu Sedang Habis'}
            </button>
          ) : qty > 0 && onUpdateQty ? (
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => onUpdateQty(-1)}
                  className="w-9 h-9 rounded-full border border-[#E60023] text-[#E60023] hover:bg-[#FFF5F6] flex items-center justify-center cursor-pointer transition"
                >
                  <Minus className="w-4 h-4" />
                </button>
                <span className="text-sm font-extrabold text-[#1F1F1F] min-w-[20px] text-center">
                  {qty}
                </span>
                <button
                  type="button"
                  onClick={() => onUpdateQty(1)}
                  className="w-9 h-9 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                </button>
              </div>

              <button
                type="button"
                onClick={onClose}
                className="flex-1 py-3 px-4 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition"
              >
                Simpan • Rp {(product.price * qty).toLocaleString('id-ID')}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                onAddToCart();
                onClose();
              }}
              className="w-full py-3 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#E60023]/20 flex items-center justify-center gap-1.5 cursor-pointer transition"
            >
              <Plus className="w-4 h-4 stroke-[2.5]" />
              <span>Tambah ke Keranjang • Rp {product.price.toLocaleString('id-ID')}</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}