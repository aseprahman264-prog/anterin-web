/* eslint-disable @next/next/no-img-element */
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
  Radio,
  Navigation,
  AlertCircle,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function DriverShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [loadingProfile, setLoadingProfile] = useState(true);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [driver, setDriver] = useState<any>(null);
  const [brand, setBrand] = useState<{ name: string; logoUrl: string | null }>({
    name: 'ANTERIN',
    logoUrl: null,
  });

  const [gpsActive, setGpsActive] = useState(false);
  const [gpsError, setGpsError] = useState<string | null>(null);
  const lastSentGpsRef = useRef<number>(0);

  useEffect(() => {
    let isMounted = true;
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

      if (!isMounted) return;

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
      setLoadingProfile(false);
    };

    void initDriverLayout();
    return () => {
      isMounted = false;
    };
  }, [router]);

  // Live GPS Broadcaster global selama kurir Online
  useEffect(() => {
    if (!driver?.id || !driver?.is_online) return;
    if (typeof window === 'undefined' || !('geolocation' in navigator)) return;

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
      (pos) => void pushCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setGpsActive(false);
        setGpsError(err.message || 'Izin lokasi GPS belum aktif');
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );

    const watchId = navigator.geolocation.watchPosition(
      (pos) => void pushCoords(pos.coords.latitude, pos.coords.longitude),
      (err) => {
        setGpsActive(false);
        setGpsError(err.message || 'Sinyal GPS terputus');
      },
      { enableHighAccuracy: true, maximumAge: 3000, timeout: 10000 }
    );

    return () => {
      navigator.geolocation.clearWatch(watchId);
      setGpsActive(false);
    };
  }, [driver?.id, driver?.is_online]);

  const toggleOnlineStatus = async () => {
    if (!driver) return;
    const nextOnline = !driver.is_online;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    setDriver((prev: any) => ({ ...prev, is_online: nextOnline }));

    const { error } = await supabase
      .from('drivers')
      .update({ is_online: nextOnline, updated_at: new Date().toISOString() })
      .eq('id', driver.id);

    if (error) {
      // eslint-disable-next-line @typescript-eslint/no-explicit-any
      setDriver((prev: any) => ({ ...prev, is_online: !nextOnline }));
    }
  };

  const navItems = [
    { href: '/driver', label: 'Beranda', icon: Bike },
    { href: '/driver/wallet', label: 'Dompet', icon: Wallet },
    { href: '/driver/history', label: 'Riwayat', icon: History },
    { href: '/driver/profile', label: 'Akun', icon: UserCircle2 },
  ];

  const effectiveGpsActive = Boolean(driver?.is_online && gpsActive);

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-24">
      {/* HEADER HITAM PEKAT ANTERiN */}
      <header className="relative z-10 bg-[#0d0d0f] text-white pt-4 pb-16 px-4 sm:px-6 rounded-b-[2rem] shadow-md overflow-hidden">
        <div className="pointer-events-none absolute -top-14 -right-14 w-48 h-48 rounded-full bg-red-600/20 blur-2xl" />
        <div className="pointer-events-none absolute -bottom-12 -left-12 w-44 h-44 rounded-full bg-green-600/15 blur-2xl" />

        <div className="relative z-10 max-w-2xl mx-auto space-y-4">
          {/* Baris Atas: Logo + Status On-Bid */}
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              {brand.logoUrl ? (
                <img src={brand.logoUrl} alt={brand.name} className="h-8 w-auto object-contain" />
              ) : (
                <span className="font-black text-lg tracking-tight text-white">
                  ANTER<span className="text-red-500">i</span>N
                </span>
              )}
              <span className="text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full bg-red-600/20 text-red-400 border border-red-500/35">
                Mitra Kurir
              </span>
            </div>

            {loadingProfile ? (
              <div className="w-24 h-7 rounded-full bg-zinc-800 animate-pulse" />
            ) : (
              <button
                type="button"
                onClick={toggleOnlineStatus}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  driver?.is_online
                    ? 'bg-green-600 hover:bg-green-500 text-white shadow-md shadow-green-600/30'
                    : 'bg-zinc-800/90 text-zinc-300 border border-zinc-700 hover:bg-zinc-800'
                }`}
              >
                <Radio
                  className={`w-3.5 h-3.5 ${
                    driver?.is_online ? 'animate-pulse text-white' : 'text-zinc-400'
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
                  <div className="w-11 h-11 rounded-2xl bg-zinc-800 animate-pulse shrink-0" />
                  <div className="space-y-1.5">
                    <div className="w-28 h-2.5 rounded bg-zinc-800 animate-pulse" />
                    <div className="w-36 h-4 rounded bg-zinc-800 animate-pulse" />
                  </div>
                </>
              ) : (
                <>
                  {driver?.avatar_url ? (
                    <img
                      src={driver.avatar_url}
                      alt={driver.full_name}
                      className="w-11 h-11 rounded-2xl object-cover border-2 border-red-500/70 shrink-0"
                    />
                  ) : (
                    <div className="w-11 h-11 rounded-2xl bg-zinc-900 border border-red-500/40 flex items-center justify-center shrink-0">
                      <UserCircle2 className="w-6 h-6 text-red-500" />
                    </div>
                  )}
                  <div className="min-w-0">
                    <p className="text-[11px] text-zinc-400 font-semibold">
                      Tinggal Pesan, Kami Anterin!
                    </p>
                    <div className="flex items-center gap-1.5">
                      <h1 className="text-sm sm:text-base font-extrabold text-white truncate">
                        {driver?.full_name || 'MITRA KURIR'}
                      </h1>
                      {driver?.is_verified ? (
                        <CheckCircle2 className="w-4 h-4 text-green-400 shrink-0" />
                      ) : (
                        <Clock className="w-4 h-4 text-red-400 shrink-0" />
                      )}
                    </div>
                  </div>
                </>
              )}
            </div>

            {!loadingProfile && driver?.is_online && (
              <div
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold flex items-center gap-1.5 border shrink-0 ${
                  effectiveGpsActive
                    ? 'bg-green-600/20 border-green-500/40 text-green-300'
                    : 'bg-red-600/20 border-red-500/40 text-red-300'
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

      {/* KONTEN UTAMA */}
      <main className="relative z-20 max-w-2xl mx-auto px-4 sm:px-5 -mt-10 space-y-5">
        {children}
      </main>

      {/* BOTTOM NAVIGATION PUTIH BERSIH */}
      <nav className="fixed bottom-0 inset-x-0 bg-white border-t border-zinc-200/85 shadow-[0_-4px_20px_rgba(0,0,0,0.06)] z-50">
        <div className="max-w-2xl mx-auto px-2 grid grid-cols-4">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className="relative flex flex-col items-center justify-center gap-1 pt-2.5 pb-2 transition active:scale-95"
              >
                <span
                  className={`absolute top-0 inset-x-5 h-[3px] rounded-b-full transition-opacity ${
                    active ? 'bg-red-600 opacity-100' : 'opacity-0'
                  }`}
                />
                <div
                  className={`w-8 h-8 rounded-full flex items-center justify-center transition-colors ${
                    active ? 'bg-red-600 text-white shadow-xs shadow-red-600/30' : 'text-zinc-500'
                  }`}
                >
                  <Icon className="w-4 h-4 stroke-[2.3]" />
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
          })}
        </div>
      </nav>
    </div>
  );
}