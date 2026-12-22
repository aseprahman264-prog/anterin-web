'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  RefreshCw,
  Search,
  ShoppingBag,
  MapPin,
  User,
  AlertTriangle,
  RotateCcw,
  XCircle,
  Bike,
  CheckCircle2,
  Clock,
  ArrowUpRight,
  ArrowLeft,
  Layers,
  LucideIcon,
} from 'lucide-react';

type OrderView = 'active' | 'completed' | 'cancelled';

interface OrderItem {
  id: string;
  status: string;
  driver_id: string | null;
  delivery_address: string | null;
  total_amount: number | null;
  app_commission: number | null;
  created_at: string;
  merchants:
    | { store_name: string | null }
    | { store_name: string | null }[]
    | null;
  profiles:
    | { full_name: string | null; phone: string | null }
    | { full_name: string | null; phone: string | null }[]
    | null;
}

interface OrderHubCard {
  key: OrderView;
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  cardBg: string;
  border: string;
  shadow: string;
  iconBox: string;
  badgeStyle: string;
  dot: string;
  watermark: string;
  arrow: string;
  desc: string;
}

const ACTIVE_STATUSES = ['pending_merchant', 'finding_driver', 'driver_assigned', 'picked_up'];

const ORDER_HUB_CARDS: OrderHubCard[] = [
  {
    key: 'active',
    href: '/admin/orders?view=active',
    title: 'Pesanan Berjalan & Intervensi',
    description:
      'Pantau pesanan yang sedang diproses toko atau diantar kurir, serta lakukan ganti kurir atau pembatalan darurat.',
    badge: 'Sedang Berjalan',
    icon: Clock,
    cardBg: 'bg-[#CC001F] hover:bg-[#B3001B]',
    border: 'border-[#B3001B]',
    shadow: 'shadow-sm shadow-[#CC001F]/25',
    iconBox: 'bg-white text-[#CC001F] shadow-xs',
    badgeStyle: 'bg-white text-[#AD001A] border-white',
    dot: 'bg-[#CC001F]',
    watermark: 'text-[#A8001A]',
    arrow: 'bg-white text-[#AD001A] group-hover:scale-110',
    desc: 'text-rose-50',
  },
  {
    key: 'completed',
    href: '/admin/orders?view=completed',
    title: 'Pesanan Selesai',
    description:
      'Lihat seluruh transaksi yang telah selesai diantar beserta total nominal pembayaran dan komisi aplikasi.',
    badge: 'Transaksi Sukses',
    icon: CheckCircle2,
    cardBg: 'bg-[#009E19] hover:bg-[#008A15]',
    border: 'border-[#008A15]',
    shadow: 'shadow-sm shadow-[#009E19]/25',
    iconBox: 'bg-white text-[#009E19] shadow-xs',
    badgeStyle: 'bg-white text-[#007D13] border-white',
    dot: 'bg-[#009E19]',
    watermark: 'text-[#008214]',
    arrow: 'bg-white text-[#007D13] group-hover:scale-110',
    desc: 'text-emerald-50',
  },
  {
    key: 'cancelled',
    href: '/admin/orders?view=cancelled',
    title: 'Pesanan Dibatalkan',
    description:
      'Arsip pesanan yang dibatalkan baik karena kendala operasional lapangan maupun intervensi administrator.',
    badge: 'Arsip Pembatalan',
    icon: XCircle,
    cardBg: 'bg-[#0277BD] hover:bg-[#0266A3]',
    border: 'border-[#0266A3]',
    shadow: 'shadow-sm shadow-[#0277BD]/25',
    iconBox: 'bg-white text-[#0277BD] shadow-xs',
    badgeStyle: 'bg-white text-[#015D94] border-white',
    dot: 'bg-[#0277BD]',
    watermark: 'text-[#015A8F]',
    arrow: 'bg-white text-[#015D94] group-hover:scale-110',
    desc: 'text-sky-50',
  },
];

