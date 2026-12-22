'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ShoppingBag,
  Loader2,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Utensils,
  ShieldCheck,
  Zap,
  User,
  Phone,
  Mail,
  Lock,
  LogIn,
  UserPlus,
  BadgeCheck,
  TicketPercent,
} from 'lucide-react';

interface ModalState {
  isOpen: boolean;
  variant: ModalVariant;
  title: string;
  message: string;
  detailBadge?: string;
  confirmText: string;
  redirectTo?: string;
}

function formatAuthErrorMessage(rawMessage: string): string {
  const lower = rawMessage.toLowerCase();
  if (lower.includes('invalid login credentials')) {
    return 'Email atau password yang kamu masukkan salah. Silakan periksa kembali.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email kamu belum dikonfirmasi. Silakan cek kotak masuk email terlebih dahulu.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan langsung masuk menggunakan akun tersebut.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password minimal harus terdiri dari 6 karakter.';
  }
  return rawMessage || 'Terjadi kesalahan saat memproses permintaan.';
}

export default function CustomerAuthClient() {
  const router = useRouter();
  const [isLogin, setIsLogin] = useState(true);
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [brokenIcon, setBrokenIcon] = useState(false);
  const [brandName, setBrandName] = useState('ANTERiN');

  const [modal, setModal] = useState<ModalState>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Mengerti',
  });

  useEffect(() => {
    supabase
      .from('app_settings')
      .select('app_name')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (data?.app_name) setBrandName(data.app_name);
      });
  }, []);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  const handleModalAction = () => {
    const target = modal.redirectTo;
    setModal((prev) => ({ ...prev, isOpen: false, redirectTo: undefined }));
    if (target) {
      router.push(target);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        const { data: profile } = await supabase
          .from('profiles')
          .select('role, full_name')
          .eq('id', data.user.id)
          .single();

        let destination = '/';
        let roleLabel = 'Akun Pembeli';
        if (profile?.role === 'admin') {
          destination = '/admin';
          roleLabel = 'Administrator';
        } else if (profile?.role === 'merchant') {
          destination = '/merchant';
          roleLabel = 'Mitra Penjual';
        } else if (profile?.role === 'driver') {
          destination = '/driver';
          roleLabel = 'Mitra Kurir';
        }

        const displayName = profile?.full_name || 'Pelanggan';

        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Login Berhasil!',
          message: `Selamat datang kembali, ${displayName}. Kamu akan diarahkan ke halaman utama...`,
          detailBadge: `${roleLabel} • ${email}`,
          confirmText: 'Lanjutkan Sekarang',
          redirectTo: destination,
        });

        setTimeout(() => {
          router.push(destination);
        }, 1500);
      } else {
        const { error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              role: 'customer',
            },
          },
        });
        if (error) throw error;

        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Pendaftaran Berhasil!',
          message:
            'Akun pembeli kamu sudah siap digunakan. Silakan masuk menggunakan email dan password yang baru dibuat.',
          detailBadge: `${fullName} • ${email}`,
          confirmText: 'Lanjut Masuk',
        });
        setIsLogin(true);
        setPassword('');
      }
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses permintaan.';
      setModal({
        isOpen: true,
        variant: 'danger',
        title: isLogin ? 'Gagal Masuk Akun' : 'Pendaftaran Gagal',
        message: formatAuthErrorMessage(raw),
        confirmText: 'Coba Lagi',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col lg:flex-row lg:items-center lg:justify-center sm:p-4 md:p-6">
      {/* CUSTOM MODAL MASKOT ANTERiN */}
      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        onConfirm={handleModalAction}
        onClose={handleModalAction}
      />

      <div className="bg-white w-full max-w-4xl sm:rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 sm:border sm:border-zinc-200 min-h-screen sm:min-h-0 relative">
        {/* Garis Identitas Atas Logo ANTERiN: Merah Speed + Hijau Lintasan */}
        <div className="absolute top-0 inset-x-0 h-1.5 flex z-30">
          <div className="w-1/2 bg-[#E60000]" />
          <div className="w-1/2 bg-[#00B81D]" />
        </div>

        {/* PANEL KIRI: CARBON BLACK + IKON & BADGE BERSIH */}
        <div className="lg:col-span-5 bg-[#111111] px-5 pt-7 pb-8 sm:p-8 text-white flex flex-col justify-between relative">
          <div className="flex items-center justify-between gap-2 mb-4">
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-zinc-900 hover:bg-zinc-800 border border-zinc-700 px-3 py-1.5 rounded-full transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00B81D]" />
              <span>Ganti Peran</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#E60000] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <ShoppingBag className="w-3.5 h-3.5" />
              <span>Akun Pembeli</span>
            </span>
          </div>

          <div className="flex flex-col items-center text-center my-4">
            {/* Elemen 3 Garis Speed Merah & Hijau */}
            <div className="flex items-center gap-1.5 mb-3">
            <span className="w-5 h-1 rounded-full bg-white" />
            <span className="w-8 h-1 rounded-full bg-[#E60000]" />
            <span className="w-5 h-1 rounded-full bg-[#00B81D]" />
            </div>

            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-3xl bg-white border-2 border-[#00B81D] flex items-center justify-center p-3">
                {!brokenIcon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/icons/role-pembeli.png"
                    alt="Pembeli"
                    onError={() => setBrokenIcon(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <ShoppingBag className="w-10 h-10 text-[#E60000]" />
                )}
              </div>
              <div className="w-7 h-7 rounded-xl bg-[#00B81D] text-white border-2 border-[#111111] flex items-center justify-center absolute -bottom-1.5 -right-1.5">
                <BadgeCheck className="w-4 h-4" />
              </div>
            </div>

            {/* Badge Status Resmi */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-zinc-800 text-[10px] font-extrabold uppercase tracking-wider text-zinc-200 mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#E60000]" />
              <span>Member Resmi {brandName}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold leading-snug mb-2">
              Tinggal Pesan, Kami Anterin!
            </h1>
            <p className="text-zinc-300 text-xs sm:text-sm leading-relaxed max-w-xs">
              Pesan jajanan &amp; kebutuhan harian dari warung sekitar {brandName} dengan cepat dan aman.
            </p>
          </div>

          <div className="hidden lg:block space-y-2.5 my-2">
            <div className="flex items-center justify-between gap-2.5 bg-zinc-900 border border-zinc-800 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#E60000]/15 text-[#E60000] flex items-center justify-center shrink-0">
                  <Zap className="w-4 h-4" />
                </div>
                <span className="font-semibold">Pengantaran kilat &amp; tepat waktu</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#E60000] text-white text-[9px] font-extrabold uppercase">
                Cepat
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-zinc-900 border border-zinc-800 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#00B81D]/15 text-[#00B81D] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-semibold">Pesanan terjamin aman sampai tujuan</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#00B81D] text-white text-[9px] font-extrabold uppercase">
                Aman
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-zinc-900 border border-zinc-800 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white/10 text-white flex items-center justify-center shrink-0">
                  <Utensils className="w-4 h-4" />
                </div>
                <span className="font-semibold">Kuliner &amp; toko lokal pilihan</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-zinc-800 border border-zinc-700 text-zinc-200 text-[9px] font-extrabold uppercase">
                Lokal
              </span>
            </div>
          </div>
        </div>

        {/* PANEL KANAN: FORMULIR PEMBELI (FLAT & TANPA SHADOW) */}
        <div className="lg:col-span-7 bg-white -mt-4 sm:mt-0 rounded-t-3xl sm:rounded-none relative z-20 px-5 py-6 sm:p-8 lg:p-10">
          {/* Deretan 3 Badge Sejajar 1 Baris di HP */}
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 mb-4">
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-[#F2FBF4] border border-[#00B81D]/30 text-[#008A15] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <BadgeCheck className="w-3 h-3 text-[#00B81D] shrink-0" />
              <span>Akses Pelanggan</span>
            </span>
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-[#FFF5F5] border border-[#E60000]/25 text-[#E60000] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <TicketPercent className="w-3 h-3 shrink-0" />
              <span>Promo Harian</span>
            </span>
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-zinc-100 border border-zinc-200 text-zinc-700 text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <ShieldCheck className="w-3 h-3 text-[#111111] shrink-0" />
              <span>100% Aman</span>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#E60000]" />
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#111111]">
                  {isLogin ? 'Masuk Pembeli' : 'Daftar Akun Pembeli'}
                </h2>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {isLogin
                  ? 'Masuk untuk mulai memesan & melacak pesananmu'
                  : 'Cukup 1 menit untuk mulai menikmati layanan ANTERiN'}
              </p>
            </div>

            {/* TAB MASUK & DAFTAR HIJAU SOLID */}
            <div className="bg-zinc-100 p-1 rounded-xl grid grid-cols-2 sm:flex text-xs font-bold w-full sm:w-auto shrink-0 border border-zinc-200">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  isLogin
                    ? 'bg-[#00B81D] text-white'
                    : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  !isLogin
                    ? 'bg-[#00B81D] text-white'
                    : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Daftar</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Nama Lengkap <span className="text-[#E60000]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#00B81D]"
                      placeholder="Asep Rahman"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#111111] mb-1">
                    Nomor WhatsApp <span className="text-[#E60000]">*</span>
                  </label>
                  <div className="relative">
                    <Phone className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#00B81D]"
                      placeholder="08123456789"
                    />
                  </div>
                </div>
              </div>
            )}

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1">
                Alamat Email <span className="text-[#E60000]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#00B81D]"
                  placeholder="asep.rahman@email.com"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1">
                Password <span className="text-[#E60000]">*</span>
              </label>
              <div className="relative">
                <Lock className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type={showPassword ? 'text' : 'password'}
                  required
                  minLength={6}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="w-full pl-10 pr-10 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#00B81D]"
                  placeholder="Minimal 6 karakter"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#111111] p-1"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 sm:py-3 active:scale-[0.99] bg-[#00B81D] hover:bg-[#009E19] text-white font-extrabold rounded-full sm:rounded-xl text-sm flex items-center justify-center gap-2 transition cursor-pointer"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : isLogin ? (
                <>
                  <span>Masuk Sekarang</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Daftar Akun Pembeli</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 pt-4 border-t border-zinc-100 flex items-center justify-between text-xs text-zinc-500">
            <Link
              href="/auth"
              className="inline-flex items-center gap-1 font-bold text-zinc-600 hover:text-[#111111] transition"
            >
              <span className="text-[#00B81D]">&larr;</span>
              <span>Pilih Peran Lain</span>
            </Link>
            <Link
              href="/"
              className="inline-flex items-center gap-1 font-bold text-[#111111] hover:text-[#E60000] transition"
            >
              <span>Lihat Menu</span>
              <span className="text-[#E60000]">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}