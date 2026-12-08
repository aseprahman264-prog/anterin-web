'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import DriverHeader from './DriverHeader';
import DriverBottomNav from './DriverBottomNav';

export default function DriverShell({ children }: { children: React.ReactNode }) {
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

  const effectiveGpsActive = Boolean(driver?.is_online && gpsActive);

  return (
    <div className="min-h-screen bg-[#f5f6f8] pb-24">
      {/* HEADER HITAM PEKAT ANTERiN */}
      <DriverHeader
        brand={brand}
        driver={driver}
        loadingProfile={loadingProfile}
        onToggleOnline={toggleOnlineStatus}
        effectiveGpsActive={effectiveGpsActive}
        gpsError={gpsError}
      />

      {/* KONTEN UTAMA */}
      <main className="relative z-20 max-w-2xl mx-auto px-4 sm:px-5 -mt-10 space-y-5">
        {children}
      </main>

      {/* BOTTOM NAVIGATION PUTIH BERSIH */}
      <DriverBottomNav avatarUrl={driver?.avatar_url} />
    </div>
  );
}