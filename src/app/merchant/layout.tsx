'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import MerchantTopActions from '@/components/merchant/MerchantTopActions';
import {
  LayoutDashboard,
  BellRing,
  Package,
  SlidersHorizontal,
  Store,
  LogOut,
  ChevronLeft,
  ChevronRight,
  CalendarDays,
} from 'lucide-react';

interface MerchantSummary {
  id: string;
  store_name: string;
  logo_url?: string | null;
  is_open?: boolean | null;
}

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();

  const [collapsed, setCollapsed] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);
  const [authorized, setAuthorized] = useState(false);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);

  const [merchant, setMerchant] = useState<MerchantSummary | null>(null);

  const [brand, setBrand] = useState<{
    name: string;
    tagline: string;
    logoUrl: string | null;
    apkIconUrl: string | null;
  }>({
    name: 'ANTERiN',
    tagline: 'Pesan apa saja, diantar secepat kilat.',
    logoUrl: null,
    apkIconUrl: null,
  });

  const refreshPendingBadge = useCallback(async (merchantId: string) => {
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('merchant_id', merchantId)
      .eq('status', 'pending_merchant');

    setPendingOrdersCount(count || 0);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        setCheckingAuth(false);
      }
    }, 6000);

    const initMerchantLayout = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (!session?.user) {
          clearTimeout(safetyTimer);
          window.location.replace('/auth');
          return;
        }

        const { data: mRecord } = await supabase
          .from('merchants')
          .select('id, store_name, logo_url, is_open')
          .eq('owner_id', session.user.id)
          .maybeSingle();

        if (!isMounted) return;

        if (mRecord) {
          setMerchant(mRecord as MerchantSummary);
          const { count } = await supabase
            .from('orders')
            .select('id', { count: 'exact', head: true })
            .eq('merchant_id', mRecord.id)
            .eq('status', 'pending_merchant');

          if (isMounted) {
            setPendingOrdersCount(count || 0);
          }
        }

        setAuthorized(true);
        clearTimeout(safetyTimer);
        setCheckingAuth(false);
      } catch {
        clearTimeout(safetyTimer);
        if (isMounted) {
          window.location.replace('/auth');
        }
        return;
      }

      try {
        const { data } = await supabase
          .from('app_settings')
          .select('app_name, app_tagline, web_logo_url, apk_icon_url')
          .eq('id', 1)
          .maybeSingle();

        if (!isMounted || !data) return;

        setBrand({
          name: data.app_name || 'ANTERiN',
          tagline: data.app_tagline || 'Pesan apa saja, diantar secepat kilat.',
          logoUrl: data.web_logo_url || null,
          apkIconUrl: data.apk_icon_url || null,
        });
        if (data.app_name) {
          document.title = `${data.app_name} - Panel Penjual`;
        }
        if (data.apk_icon_url) {
          let link: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
          if (!link) {
            link = document.createElement('link');
            link.rel = 'icon';
            document.head.appendChild(link);
          }
          link.href = data.apk_icon_url;
        }
      } catch {
        // Abaikan jika gagal memuat pengaturan brand
      }
    };

    void initMerchantLayout();

    const handleProfileUpdated = () => {
      void initMerchantLayout();
    };

    window.addEventListener('merchant-profile-updated', handleProfileUpdated);
    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
      window.removeEventListener('merchant-profile-updated', handleProfileUpdated);
    };
  }, []);

  // Realtime badge notifikasi order baru
  useEffect(() => {
    if (!merchant?.id) return;

    const channel = supabase
      .channel(`merchant-layout-orders-${merchant.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchant.id}`,
        },
        () => {
          void refreshPendingBadge(merchant.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchant?.id, refreshPendingBadge]);

  const navItems = [
    {
      href: '/merchant',
      label: 'Dashboard',
      icon: LayoutDashboard,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/merchant/orders',
      label: 'Pesanan',
      icon: BellRing,
      badgeCount: pendingOrdersCount,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/merchant/products',
      label: 'Katalog',
      icon: Package,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/merchant/settings',
      label: 'Pengaturan',
      icon: SlidersHorizontal,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/merchant/profile',
      label: 'Profil Toko',
      icon: Store,
      iconColor: 'text-[#2ECC71]',
    },
  ];

  const matchedNav =
    pathname === '/merchant/profile'
      ? {
          label: 'Profil Toko',
          icon: Store,
          iconColor: 'text-[#2ECC71]',
        }
      : pathname.startsWith('/merchant/products')
      ? {
          label: 'Katalog Menu',
          icon: Package,
          iconColor: 'text-[#2ECC71]',
        }
      : navItems.find((item) => item.href === pathname) || {
          label: 'Dashboard',
          icon: LayoutDashboard,
          iconColor: 'text-[#2ECC71]',
        };

  const ActivePageIcon = matchedNav.icon;

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace('/auth');
  };

  const isStoreOpen = merchant?.is_open ?? true;

  return (
    <div className="min-h-screen bg-anterin-canvas flex flex-col lg:flex-row">
      {/* OVERLAY LOADING SAAT CEK SESI (AGAR {children} TETAP TER-RENDER) */}
      {(checkingAuth || !authorized) && (
        <div className="fixed inset-0 z-50 bg-anterin-canvas flex items-center justify-center">
          <AnterinLoader transparent message="Memuat panel penjual..." />
        </div>
      )}

      {/* SIDEBAR DESKTOP (DOMINAN HIJAU PENJUAL + AKSEN MERAH BRAND) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-white/95 backdrop-blur-md text-[#1F1F1F] z-30 border-r border-zinc-200/80 shadow-xs transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Perbesar Sidebar' : 'Kecilkan Sidebar'}
          className="absolute -right-3.5 top-7 w-7 h-7 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white flex items-center justify-center shadow-md shadow-[#2ECC71]/25 border-2 border-white hover:scale-110 transition cursor-pointer z-40"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* HEADER BRANDING SIDEBAR */}
        <div className="p-3.5 border-b border-zinc-100 bg-gradient-to-b from-emerald-50/70 via-white to-[#FFF5F6]/40 flex flex-col items-center justify-center text-center relative shrink-0">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2ECC71] via-[#2ECC71] to-[#E60023]" />

          {collapsed ? (
            brand.apkIconUrl || brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.apkIconUrl || brand.logoUrl || ''}
                alt={brand.name}
                className="w-10 h-10 rounded-xl object-contain mx-auto"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#2ECC71] flex items-center justify-center text-white font-extrabold">
                {brand.name.charAt(0).toUpperCase()}
              </div>
            )
          ) : (
            <div className="w-full flex flex-col items-center pt-1">
              {brand.logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="w-36 h-14 object-contain mx-auto"
                />
              ) : (
                <div className="w-10 h-10 rounded-2xl bg-[#2ECC71] flex items-center justify-center text-white shadow-md mb-1.5">
                  <Store className="w-5 h-5" />
                </div>
              )}
              <p className="font-extrabold text-xs tracking-wide text-[#1F1F1F] uppercase mt-1">
                {brand.name} <span className="text-[#2ECC71]">PENJUAL</span>
              </p>
              <p className="text-[10px] text-[#E60023] font-bold line-clamp-1 px-2">
                {brand.tagline}
              </p>
            </div>
          )}
        </div>

        {/* NAVIGASI SIDEBAR */}
        <nav
          className={`flex-1 px-2.5 pt-4 pb-4 flex flex-col justify-start ${
            collapsed ? 'space-y-2' : 'space-y-1'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive =
              item.href === '/merchant/products'
                ? pathname.startsWith('/merchant/products')
                : pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`relative flex items-center ${
                  collapsed ? 'justify-center p-1.5' : 'justify-between px-3 py-2.5'
                } rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-[#2ECC71] text-white shadow-md shadow-[#2ECC71]/25'
                    : 'text-zinc-600 hover:bg-zinc-100/90 hover:text-[#1F1F1F]'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  <span
                    className={`${
                      collapsed ? 'w-9 h-9' : 'w-7 h-7'
                    } rounded-xl flex items-center justify-center shrink-0 transition-all ${
                      isActive ? 'bg-white/20 text-white' : `bg-zinc-100 ${item.iconColor}`
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                  </span>
                  {!collapsed && <span className="truncate">{item.label}</span>}
                </div>

                {!collapsed && item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span
                    className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                      isActive ? 'bg-[#E60023] text-white' : 'bg-[#E60023] text-white'
                    }`}
                  >
                    {item.badgeCount}
                  </span>
                )}
                {!collapsed && isActive && !item.badgeCount && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#E60023] shrink-0" />
                )}
                {collapsed && item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className="absolute top-1 right-1.5 w-2.5 h-2.5 rounded-full bg-[#E60023] ring-2 ring-white" />
                )}
              </Link>
            );
          })}
        </nav>

        {/* TOMBOL KELUAR AKUN (AKSEN MERAH) */}
        <div className="p-3 border-t border-zinc-100">
          <button
            type="button"
            onClick={handleLogout}
            title={collapsed ? 'Keluar Akun' : undefined}
            className="w-full flex items-center justify-center gap-2 text-xs font-extrabold text-[#E60023] bg-[#FFF5F6] hover:bg-rose-100 border border-rose-200 px-3 py-2.5 rounded-xl transition cursor-pointer"
          >
            <LogOut className="w-4 h-4 shrink-0" />
            {!collapsed && <span>Keluar Akun</span>}
          </button>
        </div>
      </aside>

      {/* HEADER MOBILE (RAPI, RINGKAS & TIDAK TERPOTONG) */}
      <header className="lg:hidden bg-white/95 backdrop-blur-md text-[#1F1F1F] sticky top-0 z-30 px-3 py-2 flex items-center justify-between gap-2 shadow-2xs border-b border-zinc-200 relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#2ECC71] via-[#2ECC71] to-[#E60023]" />
        <Link href="/merchant" className="flex items-center gap-2 min-w-0 flex-1">
          {brand.apkIconUrl || brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={brand.apkIconUrl || brand.logoUrl || ''}
              alt={brand.name}
              className="w-8 h-8 rounded-xl object-contain shrink-0"
            />
          ) : (
            <div className="w-8 h-8 rounded-xl bg-[#2ECC71] flex items-center justify-center text-white shrink-0">
              <Store className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-extrabold text-xs uppercase tracking-wide leading-none text-[#1F1F1F] truncate">
              {brand.name} <span className="text-[#2ECC71]">PENJUAL</span>
            </p>
            <p className="text-[10px] font-bold mt-0.5 flex items-center gap-1 truncate text-zinc-500">
              <span
                className={`w-1.5 h-1.5 rounded-full shrink-0 ${
                  isStoreOpen ? 'bg-[#2ECC71]' : 'bg-[#E60023]'
                }`}
              />
              <span className={isStoreOpen ? 'text-emerald-700' : 'text-[#E60023]'}>
                {isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
              </span>
              <span className="text-zinc-300">•</span>
              <span className="truncate">{merchant?.store_name || 'Mitra'}</span>
            </p>
          </div>
        </Link>

        <div className="shrink-0">
          <MerchantTopActions
            merchantId={merchant?.id || ''}
            storeName={merchant?.store_name || 'Toko Mitra'}
            logoUrl={merchant?.logo_url}
            isOpen={isStoreOpen}
            onLogout={handleLogout}
          />
        </div>
      </header>

      {/* KONTEN UTAMA + TOP BAR DESKTOP */}
      <div
        className={`flex-1 pb-24 lg:pb-10 transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        <div className="hidden lg:flex items-center justify-between sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-zinc-200/80 px-6 py-2.5 relative">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#2ECC71]/70 via-transparent to-[#E60023]/70" />

          {/* KIRI: BREADCRUMB KAPSUL BERSIH */}
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-emerald-50/70 via-white to-[#FFF5F6]/60 border border-zinc-200/80 px-3 py-1.5 rounded-2xl shadow-2xs">
            <span
              className={`w-7 h-7 rounded-xl bg-white border border-zinc-200/70 flex items-center justify-center shadow-2xs ${matchedNav.iconColor}`}
            >
              <ActivePageIcon className="w-3.5 h-3.5" />
            </span>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold uppercase tracking-wider text-[10px] text-[#2ECC71] bg-[#2ECC71]/15 px-2 py-0.5 rounded-md">
                {brand.name}
              </span>
              <span className="text-zinc-300 font-bold">/</span>
              <span className="text-[#1F1F1F] font-extrabold">{matchedNav.label}</span>
            </div>
          </div>

          {/* KANAN: PILL STATUS TOKO + TANGGAL + NOTIFIKASI & PROFIL */}
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-50/90 border border-zinc-200/70 text-[11px] font-bold text-zinc-600">
              <span
                className={`inline-flex items-center gap-1.5 ${
                  isStoreOpen ? 'text-emerald-700' : 'text-[#E60023]'
                }`}
              >
                <span className="relative flex h-2 w-2">
                  {isStoreOpen && (
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2ECC71] opacity-75" />
                  )}
                  <span
                    className={`relative inline-flex rounded-full h-2 w-2 ${
                      isStoreOpen ? 'bg-[#2ECC71]' : 'bg-[#E60023]'
                    }`}
                  />
                </span>
                {isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
              </span>
              <span className="text-zinc-300">|</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-500">
                <CalendarDays className="w-3.5 h-3.5 text-[#E60023]" />
                {todayFormatted}
              </span>
            </div>

            <MerchantTopActions
              merchantId={merchant?.id || ''}
              storeName={merchant?.store_name || 'Toko Mitra'}
              logoUrl={merchant?.logo_url}
              isOpen={isStoreOpen}
              onLogout={handleLogout}
            />
          </div>
        </div>

        <main className="max-w-5xl mx-auto px-3.5 sm:px-6 pt-4 sm:pt-6">
          <div key={pathname} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* BOTTOM NAVIGATION MOBILE (5 MENU - RAPI & SAFE-AREA) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-zinc-200 z-30 grid grid-cols-5 pt-1.5 pb-[max(0.4rem,env(safe-area-inset-bottom))] px-1.5 shadow-[0_-4px_20px_-6px_rgba(0,0,0,0.08)]">
        {navItems.map((item) => {
          const Icon = item.icon;
          const isActive =
            item.href === '/merchant/products'
              ? pathname.startsWith('/merchant/products')
              : pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`relative flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition ${
                isActive ? 'bg-[#2ECC71]/15 text-emerald-700' : 'text-zinc-500 hover:text-[#1F1F1F]'
              }`}
            >
              <div className="relative">
                <Icon
                  className={`w-[18px] h-[18px] mb-0.5 ${
                    isActive ? 'text-[#2ECC71]' : 'text-zinc-500'
                  }`}
                />
                {item.badgeCount !== undefined && item.badgeCount > 0 && (
                  <span className="-top-1.5 -right-2.5 absolute min-w-[14px] h-3.5 px-1 rounded-full bg-[#E60023] text-white text-[8px] font-extrabold flex items-center justify-center">
                    {item.badgeCount}
                  </span>
                )}
              </div>
              <span className="truncate max-w-full px-0.5 leading-tight">{item.label}</span>
            </Link>
          );
        })}
      </nav>
    </div>
  );
}