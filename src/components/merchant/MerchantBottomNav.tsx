/* eslint-disable @next/next/no-img-element */
'use client';

import { useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';

interface MerchantNavConfig {
  href: string;
  label: string;
  iconSrc: string;
  isActive: (pathname: string) => boolean;
}

const MAIN_NAV_ITEMS: MerchantNavConfig[] = [
  {
    href: '/merchant',
    label: 'Beranda',
    iconSrc: '/icons/merchant/nav/nav_beranda_3d.png',
    isActive: (pathname) => pathname === '/merchant',
  },
  {
    href: '/merchant/orders',
    label: 'Pesanan',
    iconSrc: '/icons/merchant/nav/nav_pesanan_3d.png',
    isActive: (pathname) =>
      pathname.startsWith('/merchant/orders') || pathname.startsWith('/merchant/history'),
  },
  {
    href: '/merchant/chat',
    label: 'Pesan',
    iconSrc: '/icons/merchant/nav/nav_chat_3d.png',
    isActive: (pathname) => pathname.startsWith('/merchant/chat'),
  },
  {
    href: '/merchant/products',
    label: 'Katalog',
    iconSrc: '/icons/merchant/nav/nav_katalog_3d.png',
    isActive: (pathname) => pathname.startsWith('/merchant/products'),
  },
];

const TOKO_SUBROUTES = [
  '/merchant/profile',
  '/merchant/promos',
  '/merchant/withdraw',
  '/merchant/reports',
  '/merchant/reviews',
  '/merchant/help',
];

interface MerchantBottomNavProps {
  logoUrl?: string | null;
  pendingOrdersCount?: number;
  unreadMessagesCount?: number;
}

const emptySubscribe = () => () => {};

export default function MerchantBottomNav({
  logoUrl,
  pendingOrdersCount = 0,
  unreadMessagesCount = 0,
}: MerchantBottomNavProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );

  const getBadgeCount = (href: string) => {
    if (href === '/merchant/orders') return pendingOrdersCount;
    if (href === '/merchant/chat') return unreadMessagesCount;
    return 0;
  };

  const isProfileActive = TOKO_SUBROUTES.some(
    (route) => pathname === route || pathname.startsWith(`${route}/`)
  );

  const navContent = (
    <nav
      style={{
        position: 'fixed',
        bottom: 0,
        left: 0,
        right: 0,
      }}
      className="w-full bg-white border-t border-zinc-200/85 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-[999] pb-[env(safe-area-inset-bottom)]"
    >
      <div className="max-w-2xl mx-auto px-2 grid grid-cols-5 items-center">
        {MAIN_NAV_ITEMS.map((item) => {
          const active = item.isActive(pathname);
          const badgeCount = getBadgeCount(item.href);

          return (
            <Link
              key={item.href}
              href={item.href}
              className="relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 transition active:scale-95"
            >
              {/* Indikator garis atas hijau Gojek */}
              <span
                className={`absolute top-0 inset-x-4 h-[3.5px] rounded-b-full transition-opacity ${
                  active ? 'bg-[#00AA13] opacity-100' : 'opacity-0'
                }`}
              />

              {/* Wadah Ikon 3D */}
              <div
                className={`relative w-11 h-11 rounded-2xl flex items-center justify-center p-0.5 transition-all ${
                  active ? 'bg-[#E6F7E8] scale-105 shadow-2xs' : 'bg-transparent'
                }`}
              >
                <Image
                  src={item.iconSrc}
                  alt={item.label}
                  width={38}
                  height={38}
                  unoptimized
                  className={`w-full h-full object-contain transition-all duration-200 ${
                    active ? 'scale-105 saturate-110' : 'opacity-85 saturate-90'
                  }`}
                />

                {/* Badge Angka Notifikasi */}
                {badgeCount > 0 && (
                  <span className="absolute -top-1 -right-1.5 min-w-[18px] h-[18px] px-1 rounded-full bg-[#E60023] text-white text-[9px] font-black flex items-center justify-center ring-2 ring-white shadow-xs">
                    {badgeCount > 9 ? '9+' : badgeCount}
                  </span>
                )}
              </div>

              <span
                className={`text-[11px] leading-none ${
                  active ? 'font-extrabold text-[#00AA13]' : 'font-bold text-zinc-600'
                }`}
              >
                {item.label}
              </span>
            </Link>
          );
        })}

        {/* Tab ke-5: Toko / Profil */}
        <Link
          href="/merchant/profile"
          className="relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 transition active:scale-95"
        >
          <span
            className={`absolute top-0 inset-x-4 h-[3.5px] rounded-b-full transition-opacity ${
              isProfileActive ? 'bg-[#00AA13] opacity-100' : 'opacity-0'
            }`}
          />

          <div
            className={`relative w-11 h-11 rounded-2xl flex items-center justify-center transition-all ${
              isProfileActive ? 'bg-[#E6F7E8] scale-105 shadow-2xs' : 'bg-transparent'
            }`}
          >
            {logoUrl ? (
              <div
                className={`w-8 h-8 rounded-full overflow-hidden bg-white transition-all ${
                  isProfileActive
                    ? 'ring-2 ring-[#00AA13] ring-offset-1 shadow-2xs'
                    : 'ring-1 ring-zinc-300'
                }`}
              >
                <img
                  src={logoUrl}
                  alt="Toko Mitra"
                  className="w-full h-full object-cover"
                />
              </div>
            ) : (
              <Image
                src="/icons/merchant/nav/nav_toko_3d.png"
                alt="Toko"
                width={38}
                height={38}
                unoptimized
                className={`w-full h-full object-contain p-0.5 transition-all duration-200 ${
                  isProfileActive ? 'scale-105 saturate-110' : 'opacity-85 saturate-90'
                }`}
              />
            )}
          </div>

          <span
            className={`text-[11px] leading-none ${
              isProfileActive ? 'font-extrabold text-[#00AA13]' : 'font-bold text-zinc-600'
            }`}
          >
            Toko
          </span>
        </Link>
      </div>
    </nav>
  );

  if (!mounted) return null;
  return createPortal(navContent, document.body);
}