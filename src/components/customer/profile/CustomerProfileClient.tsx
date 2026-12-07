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

      const [brandRes, profileRes] = await Promise.all([
        supabase.from('app_settings').select('app_name, web_logo_url').eq('id', 1).single(),
        supabase.from('profiles').select('*').eq('id', user.id).single(),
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

      // Upload foto profil baru jika dipilih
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

  return (
    <div className="min-h-screen bg-anterin-canvas pb-14 animate-page-enter">
      {/* Sticky Header Putih Bersih + Aksen Merah-Hijau */}
      <header className="bg-white/95 backdrop-blur-md text-[#1F1F1F] sticky top-0 z-30 border-b border-zinc-200/80 shadow-2xs relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="max-w-3xl mx-auto px-4 sm:px-6 py-3 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Link
              href="/"
              className="p-2 rounded-xl bg-zinc-100 hover:bg-[#FFF5F6] text-[#1F1F1F] hover:text-[#E60023] transition"
              title="Kembali ke Beranda"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            {brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain" />
            ) : (
              <span className="font-extrabold text-base text-[#E60023]">{brand.name}</span>
            )}
          </div>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/auth');
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-600 text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>Keluar</span>
          </button>
        </div>
      </header>

      <main className="max-w-3xl mx-auto px-4 sm:px-6 pt-6 space-y-6">
        {/* Kartu Header Profil + Tombol Upload/Edit Foto */}
        <div className="bg-white rounded-3xl p-6 border border-zinc-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center gap-5 relative overflow-hidden">
          <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] to-[#2ECC71]" />
          <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#FFF5F6] pointer-events-none" />

          <div className="relative z-10 flex items-center gap-4">
            <label
              className="relative group cursor-pointer shrink-0"
              title="Klik untuk ganti foto profil"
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

              <span className="absolute -bottom-2 -right-2 w-8 h-8 rounded-xl bg-[#2ECC71] hover:bg-[#27ae60] text-white flex items-center justify-center shadow-md border-2 border-white transition">
                <Camera className="w-4 h-4" />
              </span>

              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => handleAvatarChange(e.target.files?.[0] || null)}
              />
            </label>

            <div className="min-w-0">
              <h1 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F] truncate">
                {fullName || 'Pelanggan ANTERiN'}
              </h1>
              <p className="text-xs text-zinc-500 flex items-center gap-1.5 mt-1 truncate">
                <Mail className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                <span>{email}</span>
              </p>
              <p className="text-[11px] text-[#2ECC71] mt-1.5 font-extrabold">
                {avatarFile
                  ? 'Foto baru siap disimpan — klik Simpan Profil di bawah'
                  : 'Ketuk ikon kamera untuk upload / ganti foto profil'}
              </p>
            </div>
          </div>
        </div>

        {/* Form Edit Biodata & Pinpoint Google Maps */}
        <form
          onSubmit={handleSave}
          className="bg-white p-5 sm:p-7 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-5"
        >
          <div className="border-b border-zinc-100 pb-3">
            <h2 className="font-extrabold text-base text-[#1F1F1F]">
              Biodata & Titik Lokasi Pengantaran
            </h2>
            <p className="text-xs text-zinc-500 mt-0.5">
              Tandai titik Google Maps dengan akurat agar kurir langsung sampai depan pintu
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1.5 flex items-center gap-1.5">
                <User className="w-3.5 h-3.5 text-[#E60023]" />
                <span>Nama Lengkap</span>
              </label>
              <input
                type="text"
                required
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                placeholder="Nama lengkap kamu"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1.5 flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5 text-[#2ECC71]" />
                <span>Nomor WhatsApp Aktif</span>
              </label>
              <input
                type="tel"
                required
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="08123456789"
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
            </div>
          </div>

          {/* Komponen Pinpoint Google Maps */}
          <div className="p-4 bg-[#FFF5F6]/60 rounded-2xl border border-[#E60023]/15 space-y-3">
            <LocationPicker
              address={address}
              onAddressChange={setAddress}
              onCoordinatesChange={(newLat, newLng) => {
                setLat(newLat);
                setLng(newLng);
              }}
            />

            <div className="flex flex-wrap items-center justify-between gap-2 text-[11px] text-[#1F1F1F] bg-white px-3 py-2 rounded-xl border border-zinc-200/80">
              <span className="flex items-center gap-1 font-semibold">
                <MapPin className="w-3.5 h-3.5 text-[#E60023]" />
                Koordinat GPS: {lat.toFixed(6)}, {lng.toFixed(6)}
              </span>
              <a
                href={`https://www.google.com/maps?q=${lat},${lng}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#E60023] font-extrabold hover:underline"
              >
                Buka & Cek di Google Maps ↗
              </a>
            </div>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pt-2 border-t border-zinc-100">
            {savedNotice ? (
              <span className="text-xs font-extrabold text-[#2ECC71] flex items-center gap-1.5">
                <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" /> Profil, foto & lokasi Google Maps
                tersimpan!
              </span>
            ) : (
              <span />
            )}

            <button
              type="submit"
              disabled={saving}
              className="px-6 py-3 bg-[#E60023] hover:bg-[#C4001D] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#E60023]/20 transition cursor-pointer"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  <span>Menyimpan...</span>
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 text-[#2ECC71]" />
                  <span>Simpan Profil</span>
                </>
              )}
            </button>
          </div>
        </form>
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