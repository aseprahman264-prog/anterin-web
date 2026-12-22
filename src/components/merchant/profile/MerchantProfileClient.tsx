/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Store,
  Camera,
  Loader2,
  Pencil,
  Power,
  Clock,
  MapPin,
  Package,
  ClipboardList,
  MessageCircle,
  LogOut,
  ChevronRight,
  Phone,
  ImagePlus,
  SlidersHorizontal,
  Tag,
} from 'lucide-react';
import ProfileMenuSection, { ProfileMenuItem } from './ProfileMenuSection';
import ProfileEditModals, { ActiveProfileModal } from './ProfileEditModals';

export default function MerchantProfileClient() {
  const router = useRouter();

  const [merchantId, setMerchantId] = useState<string>('');
  const [ownerEmail, setOwnerEmail] = useState<string>('');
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

  // State dari eks-Settings: Banner Utama Toko & Aturan Pesanan
  const [storeBannerUrl, setStoreBannerUrl] = useState<string | null>(null);
  const [storeBannerFile, setStoreBannerFile] = useState<File | null>(null);
  const [storeBannerPreview, setStoreBannerPreview] = useState<string | null>(null);
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('15');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [storeBadges, setStoreBadges] = useState<string[]>(['Menu Murah', 'Promo hemat']);
  const [autoAcceptOrder, setAutoAcceptOrder] = useState(false);

  const [loading, setLoading] = useState(true);
  const [togglingOpen, setTogglingOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [gettingLocation, setGettingLocation] = useState(false);
  const [activeModal, setActiveModal] = useState<ActiveProfileModal>(null);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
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
    let active = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      setOwnerEmail(user.email || '');

      const { data } = await supabase
        .from('merchants')
        .select('*')
        .eq('owner_id', user.id)
        .single();

      if (!active) return;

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
        setStoreBannerUrl(data.banner_url || null);
        setPrepTimeMinutes(String(data.prep_time_minutes ?? 15));
        setDeliveryFee(
          data.delivery_fee !== null && data.delivery_fee !== undefined
            ? String(data.delivery_fee)
            : ''
        );
        setMinOrderAmount(String(data.min_order_amount ?? 0));
        if (Array.isArray(data.store_badges)) {
          setStoreBadges(data.store_badges);
        }
        setAutoAcceptOrder(Boolean(data.auto_accept_order ?? false));
      }
      setLoading(false);
    })();

    return () => {
      active = false;
    };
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

  const handleSelectStoreBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Banner Terlalu Besar',
        message: 'Ukuran banner toko maksimal 2 MB agar cepat dimuat oleh pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setStoreBannerFile(file);
    setStoreBannerPreview(URL.createObjectURL(file));
  };

  const toggleBadge = (badge: string) => {
    setStoreBadges((prev) => {
      if (prev.includes(badge)) return prev.filter((b) => b !== badge);
      if (prev.length >= 3) return [...prev.slice(1), badge];
      return [...prev, badge];
    });
  };

  const handleQuickToggleOpen = async () => {
    if (!merchantId || togglingOpen) return;
    const nextStatus = !isOpen;
    setIsOpen(nextStatus);
    setTogglingOpen(true);

    const { error } = await supabase
      .from('merchants')
      .update({ is_open: nextStatus })
      .eq('id', merchantId);

    setTogglingOpen(false);
    if (error) {
      setIsOpen(!nextStatus);
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengubah Status Toko',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      window.dispatchEvent(new Event('merchant-profile-updated'));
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
      },
      () => {
        setGettingLocation(false);
        setModal({
          isOpen: true,
          variant: 'warning',
          title: 'Gagal Mengambil Lokasi',
          message:
            'Pastikan izin lokasi (GPS) di browser sudah diaktifkan saat berada di lokasi toko.',
          confirmText: 'Mengerti',
          onConfirm: closeModal,
        });
      },
      { enableHighAccuracy: true, timeout: 10000 }
    );
  };

  const handleSaveModal = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId) return;
    setSaving(true);

    try {
      let finalBannerUrl = storeBannerUrl;
      if (storeBannerFile) {
        const ext = storeBannerFile.name.split('.').pop();
        const filePath = `store-banners/${merchantId}-${Date.now()}.${ext}`;
        const { error: upErr } = await supabase.storage
          .from('products')
          .upload(filePath, storeBannerFile, { upsert: true });

        if (upErr) {
          const { error: fbErr } = await supabase.storage
            .from('avatars')
            .upload(filePath, storeBannerFile, { upsert: true });
          if (fbErr) throw fbErr;
          const { data: pubAv } = supabase.storage.from('avatars').getPublicUrl(filePath);
          finalBannerUrl = pubAv.publicUrl;
        } else {
          const { data: pubProd } = supabase.storage.from('products').getPublicUrl(filePath);
          finalBannerUrl = pubProd.publicUrl;
        }
      }

      const parsedDeliveryFee =
        deliveryFee.trim() === '' ? null : Math.max(0, Number(deliveryFee) || 0);

      const { error } = await supabase
        .from('merchants')
        .update({
          store_name: storeName.trim(),
          category,
          phone: phone.trim(),
          description: description.trim(),
          open_time: openTime,
          close_time: closeTime,
          address: address.trim(),
          latitude,
          longitude,
          banner_url: finalBannerUrl,
          prep_time_minutes: Number(prepTimeMinutes) || 15,
          delivery_fee: parsedDeliveryFee,
          min_order_amount: Number(minOrderAmount) || 0,
          store_badges: storeBadges,
          auto_accept_order: autoAcceptOrder,
        })
        .eq('id', merchantId);

      if (error) throw error;

      setStoreBannerUrl(finalBannerUrl);
      setStoreBannerFile(null);
      setStoreBannerPreview(null);
      setActiveModal(null);
      window.dispatchEvent(new Event('merchant-profile-updated'));
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Perubahan Tersimpan',
        message: 'Pengaturan toko kamu berhasil diperbarui.',
        confirmText: 'OK',
        onConfirm: closeModal,
      });
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan',
        message: err.message || 'Terjadi kesalahan saat menyimpan data.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    const activeStoreName = storeName || '';
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Keluar dari Akun?',
      message: activeStoreName
        ? `Kamu akan keluar dari dashboard toko "${activeStoreName}".`
        : 'Kamu akan keluar dari dashboard Mitra Penjual ANTERiN.',
      confirmText: 'Ya, Keluar',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        const encodedStore = activeStoreName
          ? `&store=${encodeURIComponent(activeStoreName)}`
          : '';
        await supabase.auth.signOut();
        router.replace(`/auth/merchant?logout=1${encodedStore}`);
        router.refresh();
      },
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat profil toko..." />;
  }

  const operasionalItems: ProfileMenuItem[] = [
    {
      id: 'status',
      label: 'Status Operasional Toko',
      subtitle: isOpen ? 'Toko aktif menerima pesanan masuk' : 'Toko sedang tutup sementara',
      badge: isOpen ? 'Buka' : 'Tutup',
      badgeColor: isOpen ? 'emerald' : 'rose',
      icon: Power,
      iconBg: isOpen ? 'bg-[#E6F7E8]' : 'bg-rose-50',
      iconColor: isOpen ? 'text-[#00AA13]' : 'text-[#E60023]',
      onClick: handleQuickToggleOpen,
    },
    {
      id: 'hours',
      label: 'Jam Operasional Harian',
      subtitle: `${openTime} – ${closeTime} WIB`,
      icon: Clock,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-500',
      onClick: () => setActiveModal('hours'),
    },
    {
      id: 'location',
      label: 'Alamat & Titik Jemput GPS',
      subtitle: address || 'Alamat belum diatur',
      badge: latitude && longitude ? 'GPS Aktif' : 'Belum Kunci GPS',
      badgeColor: latitude && longitude ? 'emerald' : 'amber',
      icon: MapPin,
      iconBg: 'bg-rose-50',
      iconColor: 'text-[#E60023]',
      onClick: () => setActiveModal('location'),
    },
    {
      id: 'orderRules',
      label: 'Aturan Pesanan, Ongkir & Label',
      subtitle: `Estimasi ${prepTimeMinutes} mnt • ${
        deliveryFee === ''
          ? 'Ongkir Standar'
          : Number(deliveryFee) === 0
          ? 'Gratis Ongkir'
          : `Ongkir Rp ${Number(deliveryFee).toLocaleString('id-ID')}`
      }`,
      badge: autoAcceptOrder ? 'Auto Terima' : undefined,
      badgeColor: 'amber',
      icon: SlidersHorizontal,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-600',
      onClick: () => setActiveModal('orderRules'),
    },
  ];

  const kelolaTokoItems: ProfileMenuItem[] = [
    {
      id: 'identity',
      label: 'Identitas & Kontak Usaha',
      subtitle: `${category}${phone ? ` • ${phone}` : ''}`,
      icon: Store,
      iconBg: 'bg-[#E6F7E8]',
      iconColor: 'text-[#00AA13]',
      onClick: () => setActiveModal('identity'),
    },
    {
      id: 'banner',
      label: 'Banner Utama Halaman Toko',
      subtitle: storeBannerUrl ? 'Banner khusus aktif' : 'Menggunakan foto menu unggulan',
      badge: storeBannerUrl ? 'Aktif' : undefined,
      badgeColor: 'emerald',
      icon: ImagePlus,
      iconBg: 'bg-teal-50',
      iconColor: 'text-teal-600',
      onClick: () => setActiveModal('banner'),
    },
    {
      id: 'promos',
      label: 'Promo & Voucher Toko',
      subtitle: 'Buat kode diskon & banner promo pelanggan',
      icon: Tag,
      iconBg: 'bg-amber-50',
      iconColor: 'text-amber-600',
      href: '/merchant/promos',
    },
    {
      id: 'catalog',
      label: 'Katalog Menu & Kategori',
      subtitle: 'Kelola daftar makanan, kategori etalase & stok',
      icon: Package,
      iconBg: 'bg-[#E6F7E8]',
      iconColor: 'text-[#00AA13]',
      href: '/merchant/products',
    },
    {
      id: 'orders',
      label: 'Pesanan & Riwayat Transaksi',
      subtitle: 'Pantau pesanan aktif dan selesai',
      icon: ClipboardList,
      iconBg: 'bg-sky-50',
      iconColor: 'text-sky-500',
      href: '/merchant/orders',
    },
  ];

  const lainnyaItems: ProfileMenuItem[] = [
    {
      id: 'chat',
      label: 'Pesan Pelanggan & Kurir',
      subtitle: 'Buka obrolan masuk toko',
      icon: MessageCircle,
      iconBg: 'bg-[#E6F7E8]',
      iconColor: 'text-[#00AA13]',
      href: '/merchant/chat',
    },
    {
      id: 'logout',
      label: 'Keluar dari Akun',
      subtitle: 'Akhiri sesi mitra penjual',
      icon: LogOut,
      iconBg: 'bg-rose-50',
      iconColor: 'text-[#E60023]',
      onClick: handleLogout,
      danger: true,
    },
  ];

  return (
    <div className="space-y-5 pb-6">
      {/* Kartu Profil Utama ala Profilku (Tema Hijau Gojek) */}
      <div className="bg-white rounded-3xl border border-zinc-200/85 shadow-xs overflow-hidden">
        <div className="relative p-4 sm:p-5 flex items-center justify-between gap-3 overflow-hidden">
          <Store
            aria-hidden="true"
            className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
          />

          <div className="relative z-10 flex items-center gap-3.5 min-w-0">
            <div className="relative shrink-0">
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-full overflow-hidden bg-[#E6F7E8] border-2 border-[#00AA13]/25 flex items-center justify-center">
                {logoUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={logoUrl}
                    alt={storeName}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <Store className="w-8 h-8 text-[#00AA13]" />
                )}
              </div>

              <label
                title="Ganti Foto Toko"
                className="absolute bottom-0 right-0 w-7 h-7 rounded-full bg-[#1F1F1F] hover:bg-[#00AA13] text-white flex items-center justify-center shadow-sm cursor-pointer transition border-2 border-white"
              >
                {uploadingLogo ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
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

            <div className="min-w-0 space-y-0.5">
              <h1 className="text-base sm:text-xl font-black text-[#1F1F1F] truncate">
                {storeName || 'Nama Toko Belum Diatur'}
              </h1>
              {ownerEmail && <p className="text-xs text-zinc-500 truncate">{ownerEmail}</p>}
              <p className="text-xs font-semibold text-zinc-600 flex items-center gap-1 truncate">
                <Phone className="w-3 h-3 text-[#00AA13] shrink-0" />
                <span>{phone || 'Nomor WhatsApp belum diisi'}</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('identity')}
            title="Edit Profil Toko"
            className="relative z-10 w-10 h-10 rounded-full bg-[#E6F7E8] hover:bg-[#00AA13] text-[#00AA13] hover:text-white border border-[#00AA13]/25 flex items-center justify-center transition cursor-pointer shrink-0"
          >
            <Pencil className="w-4 h-4" />
          </button>
        </div>

        {/* Strip Status Cepat di Bagian Bawah Kartu Profil */}
        <button
          type="button"
          onClick={handleQuickToggleOpen}
          disabled={togglingOpen}
          className={`w-full px-4 sm:px-5 py-3 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
            isOpen
              ? 'bg-[#00AA13] hover:bg-[#009410] text-white'
              : 'bg-gradient-to-r from-[#E60023] to-rose-600 text-white'
          }`}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Power className="w-4 h-4 shrink-0" />
            <span className="text-xs font-extrabold truncate">
              {isOpen ? 'Toko BUKA • Siap Terima Pesanan' : 'Toko TUTUP • Pesanan Dijeda'}
            </span>
          </div>

          <div className="flex items-center gap-1 text-[11px] font-extrabold shrink-0">
            <span>{togglingOpen ? 'Menyimpan...' : isOpen ? 'Tutup Toko' : 'Buka Toko'}</span>
            <span className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center">
              <ChevronRight className="w-3.5 h-3.5" />
            </span>
          </div>
        </button>
      </div>

      {/* Grup Menu Pengaturan ala Aplikasi */}
      <ProfileMenuSection title="Operasional Toko" items={operasionalItems} />
      <ProfileMenuSection title="Kelola Usaha & Katalog" items={kelolaTokoItems} />
      <ProfileMenuSection title="Akun & Komunikasi" items={lainnyaItems} />

      {/* Modal Edit Per Bagian */}
      <ProfileEditModals
        activeModal={activeModal}
        saving={saving}
        gettingLocation={gettingLocation}
        storeName={storeName}
        category={category}
        phone={phone}
        description={description}
        openTime={openTime}
        closeTime={closeTime}
        address={address}
        latitude={latitude}
        longitude={longitude}
        displayedStoreBanner={storeBannerPreview || storeBannerUrl}
        hasNewBannerFile={Boolean(storeBannerFile)}
        prepTimeMinutes={prepTimeMinutes}
        deliveryFee={deliveryFee}
        minOrderAmount={minOrderAmount}
        storeBadges={storeBadges}
        autoAcceptOrder={autoAcceptOrder}
        onChangeStoreName={setStoreName}
        onChangeCategory={setCategory}
        onChangePhone={setPhone}
        onChangeDescription={setDescription}
        onChangeOpenTime={setOpenTime}
        onChangeCloseTime={setCloseTime}
        onChangeAddress={setAddress}
        onDetectLocation={handleDetectLocation}
        onSelectStoreBanner={handleSelectStoreBanner}
        onClearStoreBanner={() => {
          setStoreBannerFile(null);
          setStoreBannerPreview(null);
          setStoreBannerUrl(null);
        }}
        onChangePrepTime={setPrepTimeMinutes}
        onChangeDeliveryFee={setDeliveryFee}
        onChangeMinOrder={setMinOrderAmount}
        onToggleBadge={toggleBadge}
        onChangeAutoAccept={setAutoAcceptOrder}
        onClose={() => setActiveModal(null)}
        onSubmit={handleSaveModal}
      />

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}