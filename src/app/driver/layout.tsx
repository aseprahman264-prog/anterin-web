'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import {
  Bike,
  Wallet,
  History,
  UserCircle2,
  LogOut,
  Radio,
  Loader2,
  CheckCircle2,
  Clock,
  ChevronLeft,
  ChevronRight,
  Navigation,
  AlertCircle,
} from 'lucide-react';

export default function DriverLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [collapsed, setCollapsed] = useState(false);

  const [driver, setDriver] = useState<any>(null);
  const [brand, setBrand] = useState<{ name: string; logoUrl: string | null }>({
    name: 'ANTERIN',
    logoUrl: null,
  });

  const [gpsActive, setGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const lastSentGpsRef = useRef<number>(0);

  useEffect(() => {
    const initDriverLayout = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.push('/auth');

      const [settingsRes, profileRes, dRes] = await Promise.all([
        supabase.from('app_settings').select('app_name, web_logo_url').eq('id', 1).single(),
        supabase.from('profiles').select('full_name, role, avatar_url').eq('id', user.id).single(),
        supabase.from('drivers').select('*').eq('id', user.id).single(),
      ]);

      if (profileRes.data && profileRes.data.role !== 'driver') {
        return router.push('/');
      }

      if (settingsRes.data) {
        setBrand({
          name: settingsRes.data.app_name || 'ANTERIN',
          logoUrl: settingsRes.data.web_logo_url || null,
        });
      }

      setDriver({
        ...dRes.data,
        id: user.id,
        full_name: profileRes.data?.full_name || 'MITRA KURIR',
        avatar_url: dRes.data?.photo_url || profileRes.data?.avatar_url || null,
      });
      setLoading(false);
    };

    initDriverLayout();
  }, [router]);

  // Live GPS Broadcaster global selama kurir Online
  useEffect(() => {
    if (!driver?.id || !driver?.is_online) {
      setGpsActive(false);
      return;
    }

    if (typeof window === 'undefined' || !('geolocation' in navigator)) {
      setGpsError('Perangkat tidak mendukung GPS');
      return;
    }

    const pushCoords = async (lat: number, lng: number) => {
      const now = Date.now();
      if (now - lastSentGpsRef.current < 3000) return;
      lastSentGpsRef.current = now;
      setGpsActive(true);
      setGpsError(null);

      await supabase
        .from('drivers')
        .update({
          current_lat: lat,
          current_lng: lng,
          updated_at: new Date().toISOString(),
        })
        .eq('id', driver.id);
    };

    navigator.geolocation.getCurrentPosition(
      (pos) => pushCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setGpsActive(false);
        setGpsError(err.message || 'Izin lokasi GPS belum aktif');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );

    const watchId = navigator.geolocation.watchPosition(
      (pos) => pushCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setGpsActive(false);
        setGpsError(err.message || 'Sinyal GPS terputus');
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    return () => navigator.geolocation.clearWatch(watchId);
  }, [driver?.id, driver?.is_online]);

  const toggleOnlineStatus = async () => {
    if (!driver) return;
    const nextOnline = !driver.is_online;
    setDriver((prev: any) => ({ ...prev, is_online: nextOnline }));

    const { error } = await supabase
      .from('drivers')
      .update({ is_online: nextOnline, updated_at: new Date().toISOString() })
      .eq('id', driver.id);

    if (error) {
      setDriver((prev: any) => ({ ...prev, is_online: !nextOnline }));
    }
  };

  const navItems = [
    {
      href: '/driver',
      label: 'Orderan',
      icon: Bike,
      iconBg: 'bg-amber-500/15 text-amber-400',
      mobileBoxIdle: 'bg-amber-100 text-amber-600',
      mobileBoxActive:
        'bg-gradient-to-br from-amber-500 to-orange-500 text-white shadow-md shadow-amber-500/30',
      mobileTextActive: 'text-amber-600',
      mobileDot: 'bg-amber-500',
    },
    {
      href: '/driver/wallet',
      label: 'Dompet',
      icon: Wallet,
      iconBg: 'bg-sky-500/15 text-sky-400',
      mobileBoxIdle: 'bg-sky-100 text-sky-600',
      mobileBoxActive:
        'bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-md shadow-sky-500/30',
      mobileTextActive: 'text-sky-600',
      mobileDot: 'bg-sky-500',
    },
    {
      href: '/driver/history',
      label: 'Riwayat',
      icon: History,
      iconBg: 'bg-emerald-500/15 text-emerald-400',
      mobileBoxIdle: 'bg-emerald-100 text-emerald-600',
      mobileBoxActive:
        'bg-gradient-to-br from-emerald-500 to-teal-600 text-white shadow-md shadow-emerald-500/30',
      mobileTextActive: 'text-emerald-600',
      mobileDot: 'bg-emerald-500',
    },
    {
      href: '/driver/profile',
      label: 'Profil Kurir',
      icon: UserCircle2,
      iconBg: 'bg-orange-500/15 text-orange-400',
      mobileBoxIdle: 'bg-rose-100 text-rose-600',
      mobileBoxActive:
        'bg-gradient-to-br from-orange-500 to-rose-500 text-white shadow-md shadow-rose-500/30',
      mobileTextActive: 'text-rose-600',
      mobileDot: 'bg-rose-500',
    },
  ];

  if (loading) {
    return (
      <div className="min-h-screen bg-[#faf7f2] flex flex-col items-center justify-center gap-3">
        <Loader2 className="w-9 h-9 text-orange-500 animate-spin" />
        <p className="text-xs font-bold text-zinc-500">Memuat panel mitra kurir...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#faf7f2] flex flex-col lg:flex-row pb-24 lg:pb-0">
      {/* SIDEBAR DESKTOP */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 bg-[#0d0d0f] text-white border-r border-zinc-800/80 z-30 transition-all duration-300 ${
          collapsed ? 'lg:w-[96px]' : 'lg:w-[260px]'
        }`}
      >
        <button
          type="button"
          onClick={() => setCollapsed(!collapsed)}
          title={collapsed ? 'Perluas Sidebar' : 'Kecilkan Sidebar'}
          className="absolute -right-3.5 top-8 w-8 h-8 rounded-full bg-orange-500 hover:bg-orange-600 text-zinc-950 flex items-center justify-center shadow-lg border-2 border-[#0d0d0f] cursor-pointer transition z-40"
        >
          {collapsed ? (
            <ChevronRight className="w-4 h-4 stroke-[2.7]" />
          ) : (
            <ChevronLeft className="w-4 h-4 stroke-[2.7]" />
          )}
        </button>

        {/* Logo ANTERIN Tengah */}
        <div className="pt-6 pb-4 px-4 flex items-center justify-center">
          {brand.logoUrl ? (
            <img
              src={brand.logoUrl}
              alt={brand.name}
              className={`${collapsed ? 'h-10' : 'h-14'} w-auto object-contain transition-all`}
            />
          ) : (
            <span className="font-extrabold text-xl tracking-tight text-orange-400">
              {collapsed ? brand.name.charAt(0) : brand.name}
            </span>
          )}
        </div>

        {/* Kartu Profil Kurir */}
        <div className="px-3.5 mb-5">
          <div
            className={`rounded-2xl bg-[#16161a] border border-zinc-800/90 ${
              collapsed ? 'p-2.5 flex flex-col items-center gap-2' : 'p-3.5 space-y-3'
            }`}
          >
            <div className="flex items-center gap-3 min-w-0">
              {driver?.avatar_url ? (
                <img
                  src={driver.avatar_url}
                  alt={driver.full_name}
                  className="w-11 h-11 rounded-xl object-cover shrink-0 border border-sky-400/40"
                />
              ) : (
                <div className="w-11 h-11 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-inner">
                  <UserCircle2 className="w-7 h-7" />
                </div>
              )}

              {!collapsed && (
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold uppercase tracking-wide text-white truncate">
                    {driver?.full_name}
                  </p>
                  <div className="flex items-center gap-1 mt-0.5">
                    {driver?.is_verified ? (
                      <span className="text-[11px] font-bold text-emerald-400 inline-flex items-center gap-1">
                        <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
                      </span>
                    ) : (
                      <span className="text-[11px] font-bold text-amber-400 inline-flex items-center gap-1">
                        <Clock className="w-3.5 h-3.5" /> Menunggu
                      </span>
                    )}
                  </div>
                </div>
              )}
            </div>

            <button
              type="button"
              onClick={toggleOnlineStatus}
              title={
                driver?.is_online
                  ? 'Kurir Online (Klik untuk Offline)'
                  : 'Kurir Offline (Klik untuk Online)'
              }
              className={`w-full py-2 px-2.5 rounded-xl text-[11px] font-extrabold flex items-center justify-center gap-1.5 border transition cursor-pointer ${
                driver?.is_online
                  ? 'bg-emerald-500/15 border-emerald-500/35 text-emerald-300'
                  : 'bg-zinc-800/80 border-zinc-700 text-zinc-400'
              }`}
            >
              <Radio
                className={`w-4 h-4 shrink-0 ${
                  driver?.is_online ? 'animate-pulse text-emerald-400' : ''
                }`}
              />
              {!collapsed && <span>{driver?.is_online ? 'Online • GPS Aktif' : 'Offline'}</span>}
            </button>
          </div>
        </div>

        {/* Daftar Menu Navigasi Desktop */}
        <nav className="flex-1 px-3.5 space-y-2.5">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                title={collapsed ? item.label : undefined}
                className={`flex items-center ${
                  collapsed ? 'justify-center px-2 py-2.5' : 'gap-3.5 px-3 py-2.5'
                } rounded-2xl text-sm font-extrabold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white shadow-lg shadow-orange-500/25'
                    : 'text-zinc-300 hover:bg-white/5 hover:text-white'
                }`}
              >
                <span
                  className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 transition ${
                    active ? 'bg-white/20 text-white' : item.iconBg
                  }`}
                >
                  <Icon className="w-5 h-5 stroke-[2.2]" />
                </span>
                {!collapsed && <span className="truncate">{item.label}</span>}
              </Link>
            );
          })}
        </nav>

        {/* Tombol Keluar Akun */}
        <div className="p-3.5">
          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/auth');
            }}
            title={collapsed ? 'Keluar Akun' : undefined}
            className="w-full py-3.5 px-3 rounded-2xl bg-[#261217] hover:bg-[#35171e] border border-rose-950/60 text-rose-300 text-xs font-extrabold flex items-center justify-center gap-2.5 transition cursor-pointer"
          >
            <LogOut className="w-5 h-5 shrink-0" />
            {!collapsed && <span>Keluar Akun</span>}
          </button>
        </div>
      </aside>

      {/* HEADER MOBILE */}
      <header className="lg:hidden bg-[#0d0d0f] text-white sticky top-0 z-30 border-b border-zinc-800 px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          {brand.logoUrl ? (
            <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain" />
          ) : (
            <span className="font-extrabold text-base text-orange-400">{brand.name}</span>
          )}
          <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-full bg-orange-500/20 text-orange-300">
            Kurir
          </span>
        </div>

        <button
          type="button"
          onClick={toggleOnlineStatus}
          className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border cursor-pointer ${
            driver?.is_online
              ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300'
              : 'bg-zinc-800 border-zinc-700 text-zinc-400'
          }`}
        >
          <Radio
            className={`w-4 h-4 ${driver?.is_online ? 'animate-pulse text-emerald-400' : ''}`}
          />
          <span>{driver?.is_online ? 'Online' : 'Offline'}</span>
        </button>
      </header>

      {/* KONTEN UTAMA */}
      <main
        className={`flex-1 transition-all duration-300 ${
          collapsed ? 'lg:pl-[96px]' : 'lg:pl-[260px]'
        }`}
      >
        <div className="max-w-5xl mx-auto px-4 sm:px-7 pt-5 pb-12 space-y-5">
          {/* Status Bar Radar GPS Rapi & Elegan */}
          {driver?.is_online && (
            <div className="flex items-center justify-between gap-3 bg-white px-4 py-2.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
              <div className="flex items-center gap-2.5 min-w-0">
                <span
                  className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                    gpsActive
                      ? 'bg-emerald-500/15 text-emerald-600'
                      : 'bg-amber-500/15 text-amber-600'
                  }`}
                >
                  {gpsActive ? (
                    <Navigation className="w-4 h-4" />
                  ) : (
                    <AlertCircle className="w-4 h-4" />
                  )}
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-zinc-900 truncate">
                    {gpsActive ? 'Radar GPS Terhubung' : 'Menghubungkan GPS...'}
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    {gpsActive
                      ? 'Lokasi kurir terpantau live di peta pelanggan'
                      : gpsError || 'Pastikan izin lokasi HP aktif'}
                  </p>
                </div>
              </div>

              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[10px] font-extrabold shrink-0 ${
                  gpsActive
                    ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                }`}
              >
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    gpsActive ? 'bg-emerald-500 animate-ping' : 'bg-amber-500'
                  }`}
                />
                {gpsActive ? 'LIVE' : 'STANDBY'}
              </span>
            </div>
          )}

          {children}
        </div>
      </main>

      {/* BOTTOM NAVIGATION MOBILE / ANDROID (PUTIH BERSIH + IKON WARNA-WARNI) */}
      <nav className="lg:hidden fixed bottom-0 inset-x-0 bg-white/95 backdrop-blur-md border-t border-zinc-200/90 shadow-[0_-6px_24px_rgba(0,0,0,0.06)] px-2 pt-2 pb-2.5 grid grid-cols-4 gap-1 z-30">
        {navItems.map((item) => {
          const Icon = item.icon;
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className="flex flex-col items-center justify-center gap-1 py-1 rounded-2xl transition active:scale-95"
            >
              <div
                className={`w-10 h-10 rounded-2xl flex items-center justify-center transition-all duration-200 ${
                  active ? `${item.mobileBoxActive} -translate-y-0.5 scale-105` : item.mobileBoxIdle
                }`}
              >
                <Icon className="w-5 h-5 stroke-[2.3]" />
              </div>
              <span
                className={`text-[11px] leading-none transition-colors ${
                  active ? `font-extrabold ${item.mobileTextActive}` : 'font-bold text-zinc-600'
                }`}
              >
                {item.label === 'Profil Kurir' ? 'Profil' : item.label}
              </span>
              <span
                className={`w-1.5 h-1.5 rounded-full transition-opacity ${
                  active ? `${item.mobileDot} opacity-100` : 'opacity-0'
                }`}
              />
            </Link>
          );
        })}
      </nav>
    </div>
  );
}