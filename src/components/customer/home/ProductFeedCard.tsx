'use client';

import { useRouter } from 'next/navigation';
import {
  Star,
  Utensils,
  User,
  Flame,
  CreditCard,
  ShoppingBag,
  Tag,
  Zap,
  BadgePercent,
  Sparkles,
  Award,
  ThumbsUp,
} from 'lucide-react';

interface ProductReview {
  id?: string;
  rating?: number;
  comment?: string | null;
  created_at?: string;
}

interface FeedCardProduct {
  id: string;
  merchant_id?: string;
  name: string;
  price: number;
  image_url?: string | null;
  category?: string | null;
  categories?: string[] | null;
  is_available?: boolean | null;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  badges?: string[] | null;
  product_reviews?: ProductReview[];
  merchants?: {
    id?: string;
    store_name?: string;
    category?: string | null;
    is_open?: boolean;
    prep_time_minutes?: number | null;
    delivery_fee?: number | null;
    store_badges?: string[] | null;
  } | null;
}

export function getProductRatingInfo(product: FeedCardProduct) {
  const reviews = product.product_reviews || [];
  if (reviews.length === 0) {
    return { avg: '4.8', avgNum: 4.8, count: 0, reviews: [], breakdown: [0, 0, 0, 0, 0] };
  }
  const total = reviews.reduce((sum: number, r) => sum + (r.rating || 0), 0);
  const avgNum = total / reviews.length;
  const breakdown = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((r) => r.rating === star).length
  );
  return {
    avg: avgNum.toFixed(1),
    avgNum,
    count: reviews.length,
    breakdown,
    reviews: [...reviews].sort(
      (a, b) =>
        new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    ),
  };
}

const BADGE_PALETTE = [
  {
    key: 'emerald',
    cardClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
    Icon: Flame,
    iconClass: 'text-emerald-600',
  },
  {
    key: 'rose',
    cardClass: 'bg-rose-50 text-rose-700 border-rose-200',
    Icon: CreditCard,
    iconClass: 'text-rose-600',
  },
  {
    key: 'amber',
    cardClass: 'bg-amber-50 text-amber-800 border-amber-200',
    Icon: Zap,
    iconClass: 'text-amber-600',
  },
  {
    key: 'sky',
    cardClass: 'bg-sky-50 text-sky-700 border-sky-200',
    Icon: BadgePercent,
    iconClass: 'text-sky-600',
  },
  {
    key: 'violet',
    cardClass: 'bg-violet-50 text-violet-700 border-violet-200',
    Icon: Sparkles,
    iconClass: 'text-violet-600',
  },
  {
    key: 'orange',
    cardClass: 'bg-orange-50 text-orange-700 border-orange-200',
    Icon: Award,
    iconClass: 'text-orange-600',
  },
  {
    key: 'teal',
    cardClass: 'bg-teal-50 text-teal-700 border-teal-200',
    Icon: ThumbsUp,
    iconClass: 'text-teal-600',
  },
  {
    key: 'fuchsia',
    cardClass: 'bg-fuchsia-50 text-fuchsia-700 border-fuchsia-200',
    Icon: Tag,
    iconClass: 'text-fuchsia-600',
  },
];

function getUniqueBadgesWithColors(badges: string[]) {
  const usedKeys = new Set<string>();

  return badges.map((badge, idx) => {
    const lower = badge.toLowerCase();
    let preferredKey: string | null = null;

    if (lower.includes('laris') || lower.includes('best')) preferredKey = 'emerald';
    else if (lower.includes('murah')) preferredKey = 'rose';
    else if (lower.includes('cepat') || lower.includes('siap') || lower.includes('kilat'))
      preferredKey = 'amber';
    else if (lower.includes('promo') || lower.includes('hemat') || lower.includes('diskon'))
      preferredKey = 'sky';
    else if (lower.includes('baru') || lower.includes('spesial')) preferredKey = 'violet';

    let chosen = preferredKey
      ? BADGE_PALETTE.find((p) => p.key === preferredKey && !usedKeys.has(p.key))
      : undefined;

    if (!chosen) {
      chosen =
        BADGE_PALETTE.find((p) => !usedKeys.has(p.key)) ||
        BADGE_PALETTE[idx % BADGE_PALETTE.length];
    }

    usedKeys.add(chosen.key);
    return { badge, ...chosen };
  });
}

interface ProductFeedCardProps {
  product: FeedCardProduct;
  baseDeliveryFee: number;
  soldCount?: number;
}

