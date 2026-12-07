'use client';

import { useEffect, useState } from 'react';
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
  const [activeTab, setActiveTab] = useState<MainTab>('drivers');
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

  const toggleVerification = async (id: string, currentStatus: boolean) => {
    setActionLoadingId(id);
    await supabase.from('drivers').update({ is_verified: !currentStatus }).eq('id', id);
    await refreshAllData();
    setActionLoadingId(null);
  };

  const handleApproveTopup = (topup: TopupItem) => {
    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Setujui Top-Up Saldo?',
      message: `Saldo deposit atas nama "${topup.profiles?.full_name || 'Kurir'}" akan otomatis bertambah sebesar Rp ${topup.amount.toLocaleString('id-ID')}. Pastikan dana transfer sudah masuk ke rekening Admin.`,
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
            confirmText: 'Mantap',
            onConfirm: closeModal,
          });
        } catch (err: unknown) {
          setModal({
            isOpen: true,
            variant: 'warning',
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

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
            <Bike className="w-3.5 h-3.5 text-[#E60023]" />
            <span>ANTERiN • Mitra Kurir &amp; Deposit</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Kelola Mitra Kurir &amp; Saldo Deposit
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Verifikasi dokumen kurir dan setujui bukti transfer Top-Up saldo deposit
          </p>
        </div>

        {/* Switch Tab: Daftar Kurir vs Pengajuan Top-Up */}
        <div className="flex items-center gap-2 bg-zinc-900 p-1.5 rounded-2xl border border-zinc-800 self-start lg:self-center">
          <button
            type="button"
            onClick={() => setActiveTab('drivers')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'drivers'
                ? 'bg-[#E60023] text-white shadow-xs'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Bike className="w-3.5 h-3.5" />
            <span>Data Kurir ({drivers.length})</span>
          </button>

          <button
            type="button"
            onClick={() => setActiveTab('topups')}
            className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer ${
              activeTab === 'topups'
                ? 'bg-[#2ECC71] text-[#1F1F1F] shadow-xs'
                : 'text-zinc-400 hover:text-white'
            }`}
          >
            <Wallet className="w-3.5 h-3.5" />
            <span>Top-Up Saldo</span>
            {pendingTopupsCount > 0 && (
              <span className="px-1.5 py-0.5 rounded-full bg-[#E60023] text-white text-[10px]">
                {pendingTopupsCount}
              </span>
            )}
          </button>
        </div>
      </div>

      {activeTab === 'drivers' ? (
        <>
          {/* Bar Pencarian & Filter */}
          <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between">
            <div className="relative flex-1">
              <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Cari nama kurir, plat nomor, atau WhatsApp..."
                className="w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />
            </div>

            <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
              {[
                { id: 'all', label: `Semua (${drivers.length})` },
                { id: 'pending', label: `Pending (${drivers.filter((d) => !d.is_verified).length})` },
                { id: 'verified', label: `Aktif (${drivers.filter((d) => d.is_verified).length})` },
              ].map((f) => (
                <button
                  key={f.id}
                  type="button"
                  onClick={() => setFilterStatus(f.id as FilterStatus)}
                  className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                    filterStatus === f.id
                      ? 'bg-[#1F1F1F] text-white'
                      : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
                  }`}
                >
                  {f.label}
                </button>
              ))}
            </div>
          </div>

          {/* Grid Kartu Kurir */}
          {loading ? (
            <p className="text-sm text-zinc-500">Memuat data kurir...</p>
          ) : filteredList.length === 0 ? (
            <div className="bg-white p-8 rounded-2xl border border-zinc-200 text-center text-sm text-zinc-500">
              Tidak ada data kurir yang sesuai pencarian atau filter.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filteredList.map((d) => (
                <div
                  key={d.id}
                  className="bg-white rounded-3xl border border-zinc-200 shadow-xs p-4 sm:p-5 flex flex-col justify-between space-y-4"
                >
                  <div>
                    <div className="flex items-start justify-between gap-3">
                      <div className="flex items-center gap-3">
                        {d.photo_url ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img
                            src={d.photo_url}
                            alt="Foto Kurir"
                            onClick={() =>
                              setPreviewImage({
                                url: d.photo_url!,
                                title: `Foto Profil: ${d.profile?.full_name || ''}`,
                              })
                            }
                            className="w-14 h-14 rounded-2xl object-cover border-2 border-zinc-200 cursor-pointer shrink-0"
                          />
                        ) : (
                          <div className="w-14 h-14 rounded-2xl bg-[#1F1F1F] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                            {d.profile?.full_name?.charAt(0)?.toUpperCase() || 'K'}
                          </div>
                        )}
                        <div>
                          <h3 className="font-extrabold text-base text-[#1F1F1F]">
                            {d.profile?.full_name || 'Kurir ANTERiN'}
                          </h3>
                          <div className="flex items-center gap-2 mt-1">
                            <span className="text-xs font-mono font-bold bg-[#1F1F1F] text-white px-2 py-0.5 rounded">
                              {d.plate_number}
                            </span>
                            <span className="text-xs text-zinc-500 font-semibold">
                              {d.vehicle_type || 'Motor'}
                            </span>
                          </div>
                        </div>
                      </div>

                      {d.is_verified ? (
                        <span className="text-xs font-bold text-[#1F1F1F] bg-[#2ECC71]/20 border border-[#2ECC71]/40 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                          <CheckCircle2 className="w-3.5 h-3.5 text-[#2ECC71]" /> Aktif
                        </span>
                      ) : (
                        <span className="text-xs font-bold text-[#E60023] bg-[#E60023]/10 border border-[#E60023]/30 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                          <Clock className="w-3.5 h-3.5" /> Pending
                        </span>
                      )}
                    </div>

                    {/* Info Saldo Deposit Kurir */}
                    <div className="mt-3 px-3.5 py-2.5 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between text-xs">
                      <span className="font-bold text-[#1F1F1F] flex items-center gap-1.5">
                        <Wallet className="w-3.5 h-3.5 text-[#2ECC71]" /> Saldo Deposit
                      </span>
                      <span className="font-extrabold text-[#1F1F1F]">
                        Rp {(d.profile?.wallet_balance ?? 0).toLocaleString('id-ID')}
                      </span>
                    </div>

                    <div className="mt-3 bg-zinc-50 border border-zinc-200/70 p-3 rounded-xl space-y-2.5">
                      {d.profile?.phone && (
                        <a
                          href={formatWhatsAppLink(d.profile.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1.5 text-xs text-[#2ECC71] font-bold hover:underline"
                        >
                          <Phone className="w-3.5 h-3.5" /> WhatsApp: {d.profile.phone}
                        </a>
                      )}

                      <div className="grid grid-cols-2 gap-2 pt-1">
                        {d.photo_url ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewImage({
                                url: d.photo_url!,
                                title: `Foto Selfie: ${d.profile?.full_name || 'Kurir'}`,
                              })
                            }
                            className="text-xs bg-white border border-zinc-200 hover:border-[#E60023] p-2 rounded-xl flex items-center justify-center gap-1.5 font-bold text-[#1F1F1F] cursor-pointer transition"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-[#E60023]" /> Foto Selfie
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-400 bg-white border border-dashed border-zinc-200 p-2 rounded-xl text-center">
                            Tanpa Foto Selfie
                          </span>
                        )}

                        {d.vehicle_photo_url ? (
                          <button
                            type="button"
                            onClick={() =>
                              setPreviewImage({
                                url: d.vehicle_photo_url!,
                                title: `Foto Kendaraan / STNK (${d.plate_number})`,
                              })
                            }
                            className="text-xs bg-white border border-zinc-200 hover:border-[#2ECC71] p-2 rounded-xl flex items-center justify-center gap-1.5 font-bold text-[#1F1F1F] cursor-pointer transition"
                          >
                            <ImageIcon className="w-3.5 h-3.5 text-[#2ECC71]" /> Foto Motor/STNK
                          </button>
                        ) : (
                          <span className="text-[11px] text-zinc-400 bg-white border border-dashed border-zinc-200 p-2 rounded-xl text-center">
                            Tanpa Foto STNK
                          </span>
                        )}
                      </div>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => toggleVerification(d.id, d.is_verified)}
                    disabled={actionLoadingId === d.id}
                    className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      d.is_verified
                        ? 'bg-zinc-100 hover:bg-[#E60023]/10 text-[#1F1F1F] hover:text-[#E60023] border border-zinc-200'
                        : 'bg-[#2ECC71] hover:opacity-95 text-white shadow-sm shadow-[#2ECC71]/25'
                    }`}
                  >
                    {d.is_verified ? (
                      <>
                        <XCircle className="w-4 h-4" /> Nonaktifkan Kurir
                      </>
                    ) : (
                      <>
                        <CheckCircle2 className="w-4 h-4" /> Setujui &amp; Aktifkan Kurir
                      </>
                    )}
                  </button>
                </div>
              ))}
            </div>
          )}
        </>
      ) : (
        /* Tab Pengajuan Top-Up Saldo Kurir */
        <div className="space-y-3">
          {loading ? (
            <p className="text-sm text-zinc-500">Memuat pengajuan Top-Up...</p>
          ) : topups.length === 0 ? (
            <div className="bg-white p-8 rounded-3xl border border-zinc-200 text-center text-sm text-zinc-500">
              Belum ada pengajuan Top-Up saldo dari mitra kurir.
            </div>
          ) : (
            topups.map((t) => (
              <div
                key={t.id}
                className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4"
              >
                <div className="space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h3 className="font-extrabold text-sm sm:text-base text-[#1F1F1F]">
                      {t.profiles?.full_name || 'Mitra Kurir'}
                    </h3>
                    <span
                      className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${
                        t.status === 'approved'
                          ? 'bg-[#2ECC71]/20 text-[#1F1F1F] border border-[#2ECC71]/40'
                          : t.status === 'rejected'
                          ? 'bg-[#E60023]/10 text-[#E60023] border border-[#E60023]/30'
                          : 'bg-zinc-100 text-[#1F1F1F] border border-zinc-300'
                      }`}
                    >
                      {t.status === 'approved'
                        ? 'Disetujui'
                        : t.status === 'rejected'
                        ? 'Ditolak'
                        : 'Menunggu Konfirmasi'}
                    </span>
                  </div>

                  <p className="text-xs text-zinc-500">
                    Nominal Pengajuan:{' '}
                    <span className="font-extrabold text-[#E60023] text-sm">
                      Rp {t.amount.toLocaleString('id-ID')}
                    </span>{' '}
                    • Saldo Saat Ini:{' '}
                    <span className="font-bold text-[#1F1F1F]">
                      Rp {(t.profiles?.wallet_balance ?? 0).toLocaleString('id-ID')}
                    </span>
                  </p>
                  <p className="text-[11px] text-zinc-400">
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
                      className="px-3.5 py-2 rounded-xl border border-zinc-200 hover:border-[#1F1F1F] text-xs font-bold text-[#1F1F1F] flex items-center gap-1.5 cursor-pointer transition"
                    >
                      <ImageIcon className="w-3.5 h-3.5 text-[#E60023]" /> Lihat Bukti
                    </button>
                  )}

                  {t.status === 'pending' && (
                    <>
                      <button
                        type="button"
                        disabled={actionLoadingId === t.id}
                        onClick={() => handleRejectTopup(t)}
                        className="px-3.5 py-2 rounded-xl bg-[#E60023]/10 hover:bg-[#E60023] text-[#E60023] hover:text-white border border-[#E60023]/30 text-xs font-extrabold flex items-center gap-1 cursor-pointer transition"
                      >
                        <Ban className="w-3.5 h-3.5" /> Tolak
                      </button>

                      <button
                        type="button"
                        disabled={actionLoadingId === t.id}
                        onClick={() => handleApproveTopup(t)}
                        className="px-4 py-2 rounded-xl bg-[#2ECC71] hover:opacity-95 text-white text-xs font-extrabold flex items-center gap-1 shadow-sm shadow-[#2ECC71]/25 cursor-pointer transition"
                      >
                        <Check className="w-3.5 h-3.5" /> Setujui Saldo
                      </button>
                    </>
                  )}
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Modal Preview Gambar */}
      {previewImage && (
        <div
          onClick={() => setPreviewImage(null)}
          className="fixed inset-0 z-50 bg-[#1F1F1F]/80 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
          >
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
              <p className="font-extrabold text-xs sm:text-sm text-[#1F1F1F] truncate pr-4">
                {previewImage.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1.5 rounded-xl hover:bg-zinc-100 text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#1F1F1F] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[70vh] w-auto rounded-xl object-contain"
              />
            </div>
          </div>
        </div>
      )}

      {/* Custom Modal Konfirmasi */}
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