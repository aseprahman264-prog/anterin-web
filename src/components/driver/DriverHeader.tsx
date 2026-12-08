/* eslint-disable @next/next/no-img-element */
'use client';

import {
  UserCircle2,
  Radio,
  Navigation,
  AlertCircle,
  Clock,
} from 'lucide-react';

export interface DriverHeaderProfile {
  full_name?: string | null;
  avatar_url?: string | null;
  is_online?: boolean;
  is_verified?: boolean;
}

interface DriverHeaderProps {
  brand: {
    name: string;
    logoUrl: string | null;
  };
  driver: DriverHeaderProfile | null;
  loadingProfile: boolean;
  onToggleOnline: () => void;
  effectiveGpsActive: boolean;
  gpsError: string | null;
  bannerUrl?: string;
}

function VerifiedBadge() {
  return (
    <span
      title="Mitra Terverifikasi"
      className="inline-flex items-center justify-center shrink-0 drop-shadow-[0_1px_3px_rgba(34,197,94,0.55)]"
    >
      <svg
        viewBox="0 0 24 24"
        className="w-[18px] h-[18px]"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <path
          d="M12 1.75L14.68 3.63L17.94 3.4L19.34 6.36L22.15 8.01L21.66 11.24L22.92 14.26L20.73 16.69L20.13 19.9L16.95 20.66L14.7 23.02L12 21.52L9.3 23.02L7.05 20.66L3.87 19.9L3.27 16.69L1.08 14.26L2.34 11.24L1.85 8.01L4.66 6.36L6.06 3.4L9.32 3.63L12 1.75Z"
          fill="url(#verified_grad)"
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
            id="verified_grad"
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

export default function DriverHeader({
  brand,
  driver,
  loadingProfile,
  onToggleOnline,
  effectiveGpsActive,
  gpsError,
  bannerUrl = '/images/driver/header-banner.png',
}: DriverHeaderProps) {
  return (
    <header className="relative z-10 bg-zinc-900 text-white pt-4 pb-16 px-4 sm:px-6 rounded-b-[2rem] shadow-md overflow-hidden">
      {/* GAMBAR BANNER CERAH */}
      {bannerUrl && (
        <img
          src={bannerUrl}
          alt="Banner Mitra Kurir"
          className="pointer-events-none absolute inset-0 w-full h-full object-cover object-center opacity-85"
        />
      )}

      {/* OVERLAY TIPIS AGAR GAMBAR TETAP TERANG & TEKS PUTIH KONTRAS */}
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-zinc-950/75 via-zinc-950/45 to-zinc-950/60" />
      <div className="pointer-events-none absolute inset-x-0 bottom-0 h-16 bg-gradient-to-t from-zinc-950/70 to-transparent" />

      <div className="relative z-10 max-w-2xl mx-auto space-y-4">
        {/* Baris Atas: Logo + Status On-Bid */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {brand.logoUrl ? (
              <img src={brand.logoUrl} alt={brand.name} className="h-8 w-auto object-contain drop-shadow" />
            ) : (
              <span className="font-black text-lg tracking-tight text-white drop-shadow">
                ANTER<span className="text-red-500">i</span>N
              </span>
            )}
            <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-600/85 text-white border border-red-400/50 shadow-xs">
              Mitra Kurir
            </span>
          </div>

          {loadingProfile ? (
            <div className="w-24 h-7 rounded-full bg-zinc-800/80 animate-pulse" />
          ) : (
            <button
              type="button"
              onClick={onToggleOnline}
              className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shadow-md ${
                driver?.is_online
                  ? 'bg-green-600 hover:bg-green-500 text-white shadow-green-600/35'
                  : 'bg-zinc-900/85 text-zinc-100 border border-white/25 hover:bg-zinc-800 backdrop-blur-xs'
              }`}
            >
              <Radio
                className={`w-3.5 h-3.5 ${
                  driver?.is_online ? 'animate-pulse text-white' : 'text-zinc-300'
                }`}
              />
              <span>{driver?.is_online ? 'ON-BID' : 'OFFLINE'}</span>
            </button>
          )}
        </div>

        {/* Info Mitra & GPS Live */}
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            {loadingProfile ? (
              <>
                <div className="w-11 h-11 rounded-2xl bg-zinc-800/80 animate-pulse shrink-0" />
                <div className="space-y-1.5">
                  <div className="w-28 h-2.5 rounded bg-zinc-800/80 animate-pulse" />
                  <div className="w-36 h-4 rounded bg-zinc-800/80 animate-pulse" />
                </div>
              </>
            ) : (
              <>
                {driver?.avatar_url ? (
                  <img
                    src={driver.avatar_url}
                    alt={driver.full_name || 'Mitra Kurir'}
                    className="w-11 h-11 rounded-2xl object-cover border-2 border-white/90 shrink-0 shadow-md"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-2xl bg-zinc-900/85 border border-white/30 flex items-center justify-center shrink-0 shadow-md">
                    <UserCircle2 className="w-6 h-6 text-red-400" />
                  </div>
                )}
                <div className="min-w-0">
                  <p className="text-[11px] text-zinc-100 font-semibold drop-shadow-[0_1px_2px_rgba(0,0,0,0.8)]">
                    Tinggal Pesan, Kami Anterin!
                  </p>
                  <div className="flex items-center gap-1.5">
                    <h1 className="text-sm sm:text-base font-extrabold text-white truncate drop-shadow-[0_1px_3px_rgba(0,0,0,0.85)]">
                      {driver?.full_name || 'MITRA KURIR'}
                    </h1>
                    {driver?.is_verified ? (
                      <VerifiedBadge />
                    ) : (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md bg-amber-500/85 text-white text-[9px] font-bold shrink-0 shadow-xs">
                        <Clock className="w-2.5 h-2.5" />
                        Verifikasi
                      </span>
                    )}
                  </div>
                </div>
              </>
            )}
          </div>

          {!loadingProfile && driver?.is_online && (
            <div
              className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1.5 border shrink-0 shadow-xs backdrop-blur-xs ${
                effectiveGpsActive
                  ? 'bg-green-950/75 border-green-400/60 text-green-300'
                  : 'bg-red-950/75 border-red-400/60 text-red-200'
              }`}
              title={gpsError || 'Radar GPS Aktif'}
            >
              {effectiveGpsActive ? (
                <Navigation className="w-3 h-3 text-green-400" />
              ) : (
                <AlertCircle className="w-3 h-3 text-red-400" />
              )}
              <span>{effectiveGpsActive ? 'GPS LIVE' : 'Mencari GPS'}</span>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}