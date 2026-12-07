'use client';

import {
  Utensils,
  Plus,
  Minus,
  Star,
  ShoppingBag,
  Flame,
  CreditCard,
  Tag,
} from 'lucide-react';

export interface StoreTabProduct {
  id: string;
  merchant_id: string;
  name: string;
  description?: string | null;
  price: number;
  category?: string | null;
  categories?: string[] | null;
  image_url?: string | null;
  is_available?: boolean | null;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  badges?: string[] | null;
  product_reviews?: {
    id: string;
    rating?: number | null;
    comment?: string | null;
    image_url?: string | null;
    created_at?: string;
    profiles?: { full_name?: string | null } | null;
  }[];
}

interface StoreForYouTabProps {
  products: StoreTabProduct[];
  isStoreOpen: boolean;
  soldCountMap?: Record<string, number>;
  baseDeliveryFee?: number;
  merchant?: {
    category?: string | null;
    prep_time_minutes?: number | null;
    delivery_fee?: number | null;
    store_badges?: string[] | null;
  } | null;
  getQty: (productId: string) => number;
  onAddToCart: (product: StoreTabProduct) => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onSelectProduct: (product: StoreTabProduct) => void;
}

function PlateCutleryEmptyIllustration() {
  return (
    <svg
      width="124"
      height="96"
      viewBox="0 0 124 96"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="mx-auto"
    >
      {/* Bayangan bawah piring */}
      <ellipse cx="62" cy="82" rx="34" ry="4.5" fill="#E4E4E7" />

      {/* Garpu di kiri */}
      <path
        d="M27 21V34C27 37.3 29.7 40 33 40C36.3 40 39 37.3 39 34V21"
        stroke="#E60023"
        strokeWidth="3.2"
        strokeLinecap="round"
      />
      <path d="M33 21V39" stroke="#E60023" strokeWidth="3.2" strokeLinecap="round" />
      <path d="M33 40V68" stroke="#E60023" strokeWidth="4.2" strokeLinecap="round" />

      {/* Piring di tengah */}
      <circle
        cx="62"
        cy="45"
        r="24"
        fill="#FFFBEB"
        stroke="#F59E0B"
        strokeWidth="3.5"
      />
      <circle
        cx="62"
        cy="45"
        r="15.5"
        fill="#FFFFFF"
        stroke="#F59E0B"
        strokeWidth="2"
      />
      {/* Aksen kilau kecil di dalam piring */}
      <circle cx="55" cy="40" r="1.4" fill="#F59E0B" />
      <circle cx="52" cy="44" r="1" fill="#F59E0B" />

      {/* Sendok di kanan */}
      <ellipse cx="91" cy="29" rx="5.5" ry="8.5" fill="#E60023" />
      <path d="M91 37V68" stroke="#E60023" strokeWidth="4.2" strokeLinecap="round" />
    </svg>
  );
}

