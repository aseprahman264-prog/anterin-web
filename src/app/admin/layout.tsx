'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import AdminTopActions from '@/components/admin/AdminTopActions';
import {
  MERCHANT_ROLE_MENUS,
  CUSTOMER_ROLE_MENUS,
  DRIVER_ROLE_MENUS,
} from '@/config/adminRoleMenus';
import {
  LayoutDashboard,
  ShoppingBag,
  Wallet,
  Megaphone,
  Settings,
  ShieldCheck,
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  X,
  UserCog,
  CalendarDays,
  Smartphone,
  StoreIcon,
  Truck,
  LucideIcon,
} from 'lucide-react';

interface ChildRouteItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarMenuItem {
  id: string;
  href: string;
  label: string;
  icon: LucideIcon;
  iconColor: string;
  isPlot?: boolean;
  badgeColor?: 'green' | 'red';
  childrenRoutes?: ChildRouteItem[];
}

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const isLoginPage = pathname === '/admin/login' || pathname === '/admin/login/';

  const [collapsed, setCollapsed] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(!isLoginPage);
  const [authorized, setAuthorized] = useState(false);

  const [adminProfile, setAdminProfile] = useState<{
    name: string;
    email: string;
  }>({
    name: 'Administrator',
    email: 'admin@anterin.id',
  });

  const [brand, setBrand] = useState<{
    name: string;
    tagline: string;
    logoUrl: string | null;
    apkIconUrl: string | null;
  }>({
    name: 'ANTERiN',
    tagline: 'TINGGAL PESAN, KAMI ANTERiN!',
    logoUrl: null,
    apkIconUrl: null,
  });

  const sidebarItems: SidebarMenuItem[] = [
    {
      id: 'dashboard',
      href: '/admin',
      label: 'Dashboard',
      icon: LayoutDashboard,
      iconColor: 'text-[#CC001F]',
    },
    {
      id: 'orders',
      href: '/admin/orders',
      label: 'Pesanan',
      icon: ShoppingBag,
      iconColor: 'text-[#009E19]',
    },
    {
      id: 'finance',
      href: '/admin/finance',
      label: 'Keuangan',
      icon: Wallet,
      iconColor: 'text-[#009E19]',
    },
    // PLOT 1: HALAMAN PENJUAL (Otomatis sinkron dari MERCHANT_ROLE_MENUS)
    {
      id: 'plot-merchant',
      href: '/admin/merchant-hub',
      label: 'Halaman Penjual',
      icon: StoreIcon,
      iconColor: 'text-[#009E19]',
      isPlot: true,
      badgeColor: 'green',
      childrenRoutes: MERCHANT_ROLE_MENUS.map((m) => ({
        href: m.href,
        label: m.sidebarLabel,
        icon: m.icon,
      })),
    },
    // PLOT 2: HALAMAN PEMBELI (Otomatis sinkron dari CUSTOMER_ROLE_MENUS)
    {
      id: 'plot-customer',
      href: '/admin/customer-hub',
      label: 'Halaman Pembeli',
      icon: Smartphone,
      iconColor: 'text-[#CC001F]',
      isPlot: true,
      badgeColor: 'red',
      childrenRoutes: CUSTOMER_ROLE_MENUS.map((m) => ({
        href: m.href,
        label: m.sidebarLabel,
        icon: m.icon,
      })),
    },
    // PLOT 3: HALAMAN KURIR (Otomatis sinkron dari DRIVER_ROLE_MENUS)
    {
      id: 'plot-driver',
      href: '/admin/driver-hub',
      label: 'Halaman Kurir',
      icon: Truck,
      iconColor: 'text-[#009E19]',
      isPlot: true,
      badgeColor: 'green',
      childrenRoutes: DRIVER_ROLE_MENUS.map((m) => ({
        href: m.href,
        label: m.sidebarLabel,
        icon: m.icon,
      })),
    },
    {
      id: 'broadcasts',
      href: '/admin/broadcasts',
      label: 'Broadcast',
      icon: Megaphone,
      iconColor: 'text-[#CC001F]',
    },
    {
      id: 'settings',
      href: '/admin/settings',
      label: 'Pengaturan',
      icon: Settings,
      iconColor: 'text-[#0277BD]',
    },
  ];

  // Cek status aktif per item (Dashboard khusus exact match '/admin' agar tidak menyala ganda)
  const isSidebarItemActive = (item: SidebarMenuItem): boolean => {
    if (item.href === '/admin') {
      return pathname === '/admin';
    }
    if (pathname === item.href || pathname.startsWith(`${item.href}/`)) return true;
    if (item.childrenRoutes) {
      return item.childrenRoutes.some(
        (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
      );
    }
    return false;
  };

  // Deteksi jika admin sedang berada di dalam sub-halaman setting milik salah satu plot
  const activeParentPlot = sidebarItems.find(
    (item) =>
      item.isPlot &&
      item.childrenRoutes?.some(
        (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
      )
  );

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) {
        setCheckingAuth(false);
      }
    }, 6000);

    const initAdminLayout = async () => {
      if (isLoginPage) {
        clearTimeout(safetyTimer);
        setCheckingAuth(false);
        return;
      }

      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        if (!isMounted) return;

        if (!session?.user) {
          clearTimeout(safetyTimer);
          window.location.replace('/admin/login');
          return;
        }

        const { data: adminRecord, error: adminErr } = await supabase
          .from('admins')
          .select('id, full_name, email, is_active')
          .eq('id', session.user.id)
          .eq('is_active', true)
          .maybeSingle();

        if (!isMounted) return;

        if (adminErr || !adminRecord) {
          clearTimeout(safetyTimer);
          await supabase.auth.signOut();
          window.location.replace('/admin/login');
          return;
        }

        const resolvedEmail = adminRecord.email || session.user.email || 'admin@anterin.id';
        const resolvedName =
          adminRecord.full_name ||
          session.user.user_metadata?.full_name ||
          resolvedEmail.split('@')[0] ||
          'Administrator';

        setAdminProfile({
          name: resolvedName,
          email: resolvedEmail,
        });
        setAuthorized(true);
        clearTimeout(safetyTimer);
        setCheckingAuth(false);
      } catch {
        clearTimeout(safetyTimer);
        if (isMounted) {
          window.location.replace('/admin/login');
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
          tagline: data.app_tagline || 'TINGGAL PESAN, KAMI ANTERiN!',
          logoUrl: data.web_logo_url || null,
          apkIconUrl: data.apk_icon_url || null,
        });
        if (data.app_name) {
          document.title = `${data.app_name} - Admin Panel`;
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

    void initAdminLayout();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [isLoginPage]);

  if (isLoginPage) {
    return <>{children}</>;
  }

  if (checkingAuth) {
    return (
      <div className="min-h-screen bg-anterin-canvas flex items-center justify-center">
        <AnterinLoader transparent message="Memeriksa sesi administrator..." />
      </div>
    );
  }

  if (!authorized) {
    return null;
  }

  const primaryMobileItems = [
    sidebarItems[0], // Dashboard
    sidebarItems[3], // Halaman Penjual
    sidebarItems[4], // Halaman Pembeli
    sidebarItems[5], // Halaman Kurir
  ];

  const isExtraMenuActive = sidebarItems.some(
    (item) =>
      isSidebarItemActive(item) &&
      !primaryMobileItems.some((primary) => primary.id === item.id)
  );

  const activeChildRoute = activeParentPlot?.childrenRoutes?.find(
    (child) => pathname === child.href || pathname.startsWith(`${child.href}/`)
  );

  const matchedBreadcrumb =
    pathname === '/admin/profile'
      ? {
          parentPlot: undefined,
          label: 'Profil Admin',
          icon: UserCog,
          iconColor: 'text-[#CC001F]',
        }
      : activeParentPlot && activeChildRoute
      ? {
          parentPlot: activeParentPlot,
          label: activeChildRoute.label,
          icon: activeChildRoute.icon,
          iconColor: activeParentPlot.iconColor,
        }
      : (() => {
          const found = sidebarItems.find((item) => isSidebarItemActive(item));
          return {
            parentPlot: undefined,
            label: found?.label || 'Dashboard',
            icon: found?.icon || LayoutDashboard,
            iconColor: found?.iconColor || 'text-[#CC001F]',
          };
        })();

  const ActivePageIcon = matchedBreadcrumb.icon;

  const todayFormatted = new Intl.DateTimeFormat('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  }).format(new Date());

  const handleLogout = async () => {
    await supabase.auth.signOut();
    window.location.replace('/admin/login');
  };

  // Helper warna pill angka modul
  const getCountBadgeStyle = (
    badgeColor: 'green' | 'red' | undefined,
    isActive: boolean
  ) => {
    if (isActive) {
      return badgeColor === 'red'
        ? 'bg-white text-[#CC001F] border-white'
        : 'bg-white text-[#008A15] border-white';
    }
    return badgeColor === 'red'
      ? 'bg-rose-50 text-[#CC001F] border-rose-200'
      : 'bg-emerald-50 text-[#008A15] border-emerald-200';
  };

  return (
    <div className="min-h-screen bg-anterin-canvas flex flex-col lg:flex-row">
      {/* SIDEBAR DESKTOP */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-white text-slate-800 z-30 border-r border-slate-200 transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Perbesar Sidebar' : 'Kecilkan Sidebar'}
          className="absolute -right-3.5 top-7 w-7 h-7 rounded-full bg-[#CC001F] text-white flex items-center justify-center border-2 border-white hover:scale-110 transition cursor-pointer z-40"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        {/* Header Brand Sidebar */}
        <div className="p-3.5 border-b border-slate-200 bg-white flex flex-col items-center justify-center text-center relative shrink-0">
          <div className="absolute top-0 inset-x-0 h-1 flex">
            <div className="w-1/2 bg-[#CC001F]" />
            <div className="w-1/3 bg-[#009E19]" />
            <div className="w-1/6 bg-[#0277BD]" />
          </div>

          {collapsed ? (
            brand.apkIconUrl || brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.apkIconUrl || brand.logoUrl || ''}
                alt={brand.name}
                className="w-10 h-10 rounded-xl object-contain mx-auto"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#CC001F] flex items-center justify-center text-white font-extrabold">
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
                <div className="w-10 h-10 rounded-2xl bg-[#CC001F] flex items-center justify-center text-white mb-1.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
              <p className="font-extrabold text-xs tracking-wide text-slate-800 uppercase mt-1">
                {brand.name} <span className="text-[#CC001F]">ADMIN</span>
              </p>
              <p className="text-[10px] text-[#009E19] font-bold line-clamp-1 px-2">
                {brand.tagline}
              </p>
            </div>
          )}
        </div>

        {/* Menu Sidebar Utama */}
        <nav
          className={`flex-1 px-2.5 pt-4 pb-5 overflow-y-auto flex flex-col justify-start ${
            collapsed ? 'space-y-2' : 'space-y-1.5'
          }`}
        >
          {sidebarItems.map((item, idx) => {
            const Icon = item.icon;
            const isActive = isSidebarItemActive(item);
            const prevItem = idx > 0 ? sidebarItems[idx - 1] : null;
            const showDivider =
              (item.isPlot && !prevItem?.isPlot) || (!item.isPlot && prevItem?.isPlot);
            const subMenuCount = item.childrenRoutes?.length ?? 0;

            return (
              <div key={item.id}>
                {showDivider && (
                  <div className="my-2 border-t border-slate-100">
                    {!collapsed && item.isPlot && (
                      <p className="px-3 pt-2 pb-1 text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                        Plot Halaman Peran
                      </p>
                    )}
                  </div>
                )}

                <Link
                  href={item.href}
                  title={
                    collapsed
                      ? subMenuCount > 0
                        ? `${item.label} (${subMenuCount} menu)`
                        : item.label
                      : undefined
                  }
                  className={`flex items-center ${
                    collapsed ? 'justify-center p-1.5' : 'justify-between px-3 py-2.5'
                  } rounded-xl text-xs font-bold transition ${
                    isActive
                      ? item.isPlot
                        ? item.badgeColor === 'red'
                          ? 'bg-[#CC001F] text-white'
                          : 'bg-[#009E19] text-white'
                        : 'bg-[#CC001F] text-white'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-800'
                  }`}
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`relative ${
                        collapsed ? 'w-9 h-9' : 'w-7 h-7'
                      } rounded-xl flex items-center justify-center shrink-0 transition-all ${
                        isActive ? 'bg-white/20 text-white' : `bg-slate-100 ${item.iconColor}`
                      }`}
                    >
                      <Icon className="w-4 h-4" />

                      {/* Badge angka berwarna saat sidebar collapsed */}
                      {collapsed && subMenuCount > 0 && (
                        <span
                          className={`absolute -top-1 -right-1 min-w-[16px] h-[16px] px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center border ${
                            isActive
                              ? getCountBadgeStyle(item.badgeColor, true)
                              : item.badgeColor === 'red'
                              ? 'bg-[#CC001F] text-white border-white'
                              : 'bg-[#009E19] text-white border-white'
                          }`}
                        >
                          {subMenuCount}
                        </span>
                      )}
                    </span>
                    {!collapsed && <span className="truncate">{item.label}</span>}
                  </div>

                  {/* Pill angka berwarna di sebelah kanan saat sidebar terbuka */}
                  {!collapsed && subMenuCount > 0 && (
                    <span
                      className={`min-w-[22px] h-5 px-1.5 rounded-full text-[10px] font-extrabold inline-flex items-center justify-center shrink-0 border transition-colors ${getCountBadgeStyle(
                        item.badgeColor,
                        isActive
                      )}`}
                    >
                      {subMenuCount}
                    </span>
                  )}

                  {!collapsed && subMenuCount === 0 && isActive && (
                    <span className="w-1.5 h-1.5 rounded-full bg-white shrink-0" />
                  )}
                </Link>
              </div>
            );
          })}
        </nav>
      </aside>

      {/* HEADER MOBILE */}
      <header className="lg:hidden bg-white text-slate-800 sticky top-0 z-30 px-4 py-2.5 flex items-center justify-between border-b border-slate-200 relative">
        <div className="absolute top-0 inset-x-0 h-0.5 flex">
          <div className="w-1/2 bg-[#CC001F]" />
          <div className="w-1/2 bg-[#009E19]" />
        </div>
        <div className="flex items-center gap-2.5 min-w-0">
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#CC001F] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-extrabold text-xs uppercase tracking-wide leading-none text-slate-800 truncate">
              {brand.name} <span className="text-[#CC001F]">ADMIN</span>
            </p>
            <p className="text-[10px] text-[#009E19] font-bold mt-0.5 line-clamp-1">
              {brand.tagline}
            </p>
          </div>
        </div>

        <AdminTopActions
          adminName={adminProfile.name}
          adminEmail={adminProfile.email}
          onLogout={handleLogout}
        />
      </header>

      {/* KONTEN UTAMA + TOP BAR DESKTOP */}
      <div
        className={`flex-1 pb-24 lg:pb-10 transition-all duration-300 ${
          collapsed ? 'lg:pl-20' : 'lg:pl-64'
        }`}
      >
        {/* Top Bar Desktop */}
        <div className="hidden lg:flex items-center justify-between sticky top-0 z-20 bg-white border-b border-slate-200 px-6 py-2.5 relative">
          <div className="absolute top-0 inset-x-0 h-0.5 flex">
            <div className="w-1/2 bg-[#CC001F]" />
            <div className="w-1/2 bg-[#009E19]" />
          </div>

          {/* KIRI: BREADCRUMB */}
          <div className="flex items-center gap-2.5 bg-slate-50 border border-slate-200 px-3 py-1.5 rounded-2xl">
            <span
              className={`w-7 h-7 rounded-xl bg-white border border-slate-200 flex items-center justify-center ${matchedBreadcrumb.iconColor}`}
            >
              <ActivePageIcon className="w-3.5 h-3.5" />
            </span>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold uppercase tracking-wider text-[10px] text-[#CC001F] bg-rose-50 px-2 py-0.5 rounded-md">
                {brand.name}
              </span>
              {matchedBreadcrumb.parentPlot && (
                <>
                  <span className="text-slate-300 font-bold">/</span>
                  <Link
                    href={matchedBreadcrumb.parentPlot.href}
                    className="text-slate-500 hover:text-[#009E19] font-bold transition"
                  >
                    {matchedBreadcrumb.parentPlot.label}
                  </Link>
                </>
              )}
              <span className="text-slate-300 font-bold">/</span>
              <span className="text-slate-800 font-extrabold">{matchedBreadcrumb.label}</span>
            </div>
          </div>

          {/* KANAN: PILL STATUS SISTEM + TANGGAL + NOTIFIKASI & PROFIL */}
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200 text-[11px] font-bold text-slate-600">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#009E19] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#009E19]" />
                </span>
                Online
              </span>
              <span className="text-slate-300">|</span>
              <span className="inline-flex items-center gap-1.5 text-slate-500">
                <CalendarDays className="w-3.5 h-3.5 text-[#CC001F]" />
                {todayFormatted}
              </span>
            </div>

            <AdminTopActions
              adminName={adminProfile.name}
              adminEmail={adminProfile.email}
              onLogout={handleLogout}
            />
          </div>
        </div>

        <main className="max-w-6xl mx-auto px-4 sm:px-6 pt-6">
          <div key={pathname} className="animate-page-enter">
            {children}
          </div>
        </main>
      </div>

      {/* BOTTOM NAVIGATION MOBILE */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white border-t border-slate-200 z-30 grid grid-cols-5 py-1.5 px-1">
        {primaryMobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = isSidebarItemActive(item);
          return (
            <Link
              key={item.id}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition ${
                isActive
                  ? item.badgeColor === 'red' || !item.isPlot
                    ? 'bg-rose-50 text-[#CC001F]'
                    : 'bg-emerald-50 text-[#008A15]'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${
                  isActive
                    ? item.badgeColor === 'red' || !item.isPlot
                      ? 'text-[#CC001F]'
                      : 'text-[#009E19]'
                    : 'text-slate-500'
                }`}
              />
              <span className="truncate max-w-[64px]">
                {item.label.replace('Halaman ', '')}
              </span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition cursor-pointer ${
            mobileMenuOpen || isExtraMenuActive
              ? 'bg-rose-50 text-[#CC001F]'
              : 'text-slate-500 hover:text-slate-800'
          }`}
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4 mb-0.5 text-[#CC001F]" />
          ) : (
            <LayoutGrid
              className={`w-4 h-4 mb-0.5 ${
                isExtraMenuActive ? 'text-[#CC001F]' : 'text-slate-500'
              }`}
            />
          )}
          <span>Lainnya</span>
        </button>
      </nav>

      {/* POPUP DRAWER MENU MOBILE */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 z-20 bg-slate-900/50 backdrop-blur-2xs flex items-end pb-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white text-slate-800 rounded-t-3xl p-5 border-t border-slate-200 space-y-4 relative"
          >
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#009E19]">
                  Navigasi Admin
                </p>
                <h3 className="text-sm font-extrabold text-slate-800">Semua Menu Utama</h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-xl bg-slate-100 text-slate-600 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {sidebarItems.map((item) => {
                const Icon = item.icon;
                const isActive = isSidebarItemActive(item);
                const subMenuCount = item.childrenRoutes?.length ?? 0;
                return (
                  <Link
                    key={item.id}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex items-center justify-between gap-2 p-3 rounded-2xl border transition ${
                      isActive
                        ? item.isPlot
                          ? item.badgeColor === 'red'
                            ? 'bg-[#CC001F] border-[#CC001F] text-white'
                            : 'bg-[#009E19] border-[#009E19] text-white'
                          : 'bg-[#CC001F] border-[#CC001F] text-white'
                        : 'bg-slate-50 border-slate-200 text-slate-700 hover:bg-slate-100'
                    }`}
                  >
                    <div className="flex items-center gap-2 min-w-0">
                      <Icon
                        className={`w-4 h-4 shrink-0 ${isActive ? 'text-white' : item.iconColor}`}
                      />
                      <span className="text-xs font-bold leading-tight truncate">{item.label}</span>
                    </div>

                    {subMenuCount > 0 && (
                      <span
                        className={`min-w-[20px] h-[20px] px-1 rounded-full text-[9px] font-extrabold inline-flex items-center justify-center shrink-0 border ${getCountBadgeStyle(
                          item.badgeColor,
                          isActive
                        )}`}
                      >
                        {subMenuCount}
                      </span>
                    )}
                  </Link>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}