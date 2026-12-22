'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  CheckCircle2,
  Clock,
  Phone,
  Image as ImageIcon,
  XCircle,
  Search,
  X,
  Wallet,
  Bike,
  Check,
  Ban,
  ArrowLeft,
  ArrowUpRight,
  SearchX,
  User,
  ShieldCheck,
} from 'lucide-react';

type MainTab = 'drivers' | 'topups';
type FilterStatus = 'all' | 'pending' | 'verified';

interface DriverProfile {
  id: string;
  full_name: string | null;
  phone: string | null;
  wallet_balance: number | null;
}

interface DriverItem {
  id: string;
  plate_number: string;
  vehicle_type: string | null;
  photo_url: string | null;
  vehicle_photo_url: string | null;
  is_verified: boolean;
  profile: DriverProfile | null;
}

interface TopupItem {
  id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | string;
  proof_url: string | null;
  created_at: string;
  profiles: {
    full_name: string | null;
    phone: string | null;
    wallet_balance: number | null;
  } | null;
}

export default function AdminDriversClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedDriverId = searchParams.get('driverId');
  const initialTab: MainTab = searchParams.get('tab') === 'topups' ? 'topups' : 'drivers';

  const [activeTab, setActiveTab] = useState<MainTab>(initialTab);
  const [drivers, setDrivers] = useState<DriverItem[]>([]);
  const [topups, setTopups] = useState<TopupItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadDriversAndTopups = async (): Promise<{
    driversList: DriverItem[];
    topupsList: TopupItem[];
  }> => {
    const { data: dData } = await supabase.from('drivers').select('*');
    let mergedDrivers: DriverItem[] = [];

    if (dData && dData.length > 0) {
      const driverIds = dData.map((d) => d.id);
      const { data: pData } = await supabase
        .from('profiles')
        .select('id, full_name, phone, wallet_balance')
        .in('id', driverIds);

      mergedDrivers = dData.map((d) => ({
        ...d,
        profile: (pData?.find((p) => p.id === d.id) as DriverProfile) || null,
      }));
    }

    const { data: tData } = await supabase
      .from('wallet_topups')
      .select('*, profiles(full_name, phone, wallet_balance)')
      .order('created_at', { ascending: false });

    return {
      driversList: mergedDrivers,
      topupsList: (tData as TopupItem[]) || [],
    };
  };

  const refreshAllData = async () => {
    const res = await loadDriversAndTopups();
    setDrivers(res.driversList);
    setTopups(res.topupsList);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    loadDriversAndTopups().then((res) => {
      if (!isMounted) return;
      setDrivers(res.driversList);
      setTopups(res.topupsList);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleVerification = (driver: DriverItem) => {
    const willVerify = !driver.is_verified;
    const driverName = driver.profile?.full_name || 'Kurir ANTERiN';

    setModal({
      isOpen: true,
      variant: willVerify ? 'info' : 'warning',
      title: willVerify ? 'Setujui & Aktifkan Kurir?' : 'Nonaktifkan Akun Kurir?',
      message: willVerify
        ? `Mitra kurir "${driverName}" (${driver.plate_number}) akan diaktifkan dan mulai dapat menerima order.`
        : `Akun mitra kurir "${driverName}" (${driver.plate_number}) akan dinonaktifkan sementara.`,
      detailBadge: `${driverName} • ${driver.plate_number}`,
      confirmText: willVerify ? 'Ya, Aktifkan Kurir' : 'Ya, Nonaktifkan',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(driver.id);
        const { error } = await supabase
          .from('drivers')
          .update({ is_verified: willVerify })
          .eq('id', driver.id);

        if (!error) {
          await refreshAllData();
          setModal({
            isOpen: true,
            variant: 'success',
            title: willVerify ? 'Kurir Berhasil Diaktifkan!' : 'Akun Kurir Dinonaktifkan',
            message: willVerify
              ? `Mitra kurir "${driverName}" kini aktif dan siap beroperasi.`
              : `Status akun mitra kurir "${driverName}" telah diubah menjadi pending/nonaktif.`,
            detailBadge: driver.plate_number,
            confirmText: 'Mantap, Terima Kasih!',
            onConfirm: closeModal,
          });
        } else {
          setModal({
            isOpen: true,
            variant: 'danger',
            title: 'Gagal Memperbarui Status',
            message: error.message,
            confirmText: 'Tutup',
            onConfirm: closeModal,
          });
        }
        setActionLoadingId(null);
      },
    });
  };

  const handleApproveTopup = (topup: TopupItem) => {
    setModal({
      isOpen: true,
      variant: 'info',
      title: 'Setujui Top-Up Saldo?',
      message: `Saldo deposit atas nama "${topup.profiles?.full_name || 'Kurir'}" akan otomatis bertambah sebesar Rp ${topup.amount.toLocaleString('id-ID')}. Pastikan dana transfer sudah masuk ke rekening Admin.`,
      detailBadge: `Rp ${topup.amount.toLocaleString('id-ID')}`,
      confirmText: 'Ya, Setujui & Tambah Saldo',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(topup.id);
        try {
          const { error } = await supabase.rpc('approve_wallet_topup', {
            p_topup_id: topup.id,
          });
          if (error) throw error;

          await refreshAllData();
          setModal({
            isOpen: true,
            variant: 'success',
            title: 'Top-Up Berhasil Disetujui!',
            message: `Saldo deposit sebesar Rp ${topup.amount.toLocaleString('id-ID')} telah berhasil ditambahkan ke akun kurir.`,
            detailBadge: `+ Rp ${topup.amount.toLocaleString('id-ID')}`,
            confirmText: 'Mantap, Terima Kasih!',
            onConfirm: closeModal,
          });
        } catch (err: unknown) {
          setModal({
            isOpen: true,
            variant: 'danger',
            title: 'Gagal Memproses Top-Up',
            message: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyetujui saldo.',
            confirmText: 'Tutup',
            onConfirm: closeModal,
          });
        } finally {
          setActionLoadingId(null);
        }
      },
    });
  };

  const handleRejectTopup = (topup: TopupItem) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Tolak Pengajuan Top-Up?',
      message: `Pengajuan Top-Up sebesar Rp ${topup.amount.toLocaleString('id-ID')} dari "${topup.profiles?.full_name || 'Kurir'}" akan ditolak dan saldo tidak ditambahkan.`,
      detailBadge: `Rp ${topup.amount.toLocaleString('id-ID')}`,
      confirmText: 'Ya, Tolak',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(topup.id);
        await supabase
          .from('wallet_topups')
          .update({ status: 'rejected', updated_at: new Date().toISOString() })
          .eq('id', topup.id);
        await refreshAllData();
        setActionLoadingId(null);
      },
    });
  };

  const formatWhatsAppLink = (phone?: string | null) => {
    if (!phone) return '#';
    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    return `https://wa.me/${normalized}`;
  };

  if (loading) {
    return null;
  }

  const activeDriver = selectedDriverId
    ? drivers.find((d) => d.id === selectedDriverId) || null
    : null;

  const renderOverlays = () => (
    <>
      {previewImage &&
        typeof document !== 'undefined' &&
        createPortal(
          <div
            onClick={() => setPreviewImage(null)}
            className="fixed inset-0 z-[9999] bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200"
            >
              <div className="px-4 py-3 border-b border-slate-100 flex items-center justify-between">
                <p className="font-extrabold text-xs sm:text-sm text-slate-800 truncate pr-4">
                  {previewImage.title}
                </p>
                <button
                  type="button"
                  onClick={() => setPreviewImage(null)}
                  className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-500 cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
              <div className="p-4 bg-slate-100 flex items-center justify-center">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={previewImage.url}
                  alt={previewImage.title}
                  className="max-h-[70vh] w-auto rounded-xl object-contain shadow-sm"
                />
              </div>
            </div>
          </div>,
          document.body
        )}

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
    </>
  );

  // =========================================================================
  // HALAMAN DETAIL KURIR (MUNCUL SAAT KLIK "DETAIL")
  // =========================================================================
  if (activeDriver) {
    const driverName = activeDriver.profile?.full_name || 'Kurir ANTERiN';

    return (
      <>
        <div className="space-y-4">
          {/* Header Halaman Detail Kurir + Tombol Kembali */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
            <Bike
              strokeWidth={1.3}
              className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
                  <Bike className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                    Detail Mitra Kurir
                  </span>
                  <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight truncate">
                    {driverName}
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                    Pemeriksaan foto selfie, kendaraan/STNK, saldo deposit, dan status verifikasi kurir.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push('/admin/drivers')}
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#008A15] border border-slate-200/90 hover:border-emerald-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#009E19]" />
                <span>Kembali ke Daftar Kurir</span>
              </button>
            </div>
          </div>

          {/* Kartu Konten Detail Kurir */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs p-5 sm:p-6 space-y-5">
            {/* Profil Kurir + Plat Nomor + Status */}
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
              <div className="flex items-center gap-3.5 min-w-0">
                {activeDriver.photo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={activeDriver.photo_url}
                    alt={driverName}
                    onClick={() =>
                      setPreviewImage({
                        url: activeDriver.photo_url!,
                        title: `Foto Profil: ${driverName}`,
                      })
                    }
                    className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white shadow-2xs cursor-pointer shrink-0 hover:scale-105 transition"
                  />
                ) : (
                  <div className="w-16 h-16 rounded-2xl bg-[#009E19] text-white flex items-center justify-center font-black text-2xl shrink-0 shadow-2xs">
                    {driverName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0 space-y-1.5">
                  <h2 className="text-base sm:text-lg font-extrabold text-slate-800 leading-snug">
                    {driverName}
                  </h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-xs font-mono font-extrabold bg-[#0277BD] text-white px-2.5 py-0.5 rounded-lg">
                      {activeDriver.plate_number}
                    </span>
                    <span className="text-xs font-extrabold text-slate-600 bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-lg">
                      {activeDriver.vehicle_type || 'Motor'}
                    </span>
                  </div>
                </div>
              </div>

              {activeDriver.is_verified ? (
                <span className="self-start sm:self-center text-xs font-extrabold uppercase tracking-wider text-[#008A15] bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
                  <CheckCircle2 className="w-4 h-4 text-[#009E19]" />
                  <span>Kurir Aktif</span>
                </span>
              ) : (
                <span className="self-start sm:self-center text-xs font-extrabold uppercase tracking-wider text-[#CC001F] bg-rose-50 border border-rose-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
                  <Clock className="w-4 h-4 text-[#CC001F]" />
                  <span>Menunggu Verifikasi</span>
                </span>
              )}
            </div>

            {/* Grid Kontak, Saldo Deposit & Dokumen Foto */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {/* Identitas & Saldo Deposit */}
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                  Kontak &amp; Saldo Deposit Kurir
                </p>

                <div className="flex items-center justify-between p-3 rounded-xl bg-white border border-slate-200/80">
                  <span className="text-xs font-extrabold text-slate-600 flex items-center gap-1.5">
                    <Wallet className="w-4 h-4 text-[#009E19]" />
                    <span>Saldo Deposit</span>
                  </span>
                  <span className="text-sm sm:text-base font-black text-[#008A15]">
                    Rp {(activeDriver.profile?.wallet_balance ?? 0).toLocaleString('id-ID')}
                  </span>
                </div>

                {activeDriver.profile?.phone ? (
                  <a
                    href={formatWhatsAppLink(activeDriver.profile.phone)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs text-[#008A15] bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 px-3 py-1.5 rounded-xl font-extrabold transition"
                  >
                    <Phone className="w-3.5 h-3.5 text-[#009E19]" />
                    <span>Hubungi WhatsApp ({activeDriver.profile.phone})</span>
                  </a>
                ) : (
                  <p className="text-xs text-slate-400 flex items-center gap-1.5">
                    <User className="w-3.5 h-3.5" />
                    <span>Nomor WhatsApp tidak tersedia</span>
                  </p>
                )}
              </div>

              {/* Kelengkapan Foto Dokumen */}
              <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-3">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#0277BD]" />
                  <span>Dokumen Verifikasi Kendaraan</span>
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  {activeDriver.photo_url ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: activeDriver.photo_url!,
                          title: `Foto Selfie: ${driverName}`,
                        })
                      }
                      className="text-xs bg-white border border-slate-200 hover:border-[#0277BD] p-3 rounded-xl flex items-center justify-center gap-1.5 font-extrabold text-slate-800 hover:text-[#0277BD] cursor-pointer transition shadow-2xs"
                    >
                      <ImageIcon className="w-4 h-4 text-[#0277BD]" />
                      <span>Lihat Foto Selfie</span>
                    </button>
                  ) : (
                    <div className="text-xs text-slate-400 bg-white border border-dashed border-slate-200 p-3 rounded-xl text-center">
                      Tanpa Foto Selfie
                    </div>
                  )}

                  {activeDriver.vehicle_photo_url ? (
                    <button
                      type="button"
                      onClick={() =>
                        setPreviewImage({
                          url: activeDriver.vehicle_photo_url!,
                          title: `Foto Kendaraan / STNK (${activeDriver.plate_number})`,
                        })
                      }
                      className="text-xs bg-white border border-slate-200 hover:border-[#009E19] p-3 rounded-xl flex items-center justify-center gap-1.5 font-extrabold text-slate-800 hover:text-[#008A15] cursor-pointer transition shadow-2xs"
                    >
                      <ImageIcon className="w-4 h-4 text-[#009E19]" />
                      <span>Lihat Motor / STNK</span>
                    </button>
                  ) : (
                    <div className="text-xs text-slate-400 bg-white border border-dashed border-slate-200 p-3 rounded-xl text-center">
                      Tanpa Foto STNK
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Footer Aksi Verifikasi Kurir */}
            <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => handleToggleVerification(activeDriver)}
                disabled={actionLoadingId === activeDriver.id}
                className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                  activeDriver.is_verified
                    ? 'bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F]'
                    : 'bg-[#009E19] hover:bg-[#008A15] text-white shadow-sm shadow-[#009E19]/25'
                }`}
              >
                {activeDriver.is_verified ? (
                  <>
                    <XCircle className="w-4 h-4" />
                    <span>Nonaktifkan Kurir</span>
                  </>
                ) : (
                  <>
                    <CheckCircle2 className="w-4 h-4" />
                    <span>Setujui &amp; Aktifkan Kurir</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>

        {renderOverlays()}
      </>
    );
  }

  // =========================================================================
  // HALAMAN UTAMA: DAFTAR KURIR KOMPAK & TOP-UP SALDO
  // =========================================================================
  const filteredList = drivers.filter((d) => {
    const matchStatus =
      filterStatus === 'pending'
        ? !d.is_verified
        : filterStatus === 'verified'
        ? d.is_verified
        : true;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      d.profile?.full_name?.toLowerCase().includes(q) ||
      d.plate_number?.toLowerCase().includes(q) ||
      d.profile?.phone?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const pendingTopupsCount = topups.filter((t) => t.status === 'pending').length;
  const pendingDriversCount = drivers.filter((d) => !d.is_verified).length;
  const verifiedDriversCount = drivers.filter((d) => d.is_verified).length;

  return (
    <>
      <div className="space-y-4">
        {/* Header Banner Putih Bersih + Switcher Tab */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
          <Bike
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
          />

          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
            <div className="flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
                <Bike className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                  ANTERiN • Mitra Kurir &amp; Deposit
                </span>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                  Kelola Mitra Kurir &amp; Saldo Deposit
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  Verifikasi dokumen kurir dan setujui bukti transfer Top-Up saldo deposit.
                </p>
              </div>
            </div>

            {/* Switch Tab: Data Kurir vs Top-Up Saldo */}
            <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl border border-slate-200/80 self-start lg:self-center shrink-0">
              <button
                type="button"
                onClick={() => setActiveTab('drivers')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'drivers'
                    ? 'bg-[#009E19] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Data Kurir ({drivers.length})</span>
              </button>

              <button
                type="button"
                onClick={() => setActiveTab('topups')}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
                  activeTab === 'topups'
                    ? 'bg-[#0277BD] text-white shadow-2xs'
                    : 'text-slate-600 hover:text-slate-800'
                }`}
              >
                <Wallet className="w-3.5 h-3.5" />
                <span>Top-Up Saldo</span>
                {pendingTopupsCount > 0 && (
                  <span className="px-1.5 py-0.5 rounded-full bg-[#CC001F] text-white text-[10px] font-extrabold">
                    {pendingTopupsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </div>

        {activeTab === 'drivers' ? (
          <>
            {/* Bar Pencarian & Filter */}
            <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row gap-2.5 justify-between">
              <div className="relative flex-1">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Cari nama kurir, plat nomor, atau WhatsApp..."
                  className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
                />
              </div>

              <div className="flex items-center gap-1.5 text-[11px] overflow-x-auto">
                {(
                  [
                    {
                      id: 'all',
                      label: `Semua (${drivers.length})`,
                      activeClass: 'bg-[#0277BD] text-white shadow-2xs',
                    },
                    {
                      id: 'pending',
                      label: `Pending (${pendingDriversCount})`,
                      activeClass: 'bg-[#CC001F] text-white shadow-2xs',
                    },
                    {
                      id: 'verified',
                      label: `Aktif (${verifiedDriversCount})`,
                      activeClass: 'bg-[#009E19] text-white shadow-2xs',
                    },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setFilterStatus(f.id)}
                    className={`px-3 py-1.5 rounded-xl font-extrabold whitespace-nowrap transition cursor-pointer ${
                      filterStatus === f.id
                        ? f.activeClass
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Grid Kartu Kurir Ringkas */}
            {filteredList.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#009E19] flex items-center justify-center">
                  <SearchX className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-sm font-extrabold text-slate-800">
                    Tidak ada data kurir yang sesuai pencarian atau filter
                  </p>
                  <p className="text-xs text-slate-500">
                    Coba ubah kata kunci pencarian atau pilih tab filter status lainnya.
                  </p>
                </div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                {filteredList.map((d) => {
                  const driverName = d.profile?.full_name || 'Kurir ANTERiN';

                  return (
                    <div
                      key={d.id}
                      onClick={() => router.push(`/admin/drivers?driverId=${d.id}`)}
                      className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#009E19] p-3.5 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3 cursor-pointer"
                    >
                      <div className="flex items-center gap-3 min-w-0">
                        {d.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={d.photo_url}
                            alt={driverName}
                            className="w-11 h-11 rounded-xl object-cover border border-slate-200/90 bg-white shrink-0 group-hover:scale-105 transition"
                          />
                        ) : (
                          <div className="w-11 h-11 rounded-xl bg-[#009E19] text-white flex items-center justify-center font-extrabold text-base shrink-0 group-hover:scale-105 transition">
                            {driverName.charAt(0).toUpperCase()}
                          </div>
                        )}

                        <div className="min-w-0 space-y-1">
                          <h3
                            title={driverName}
                            className="font-extrabold text-xs sm:text-[13px] text-slate-800 group-hover:text-[#008A15] leading-tight truncate transition"
                          >
                            {driverName}
                          </h3>

                          <div className="flex flex-wrap items-center gap-1.5">
                            <span className="text-[9px] font-mono font-extrabold text-slate-700 bg-slate-100 border border-slate-200/80 px-1.5 py-0.5 rounded">
                              {d.plate_number}
                            </span>

                            {d.is_verified ? (
                              <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#008A15] bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                <CheckCircle2 className="w-2.5 h-2.5 text-[#009E19]" />
                                <span>Aktif</span>
                              </span>
                            ) : (
                              <span className="text-[9px] font-extrabold uppercase tracking-wider text-[#CC001F] bg-rose-50 border border-rose-200 px-2 py-0.5 rounded-full inline-flex items-center gap-1">
                                <Clock className="w-2.5 h-2.5 text-[#CC001F]" />
                                <span>Pending</span>
                              </span>
                            )}
                          </div>
                        </div>
                      </div>

                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          router.push(`/admin/drivers?driverId=${d.id}`);
                        }}
                        className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 group-hover:bg-[#009E19] text-[#008A15] group-hover:text-white border border-emerald-200 group-hover:border-[#009E19] text-[11px] font-extrabold transition cursor-pointer"
                      >
                        <span>Detail</span>
                        <ArrowUpRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  );
                })}
              </div>
            )}
          </>
        ) : (
          /* Tab Pengajuan Top-Up Saldo Kurir */
          <div className="space-y-3">
            {topups.length === 0 ? (
              <div className="bg-white p-10 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center text-center space-y-2.5">
                <div className="w-12 h-12 rounded-2xl bg-sky-50 border border-sky-200 text-[#0277BD] flex items-center justify-center">
                  <Wallet className="w-6 h-6" />
                </div>
                <div className="space-y-1 max-w-sm">
                  <p className="text-sm font-extrabold text-slate-800">
                    Belum ada pengajuan Top-Up saldo
                  </p>
                  <p className="text-xs text-slate-500">
                    Riwayat dan pengajuan isi ulang saldo deposit mitra kurir akan muncul di sini.
                  </p>
                </div>
              </div>
            ) : (
              topups.map((t) => (
                <div
                  key={t.id}
                  className="bg-white p-4 sm:p-5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                >
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <h3 className="font-extrabold text-sm sm:text-base text-slate-800">
                        {t.profiles?.full_name || 'Mitra Kurir'}
                      </h3>
                      <span
                        className={`text-[10px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
                          t.status === 'approved'
                            ? 'bg-emerald-50 text-[#008A15] border-emerald-200'
                            : t.status === 'rejected'
                            ? 'bg-rose-50 text-[#CC001F] border-rose-200'
                            : 'bg-amber-50 text-amber-700 border-amber-200'
                        }`}
                      >
                        {t.status === 'approved'
                          ? 'Disetujui'
                          : t.status === 'rejected'
                          ? 'Ditolak'
                          : 'Menunggu Konfirmasi'}
                      </span>
                    </div>

                    <p className="text-xs text-slate-500">
                      Nominal Pengajuan:{' '}
                      <span className="font-black text-[#CC001F] text-sm">
                        Rp {t.amount.toLocaleString('id-ID')}
                      </span>{' '}
                      • Saldo Saat Ini:{' '}
                      <span className="font-extrabold text-slate-800">
                        Rp {(t.profiles?.wallet_balance ?? 0).toLocaleString('id-ID')}
                      </span>
                    </p>
                    <p className="text-[11px] text-slate-400">
                      Diajukan pada {new Date(t.created_at).toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="flex flex-wrap items-center gap-2">
                    {t.proof_url && (
                      <button
                        type="button"
                        onClick={() =>
                          setPreviewImage({
                            url: t.proof_url!,
                            title: `Bukti Transfer Top-Up Rp ${t.amount.toLocaleString('id-ID')} - ${t.profiles?.full_name || 'Kurir'}`,
                          })
                        }
                        className="px-3.5 py-2 rounded-xl bg-sky-50 hover:bg-sky-100/80 border border-sky-200 text-xs font-extrabold text-[#0277BD] flex items-center gap-1.5 cursor-pointer transition"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-[#0277BD]" />
                        <span>Lihat Bukti</span>
                      </button>
                    )}

                    {t.status === 'pending' && (
                      <>
                        <button
                          type="button"
                          disabled={actionLoadingId === t.id}
                          onClick={() => handleRejectTopup(t)}
                          className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F] text-xs font-extrabold flex items-center gap-1 cursor-pointer transition disabled:opacity-50"
                        >
                          <Ban className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>

                        <button
                          type="button"
                          disabled={actionLoadingId === t.id}
                          onClick={() => handleApproveTopup(t)}
                          className="px-4 py-2 rounded-xl bg-[#009E19] hover:bg-[#008A15] text-white text-xs font-extrabold flex items-center gap-1 shadow-2xs cursor-pointer transition disabled:opacity-50"
                        >
                          <Check className="w-3.5 h-3.5" />
                          <span>Setujui Saldo</span>
                        </button>
                      </>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>
        )}
      </div>

      {renderOverlays()}
    </>
  );
}