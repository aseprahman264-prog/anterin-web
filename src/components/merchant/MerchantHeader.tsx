/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import { Store, Clock } from 'lucide-react';

export interface MerchantHeaderProfile {
  id: string;
  store_name?: string | null;
  logo_url?: string | null;
  is_open?: boolean;
  is_verified?: boolean;
}

interface MerchantHeaderProps {
  brand: {
    name: string;
    logoUrl: string | null;
  };
  merchant: MerchantHeaderProfile | null;
  loadingProfile: boolean;
  onToggleStoreOpen?: () => void;
  pendingOrdersCount?: number;
  bannerUrl?: string;
}

function VerifiedBadge() {
  return (
    <span
      title="Toko Mitra Terverifikasi"
      className="inline-flex items-center justify-center shrink-0 drop-shadow-[0_1px_2px_rgba(0,0,0,0.45)]"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-[17px] h-[17px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 1.75L14.68 3.63L17.94 3.4L19.34 6.36L22.15 8.01L21.66 11.24L22.92 14.26L20.73 16.69L20.13 19.9L16.95 20.66L14.7 23.02L12 21.52L9.3 23.02L7.05 20.66L3.87 19.9L3.27 16.69L1.08 14.26L2.34 11.24L1.85 8.01L4.66 6.36L6.06 3.4L9.32 3.63L12 1.75Z"
          fill="url(#merchant_verified_grad)"
        />
        <path
          d="M8.6 12.2L10.85 14.45L15.6 9.7"
          stroke="white"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
        <defs>
          <linearGradient
            id="merchant_verified_grad"
            x1="2"
            y1="2"
            x2="22"
            y2="22"
            gradientUnits="userSpaceOnUse"
          >
            <stop stopColor="#34D399" />
            <stop offset="1" stopColor="#16A34A" />
          </linearGradient>
        </defs>
      </svg>
    </span>
  );
}

export default function MerchantHeader({
  brand,
  merchant,
  loadingProfile,
  bannerUrl = '/images/merchant/header-banner.png',
}: MerchantHeaderProps) {
  const [bannerError, setBannerError] = useState(false);
  const isStoreOpen = merchant?.is_open ?? true;

  return (
    <header className="relative z-10 bg-zinc-900 text-white pt-4 pb-14 px-4 sm:px-6 rounded-b-[2.25rem] border-b border-zinc-200/80 shadow-xs overflow-hidden">
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-zinc-900/80 via-zinc-900/70 to-zinc-950/85" />

      {bannerUrl && !bannerError && (
        <img
          src={bannerUrl}
          alt=""
          aria-hidden="true"
          onError={() => setBannerError(true)}
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-55"
        />
      )}

      <div className="pointer-events-none absolute inset-0 bg-zinc-950/35" />

      <div className="relative z-10 max-w-2xl mx-auto space-y-3.5">
        {/* Baris Atas: Brand + Teks Merchant POS + Status Buka/Tutup Polos */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="h-7 w-auto object-contain shrink-0"
              />
            ) : (
              <span className="font-black text-lg tracking-tight text-white shrink-0 drop-shadow-xs">
                ANTER<span className="text-red-500">i</span>N
              </span>
            )}
            <span className="text-[11px] font-bold tracking-wide text-white/85 shrink-0">
              Merchant POS
            </span>
          </div>

          {!loadingProfile && (
            <div className="inline-flex items-center gap-2 shrink-0 px-1 py-0.5">
              <span className="relative flex h-2.5 w-2.5 shrink-0">
                {isStoreOpen && (
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-80" />
                )}
                <span
                  className={`relative inline-flex rounded-full h-2.5 w-2.5 ${
                    isStoreOpen ? 'bg-emerald-400' : 'bg-rose-400'
                  }`}
                />
              </span>
              <span
                className={`text-xs font-extrabold tracking-wide drop-shadow-2xs ${
                  isStoreOpen ? 'text-emerald-300' : 'text-rose-300'
                }`}
              >
                {isStoreOpen ? 'Buka' : 'Tutup'}
              </span>
            </div>
          )}
        </div>

        {/* Info Toko Polos Teks Putih */}
        <div className="px-1 py-1 flex items-center gap-2.5 min-w-0">
          {loadingProfile ? (
            <>
              <div className="w-11 h-11 rounded-xl bg-white/20 animate-pulse shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="w-24 h-2.5 rounded bg-white/20 animate-pulse" />
                <div className="w-36 h-4 rounded bg-white/20 animate-pulse" />
              </div>
            </>
          ) : (
            <>
              {merchant?.logo_url ? (
                <img
                  src={merchant.logo_url}
                  alt={merchant.store_name || 'Toko Mitra'}
                  className="w-11 h-11 rounded-xl object-cover border border-white/40 shrink-0 bg-white"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-white/15 border border-white/25 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5 text-white" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="text-sm sm:text-base font-extrabold text-white truncate drop-shadow-xs">
                    {merchant?.store_name || 'TOKO MITRA'}
                  </h1>
                  {merchant?.is_verified !== false ? (
                    <VerifiedBadge />
                  ) : (
                    <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-400 text-zinc-950 text-[9px] font-bold shrink-0">
                      <Clock className="w-2.5 h-2.5" />
                      Verifikasi
                    </span>
                  )}
                </div>
                <p className="text-[11px] text-white/90 font-medium truncate mt-0.5 drop-shadow-2xs">
                  {isStoreOpen
                    ? 'Etalase aktif • Siap menerima pesanan'
                    : 'Etalase nonaktif • Tidak menerima order'}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}