export default function AdminOrdersClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const viewParam = searchParams.get('view') as OrderView | null;

  const activeModule = ORDER_HUB_CARDS.find((card) => card.key === viewParam) || null;

  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [subStatusFilter, setSubStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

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

  const loadOrdersData = async (): Promise<OrderItem[]> => {
    const { data } = await supabase
      .from('orders')
      .select('*, merchants(store_name), profiles(full_name, phone)')
      .order('created_at', { ascending: false });

    return (data as unknown as OrderItem[]) || [];
  };

  useEffect(() => {
    let isMounted = true;

    loadOrdersData().then((data) => {
      if (!isMounted) return;
      setOrders(data);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    const data = await loadOrdersData();
    setOrders(data);
    setRefreshing(false);
  };

  const getStoreName = (merchants: OrderItem['merchants']) => {
    if (!merchants) return 'Toko';
    if (Array.isArray(merchants)) return merchants[0]?.store_name || 'Toko';
    return merchants.store_name || 'Toko';
  };

  const getBuyerInfo = (profiles: OrderItem['profiles']) => {
    if (!profiles) return { full_name: '-', phone: null };
    if (Array.isArray(profiles)) {
      return {
        full_name: profiles[0]?.full_name || '-',
        phone: profiles[0]?.phone || null,
      };
    }
    return {
      full_name: profiles.full_name || '-',
      phone: profiles.phone || null,
    };
  };

  // Intervensi 1: Lepas kurir saat ini & kembalikan antrean ke pencarian kurir
  const handleReassignDriver = (order: OrderItem) => {
    const storeName = getStoreName(order.merchants);
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Lepas Kurir & Cari Kurir Baru?',
      message: `Kurir pada pesanan dari "${storeName}" akan dilepas dan status pesanan dikembalikan ke "Cari Kurir" agar bisa diambil oleh kurir lain yang siap.`,
      detailBadge: `ID: ${order.id.slice(0, 8)}`,
      confirmText: 'Ya, Cari Kurir Ulang',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(order.id);
        const { error } = await supabase
          .from('orders')
          .update({
            driver_id: null,
            status: 'finding_driver',
          })
          .eq('id', order.id);

        if (!error) {
          const fresh = await loadOrdersData();
          setOrders(fresh);
          setModal({
            isOpen: true,
            variant: 'success',
            title: 'Status Diperbarui',
            message: 'Pesanan berhasil dikembalikan ke radar pencarian kurir aktif.',
            confirmText: 'Oke',
            onConfirm: closeModal,
          });
        } else {
          setModal({
            isOpen: true,
            variant: 'danger',
            title: 'Gagal Memperbarui',
            message: error.message || 'Tidak dapat melepas kurir saat ini.',
            confirmText: 'Tutup',
            onConfirm: closeModal,
          });
        }
        setActionLoadingId(null);
      },
    });
  };

  // Intervensi 2: Batalkan paksa pesanan yang terkendala di lapangan
  const handleForceCancelOrder = (order: OrderItem) => {
    const storeName = getStoreName(order.merchants);
    const buyer = getBuyerInfo(order.profiles);
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Batalkan Paksa Pesanan Ini?',
      message: `Pesanan dari "${storeName}" untuk pembeli "${buyer.full_name}" senilai Rp ${(order.total_amount ?? 0).toLocaleString('id-ID')} akan dibatalkan secara permanen oleh Admin.`,
      detailBadge: `ID: ${order.id.slice(0, 8)}`,
      confirmText: 'Ya, Batalkan Pesanan',
      cancelText: 'Kembali',
      onConfirm: async () => {
        closeModal();
        setActionLoadingId(order.id);
        const { error } = await supabase
          .from('orders')
          .update({
            status: 'cancelled',
          })
          .eq('id', order.id);

        if (!error) {
          const fresh = await loadOrdersData();
          setOrders(fresh);
          setModal({
            isOpen: true,
            variant: 'success',
            title: 'Pesanan Dibatalkan',
            message: 'Status pesanan telah diubah menjadi Dibatalkan oleh Administrator.',
            confirmText: 'Mengerti',
            onConfirm: closeModal,
          });
        } else {
          setModal({
            isOpen: true,
            variant: 'danger',
            title: 'Gagal Membatalkan',
            message: error.message || 'Terjadi kesalahan saat membatalkan pesanan.',
            confirmText: 'Tutup',
            onConfirm: closeModal,
          });
        }
        setActionLoadingId(null);
      },
    });
  };

  const statusBadge: Record<string, { label: string; style: string }> = {
    pending_merchant: {
      label: 'Menunggu Toko',
      style: 'bg-amber-50 text-amber-700 border border-amber-200',
    },
    finding_driver: {
      label: 'Cari Kurir',
      style: 'bg-rose-50 text-[#CC001F] border border-rose-200',
    },
    driver_assigned: {
      label: 'Kurir ke Toko',
      style: 'bg-[#0277BD] text-white',
    },
    picked_up: {
      label: 'Sedang Diantar',
      style: 'bg-emerald-50 text-[#008A15] border border-emerald-200',
    },
    completed: {
      label: 'Selesai',
      style: 'bg-[#009E19] text-white',
    },
    cancelled: {
      label: 'Dibatalkan',
      style: 'bg-[#CC001F] text-white',
    },
  };

  const countsByView: Record<OrderView, number> = {
    active: orders.filter((o) => ACTIVE_STATUSES.includes(o.status)).length,
    completed: orders.filter((o) => o.status === 'completed').length,
    cancelled: orders.filter((o) => o.status === 'cancelled').length,
  };

  if (loading) {
    return null;
  }

  // TAMPILAN SUB-MODUL KETIKA SALAH SATU KARTU HUB DIKLIK
  if (activeModule) {
    const ActiveIcon = activeModule.icon;

    const moduleOrders = orders.filter((o) => {
      if (activeModule.key === 'active') return ACTIVE_STATUSES.includes(o.status);
      if (activeModule.key === 'completed') return o.status === 'completed';
      return o.status === 'cancelled';
    });

    const filteredOrders = moduleOrders.filter((o) => {
      const matchSubStatus =
        activeModule.key !== 'active' || subStatusFilter === 'all'
          ? true
          : o.status === subStatusFilter;

      const q = searchQuery.toLowerCase();
      const storeName = getStoreName(o.merchants).toLowerCase();
      const buyerName = getBuyerInfo(o.profiles).full_name.toLowerCase();
      const matchSearch =
        !q ||
        storeName.includes(q) ||
        buyerName.includes(q) ||
        o.delivery_address?.toLowerCase().includes(q) ||
        o.id.toLowerCase().includes(q);

      return matchSubStatus && matchSearch;
    });

    return (
      <div className="space-y-4">
        {/* Header Sub-Modul + Tombol Kembali ke Hub */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
          <ActiveIcon
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-slate-100"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl ${activeModule.cardBg} text-white shadow-sm flex items-center justify-center shrink-0`}
              >
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-rose-50 text-[#CC001F] border-rose-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                  {activeModule.badge} • {moduleOrders.length} Pesanan
                </span>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                  {activeModule.title}
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  {activeModule.description}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
              <button
                type="button"
                onClick={handleManualRefresh}
                disabled={refreshing}
                title="Muat Ulang Pesanan"
                className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-sky-50 text-slate-700 hover:text-[#0277BD] border border-slate-200/90 hover:border-sky-200 px-3 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
              >
                <RefreshCw
                  className={`w-3.5 h-3.5 text-[#0277BD] ${refreshing ? 'animate-spin' : ''}`}
                />
                <span>Muat Ulang</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setSearchQuery('');
                  setSubStatusFilter('all');
                  router.push('/admin/orders');
                }}
                className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-[#CC001F] border border-slate-200/90 hover:border-rose-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5 text-[#CC001F]" />
                <span>Kembali ke Pesanan</span>
              </button>
            </div>
          </div>
        </div>

        {/* Info Bar Intervensi khusus untuk Pesanan Berjalan */}
        {activeModule.key === 'active' && moduleOrders.length > 0 && (
          <div className="bg-rose-50/80 px-4 py-3 rounded-2xl border border-rose-200 flex flex-wrap items-center justify-between gap-2 text-xs">
            <div className="flex items-center gap-2 text-slate-800 font-bold">
              <AlertTriangle className="w-4 h-4 text-[#CC001F] shrink-0" />
              <span>
                Terdapat <span className="text-[#CC001F] font-extrabold">{moduleOrders.length}</span>{' '}
                pesanan sedang berjalan yang dapat diintervensi jika terjadi kendala lapangan.
              </span>
            </div>
          </div>
        )}

        {/* Pencarian & Filter Sub-Status */}
        <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row gap-3 justify-between">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Cari ID pesanan, toko, nama pembeli, atau alamat antar..."
              className="w-full pl-9 pr-3 py-2 border border-slate-200 rounded-xl text-xs text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
            />
          </div>

          {activeModule.key === 'active' && (
            <select
              value={subStatusFilter}
              onChange={(e) => setSubStatusFilter(e.target.value)}
              className="px-3.5 py-2 border border-slate-200 rounded-xl text-xs font-bold text-slate-700 bg-white focus:outline-none focus:border-[#009E19] cursor-pointer"
            >
              <option value="all">Semua Tahap Aktif ({moduleOrders.length})</option>
              <option value="pending_merchant">Menunggu Toko</option>
              <option value="finding_driver">Mencari Kurir</option>
              <option value="driver_assigned">Kurir ke Toko</option>
              <option value="picked_up">Sedang Diantar</option>
            </select>
          )}
        </div>

        {/* Daftar Pesanan */}
        <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
          {filteredOrders.length === 0 ? (
            <div className="p-8 text-center text-xs font-medium text-slate-500">
              Tidak ada pesanan pada kategori ini.
            </div>
          ) : (
            <div className="divide-y divide-slate-100">
              {filteredOrders.map((o) => {
                const badge = statusBadge[o.status] || {
                  label: o.status,
                  style: 'bg-slate-100 text-slate-700',
                };
                const isOngoing = ACTIVE_STATUSES.includes(o.status);
                const canReassignDriver = ['driver_assigned', 'picked_up'].includes(o.status);
                const buyer = getBuyerInfo(o.profiles);

                return (
                  <div
                    key={o.id}
                    className="p-4 sm:px-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-slate-50/80 transition"
                  >
                    <div className="space-y-1.5 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-extrabold text-sm text-slate-800">
                          {getStoreName(o.merchants)}
                        </span>
                        <span
                          className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${badge.style}`}
                        >
                          {badge.label}
                        </span>
                        {o.driver_id && (
                          <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#008A15] border border-emerald-200">
                            <Bike className="w-3 h-3 text-[#009E19]" /> Kurir Terpasang
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
                        <span className="inline-flex items-center gap-1">
                          <User className="w-3.5 h-3.5 text-[#CC001F]" />
                          <span className="font-bold text-slate-800">{buyer.full_name}</span>
                        </span>
                        {o.delivery_address && (
                          <span className="inline-flex items-center gap-1 text-slate-500">
                            <MapPin className="w-3.5 h-3.5 text-[#009E19] shrink-0" />
                            <span>{o.delivery_address}</span>
                          </span>
                        )}
                      </div>

                      <p className="text-[11px] text-slate-400">
                        ID: {o.id.slice(0, 8)} •{' '}
                        {new Date(o.created_at).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>

                    <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-slate-100 shrink-0">
                      <div className="text-left sm:text-right">
                        <p className="text-sm font-extrabold text-slate-800">
                          Rp {(o.total_amount ?? 0).toLocaleString('id-ID')}
                        </p>
                        <p className="text-[11px] text-[#008A15] font-bold">
                          Komisi App: Rp {(o.app_commission ?? 0).toLocaleString('id-ID')}
                        </p>
                      </div>

                      {/* Kontrol Intervensi Darurat untuk Pesanan Aktif */}
                      {isOngoing && (
                        <div className="flex flex-wrap items-center gap-1.5">
                          {canReassignDriver && (
                            <button
                              type="button"
                              disabled={actionLoadingId === o.id}
                              onClick={() => handleReassignDriver(o)}
                              className="px-2.5 py-1.5 rounded-xl bg-sky-50 hover:bg-[#0277BD] text-[#0277BD] hover:text-white border border-sky-200 hover:border-[#0277BD] text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer"
                              title="Lepas kurir sekarang dan cari kurir pengganti"
                            >
                              <RotateCcw className="w-3.5 h-3.5" />
                              <span>Ganti Kurir</span>
                            </button>
                          )}

                          <button
                            type="button"
                            disabled={actionLoadingId === o.id}
                            onClick={() => handleForceCancelOrder(o)}
                            className="px-2.5 py-1.5 rounded-xl bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F] text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer"
                            title="Batalkan pesanan ini secara paksa"
                          >
                            <XCircle className="w-3.5 h-3.5" />
                            <span>Batalkan Paksa</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Modal Konfirmasi Intervensi */}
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
      </div>
    );
  }

  // TAMPILAN HUB PESANAN (DEFAULT SAAT BUKA /admin/orders)
  return (
    <div className="space-y-4">
      {/* HEADER BANNER PUTIH BERSIH */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <ShoppingBag
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-rose-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#CC001F] text-white shadow-sm shadow-[#CC001F]/25 flex items-center justify-center shrink-0">
              <ShoppingBag className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-rose-50 text-[#CC001F] border-rose-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                ANTERiN • Monitoring &amp; Intervensi
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Monitoring Pesanan
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pilih kategori transaksi untuk memantau pesanan berjalan, selesai, atau dibatalkan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <div className="inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold text-slate-700">
              <Layers className="w-3.5 h-3.5 text-[#CC001F]" />
              <span>{orders.length} Total Pesanan</span>
            </div>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={refreshing}
              title="Muat Ulang Pesanan"
              className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-rose-50 text-slate-700 hover:text-[#CC001F] border border-slate-200/90 hover:border-rose-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#CC001F] ${refreshing ? 'animate-spin' : ''}`}
              />
              <span>Muat Ulang</span>
            </button>
          </div>
        </div>
      </div>

      {/* GRID 3 KARTU HUB WARNA SOLID */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {ORDER_HUB_CARDS.map((item) => {
          const CardIcon = item.icon;
          const count = countsByView[item.key];

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`group relative overflow-hidden rounded-2xl border ${item.cardBg} ${item.border} ${item.shadow} p-4 transition-all flex items-start justify-between gap-3`}
            >
              <CardIcon
                strokeWidth={1.3}
                className={`pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${item.watermark}`}
              />

              <div className="relative z-10 flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${item.iconBox} flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-105`}
                >
                  <CardIcon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider mb-1 ${item.badgeStyle}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {item.badge} ({count})
                  </span>

                  <h2 className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
                    {item.title}
                  </h2>
                  <p className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${item.desc}`}>
                    {item.description}
                  </p>
                </div>
              </div>

              <span
                className={`relative z-10 w-6 h-6 rounded-lg shadow-xs ${item.arrow} flex items-center justify-center shrink-0 transition-transform`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>

      {/* Modal Konfirmasi Intervensi */}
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
    </div>
  );
}