/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  Utensils,
  CheckCircle2,
  XCircle,
  Pencil,
  Star,
  MessageSquare,
  X,
  Tag,
  Clock,
  Truck,
  ShoppingBag,
} from 'lucide-react';
import {
  BADGE_STYLES,
  MerchantProductDefaults,
  getCategoryStyle,
  getEffectiveProductMeta,
  getRatingInfo,
} from './productCatalogHelpers';

interface ProductDetailBottomSheetProps {
  product: any;
  allCategoryChips: string[];
  merchantDefaults: MerchantProductDefaults;
  soldCountMap: Record<string, number>;
  onClose: () => void;
  onToggleAvailability: (e: React.MouseEvent, product: any) => void;
  onOpenEdit: (e: React.MouseEvent, product: any) => void;
}

export default function ProductDetailBottomSheet({
  product,
  allCategoryChips,
  merchantDefaults,
  soldCountMap,
  onClose,
  onToggleAvailability,
  onOpenEdit,
}: ProductDetailBottomSheetProps) {
  const info = getRatingInfo(product);
  const isSelAvailable = product.is_available ?? true;
  const meta = getEffectiveProductMeta(product, merchantDefaults, soldCountMap);

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1F1F1F]/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in slide-in-from-bottom-4 duration-200"
      >
        <div className="relative h-44 sm:h-48 bg-[#1F1F1F] shrink-0">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${
                !isSelAvailable ? 'grayscale opacity-60' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/40 gap-1">
              <Utensils className="w-10 h-10" />
              <span className="text-xs font-bold">Belum ada foto produk</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F]/95 via-[#1F1F1F]/30 to-transparent" />

          <button
            type="button"
            onClick={onClose}
            className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#1F1F1F]/80 text-white hover:bg-[#1F1F1F] flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
            <div className="min-w-0">
              {meta.categories.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-1">
                  {meta.categories.map((cat) => {
                    const catIdx = allCategoryChips.indexOf(cat);
                    const style = getCategoryStyle(cat, catIdx >= 0 ? catIdx : 0);
                    const CatIcon = style.Icon;
                    return (
                      <span
                        key={cat}
                        className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${style.active}`}
                      >
                        <CatIcon className="w-2.5 h-2.5" />
                        {cat}
                      </span>
                    );
                  })}
                </div>
              )}
              <h2 className="font-extrabold text-base sm:text-lg leading-tight truncate">
                {product.name}
              </h2>
              <p className="text-sm font-extrabold text-amber-300 mt-0.5">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              <button
                type="button"
                onClick={(e) => onToggleAvailability(e, product)}
                className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-md cursor-pointer transition ${
                  isSelAvailable
                    ? 'bg-[#00AA13] text-white hover:bg-[#00880F]'
                    : 'bg-[#E60023] text-white hover:bg-[#C4001D]'
                }`}
              >
                {isSelAvailable ? (
                  <>
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    <span>Ada</span>
                  </>
                ) : (
                  <>
                    <XCircle className="w-3.5 h-3.5" />
                    <span>Habis</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={(e) => onOpenEdit(e, product)}
                className="px-3 py-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600 text-xs font-extrabold flex items-center gap-1 shadow-md cursor-pointer"
              >
                <Pencil className="w-3.5 h-3.5" />
                <span>Edit</span>
              </button>
            </div>
          </div>
        </div>

        <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
          {product.description && (
            <p className="text-xs text-zinc-600 leading-relaxed">{product.description}</p>
          )}

          <div className="grid grid-cols-3 gap-2">
            <div className="p-2.5 rounded-2xl bg-amber-50/80 border border-amber-200/80">
              <p className="text-[10px] font-bold text-amber-700 flex items-center gap-1">
                <ShoppingBag className="w-3 h-3 text-amber-500" /> Terjual
              </p>
              <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">{meta.sold} porsi</p>
            </div>
            <div className="p-2.5 rounded-2xl bg-orange-50/80 border border-orange-200/80">
              <p className="text-[10px] font-bold text-orange-700 flex items-center gap-1">
                <Clock className="w-3 h-3 text-orange-500" /> Estimasi
              </p>
              <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">
                {meta.prep}–{meta.prep + 10} min
              </p>
            </div>
            <div className="p-2.5 rounded-2xl bg-sky-50/80 border border-sky-200/80">
              <p className="text-[10px] font-bold text-sky-700 flex items-center gap-1">
                <Truck className="w-3 h-3 text-sky-500" /> Ongkir
              </p>
              <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">
                {meta.fee === null
                  ? 'Standar App'
                  : meta.fee === 0
                  ? 'Gratis Ongkir'
                  : `Rp ${meta.fee.toLocaleString('id-ID')}`}
              </p>
            </div>
          </div>

          {meta.badges.length > 0 && (
            <div className="flex flex-wrap items-center gap-1.5">
              {meta.badges.map((b) => {
                const bStyle = BADGE_STYLES[b] || {
                  pillClass: 'bg-violet-50 text-violet-700 border border-violet-200',
                  icon: Tag,
                };
                const BIcon = bStyle.icon;
                return (
                  <span
                    key={b}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-extrabold ${bStyle.pillClass}`}
                  >
                    <BIcon className="w-3 h-3" /> {b}
                  </span>
                );
              })}
            </div>
          )}

          <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-center gap-4">
            <div className="text-center shrink-0 pr-3 border-r border-amber-200">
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
                    <div className="flex-1 h-1.5 rounded-full bg-amber-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all"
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
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-3.5 h-3.5 text-sky-500" />
                <span>Komentar &amp; Ulasan Pembeli</span>
              </span>
              <span className="text-[11px] font-bold text-sky-600">{info.count} Ulasan</span>
            </h3>

            {info.reviews.length === 0 ? (
              <div className="text-center py-7 px-4 rounded-2xl bg-sky-50/40 border border-dashed border-sky-200 space-y-1.5">
                <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                  <MessageSquare className="w-5 h-5" />
                </div>
                <p className="text-xs font-extrabold text-[#1F1F1F]">
                  Belum ada komentar pelanggan
                </p>
                <p className="text-[11px] text-zinc-500">
                  Rating dan ulasan pembeli akan otomatis tampil di sini setelah pesanan selesai.
                </p>
              </div>
            ) : (
              info.reviews.map((rev: any) => (
                <div
                  key={rev.id}
                  className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 min-w-0">
                      <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#E60023] to-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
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
                    {rev.comment || 'Pelanggan memberikan bintang tanpa komentar tertulis.'}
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