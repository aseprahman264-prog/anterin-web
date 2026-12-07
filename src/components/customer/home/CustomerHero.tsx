'use client';

import { useEffect, useState } from 'react';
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
  onOpenAddressPicker?: () => void;
  stickyExtra?: React.ReactNode;
  showStickyHeader?: boolean;
}

const DEFAULT_HERO_FOOD =
  'https://images.unsplash.com/photo-1513104890138-7c749659a591?auto=format&fit=crop&w=1200&q=85';

function QuickActionArt({ id }: { id: string }) {
  switch (id) {
    case 'nearest':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <path d="M8 14L19 10L29 14L40 10V36L29 40L19 36L8 40V14Z" fill="#A3E635" />
          <path d="M19 10L29 14V40L19 36V10Z" fill="#84CC16" />
          <path d="M8 25L40 21" stroke="#FEF9C3" strokeWidth="3.5" strokeLinecap="round" />
          <path
            d="M27 7C22.6 7 19 10.6 19 15C19 20.8 27 29 27 29C27 29 35 20.8 35 15C35 10.6 31.4 7 27 7Z"
            fill="#E60023"
          />
          <circle cx="27" cy="15" r="3.2" fill="#FFFFFF" />
        </svg>
      );
    case 'cheap_delivery':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="14" cy="35" r="5" fill="#1F1F1F" />
          <circle cx="14" cy="35" r="2" fill="#E4E4E7" />
          <circle cx="35" cy="35" r="5" fill="#1F1F1F" />
          <circle cx="35" cy="35" r="2" fill="#E4E4E7" />
          <rect x="9" y="13" width="12" height="12" rx="3" fill="#FACC15" />
          <path
            d="M12 19L14.5 21.5L18.5 16.5"
            stroke="#FFFFFF"
            strokeWidth="2.2"
            strokeLinecap="round"
            strokeLinejoin="round"
            fill="none"
          />
          <path
            d="M11 26H27L31 18H35L38 30H29L25 34H13L11 26Z"
            fill="#E60023"
          />
          <rect x="28" y="13" width="7" height="4" rx="2" fill="#E60023" />
        </svg>
      );
    case 'under_20k':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="24" cy="25" r="16" fill="#E60023" />
          <circle
            cx="24"
            cy="25"
            r="12.5"
            fill="none"
            stroke="#FACC15"
            strokeWidth="1.8"
            strokeDasharray="3 2"
          />
          <text
            x="24"
            y="21"
            textAnchor="middle"
            fill="#FEF08A"
            fontSize="6.5"
            fontWeight="800"
            fontFamily="sans-serif"
          >
            HEMAT
          </text>
          <text
            x="24"
            y="32"
            textAnchor="middle"
            fill="#2ECC71"
            stroke="#FFFFFF"
            strokeWidth="0.6"
            fontSize="13"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            50%
          </text>
        </svg>
      );
    case 'top_rated':
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <circle cx="24" cy="14" r="7" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.5" />
          <path d="M18 10L16 5L21 8Z" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.2" />
          <path d="M30 10L32 5L27 8Z" fill="#F4F4F5" stroke="#D4D4D8" strokeWidth="1.2" />
          <circle cx="21.5" cy="13.5" r="1.2" fill="#1F1F1F" />
          <circle cx="26.5" cy="13.5" r="1.2" fill="#1F1F1F" />
          <rect x="11" y="18" width="26" height="20" rx="4" fill="#E60023" />
          <text
            x="24"
            y="32"
            textAnchor="middle"
            fill="#FFFFFF"
            fontSize="13"
            fontWeight="900"
            fontFamily="sans-serif"
          >
            %
          </text>
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 48 48" className="w-10 h-10">
          <rect x="9" y="16" width="30" height="22" rx="4" fill="#FCA5A5" />
          <path d="M7 16L11 9H37L41 16H7Z" fill="#E60023" />
          <rect x="15" y="24" width="8" height="14" rx="2" fill="#FFFFFF" />
          <rect x="26" y="24" width="8" height="8" rx="2" fill="#2ECC71" />
        </svg>
      );
  }
}

const QUICK_ACTIONS = [
  { id: 'nearest', topLabel: 'Resto', bottomLabel: 'Terdekat', badge: null },
  { id: 'cheap_delivery', topLabel: 'Ongkir', bottomLabel: 'MURAAAH', badge: null },
  { id: 'under_20k', topLabel: 'Menu', bottomLabel: 'Hemat', badge: '-50%' },
  { id: 'top_rated', topLabel: 'Serba', bottomLabel: 'Promo', badge: null },
  { id: 'open_now', topLabel: 'Warung', bottomLabel: 'Buka', badge: null },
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
  onOpenAddressPicker,
  stickyExtra,
  showStickyHeader = false,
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

  const scrollToTop = () => {
    window.scrollTo({ top: 0, behavior: 'smooth' });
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

      {/* BARIS 5 QUICK ACTIONS: SEMUA KARTU PUTIH BERSIH SERAGAM */}
      <div className="max-w-3xl mx-auto mt-3.5">
        <div className="no-scrollbar flex sm:grid sm:grid-cols-5 items-stretch gap-2.5 overflow-x-auto flex-nowrap px-4 sm:px-6 pt-2 pb-1">
          {QUICK_ACTIONS.map((item) => (
            <button
              key={item.id}
              type="button"
              onClick={() => onQuickActionClick(item.id)}
              className="relative flex flex-col items-center justify-center min-w-[92px] sm:min-w-0 py-3 px-2 rounded-2xl bg-white border border-zinc-200/80 shadow-2xs hover:border-[#E60023]/40 active:scale-95 transition shrink-0 cursor-pointer"
            >
              {item.badge && (
                <span className="top-0 left-0 absolute px-2 py-0.5 rounded-tl-2xl rounded-br-lg bg-[#1F1F1F] text-white text-[10px] font-extrabold leading-none">
                  {item.badge}
                </span>
              )}
              <QuickActionArt id={item.id} />
              <span className="mt-1.5 text-[11px] font-medium text-zinc-500 leading-none">
                {item.topLabel}
              </span>
              <span className="mt-1 text-xs font-extrabold text-[#1F1F1F] leading-none whitespace-nowrap">
                {item.bottomLabel}
              </span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
}