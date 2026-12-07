'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import LiveDeliveryMap from '@/components/customer/orders/LiveDeliveryMap';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Bike,
  Navigation,
  CheckCircle2,
  MapPin,
  Wallet,
  Lock,
  Loader2,
  ExternalLink,
  Store,
  Phone,
  FileText,
  TrendingUp,
  BellRing,
  Map,
  ChevronUp,
  ChevronDown,
  PackageCheck,
} from 'lucide-react';

export default function DriverOrdersPage() {
  const [loading, setLoading] = useState(true);
  const [driver, setDriver] = useState<any>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [minBalance, setMinBalance] = useState<number>(10000);
  const [availableOrders, setAvailableOrders] = useState<any[]>([]);
  const [myOrders, setMyOrders] = useState<any[]>([]);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [totalEarnings, setTotalEarnings] = useState<number>(0);

  // State buka/tutup peta live per order aktif (default terbuka untuk order pertama)
  const [openMaps, setOpenMaps] = useState<Record<string, boolean>>({});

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadOrdersData = async (silent = false) => {
    if (!silent) setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const [settingsRes, dRes, profileRes, openRes, activeRes, doneRes] = await Promise.all([
      supabase.from('app_settings').select('min_driver_balance').eq('id', 1).single(),
      supabase.from('drivers').select('*').eq('id', user.id).single(),
      supabase.from('profiles').select('wallet_balance').eq('id', user.id).single(),
      supabase
        .from('orders')
        .select(
          '*, merchants(store_name, address, latitude, longitude), profiles(full_name, phone), order_items(quantity, products(name))'
        )
        .eq('status', 'finding_driver')
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select(
          '*, merchants(store_name, address, latitude, longitude), profiles(full_name, phone), order_items(quantity, products(name))'
        )
        .eq('driver_id', user.id)
        .in('status', ['driver_assigned', 'picked_up', 'delivering'])
        .order('created_at', { ascending: false }),
      supabase
        .from('orders')
        .select('delivery_fee, created_at')
        .eq('driver_id', user.id)
        .eq('status', 'completed'),
    ]);

    if (settingsRes.data) setMinBalance(settingsRes.data.min_driver_balance ?? 10000);
    if (dRes.data) setDriver(dRes.data);
    if (profileRes.data) setWalletBalance(profileRes.data.wallet_balance ?? 0);
    if (openRes.data) setAvailableOrders(openRes.data);
    if (activeRes.data) {
      setMyOrders(activeRes.data);
      // Buka peta secara default untuk order aktif pertama jika belum diatur
      setOpenMaps((prev) => {
        const next = { ...prev };
        activeRes.data.forEach((ord: any, idx: number) => {
          if (next[ord.id] === undefined) {
            next[ord.id] = idx === 0;
          }
        });
        return next;
      });
    }

    if (doneRes.data) {
      setCompletedCount(doneRes.data.length);
      setTotalEarnings(
        doneRes.data.reduce((sum: number, item: any) => sum + (item.delivery_fee || 0), 0)
      );
    }

    if (!silent) setLoading(false);
  };

  useEffect(() => {
    loadOrdersData();
  }, []);

  // Realtime order masuk & update status
  useEffect(() => {
    if (!driver?.id) return;
    const channel = supabase
      .channel(`driver-orders-feed-${driver.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        loadOrdersData(true);
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [driver?.id]);

  // Realtime posisi koordinat driver sendiri agar pin di peta ikut bergerak mulus
  useEffect(() => {
    if (!driver?.id || myOrders.length === 0) return;

    const gpsChannel = supabase
      .channel(`driver-self-gps-${driver.id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'drivers',
          filter: `id=eq.${driver.id}`,
        },
        (payload) => {
          setDriver((prev: any) =>
            prev
              ? {
                  ...prev,
                  current_lat: payload.new.current_lat,
                  current_lng: payload.new.current_lng,
                }
              : prev
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(gpsChannel);
    };
  }, [driver?.id, myOrders.length]);

  const isBalanceSufficient = walletBalance >= minBalance;

  const takeOrder = async (order: any) => {
    if (!driver) return;
    if (!isBalanceSufficient) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Saldo Deposit Kurang',
        message: `Saldo deposit kamu Rp ${walletBalance.toLocaleString('id-ID')}. Minimal saldo Rp ${minBalance.toLocaleString('id-ID')}. Isi saldo di menu Dompet terlebih dahulu.`,
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({ driver_id: driver.id, status: 'driver_assigned' })
      .eq('id', order.id)
      .eq('status', 'finding_driver');

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengambil Order',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      if (!driver.is_online) {
        await supabase.from('drivers').update({ is_online: true }).eq('id', driver.id);
      }
      loadOrdersData(true);
    }
  };

  const updateOrderStatus = async (order: any, nextStatus: string) => {
    const payload: any = { status: nextStatus };
    if (nextStatus === 'completed') payload.payment_status = 'paid';

    const { error } = await supabase.from('orders').update(payload).eq('id', order.id);
    if (!error) {
      await loadOrdersData(true);
      if (nextStatus === 'completed') {
        const commission = order.app_commission || 0;
        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Pengantaran Selesai!',
          message:
            order.payment_method?.toLowerCase() === 'cod'
              ? `Order COD selesai. Saldo deposit terpotong Rp ${commission.toLocaleString('id-ID')} untuk komisi aplikasi.`
              : 'Order Transfer selesai. Terima kasih atas pengantaran cepatmu!',
          confirmText: 'Mantap',
          onConfirm: closeModal,
        });
      }
    }
  };

  const driverSteps = [
    { key: 'driver_assigned', label: '1. Menuju Toko', icon: Store },
    { key: 'delivering', label: '2. Antar ke Pembeli', icon: Navigation },
    { key: 'completed', label: '3. Selesai', icon: PackageCheck },
  ];

  if (loading) {
    return (
      <div className="py-16 flex flex-col items-center justify-center gap-2">
        <Loader2 className="w-7 h-7 text-orange-500 animate-spin" />
        <p className="text-xs font-bold text-zinc-500">Memuat radar orderan...</p>
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* 4 KARTU RINGKASAN BERWARNA + WATERMARK ICON MEWAH */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 sm:gap-3.5">
        <Link
          href="/driver/wallet"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-zinc-950 via-zinc-900 to-amber-950 p-4 text-white shadow-xl shadow-zinc-950/20 border border-amber-400/20 hover:scale-[1.01] transition-transform"
        >
          <Wallet className="w-20 h-20 text-amber-400/15 absolute -right-3 -bottom-3 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-300">
              Saldo Deposit
            </span>
            <span className="w-7 h-7 rounded-xl bg-amber-400/20 border border-amber-400/30 text-amber-300 flex items-center justify-center">
              <Wallet className="w-3.5 h-3.5" />
            </span>
          </div>
          <p
            className={`relative z-10 text-lg sm:text-xl font-extrabold tracking-tight truncate ${
              isBalanceSufficient ? 'text-white' : 'text-rose-400'
            }`}
          >
            Rp {walletBalance.toLocaleString('id-ID')}
          </p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-amber-200/80 font-semibold mt-1 truncate">
            Tap untuk isi saldo
          </p>
        </Link>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-amber-500 via-orange-500 to-orange-600 p-4 text-white shadow-lg shadow-orange-500/20">
          <BellRing className="w-20 h-20 text-white/15 absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-amber-100">
              Order Masuk
            </span>
            <span className="w-7 h-7 rounded-xl bg-white/20 text-white flex items-center justify-center">
              <BellRing className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-2xl sm:text-3xl font-extrabold">
            {availableOrders.length}
          </p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-amber-100 font-semibold mt-1 truncate">
            Siap diambil kurir
          </p>
        </div>

        <div className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-sky-500 via-blue-600 to-indigo-600 p-4 text-white shadow-lg shadow-blue-600/20">
          <Navigation className="w-20 h-20 text-white/15 absolute -right-4 -bottom-4 -rotate-12 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-sky-100">
              Order Aktif
            </span>
            <span className="w-7 h-7 rounded-xl bg-white/20 text-white flex items-center justify-center">
              <Navigation className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-2xl sm:text-3xl font-extrabold">{myOrders.length}</p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-sky-100 font-semibold mt-1 truncate">
            Dalam pengantaran
          </p>
        </div>

        <Link
          href="/driver/history"
          className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-emerald-500 via-teal-600 to-green-700 p-4 text-white shadow-lg shadow-emerald-600/25 hover:scale-[1.01] transition-transform"
        >
          <TrendingUp className="w-20 h-20 text-white/15 absolute -right-3 -bottom-3 -rotate-6 pointer-events-none" />
          <div className="relative z-10 flex items-center justify-between mb-2.5">
            <span className="text-[11px] font-extrabold uppercase tracking-wider text-emerald-100">
              Total Ongkir
            </span>
            <span className="w-7 h-7 rounded-xl bg-white/20 text-white flex items-center justify-center">
              <TrendingUp className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="relative z-10 text-lg sm:text-xl font-extrabold text-white tracking-tight truncate">
            Rp {totalEarnings.toLocaleString('id-ID')}
          </p>
          <p className="relative z-10 text-[10px] sm:text-[11px] text-emerald-100 font-semibold mt-1 truncate">
            {completedCount} order selesai
          </p>
        </Link>
      </div>

      {/* Peringatan Saldo Kurang */}
      {!isBalanceSufficient && (
        <div className="bg-rose-50 border border-rose-200 p-4 rounded-2xl flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <Lock className="w-5 h-5 text-rose-600 shrink-0" />
            <p className="text-xs font-bold text-rose-800">
              Saldo deposit di bawah batas minimum (Rp {minBalance.toLocaleString('id-ID')}). Silakan Top-Up untuk mengambil order.
            </p>
          </div>
          <Link
            href="/driver/wallet"
            className="px-4 py-2 rounded-xl bg-rose-600 text-white text-xs font-extrabold shrink-0"
          >
            Top-Up
          </Link>
        </div>
      )}

      {/* PENGANTARAN AKTIF + STEPPER 3 TAHAP + PETA RUTE LIVE */}
      {myOrders.length > 0 && (
        <div className="bg-white p-5 sm:p-6 rounded-3xl border-2 border-orange-400 shadow-lg space-y-4">
          <div className="flex items-center justify-between gap-2">
            <h2 className="font-extrabold text-zinc-900 text-sm sm:text-base flex items-center gap-2">
              <Navigation className="w-4 h-4 text-orange-500" /> Pengantaran Aktif Kamu
            </h2>
            <span className="text-[11px] font-extrabold px-2.5 py-0.5 rounded-full bg-orange-100 text-orange-700">
              {myOrders.length} Aktif
            </span>
          </div>

          {myOrders.map((o) => {
            const subtotal = o.subtotal_amount || o.subtotal || 0;
            const isCod = o.payment_method?.toLowerCase() === 'cod';
            const normalizedStatus = o.status === 'picked_up' ? 'delivering' : o.status;
            const currentStepIdx = driverSteps.findIndex((s) => s.key === normalizedStatus);
            const isMapOpen = Boolean(openMaps[o.id]);

            const merchantMapLink =
              o.merchants?.latitude && o.merchants?.longitude
                ? `https://www.google.com/maps/dir/?api=1&destination=${o.merchants.latitude},${o.merchants.longitude}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    o.merchants?.address || o.merchants?.store_name || ''
                  )}`;

            const customerMapLink =
              o.delivery_lat && o.delivery_lng
                ? `https://www.google.com/maps/dir/?api=1&destination=${o.delivery_lat},${o.delivery_lng}`
                : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                    o.delivery_address || ''
                  )}`;

            return (
              <div
                key={o.id}
                className="bg-orange-50/60 p-4 sm:p-5 rounded-2xl border border-orange-200 space-y-4"
              >
                {/* Stepper 3 Langkah + Tombol Toggle Peta Live */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 bg-white p-3 rounded-2xl border border-orange-100">
                  <div className="grid grid-cols-3 gap-1.5 flex-1">
                    {driverSteps.map((step, idx) => {
                      const IconComp = step.icon;
                      const isDone = idx <= currentStepIdx;
                      const isCurrent = idx === currentStepIdx;
                      return (
                        <div
                          key={step.key}
                          className={`flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl text-[11px] transition ${
                            isCurrent
                              ? 'bg-gradient-to-r from-orange-500 to-amber-500 text-white font-extrabold shadow-xs'
                              : isDone
                              ? 'bg-emerald-50 text-emerald-700 font-bold'
                              : 'bg-zinc-50 text-zinc-400 font-semibold'
                          }`}
                        >
                          <IconComp className="w-3.5 h-3.5 shrink-0" />
                          <span className="truncate">{step.label}</span>
                        </div>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={() =>
                      setOpenMaps((prev) => ({ ...prev, [o.id]: !prev[o.id] }))
                    }
                    className="px-3 py-1.5 rounded-xl bg-zinc-950 hover:bg-orange-600 text-white text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0"
                  >
                    <span>{isMapOpen ? 'Tutup Peta' : 'Peta Rute Live'}</span>
                    {isMapOpen ? (
                      <ChevronUp className="w-3.5 h-3.5" />
                    ) : (
                      <ChevronDown className="w-3.5 h-3.5" />
                    )}
                  </button>
                </div>

                {/* Peta Rute Live 3 Titik (Kurir, Toko, Pembeli) */}
                {isMapOpen && (
                  <div className="rounded-2xl overflow-hidden border border-orange-200 bg-white shadow-xs">
                    <LiveDeliveryMap
                      merchantName={o.merchants?.store_name || 'Toko'}
                      merchantLat={o.merchants?.latitude}
                      merchantLng={o.merchants?.longitude}
                      customerLat={o.delivery_lat}
                      customerLng={o.delivery_lng}
                      driverLat={driver?.current_lat}
                      driverLng={driver?.current_lng}
                      status={o.status}
                    />
                  </div>
                )}

                {/* Titik Ambil & Titik Antar */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                  <div className="bg-white p-3.5 rounded-xl border border-orange-100 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-orange-600 flex items-center gap-1">
                      <Store className="w-3.5 h-3.5" /> 1. Titik Ambil (Toko)
                    </span>
                    <p className="font-extrabold text-zinc-900 text-sm">{o.merchants?.store_name}</p>
                    <p className="text-zinc-500">{o.merchants?.address}</p>
                    <a
                      href={merchantMapLink}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-orange-600 font-bold pt-1 hover:underline"
                    >
                      Navigasi Google Maps <ExternalLink className="w-3 h-3" />
                    </a>
                  </div>

                  <div className="bg-white p-3.5 rounded-xl border border-emerald-100 space-y-1">
                    <span className="text-[10px] font-extrabold uppercase text-emerald-600 flex items-center gap-1">
                      <MapPin className="w-3.5 h-3.5" /> 2. Titik Antar (Pembeli)
                    </span>
                    <p className="font-extrabold text-zinc-900 text-sm">{o.profiles?.full_name}</p>
                    <p className="text-zinc-500">{o.delivery_address}</p>
                    <div className="flex flex-wrap items-center gap-3 pt-1">
                      <a
                        href={customerMapLink}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 text-sky-600 font-bold hover:underline"
                      >
                        Navigasi Google Maps <ExternalLink className="w-3 h-3" />
                      </a>
                      {o.profiles?.phone && (
                        <a
                          href={`https://wa.me/${o.profiles.phone.replace(/^0/, '62')}`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                        >
                          <Phone className="w-3 h-3" /> Chat WA
                        </a>
                      )}
                    </div>
                  </div>
                </div>

                {/* Daftar Menu & Catatan */}
                <div className="text-xs text-zinc-700 bg-white px-3.5 py-2.5 rounded-xl border border-zinc-100 space-y-1">
                  <div>
                    <span className="font-bold text-zinc-500">Daftar Menu: </span>
                    {o.order_items
                      ?.map((i: any) => `${i.products?.name} (${i.quantity}x)`)
                      .join(', ')}
                  </div>
                  {o.notes && (
                    <div className="flex items-center gap-1 text-orange-700 font-semibold">
                      <FileText className="w-3.5 h-3.5 shrink-0" />
                      <span>Catatan: &ldquo;{o.notes}&rdquo;</span>
                    </div>
                  )}
                </div>

                {/* Panduan Uang */}
                <div className="bg-zinc-950 text-white p-4 rounded-2xl grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div>
                    <p className="text-zinc-400 text-[11px]">Bayar ke Toko (100% Menu)</p>
                    <p className="font-extrabold text-sm text-amber-400">
                      {isCod ? `Rp ${subtotal.toLocaleString('id-ID')}` : 'Rp 0 (Sudah Transfer)'}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400 text-[11px]">Tagih Tunai ke Pembeli</p>
                    <p className="font-extrabold text-sm text-emerald-400">
                      {isCod
                        ? `Rp ${o.total_amount.toLocaleString('id-ID')}`
                        : 'Rp 0 (Lunas Transfer)'}
                    </p>
                  </div>
                  <div>
                    <p className="text-zinc-400 text-[11px]">Ongkir Kamu</p>
                    <p className="font-extrabold text-sm text-white">
                      Rp {o.delivery_fee.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>

                {/* Tombol Aksi Tahapan */}
                {o.status === 'driver_assigned' && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(o, 'delivering')}
                    className="w-full py-3 bg-zinc-950 hover:bg-zinc-800 text-white text-xs sm:text-sm font-extrabold rounded-xl transition cursor-pointer"
                  >
                    Pesanan Sudah Diambil — Mulai Antar ke Pembeli
                  </button>
                )}

                {(o.status === 'picked_up' || o.status === 'delivering') && (
                  <button
                    type="button"
                    onClick={() => updateOrderStatus(o, 'completed')}
                    className="w-full py-3 bg-gradient-to-r from-emerald-500 to-teal-600 hover:opacity-95 text-white text-xs sm:text-sm font-extrabold rounded-xl flex items-center justify-center gap-1.5 shadow-lg shadow-emerald-500/25 transition cursor-pointer"
                  >
                    <CheckCircle2 className="w-4 h-4" /> Selesaikan Pengantaran
                  </button>
                )}
              </div>
            );
          })}
        </div>
      )}

      {/* Radar Orderan Masuk */}
      <div className="bg-white p-5 sm:p-6 rounded-3xl border border-orange-100 shadow-xs space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-zinc-900 text-sm sm:text-base flex items-center gap-2">
            <MapPin className="w-4 h-4 text-orange-500" /> Orderan Siap Antar ({availableOrders.length})
          </h2>
          <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
            Radar Live
          </span>
        </div>

        {!driver?.is_verified ? (
          <p className="text-xs text-amber-700 bg-amber-50 p-3.5 rounded-xl border border-amber-200 font-semibold">
            Akun kurir kamu masih menunggu persetujuan Admin.
          </p>
        ) : availableOrders.length === 0 ? (
          <p className="text-xs text-zinc-400 py-6 text-center">
            Belum ada orderan baru masuk saat ini.
          </p>
        ) : (
          <div className="space-y-3">
            {availableOrders.map((o) => {
              const commission = o.app_commission || 0;
              const payToMerchant = o.subtotal_amount || o.subtotal || 0;
              const isCod = o.payment_method?.toLowerCase() === 'cod';

              return (
                <div
                  key={o.id}
                  className="p-4 border border-zinc-200/80 hover:border-orange-300 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <p className="font-extrabold text-sm text-zinc-900">
                        {o.merchants?.store_name}
                      </p>
                      <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-zinc-900 text-white">
                        {!isCod ? 'Transfer' : 'COD Tunai'}
                      </span>
                    </div>
                    <p className="text-xs text-zinc-500">Tujuan: {o.delivery_address}</p>
                    <div className="flex flex-wrap gap-3 pt-1 text-xs">
                      <span className="font-extrabold text-emerald-600">
                        Ongkir: Rp {o.delivery_fee.toLocaleString('id-ID')}
                      </span>
                      {isCod && (
                        <span className="text-zinc-500">
                          Bayar Toko: <b>Rp {payToMerchant.toLocaleString('id-ID')}</b> • Potong Saldo:{' '}
                          <b>Rp {commission.toLocaleString('id-ID')}</b>
                        </span>
                      )}
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => takeOrder(o)}
                    disabled={!isBalanceSufficient}
                    className={`px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer ${
                      isBalanceSufficient
                        ? 'bg-gradient-to-r from-orange-500 to-amber-500 hover:from-orange-600 hover:to-amber-600 text-white shadow-md shadow-orange-500/20'
                        : 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                    }`}
                  >
                    {!isBalanceSufficient && <Lock className="w-3.5 h-3.5" />}
                    <span>Ambil Order</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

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