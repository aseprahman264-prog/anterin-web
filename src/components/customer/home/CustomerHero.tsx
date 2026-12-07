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
  LogIn,
  ChevronRight,
  ChevronLeft,
  ChevronDown,
  ArrowUp,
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
  locationLabel,
  searchQuery,
  onSearchChange,
  onQuickActionClick,
}: CustomerHeroProps) {
  const [currentIdx, setCurrentIdx] = useState(0);
  const [showStickyHeader, setShowStickyHeader] = useState(false);

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  useEffect(() => {
    const handleScroll = () => {
      setShowStickyHeader(window.scrollY > 170);
    };
    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const activeBanner =
    banners.length > 0 ? banners[currentIdx % banners.length] : null;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <section className="relative bg-transparent">
      {/* STICKY TOP BAR TERSEMBUNYI: MUNCUL SAAT DI-SCROLL KE BAWAH */}
      <div
        className={`fixed top-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-sm transition-all duration-300 ${
          showStickyHeader
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6 pt-2.5 pb-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 min-w-0">
              <button
                type="button"
                onClick={scrollToTop}
                title="Kembali ke atas"
                className="w-8 h-8 rounded-full hover:bg-zinc-100 text-[#1F1F1F] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <ArrowUp className="w-4 h-4" />
              </button>

              <Link href="/profile" className="min-w-0 block">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-zinc-400 leading-none">
                  ANTAR SEKARANG
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                    {locationLabel || 'Cihamerang'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                </div>
              </Link>
            </div>

            {!user && (
              <Link
                href="/auth"
                className="px-3 py-1 rounded-full bg-[#FFF5F6] text-[#E60023] border border-rose-200 text-xs font-extrabold flex items-center gap-1 shrink-0"
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk</span>
              </Link>
            )}
          </div>

          <div className="bg-zinc-100/90 focus-within:bg-white focus-within:ring-2 focus-within:ring-[#E60023]/20 border border-zinc-200/70 focus-within:border-[#E60023] rounded-full flex items-center px-3.5 py-2 gap-2 transition">
            <Search className="w-4 h-4 text-zinc-500 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="Kamu pesan apa nih?"
              className="w-full bg-transparent text-xs sm:text-sm text-[#1F1F1F] placeholder:text-zinc-400 font-medium focus:outline-none"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => onSearchChange('')}
                className="text-[11px] font-extrabold text-[#E60023] px-2 py-0.5 rounded-full bg-[#FFF5F6] cursor-pointer shrink-0"
              >
                Hapus
              </button>
            )}
          </div>
        </div>
      </div>

      {/* BANNER UTAMA */}
      <div className="max-w-3xl mx-auto pt-2.5 px-3 sm:pt-3 sm:px-6">
        <div
          className={`relative rounded-2xl sm:rounded-3xl overflow-hidden shadow-sm border border-zinc-200/80 ${
            loadingBanners || activeBanner
              ? 'w-full aspect-[21/9] bg-[#FFF5F6]'
              : 'min-h-[215px] sm:h-[265px] bg-gradient-to-br from-[#FFF5F6] via-white to-emerald-50/70 text-[#1F1F1F]'
          }`}
        >
          {/* Top Bar Melayang di Atas Banner (Hanya Lokasi & Tombol Masuk jika belum login) */}
          <div className="absolute top-2.5 inset-x-2.5 sm:top-4 sm:inset-x-4 z-20 flex items-center justify-between gap-2">
            <Link
              href="/profile"
              className="inline-flex items-center gap-1 sm:gap-1.5 px-2.5 py-1 sm:px-3 sm:py-1.5 rounded-full bg-white/95 hover:bg-white backdrop-blur-xs text-[#1F1F1F] border border-zinc-200/80 text-[11px] sm:text-xs font-extrabold max-w-[185px] sm:max-w-xs shadow-sm transition"
            >
              <MapPin className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E60023] shrink-0" />
              <span className="truncate">{locationLabel || 'Cihamerang'}</span>
            </Link>

            {!user && (
              <Link
                href="/auth"
                className="px-3 py-1 sm:px-3.5 sm:py-1.5 rounded-full bg-white hover:bg-[#FFF5F6] text-[#1F1F1F] border border-zinc-200/80 text-[11px] sm:text-xs font-extrabold flex items-center gap-1 shadow-sm transition shrink-0"
              >
                <LogIn className="w-3 h-3 sm:w-3.5 sm:h-3.5 text-[#E60023]" />
                <span>Masuk</span>
              </Link>
            )}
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
        <div className="bg-white rounded-full shadow-md shadow-zinc-900/5 border border-zinc-200/90 focus-within:border-[#E60023] flex items-center px-4 py-2.5 sm:py-3 gap-2.5 transition">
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

      {/* BARIS 5 QUICK ACTIONS: LEBIH BESAR & GESER KE SAMPING TANPA SCROLLBAR */}
      <div className="max-w-3xl mx-auto mt-3.5 bg-zinc-50/70 border-y border-zinc-200/70">
        <div className="flex sm:grid sm:grid-cols-5 items-center gap-3 sm:gap-2 overflow-x-auto px-4 sm:px-6 pt-3.5 pb-3 [&::-webkit-scrollbar]:hidden [-ms-overflow-style:none] [scrollbar-width:none]">
          {QUICK_ACTIONS.map((item) => {
            const Icon = item.icon;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onQuickActionClick(item.id)}
                className="relative flex flex-col items-center justify-center min-w-[84px] sm:min-w-0 py-1 px-1.5 shrink-0 bg-transparent border-none shadow-none outline-none focus:outline-none active:scale-95 transition cursor-pointer"
              >
                <div className="relative flex items-center justify-center">
                  <Icon className={`w-6 h-6 ${item.iconColor}`} />
                  {item.badge && (
                    <span className="-top-2.5 -right-5.5 absolute px-1.5 py-0.5 rounded-full bg-[#2ECC71] text-white text-[9px] font-extrabold leading-none shadow-2xs">
                      {item.badge}
                    </span>
                  )}
                </div>
                <span className="mt-1.5 text-xs font-bold text-[#1F1F1F] leading-tight whitespace-nowrap text-center">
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