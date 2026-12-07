'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Store,
  Save,
  Loader2,
  CheckCircle2,
  Power,
  Camera,
  Phone,
  Clock,
  MapPin,
  Crosshair,
  ExternalLink,
  FileText,
} from 'lucide-react';

export default function MerchantProfilePage() {
  const [merchantId, setMerchantId] = useState<string>('');
  const [logoUrl, setLogoUrl] = useState<string | null>(null);
  const [uploadingLogo, setUploadingLogo] = useState(false);

  const [storeName, setStoreName] = useState('');
  const [category, setCategory] = useState('Makanan & Minuman');
  const [phone, setPhone] = useState('');
  const [description, setDescription] = useState('');
  const [openTime, setOpenTime] = useState('08:00');
  const [closeTime, setCloseTime] = useState('21:00');
  const [address, setAddress] = useState('');
  const [latitude, setLatitude] = useState<number | null>(null);
  const [longitude, setLongitude] = useState<number | null>(null);
  const [isOpen, setIsOpen] = useState(true);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    const loadProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;

      const { data } = await supabase
        .from('merchants')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      if (data) {
        setMerchantId(data.id);
        setLogoUrl(data.logo_url || null);
        setStoreName(data.store_name || '');
        setCategory(data.category || 'Makanan & Minuman');
        setPhone(data.phone || '');
        setDescription(data.description || '');
        setOpenTime(data.open_time || '08:00');
        setCloseTime(data.close_time || '21:00');
        setAddress(data.address || '');
        setLatitude(data.latitude ?? null);
        setLongitude(data.longitude ?? null);
        setIsOpen(data.is_open ?? true);
      }
      setLoading(false);
    };

    loadProfile();
  }, []);

  const handleUploadLogo = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file || !merchantId) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Gambar Terlalu Besar',
        message: 'Ukuran logo maksimal 2 MB agar tampil cepat di aplikasi pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setUploadingLogo(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `merchants/logo-${merchantId}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
      const newLogoUrl = pubData.publicUrl;

      const { error: updateErr } = await supabase
        .from('merchants')
        .update({ logo_url: newLogoUrl })
        .eq('id', merchantId);

      if (updateErr) throw updateErr;

      setLogoUrl(newLogoUrl);
      window.dispatchEvent(new Event('merchant-profile-updated'));
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Logo Toko Diperbarui',
        message: 'Logo baru toko kamu sudah tersimpan dan langsung tampil di etalase.',
        confirmText: 'Mantap',
        onConfirm: closeModal,
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengunggah Logo',
        message: err.message || 'Terjadi kesalahan saat mengunggah gambar logo.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setUploadingLogo(false);
    }
  };

  const handleDetectLocation = () => {
    if (!navigator.geolocation) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'GPS Tidak Didukung',
        message: 'Perangkat atau browser kamu tidak mendukung deteksi lokasi GPS.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
      return;
    }

    setGettingLocation(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setLatitude(pos.coords.latitude);
        setLongitude(pos.coords.longitude);
        setGettingLocation(false);
        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Titik Lokasi Toko Terkunci',
          message: 'Koordinat GPS toko berhasil diambil. Jangan lupa klik "Simpan Perubahan" di bawah.',
          confirmText: 'OK',
          onConfirm: closeModal,
        });
      },
      () => {
        setGettingLocation(false);
        setModal({
          isOpen: true,
          variant: 'warning',
          title: 'Gagal Mengambil Lokasi',
          message: 'Pastikan izin lokasi (GPS) di browser sudah diaktifkan saat berada di lokasi toko.',
          confirmText: 'Mengerti',
          onConfirm: closeModal,
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId) return;
    setSaving(true);
    setSavedNotice(false);

    const { error } = await supabase
      .from('merchants')
      .update({
        store_name: storeName,
        category,
        phone,
        description,
        open_time: openTime,
        close_time: closeTime,
        address,
        latitude,
        longitude,
        is_open: isOpen,
      })
      .eq('id', merchantId);

    setSaving(false);
    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Profil',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      window.dispatchEvent(new Event('merchant-profile-updated'));
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 py-8">
        <Loader2 className="w-4 h-4 text-[#4F46E5] animate-spin" />
        <span>Memuat profil toko...</span>
      </div>
    );
  }

  return (
    <div className="max-w-2xl space-y-6 pb-10">
      <div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B] flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-[#4F46E5]/10 text-[#4F46E5] flex items-center justify-center">
            <Store className="w-4 h-4" />
          </span>
          <span>Profil & Operasional Toko</span>
        </h1>
        <p className="text-xs text-zinc-500 mt-0.5">
          Atur logo toko, jam buka/tutup, kontak WhatsApp, dan titik lokasi penjemputan kurir
        </p>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-[#4F46E5]/15 shadow-xs space-y-5"
      >
        {/* Upload & Preview Logo Toko */}
        <div className="flex flex-col sm:flex-row items-center gap-4 pb-5 border-b border-[#4F46E5]/10">
          <div className="relative group shrink-0">
            <div className="w-24 h-24 rounded-3xl overflow-hidden bg-[#F5F7FF] border-2 border-[#4F46E5]/25 flex items-center justify-center shadow-xs">
              {logoUrl ? (
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-9 h-9 text-[#4F46E5]" />
              )}
            </div>

            <label
              title="Ubah Logo Toko"
              className="absolute -bottom-2 -right-2 w-9 h-9 rounded-2xl bg-[#1E1B4B] hover:bg-[#4F46E5] text-[#A6F11E] hover:text-white flex items-center justify-center shadow-md cursor-pointer transition border-2 border-white"
            >
              {uploadingLogo ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : (
                <Camera className="w-4 h-4" />
              )}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingLogo}
                onChange={handleUploadLogo}
                className="hidden"
              />
            </label>
          </div>

          <div className="text-center sm:text-left space-y-1">
            <h2 className="font-extrabold text-sm sm:text-base text-[#1E1B4B]">
              Logo / Foto Profil Toko
            </h2>
            <p className="text-xs text-zinc-500 leading-relaxed">
              Gunakan foto logo usaha atau tampilan depan warung agar mudah dikenali pelanggan (Format JPG/PNG, maks. 2MB).
            </p>
          </div>
        </div>

        {/* Saklar Buka / Tutup Toko */}
        <div
          className={`p-4 rounded-2xl border flex items-center justify-between gap-3 ${
            isOpen
              ? 'bg-[#A6F11E]/20 border-[#A6F11E]'
              : 'bg-zinc-100 border-zinc-200'
          }`}
        >
          <div className="flex items-center gap-3">
            <span
              className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 ${
                isOpen ? 'bg-[#1E1B4B] text-[#A6F11E]' : 'bg-zinc-400 text-white'
              }`}
            >
              <Power className="w-5 h-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1E1B4B]">
                Status Toko: {isOpen ? 'BUKA (Menerima Pesanan)' : 'TUTUP SEMENTARA'}
              </p>
              <p className="text-[11px] text-zinc-600">
                Matikan sementara jika stok menu habis atau toko sedang libur
              </p>
            </div>
          </div>

          <input
            type="checkbox"
            checked={isOpen}
            onChange={(e) => setIsOpen(e.target.checked)}
            className="w-5 h-5 accent-[#4F46E5] cursor-pointer shrink-0"
          />
        </div>

        {/* Nama Toko & Kategori */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1E1B4B] mb-1">
              Nama Toko / Usaha
            </label>
            <input
              type="text"
              required
              value={storeName}
              onChange={(e) => setStoreName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E1B4B] mb-1">
              Kategori Usaha
            </label>
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1E1B4B] bg-white focus:outline-none focus:border-[#4F46E5]"
            >
              <option value="Makanan & Minuman">Makanan & Minuman</option>
              <option value="Kopi & Jajanan">Kopi & Jajanan</option>
              <option value="Sembako & Kelontong">Sembako & Kelontong</option>
              <option value="Apotek & Kesehatan">Apotek & Kesehatan</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>
        </div>

        {/* Nomor WhatsApp & Jam Operasional */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1E1B4B] mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-[#4F46E5]" /> WhatsApp Toko / Kasir
            </label>
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1E1B4B] mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#4F46E5]" /> Jam Operasional Harian
            </label>
            <div className="flex items-center gap-2">
              <input
                type="time"
                value={openTime}
                onChange={(e) => setOpenTime(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
              />
              <span className="text-xs font-bold text-zinc-400">s/d</span>
              <input
                type="time"
                value={closeTime}
                onChange={(e) => setCloseTime(e.target.value)}
                className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
              />
            </div>
          </div>
        </div>

        {/* Deskripsi / Slogan Singkat */}
        <div>
          <label className="block text-xs font-bold text-[#1E1B4B] mb-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-[#4F46E5]" /> Deskripsi Singkat Toko
          </label>
          <input
            type="text"
            placeholder="Contoh: Spesialis ayam geprek sambal bawang & es teh jumbo..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
          />
        </div>

        {/* Alamat Lengkap + Pinpoint GPS Toko */}
        <div className="space-y-2.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[#1E1B4B] flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-[#4F46E5]" /> Alamat & Titik Penjemputan Kurir
            </label>
            <button
              type="button"
              onClick={handleDetectLocation}
              disabled={gettingLocation}
              className="text-xs font-extrabold text-[#1E1B4B] bg-[#A6F11E] hover:bg-[#95dc14] px-3 py-1.5 rounded-xl flex items-center gap-1.5 transition cursor-pointer shadow-2xs"
            >
              {gettingLocation ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Crosshair className="w-3.5 h-3.5" />
              )}
              <span>{latitude ? 'Perbarui Titik GPS' : 'Kunci Lokasi GPS Toko'}</span>
            </button>
          </div>

          <textarea
            rows={2}
            required
            placeholder="Tulis alamat lengkap beserta patokan jalan agar kurir mudah menemukan toko..."
            value={address}
            onChange={(e) => setAddress(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1E1B4B] focus:outline-none focus:border-[#4F46E5]"
          />

          {latitude && longitude && (
            <div className="flex items-center justify-between px-3.5 py-2 rounded-xl bg-[#F5F7FF] border border-[#4F46E5]/20 text-xs">
              <span className="text-[#1E1B4B] font-semibold">
                Koordinat GPS tersimpan ({latitude.toFixed(5)}, {longitude.toFixed(5)})
              </span>
              <a
                href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="font-extrabold text-[#4F46E5] hover:underline flex items-center gap-1"
              >
                Cek Maps <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between pt-2">
          {savedNotice ? (
            <span className="text-xs font-bold text-[#4F46E5] flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4" /> Profil toko berhasil disimpan!
            </span>
          ) : (
            <span />
          )}

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 bg-[#4F46E5] hover:bg-[#4338CA] text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-[#4F46E5]/25 transition cursor-pointer disabled:opacity-50"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-[#A6F11E]" />
            ) : (
              <Save className="w-4 h-4 text-[#A6F11E]" />
            )}
            <span>Simpan Perubahan</span>
          </button>
        </div>
      </form>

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