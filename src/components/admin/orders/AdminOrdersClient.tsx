'use client';

import { useEffect, useState } from 'react';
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
} from 'lucide-react';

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

export default function AdminOrdersClient() {
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(true);
  const [actionLoadingId, setActionLoadingId] = useState<string | null>(null);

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
    setLoading(true);
    const data = await loadOrdersData();
    setOrders(data);
    setLoading(false);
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
            variant: 'warning',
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
            variant: 'warning',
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
      style: 'bg-zinc-100 text-[#1F1F1F] border border-zinc-300',
    },
    finding_driver: {
      label: 'Cari Kurir',
      style: 'bg-[#E60023]/10 text-[#E60023] border border-[#E60023]/30',
    },
    driver_assigned: {
      label: 'Kurir ke Toko',
      style: 'bg-[#1F1F1F] text-white',
    },
    picked_up: {
      label: 'Sedang Diantar',
      style: 'bg-[#2ECC71]/15 text-[#1F1F1F] border border-[#2ECC71]/40',
    },
    completed: {
      label: 'Selesai',
      style: 'bg-[#2ECC71] text-white',
    },
    cancelled: {
      label: 'Dibatalkan',
      style: 'bg-[#E60023] text-white',
    },
  };

  const activeEmergencyCount = orders.filter((o) =>
    ['pending_merchant', 'finding_driver', 'driver_assigned', 'picked_up'].includes(o.status)
  ).length;

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === 'all' ? true : o.status === statusFilter;
    const q = searchQuery.toLowerCase();
    const storeName = getStoreName(o.merchants).toLowerCase();
    const buyerName = getBuyerInfo(o.profiles).full_name.toLowerCase();
    const matchSearch =
      !q ||
      storeName.includes(q) ||
      buyerName.includes(q) ||
      o.delivery_address?.toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
            <ShoppingBag className="w-3.5 h-3.5 text-[#E60023]" />
            <span>ANTERiN • Monitoring &amp; Intervensi Pesanan</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Monitoring Pesanan
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Pantau transaksi berjalan dan lakukan intervensi darurat jika pesanan terkendala
          </p>
        </div>

        <button
          type="button"
          onClick={handleManualRefresh}
          title="Refresh pesanan"
          className="p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-[#2ECC71] hover:bg-[#E60023] hover:text-white hover:border-[#E60023] transition cursor-pointer shrink-0"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
        </button>
      </div>

      {/* Info Bar Pesanan Aktif */}
      {activeEmergencyCount > 0 && (
        <div className="bg-white px-4 py-3 rounded-2xl border border-[#E60023]/30 flex flex-wrap items-center justify-between gap-2 text-xs">
          <div className="flex items-center gap-2 text-[#1F1F1F] font-bold">
            <AlertTriangle className="w-4 h-4 text-[#E60023] shrink-0" />
            <span>
              Terdapat <span className="text-[#E60023] font-extrabold">{activeEmergencyCount}</span>{' '}
              pesanan sedang berjalan yang dapat diintervensi jika terjadi kendala lapangan.
            </span>
          </div>
        </div>
      )}

      {/* Pencarian & Filter Status */}
      <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-xs flex flex-col sm:flex-row gap-3 justify-between">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Cari toko, nama pembeli, atau alamat antar..."
            className="w-full pl-9 pr-3 py-2 border border-zinc-200 rounded-xl text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3.5 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#1F1F1F] cursor-pointer"
        >
          <option value="all">Semua Status ({orders.length})</option>
          <option value="pending_merchant">Menunggu Toko</option>
          <option value="finding_driver">Mencari Kurir</option>
          <option value="driver_assigned">Kurir ke Toko</option>
          <option value="picked_up">Sedang Diantar</option>
          <option value="completed">Selesai</option>
          <option value="cancelled">Dibatalkan</option>
        </select>
      </div>

      {/* Daftar Pesanan */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">Memuat riwayat pesanan...</div>
        ) : filteredOrders.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Belum ada pesanan pada filter ini.
          </div>
        ) : (
          <div className="divide-y divide-zinc-100">
            {filteredOrders.map((o) => {
              const badge = statusBadge[o.status] || {
                label: o.status,
                style: 'bg-zinc-100 text-[#1F1F1F]',
              };
              const isOngoing = [
                'pending_merchant',
                'finding_driver',
                'driver_assigned',
                'picked_up',
              ].includes(o.status);
              const canReassignDriver = ['driver_assigned', 'picked_up'].includes(o.status);
              const buyer = getBuyerInfo(o.profiles);

              return (
                <div
                  key={o.id}
                  className="p-4 sm:px-6 flex flex-col lg:flex-row lg:items-center justify-between gap-4 hover:bg-zinc-50/80 transition"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm text-[#1F1F1F]">
                        {getStoreName(o.merchants)}
                      </span>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2.5 py-0.5 rounded-full ${badge.style}`}
                      >
                        {badge.label}
                      </span>
                      {o.driver_id && (
                        <span className="inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full bg-zinc-100 text-zinc-700">
                          <Bike className="w-3 h-3 text-[#2ECC71]" /> Kurir Terpasang
                        </span>
                      )}
                    </div>

                    <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-zinc-600">
                      <span className="inline-flex items-center gap-1">
                        <User className="w-3.5 h-3.5 text-[#E60023]" />
                        <span className="font-bold text-[#1F1F1F]">{buyer.full_name}</span>
                      </span>
                      {o.delivery_address && (
                        <span className="inline-flex items-center gap-1 text-zinc-500">
                          <MapPin className="w-3.5 h-3.5 text-[#2ECC71] shrink-0" />
                          <span>{o.delivery_address}</span>
                        </span>
                      )}
                    </div>

                    <p className="text-[11px] text-zinc-400">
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

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between lg:justify-end gap-3 pt-2 lg:pt-0 border-t lg:border-t-0 border-zinc-100 shrink-0">
                    <div className="text-left sm:text-right">
                      <p className="text-sm font-extrabold text-[#1F1F1F]">
                        Rp {(o.total_amount ?? 0).toLocaleString('id-ID')}
                      </p>
                      <p className="text-[11px] text-[#2ECC71] font-bold">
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
                            className="px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-[#1F1F1F] text-[#1F1F1F] hover:text-white border border-zinc-200 text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer"
                            title="Lepas kurir sekarang dan cari kurir pengganti"
                          >
                            <RotateCcw className="w-3.5 h-3.5 text-[#2ECC71]" />
                            <span>Ganti Kurir</span>
                          </button>
                        )}

                        <button
                          type="button"
                          disabled={actionLoadingId === o.id}
                          onClick={() => handleForceCancelOrder(o)}
                          className="px-2.5 py-1.5 rounded-xl bg-[#E60023]/10 hover:bg-[#E60023] text-[#E60023] hover:text-white border border-[#E60023]/30 text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer"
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
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}