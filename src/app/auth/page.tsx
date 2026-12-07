'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { useRouter } from 'next/navigation';
import LocationPicker from '@/components/LocationPicker';
import {
  Store,
  Bike,
  ShoppingBag,
  Loader2,
  Upload,
  CheckCircle2,
  ShieldCheck,
  Zap,
  MapPin,
  Image as ImageIcon,
  Eye,
  EyeOff,
  Languages,
  ArrowLeft,
  Package,
} from 'lucide-react';

type Role = 'customer' | 'merchant' | 'driver';
type AuthView = 'welcome' | 'form';

interface AuthSlideItem {
  id?: string;
  title: string;
  description: string;
  image_url?: string | null;
}

export default function AuthPage() {
  const router = useRouter();
  const [view, setView] = useState<AuthView>('welcome');
  const [activeSlide, setActiveSlide] = useState(0);
  const [dbSlides, setDbSlides] = useState<AuthSlideItem[]>([]);

  const [isLogin, setIsLogin] = useState(true);
  const [role, setRole] = useState<Role>('customer');
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: 'error' | 'success'; text: string } | null>(null);
  const [showPassword, setShowPassword] = useState(false);

  const [brand, setBrand] = useState<{
    name: string;
    tagline: string;
    logoUrl: string | null;
  }>({
    name: 'ANTERIN',
    tagline: 'Pesan apa saja, diantar secepat kilat.',
    logoUrl: null,
  });

  useEffect(() => {
    let isMounted = true;

    const loadBrandAndSlides = async () => {
      const [settingsRes, slidesRes] = await Promise.all([
        supabase
          .from('app_settings')
          .select('app_name, app_tagline, web_logo_url')
          .eq('id', 1)
          .single(),
        supabase
          .from('auth_slides')
          .select('id, title, description, image_url')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      if (!isMounted) return;

      if (settingsRes.data) {
        setBrand({
          name: settingsRes.data.app_name || 'ANTERIN',
          tagline: settingsRes.data.app_tagline || 'Pesan apa saja, diantar secepat kilat.',
          logoUrl: settingsRes.data.web_logo_url || null,
        });
      }

      if (slidesRes.data && slidesRes.data.length > 0) {
        setDbSlides(slidesRes.data);
      }
    };

    loadBrandAndSlides();

    return () => {
      isMounted = false;
    };
  }, []);

  const fallbackSlides: AuthSlideItem[] = [
    {
      title: `Selamat datang di ${brand.name}!`,
      description:
        'Aplikasi yang buat hidupmu lebih nyaman. Siap bantu kebutuhanmu, kapan pun, di mana pun.',
      image_url: null,
    },
    {
      title: 'Jajan & Belanja dari UMKM Lokal',
      description:
        'Dukung warung, kedai kopi, dan toko terbaik di sekitar wilayahmu dengan ongkir super hemat.',
      image_url: null,
    },
    {
      title: 'Lacak Kurir Secara Real-Time',
      description:
        'Pantau posisi kurir langsung di peta dari penjemputan pesanan hingga tiba di depan rumahmu.',
      image_url: null,
    },
  ];

  const slides = dbSlides.length > 0 ? dbSlides : fallbackSlides;

  // Auto-slide carousel setiap 4 detik saat di layar welcome
  useEffect(() => {
    if (view !== 'welcome' || slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4000);
    return () => clearInterval(timer);
  }, [view, slides.length]);

  // Form Data Umum
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');

  // Form Khusus Penjual (Merchant)
  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('Makanan & Minuman');
  const [address, setAddress] = useState('');
  const [storeLat, setStoreLat] = useState<number>(-6.1754);
  const [storeLng, setStoreLng] = useState<number>(106.8272);
  const [storeLogoFile, setStoreLogoFile] = useState<File | null>(null);
  const [storeLogoPreview, setStoreLogoPreview] = useState<string | null>(null);
  const [storeBannerFile, setStoreBannerFile] = useState<File | null>(null);
  const [storeBannerPreview, setStoreBannerPreview] = useState<string | null>(null);

  // Form Khusus Kurir (Driver)
  const [plateNumber, setPlateNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('Motor');
  const [driverPhotoFile, setDriverPhotoFile] = useState<File | null>(null);
  const [driverPhotoPreview, setDriverPhotoPreview] = useState<string | null>(null);
  const [vehiclePhotoFile, setVehiclePhotoFile] = useState<File | null>(null);
  const [vehiclePhotoPreview, setVehiclePhotoPreview] = useState<string | null>(null);

  const handleFileChange = (
    file: File | null,
    setFile: (f: File | null) => void,
    setPreview: (url: string | null) => void
  ) => {
    setFile(file);
    if (file) {
      const objectUrl = URL.createObjectURL(file);
      setPreview(objectUrl);
    } else {
      setPreview(null);
    }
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
    setMessage(null);

    try {
      if (isLogin) {
        const { data, error } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (error) throw error;

        const { data: profile } = await supabase
          .from('profiles')
          .select('role')
          .eq('id', data.user.id)
          .single();

        if (profile?.role === 'admin') router.push('/admin');
        else if (profile?.role === 'merchant') router.push('/merchant');
        else if (profile?.role === 'driver') router.push('/driver');
        else router.push('/');
      } else {
        if (role === 'driver' && (!driverPhotoFile || !vehiclePhotoFile)) {
          throw new Error('Kurir wajib mengunggah Foto Diri dan Foto Kendaraan/STNK.');
        }

        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: {
            data: {
              full_name: fullName,
              phone: phone,
              role: role,
            },
          },
        });
        if (error) throw error;

        if (data.user) {
          if (role === 'merchant') {
            let logoUrl = '';
            let bannerUrl = '';

            if (storeLogoFile) {
              logoUrl = await uploadToStorage(storeLogoFile, 'merchant-logos', data.user.id);
            }
            if (storeBannerFile) {
              bannerUrl = await uploadToStorage(storeBannerFile, 'merchant-banners', data.user.id);
            }

            const { error: mErr } = await supabase.from('merchants').insert({
              owner_id: data.user.id,
              store_name: storeName,
              category: category,
              address: address,
              logo_url: logoUrl || null,
              banner_url: bannerUrl || null,
              location: `POINT(${storeLng} ${storeLat})`,
            });
            if (mErr) throw new Error('Gagal simpan data toko: ' + mErr.message);
          }

          if (role === 'driver') {
            let photoUrl = '';
            let vehiclePhotoUrl = '';

            if (driverPhotoFile) {
              photoUrl = await uploadToStorage(driverPhotoFile, 'driver-photos', data.user.id);
            }
            if (vehiclePhotoFile) {
              vehiclePhotoUrl = await uploadToStorage(
                vehiclePhotoFile,
                'driver-vehicles',
                data.user.id
              );
            }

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
        }

        setMessage({
          type: 'success',
          text: 'Pendaftaran berhasil! Silakan masuk menggunakan akun baru kamu.',
        });
        setIsLogin(true);
      }
    } catch (err: unknown) {
      const errorMessage =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses permintaan.';
      setMessage({
        type: 'error',
        text: errorMessage,
      });
    } finally {
      setLoading(false);
    }
  };

  const fallbackIcons = [
    { main: Bike, left: ShoppingBag, right: Package },
    { main: Store, left: CheckCircle2, right: ShoppingBag },
    { main: MapPin, left: ShieldCheck, right: Zap },
  ];

  const openAuthForm = (loginMode: boolean) => {
    setIsLogin(loginMode);
    setMessage(null);
    setView('form');
  };

  // =========================================================================
  // TAMPILAN 1: WELCOME / ONBOARDING SCREEN
  // =========================================================================
  if (view === 'welcome') {
    const safeIdx = activeSlide % slides.length;
    const currentSlide = slides[safeIdx];
    const iconSet = fallbackIcons[safeIdx % fallbackIcons.length];
    const MainIcon = iconSet.main;
    const LeftIcon = iconSet.left;
    const RightIcon = iconSet.right;

    return (
      <div className="min-h-screen bg-white lg:bg-zinc-100 flex flex-col items-center justify-center lg:p-6">
        <div className="w-full max-w-md lg:max-w-lg min-h-screen lg:min-h-[740px] bg-white lg:rounded-[36px] lg:shadow-2xl lg:shadow-black/10 lg:border lg:border-zinc-200/80 flex flex-col justify-between px-6 pt-6 pb-8">
          {/* Top Bar */}
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              {brand.logoUrl ? (
                <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain" />
              ) : (
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-[#E60023] text-white flex items-center justify-center font-extrabold text-sm shadow-sm">
                    {brand.name.charAt(0).toUpperCase()}
                  </div>
                  <span className="font-extrabold text-xl tracking-tight text-[#1F1F1F] lowercase">
                    {brand.name.toLowerCase()}
                  </span>
                </div>
              )}
            </div>

            <div className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 text-xs font-semibold text-[#1F1F1F] shadow-2xs">
              <Languages className="w-3.5 h-3.5 text-[#E60023]" />
              <span>Bahasa Indonesia</span>
            </div>
          </div>

          {/* Bagian Tengah: Gambar Slide Proporsional 16:9 */}
          <div className="my-auto py-6 flex flex-col items-center text-center">
            <div
              onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
              className="w-full max-w-[360px] aspect-[16/9] rounded-[28px] bg-gradient-to-br from-[#1F1F1F] via-zinc-900 to-[#E60023] relative overflow-hidden flex items-center justify-center mb-7 cursor-pointer select-none shadow-md border border-zinc-200/60"
            >
              {currentSlide.image_url ? (
                <img
                  src={currentSlide.image_url}
                  alt={currentSlide.title}
                  className="w-full h-full object-cover"
                />
              ) : (
                <>
                  <span className="w-2.5 h-2.5 rounded-full bg-[#2ECC71] absolute top-5 left-7 animate-pulse" />
                  <span className="w-2 h-2 rounded-full bg-amber-400 absolute bottom-6 right-8" />
                  <div className="w-44 h-44 rounded-full bg-[#E60023]/30 blur-xl absolute" />

                  <div className="relative z-10 flex items-end justify-center gap-3">
                    <div className="w-14 h-20 rounded-t-3xl rounded-b-2xl bg-zinc-800 text-amber-400 flex flex-col items-center justify-center shadow-md -rotate-6 translate-y-2 border-2 border-white/80">
                      <LeftIcon className="w-6 h-6" />
                    </div>

                    <div className="w-24 h-28 rounded-t-[32px] rounded-b-2xl bg-[#E60023] text-white flex flex-col items-center justify-center shadow-xl border-4 border-[#2ECC71] relative">
                      <div className="px-2 py-0.5 rounded-full bg-[#2ECC71] text-white text-[9px] font-extrabold mb-1.5 shadow-2xs">
                        {brand.name}
                      </div>
                      <MainIcon className="w-10 h-10 stroke-[2.2]" />
                    </div>

                    <div className="w-14 h-20 rounded-t-3xl rounded-b-2xl bg-[#1F1F1F] text-[#2ECC71] flex flex-col items-center justify-center shadow-md rotate-6 translate-y-2 border-2 border-white/80">
                      <RightIcon className="w-6 h-6" />
                    </div>
                  </div>
                </>
              )}
            </div>

            <h1 className="text-[22px] sm:text-2xl font-extrabold text-[#1F1F1F] leading-snug tracking-tight px-2">
              {currentSlide.title}
            </h1>
            <p className="text-[13px] sm:text-sm text-zinc-500 leading-relaxed mt-2.5 max-w-[330px]">
              {currentSlide.description}
            </p>

            {/* Indikator Titik Slide */}
            <div className="flex flex-wrap items-center justify-center gap-2 mt-6">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-2 rounded-full transition-all duration-300 cursor-pointer ${
                    safeIdx === idx
                      ? 'w-7 bg-[#E60023]'
                      : 'w-2 bg-zinc-300 hover:bg-[#E60023]/50'
                  }`}
                />
              ))}
            </div>
          </div>

          {/* Bagian Bawah: Syarat & Tombol Masuk / Daftar */}
          <div className="space-y-3.5 pt-2">
            <p className="text-[11px] text-zinc-500 text-center leading-relaxed px-2">
              Dengan melanjutkan, saya setuju data pribadi saya diproses sesuai{' '}
              <span className="text-[#E60023] font-semibold underline">Ketentuan Layanan</span> &amp;{' '}
              <span className="text-[#E60023] font-semibold underline">
                Pemberitahuan Privasi {brand.name}
              </span>
              .
            </p>

            <button
              type="button"
              onClick={() => openAuthForm(true)}
              className="w-full py-3.5 rounded-full bg-[#E60023] hover:bg-[#C4001D] active:scale-[0.99] text-white font-extrabold text-sm shadow-lg shadow-[#E60023]/25 transition cursor-pointer"
            >
              Masuk
            </button>

            <button
              type="button"
              onClick={() => openAuthForm(false)}
              className="w-full py-3.5 rounded-full bg-zinc-50 hover:bg-zinc-100 active:scale-[0.99] text-[#1F1F1F] font-extrabold text-sm border-2 border-[#1F1F1F] transition cursor-pointer"
            >
              Belum ada akun? Daftar dulu
            </button>
          </div>
        </div>
      </div>
    );
  }

  // =========================================================================
  // TAMPILAN 2: FORM MASUK / DAFTAR LENGKAP
  // =========================================================================
  return (
    <div className="min-h-screen bg-zinc-100 flex flex-col lg:flex-row lg:items-center lg:justify-center sm:p-4 md:p-6">
      <div className="bg-white w-full max-w-5xl sm:rounded-3xl shadow-2xl shadow-black/10 overflow-hidden grid grid-cols-1 lg:grid-cols-12 sm:border sm:border-zinc-200/80 min-h-screen sm:min-h-0">
        {/* PANEL KIRI / HEADER MOBILE (CHARCOAL DARK & MERAH BRAND) */}
        <div className="lg:col-span-5 bg-gradient-to-br from-[#1F1F1F] via-zinc-900 to-[#E60023] px-5 py-6 sm:p-8 md:p-10 text-white flex flex-col justify-between relative overflow-hidden">
          <div className="absolute -top-20 -right-20 w-64 h-64 rounded-full bg-[#E60023]/30 blur-3xl pointer-events-none" />
          <div className="absolute -bottom-24 -left-16 w-64 h-64 rounded-full bg-[#2ECC71]/20 blur-3xl pointer-events-none" />

          <div className="relative z-10 flex items-center justify-between mb-3">
            <button
              type="button"
              onClick={() => setView('welcome')}
              className="inline-flex items-center gap-1.5 text-xs font-bold text-white bg-white/10 hover:bg-white/20 px-3 py-1.5 rounded-full transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>Kembali</span>
            </button>
          </div>

          <div className="relative z-10 flex flex-col items-center text-center">
            {brand.logoUrl ? (
              <div className="mb-3 lg:mb-6 flex justify-center w-full">
                <img
                  src={brand.logoUrl}
                  alt={brand.name}
                  className="h-20 sm:h-24 lg:h-32 w-auto object-contain mx-auto drop-shadow-[0_6px_18px_rgba(0,0,0,0.45)]"
                />
              </div>
            ) : (
              <div className="inline-flex items-center gap-2 bg-white/10 border border-white/20 px-3.5 py-1.5 rounded-full mb-4 lg:mb-6">
                <div className="w-5 h-5 rounded-full bg-[#E60023] text-white flex items-center justify-center font-extrabold text-[11px]">
                  {brand.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-extrabold tracking-wide text-xs uppercase text-white">
                  {brand.name}
                </span>
              </div>
            )}

            <h1 className="text-lg sm:text-2xl lg:text-3xl font-extrabold leading-snug lg:leading-tight mb-1.5 lg:mb-3">
              {brand.tagline}
            </h1>
            <p className="text-white/80 text-xs sm:text-sm leading-relaxed max-w-sm">
              Platform pesan-antar lokal yang menghubungkan pelanggan, UMKM sekitar, serta mitra kurir terpercaya.
            </p>
          </div>

          <div className="hidden lg:block relative z-10 space-y-3.5 my-8">
            <div className="flex items-start gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                <Zap className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">Pengantaran Lokal Cepat</p>
                <p className="text-xs text-white/75">Langsung terhubung ke kurir terdekat di wilayahmu.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-[#2ECC71]/20 text-[#2ECC71] flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">Mitra Terverifikasi</p>
                <p className="text-xs text-white/75">Setiap toko dan kurir melewati verifikasi identitas demi keamanan.</p>
              </div>
            </div>

            <div className="flex items-start gap-3 bg-white/10 border border-white/15 p-3.5 rounded-2xl backdrop-blur-xs">
              <div className="w-9 h-9 rounded-xl bg-sky-400/20 text-sky-300 flex items-center justify-center shrink-0">
                <MapPin className="w-5 h-5" />
              </div>
              <div>
                <p className="font-bold text-sm text-white">Dukung Ekonomi Sekitar</p>
                <p className="text-xs text-white/75">Buka toko gratis atau daftar jadi kurir dengan penghasilan harian.</p>
              </div>
            </div>
          </div>

          <p className="hidden lg:block relative z-10 text-xs text-white/60 text-center">
            © 2026 {brand.name} Hyperlocal Delivery
          </p>
        </div>

        {/* PANEL KANAN: Formulir Login / Register */}
        <div className="lg:col-span-7 bg-white -mt-4 sm:mt-0 rounded-t-3xl sm:rounded-none relative z-20 px-5 py-6 sm:p-8 lg:p-10 lg:max-h-[92vh] lg:overflow-y-auto">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 mb-6">
            <div>
              <h2 className="text-lg sm:text-2xl font-extrabold text-[#1F1F1F]">
                {isLogin ? 'Selamat Datang Kembali' : 'Buat Akun Baru'}
              </h2>
              <p className="text-xs text-zinc-500 mt-0.5">
                {isLogin
                  ? 'Masuk untuk mulai memesan atau kelola akun'
                  : 'Pilih peran kamu dan lengkapi data di bawah'}
              </p>
            </div>

            <div className="bg-zinc-100 p-1 rounded-xl grid grid-cols-2 sm:flex text-xs font-bold w-full sm:w-auto shrink-0 border border-zinc-200/80">
              <button
                type="button"
                onClick={() => {
                  setIsLogin(true);
                  setMessage(null);
                }}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition text-center cursor-pointer ${
                  isLogin
                    ? 'bg-[#1F1F1F] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-[#1F1F1F]'
                }`}
              >
                Masuk
              </button>
              <button
                type="button"
                onClick={() => {
                  setIsLogin(false);
                  setMessage(null);
                }}
                className={`px-4 py-2 sm:py-1.5 rounded-lg transition text-center cursor-pointer ${
                  !isLogin
                    ? 'bg-[#1F1F1F] text-white shadow-xs'
                    : 'text-zinc-600 hover:text-[#1F1F1F]'
                }`}
              >
                Daftar
              </button>
            </div>
          </div>

          {!isLogin && (
            <div className="mb-5">
              <label className="block text-[11px] font-bold text-zinc-500 uppercase tracking-wider mb-2">
                Daftar Sebagai
              </label>
              <div className="grid grid-cols-3 gap-2 sm:gap-3">
                {[
                  {
                    id: 'customer',
                    label: 'Pembeli',
                    desc: 'Pesan menu & barang',
                    icon: ShoppingBag,
                    iconBg: 'bg-rose-50 text-[#E60023]',
                    activeColor: 'border-[#E60023] bg-rose-50/40 text-[#1F1F1F]',
                  },
                  {
                    id: 'merchant',
                    label: 'Penjual',
                    desc: 'Buka toko & jualan',
                    icon: Store,
                    iconBg: 'bg-orange-50 text-orange-600',
                    activeColor: 'border-[#E60023] bg-rose-50/40 text-[#1F1F1F]',
                  },
                  {
                    id: 'driver',
                    label: 'Kurir',
                    desc: 'Antar order & cuan',
                    icon: Bike,
                    iconBg: 'bg-emerald-50 text-[#2ECC71]',
                    activeColor: 'border-[#E60023] bg-rose-50/40 text-[#1F1F1F]',
                  },
                ].map((item) => {
                  const Icon = item.icon;
                  const active = role === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() => setRole(item.id as Role)}
                      className={`p-2.5 sm:p-3 rounded-2xl border-2 text-center sm:text-left transition flex flex-col items-center sm:items-start justify-between cursor-pointer ${
                        active
                          ? item.activeColor
                          : 'border-zinc-200 text-zinc-600 hover:border-zinc-300 hover:bg-zinc-50'
                      }`}
                    >
                      <span
                        className={`w-8 h-8 rounded-xl flex items-center justify-center mb-1.5 ${item.iconBg}`}
                      >
                        <Icon className="w-4 h-4" />
                      </span>
                      <div>
                        <p className="font-extrabold text-xs">{item.label}</p>
                        <p className="text-[10px] opacity-75 leading-tight mt-0.5 hidden sm:block">
                          {item.desc}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            {!isLogin && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                    Nama Lengkap <span className="text-[#E60023]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#E60023]/20 focus:border-[#E60023]"
                    placeholder="Budi Santoso"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                    Nomor WhatsApp <span className="text-[#E60023]">*</span>
                  </label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#E60023]/20 focus:border-[#E60023]"
                    placeholder="08123456789"
                  />
                </div>
              </div>
            )}

            {!isLogin && role === 'merchant' && (
              <div className="p-3.5 sm:p-4 bg-zinc-50 rounded-2xl space-y-3.5 sm:space-y-4 border border-zinc-200/80">
                <div className="flex items-center gap-2 text-[#1F1F1F]">
                  <Store className="w-4 h-4 shrink-0 text-orange-500" />
                  <p className="text-xs font-extrabold uppercase tracking-wider">
                    Profil & Lokasi Toko
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
                      Nama Toko / Usaha <span className="text-[#E60023]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={storeName}
                      onChange={(e) => setStoreName(e.target.value)}
                      className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                      placeholder="Contoh: Geprek Juara"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
                      Kategori Usaha
                    </label>
                    <select
                      value={category}
                      onChange={(e) => setCategory(e.target.value)}
                      className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                    >
                      <option value="Makanan & Minuman">Makanan & Minuman</option>
                      <option value="Kopi & Jajanan">Kopi & Jajanan</option>
                      <option value="Sembako & Kelontong">Sembako & Kelontong</option>
                      <option value="Apotek & Kesehatan">Apotek & Kesehatan</option>
                      <option value="Lainnya">Lainnya</option>
                    </select>
                  </div>
                </div>

                <LocationPicker
                  address={address}
                  onAddressChange={setAddress}
                  onCoordinatesChange={(newLat, newLng) => {
                    setStoreLat(newLat);
                    setStoreLng(newLng);
                  }}
                />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                    {storeLogoPreview ? (
                      <img
                        src={storeLogoPreview}
                        alt="Preview Logo"
                        className="w-16 h-16 rounded-full object-cover border border-zinc-200 mb-1.5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-rose-50 text-[#E60023] flex items-center justify-center mb-1.5">
                        <Upload className="w-4 h-4" />
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#1F1F1F]">
                      {storeLogoPreview ? 'Ganti Logo Toko' : 'Upload Logo Toko'}
                    </span>
                    <span className="text-[10px] text-zinc-400">JPG/PNG (Disarankan)</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0] || null,
                          setStoreLogoFile,
                          setStoreLogoPreview
                        )
                      }
                    />
                  </label>

                  <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                    {storeBannerPreview ? (
                      <img
                        src={storeBannerPreview}
                        alt="Preview Banner"
                        className="w-full h-16 rounded-lg object-cover border border-zinc-200 mb-1.5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#2ECC71] flex items-center justify-center mb-1.5">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#1F1F1F]">
                      {storeBannerPreview ? 'Ganti Foto Toko' : 'Foto Depan Toko'}
                    </span>
                    <span className="text-[10px] text-zinc-400">Opsional (Untuk Etalase)</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) =>
                        handleFileChange(
                          e.target.files?.[0] || null,
                          setStoreBannerFile,
                          setStoreBannerPreview
                        )
                      }
                    />
                  </label>
                </div>
              </div>
            )}

            {!isLogin && role === 'driver' && (
              <div className="p-3.5 sm:p-4 bg-zinc-50 rounded-2xl space-y-3.5 sm:space-y-4 border border-zinc-200/80">
                <div className="flex items-center gap-2 text-[#1F1F1F]">
                  <Bike className="w-4 h-4 shrink-0 text-[#2ECC71]" />
                  <p className="text-xs font-extrabold uppercase tracking-wider">
                    Data Kendaraan & Verifikasi Kurir
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
                      Jenis Kendaraan
                    </label>
                    <select
                      value={vehicleType}
                      onChange={(e) => setVehicleType(e.target.value)}
                      className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                    >
                      <option value="Motor">Sepeda Motor</option>
                      <option value="Mobil">Mobil / Pickup</option>
                      <option value="Sepeda Listrik">Sepeda Listrik</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
                      Nomor Plat <span className="text-[#E60023]">*</span>
                    </label>
                    <input
                      type="text"
                      required
                      value={plateNumber}
                      onChange={(e) => setPlateNumber(e.target.value)}
                      className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm bg-white text-[#1F1F1F] uppercase font-mono focus:outline-none focus:border-[#E60023]"
                      placeholder="B 1234 XYZ"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-1">
                  <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                    {driverPhotoPreview ? (
                      <img
                        src={driverPhotoPreview}
                        alt="Preview Foto Kurir"
                        className="w-16 h-16 rounded-full object-cover border border-zinc-200 mb-1.5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-rose-50 text-[#E60023] flex items-center justify-center mb-1.5">
                        <Upload className="w-4 h-4" />
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#1F1F1F]">
                      Foto Profil / Selfie <span className="text-[#E60023]">*</span>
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

                  <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#E60023] bg-white rounded-xl p-3 flex flex-col items-center justify-center text-center transition">
                    {vehiclePhotoPreview ? (
                      <img
                        src={vehiclePhotoPreview}
                        alt="Preview Kendaraan"
                        className="w-full h-16 rounded-lg object-cover border border-zinc-200 mb-1.5"
                      />
                    ) : (
                      <div className="w-10 h-10 rounded-full bg-emerald-50 text-[#2ECC71] flex items-center justify-center mb-1.5">
                        <ImageIcon className="w-4 h-4" />
                      </div>
                    )}
                    <span className="text-xs font-bold text-[#1F1F1F]">
                      Foto Motor / STNK <span className="text-[#E60023]">*</span>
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
            )}

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 sm:gap-4">
              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                  Alamat Email <span className="text-[#E60023]">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#E60023]/20 focus:border-[#E60023]"
                  placeholder="nama@email.com"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                  Password <span className="text-[#E60023]">*</span>
                </label>
                <div className="relative">
                  <input
                    type={showPassword ? 'text' : 'password'}
                    required
                    minLength={6}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 pr-10 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:ring-2 focus:ring-[#E60023]/20 focus:border-[#E60023]"
                    placeholder="Minimal 6 karakter"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-[#1F1F1F] p-1"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>
            </div>

            {message && (
              <div
                className={`p-3.5 rounded-xl text-xs font-semibold flex items-center gap-2 ${
                  message.type === 'success'
                    ? 'bg-emerald-50 text-emerald-800 border border-emerald-200'
                    : 'bg-rose-50 text-[#E60023] border border-rose-200'
                }`}
              >
                {message.type === 'success' && <CheckCircle2 className="w-4 h-4 shrink-0 text-[#2ECC71]" />}
                <span>{message.text}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className={`w-full py-3.5 sm:py-3 active:scale-[0.99] text-white font-extrabold rounded-full sm:rounded-xl text-sm flex items-center justify-center gap-2 shadow-lg transition cursor-pointer ${
                isLogin
                  ? 'bg-[#E60023] hover:bg-[#C4001D] shadow-[#E60023]/25'
                  : 'bg-[#2ECC71] hover:bg-[#27AE60] shadow-[#2ECC71]/25'
              }`}
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Memproses...</span>
                </>
              ) : isLogin ? (
                'Masuk Sekarang'
              ) : (
                `Daftar Sebagai ${
                  role === 'customer' ? 'Pembeli' : role === 'merchant' ? 'Mitra Penjual' : 'Mitra Kurir'
                }`
              )}
            </button>
          </form>

          <div className="mt-6 pt-5 border-t border-zinc-100 text-center pb-4 sm:pb-0">
            <p className="text-xs text-zinc-500">
              {isLogin ? 'Belum punya akun?' : 'Sudah terdaftar sebelumnya?'}{' '}
              <button
                type="button"
                onClick={() => {
                  setIsLogin(!isLogin);
                  setMessage(null);
                }}
                className="text-[#E60023] font-extrabold hover:underline cursor-pointer"
              >
                {isLogin ? 'Daftar sekarang' : 'Masuk di sini'}
              </button>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}