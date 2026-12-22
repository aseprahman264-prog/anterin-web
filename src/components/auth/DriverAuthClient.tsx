'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Bike,
  Loader2,
  Upload,
  Image as ImageIcon,
  Eye,
  EyeOff,
  ArrowLeft,
  ArrowRight,
  Navigation,
  ShieldCheck,
  Banknote,
  BadgeCheck,
  Zap,
  LogIn,
  UserPlus,
  User,
  Phone,
  Mail,
  Lock,
  CarFront,
  Hash,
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
    return 'Email atau password kurir yang kamu masukkan salah. Silakan periksa kembali.';
  }
  if (lower.includes('email not confirmed')) {
    return 'Email kurir belum dikonfirmasi. Silakan cek kotak masuk email terlebih dahulu.';
  }
  if (lower.includes('user already registered') || lower.includes('already been registered')) {
    return 'Email ini sudah terdaftar. Silakan langsung masuk ke dashboard kurir.';
  }
  if (lower.includes('password should be at least')) {
    return 'Password minimal harus terdiri dari 6 karakter.';
  }
  return rawMessage || 'Terjadi kesalahan saat memproses permintaan.';
}

export default function DriverAuthClient() {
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

  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Motor');
  const [driverPhotoFile, setDriverPhotoFile] = useState<File | null>(null);
  const [driverPhotoPreview, setDriverPhotoPreview] = useState<string | null>(null);
  const [vehiclePhotoFile, setVehiclePhotoFile] = useState<File | null>(null);
  const [vehiclePhotoPreview, setVehiclePhotoPreview] = useState<string | null>(null);

  const handleModalAction = () => {
    const target = modal.redirectTo;
    setModal((prev) => ({ ...prev, isOpen: false, redirectTo: undefined }));
    if (target) {
      router.push(target);
    }
  };

  const handleFileChange = (
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (url: string | null) => void
  ) => {
    setFile(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const uploadToStorage = async (file: File, folder: string, userId: string): Promise<string> => {
    const ext = file.name.split('.').pop();
    const filePath = `${folder}/${userId}-${Date.now()}.${ext}`;
    const { error: uploadErr } = await supabase.storage
      .from('avatars')
      .upload(filePath, file, { upsert: true });

    if (uploadErr) throw new Error(`Gagal upload file (${folder}): ${uploadErr.message}`);

    const { data } = supabase.storage.from('avatars').getPublicUrl(filePath);
    return data.publicUrl;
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
        if (profile?.role === 'driver') {
          destination = '/driver';
          roleLabel = 'Mitra Kurir';
        } else if (profile?.role === 'merchant') {
          destination = '/merchant';
          roleLabel = 'Mitra Penjual';
        } else if (profile?.role === 'admin') {
          destination = '/admin';
          roleLabel = 'Administrator';
        }

        const displayName = profile?.full_name || 'Mitra Kurir';

        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Login Kurir Berhasil!',
          message: `Selamat bertugas, ${displayName}. Mengarahkan ke dashboard pengantaran...`,
          detailBadge: `${roleLabel} • ${email}`,
          confirmText: 'Mulai Terima Order',
          redirectTo: destination,
        });

        setTimeout(() => {
          router.push(destination);
        }, 1500);
      } else {
        if (!driverPhotoFile || !vehiclePhotoFile) {
          throw new Error('Kurir wajib mengunggah Foto Profil/Selfie dan Foto Kendaraan/STNK.');
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone,
              role: 'driver',
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          const photoUrl = await uploadToStorage(driverPhotoFile, 'driver-photos', data.user.id);
          const vehiclePhotoUrl = await uploadToStorage(
            vehiclePhotoFile,
            'driver-vehicles',
            data.user.id
          );

          const { error: dErr } = await supabase.from('drivers').insert({
            id: data.user.id,
            plate_number: plateNumber.toUpperCase(),
            vehicle_type: vehicleType,
            photo_url: photoUrl || null,
            vehicle_photo_url: vehiclePhotoUrl || null,
            current_location: 'POINT(106.8272 -6.1754)',
          });
          if (dErr) throw new Error('Gagal simpan data kurir: ' + dErr.message);
        }

        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Pendaftaran Kurir Berhasil!',
          message: `Akun Mitra Kurir atas nama ${fullName} (${plateNumber.toUpperCase()}) berhasil dibuat. Silakan masuk untuk mulai menerima order.`,
          detailBadge: `${plateNumber.toUpperCase()} • ${email}`,
          confirmText: 'Lanjut Masuk Kurir',
        });
        setIsLogin(true);
        setPassword('');
      }
    } catch (err: unknown) {
      const raw = err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses permintaan.';
      setModal({
        isOpen: true,
        variant: 'danger',
        title: isLogin ? 'Gagal Masuk Kurir' : 'Pendaftaran Kurir Gagal',
        message: formatAuthErrorMessage(raw),
        confirmText: 'Coba Lagi',
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-[#FFF5F5] flex flex-col lg:flex-row lg:items-center lg:justify-center sm:p-4 md:p-6">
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

      <div className="bg-white w-full max-w-5xl sm:rounded-[32px] overflow-hidden grid grid-cols-1 lg:grid-cols-12 sm:border sm:border-zinc-200 min-h-screen sm:min-h-0 relative">
        {/* Garis Identitas Atas Logo ANTERiN: Crimson Red + Carbon Black + Track Green */}
        <div className="absolute top-0 inset-x-0 h-1.5 flex z-30">
          <div className="w-1/2 bg-[#E60000]" />
          <div className="w-1/6 bg-[#111111]" />
          <div className="w-1/3 bg-[#00B81D]" />
        </div>

        {/* PANEL KIRI: CRIMSON RED SOLID (#E60000) — KARAKTER SPEED KHUSUS KURIR */}
        <div className="lg:col-span-5 bg-[#E60000] px-5 pt-7 pb-8 sm:p-8 text-white flex flex-col justify-between relative">
          <div className="flex items-center justify-between gap-2 mb-4">
            <Link
              href="/auth"
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-[#111111] hover:bg-zinc-800 px-3 py-1.5 rounded-full transition"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#00B81D]" />
              <span>Ganti Peran</span>
            </Link>

            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#111111] text-white text-[11px] font-extrabold uppercase tracking-wider">
              <Bike className="w-3.5 h-3.5 text-[#00B81D]" />
              <span>Mitra Kurir</span>
            </span>
          </div>

          <div className="flex flex-col items-center text-center my-4">
            {/* Elemen 3 Garis Speed Putih, Hitam & Hijau di Atas Ikon */}
            <div className="flex items-center gap-1.5 mb-3">
              <span className="w-5 h-1 rounded-full bg-white" />
              <span className="w-8 h-1 rounded-full bg-[#111111]" />
              <span className="w-5 h-1 rounded-full bg-[#00B81D]" />
            </div>

            <div className="relative mb-4">
              <div className="w-20 h-20 rounded-3xl bg-white border-2 border-[#111111] flex items-center justify-center p-3">
                {!brokenIcon ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src="/icons/role-kurir.png"
                    alt="Mitra Kurir"
                    onError={() => setBrokenIcon(true)}
                    className="w-full h-full object-contain"
                  />
                ) : (
                  <Bike className="w-10 h-10 text-[#E60000]" />
                )}
              </div>
              <div className="w-7 h-7 rounded-xl bg-[#00B81D] text-white border-2 border-[#E60000] flex items-center justify-center absolute -bottom-1.5 -right-1.5">
                <BadgeCheck className="w-4 h-4" />
              </div>
            </div>

            {/* Badge Status Resmi */}
            <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#B80000] border border-white/25 text-[10px] font-extrabold uppercase tracking-wider text-white mb-2.5">
              <span className="w-1.5 h-1.5 rounded-full bg-[#00B81D]" />
              <span>Armada Resmi {brandName}</span>
            </div>

            <h1 className="text-xl sm:text-2xl font-extrabold leading-snug mb-2">
              Antar Pesanan Sekitar &amp; Raih Penghasilan Harian
            </h1>
            <p className="text-white/95 text-xs sm:text-sm leading-relaxed max-w-sm">
              Jadwal fleksibel, rute pengantaran dekat, dan notifikasi order real-time langsung di ponselmu.
            </p>
          </div>

          <div className="hidden lg:block space-y-2.5 my-2">
            <div className="flex items-center justify-between gap-2.5 bg-[#C40000] border border-white/20 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#111111] text-white flex items-center justify-center shrink-0">
                  <Navigation className="w-4 h-4 text-[#00B81D]" />
                </div>
                <span className="font-semibold">Titik jemput &amp; tujuan jelas di peta</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#111111] text-white text-[9px] font-extrabold uppercase">
                Akurat
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-[#C40000] border border-white/20 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-[#00B81D] text-white flex items-center justify-center shrink-0">
                  <Banknote className="w-4 h-4" />
                </div>
                <span className="font-semibold">Ongkos kirim transparan setiap antar</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-[#00B81D] text-white text-[9px] font-extrabold uppercase">
                Cair
              </span>
            </div>

            <div className="flex items-center justify-between gap-2.5 bg-[#C40000] border border-white/20 p-3 rounded-2xl text-xs">
              <div className="flex items-center gap-2.5">
                <div className="w-7 h-7 rounded-lg bg-white text-[#111111] flex items-center justify-center shrink-0">
                  <ShieldCheck className="w-4 h-4" />
                </div>
                <span className="font-semibold">Akun terverifikasi &amp; dukungan admin</span>
              </div>
              <span className="px-2 py-0.5 rounded-md bg-white text-[#111111] text-[9px] font-extrabold uppercase">
                Aman
              </span>
            </div>
          </div>
        </div>

        {/* PANEL KANAN: FORMULIR KURIR (FLAT & TANPA SHADOW) */}
        <div className="lg:col-span-7 bg-white -mt-4 sm:mt-0 rounded-t-3xl sm:rounded-none relative z-20 px-5 py-6 sm:p-8 lg:p-10 lg:max-h-[92vh] lg:overflow-y-auto">
          {/* Deretan 3 Badge Sejajar 1 Baris di HP */}
          <div className="grid grid-cols-3 sm:flex sm:flex-wrap items-center gap-1.5 mb-4">
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-[#F2FBF4] border border-[#00B81D]/35 text-[#008A15] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <BadgeCheck className="w-3 h-3 text-[#00B81D] shrink-0" />
              <span>Mitra Kurir</span>
            </span>
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-[#FFF5F5] border border-[#E60000]/30 text-[#E60000] text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <Zap className="w-3 h-3 shrink-0" />
              <span>Order Kilat</span>
            </span>
            <span className="inline-flex items-center justify-center gap-1 px-2 py-1 sm:px-2.5 rounded-full bg-[#111111] text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-tight whitespace-nowrap">
              <ShieldCheck className="w-3 h-3 text-[#00B81D] shrink-0" />
              <span>Terverifikasi</span>
            </span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-xs bg-[#E60000]" />
                <h2 className="text-lg sm:text-2xl font-extrabold text-[#111111]">
                  {isLogin ? 'Masuk Mitra Kurir' : 'Daftar Mitra Kurir'}
                </h2>
              </div>
              <p className="text-xs text-zinc-500 mt-0.5">
                {isLogin
                  ? 'Aktifkan status siap antar dan terima orderan masuk'
                  : 'Lengkapi data diri dan kendaraan untuk verifikasi kurir'}
              </p>
            </div>

            {/* TAB MASUK KURIR & DAFTAR KURIR HIJAU SOLID */}
            <div className="bg-zinc-100 p-1 rounded-xl grid grid-cols-2 sm:flex text-xs font-bold w-full sm:w-auto shrink-0 border border-zinc-200">
              <button
                type="button"
                onClick={() => setIsLogin(true)}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  isLogin ? 'bg-[#00B81D] text-white' : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                <LogIn className="w-3.5 h-3.5" />
                <span>Masuk Kurir</span>
              </button>
              <button
                type="button"
                onClick={() => setIsLogin(false)}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition flex items-center justify-center gap-1.5 cursor-pointer ${
                  !isLogin ? 'bg-[#00B81D] text-white' : 'text-zinc-600 hover:text-[#111111]'
                }`}
              >
                <UserPlus className="w-3.5 h-3.5" />
                <span>Daftar Kurir</span>
              </button>
            </div>
          </div>

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <>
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

                <div className="p-4 bg-[#FFF5F5] rounded-2xl space-y-3.5 border border-[#E60000]/25">
                  <div className="flex items-center gap-2 text-[#111111]">
                    <div className="w-6 h-6 rounded-lg bg-[#E60000] text-white flex items-center justify-center shrink-0">
                      <Bike className="w-3.5 h-3.5" />
                    </div>
                    <p className="text-xs font-extrabold uppercase tracking-wider">
                      Data Kendaraan &amp; Verifikasi Kurir
                    </p>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1">
                        Jenis Kendaraan
                      </label>
                      <div className="relative">
                        <CarFront className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <select
                          value={vehicleType}
                          onChange={(e) => setVehicleType(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#111111] focus:outline-none focus:border-[#00B81D]"
                        >
                          <option value="Motor">Sepeda Motor</option>
                          <option value="Mobil">Mobil / Pickup</option>
                          <option value="Sepeda Listrik">Sepeda Listrik</option>
                        </select>
                      </div>
                    </div>
                    <div>
                      <label className="block text-xs font-semibold text-[#111111] mb-1">
                        Nomor Plat <span className="text-[#E60000]">*</span>
                      </label>
                      <div className="relative">
                        <Hash className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
                        <input
                          type="text"
                          required
                          value={plateNumber}
                          onChange={(e) => setPlateNumber(e.target.value)}
                          className="w-full pl-9 pr-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#111111] uppercase font-mono focus:outline-none focus:border-[#00B81D]"
                          placeholder="F 1234 ABC"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                    <label className="cursor-pointer border-2 border-dashed border-[#00B81D]/40 hover:border-[#00B81D] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                      {driverPhotoPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={driverPhotoPreview}
                          alt="Preview Foto Kurir"
                          className="w-16 h-16 rounded-full object-cover border border-zinc-200 mb-1.5"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#F2FBF4] text-[#00B81D] border border-[#00B81D]/30 flex items-center justify-center mb-1.5">
                          <Upload className="w-4 h-4" />
                        </div>
                      )}
                      <span className="text-xs font-bold text-[#111111]">
                        Foto Profil / Selfie <span className="text-[#E60000]">*</span>
                      </span>
                      <span className="text-[10px] text-zinc-400">Wajib untuk identitas</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange(
                            e.target.files?.[0] || null,
                            setDriverPhotoFile,
                            setDriverPhotoPreview
                          )
                        }
                      />
                    </label>

                    <label className="cursor-pointer border-2 border-dashed border-[#E60000]/35 hover:border-[#E60000] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                      {vehiclePhotoPreview ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={vehiclePhotoPreview}
                          alt="Preview Kendaraan"
                          className="w-full h-16 rounded-lg object-cover border border-zinc-200 mb-1.5"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-full bg-[#FFF5F5] text-[#E60000] border border-[#E60000]/25 flex items-center justify-center mb-1.5">
                          <ImageIcon className="w-4 h-4" />
                        </div>
                      )}
                      <span className="text-xs font-bold text-[#111111]">
                        Foto Motor / STNK <span className="text-[#E60000]">*</span>
                      </span>
                      <span className="text-[10px] text-zinc-400">Wajib untuk verifikasi admin</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) =>
                          handleFileChange(
                            e.target.files?.[0] || null,
                            setVehiclePhotoFile,
                            setVehiclePhotoPreview
                          )
                        }
                      />
                    </label>
                  </div>
                </div>
              </>
            )}

            {/* KOLOM EMAIL KURIR & PASSWORD SUSUN KE BAWAH */}
            <div>
              <label className="block text-xs font-bold text-[#111111] mb-1">
                Email Kurir <span className="text-[#E60000]">*</span>
              </label>
              <div className="relative">
                <Mail className="w-4 h-4 text-zinc-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full pl-10 pr-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#111111] focus:outline-none focus:border-[#00B81D]"
                  placeholder="asep.kurir@email.com"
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
                  <span>Masuk Dashboard Kurir</span>
                  <ArrowRight className="w-4 h-4" />
                </>
              ) : (
                <>
                  <span>Daftar Mitra Kurir Sekarang</span>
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
              href="/auth/merchant"
              className="inline-flex items-center gap-1 font-bold text-[#111111] hover:text-[#E60000] transition"
            >
              <span>Portal Penjual</span>
              <span className="text-[#E60000]">&rarr;</span>
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}