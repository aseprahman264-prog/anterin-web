/* eslint-disable @next/next/no-img-element */
'use client';

import { useState, useSyncExternalStore } from 'react';
import { createPortal } from 'react-dom';
import Link from 'next/link';
import Image from 'next/image';
import { usePathname } from 'next/navigation';
import {
  Home,
  BellRing,
  MessageCircle,
  Package,
  Store,
  LucideIcon,
} from 'lucide-react';

interface MerchantNavConfig {
  href: string;
  label: string;
  iconSrc: string;
  FallbackIcon: LucideIcon;
}

const LEFT_NAV_ITEMS: MerchantNavConfig[] = [
  {
    href: '/merchant',
    label: 'Beranda',
    iconSrc: '/icons/merchant/nav/beranda.png',
    FallbackIcon: Home,
  },
  {
    href: '/merchant/orders',
    label: 'Pesanan',
    iconSrc: '/icons/merchant/nav/pesanan.png',
    FallbackIcon: BellRing,
  },
];

interface MerchantBottomNavProps {
  logoUrl?: string | null;
  pendingOrdersCount?: number;
}

const emptySubscribe = () => () => {};

export default function MerchantBottomNav({
  logoUrl,
  pendingOrdersCount = 0,
}: MerchantBottomNavProps) {
  const pathname = usePathname();
  const mounted = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false
  );
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  const markFailed = (key: string) => {
    setFailedIcons((prev) => ({ ...prev, [key]: true }));
  };

  const renderNavItem = (item: MerchantNavConfig, badgeCount = 0) => {
    const active =
      item.href === '/merchant/products'
        ? pathname.startsWith('/merchant/products') && pathname !== '/merchant/products/new'
        : item.href === '/merchant/chat'
          ? pathname.startsWith('/merchant/chat')
          : pathname === item.href;
    const FallbackIcon = item.FallbackIcon;
    const isFailed = Boolean(failedIcons[item.href]);

    return (
      <Link
        key={item.href}
        href={item.href}
        className="relative flex flex-col items-center justify-center gap-1 pt-2 pb-2 transition active:scale-95"
      >
        <span
          className={`absolute top-0 inset-x-3 h-[3px] rounded-b-full transition-opacity ${
            active ? 'bg-emerald-600 opacity-100' : 'opacity-0'
          }`}
        />
        <div
          className={`relative w-9 h-9 rounded-2xl flex items-center justify-center p-1 transition-all ${
            active
              ? 'bg-emerald-50 ring-1 ring-emerald-200 scale-105'
              : 'opacity-85 hover:opacity-100'
          }`}
        >
          {!isFailed ? (
            <Image
              src={item.iconSrc}
              alt={item.label}
              width={32}
              height={32}
              unoptimized
              onError={() => markFailed(item.href)}
              className="w-full h-full object-contain"
            />
          ) : (
            <FallbackIcon
              className={`w-5 h-5 ${active ? 'text-emerald-600' : 'text-zinc-500'}`}
            />
          )}

          {badgeCount > 0 && (
            <span className="absolute -top-1 -right-1.5 min-w-[17px] h-[17px] px-1 rounded-full bg-red-600 text-white text-[9px] font-black flex items-center justify-center ring-2 ring-white shadow-xs">
              {badgeCount > 9 ? '9+' : badgeCount}
            </span>
          )}
        </div>
        <span
          className={`text-[11px] leading-none ${
            active ? 'font-extrabold text-emerald-600' : 'font-semibold text-zinc-500'
          }`}
        >
          {item.label}
        </span>
      </Link>
    );
  };

  const isProfileActive =
    pathname === '/merchant/profile' || pathname === '/merchant/settings';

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
        {LEFT_NAV_ITEMS.map((item) =>
          renderNavItem(item, item.href === '/merchant/orders' ? pendingOrdersCount : 0)
        )}

        {renderNavItem({
          href: '/merchant/chat',
          label: 'Pesan',
          iconSrc: '/icons/merchant/nav/chat.png',
          FallbackIcon: MessageCircle,
        })}

        {renderNavItem({
          href: '/merchant/products',
          label: 'Katalog',
          iconSrc: '/icons/merchant/nav/katalog.png',
          FallbackIcon: Package,
        })}

        <Link
          href="/merchant/profile"
          className="relative flex flex-col items-center justify-center gap-1 pt-2 pb-2 transition active:scale-95"
        >
          <span
            className={`absolute top-0 inset-x-3 h-[3px] rounded-b-full transition-opacity ${
              isProfileActive ? 'bg-emerald-600 opacity-100' : 'opacity-0'
            }`}
          />
          {logoUrl ? (
            <div
              className={`w-9 h-9 rounded-full overflow-hidden bg-white transition-all ${
                isProfileActive
                  ? 'ring-2 ring-emerald-600 ring-offset-1 shadow-xs shadow-emerald-600/30'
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
            <div
              className={`w-9 h-9 rounded-2xl flex items-center justify-center p-1 transition-all ${
                isProfileActive
                  ? 'bg-emerald-50 ring-1 ring-emerald-200 scale-105'
                  : 'opacity-85 hover:opacity-100'
              }`}
            >
              {!failedIcons.toko ? (
                <Image
                  src="/icons/merchant/nav/toko-mitra.png"
                  alt="Toko"
                  width={32}
                  height={32}
                  unoptimized
                  onError={() => markFailed('toko')}
                  className="w-full h-full object-contain"
                />
              ) : (
                <Store
                  className={`w-5 h-5 ${isProfileActive ? 'text-emerald-600' : 'text-zinc-500'}`}
                />
              )}
            </div>
          )}
          <span
            className={`text-[11px] leading-none ${
              isProfileActive ? 'font-extrabold text-emerald-600' : 'font-semibold text-zinc-500'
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