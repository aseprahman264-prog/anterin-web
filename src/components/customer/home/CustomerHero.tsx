'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import type { User as SupabaseUser } from '@supabase/supabase-js';
import {
  Search,
  MapPin,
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

export interface QuickActionItem {
  id: string;
  action_key: string;
  top_label: string;
  bottom_label: string;
  badge?: string | null;
  image_url?: string | null;
}

interface CustomerHeroProps {
  appName: string;
  logoUrl: string | null;
  tagline: string;
  banners?: HeroBannerItem[];
  quickActions?: QuickActionItem[];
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
  onOpenAddressPicker?: () => void;
  middleSlot?: React.ReactNode;
  stickyExtra?: React.ReactNode;
  showStickyHeader?: boolean;
}

const DEFAULT_HERO_FOOD =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=85';

const FALLBACK_ICON_MAP: Record<string, string> = {
  nearest: '/icons/nearest.png',
  cheap_delivery: '/icons/cheap_delivery.png',
  under_20k: '/icons/under_20k.png',
  top_rated: '/icons/top_rated.png',
  open_now: '/icons/open_now.png',
};

const DEFAULT_QUICK_ACTIONS: QuickActionItem[] = [
  {
    id: 'default-1',
    action_key: 'nearest',
    top_label: 'Resto',
    bottom_label: 'Terdekat',
    badge: null,
    image_url: '/icons/nearest.png',
  },
  {
    id: 'default-2',
    action_key: 'cheap_delivery',
    top_label: 'Ongkir',
    bottom_label: 'MURAAAH',
    badge: null,
    image_url: '/icons/cheap_delivery.png',
  },
  {
    id: 'default-3',
    action_key: 'under_20k',
    top_label: 'Menu',
    bottom_label: 'Hemat',
    badge: '-50%',
    image_url: '/icons/under_20k.png',
  },
  {
    id: 'default-4',
    action_key: 'top_rated',
    top_label: 'Serba',
    bottom_label: 'Promo',
    badge: null,
    image_url: '/icons/top_rated.png',
  },
  {
    id: 'default-5',
    action_key: 'open_now',
    top_label: 'Warung',
    bottom_label: 'Buka',
    badge: null,
    image_url: '/icons/open_now.png',
  },
];

function QuickActionArt({
  actionKey,
  imageUrl,
  alt,
}: {
  actionKey: string;
  imageUrl?: string | null;
  alt: string;
}) {
  const src =
    imageUrl || FALLBACK_ICON_MAP[actionKey] || FALLBACK_ICON_MAP.open_now;
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={src}
      alt={alt}
      draggable={false}
      className="w-16 h-16 sm:w-20 sm:h-20 scale-110 object-contain drop-shadow-sm transition-transform duration-200 group-hover:scale-115 pointer-events-none select-none"
    />
  );
}

