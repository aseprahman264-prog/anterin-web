'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  Search,
  MapPin,
  Navigation,
  Bike,
  Users,
  BadgePercent,
  Utensils,
  Receipt,
  User,
  LogOut,
  LogIn,
  ChevronRight,
  ChevronLeft,
} from 'lucide-react';

export interface HeroBannerItem {
  id: string;
  image_url: string;
  title?: string;
  subtitle?: string;
  show_text?: boolean;
}

interface CustomerHeroProps {
  appName: string;
  logoUrl: string | null;
  tagline: string;
  banners?: HeroBannerItem[];
  loadingBanners?: boolean;
  user: SupabaseUser | null;
  avatarUrl?: string | null;
  locationLabel: string;
  ordersCount: number;
  onToggleOrders: () => void;
  onLogout: () => void;
  searchQuery: string;
  onSearchChange: (val: string) => void;
  onQuickActionClick: (actionId: string) => void;
}

const DEFAULT_HERO_FOOD =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=85';

const QUICK_ACTIONS = [
  {
    id: 'nearest',
    label: 'Resto Terdekat',
    badge: null,
    icon: Navigation,
    iconColor: 'text-[#E60023]',
  },
  {
    id: 'cheap_delivery',
    label: 'Ongkir Murah',
    badge: null,
    icon: Bike,
    iconColor: 'text-[#2ECC71]',
  },
  {
    id: 'under_20k',
    label: 'Menu Hemat',
    badge: '-50%',
    icon: Users,
    iconColor: 'text-[#E60023]',
  },
  {
    id: 'top_rated',
    label: 'Serba Promo',
    badge: null,
    icon: BadgePercent,
    iconColor: 'text-[#2ECC71]',
  },
  {
    id: 'open_now',
    label: 'Resto Buka',
    badge: null,
    icon: Utensils,
    iconColor: 'text-[#E60023]',
  },
];

