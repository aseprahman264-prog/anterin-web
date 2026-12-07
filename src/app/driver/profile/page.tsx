'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Camera,
  Loader2,
  Save,
  User,
  Phone,
  Bike,
  Hash,
  LogOut,
  CheckCircle2,
  Clock,
} from 'lucide-react';

export default function DriverProfilePage() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [userId, setUserId] = useState('');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [vehicleType, setVehicleType] = useState('Motor');
  const [plateNumber, setPlateNumber] = useState('');
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [photoFile, setPhotoFile] = useState<File | null>(null);
  const [isVerified, setIsVerified] = useState(false);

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
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    const loadProfile = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return;
      setUserId(user.id);

      const [pRes, dRes] = await Promise.all([
        supabase.from('profiles').select('full_name, phone, avatar_url').eq('id', user.id).single(),
        supabase.from('drivers').select('*').eq('id', user.id).single(),
      ]);

      if (pRes.data) {
        setFullName(pRes.data.full_name || '');
        setPhone(pRes.data.phone || '');
      }
      if (dRes.data) {
        setVehicleType(dRes.data.vehicle_type || 'Motor');
        setPlateNumber(dRes.data.plate_number || '');
        setPhotoUrl(dRes.data.photo_url || pRes.data?.avatar_url || null);
        setIsVerified(Boolean(dRes.data.is_verified));
      }
      setLoading(false);
    };

    loadProfile();
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      let nextPhotoUrl = photoUrl;
      if (photoFile) {
        const ext = photoFile.name.split('.').pop();
        const filePath = `drivers/${userId}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('avatars')
          .upload(filePath, photoFile, { upsert: true });
        if (upErr) throw upErr;

        const { data: pubData } = supabase.storage.from('avatars').getPublicUrl(filePath);
        nextPhotoUrl = pubData.publicUrl;
      }

      const [pErr, dErr] = await Promise.all([
        supabase
          .from('profiles')
          .update({
            full_name: fullName.trim(),
            phone: phone.trim(),
            avatar_url: nextPhotoUrl,
          })
          .eq('id', userId),
        supabase
          .from('drivers')
          .update({
            vehicle_type: vehicleType,
            plate_number: plateNumber.trim().toUpperCase(),
            photo_url: nextPhotoUrl,
          })
          .eq('id', userId),
      ]);

      if (pErr.error) throw pErr.error;
      if (dErr.error) throw dErr.error;

      setPhotoUrl(nextPhotoUrl);
      setPhotoFile(null);

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Profil Kurir Diperbarui',
        message: 'Data diri dan informasi kendaraan kamu berhasil disimpan.',
        confirmText: 'Mantap',
        onConfirm: closeModal,
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Profil',
        message: err.message || 'Terjadi kesalahan saat menyimpan data.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
        <p className="text-xs font-bold text-zinc-500">Memuat profil kurir...</p>
      </div>
    );
  }

  const previewImg = photoFile ? URL.createObjectURL(photoFile) : photoUrl;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-zinc-900">Profil & Kendaraan</h1>
          <p className="text-xs text-zinc-500 mt-0.5">
            Foto dan plat nomor ini akan ditampilkan kepada pembeli & toko saat mengantar
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-xs font-extrabold inline-flex items-center gap-1.5 ${
            isVerified
              ? 'bg-emerald-100 text-emerald-700 border border-emerald-200'
              : 'bg-amber-100 text-amber-700 border border-amber-200'
          }`}
        >
          {isVerified ? (
            <>
              <CheckCircle2 className="w-3.5 h-3.5" /> Terverifikasi
            </>
          ) : (
            <>
              <Clock className="w-3.5 h-3.5" /> Menunggu Verifikasi
            </>
          )}
        </span>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-orange-100 shadow-xs space-y-5"
      >
        {/* Foto Profil Kurir */}
        <div className="flex items-center gap-4">
          <div className="relative">
            {previewImg ? (
              <img
                src={previewImg}
                alt={fullName}
                className="w-20 h-20 rounded-3xl object-cover border-2 border-orange-200"
              />
            ) : (
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-orange-500 to-amber-500 text-white flex items-center justify-center text-2xl font-extrabold">
                {fullName?.charAt(0)?.toUpperCase() || 'K'}
              </div>
            )}
            <label className="absolute -bottom-1.5 -right-1.5 w-8 h-8 rounded-full bg-zinc-950 text-white flex items-center justify-center shadow-md cursor-pointer hover:bg-orange-600 transition">
              <Camera className="w-4 h-4" />
              <input
                type="file"
                accept="image/*"
                className="hidden"
                onChange={(e) => setPhotoFile(e.target.files?.[0] || null)}
              />
            </label>
          </div>
          <div>
            <p className="text-sm font-extrabold text-zinc-900">Foto Wajah Mitra Kurir</p>
            <p className="text-xs text-zinc-500">
              Gunakan foto wajah jelas agar pelanggan mudah mengenali saat pengantaran.
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
              <User className="w-3.5 h-3.5 text-orange-500" /> Nama Lengkap
            </label>
            <input
              type="text"
              required
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
              <Phone className="w-3.5 h-3.5 text-emerald-600" /> Nomor WhatsApp Aktif
            </label>
            <input
              type="tel"
              required
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              placeholder="0812xxxxxxxx"
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
              <Bike className="w-3.5 h-3.5 text-orange-500" /> Jenis Kendaraan
            </label>
            <select
              value={vehicleType}
              onChange={(e) => setVehicleType(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-orange-500 bg-white"
            >
              <option value="Motor">Motor</option>
              <option value="Mobil">Mobil</option>
              <option value="Sepeda Listrik">Sepeda Listrik</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
              <Hash className="w-3.5 h-3.5 text-zinc-600" /> Nomor Plat Kendaraan
            </label>
            <input
              type="text"
              required
              value={plateNumber}
              onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
              placeholder="F 1234 AB"
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-mono font-extrabold text-zinc-900 uppercase focus:outline-none focus:border-orange-500"
            />
          </div>
        </div>

        <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-3 rounded-2xl bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white text-xs font-extrabold flex items-center gap-2 shadow-md shadow-orange-500/20 transition cursor-pointer"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
              </>
            ) : (
              <>
                <Save className="w-4 h-4" /> Simpan Perubahan
              </>
            )}
          </button>

          <button
            type="button"
            onClick={async () => {
              await supabase.auth.signOut();
              router.push('/auth');
            }}
            className="lg:hidden px-4 py-3 rounded-2xl bg-rose-50 text-rose-600 border border-rose-200 text-xs font-extrabold flex items-center gap-1.5 cursor-pointer"
          >
            <LogOut className="w-4 h-4" /> Keluar Akun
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