export default function CustomerHero({
  appName,
  logoUrl,
  tagline,
  banners = [],
  quickActions = [],
  loadingBanners = false,
  user,
  locationLabel,
  searchQuery,
  onSearchChange,
  onQuickActionClick,
  onOpenAddressPicker,
  middleSlot,
  stickyExtra,
  showStickyHeader = false,
}: CustomerHeroProps) {
  const [currentIdx, setCurrentIdx] = useState(0);

  // Ref untuk fitur geser (drag) mulus di HP maupun Desktop tanpa scrollbar
  const quickScrollRef = useRef<HTMLDivElement | null>(null);
  const dragState = useRef({
    isDown: false,
    startX: 0,
    scrollLeft: 0,
    moved: false,
  });

  useEffect(() => {
    if (banners.length <= 1) return;
    const timer = setInterval(() => {
      setCurrentIdx((prev) => (prev + 1) % banners.length);
    }, 5000);
    return () => clearInterval(timer);
  }, [banners.length]);

  const activeBanner =
    banners.length > 0 ? banners[currentIdx % banners.length] : null;

  const displayedQuickActions =
    quickActions.length > 0 ? quickActions : DEFAULT_QUICK_ACTIONS;

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleMouseDown = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = quickScrollRef.current;
    if (!el) return;
    dragState.current = {
      isDown: true,
      startX: e.pageX - el.offsetLeft,
      scrollLeft: el.scrollLeft,
      moved: false,
    };
  };

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = quickScrollRef.current;
    if (!el || !dragState.current.isDown) return;
    const x = e.pageX - el.offsetLeft;
    const walk = x - dragState.current.startX;
    if (Math.abs(walk) > 5) {
      dragState.current.moved = true;
    }
    el.scrollLeft = dragState.current.scrollLeft - walk;
  };

  const handleMouseUpOrLeave = () => {
    dragState.current.isDown = false;
  };

  return (
    <section className="relative bg-transparent">
      {/* STICKY TOP BAR */}
      <div
        style={{
          transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)',
        }}
        className={`fixed top-0 inset-x-0 z-40 bg-white/95 backdrop-blur-md border-b border-zinc-200/80 shadow-sm will-change-transform transition-all duration-500 ${
          showStickyHeader
            ? 'translate-y-0 opacity-100 pointer-events-auto'
            : '-translate-y-full opacity-0 pointer-events-none'
        }`}
      >
        <div className="max-w-3xl mx-auto px-3.5 sm:px-6 pt-2.5 pb-2.5 space-y-2">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <button
                type="button"
                onClick={scrollToTop}
                title="Kembali ke atas"
                className="w-8 h-8 rounded-full hover:bg-zinc-100 text-[#1F1F1F] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <ArrowUp className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={onOpenAddressPicker}
                className="min-w-0 block text-left cursor-pointer group"
              >
                <p className="text-[10px] font-extrabold tracking-wider text-zinc-400 leading-none">
                  ANTERiN SEKARANG
                </p>
                <div className="flex items-center gap-1 mt-0.5">
                  <span className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] group-hover:text-[#E60023] truncate transition">
                    {locationLabel || 'Cihamerang'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                </div>
              </button>
            </div>

            {!loadingBanners && !user && (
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

          {stickyExtra && <div className="pt-0.5">{stickyExtra}</div>}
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
          {/* Top Bar Melayang di Atas Banner */}
          <div className="absolute top-3 inset-x-3.5 sm:top-4 sm:inset-x-5 z-20 flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={onOpenAddressPicker}
              className="inline-flex items-center gap-1.5 text-[#1F1F1F] max-w-[215px] sm:max-w-xs group cursor-pointer"
            >
              <MapPin className="w-4 h-4 text-[#E60023] shrink-0 drop-shadow-[0_1px_2px_rgba(255,255,255,0.9)]" />
              <div className="min-w-0 text-left">
                <p className="text-[8px] sm:text-[9px] font-extrabold tracking-wider text-zinc-600 leading-none drop-shadow-[0_1px_1px_rgba(255,255,255,0.9)]">
                  ANTERiN SEKARANG
                </p>
                <div className="flex items-center gap-0.5 mt-0.5">
                  <span className="text-xs sm:text-sm font-black text-[#1F1F1F] truncate leading-none drop-shadow-[0_1px_2px_rgba(255,255,255,0.95)] group-hover:text-[#E60023] transition">
                    {locationLabel || 'Cihamerang'}
                  </span>
                  <ChevronDown className="w-3.5 h-3.5 text-[#E60023] shrink-0 stroke-[2.5]" />
                </div>
              </div>
            </button>

            {!loadingBanners && !user && (
              <Link
                href="/auth"
                className="px-3 py-1.5 sm:px-3.5 sm:py-2 rounded-full bg-white/95 hover:bg-[#FFF5F6] text-[#1F1F1F] border border-zinc-200/80 text-[11px] sm:text-xs font-extrabold flex items-center gap-1 shadow-sm transition shrink-0"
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

      {/* SECTION FILE BARU (PROMO HIGHLIGHTS) TEPAT DI BAWAH BANNER & SEARCH BAR */}
      {middleSlot && (
        <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-3">
          {middleSlot}
        </div>
      )}

      {/* BARIS QUICK ACTIONS: 1 BARIS SEJAJAR KE SAMPING, BISA DIGESER TANPA SCROLLBAR */}
      <div className="max-w-3xl mx-auto mt-2.5">
        <div
          ref={quickScrollRef}
          onMouseDown={handleMouseDown}
          onMouseMove={handleMouseMove}
          onMouseUp={handleMouseUpOrLeave}
          onMouseLeave={handleMouseUpOrLeave}
          style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
          className="no-scrollbar [&::-webkit-scrollbar]:hidden flex items-stretch gap-2.5 overflow-x-auto flex-nowrap px-4 sm:px-6 pt-2 pb-1 select-none cursor-grab active:cursor-grabbing"
        >
          {displayedQuickActions.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => {
                if (dragState.current.moved) {
                  dragState.current.moved = false;
                  return;
                }
                onQuickActionClick(item.action_key);
              }}
              className="group relative flex flex-col items-center justify-center w-[96px] sm:w-[134px] py-2.5 px-2 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:border-[#2ECC71]/50 active:scale-95 transition shrink-0 cursor-pointer"
            >
              {item.badge && (
                <span className="top-0 left-0 absolute z-10 px-2 py-0.5 rounded-tl-2xl rounded-br-lg bg-[#1F1F1F] text-white text-[10px] font-extrabold leading-none">
                  {item.badge}
                </span>
              )}
              <QuickActionArt
                actionKey={item.action_key}
                imageUrl={item.image_url}
                alt={`${item.top_label} ${item.bottom_label}`}
              />
              <span className="mt-1 text-[11px] font-medium text-zinc-500 leading-none">
                {item.top_label}
              </span>
              <span className="mt-0.5 text-xs font-extrabold text-[#1F1F1F] leading-none whitespace-nowrap">
                {item.bottom_label}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}