export default function CustomerHero({
  appName,
  logoUrl,
  tagline,
  banners = [],
  loadingBanners = false,
  user,
  avatarUrl,
  locationLabel,
  ordersCount,
  onToggleOrders,
  onLogout,
  searchQuery,
  onSearchChange,
  onQuickActionClick,
}: CustomerHeroProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const activeBanner =
    banners.length > 0 ? banners[currentIdx % banners.length] : null;

  return (
    <section className="relative bg-transparent">
      <div className="max-w-3xl mx-auto pt-2.5 px-3 sm:pt-3 sm:px-6">
        <div
          className={`relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm border border-zinc-200/80 ${
            loadingBanners || activeBanner
              ? 'w-full aspect-[16/9] sm:aspect-[21/9] bg-[#FFF5F6]'
              : 'min-h-[215px] sm:h-[265px] bg-gradient-to-br from-[#FFF5F6] via-white to-emerald-50/70 text-[#1F1F1F]'
          }`}
        >
          {/* Top Bar Melayang di Atas Banner */}
          <div className="absolute top-2.5 inset-x-2.5 sm:top-4 sm:inset-x-4 z-20 flex items-center justify-between gap-2">
            <div className="flex items-center gap-1.5 sm:gap-2 min-w-0">
              <Link
                href="/profile"
                className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-xs text-[#1F1F1F] border border-zinc-200/80 text-[11px] sm:text-xs font-extrabold max-w-[175px] sm:max-w-xs shadow-sm transition"
              >
                <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E60023] shrink-0" />
                <span className="truncate">{locationLabel || 'Cihamerang'}</span>
              </Link>
            </div>

            <div className="flex items-center gap-1.5 sm:gap-2 shrink-0">
              {user ? (
                <>
                  <button
                    type="button"
                    onClick={onToggleOrders}
                    title="Pesanan Saya"
                    className="relative w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 text-[#1F1F1F] hover:bg-white border border-zinc-200/80 flex items-center justify-center shadow-sm cursor-pointer transition"
                  >
                    <Receipt className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#E60023]" />
                    {ordersCount > 0 && (
                      <span className="absolute -top-1 -right-1 min-w-[15px] h-[15px] px-1 rounded-full bg-[#2ECC71] text-white text-[9px] font-extrabold flex items-center justify-center shadow-xs">
                        {ordersCount}
                      </span>
                    )}
                  </button>

                  <Link
                    href="/profile"
                    title="Profil Saya"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white text-[#1F1F1F] flex items-center justify-center shadow-sm overflow-hidden border-2 border-white"
                  >
                    {avatarUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img src={avatarUrl} alt="Profil" className="w-full h-full object-cover" />
                    ) : (
                      <User className="w-3.5 h-3.5 sm:w-4 sm:h-4 text-[#1F1F1F]" />
                    )}
                  </Link>

                  <button
                    type="button"
                    onClick={onLogout}
                    title="Keluar"
                    className="w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-[#FFF5F6] text-[#E60023] border border-zinc-200/80 flex items-center justify-center shadow-sm cursor-pointer transition"
                  >
                    <LogOut className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                  </button>
                </>
              ) : (
                <Link
                  href="/auth"
                  className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white hover:bg-[#FFF5F6] text-[#1F1F1F] border border-zinc-200/80 text-[11px] sm:text-xs font-extrabold flex items-center gap-1 shadow-sm transition"
                >
                  <LogIn className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E60023]" />
                  <span>Masuk</span>
                </Link>
              )}
            </div>
          </div>

          {/* 1. SAAT LOADING: SKELETON */}
          {loadingBanners ? (
            <div className="w-full h-full bg-[#FFF5F6] animate-pulse" />
          ) : activeBanner ? (
            /* 2. BANNER DARI ADMIN */
            <div className="relative w-full h-full bg-[#FFF5F6] select-none">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={activeBanner.image_url}
                alt={activeBanner.title || 'Banner Promo'}
                className="w-full h-full object-cover object-center"
              />

              {activeBanner.show_text && (activeBanner.title || activeBanner.subtitle) && (
                <div className="absolute inset-0 bg-gradient-to-r from-[#1F1F1F]/75 via-[#1F1F1F]/35 to-transparent flex flex-col justify-center px-4 sm:px-8 pt-6 text-white">
                  <div className="max-w-[65%] space-y-0.5 sm:space-y-1">
                    <span className="text-[9px] sm:text-xs font-extrabold uppercase tracking-wider text-[#2ECC71]">
                      {appName} Spesial
                    </span>
                    {activeBanner.title && (
                      <h2 className="text-sm sm:text-3xl font-black uppercase leading-tight drop-shadow">
                        {activeBanner.title}
                      </h2>
                    )}
                    {activeBanner.subtitle && (
                      <div className="inline-flex items-center gap-1 text-[10px] sm:text-sm font-bold text-white/95">
                        <span>{activeBanner.subtitle}</span>
                        <span className="w-3.5 h-3.5 sm:w-4 sm:h-4 rounded-full bg-[#2ECC71] text-white inline-flex items-center justify-center">
                          <ChevronRight className="w-2.5 h-2.5 sm:w-3 sm:h-3 stroke-[3]" />
                        </span>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {banners.length > 1 && (
                <>
                  <button
                    type="button"
                    onClick={() =>
                      setCurrentIdx((prev) => (prev - 1 + banners.length) % banners.length)
                    }
                    aria-label="Banner Sebelumnya"
                    className="absolute left-2 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/90 hover:bg-white text-[#1F1F1F] border border-zinc-200/80 flex items-center justify-center shadow-sm cursor-pointer transition"
                  >
                    <ChevronLeft className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setCurrentIdx((prev) => (prev + 1) % banners.length)}
                    aria-label="Banner Berikutnya"
                    className="absolute right-2 top-1/2 -translate-y-1/2 z-20 w-6 h-6 sm:w-7 sm:h-7 rounded-full bg-white/90 hover:bg-white text-[#1F1F1F] border border-zinc-200/80 flex items-center justify-center shadow-sm cursor-pointer transition"
                  >
                    <ChevronRight className="w-3.5 h-3.5 sm:w-4 sm:h-4" />
                  </button>

                  <div className="absolute bottom-2.5 sm:bottom-5 right-3 sm:right-4 z-20 flex items-center gap-1.5">
                    {banners.map((_, idx) => (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => setCurrentIdx(idx)}
                        className={`h-1.5 rounded-full transition-all cursor-pointer ${
                          currentIdx % banners.length === idx
                            ? 'w-4 sm:w-5 bg-[#E60023] shadow'
                            : 'w-1.5 bg-white/85'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </div>
          ) : (
            /* 3. FALLBACK CERAH JIKA BELUM ADA BANNER AKTIF */
            <div className="relative w-full h-full pt-13 pb-8 px-4 sm:px-8 flex items-center overflow-hidden">
              <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
              <div className="absolute -right-12 -bottom-16 w-72 h-56 rounded-tl-[90px] bg-gradient-to-br from-[#E60023]/10 via-[#2ECC71]/15 to-transparent pointer-events-none" />
              <div className="relative z-10 w-full flex items-center justify-between gap-3">
                <div className="space-y-1 max-w-[60%]">
                  <div className="flex items-center gap-1.5">
                    {logoUrl && (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={logoUrl}
                        alt={appName}
                        className="h-5 w-auto object-contain bg-white px-1.5 py-0.5 rounded border border-zinc-200/70"
                      />
                    )}
                    <span className="text-xs font-extrabold tracking-tight text-[#E60023]">
                      {appName} Spesial
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-3xl font-black leading-tight uppercase text-[#1F1F1F]">
                    BELI 1
                    <br />
                    GRATIS 1
                  </h2>
                  <p className="text-xs text-[#2ECC71] font-extrabold">{tagline}</p>
                </div>

                <div className="w-24 h-24 sm:w-32 sm:h-32 rounded-full overflow-hidden border-4 border-white ring-2 ring-[#2ECC71] shadow-md shrink-0">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={DEFAULT_HERO_FOOD}
                    alt="Promo"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* SEARCH BAR MELAYANG DI BAWAH BANNER */}
      <div className="max-w-3xl mx-auto px-4 sm:px-6 -mt-3.5 sm:-mt-5 relative z-20">
        <div className="bg-white rounded-full shadow-md shadow-zinc-900/5 border border-zinc-200/90 focus-within:border-[#E60023] flex items-center px-4 py-2 sm:py-2.5 gap-2.5 transition">
          <Search className="w-4 h-4 text-[#E60023] shrink-0" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => onSearchChange(e.target.value)}
            placeholder="Cari daging enak nan empuk atau menu favorit..."
            className="w-full bg-transparent text-xs sm:text-sm text-[#1F1F1F] placeholder:text-zinc-400 font-medium focus:outline-none"
          />
          {searchQuery ? (
            <button
              type="button"
              onClick={() => onSearchChange('')}
              className="text-[11px] font-extrabold text-[#E60023] px-2.5 py-0.5 rounded-full bg-[#FFF5F6] cursor-pointer shrink-0"
            >
              Hapus
            </button>
          ) : (
            <Utensils className="w-4 h-4 text-[#2ECC71] shrink-0" />
          )}
        </div>
      </div>

      {/* BARIS 5 QUICK ACTIONS: PERSIS SEPERTI BAR KATEGORI HALAMAN DETAIL TOKO */}
      <div className="max-w-3xl mx-auto mt-3.5 px-3.5 sm:px-6 py-2.5 bg-zinc-50/60 border-y border-zinc-200/70">
        <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickActionClick(item.id)}
                className="relative flex flex-col items-center justify-center py-1 px-1 bg-transparent border-none shadow-none outline-none focus:outline-none cursor-pointer"
              >
                <div className="relative flex items-center justify-center">
                  <Icon className={`w-4 h-4 sm:w-5 sm:h-5 ${item.iconColor}`} />
                  {item.badge && (
                    <span className="-top-2 -right-4.5 absolute px-1.5 py-0.5 rounded-full bg-[#2ECC71] text-white text-[8px] font-extrabold leading-none">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-1 text-[10px] sm:text-[11px] font-semibold text-zinc-600 leading-tight line-clamp-1 text-center">
                  {item.label}
                </span>
              </button>
            );
          })}
        </div>
      </div>
    </section>
  );
}