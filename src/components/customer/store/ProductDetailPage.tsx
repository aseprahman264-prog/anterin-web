'use client';

import {
  ArrowLeft,
  Star,
  ShoppingCart,
  Clock,
  Bike,
  Utensils,
  Flame,
  CreditCard,
  Tag,
  Store,
  ShieldCheck,
  ChevronRight,
} from 'lucide-react';
import type { StoreTabProduct } from '@/components/customer/store/StoreForYouTab';

interface ProductDetailPageProps {
  product: StoreTabProduct;
  merchant: {
    id: string;
    store_name: string;
    logo_url?: string | null;
    category?: string | null;
    prep_time_minutes?: number | null;
    delivery_fee?: number | null;
    store_badges?: string[] | null;
  };
  storeRating: string;
  storeReviewsCount: number;
  isStoreOpen: boolean;
  soldCount: number;
  baseDeliveryFee: number;
  onOpenStoreInfo: () => void;
  onBack: () => void;
}

export default function ProductDetailPage({
  product,
  merchant,
  storeRating,
  storeReviewsCount,
  isStoreOpen,
  soldCount,
  baseDeliveryFee,
  onOpenStoreInfo,
  onBack,
}: ProductDetailPageProps) {
  const isAvailable = product.is_available ?? true;
  const canOrder = isAvailable && isStoreOpen;

  const reviews = product.product_reviews || [];
  const reviewCount = reviews.length;
  const avgRating =
    reviewCount > 0
      ? (reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewCount).toFixed(1)
      : 'Baru';

  const effectiveDeliveryFee =
    product.delivery_fee !== null && product.delivery_fee !== undefined
      ? Number(product.delivery_fee)
      : merchant.delivery_fee !== null && merchant.delivery_fee !== undefined
      ? Number(merchant.delivery_fee)
      : baseDeliveryFee;

  const prepMin =
    product.prep_time_minutes !== null && product.prep_time_minutes !== undefined
      ? Number(product.prep_time_minutes)
      : Number(merchant.prep_time_minutes || 10);
  const estLabel = `${prepMin}–${prepMin + 10} menit`;

  const productCategories: string[] =
    Array.isArray(product.categories) && product.categories.length > 0
      ? product.categories
      : product.category
      ? [product.category]
      : merchant.category
      ? [merchant.category]
      : [];

  const displayBadges: string[] = Array.isArray(product.badges)
    ? product.badges
    : Array.isArray(merchant.store_badges)
    ? merchant.store_badges
    : product.price <= 20000
    ? ['Menu Murah', 'Promo hemat']
    : ['Promo hemat'];

  return (
    <div className="min-h-screen bg-[#F7F7F7] pb-10">
      <div className="max-w-2xl mx-auto bg-white min-h-screen shadow-2xs">
        {/* 1. HEADER ATAS */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-4 py-3 flex items-center justify-between gap-3 border-b border-zinc-100">
          <div className="flex items-center gap-3 min-w-0">
            <button
              type="button"
              onClick={onBack}
              aria-label="Kembali ke Toko"
              className="w-9 h-9 rounded-full hover:bg-zinc-100 text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center cursor-pointer transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.3]" />
            </button>
            <h1 className="text-sm sm:text-base font-extrabold text-[#1F1F1F] truncate">
              Detail Menu
            </h1>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-500 shrink-0">
            <Store className="w-3.5 h-3.5 text-[#E60023]" />
            <span className="max-w-[140px] truncate">{merchant.store_name}</span>
          </span>
        </header>

        {/* 2. FOTO BESAR PRODUK */}
        <div className="relative aspect-[4/3] sm:aspect-[16/10] w-full bg-[#FFF5F6] overflow-hidden border-b border-zinc-100">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${!canOrder ? 'grayscale opacity-60' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-[#E60023]/35 gap-2">
              <Utensils className="w-12 h-12" />
              <span className="text-xs font-bold">Foto menu belum tersedia</span>
            </div>
          )}

          <div
            className={`absolute bottom-3 left-3 px-3 py-1 rounded-full text-white text-xs font-extrabold shadow-sm ${
              canOrder ? 'bg-[#E60023]' : 'bg-zinc-700'
            }`}
          >
            {canOrder
              ? effectiveDeliveryFee === 0
                ? 'Gratis Ongkir'
                : `Ongkir Rp ${effectiveDeliveryFee.toLocaleString('id-ID')}`
              : !isStoreOpen
              ? 'Toko Sedang Tutup'
              : 'Stok Habis'}
          </div>
        </div>

        {/* 3. INFORMASI UTAMA PRODUK */}
        <div className="p-4 sm:p-5 space-y-4">
          <div className="space-y-2">
            <div className="flex items-start justify-between gap-3">
              <h2 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F] leading-snug">
                {product.name}
              </h2>
              <span
                className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold shrink-0 ${
                  canOrder
                    ? 'bg-[#2ECC71]/15 text-emerald-700'
                    : 'bg-zinc-100 text-zinc-500'
                }`}
              >
                {canOrder ? 'Tersedia' : 'Tidak Tersedia'}
              </span>
            </div>

            <p className="text-xl sm:text-2xl font-extrabold text-[#E60023]">
              Rp {product.price.toLocaleString('id-ID')}
            </p>

            {/* Statistik: Rating • Terjual • Estimasi • Ongkir */}
            <div className="flex flex-wrap items-center gap-2 text-xs text-zinc-600 pt-1">
              <span className="inline-flex items-center gap-1 font-extrabold text-[#1F1F1F] bg-amber-50 border border-amber-200/70 px-2.5 py-1 rounded-lg">
                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                {avgRating} {reviewCount > 0 ? `(${reviewCount})` : ''}
              </span>

              <span className="inline-flex items-center gap-1 font-bold text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-lg">
                <ShoppingCart className="w-3.5 h-3.5 text-[#2ECC71]" />
                {soldCount > 0 ? `${soldCount} terjual` : 'Menu baru'}
              </span>

              <span className="inline-flex items-center gap-1 font-bold text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-lg">
                <Clock className="w-3.5 h-3.5 text-[#E60023]" />
                {estLabel}
              </span>

              <span className="inline-flex items-center gap-1 font-bold text-zinc-700 bg-zinc-100 px-2.5 py-1 rounded-lg">
                <Bike className="w-3.5 h-3.5 text-sky-600" />
                {effectiveDeliveryFee === 0
                  ? 'Gratis Ongkir'
                  : `Ongkir Rp ${effectiveDeliveryFee.toLocaleString('id-ID')}`}
              </span>
            </div>

            {/* Label / Badges */}
            {displayBadges.length > 0 && (
              <div className="pt-1 flex flex-wrap items-center gap-1.5">
                {displayBadges.map((badge, idx) => (
                  <span
                    key={badge}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[11px] font-extrabold ${
                      idx === 0
                        ? 'bg-[#2ECC71]/15 text-emerald-700'
                        : 'bg-[#FFF5F6] text-[#E60023] border border-[#E60023]/20'
                    }`}
                  >
                    {idx === 0 ? (
                      <Flame className="w-3 h-3 text-[#2ECC71]" />
                    ) : idx === 1 ? (
                      <CreditCard className="w-3 h-3" />
                    ) : (
                      <Tag className="w-3 h-3" />
                    )}
                    {badge}
                  </span>
                ))}
              </div>
            )}
          </div>

          <hr className="border-zinc-100" />

          {/* 4. KATEGORI MENU */}
          {productCategories.length > 0 && (
            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-[#1F1F1F]">Kategori Menu</p>
              <div className="flex flex-wrap gap-1.5">
                {productCategories.map((cat) => (
                  <span
                    key={cat}
                    className="px-3 py-1 rounded-full bg-zinc-100 text-zinc-700 text-xs font-semibold"
                  >
                    {cat}
                  </span>
                ))}
              </div>
            </div>
          )}

          {/* 5. DESKRIPSI LENGKAP DARI PENJUAL */}
          <div className="space-y-1.5">
            <p className="text-xs font-extrabold text-[#1F1F1F]">Deskripsi Menu</p>
            <div className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/70">
              <p className="text-xs sm:text-sm text-zinc-700 leading-relaxed whitespace-pre-line">
                {product.description && product.description.trim().length > 0
                  ? product.description
                  : 'Penjual belum menambahkan deskripsi khusus untuk menu ini.'}
              </p>
            </div>
          </div>

          {/* 6. CONTAINER IDENTITAS TOKO DI BAWAH (TANPA 20–30 MENIT) */}
          <div className="pt-1">
            <button
              type="button"
              onClick={onOpenStoreInfo}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group rounded-2xl p-3 border border-zinc-200/80 bg-white hover:bg-zinc-50/90 shadow-2xs transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                {merchant.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={merchant.logo_url}
                    alt={merchant.store_name}
                    className="w-12 h-12 rounded-xl object-cover border border-zinc-200 shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#FFF5F6] border border-[#E60023]/20 text-[#E60023] flex items-center justify-center font-extrabold text-lg shrink-0">
                    {merchant.store_name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#2ECC71] text-white flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                    </span>
                    <h3 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] truncate group-hover:text-[#E60023] transition">
                      {merchant.store_name}
                    </h3>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mt-0.5">
                    <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F1F1F]">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {storeRating}
                    </span>
                    <span>•</span>
                    <span>{storeReviewsCount} Penilaian</span>
                  </div>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#E60023] shrink-0 transition" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}