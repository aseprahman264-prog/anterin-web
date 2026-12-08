'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import AnterinLoader from '@/components/ui/AnterinLoader';
import { CheckCircle2, Clock, ShieldCheck } from 'lucide-react';
import ProfilePhotoUpload from './ProfilePhotoUpload';
import ProfileFormFields from './ProfileFormFields';
import ProfileActionButtons from './ProfileActionButtons';

async function fetchProfileSnapshot() {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [pRes, dRes] = await Promise.all([
    supabase.from('profiles').select('full_name, phone, avatar_url').eq('id', user.id).single(),
    supabase.from('drivers').select('*').eq('id', user.id).single(),
  ]);

  return {
    userId: user.id,
    fullName: pRes.data?.full_name || '',
    phone: pRes.data?.phone || '',
    vehicleType: dRes.data?.vehicle_type || 'Motor',
    plateNumber: dRes.data?.plate_number || '',
    photoUrl: dRes.data?.photo_url || pRes.data?.avatar_url || null,
    isVerified: Boolean(dRes.data?.is_verified),
  };
}

export default function DriverProfileClient() {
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
    let isMounted = true;

    const initProfile = async () => {
      const data = await fetchProfileSnapshot();
      if (!isMounted) return;

      if (data) {
        setUserId(data.userId);
        setFullName(data.fullName);
        setPhone(data.phone);
        setVehicleType(data.vehicleType);
        setPlateNumber(data.plateNumber);
        setPhotoUrl(data.photoUrl);
        setIsVerified(data.isVerified);
      }
      setLoading(false);
    };

    void initProfile();

    return () => {
      isMounted = false;
    };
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
    } catch (err: unknown) {
      const errMsg = err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan data.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Profil',
        message: errMsg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleSignOut = async () => {
    await supabase.auth.signOut();
    router.push('/auth');
  };

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat profil kurir..." />
      </div>
    );
  }

  const previewImg = photoFile ? URL.createObjectURL(photoFile) : photoUrl;

  return (
    <div className="space-y-5">
      {/* Kartu Header Profil (menutup area overlap -mt-10 dengan rapi) */}
      <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
        <div className="pointer-events-none absolute -top-12 -right-12 w-40 h-40 rounded-full bg-red-600/20 blur-2xl" />
        <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
          <div className="space-y-1">
            <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
              <ShieldCheck className="w-3.5 h-3.5 text-red-400" />
              Identitas Mitra ANTERiN
            </span>
            <h1 className="text-lg sm:text-xl font-black tracking-tight text-white">
              Profil & Kendaraan
            </h1>
            <p className="text-xs text-zinc-400">
              Foto dan plat nomor ini ditampilkan kepada pembeli & toko saat mengantar
            </p>
          </div>

          <span
            className={`px-3 py-1.5 rounded-full text-[11px] font-extrabold inline-flex items-center gap-1.5 ${
              isVerified
                ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/35'
                : 'bg-amber-500/15 text-amber-300 border border-amber-400/35'
            }`}
          >
            {isVerified ? (
              <>
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" /> Terverifikasi
              </>
            ) : (
              <>
                <Clock className="w-3.5 h-3.5 text-amber-400" /> Menunggu Verifikasi
              </>
            )}
          </span>
        </div>
      </div>

      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-5"
      >
        <ProfilePhotoUpload
          fullName={fullName}
          previewImg={previewImg}
          onFileChange={setPhotoFile}
        />

        <ProfileFormFields
          fullName={fullName}
          setFullName={setFullName}
          phone={phone}
          setPhone={setPhone}
          vehicleType={vehicleType}
          setVehicleType={setVehicleType}
          plateNumber={plateNumber}
          setPlateNumber={setPlateNumber}
        />

        <ProfileActionButtons saving={saving} onSignOut={handleSignOut} />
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