'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import LocationPicker from '@/components/LocationPicker';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  User,
  Phone,
  Save,
  Loader2,
  CheckCircle2,
  ArrowLeft,
  Mail,
  LogOut,
  Camera,
  MapPin,
  Receipt,
  Store,
  Bike,
  ChevronRight,
  ExternalLink,
  ShieldCheck,
} from 'lucide-react';

export default function CustomerProfileClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const [userId, setUserId] = useState('');
  const [email, setEmail] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [lat, setLat] = useState<number>(-6.9175);
  const [lng, setLng] = useState<number>(106.9277);
  const [completedOrdersCount, setCompletedOrdersCount] = useState(0);

  // Foto Profil
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);

  const [brand, setBrand] = useState<{ name: string; logoUrl: string | null }>({
    name: 'ANTERiN',
    logoUrl: null,
  });

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Tutup',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let isMounted = true;

    const loadProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();

      if (!isMounted) return;

      if (!user) {
        router.push('/auth');
        return;
      }

      setUserId(user.id);
      setEmail(user.email || '');

      const [brandRes, profileRes, ordersCountRes] = await Promise.all([
        supabase.from('app_settings').select('app_name, web_logo_url').eq('id', 1).maybeSingle(),
        supabase.from('profiles').select('*').eq('id', user.id).maybeSingle(),
        supabase
          .from('orders')
          .select('id', { count: 'exact', head: true })
          .eq('customer_id', user.id)
          .eq('status', 'completed'),
      ]);

      if (!isMounted) return;

      if (brandRes.data) {
        setBrand({
          name: brandRes.data.app_name || 'ANTERiN',
          logoUrl: brandRes.data.web_logo_url || null,
        });
      }

      if (profileRes.data) {
        setFullName(profileRes.data.full_name || '');
        setPhone(profileRes.data.phone || '');
        setAddress(profileRes.data.address || '');
        setAvatarUrl(profileRes.data.avatar_url || null);
        if (profileRes.data.latitude) setLat(profileRes.data.latitude);
        if (profileRes.data.longitude) setLng(profileRes.data.longitude);
      }

      setCompletedOrdersCount(ordersCountRes.count || 0);
      setLoading(false);
    };

    void loadProfile();

    return () => {
      isMounted = false;
    };
  }, [router]);

  const handleAvatarChange = (file: File | null) => {
    setAvatarFile(file);
    if (file) {
      setAvatarPreview(URL.createObjectURL(file));
    } else {
      setAvatarPreview(null);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!userId) return;
    setSaving(true);
    setSavedNotice(false);

    try {
      let finalAvatarUrl = avatarUrl;

      if (avatarFile) {
        const ext = avatarFile.name.split('.').pop();
        const filePath = `customer-avatars/${userId}-${Date.now()}.${ext}`;
        const { error: uploadErr } = await supabase.storage
          .from('avatars')
          .upload(filePath, avatarFile, { upsert: true });

        if (uploadErr) throw new Error('Gagal mengunggah foto profil: ' + uploadErr.message);

        const { data: pubUrl } = supabase.storage.from('avatars').getPublicUrl(filePath);
        finalAvatarUrl = pubUrl.publicUrl;
      }

      const { error } = await supabase
        .from('profiles')
        .update({
          full_name: fullName,
          phone,
          address,
          latitude: lat,
          longitude: lng,
          avatar_url: finalAvatarUrl,
        })
        .eq('id', userId);

      if (error) throw error;

      setAvatarUrl(finalAvatarUrl);
      setAvatarFile(null);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Gagal menyimpan profil';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Profil',
        message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat profil kamu..." />;
  }

  const displayedPhoto = avatarPreview || avatarUrl;
  const shortArea = address ? address.split(',')[0].trim() : 'Belum diatur';

  return (
    <div className="min-h-screen bg-anterin-canvas pb-16 animate-page-enter">
      {/* STICKY HEADER PUTIH BERSIH */}
      <header className="bg-white/95 backdrop-blur-md text-[#1F1F1F] sticky top-0 z-30 border-b border-zinc-200/80 shadow-2xs relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <Link
              href="/"
              className="w-9 h-9 rounded-full bg-zinc-100 hover:bg-[#FFF5F6] text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center transition"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div>
              <h1 className="font-extrabold text-sm sm:text-base text-[#1F1F1F] leading-tight">
                Profil &amp; Lokasi ANTERiN
              </h1>
              <p className="text-[11px] text-zinc-500">
                Atur akun dan titik lokasi tujuanmu
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/auth');
            }}
            className="px-3.5 py-2 rounded-full bg-[#FFF5F6] hover:bg-[#E60023] border border-[#E60023]/20 text-[#E60023] hover:text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-5 space-y-4">
        {/* KARTU IDENTITAS PROFIL */}
        <div className="bg-white rounded-3xl p-5 sm:p-6 border border-zinc-200/80 shadow-2xs relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] to-[#2ECC71]" />
          <div className="absolute -right-10 -top-10 w-36 h-36 rounded-full bg-[#FFF5F6] pointer-events-none" />

          <div className="relative z-10 flex items-center gap-4">
            <label
              className="relative group cursor-pointer shrink-0"
              title="Ketuk untuk ganti foto profil"
            >
              {displayedPhoto ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={displayedPhoto}
                  alt={fullName}
                  className="w-20 h-20 rounded-2xl object-cover border-2 border-[#E60023] shadow-sm bg-white"
                />
              ) : (
                <div className="w-20 h-20 rounded-2xl bg-gradient-to-br from-[#E60023] to-[#C4001D] border-2 border-[#E60023]/20 flex items-center justify-center text-white font-extrabold text-3xl shadow-sm">
                  {fullName ? fullName.charAt(0).toUpperCase() : <User className="w-8 h-8" />}
                </div>
              )}

              <span className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#2ECC71] hover:bg-[#27ae60] text-white flex items-center justify-center shadow-md border-2 border-white transition">
                <Camera className="w-3.5 h-3.5" />
              </span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAvatarChange(e.target.files?.[0] || null)}
              />
            </label>

            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-emerald-50 border border-[#2ECC71]/25 text-emerald-700 text-[10px] font-extrabold mb-1">
                <ShieldCheck className="w-3 h-3 text-[#2ECC71]" />
                <span>Pelanggan {brand.name}</span>
              </div>

              <h2 className="text-base sm:text-lg font-extrabold text-[#1F1F1F] truncate">
                {fullName || `Pelanggan ${brand.name}`}
              </h2>

              <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-0.5 truncate">
                <Mail className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                <span className="truncate">{email}</span>
              </p>

              <p className="text-[11px] text-[#2ECC71] mt-1 font-extrabold">
                {avatarFile
                  ? 'Foto baru dipilih — tekan Simpan Perubahan di bawah'
                  : 'Ketuk ikon kamera untuk ganti foto profil'}
              </p>
            </div>
          </div>

          {/* 2 STAT RINGKAS: PESANAN & TITIK WILAYAH */}
          <div className="relative z-10 grid grid-cols-2 gap-2.5 mt-4 pt-4 border-t border-zinc-100">
            <Link
              href="/orders"
              className="p-3 rounded-2xl bg-zinc-50/80 hover:bg-[#FFF5F6]/70 border border-zinc-200/70 flex items-center justify-between gap-2 transition group"
            >
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
                  <Receipt className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-zinc-500">Pesanan Selesai</p>
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                    {completedOrdersCount} Transaksi
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-[#E60023] shrink-0 transition" />
            </Link>

            <div className="p-3 rounded-2xl bg-zinc-50/80 border border-zinc-200/70 flex items-center gap-2.5 min-w-0">
              <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
                <MapPin className="w-4 h-4" />
              </span>
              <div className="min-w-0">
                <p className="text-[10px] font-semibold text-zinc-500">Wilayah ANTERiN</p>
                <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                  {shortArea}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* FORM EDIT BIODATA & PETA LOKASI ANTERiN */}
        <form
          onSubmit={handleSave}
          className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-5"
        >
          <div className="flex items-start justify-between gap-2 border-b border-zinc-100 pb-3">
            <div>
              <h3 className="font-extrabold text-sm sm:text-base text-[#1F1F1F]">
                Biodata &amp; Titik Lokasi ANTERiN
              </h3>
              <p className="text-xs text-zinc-500 mt-0.5">
                Tandai titik peta dengan akurat agar kurir {brand.name} langsung sampai depan pintu
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#E60023]" />
                <span>Nama Lengkap</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap kamu"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-medium text-[#1F1F1F] focus:outline-none focus:border-[#E60023] focus:ring-2 focus:ring-[#E60023]/15 transition"
              />
            </div>

            <div>
              <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#2ECC71]" />
                <span>Nomor WhatsApp Aktif</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08123456789"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-medium text-[#1F1F1F] focus:outline-none focus:border-[#E60023] focus:ring-2 focus:ring-[#E60023]/15 transition"
              />
            </div>
          </div>

          {/* Komponen Pinpoint Google Maps */}
          <div className="p-4 bg-emerald-50/45 rounded-2xl border border-[#2ECC71]/25 space-y-3">
            <LocationPicker
              address={address}
              onAddressChange={setAddress}
              onCoordinatesChange={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#1F1F1F] bg-white px-3.5 py-2.5 rounded-xl border border-zinc-200/80">
              <span className="flex items-center gap-1.5 font-semibold text-zinc-600">
                <MapPin className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                <span>
                  Koordinat: <strong className="text-[#1F1F1F]">{lat.toFixed(5)}, {lng.toFixed(5)}</strong>
                </span>
              </span>
              <a
                href={`https://www.google.com/maps?q=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[#2ECC71] hover:text-emerald-700 font-extrabold hover:underline"
              >
                <span>Cek di Google Maps</span>
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-zinc-100">
            {savedNotice ? (
              <span className="text-xs font-extrabold text-[#2ECC71] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71] shrink-0" />
                <span>Profil, foto &amp; titik lokasi ANTERiN tersimpan!</span>
              </span>
            ) : (
              <span className="text-[11px] text-zinc-400">
                Perubahan otomatis dipakai saat checkout pesanan
              </span>
            )}

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-6 py-3 bg-[#E60023] hover:bg-[#C4001D] disabled:opacity-50 text-white font-extrabold rounded-full text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/20 transition cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4" />
                  <span>Simpan Perubahan</span>
                </>
              )}
            </button>
          </div>
        </form>

        {/* GABUNG EKOSISTEM MITRA ANTERiN */}
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
          <div>
            <h3 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
              Gabung Ekosistem {brand.name}
            </h3>
            <p className="text-[11px] text-zinc-500 mt-0.5">
              Punya usaha kuliner atau ingin menambah penghasilan sebagai kurir lokal?
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
            <Link
              href="/auth"
              className="p-3.5 rounded-2xl bg-zinc-50/80 hover:bg-emerald-50/70 border border-zinc-200/80 hover:border-[#2ECC71]/40 flex items-center justify-between gap-3 transition group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
                  <Store className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                    Buka Toko UMKM
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    Jualan kuliner &amp; produk lokal
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-[#2ECC71] shrink-0 transition" />
            </Link>

            <Link
              href="/auth"
              className="p-3.5 rounded-2xl bg-zinc-50/80 hover:bg-[#FFF5F6]/70 border border-zinc-200/80 hover:border-[#E60023]/35 flex items-center justify-between gap-3 transition group"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span className="w-9 h-9 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
                  <Bike className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                    Daftar Mitra Kurir
                  </p>
                  <p className="text-[11px] text-zinc-500 truncate">
                    ANTERiN pesanan warga sekitar
                  </p>
                </div>
              </div>
              <ChevronRight className="w-4 h-4 text-zinc-400 group-hover:text-[#E60023] shrink-0 transition" />
            </Link>
          </div>
        </div>
      </main>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}