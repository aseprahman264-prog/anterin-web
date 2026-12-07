'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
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
  const [merchants, setMerchants] = useState<MerchantItem[]>([]);
  const [filterStatus, setFilterStatus] = useState<FilterStatus>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);
  const [previewImage, setPreviewImage] = useState<{ url: string; title: string } | null>(null);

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

  const toggleVerification = async (id: string, currentStatus: boolean) => {
    setActionLoadingId(id);
    await supabase.from('merchants').update({ is_verified: !currentStatus }).eq('id', id);
    await refreshMerchants();
    setActionLoadingId(null);
  };

  const formatWhatsAppLink = (phone?: string | null) => {
    if (!phone) return '#';
    const cleaned = phone.replace(/\D/g, '');
    const normalized = cleaned.startsWith('0') ? '62' + cleaned.slice(1) : cleaned;
    return `https://wa.me/${normalized}`;
  };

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

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
          <Store className="w-3.5 h-3.5 text-[#E60023]" />
          <span>ANTERiN • Mitra Penjual</span>
        </div>
        <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
          Kelola Mitra Penjual
        </h1>
        <p className="text-xs text-zinc-400 mt-0.5">
          Periksa logo, foto tempat usaha, dan alamat toko sebelum menyetujui pendaftaran
        </p>
      </div>

      {/* Bar Pencarian & Filter */}
      <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari nama toko, pemilik, atau alamat..."
            className="w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
          />
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          {[
            { id: 'all', label: `Semua (${merchants.length})` },
            { id: 'pending', label: `Pending (${merchants.filter((m) => !m.is_verified).length})` },
            { id: 'verified', label: `Aktif (${merchants.filter((m) => m.is_verified).length})` },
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

      {/* Grid Kartu Toko */}
      {loading ? (
        <p className="text-sm text-zinc-500">Memuat data toko...</p>
      ) : filteredList.length === 0 ? (
        <div className="bg-white p-8 rounded-2xl border border-zinc-200 text-center text-sm text-zinc-500">
          Tidak ada toko yang sesuai pencarian atau filter.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {filteredList.map((m) => (
            <div
              key={m.id}
              className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden flex flex-col justify-between"
            >
              <div>
                {m.banner_url ? (
                  <div
                    onClick={() =>
                      setPreviewImage({ url: m.banner_url!, title: `Foto Toko: ${m.store_name}` })
                    }
                    className="h-28 w-full bg-zinc-100 relative cursor-pointer group overflow-hidden"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.banner_url}
                      alt={m.store_name}
                      className="w-full h-full object-cover group-hover:scale-105 transition"
                    />
                    <span className="absolute bottom-2 right-2 bg-[#1F1F1F]/85 text-white text-[10px] font-bold px-2 py-0.5 rounded-md flex items-center gap-1">
                      <ImageIcon className="w-3 h-3 text-[#2ECC71]" /> Perbesar Foto
                    </span>
                  </div>
                ) : (
                  <div className="h-14 w-full bg-gradient-to-r from-[#1F1F1F] via-zinc-800 to-[#1F1F1F] border-b border-zinc-200 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-24 h-1 bg-[#E60023]" />
                  </div>
                )}

                <div className="p-4 sm:p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      {m.logo_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={m.logo_url}
                          alt="Logo"
                          onClick={() =>
                            setPreviewImage({ url: m.logo_url!, title: `Logo: ${m.store_name}` })
                          }
                          className="w-14 h-14 rounded-2xl object-cover border-2 border-white shadow-md -mt-8 bg-white cursor-pointer shrink-0"
                        />
                      ) : (
                        <div className="w-14 h-14 rounded-2xl bg-[#1F1F1F] text-white border-2 border-white shadow-md -mt-8 flex items-center justify-center font-extrabold text-lg shrink-0">
                          {m.store_name?.charAt(0)?.toUpperCase() || 'T'}
                        </div>
                      )}
                      <div>
                        <h3 className="font-extrabold text-base text-[#1F1F1F] leading-tight">
                          {m.store_name}
                        </h3>
                        <span className="inline-block text-[11px] font-bold text-[#1F1F1F] bg-zinc-100 px-2 py-0.5 rounded-md mt-1">
                          {m.category || 'Umum'}
                        </span>
                      </div>
                    </div>

                    {m.is_verified ? (
                      <span className="text-xs font-bold text-[#1F1F1F] bg-[#2ECC71]/20 border border-[#2ECC71]/40 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#2ECC71]" /> Aktif
                      </span>
                    ) : (
                      <span className="text-xs font-bold text-[#E60023] bg-[#E60023]/10 border border-[#E60023]/30 px-2.5 py-1 rounded-full flex items-center gap-1 shrink-0">
                        <Clock className="w-3.5 h-3.5" /> Pending
                      </span>
                    )}
                  </div>

                  <div className="mt-4 space-y-2 text-xs text-zinc-600 bg-zinc-50 border border-zinc-200/70 p-3 rounded-xl">
                    <p className="font-bold text-[#1F1F1F]">
                      Pemilik: {m.profiles?.full_name || 'Tanpa Nama'}
                    </p>
                    <div className="flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#E60023] shrink-0 mt-0.5" />
                      <span className="leading-snug">{m.address}</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      {m.profiles?.phone && (
                        <a
                          href={formatWhatsAppLink(m.profiles.phone)}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-[#2ECC71] font-bold hover:underline"
                        >
                          <Phone className="w-3 h-3" /> {m.profiles.phone}
                        </a>
                      )}
                      <a
                        href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                          m.address || ''
                        )}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-[#1F1F1F] font-bold hover:underline"
                      >
                        <ExternalLink className="w-3 h-3 text-[#E60023]" /> Buka Maps
                      </a>
                    </div>
                  </div>
                </div>
              </div>

              <div className="px-4 sm:px-5 pb-4">
                <button
                  type="button"
                  onClick={() => toggleVerification(m.id, m.is_verified)}
                  disabled={actionLoadingId === m.id}
                  className={`w-full py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    m.is_verified
                      ? 'bg-zinc-100 hover:bg-[#E60023]/10 text-[#1F1F1F] hover:text-[#E60023] border border-zinc-200'
                      : 'bg-[#2ECC71] hover:opacity-95 text-white shadow-sm shadow-[#2ECC71]/25'
                  }`}
                >
                  {m.is_verified ? (
                    <>
                      <XCircle className="w-4 h-4" /> Nonaktifkan Sementara
                    </>
                  ) : (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Setujui &amp; Aktifkan Toko
                    </>
                  )}
                </button>
              </div>
            </div>
          ))}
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
            className="bg-white rounded-2xl max-w-lg w-full overflow-hidden shadow-2xl border border-zinc-200"
          >
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
              <p className="font-extrabold text-xs sm:text-sm text-[#1F1F1F] truncate pr-4">
                {previewImage.title}
              </p>
              <button
                type="button"
                onClick={() => setPreviewImage(null)}
                className="p-1.5 rounded-lg hover:bg-zinc-100 text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="p-4 bg-[#1F1F1F] flex items-center justify-center">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={previewImage.url}
                alt={previewImage.title}
                className="max-h-[70vh] w-auto rounded-lg object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}