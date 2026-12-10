/* eslint-disable @next/next/no-img-element */
'use client';

import { Store, Clock, CheckCircle2, DoorOpen, DoorClosed } from 'lucide-react';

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
      className="inline-flex items-center justify-center shrink-0"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-[18px] h-[18px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 1.75L14.68 3.63L17.94 3.4L19.34 6.36L22.15 8.01L21.66 11.24L22.92 14.26L20.73 16.69L20.13 19.9L16.95 20.66L14.7 23.02L12 21.52L9.3 23.02L7.05 20.66L3.87 19.9L3.27 16.69L1.08 14.26L2.34 11.24L1.85 8.01L4.66 6.36L6.06 3.4L9.32 3.63L12 1.75Z"
          fill="#00AA13"
        />
        <path
          d="M8.5 12.2L10.85 14.55L15.7 9.6"
          stroke="#FFFFFF"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    </span>
  );
}

export default function MerchantHeader({
  brand,
  merchant,
  loadingProfile,
}: MerchantHeaderProps) {
  const isStoreOpen = merchant?.is_open ?? true;

  return (
    <header className="relative z-10 bg-white text-[#1F1F1F] pt-4 pb-14 px-4 sm:px-6 rounded-b-2xl border-b border-zinc-200/85 shadow-2xs overflow-hidden">
      {/* Watermark Ikon Halus Hijau Gojek di Latar Header */}
      <Store
        aria-hidden="true"
        className="pointer-events-none absolute -right-4 -bottom-5 w-36 h-36 text-[#00AA13]/[0.055] -rotate-12"
      />

      <div className="relative z-10 max-w-2xl mx-auto space-y-3.5">
        {/* Baris Atas: Brand + Badge Solid MITRA PENJUAL + Status Buka/Tutup Berikon */}
        <div className="flex items-center justify-between gap-2 min-w-0">
          <div className="flex items-center gap-2 min-w-0">
            {brand.logoUrl ? (
              <img
                src={brand.logoUrl}
                alt={brand.name}
                className="h-7 w-auto object-contain shrink-0"
              />
            ) : (
              <span className="font-black text-lg tracking-tight text-[#1F1F1F] shrink-0">
                ANTER<span className="text-[#E60023]">i</span>N
              </span>
            )}
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-black tracking-wider uppercase shrink-0 shadow-2xs">
              <Store className="w-3 h-3 text-white shrink-0" />
              <span>MITRA PENJUAL</span>
            </span>
          </div>

          {!loadingProfile && (
            <div
              className={`inline-flex items-center gap-1.5 shrink-0 px-3 py-1 rounded-full font-extrabold text-xs shadow-2xs ${
                isStoreOpen
                  ? 'bg-[#00AA13] text-white'
                  : 'bg-[#E60023] text-white'
              }`}
            >
              {isStoreOpen ? (
                <DoorOpen className="w-3.5 h-3.5 text-white shrink-0" />
              ) : (
                <DoorClosed className="w-3.5 h-3.5 text-white shrink-0" />
              )}
              <span className="tracking-wide">{isStoreOpen ? 'Buka' : 'Tutup'}</span>
            </div>
          )}
        </div>

        {/* Info Toko */}
        <div className="px-0.5 py-0.5 flex items-center gap-3 min-w-0">
          {loadingProfile ? (
            <>
              <div className="w-12 h-12 rounded-2xl bg-zinc-200/80 animate-pulse shrink-0" />
              <div className="space-y-1.5 flex-1 min-w-0">
                <div className="w-24 h-2.5 rounded bg-zinc-200/80 animate-pulse" />
                <div className="w-40 h-4 rounded bg-zinc-200/80 animate-pulse" />
              </div>
            </>
          ) : (
            <>
              {merchant?.logo_url ? (
                <img
                  src={merchant.logo_url}
                  alt={merchant.store_name || 'Toko Mitra'}
                  className="w-12 h-12 rounded-2xl object-cover border border-zinc-200 shrink-0 bg-white shadow-2xs"
                />
              ) : (
                <div className="w-12 h-12 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 flex items-center justify-center shrink-0">
                  <Store className="w-6 h-6 text-[#00AA13]" />
                </div>
              )}

              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-1.5 min-w-0">
                  <h1 className="text-sm sm:text-base font-black text-[#1F1F1F] truncate">
                    {merchant?.store_name || 'TOKO MITRA'}
                  </h1>
                  {merchant?.is_verified !== false ? (
                    <VerifiedBadge />
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-500 text-white text-[10px] font-extrabold shrink-0">
                      <Clock className="w-3 h-3 text-white" />
                      <span>Verifikasi</span>
                    </span>
                  )}
                </div>

                <p className="text-[11px] font-semibold truncate mt-1">
                  {isStoreOpen ? (
                    <span className="inline-flex items-center gap-1.5 text-[#00880F]">
                      <CheckCircle2 className="w-3.5 h-3.5 text-[#00AA13] shrink-0" />
                      <span>Etalase aktif • Siap menerima pesanan</span>
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 text-[#E60023]">
                      <Clock className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                      <span>Etalase nonaktif • Tidak menerima order</span>
                    </span>
                  )}
                </p>
              </div>
            </>
          )}
        </div>
      </div>
    </header>
  );
}