export default function ProductFeedCard({
  product,
  baseDeliveryFee,
  soldCount = 0,
}: ProductFeedCardProps) {
  const router = useRouter();
  const isAvailable = product.is_available ?? true;
  const isStoreOpen = product.merchants?.is_open ?? true;
  const canOrder = isAvailable && isStoreOpen;
  const info = getProductRatingInfo(product);
  const topComment = info.reviews.find((r) => r.comment && r.comment.trim().length > 0);

  const effectiveDeliveryFee =
    product.delivery_fee !== null && product.delivery_fee !== undefined
      ? Number(product.delivery_fee)
      : product.merchants?.delivery_fee !== null && product.merchants?.delivery_fee !== undefined
      ? Number(product.merchants.delivery_fee)
      : baseDeliveryFee;

  const prepMin =
    product.prep_time_minutes !== null && product.prep_time_minutes !== undefined
      ? Number(product.prep_time_minutes)
      : Number(product.merchants?.prep_time_minutes || 15);
  const estLabel = `${prepMin}–${prepMin + 10} min`;

  const rawBadges: string[] = Array.isArray(product.badges)
    ? product.badges
    : Array.isArray(product.merchants?.store_badges)
    ? product.merchants.store_badges
    : product.price <= 20000
    ? ['Menu Murah', 'Promo hemat']
    : ['Promo hemat'];

  const coloredBadges = getUniqueBadgesWithColors(rawBadges);

  const productCategories: string[] =
    Array.isArray(product.categories) && product.categories.length > 0
      ? product.categories
      : product.category
      ? [product.category]
      : product.merchants?.category
      ? [product.merchants.category]
      : [];

  const handleOpenStorePage = () => {
    const merchantId = product.merchant_id || product.merchants?.id;
    if (merchantId) {
      router.push(`/store/${merchantId}?product=${product.id}`);
    }
  };

  return (
    <div
      onClick={handleOpenStorePage}
      className={`bg-white/95 rounded-2xl p-3 mb-2.5 border border-zinc-200/80 hover:border-[#E60023]/35 shadow-2xs hover:shadow-sm transition cursor-pointer ${
        !canOrder ? 'opacity-65' : ''
      }`}
    >
      <div className="flex gap-3 items-start">
        <div className="relative w-[88px] h-[88px] sm:w-[104px] sm:h-[104px] rounded-2xl bg-[#FFF5F6] overflow-hidden shrink-0 border border-zinc-200/70">
          {product.image_url ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${!canOrder ? 'grayscale' : ''}`}
            />
          ) : (
            <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
              <Utensils className="w-7 h-7" />
            </div>
          )}

          <div
            className={`absolute bottom-0 inset-x-0 text-white text-[9px] font-extrabold text-center py-0.5 leading-tight ${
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

        <div className="flex-1 min-w-0">
          <h3 className="font-extrabold text-[14px] sm:text-[15px] text-[#1F1F1F] leading-snug line-clamp-1">
            {product.name}
          </h3>

          <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-zinc-500 mt-0.5">
            <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F1F1F]">
              <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
              {info.count > 0 ? info.avg : 'Baru'}
            </span>
            {info.count > 0 && <span>({info.count})</span>}
            <span>•</span>
            <span className="inline-flex items-center gap-1 font-semibold text-zinc-600">
              <ShoppingBag className="w-3 h-3 text-[#2ECC71]" />
              {soldCount > 0 ? `${soldCount} terjual` : 'Baru rilis'}
            </span>
            <span>•</span>
            <span className="font-extrabold text-[#E60023]">
              Rp {product.price.toLocaleString('id-ID')}
            </span>
          </div>

          <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
            {effectiveDeliveryFee === 0
              ? 'Gratis Ongkir'
              : `Ongkir ${(effectiveDeliveryFee / 1000).toFixed(0)}rb`}{' '}
            • {estLabel}
            {productCategories.length > 0 ? ` • ${productCategories.join(', ')}` : ''}
          </p>

          {coloredBadges.length > 0 && (
            <div
              onClick={(e) => e.stopPropagation()}
              className="no-scrollbar mt-2 flex items-center gap-1.5 overflow-x-auto flex-nowrap"
            >
              {coloredBadges.map(({ badge, cardClass, Icon, iconClass }) => (
                <span
                  key={badge}
                  className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md border text-[10px] font-extrabold whitespace-nowrap shrink-0 ${cardClass}`}
                >
                  <Icon className={`w-2.5 h-2.5 shrink-0 ${iconClass}`} />
                  {badge}
                </span>
              ))}
            </div>
          )}
        </div>
      </div>

      {topComment && (
        <div className="mt-2.5 px-2.5 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200/60 flex items-center gap-2 text-[11px] text-zinc-600">
          <span className="w-4 h-4 rounded-full bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
            <User className="w-2.5 h-2.5" />
          </span>
          <p className="truncate flex-1">&ldquo;{topComment.comment}&rdquo;</p>
        </div>
      )}
    </div>
  );
}