'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import AdminTopActions from '@/components/admin/AdminTopActions';
import {
  LayoutDashboard,
  Store,
  Bike,
  Users,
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
  SlidersHorizontal,
  Sparkles,
  UtensilsCrossed,
  BadgePercent,
} from 'lucide-react';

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

  const navItems = [
    {
      href: '/admin',
      label: 'Dashboard',
      icon: LayoutDashboard,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/quick-actions',
      label: 'Menu Cepat',
      icon: Sparkles,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/admin/promo-highlights',
      label: 'Sorotan Promo',
      icon: BadgePercent,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/food-categories',
      label: 'Kategori',
      icon: UtensilsCrossed,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/merchants',
      label: 'Penjual',
      icon: Store,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/merchant-features',
      label: 'Fitur Mitra',
      icon: SlidersHorizontal,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/admin/drivers',
      label: 'Kurir',
      icon: Bike,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/admin/customers',
      label: 'Pelanggan',
      icon: Users,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/orders',
      label: 'Pesanan',
      icon: ShoppingBag,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/admin/finance',
      label: 'Keuangan',
      icon: Wallet,
      iconColor: 'text-[#2ECC71]',
    },
    {
      href: '/admin/broadcasts',
      label: 'Broadcast',
      icon: Megaphone,
      iconColor: 'text-[#E60023]',
    },
    {
      href: '/admin/settings',
      label: 'Pengaturan',
      icon: Settings,
      iconColor: 'text-[#1F1F1F]',
    },
  ];

  const primaryMobileItems = [
    navItems[0], // Dashboard
    navItems[4], // Penjual
    navItems[6], // Kurir
    navItems[8], // Pesanan
  ];

  const isExtraMenuActive = [
    '/admin/quick-actions',
    '/admin/promo-highlights',
    '/admin/food-categories',
    '/admin/merchant-features',
    '/admin/customers',
    '/admin/finance',
    '/admin/broadcasts',
    '/admin/settings',
  ].includes(pathname);

  const matchedNav =
    pathname === '/admin/profile'
      ? {
          label: 'Profil Admin',
          icon: UserCog,
          iconColor: 'text-[#E60023]',
        }
      : navItems.find((item) => item.href === pathname) || {
          label: 'Dashboard',
          icon: LayoutDashboard,
          iconColor: 'text-[#E60023]',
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
    window.location.replace('/admin/login');
  };

  return (
    <div className="min-h-screen bg-anterin-canvas flex flex-col lg:flex-row">
      {/* SIDEBAR DESKTOP */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-white/95 backdrop-blur-md text-[#1F1F1F] z-30 border-r border-zinc-200/80 shadow-xs transition-all duration-300 ${
          collapsed ? 'lg:w-20' : 'lg:w-64'
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Perbesar Sidebar' : 'Kecilkan Sidebar'}
          className="absolute -right-3.5 top-7 w-7 h-7 rounded-full bg-[#E60023] text-white flex items-center justify-center shadow-md shadow-[#E60023]/25 border-2 border-white hover:scale-110 transition cursor-pointer z-40"
        >
          {collapsed ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
        </button>

        <div className="p-3.5 border-b border-zinc-100 bg-gradient-to-b from-[#FFF5F6]/70 via-white to-white flex flex-col items-center justify-center text-center relative shrink-0">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />

          {collapsed ? (
            brand.apkIconUrl || brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={brand.apkIconUrl || brand.logoUrl || ''}
                alt={brand.name}
                className="w-10 h-10 rounded-xl object-contain mx-auto"
              />
            ) : (
              <div className="w-10 h-10 rounded-xl bg-[#E60023] flex items-center justify-center text-white font-extrabold">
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
                <div className="w-10 h-10 rounded-2xl bg-[#E60023] flex items-center justify-center text-white shadow-md mb-1.5">
                  <ShieldCheck className="w-5 h-5" />
                </div>
              )}
              <p className="font-extrabold text-xs tracking-wide text-[#1F1F1F] uppercase mt-1">
                {brand.name} <span className="text-[#E60023]">ADMIN</span>
              </p>
              <p className="text-[10px] text-[#2ECC71] font-bold line-clamp-1 px-2">
                {brand.tagline}
              </p>
            </div>
          )}
        </div>

        <nav
          className={`flex-1 px-2.5 pt-4 pb-4 overflow-y-auto flex flex-col justify-start ${
            collapsed ? 'space-y-2' : 'space-y-1'
          }`}
        >
          {navItems.map((item) => {
            const Icon = item.icon;
            const isActive = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center ${
                  collapsed ? 'justify-center p-1.5' : 'justify-between px-3 py-2.5'
                } rounded-xl text-xs font-bold transition ${
                  isActive
                    ? 'bg-[#E60023] text-white shadow-md shadow-[#E60023]/20'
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

                {!collapsed && isActive && (
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71] shrink-0" />
                )}
              </Link>
            );
          })}
        </nav>
      </aside>

      {/* HEADER MOBILE */}
      <header className="lg:hidden bg-white/95 backdrop-blur-md text-[#1F1F1F] sticky top-0 z-30 px-4 py-2.5 flex items-center justify-between shadow-2xs border-b border-zinc-200 relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="flex items-center gap-2.5 min-w-0">
          {brand.logoUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain shrink-0" />
          ) : (
            <div className="w-8 h-8 rounded-lg bg-[#E60023] flex items-center justify-center text-white shrink-0">
              <ShieldCheck className="w-4 h-4" />
            </div>
          )}
          <div className="min-w-0">
            <p className="font-extrabold text-xs uppercase tracking-wide leading-none text-[#1F1F1F] truncate">
              {brand.name} <span className="text-[#E60023]">ADMIN</span>
            </p>
            <p className="text-[10px] text-[#2ECC71] font-bold mt-0.5 line-clamp-1">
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
        <div className="hidden lg:flex items-center justify-between sticky top-0 z-20 bg-white/85 backdrop-blur-md border-b border-zinc-200/80 px-6 py-2.5 relative">
          <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023]/60 via-transparent to-[#2ECC71]/60" />

          {/* KIRI: BREADCRUMB BERSIH */}
          <div className="flex items-center gap-2.5 bg-gradient-to-r from-[#FFF5F6] via-white to-emerald-50/50 border border-zinc-200/80 px-3 py-1.5 rounded-2xl shadow-2xs">
            <span
              className={`w-7 h-7 rounded-xl bg-white border border-zinc-200/70 flex items-center justify-center shadow-2xs ${matchedNav.iconColor}`}
            >
              <ActivePageIcon className="w-3.5 h-3.5" />
            </span>

            <div className="flex items-center gap-2 text-xs">
              <span className="font-extrabold uppercase tracking-wider text-[10px] text-[#E60023] bg-[#E60023]/10 px-2 py-0.5 rounded-md">
                {brand.name}
              </span>
              <span className="text-zinc-300 font-bold">/</span>
              <span className="text-[#1F1F1F] font-extrabold">{matchedNav.label}</span>
            </div>
          </div>

          {/* KANAN: PILL STATUS SISTEM + TANGGAL + NOTIFIKASI & PROFIL */}
          <div className="flex items-center gap-3">
            <div className="hidden xl:flex items-center gap-2.5 px-3 py-1.5 rounded-xl bg-zinc-50/90 border border-zinc-200/70 text-[11px] font-bold text-zinc-600">
              <span className="inline-flex items-center gap-1.5 text-emerald-700">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#2ECC71] opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-[#2ECC71]" />
                </span>
                Online
              </span>
              <span className="text-zinc-300">|</span>
              <span className="inline-flex items-center gap-1.5 text-zinc-500">
                <CalendarDays className="w-3.5 h-3.5 text-[#E60023]" />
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
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-zinc-200 z-30 grid grid-cols-5 py-1.5 px-1 shadow-xl">
        {primaryMobileItems.map((item) => {
          const Icon = item.icon;
          const isActive = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition ${
                isActive ? 'bg-[#E60023]/10 text-[#E60023]' : 'text-zinc-500 hover:text-[#1F1F1F]'
              }`}
            >
              <Icon
                className={`w-4 h-4 mb-0.5 ${isActive ? 'text-[#E60023]' : 'text-zinc-500'}`}
              />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <button
          type="button"
          onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          className={`flex flex-col items-center justify-center py-1 rounded-xl text-[10px] font-bold transition cursor-pointer ${
            mobileMenuOpen || isExtraMenuActive
              ? 'bg-[#E60023]/10 text-[#E60023]'
              : 'text-zinc-500 hover:text-[#1F1F1F]'
          }`}
        >
          {mobileMenuOpen ? (
            <X className="w-4 h-4 mb-0.5 text-[#E60023]" />
          ) : (
            <LayoutGrid
              className={`w-4 h-4 mb-0.5 ${
                isExtraMenuActive ? 'text-[#E60023]' : 'text-zinc-500'
              }`}
            />
          )}
          <span>Menu</span>
        </button>
      </nav>

      {/* POPUP DRAWER SEMUA MENU MOBILE */}
      {mobileMenuOpen && (
        <div
          onClick={() => setMobileMenuOpen(false)}
          className="lg:hidden fixed inset-0 z-20 bg-black/40 backdrop-blur-xs flex items-end pb-16"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full bg-white text-[#1F1F1F] rounded-t-3xl p-5 border-t border-zinc-200 shadow-2xl space-y-4 relative overflow-hidden"
          >
            <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
                  Navigasi Lengkap
                </p>
                <h3 className="text-sm font-extrabold text-[#1F1F1F]">Semua Menu Admin</h3>
              </div>
              <button
                type="button"
                onClick={() => setMobileMenuOpen(false)}
                className="p-1.5 rounded-xl bg-zinc-100 text-zinc-600 hover:text-[#1F1F1F]"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-4 gap-2.5">
              {navItems.map((item) => {
                const Icon = item.icon;
                const isActive = pathname === item.href;
                return (
                  <Link
                    key={item.href}
                    href={item.href}
                    onClick={() => setMobileMenuOpen(false)}
                    className={`flex flex-col items-center justify-center p-3 rounded-2xl border text-center transition ${
                      isActive
                        ? 'bg-[#E60023] border-[#E60023] text-white shadow-md shadow-[#E60023]/20'
                        : 'bg-zinc-50 border-zinc-200 text-zinc-700 hover:bg-zinc-100'
                    }`}
                  >
                    <Icon
                      className={`w-5 h-5 mb-1.5 ${isActive ? 'text-white' : item.iconColor}`}
                    />
                    <span className="text-[11px] font-bold leading-tight">{item.label}</span>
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