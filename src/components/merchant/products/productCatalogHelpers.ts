/* eslint-disable @typescript-eslint/no-explicit-any */
import {
  Tag,
  Clock,
  Flame,
  Award,
  Zap,
  TrendingUp,
  BadgePercent,
  Coffee,
  Soup,
  Cookie,
  Utensils,
  UtensilsCrossed,
} from 'lucide-react';

export const BADGE_STYLES: Record<
  string,
  {
    activeClass: string;
    idleClass: string;
    pillClass: string;
    icon: any;
  }
> = {
  'Menu Murah': {
    activeClass: 'bg-[#2ECC71] text-white border-[#2ECC71] shadow-xs',
    idleClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    pillClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    icon: BadgePercent,
  },
  'Promo hemat': {
    activeClass: 'bg-[#E60023] text-white border-[#E60023] shadow-xs',
    idleClass: 'bg-rose-50 text-[#E60023] border-rose-200 hover:bg-rose-100',
    pillClass: 'bg-rose-50 text-[#E60023] border border-rose-200',
    icon: Flame,
  },
  Terlaris: {
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    idleClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    pillClass: 'bg-amber-50 text-amber-700 border border-amber-200',
    icon: TrendingUp,
  },
  'Porsi Jumbo': {
    activeClass: 'bg-orange-500 text-white border-orange-500 shadow-xs',
    idleClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
    pillClass: 'bg-orange-50 text-orange-700 border border-orange-200',
    icon: UtensilsCrossed,
  },
  'Siap Cepat': {
    activeClass: 'bg-sky-500 text-white border-sky-500 shadow-xs',
    idleClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    pillClass: 'bg-sky-50 text-sky-700 border border-sky-200',
    icon: Zap,
  },
  'Best Seller': {
    activeClass: 'bg-violet-600 text-white border-violet-600 shadow-xs',
    idleClass: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
    pillClass: 'bg-violet-50 text-violet-700 border border-violet-200',
    icon: Award,
  },
};

export const AVAILABLE_BADGES = Object.keys(BADGE_STYLES);

export const CATEGORY_PALETTES = [
  {
    active: 'bg-[#E60023] text-white border-[#E60023] shadow-xs',
    idle: 'bg-rose-50/70 text-[#E60023] border-rose-200 hover:bg-rose-100',
    pill: 'bg-rose-50 text-[#E60023] border border-rose-200',
    iconColor: 'text-[#E60023]',
  },
  {
    active: 'bg-orange-500 text-white border-orange-500 shadow-xs',
    idle: 'bg-orange-50/70 text-orange-700 border-orange-200 hover:bg-orange-100',
    pill: 'bg-orange-50 text-orange-700 border border-orange-200',
    iconColor: 'text-orange-500',
  },
  {
    active: 'bg-sky-500 text-white border-sky-500 shadow-xs',
    idle: 'bg-sky-50/70 text-sky-700 border-sky-200 hover:bg-sky-100',
    pill: 'bg-sky-50 text-sky-700 border border-sky-200',
    iconColor: 'text-sky-500',
  },
  {
    active: 'bg-violet-600 text-white border-violet-600 shadow-xs',
    idle: 'bg-violet-50/70 text-violet-700 border-violet-200 hover:bg-violet-100',
    pill: 'bg-violet-50 text-violet-700 border border-violet-200',
    iconColor: 'text-violet-600',
  },
  {
    active: 'bg-[#2ECC71] text-white border-[#2ECC71] shadow-xs',
    idle: 'bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    iconColor: 'text-emerald-600',
  },
  {
    active: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    idle: 'bg-amber-50/70 text-amber-700 border-amber-200 hover:bg-amber-100',
    pill: 'bg-amber-50 text-amber-700 border border-amber-200',
    iconColor: 'text-amber-500',
  },
];

export interface MerchantProductDefaults {
  prepTime: number;
  deliveryFee: number | null;
  badges: string[];
}

export function getCategoryStyle(cat: string, index: number) {
  const palette = CATEGORY_PALETTES[index % CATEGORY_PALETTES.length];
  const lower = cat.toLowerCase();
  let Icon = Tag;
  if (
    lower.includes('minum') ||
    lower.includes('kopi') ||
    lower.includes('es') ||
    lower.includes('jus')
  ) {
    Icon = Coffee;
  } else if (
    lower.includes('seblak') ||
    lower.includes('kuah') ||
    lower.includes('pedas') ||
    lower.includes('mie')
  ) {
    Icon = Soup;
  } else if (
    lower.includes('cemil') ||
    lower.includes('snack') ||
    lower.includes('kue') ||
    lower.includes('goreng')
  ) {
    Icon = Cookie;
  } else if (
    lower.includes('makan') ||
    lower.includes('nasi') ||
    lower.includes('berat') ||
    lower.includes('ayam')
  ) {
    Icon = Utensils;
  }
  return { ...palette, Icon };
}

export function getProductCategoriesList(product: any): string[] {
  if (Array.isArray(product.categories) && product.categories.length > 0) {
    return product.categories;
  }
  if (product.category && typeof product.category === 'string') {
    return [product.category];
  }
  return [];
}

export function getRatingInfo(product: any) {
  const reviews = product.product_reviews || [];
  if (reviews.length === 0) {
    return { avg: '0.0', count: 0, reviews: [], breakdown: [0, 0, 0, 0, 0] };
  }
  const total = reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0);
  const breakdown = [5, 4, 3, 2, 1].map(
    (star) => reviews.filter((r: any) => r.rating === star).length
  );
  return {
    avg: (total / reviews.length).toFixed(1),
    count: reviews.length,
    breakdown,
    reviews: [...reviews].sort(
      (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    ),
  };
}

export function getEffectiveProductMeta(
  p: any,
  merchantDefaults: MerchantProductDefaults,
  soldCountMap: Record<string, number>
) {
  const prep =
    p.prep_time_minutes !== null && p.prep_time_minutes !== undefined
      ? Number(p.prep_time_minutes)
      : merchantDefaults.prepTime;

  const fee =
    p.delivery_fee !== null && p.delivery_fee !== undefined
      ? Number(p.delivery_fee)
      : merchantDefaults.deliveryFee;

  const badges: string[] = Array.isArray(p.badges) ? p.badges : merchantDefaults.badges;
  const sold = soldCountMap[p.id] || 0;
  const categories = getProductCategoriesList(p);

  return { prep, fee, badges, sold, categories };
}

export { Clock };