export default function StoreForYouTab({
  products,
  isStoreOpen,
  soldCountMap = {},
  baseDeliveryFee = 8000,
  merchant,
  getQty,
  onAddToCart,
  onUpdateQty,
  onSelectProduct,
}: StoreForYouTabProps) {
  return (
    <div className="p-3.5 sm:p-5 space-y-3.5">
      {products.length === 0 ? (
        <div className="py-16 px-6 flex flex-col items-center justify-center text-center space-y-3">
          <PlateCutleryEmptyIllustration />
          <p className="text-xs sm:text-sm text-zinc-500 max-w-xs leading-relaxed">
            Belum ada item di sini. Lihat menu untuk menemukan item yang tersedia.
          </p>
        </div>
      ) : (
        <>
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F1F1F]">
            Kamu Mungkin Suka ({products.length})
          </h2>

          <div className="grid grid-cols-2 gap-3 sm:gap-3.5">
            {products.map((item) => {
              const isAvailable = item.is_available ?? true;
              const canOrder = isAvailable && isStoreOpen;
              const qty = getQty(item.id);
              const soldCount = soldCountMap[item.id] || 0;

              const reviews = item.product_reviews || [];
              const reviewCount = reviews.length;
              const avgItemRating =
                reviewCount > 0
                  ? (
                      reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewCount
                    ).toFixed(1)
                  : 'Baru';

              const effectiveDeliveryFee =
                item.delivery_fee !== null && item.delivery_fee !== undefined
                  ? Number(item.delivery_fee)
                  : merchant?.delivery_fee !== null && merchant?.delivery_fee !== undefined
                  ? Number(merchant.delivery_fee)
                  : baseDeliveryFee;

              const prepMin =
                item.prep_time_minutes !== null && item.prep_time_minutes !== undefined
                  ? Number(item.prep_time_minutes)
                  : Number(merchant?.prep_time_minutes || 10);
              const estLabel = `${prepMin}–${prepMin + 10} min`;

              const productCategories: string[] =
                Array.isArray(item.categories) && item.categories.length > 0
                  ? item.categories
                  : item.category
                  ? [item.category]
                  : merchant?.category
                  ? [merchant.category]
                  : [];

              const displayBadges: string[] = Array.isArray(item.badges)
                ? item.badges
                : Array.isArray(merchant?.store_badges)
                ? merchant.store_badges
                : item.price <= 20000
                ? ['Menu Murah', 'Promo hemat']
                : ['Promo hemat'];

              return (
                <div
                  key={item.id}
                  onClick={() => onSelectProduct(item)}
                  className={`bg-white rounded-2xl border border-zinc-200/80 overflow-hidden flex flex-col justify-between shadow-2xs hover:shadow-sm transition cursor-pointer ${
                    !canOrder ? 'opacity-65' : ''
                  }`}
                >
                  <div>
                    <div className="relative aspect-square w-full bg-[#FFF5F6] overflow-hidden">
                      {item.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.image_url}
                          alt={item.name}
                          className={`w-full h-full object-cover ${
                            !canOrder ? 'grayscale opacity-50' : ''
                          }`}
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
                          <Utensils className="w-8 h-8" />
                        </div>
                      )}

                      <div
                        className={`absolute bottom-0 inset-x-0 text-white text-[10px] font-extrabold text-center py-1 leading-tight ${
                          canOrder ? 'bg-[#E60023]' : 'bg-zinc-600'
                        }`}
                      >
                        {canOrder
                          ? effectiveDeliveryFee === 0
                            ? 'Gratis Ongkir'
                            : 'Promo Ongkir'
                          : !isStoreOpen
                          ? 'Toko Tutup'
                          : 'Stok Habis'}
                      </div>
                    </div>

                    <div className="p-2.5 pb-1.5 space-y-1">
                      <h3 className="font-extrabold text-xs sm:text-[13px] text-[#1F1F1F] line-clamp-1 leading-snug uppercase">
                        {item.name}
                      </h3>

                      <div className="flex flex-wrap items-center gap-x-1 gap-y-0.5 text-[10px] sm:text-[11px] text-zinc-500">
                        <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F1F1F]">
                          <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                          {avgItemRating}
                        </span>
                        {reviewCount > 0 && <span>({reviewCount})</span>}
                        <span>•</span>
                        <span className="inline-flex items-center gap-0.5 font-semibold text-zinc-600">
                          <ShoppingBag className="w-2.5 h-2.5 text-[#2ECC71]" />
                          {soldCount > 0 ? `${soldCount} terjual` : 'Baru rilis'}
                        </span>
                      </div>

                      <p className="text-[10px] text-zinc-500 line-clamp-1">
                        {effectiveDeliveryFee === 0
                          ? 'Gratis Ongkir'
                          : `Ongkir ${(effectiveDeliveryFee / 1000).toFixed(0)}rb`}{' '}
                        • {estLabel}
                        {productCategories.length > 0 ? ` • ${productCategories.join(', ')}` : ''}
                      </p>

                      {item.description && (
                        <p className="text-[10px] text-zinc-400 line-clamp-1">{item.description}</p>
                      )}

                      {displayBadges.length > 0 && (
                        <div className="pt-0.5 flex flex-wrap items-center gap-1">
                          {displayBadges.map((badge, idx) => (
                            <span
                              key={badge}
                              className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded-md text-[9px] font-extrabold ${
                                idx === 0
                                  ? 'bg-[#2ECC71]/15 text-emerald-700'
                                  : 'bg-[#FFF5F6] text-[#E60023] border border-[#E60023]/15'
                              }`}
                            >
                              {idx === 0 ? (
                                <Flame className="w-2.5 h-2.5 text-[#2ECC71]" />
                              ) : idx === 1 ? (
                                <CreditCard className="w-2.5 h-2.5" />
                              ) : (
                                <Tag className="w-2.5 h-2.5" />
                              )}
                              {badge}
                            </span>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>

                  <div
                    onClick={(e) => e.stopPropagation()}
                    className="px-2.5 pb-2.5 pt-1.5 flex items-center justify-between gap-1.5 border-t border-zinc-100/80 mt-1"
                  >
                    <p className="text-xs sm:text-sm font-extrabold text-[#E60023]">
                      Rp{item.price.toLocaleString('id-ID')}
                    </p>

                    {canOrder && (
                      <div className="relative flex items-center gap-1">
                        {qty > 0 && (
                          <button
                            type="button"
                            onClick={() => onUpdateQty(item.id, -1)}
                            aria-label={`Kurangi ${item.name}`}
                            className="w-6 h-6 rounded-md border border-[#E60023] text-[#E60023] hover:bg-[#FFF5F6] flex items-center justify-center cursor-pointer transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                        )}

                        <button
                          type="button"
                          onClick={() => onAddToCart(item)}
                          aria-label={`Tambah ${item.name}`}
                          className="relative w-7 h-7 rounded-md bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center shadow-2xs cursor-pointer transition"
                        >
                          <Plus className="w-4 h-4 stroke-[2.5]" />
                          {qty > 0 && (
                            <span className="-top-2 -right-2 absolute min-w-[16px] h-4 px-1 rounded-full bg-white border border-[#E60023] text-[#E60023] text-[9px] font-extrabold flex items-center justify-center shadow-2xs">
                              {qty}
                            </span>
                          )}
                        </button>
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}