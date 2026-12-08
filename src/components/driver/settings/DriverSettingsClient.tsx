'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import SettingsHeroHeader from './SettingsHeroHeader';
import OperationalPreferencesCard, {
  DriverAppPreferences,
} from './OperationalPreferencesCard';
import AccountSecurityCard from './AccountSecurityCard';

const STORAGE_KEY = 'anterin_driver_app_prefs_v1';

const DEFAULT_PREFS: DriverAppPreferences = {
  autoAcceptOrder: false,
  soundAlert: true,
  keepScreenAwake: true,
  navigationApp: 'google_maps',
};

function playOrderBeepTone() {
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    const ctx = new AudioCtx();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    osc.frequency.setValueAtTime(1174.66, ctx.currentTime + 0.14);
    gain.gain.setValueAtTime(0.25, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  } catch {
    // Abaikan jika browser memblokir audio
  }
}

async function fetchDriverAccountInfo() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from('profiles')
    .select('full_name')
    .eq('id', user.id)
    .single();

  return {
    name: String(profile?.full_name || user.user_metadata?.full_name || 'Mitra Kurir ANTERiN'),
    email: user.email || '',
  };
}

export default function DriverSettingsClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [driverName, setDriverName] = useState('');
  const [driverEmail, setDriverEmail] = useState('');
  const [prefs, setPrefs] = useState<DriverAppPreferences>(DEFAULT_PREFS);
  const [gpsGranted, setGpsGranted] = useState(false);
  const [notifGranted, setNotifGranted] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
    confirmText: string;
    cancelText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      try {
        const saved = localStorage.getItem(STORAGE_KEY);
        if (saved && isMounted) {
          setPrefs({ ...DEFAULT_PREFS, ...JSON.parse(saved) });
        }
      } catch {
        // Fallback default
      }

      if (typeof navigator !== 'undefined' && 'permissions' in navigator) {
        try {
          const geoStatus = await navigator.permissions.query({ name: 'geolocation' });
          if (isMounted) setGpsGranted(geoStatus.state === 'granted');
        } catch {
          // Abaikan pada browser yang tidak mendukung query geolocation
        }
      }

      if (typeof Notification !== 'undefined' && isMounted) {
        setNotifGranted(Notification.permission === 'granted');
      }

      const info = await fetchDriverAccountInfo();
      if (!isMounted) return;
      if (info) {
        setDriverName(info.name);
        setDriverEmail(info.email);
      }
      setLoading(false);
    };

    void init();

    return () => {
      isMounted = false;
    };
  }, []);

  const persistPrefs = (next: DriverAppPreferences) => {
    setPrefs(next);
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
    } catch {
      // Abaikan jika storage penuh
    }
  };

  const handleTogglePref = (key: 'autoAcceptOrder' | 'soundAlert' | 'keepScreenAwake') => {
    const nextValue = !prefs[key];
    persistPrefs({ ...prefs, [key]: nextValue });
    if (key === 'soundAlert' && nextValue) {
      playOrderBeepTone();
    }
  };

  const handleChangeNavApp = (app: 'google_maps' | 'waze') => {
    persistPrefs({ ...prefs, navigationApp: app });
  };

  const handleSendPasswordReset = async () => {
    if (!driverEmail || sendingReset) return;
    setSendingReset(true);

    try {
      const { error } = await supabase.auth.resetPasswordForEmail(driverEmail, {
        redirectTo: `${window.location.origin}/auth/reset-password`,
      });
      if (error) throw error;

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Tautan Reset Terkirim',
        message: 'Silakan cek kotak masuk email kamu untuk mengatur ulang kata sandi akun.',
        detailBadge: driverEmail,
        confirmText: 'Mantap, Mengerti!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : 'Gagal mengirim email reset password.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengirim Email',
        message: msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSendingReset(false);
    }
  };

  const handleClearLocalCache = () => {
    try {
      localStorage.removeItem(STORAGE_KEY);
      setPrefs(DEFAULT_PREFS);
    } catch {
      // Abaikan
    }

    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Cache Aplikasi Dibersihkan!',
      message: 'Preferensi lokal telah dikembalikan ke pengaturan awal.',
      confirmText: 'Mantap, Terima Kasih!',
      onConfirm: closeModal,
    });
  };

  const executeLogout = async () => {
    await supabase.auth.signOut();

    let redirected = false;
    const goToAuth = () => {
      if (redirected) return;
      redirected = true;
      closeModal();
      router.replace('/auth');
    };

    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Berhasil Keluar Akun!',
      message: 'Terima kasih atas kerja kerasmu hari ini. Sampai jumpa di perjalanan berikutnya!',
      confirmText: 'Ke Halaman Masuk',
      onConfirm: goToAuth,
    });

    setTimeout(goToAuth, 1600);
  };

  const handleLogoutClick = () => {
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Keluar dari Akun Mitra?',
      message:
        'Kamu tidak akan menerima notifikasi order masuk sampai masuk kembali ke akun mitra ANTERiN.',
      detailBadge: driverEmail || undefined,
      confirmText: 'Ya, Keluar Sekarang',
      cancelText: 'Batal',
      onConfirm: () => {
        void executeLogout();
      },
    });
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat pengaturan aplikasi..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <SettingsHeroHeader
        driverName={driverName}
        driverEmail={driverEmail}
        gpsGranted={gpsGranted}
        notifGranted={notifGranted}
      />

      <OperationalPreferencesCard
        prefs={prefs}
        onTogglePref={handleTogglePref}
        onChangeNavApp={handleChangeNavApp}
        onTestSound={playOrderBeepTone}
      />

      <AccountSecurityCard
        sendingReset={sendingReset}
        onSendPasswordReset={handleSendPasswordReset}
        onClearLocalCache={handleClearLocalCache}
        onLogout={handleLogoutClick}
      />

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}