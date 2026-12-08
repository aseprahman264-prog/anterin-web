/* eslint-disable @next/next/no-img-element */
'use client';

import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

const LEFT_NAV_ITEMS = [
  { href: '/driver', label: 'Beranda', iconSrc: '/icons/driver/nav/beranda.png' },
  { href: '/driver/wallet', label: 'Dompet', iconSrc: '/icons/driver/nav/dompet.png' },
];

interface DriverBottomNavProps {
  avatarUrl?: string | null;
  onScanClick?: () => void;
  scanHref?: string;
}

export default function DriverBottomNav({
  avatarUrl,
  onScanClick,
  scanHref = '/driver/scan',
}: DriverBottomNavProps) {
  const pathname = usePathname();

  const renderNavItem = (item: { href: string; label: string; iconSrc: string }) => {
    const active = pathname === item.href;

    return (
      <Link
        key={item.href}
        href={item.href}
        className="relative flex flex-col items-center justify-center gap-1 pt-2 pb-2 transition active:scale-95"
      >
        <span
          className={`absolute top-0 inset-x-3 h-[3px] rounded-b-full transition-opacity ${
            active ? 'bg-red-600 opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`w-9 h-9 rounded-2xl flex items-center justify-center p-1 transition-all ${
            active
              ? 'bg-red-50 ring-1 ring-red-200 scale-105'
              : 'opacity-85 hover:opacity-100'
          }`}
        >
          <Image
            src={item.iconSrc}
            alt={item.label}
            width={32}
            height={32}
            unoptimized
            className="w-full h-full object-contain"
          />
        </div>
        <span
          className={`text-[11px] leading-none ${
            active ? 'font-extrabold text-red-600' : 'font-semibold text-zinc-500'
          }`}
        >
          {item.label}
        </span>
      </Link>
    );
  };

  const isScanActive = pathname === scanHref;
  const scanButtonContent = (
    <>
      <div
        className={`w-14 h-14 -mt-5 rounded-full bg-white flex items-center justify-center p-1.5 shadow-lg shadow-zinc-950/15 ring-4 transition-transform group-hover:scale-105 group-active:scale-95 ${
          isScanActive ? 'ring-red-600' : 'ring-red-500/85'
        }`}
      >
        <Image
          src="/icons/driver/nav/scan.png"
          alt="Scan QR"
          width={44}
          height={44}
          unoptimized
          className="w-full h-full object-contain"
        />
      </div>
      <span
        className={`text-[11px] leading-none mt-1 ${
          isScanActive ? 'font-extrabold text-red-600' : 'font-bold text-zinc-700'
        }`}
      >
        Scan
      </span>
    </>
  );

  const isProfileActive = pathname === '/driver/profile';

  return (
    <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-zinc-200/85 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50">
      <div className="max-w-2xl mx-auto px-2 grid grid-cols-5 items-end">
        {/* 2 Menu Kiri: Beranda & Dompet */}
        {LEFT_NAV_ITEMS.map(renderNavItem)}

        {/* Tombol Scan Tengah Menonjol */}
        <div className="flex justify-center pb-2">
          {onScanClick ? (
            <button
              type="button"
              onClick={onScanClick}
              className="group flex flex-col items-center justify-center cursor-pointer"
            >
              {scanButtonContent}
            </button>
          ) : (
            <Link href={scanHref} className="group flex flex-col items-center justify-center">
              {scanButtonContent}
            </Link>
          )}
        </div>

        {/* Menu Kanan 1: Riwayat */}
        {renderNavItem({
          href: '/driver/history',
          label: 'Riwayat',
          iconSrc: '/icons/driver/nav/riwayat.png',
        })}

        {/* Menu Kanan 2: Akun (Foto Profil Jika Ada, Fallback ke Ikon Akun Mitra) */}
        <Link
          href="/driver/profile"
          className="relative flex flex-col items-center justify-center gap-1 pt-2 pb-2 transition active:scale-95"
        >
          <span
            className={`absolute top-0 inset-x-3 h-[3px] rounded-b-full transition-opacity ${
              isProfileActive ? 'bg-red-600 opacity-100' : 'opacity-0'
            }`}
          />
          {avatarUrl ? (
            <div
              className={`w-9 h-9 rounded-full overflow-hidden transition-all ${
                isProfileActive
                  ? 'ring-2 ring-red-600 ring-offset-1 shadow-xs shadow-red-600/30'
                  : 'ring-1 ring-zinc-300'
              }`}
            >
              <img
                src={avatarUrl}
                alt="Akun Mitra"
                className="w-full h-full object-cover"
              />
            </div>
          ) : (
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center p-1 transition-all ${
                isProfileActive
                  ? 'bg-red-50 ring-1 ring-red-200 scale-105'
                  : 'opacity-85 hover:opacity-100'
              }`}
            >
              <Image
                src="/icons/driver/nav/akun-mitra.png"
                alt="Akun"
                width={32}
                height={32}
                unoptimized
                className="w-full h-full object-contain"
              />
            </div>
          )}
          <span
            className={`text-[11px] leading-none ${
              isProfileActive ? 'font-extrabold text-red-600' : 'font-semibold text-zinc-500'
            }`}
          >
            Akun
          </span>
        </Link>
      </div>
    </nav>
  );
}