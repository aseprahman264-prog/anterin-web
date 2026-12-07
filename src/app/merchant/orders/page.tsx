'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import LiveDeliveryMap from '@/components/customer/orders/LiveDeliveryMap';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  BellRing,
  Bike,
  TrendingUp,
  ShoppingBag,
  MapPin,
  Phone,
  RefreshCw,
  CheckCircle2,
  Banknote,
  QrCode,
  Clock,
  Navigation,
  Layers,
  Store,
  ChefHat,
  PackageCheck,
  MessageCircle,
  FileText,
  XCircle,
  X,
} from 'lucide-react';

export default function MerchantOrdersPage() {
  const [merchant, setMerchant] = useState<any>(null);
  const [orders, setOrders] = useState<any[]>([]);
  const [filter, setFilter] = useState<'all' | 'pending' | 'delivering' | 'completed'>('all');
  const [loading, setLoading] = useState(true);
  const [trackingOrder, setTrackingOrder] = useState<any | null>(null);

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
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadOrders = async (silent = false) => {
    if (!silent) setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, store_name, latitude, longitude')
      .eq('owner_id', user.id)
      .single();

    if (mData) {
      setMerchant(mData);
      const { data: oData } = await supabase
        .from('orders')
        .select(
          `
          *,
          profiles(full_name, phone),
          drivers(
            id,
            vehicle_type,
            plate_number,
            photo_url,
            current_lat,
            current_lng,
            profiles(full_name, phone, avatar_url)
          ),
          order_items(quantity, unit_price, products(name))
        `
        )
        .eq('merchant_id', mData.id)
        .order('created_at', { ascending: false });

      if (oData) {
        setOrders(oData);
        setTrackingOrder((prev: any) =>
          prev ? oData.find((item: any) => item.id === prev.id) || null : null
        );
      }
    }
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    loadOrders();
  }, []);

  // Realtime update pesanan masuk & status kurir untuk toko ini
  useEffect(() => {
    if (!merchant?.id) return;

    const channel = supabase
      .channel(`merchant-orders-${merchant.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchant.id}`,
        },
        () => {
          loadOrders(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchant?.id]);

  // Realtime GPS kurir saat modal peta live dibuka
  useEffect(() => {
    if (!trackingOrder?.driver_id) return;

    const driverChannel = supabase
      .channel(`merchant-track-driver-${trackingOrder.driver_id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'drivers',
          filter: `id=eq.${trackingOrder.driver_id}`,
        },
        (payload) => {
          setTrackingOrder((prev: any) =>
            prev
              ? {
                  ...prev,
                  drivers: {
                    ...prev.drivers,
                    current_lat: payload.new.current_lat,
                    current_lng: payload.new.current_lng,
                  },
                }
              : prev
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(driverChannel);
    };
  }, [trackingOrder?.driver_id]);

  const acceptOrder = async (orderId: string) => {
    await supabase.from('orders').update({ status: 'finding_driver' }).eq('id', orderId);
    loadOrders(true);
  };

  const rejectOrder = (orderId: string) => {
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Tolak Pesanan Ini?',
      message: 'Pesanan akan dibatalkan dan pembeli akan mendapat pemberitahuan pembatalan dari toko.',
      confirmText: 'Ya, Tolak Pesanan',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            cancel_reason: 'Pesanan ditolak oleh pihak toko (stok/operasional)',
          })
          .eq('id', orderId)
          .eq('status', 'pending_merchant');
        loadOrders(true);
      },
    });
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'pending_merchant':
        return {
          label: 'Pesanan Baru',
          badge: 'bg-[#A6F11E]/35 text-[#1E1B4B] border-[#A6F11E]',
          borderLeft: 'border-l-4 border-l-[#A6F11E]',
          wmColor: 'text-[#4F46E5]/[0.06]',
          WmIcon: BellRing,
        };
      case 'finding_driver':
        return {
          label: 'Mencari Kurir',
          badge: 'bg-[#4F46E5]/10 text-[#4F46E5] border-[#4F46E5]/30',
          borderLeft: 'border-l-4 border-l-[#4F46E5]',
          wmColor: 'text-[#4F46E5]/[0.06]',
          WmIcon: Bike,
        };
      case 'driver_assigned':
        return {
          label: 'Kurir Menuju Toko',
          badge: 'bg-[#4F46E5] text-white border-[#4F46E5]',
          borderLeft: 'border-l-4 border-l-[#4F46E5]',
          wmColor: 'text-[#4F46E5]/[0.07]',
          WmIcon: Bike,
        };
      case 'picked_up':
      case 'delivering':
        return {
          label: 'Sedang Diantar',
          badge: 'bg-[#1E1B4B] text-[#A6F11E] border-[#1E1B4B]',
          borderLeft: 'border-l-4 border-l-[#1E1B4B]',
          wmColor: 'text-[#1E1B4B]/[0.06]',
          WmIcon: Navigation,
        };
      case 'completed':
        return {
          label: 'Selesai',
          badge: 'bg-[#F5F7FF] text-[#1E1B4B] border-[#4F46E5]/25',
          borderLeft: 'border-l-4 border-l-[#4F46E5]',
          wmColor: 'text-[#4F46E5]/[0.05]',
          WmIcon: CheckCircle2,
        };
      case 'cancelled':
        return {
          label: 'Dibatalkan',
          badge: 'bg-rose-500/15 text-rose-700 border-rose-300',
          borderLeft: 'border-l-4 border-l-rose-500',
          wmColor: 'text-rose-500/[0.06]',
          WmIcon: XCircle,
        };
      default:
        return {
          label: status,
          badge: 'bg-[#F5F7FF] text-[#1E1B4B] border-[#4F46E5]/20',
          borderLeft: 'border-l-4 border-l-[#4F46E5]',
          wmColor: 'text-[#4F46E5]/[0.05]',
          WmIcon: ShoppingBag,
        };
    }
  };

  const trackingSteps = [
    { key: 'pending_merchant', short: 'Baru', icon: Store },
    { key: 'finding_driver', short: 'Cari Kurir', icon: ChefHat },
    { key: 'driver_assigned', short: 'Ke Toko', icon: Bike },
    { key: 'delivering', short: 'Diantar', icon: Navigation },
    { key: 'completed', short: 'Selesai', icon: PackageCheck },
  ];

  const pendingCount = orders.filter((o) => o.status === 'pending_merchant').length;
  const findingCount = orders.filter((o) => o.status === 'finding_driver').length;
  const deliveringCount = orders.filter((o) =>
    ['driver_assigned', 'picked_up', 'delivering'].includes(o.status)
  ).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  // Omzet Toko = 100% dari harga menu yang terjual (tanpa potongan)
  const completedRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => {
      const menuTotal = o.subtotal_amount ?? o.subtotal ?? 0;
      return sum + menuTotal;
    }, 0);

  const filteredOrders = orders.filter((o) => {
    if (filter === 'pending') return o.status === 'pending_merchant';
    if (filter === 'delivering')
      return ['finding_driver', 'driver_assigned', 'picked_up', 'delivering'].includes(o.status);
    if (filter === 'completed') return o.status === 'completed';
    return true;
  });

  const filterTabs = [
    {
      id: 'all' as const,
      label: 'Semua',
      count: orders.length,
      icon: Layers,
      activeClass: 'bg-[#4F46E5] text-white shadow-md shadow-[#4F46E5]/25',
      inactiveIcon: 'text-[#4F46E5]',
      mobileActiveBadge: 'bg-[#A6F11E] text-[#1E1B4B]',
    },
    {
      id: 'pending' as const,
      label: 'Baru',
      count: pendingCount,
      icon: BellRing,
      activeClass: 'bg-[#A6F11E] text-[#1E1B4B] shadow-md shadow-[#A6F11E]/25',
      inactiveIcon: 'text-[#4F46E5]',
      mobileActiveBadge: 'bg-[#1E1B4B] text-[#A6F11E]',
    },
    {
      id: 'delivering' as const,
      label: 'Diantar',
      count: findingCount + deliveringCount,
      icon: Navigation,
      activeClass: 'bg-[#1E1B4B] text-[#A6F11E] shadow-md shadow-[#1E1B4B]/20',
      inactiveIcon: 'text-[#1E1B4B]',
      mobileActiveBadge: 'bg-[#A6F11E] text-[#1E1B4B]',
    },
    {
      id: 'completed' as const,
      label: 'Selesai',
      count: completedCount,
      icon: CheckCircle2,
      activeClass: 'bg-[#4F46E5] text-white shadow-md shadow-[#4F46E5]/25',
      inactiveIcon: 'text-[#4F46E5]',
      mobileActiveBadge: 'bg-[#A6F11E] text-[#1E1B4B]',
    },
  ];

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1E1B4B]">Pesanan Masuk</h1>
            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-[#A6F11E]/30 border border-[#A6F11E] text-[#1E1B4B] text-[10px] font-extrabold">
              <span className="w-1.5 h-1.5 rounded-full bg-[#4F46E5] animate-ping" />
              Live
            </span>
          </div>
          <p className="text-xs text-zinc-500 mt-0.5">
            Terima pesanan pelanggan dan pantau pergerakan kurir secara real-time
          </p>
        </div>
        <button
          type="button"
          onClick={() => loadOrders()}
          className="px-3.5 py-2.5 bg-white border border-[#4F46E5]/20 rounded-2xl text-[#4F46E5] hover:bg-[#F5F7FF] transition shadow-xs flex items-center gap-1.5 text-xs font-extrabold cursor-pointer shrink-0"
          title="Muat ulang pesanan"
        >
          <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Refresh</span>
        </button>
      </div>

      {/* 4 Kartu Ringkasan Palet Brand + Watermark Icon */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
        <div className="relative overflow-hidden rounded-3xl bg-[#A6F11E] p-4 text-[#1E1B4B] shadow-lg shadow-[#A6F11E]/25">
          <BellRing className="w-20 h-20 text-[#1E1B4B]/10 absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#1E1B4B]/80">
              Order Baru
            </span>
            <span className="w-7 h-7 rounded-xl bg-[#1E1B4B] text-[#A6F11E] flex items-center justify-center">
              <BellRing className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-2xl sm:text-3xl font-extrabold">{pendingCount}</p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-[#1E1B4B]/80 font-bold mt-1 truncate">
            Menunggu konfirmasi
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#4F46E5] to-[#6366F1] p-4 text-white shadow-lg shadow-[#4F46E5]/25">
          <Bike className="w-20 h-20 text-white/15 absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5F7FF]/85">
              Cari Kurir
            </span>
            <span className="w-7 h-7 rounded-xl bg-white/20 text-[#A6F11E] flex items-center justify-center">
              <Bike className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-2xl sm:text-3xl font-extrabold">{findingCount}</p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-[#F5F7FF]/85 font-semibold mt-1 truncate">
            Menunggu driver
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#312E81] to-[#4F46E5] p-4 text-white shadow-lg shadow-[#312E81]/25">
          <Navigation className="w-20 h-20 text-white/15 absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#F5F7FF]/85">
              Sedang Diantar
            </span>
            <span className="w-7 h-7 rounded-xl bg-[#A6F11E]/20 text-[#A6F11E] flex items-center justify-center">
              <Navigation className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-2xl sm:text-3xl font-extrabold">{deliveringCount}</p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-[#F5F7FF]/85 font-semibold mt-1 truncate">
            Dalam perjalanan
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#1E1B4B] via-[#312E81] to-[#1E1B4B] p-4 text-white shadow-xl shadow-[#1E1B4B]/20 border border-[#A6F11E]/30">
          <TrendingUp className="w-20 h-20 text-[#A6F11E]/15 absolute -right-3 -bottom-3 -rotate-6 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#A6F11E]">
              Omzet Toko
            </span>
            <span className="w-7 h-7 rounded-xl bg-[#A6F11E]/20 border border-[#A6F11E]/40 text-[#A6F11E] flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-lg sm:text-2xl font-extrabold text-white tracking-tight truncate">
            Rp {completedRevenue.toLocaleString('id-ID')}
          </p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-[#F5F7FF]/75 font-semibold mt-1 truncate">
            {completedCount} order selesai
          </p>
        </div>
      </div>

      {/* Tab Filter 4 Kolom */}
      <div className="grid grid-cols-4 gap-2 bg-white p-1.5 rounded-2xl border border-[#4F46E5]/15 shadow-2xs">
        {filterTabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`relative flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-1.5 py-2.5 px-1.5 rounded-xl text-[11px] sm:text-xs font-extrabold transition-all cursor-pointer ${
                isActive ? tab.activeClass : 'text-[#1E1B4B]/70 hover:bg-[#F5F7FF]'
              }`}
            >
              <div className="relative">
                <Icon className={`w-4 h-4 ${isActive ? 'text-current' : tab.inactiveIcon}`} />
                <span
                  className={`sm:hidden -top-1.5 -right-3 absolute min-w-[16px] h-4 px-1 rounded-full text-[9px] font-extrabold flex items-center justify-center shadow-2xs ${
                    isActive ? tab.mobileActiveBadge : 'bg-[#F5F7FF] text-[#1E1B4B]'
                  }`}
                >
                  {tab.count}
                </span>
              </div>
              <span className="truncate">{tab.label}</span>
              <span
                className={`hidden sm:inline-flex px-1.5 py-0.5 rounded-full text-[10px] font-extrabold ${
                  isActive ? 'bg-black/15 text-current' : 'bg-[#F5F7FF] text-[#1E1B4B]'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Daftar Pesanan */}
      {filteredOrders.length === 0 ? (
        <div className="relative overflow-hidden bg-white p-10 rounded-3xl border border-[#4F46E5]/15 text-center space-y-2.5 shadow-2xs">
          <ShoppingBag className="w-28 h-28 text-[#4F46E5]/[0.06] absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="w-14 h-14 rounded-2xl bg-[#4F46E5] text-[#A6F11E] flex items-center justify-center mx-auto shadow-md shadow-[#4F46E5]/20">
            <ShoppingBag className="w-7 h-7" />
          </div>
          <p className="text-sm font-extrabold text-[#1E1B4B]">Tidak ada pesanan pada filter ini</p>
          <p className="text-xs text-zinc-500">
            Pesanan baru dari pelanggan akan muncul otomatis di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredOrders.map((o) => {
            const style = getStatusStyle(o.status);
            const WmIcon = style.WmIcon;
            const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
            const totalBayarPembeli = o.total_amount ?? subtotal;
            const isCod = o.payment_method?.toLowerCase() === 'cod';

            const normalizedStatus = o.status === 'picked_up' ? 'delivering' : o.status;
            const currentStepIdx = trackingSteps.findIndex((s) => s.key === normalizedStatus);

            const driverProfile = o.drivers?.profiles;
            const driverPhoto = o.drivers?.photo_url || driverProfile?.avatar_url;
            const driverName = driverProfile?.full_name || 'Mitra Kurir';
            const driverPhone = driverProfile?.phone || '';
            const driverWa = driverPhone.replace(/^0/, '62').replace(/\D/g, '');

            return (
              <div
                key={o.id}
                className={`relative overflow-hidden bg-gradient-to-br from-white via-white to-[#F5F7FF] p-4 sm:p-5 rounded-3xl border border-[#4F46E5]/15 shadow-sm space-y-4 ${style.borderLeft}`}
              >
                <WmIcon
                  className={`w-28 h-28 ${style.wmColor} absolute -right-4 -bottom-4 -rotate-12 pointer-events-none`}
                />

                <div className="relative z-10 flex flex-col sm:flex-row sm:items-start justify-between gap-4">
                  <div className="space-y-2.5 flex-1 min-w-0">
                    {/* Baris Status + Metode Bayar + Waktu */}
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${style.badge}`}
                        >
                          {style.label}
                        </span>
                        <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-lg bg-[#1E1B4B] text-white inline-flex items-center gap-1">
                          {!isCod ? (
                            <>
                              <QrCode className="w-3 h-3 text-[#A6F11E]" /> Transfer
                            </>
                          ) : (
                            <>
                              <Banknote className="w-3 h-3 text-[#A6F11E]" /> COD Tunai
                            </>
                          )}
                        </span>
                      </div>

                      <span className="text-[11px] text-zinc-400 font-semibold flex items-center gap-1">
                        <Clock className="w-3 h-3" />
                        {new Date(o.created_at).toLocaleTimeString('id-ID', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>

                    {/* Nama & WhatsApp Pelanggan */}
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-extrabold text-sm sm:text-base text-[#1E1B4B]">
                        {o.profiles?.full_name || 'Pelanggan'}
                      </span>
                      {o.profiles?.phone && (
                        <a
                          href={`https://wa.me/${o.profiles.phone.replace(/\D/g, '').replace(/^0/, '62')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[11px] font-bold text-[#1E1B4B] bg-[#A6F11E]/35 hover:bg-[#A6F11E]/60 border border-[#A6F11E] px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 transition"
                        >
                          <Phone className="w-3 h-3 text-[#4F46E5]" />
                          <span>{o.profiles.phone}</span>
                        </a>
                      )}
                    </div>

                    {/* Daftar Item Menu & Catatan Pembeli */}
                    <div className="text-xs font-bold text-[#1E1B4B] bg-[#F5F7FF] px-3.5 py-2.5 rounded-2xl border border-[#4F46E5]/15 space-y-1">
                      <p>
                        {o.order_items
                          ?.map((i: any) => `${i.products?.name} (${i.quantity}x)`)
                          .join(', ')}
                      </p>
                      {o.notes && (
                        <p className="text-[11px] text-[#4F46E5] font-semibold flex items-center gap-1 pt-0.5">
                          <FileText className="w-3.5 h-3.5 shrink-0" />
                          <span>Catatan: &ldquo;{o.notes}&rdquo;</span>
                        </p>
                      )}
                    </div>

                    {/* Alamat Antar */}
                    <p className="text-xs text-zinc-500 flex items-start gap-1.5">
                      <MapPin className="w-3.5 h-3.5 text-[#4F46E5] shrink-0 mt-0.5" />
                      <span className="line-clamp-2">{o.delivery_address}</span>
                    </p>

                    {/* Rincian Pendapatan Penuh Toko (100% Harga Menu Tanpa Potongan) */}
                    <div className="pt-0.5 flex flex-wrap items-center gap-x-4 gap-y-1">
                      <p className="text-sm font-extrabold text-[#4F46E5]">
                        Pendapatan Toko: Rp {subtotal.toLocaleString('id-ID')}
                      </p>
                      <span className="text-[11px] text-zinc-400">
                        (Total tagihan pembeli Rp {totalBayarPembeli.toLocaleString('id-ID')} termasuk ongkir)
                      </span>
                    </div>
                  </div>

                  {/* Tombol Aksi */}
                  <div className="shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 flex flex-col gap-2">
                    {o.status === 'pending_merchant' ? (
                      <>
                        <button
                          type="button"
                          onClick={() => acceptOrder(o.id)}
                          className="w-full sm:w-auto bg-[#4F46E5] hover:bg-[#4338CA] text-white text-xs font-extrabold px-5 py-3 rounded-2xl flex items-center justify-center gap-2 shadow-lg shadow-[#4F46E5]/25 transition cursor-pointer"
                        >
                          <Bike className="w-4 h-4 text-[#A6F11E]" />
                          <span>Terima & Cari Kurir</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => rejectOrder(o.id)}
                          className="w-full sm:w-auto bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-extrabold px-4 py-2 rounded-2xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                        >
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Tolak</span>
                        </button>
                      </>
                    ) : o.status === 'cancelled' ? (
                      <div className="w-full sm:w-auto text-xs font-extrabold px-4 py-2.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center gap-1.5">
                        <XCircle className="w-4 h-4" />
                        <span>Dibatalkan</span>
                      </div>
                    ) : (
                      <div className="flex sm:flex-col gap-2">
                        {o.status !== 'completed' && (
                          <button
                            type="button"
                            onClick={() => setTrackingOrder(o)}
                            className="flex-1 sm:w-auto bg-[#1E1B4B] hover:bg-[#4F46E5] text-[#A6F11E] hover:text-white text-xs font-extrabold px-4 py-2.5 rounded-2xl flex items-center justify-center gap-1.5 shadow-sm transition cursor-pointer"
                          >
                            <span>Lacak Peta</span>
                          </button>
                        )}
                        <div className="flex-1 sm:w-auto text-xs font-extrabold px-4 py-2.5 rounded-2xl bg-[#F5F7FF] border border-[#4F46E5]/20 text-[#1E1B4B] flex items-center justify-center gap-1.5">
                          <CheckCircle2 className="w-4 h-4 text-[#4F46E5]" />
                          <span>Terkonfirmasi</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>

                {/* STEPPER HORIZONTAL 5 TAHAP + KARTU KURIR PENJEMPUT */}
                {o.status !== 'cancelled' && (
                  <div className="relative z-10 pt-3 border-t border-[#4F46E5]/10 space-y-3">
                    <div className="relative">
                      <div className="absolute left-[10%] right-[10%] top-4 h-0.5 bg-[#F5F7FF] rounded-full" />
                      <div
                        style={{
                          width: `${(Math.max(0, currentStepIdx) / (trackingSteps.length - 1)) * 80}%`,
                        }}
                        className="absolute left-[10%] top-4 h-0.5 bg-[#4F46E5] rounded-full transition-all duration-500"
                      />

                      <div className="relative z-10 grid grid-cols-5 gap-1">
                        {trackingSteps.map((step, idx) => {
                          const IconComp = step.icon;
                          const isDone = idx <= currentStepIdx;
                          const isCurrent = idx === currentStepIdx;
                          return (
                            <div key={step.key} className="flex flex-col items-center text-center">
                              <div
                                className={`w-8 h-8 rounded-xl flex items-center justify-center transition-all ${
                                  isCurrent
                                    ? 'bg-[#4F46E5] text-[#A6F11E] shadow-sm ring-2 ring-[#4F46E5]/25'
                                    : isDone
                                    ? 'bg-[#1E1B4B] text-[#A6F11E]'
                                    : 'bg-white text-zinc-400 border border-zinc-200'
                                }`}
                              >
                                <IconComp className="w-3.5 h-3.5" />
                              </div>
                              <span
                                className={`mt-1 text-[10px] leading-tight ${
                                  isCurrent
                                    ? 'font-extrabold text-[#1E1B4B]'
                                    : isDone
                                    ? 'font-bold text-[#4F46E5]'
                                    : 'font-medium text-zinc-400'
                                }`}
                              >
                                {step.short}
                              </span>
                            </div>
                          );
                        })}
                      </div>
                    </div>

                    {/* Kartu Identitas Kurir yang Menjemput */}
                    {o.drivers && (
                      <div className="p-3 rounded-2xl bg-[#1E1B4B] text-white flex items-center justify-between gap-3">
                        <div className="flex items-center gap-2.5 min-w-0">
                          {driverPhoto ? (
                            <img
                              src={driverPhoto}
                              alt={driverName}
                              className="w-10 h-10 rounded-xl object-cover border border-[#A6F11E]/60 shrink-0"
                            />
                          ) : (
                            <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#4F46E5] to-[#312E81] text-[#A6F11E] flex items-center justify-center font-extrabold text-sm shrink-0">
                              {driverName.charAt(0).toUpperCase()}
                            </div>
                          )}

                          <div className="min-w-0">
                            <p className="text-[10px] font-bold text-[#A6F11E] uppercase tracking-wider">
                              Kurir Penjemput
                            </p>
                            <p className="text-xs font-extrabold truncate">{driverName}</p>
                            <p className="text-[11px] text-[#F5F7FF]/80 capitalize">
                              {o.drivers.vehicle_type || 'Motor'} •{' '}
                              <span className="font-mono font-bold text-white">
                                {o.drivers.plate_number}
                              </span>
                            </p>
                          </div>
                        </div>

                        {driverPhone && (
                          <div className="flex items-center gap-1.5 shrink-0">
                            <a
                              href={`https://wa.me/${driverWa}`}
                              target="_blank"
                              rel="noopener noreferrer"
                              className="w-9 h-9 rounded-xl bg-[#A6F11E] hover:bg-[#95dc14] text-[#1E1B4B] flex items-center justify-center transition"
                              title="Chat WhatsApp Kurir"
                            >
                              <MessageCircle className="w-4 h-4" />
                            </a>
                            <a
                              href={`tel:${driverPhone}`}
                              className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition"
                              title="Telepon Kurir"
                            >
                              <Phone className="w-4 h-4" />
                            </a>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* MODAL LIVE PETA PENGANTARAN UNTUK PENJUAL */}
      {trackingOrder && (
        <div
          onClick={() => setTrackingOrder(null)}
          className="fixed inset-0 z-50 bg-[#1E1B4B]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-[#4F46E5]/20 shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 bg-[#1E1B4B] text-white flex items-center justify-between">
              <div>
                <h3 className="text-sm font-extrabold">Lacak Pengantaran Kurir</h3>
                <p className="text-[10px] text-[#F5F7FF]/75">
                  Pembeli: {trackingOrder.profiles?.full_name} • #{trackingOrder.id.slice(0, 8).toUpperCase()}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setTrackingOrder(null)}
                className="w-8 h-8 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <LiveDeliveryMap
              merchantName={merchant?.store_name || 'Toko Kamu'}
              merchantLat={merchant?.latitude}
              merchantLng={merchant?.longitude}
              customerLat={trackingOrder.delivery_lat}
              customerLng={trackingOrder.delivery_lng}
              driverLat={trackingOrder.drivers?.current_lat}
              driverLng={trackingOrder.drivers?.current_lng}
              status={trackingOrder.status}
            />

            <div className="p-4 bg-[#F5F7FF] text-xs flex items-center justify-between gap-2">
              <span className="font-bold text-[#1E1B4B] truncate">
                Tujuan: {trackingOrder.delivery_address}
              </span>
              <span className="px-2.5 py-1 rounded-full bg-[#A6F11E] text-[#1E1B4B] text-[10px] font-extrabold shrink-0">
                {getStatusStyle(trackingOrder.status).label}
              </span>
            </div>
          </div>
        </div>
      )}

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