'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  CheckCircle2,
  Clock,
  MapPin,
  Phone,
  Image as ImageIcon,
  XCircle,
  ExternalLink,
  Search,
  X,
  Store,
  Layers,
  User,
  ArrowLeft,
  ArrowUpRight,
  SearchX,
  CalendarDays,
  Tag,
} from 'lucide-react';

type FilterStatus = 'all' | 'pending' | 'verified';

interface MerchantProfile {
  full_name: string | null;
  phone: string | null;
}

interface MerchantItem {
  id: string;
  store_name: string;
  category: string | null;
  address: string | null;
  logo_url: string | null;
  banner_url: string | null;
  is_verified: boolean;
  created_at: string;
  profiles: MerchantProfile | null;
}

export default function AdminMerchantsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const selectedMerchantId = searchParams.get('merchantId');

  const [merchants, setMerchants] = useState<MerchantItem[]>([]);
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

  const refreshMerchants = async () => {
    const { data } = await supabase
      .from('merchants')
      .select('*, profiles(full_name, phone)')
      .order('created_at', { ascending: false });

    if (data) setMerchants(data as MerchantItem[]);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    const initMerchants = async () => {
      const { data } = await supabase
        .from('merchants')
        .select('*, profiles(full_name, phone)')
        .order('created_at', { ascending: false });

      if (!isMounted) return;
      if (data) setMerchants(data as MerchantItem[]);
      setLoading(false);
    };

    initMerchants();

    return () => {
      isMounted = false;
    };
  }, []);

  const handleToggleVerification = (merchant: MerchantItem) => {
    const willVerify = !merchant.is_verified;

    setModal({
      isOpen: true,
      variant: willVerify ? 'info' : 'warning',
      title: willVerify ? 'Setujui & Aktifkan Toko?' : 'Nonaktifkan Toko Sementara?',
      message: willVerify
        ? `Toko "${merchant.store_name}" akan diverifikasi dan langsung tampil di aplikasi pelanggan.`
        : `Toko "${merchant.store_name}" akan dinonaktifkan sementara sehingga tidak menerima pesanan baru.`,
      detailBadge: merchant.store_name,
      confirmText: willVerify ? 'Ya, Aktifkan Toko' : 'Ya, Nonaktifkan',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(merchant.id);
        const { error } = await supabase
          .from('merchants')
          .update({ is_verified: willVerify })
          .eq('id', merchant.id);

        if (!error) {
          await refreshMerchants();
          setModal({
            isOpen: true,
            variant: 'success',
            title: willVerify ? 'Toko Berhasil Diaktifkan!' : 'Toko Dinonaktifkan',
            message: willVerify
              ? `Mitra penjual "${merchant.store_name}" kini aktif dan siap berjualan.`
              : `Status toko "${merchant.store_name}" telah diubah menjadi nonaktif/pending.`,
            detailBadge: merchant.store_name,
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

  const formatWhatsAppLink = (phone?: string | null) => {
    if (!phone) return '#';
    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    return `https://wa.me/${normalized}`;
  };

  if (loading) {
    return null;
  }

  const activeMerchant = selectedMerchantId
    ? merchants.find((m) => m.id === selectedMerchantId) || null
    : null;

  // =========================================================================
  // HALAMAN 2: DETAIL TOKO LENGKAP (MUNCUL SAAT KLIK "LIHAT DETAIL")
  // =========================================================================
  if (activeMerchant) {
    return (
      <>
        <div className="space-y-4">
          {/* Header Halaman Detail Toko + Tombol Kembali */}
          <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
            <Store
              strokeWidth={1.3}
              className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
            />

            <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
                  <Store className="w-5 h-5" />
                </div>
                <div className="min-w-0">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                    Detail Mitra Penjual
                  </span>
                  <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight truncate">
                    {activeMerchant.store_name}
                  </h1>
                  <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                    Pemeriksaan foto tempat usaha, identitas pemilik, dan status verifikasi toko.
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => router.push('/admin/merchants')}
                className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#008A15] border border-slate-200/90 hover:border-emerald-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#009E19]" />
                <span>Kembali ke Daftar Toko</span>
              </button>
            </div>
          </div>

          {/* Kartu Konten Detail Toko */}
          <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
            {/* Banner Tempat Usaha (Proporsional 16:5) */}
            {activeMerchant.banner_url ? (
              <div
                onClick={() =>
                  setPreviewImage({
                    url: activeMerchant.banner_url!,
                    title: `Foto Tempat Usaha: ${activeMerchant.store_name}`,
                  })
                }
                className="w-full max-h-60 aspect-[16/5] bg-slate-50 relative cursor-pointer group overflow-hidden border-b border-slate-200/80"
              >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={activeMerchant.banner_url}
                  alt={activeMerchant.store_name}
                  className="w-full h-full object-contain group-hover:scale-105 transition duration-300"
                />
                <span className="absolute bottom-3 right-3 bg-slate-800/80 text-white text-[11px] font-extrabold px-3 py-1.5 rounded-xl flex items-center gap-1.5">
                  <ImageIcon className="w-3.5 h-3.5 text-emerald-300" />
                  <span>Perbesar Foto Usaha</span>
                </span>
              </div>
            ) : (
              <div className="w-full h-28 bg-gradient-to-r from-[#009E19] to-[#0277BD] relative overflow-hidden flex items-center justify-center px-4">
                <Layers
                  strokeWidth={1.3}
                  className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-white/15"
                />
                <span className="relative z-10 text-xs font-extrabold text-white bg-white/15 border border-white/25 px-3.5 py-1.5 rounded-xl">
                  Mitra belum mengunggah foto tempat usaha
                </span>
              </div>
            )}

            <div className="p-5 sm:p-6 space-y-5">
              {/* Baris Profil Toko + Status */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
                <div className="flex items-center gap-3.5 min-w-0">
                  {activeMerchant.logo_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={activeMerchant.logo_url}
                      alt={activeMerchant.store_name}
                      onClick={() =>
                        setPreviewImage({
                          url: activeMerchant.logo_url!,
                          title: `Logo: ${activeMerchant.store_name}`,
                        })
                      }
                      className="w-16 h-16 rounded-2xl object-cover border border-slate-200 bg-white shadow-2xs cursor-pointer shrink-0 hover:scale-105 transition"
                    />
                  ) : (
                    <div className="w-16 h-16 rounded-2xl bg-[#009E19] text-white flex items-center justify-center font-black text-2xl shrink-0 shadow-2xs">
                      {activeMerchant.store_name?.charAt(0)?.toUpperCase() || 'T'}
                    </div>
                  )}

                  <div className="min-w-0 space-y-1">
                    <h2 className="text-base sm:text-lg font-extrabold text-slate-800 leading-snug">
                      {activeMerchant.store_name}
                    </h2>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="inline-flex items-center gap-1 text-[11px] font-extrabold text-slate-600 bg-slate-100 border border-slate-200/80 px-2.5 py-0.5 rounded-lg">
                        <Tag className="w-3 h-3 text-[#0277BD]" />
                        <span>{activeMerchant.category || 'Umum'}</span>
                      </span>
                      <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-slate-400">
                        <CalendarDays className="w-3 h-3 text-slate-400" />
                        <span>
                          Terdaftar{' '}
                          {new Date(activeMerchant.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </span>
                    </div>
                  </div>
                </div>

                {activeMerchant.is_verified ? (
                  <span className="self-start sm:self-center text-xs font-extrabold uppercase tracking-wider text-[#008A15] bg-emerald-50 border border-emerald-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
                    <CheckCircle2 className="w-4 h-4 text-[#009E19]" />
                    <span>Toko Aktif</span>
                  </span>
                ) : (
                  <span className="self-start sm:self-center text-xs font-extrabold uppercase tracking-wider text-[#CC001F] bg-rose-50 border border-rose-200 px-3.5 py-1.5 rounded-full flex items-center gap-1.5 shrink-0">
                    <Clock className="w-4 h-4 text-[#CC001F]" />
                    <span>Menunggu Verifikasi</span>
                  </span>
                )}
              </div>

              {/* Grid Informasi Pemilik, Kontak & Alamat */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Identitas &amp; Kontak Pemilik
                  </p>
                  <div className="flex items-center gap-2 text-sm font-extrabold text-slate-800">
                    <User className="w-4 h-4 text-[#0277BD] shrink-0" />
                    <span>{activeMerchant.profiles?.full_name || 'Tanpa Nama'}</span>
                  </div>

                  {activeMerchant.profiles?.phone ? (
                    <div className="pt-1">
                      <a
                        href={formatWhatsAppLink(activeMerchant.profiles.phone)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#008A15] bg-emerald-50 hover:bg-emerald-100/80 border border-emerald-200 px-3 py-1.5 rounded-xl font-extrabold transition"
                      >
                        <Phone className="w-3.5 h-3.5 text-[#009E19]" />
                        <span>Hubungi WhatsApp ({activeMerchant.profiles.phone})</span>
                      </a>
                    </div>
                  ) : (
                    <p className="text-xs text-slate-400">Nomor WhatsApp tidak tersedia</p>
                  )}
                </div>

                <div className="p-4 rounded-2xl bg-slate-50/80 border border-slate-200/70 space-y-2.5">
                  <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                    Lokasi &amp; Alamat Usaha
                  </p>
                  <div className="flex items-start gap-2 text-xs text-slate-700">
                    <MapPin className="w-4 h-4 text-[#CC001F] shrink-0 mt-0.5" />
                    <span className="leading-relaxed font-medium">
                      {activeMerchant.address || 'Alamat belum diisi oleh mitra'}
                    </span>
                  </div>

                  {activeMerchant.address && (
                    <div className="pt-1">
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          activeMerchant.address
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1.5 text-xs text-[#0277BD] bg-sky-50 hover:bg-sky-100/80 border border-sky-200 px-3 py-1.5 rounded-xl font-extrabold transition"
                      >
                        <ExternalLink className="w-3.5 h-3.5 text-[#0277BD]" />
                        <span>Lihat Titik di Google Maps</span>
                      </a>
                    </div>
                  )}
                </div>
              </div>

              {/* Footer Tombol Aksi Verifikasi */}
              <div className="pt-3 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-end gap-2.5">
                <button
                  type="button"
                  onClick={() => handleToggleVerification(activeMerchant)}
                  disabled={actionLoadingId === activeMerchant.id}
                  className={`w-full sm:w-auto px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:opacity-50 ${
                    activeMerchant.is_verified
                      ? 'bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F]'
                      : 'bg-[#009E19] hover:bg-[#008A15] text-white shadow-sm shadow-[#009E19]/25'
                  }`}
                >
                  {activeMerchant.is_verified ? (
                    <>
                      <XCircle className="w-4 h-4" />
                      <span>Nonaktifkan Toko Sementara</span>
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" />
                      <span>Setujui &amp; Aktifkan Toko</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Modal Preview Gambar */}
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
  }

  // =========================================================================
  // HALAMAN 1: DAFTAR TOKO RINGKAS (KARTU KECIL + TOMBOL "LIHAT DETAIL")
  // =========================================================================
  const filteredList = merchants.filter((m) => {
    const matchStatus =
      filterStatus === 'pending'
        ? !m.is_verified
        : filterStatus === 'verified'
        ? m.is_verified
        : true;
    const q = searchQuery.toLowerCase();
    const matchSearch =
      !q ||
      m.store_name?.toLowerCase().includes(q) ||
      m.profiles?.full_name?.toLowerCase().includes(q) ||
      m.address?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const pendingCount = merchants.filter((m) => !m.is_verified).length;
  const verifiedCount = merchants.filter((m) => m.is_verified).length;

  return (
    <div className="space-y-4">
      {/* Header Banner Putih Bersih + Counter Angka Besar Clean */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <Store
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
              <Store className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                ANTERiN • Mitra Penjual
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Kelola Mitra Penjual
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pilih toko mitra untuk melihat detail lengkap, foto tempat usaha, dan verifikasi.
              </p>
            </div>
          </div>

          {/* Counter Angka Besar Clean (Tanpa Solid Badge) */}
          <div className="shrink-0 self-start sm:self-center sm:border-l sm:border-slate-200/90 sm:pl-5 sm:text-right">
            <p className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
              Toko Terdaftar
            </p>
            <div className="flex items-baseline sm:justify-end gap-1.5 mt-0.5">
              <span className="text-2xl sm:text-3xl font-black tracking-tight text-[#009E19]">
                {merchants.length}
              </span>
              <span className="text-xs font-extrabold text-slate-600">Mitra</span>
            </div>
          </div>
        </div>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row gap-2.5 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama toko, pemilik, atau alamat..."
            className="w-full pl-9 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-[11px] overflow-x-auto">
          {(
            [
              {
                id: 'all',
                label: `Semua (${merchants.length})`,
                activeClass: 'bg-[#0277BD] text-white shadow-2xs',
              },
              {
                id: 'pending',
                label: `Pending (${pendingCount})`,
                activeClass: 'bg-[#CC001F] text-white shadow-2xs',
              },
              {
                id: 'verified',
                label: `Aktif (${verifiedCount})`,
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

      {/* Empty State dengan Ikon ketika tidak ada toko yang cocok */}
      {filteredList.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-emerald-50 border border-emerald-200 text-[#009E19] flex items-center justify-center">
            <SearchX className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-extrabold text-slate-800">
              Tidak ada toko yang sesuai pencarian atau filter
            </p>
            <p className="text-xs text-slate-500">
              Coba ubah kata kunci pencarian atau pilih tab filter status lainnya.
            </p>
          </div>
        </div>
      ) : (
        /* Grid Kartu Toko Super Ringkas (3 Kolom di Desktop) */
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {filteredList.map((m) => (
            <div
              key={m.id}
              onClick={() => router.push(`/admin/merchants?merchantId=${m.id}`)}
              className="group bg-white rounded-2xl border border-slate-200/90 hover:border-[#009E19] p-3.5 shadow-2xs hover:shadow-sm transition-all flex items-center justify-between gap-3 cursor-pointer"
            >
              {/* Kiri: Logo + Nama Toko + Kategori + Status */}
              <div className="flex items-center gap-3 min-w-0">
                {m.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={m.logo_url}
                    alt={m.store_name}
                    className="w-11 h-11 rounded-xl object-cover border border-slate-200/90 bg-white shrink-0 group-hover:scale-105 transition"
                  />
                ) : (
                  <div className="w-11 h-11 rounded-xl bg-[#009E19] text-white flex items-center justify-center font-extrabold text-base shrink-0 group-hover:scale-105 transition">
                    {m.store_name?.charAt(0)?.toUpperCase() || 'T'}
                  </div>
                )}

                <div className="min-w-0 space-y-1">
                  <h3
                    title={m.store_name}
                    className="font-extrabold text-xs sm:text-[13px] text-slate-800 group-hover:text-[#008A15] leading-tight truncate transition"
                  >
                    {m.store_name}
                  </h3>

                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="text-[9px] font-extrabold text-slate-500 bg-slate-100 px-1.5 py-0.5 rounded">
                      {m.category || 'Umum'}
                    </span>

                    {m.is_verified ? (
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

              {/* Kanan: Tombol Lihat Detail */}
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation();
                  router.push(`/admin/merchants?merchantId=${m.id}`);
                }}
                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-50 group-hover:bg-[#009E19] text-[#008A15] group-hover:text-white border border-emerald-200 group-hover:border-[#009E19] text-[11px] font-extrabold transition cursor-pointer"
              >
                <span>Detail</span>
                <ArrowUpRight className="w-3.5 h-3.5" />
              </button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}