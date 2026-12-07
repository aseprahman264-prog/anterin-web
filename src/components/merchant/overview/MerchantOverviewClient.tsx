'use client';

import { useEffect, useState, useCallback } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  TrendingUp,
  BellRing,
  CheckCircle2,
  Package,
  PlusCircle,
  Store,
  ChevronRight,
  Navigation,
  ShoppingBag,
  Clock,
  SlidersHorizontal,
  MapPin,
  RefreshCw,
} from 'lucide-react';

interface MerchantData {
  id: string;
  store_name: string;
  logo_url?: string | null;
  address?: string | null;
  is_open?: boolean | null;
}

interface OrderItemSummary {
  quantity: number;
  unit_price: number;
  products?: {
    id: string;
    name: string;
    image_url?: string | null;
  } | null;
}

interface OrderSummary {
  id: string;
  status: string;
  subtotal_amount?: number | null;
  subtotal?: number | null;
  created_at: string;
  profiles?: { full_name?: string | null } | null;
  order_items?: OrderItemSummary[] | null;
}

export default function MerchantOverviewClient() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [merchant, setMerchant] = useState<MerchantData | null>(null);
  const [orders, setOrders] = useState<OrderSummary[]>([]);
  const [productsCount, setProductsCount] = useState(0);

  const loadMerchantOverview = useCallback(async () => {
    const {
      data: { session },
    } = await supabase.auth.getSession();

    const user = session?.user;
    if (!user) return;

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, store_name, logo_url, address, is_open')
      .eq('owner_id', user.id)
      .maybeSingle();

    if (!mData) return;

    setMerchant(mData as MerchantData);

    const [ordersRes, productsRes] = await Promise.all([
      supabase
        .from('orders')
        .select(
          'id, status, subtotal_amount, subtotal, created_at, profiles(full_name), order_items(quantity, unit_price, products(id, name, image_url))'
        )
        .eq('merchant_id', mData.id)
        .order('created_at', { ascending: false }),
      supabase
        .from('products')
        .select('id', { count: 'exact', head: true })
        .eq('merchant_id', mData.id),
    ]);

    if (ordersRes.data) setOrders(ordersRes.data as unknown as OrderSummary[]);
    setProductsCount(productsRes.count || 0);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 5000);

    const runInitial = async () => {
      try {
        await loadMerchantOverview();
      } catch {
        // Tetap aman
      } finally {
        clearTimeout(safetyTimer);
        if (isMounted) setLoading(false);
      }
    };

    void runInitial();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [loadMerchantOverview]);

  // Realtime jika ada pesanan baru masuk
  useEffect(() => {
    if (!merchant?.id) return;

    const channel = supabase
      .channel(`merchant-dashboard-${merchant.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchant.id}`,
        },
        () => {
          void loadMerchantOverview();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchant?.id, loadMerchantOverview]);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      await loadMerchantOverview();
    } finally {
      setRefreshing(false);
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'pending_merchant').length;
  const activeCount = orders.filter((o) =>
    ['finding_driver', 'driver_assigned', 'picked_up', 'delivering'].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const completedCount = completedOrders.length;

  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + (o.subtotal_amount ?? o.subtotal ?? 0),
    0
  );

  const productSalesMap: Record<
    string,
    { name: string; image_url?: string | null; qty: number; revenue: number }
  > = {};

  completedOrders.forEach((o) => {
    o.order_items?.forEach((item) => {
      const pid = item.products?.id || item.products?.name;
      if (!pid) return;
      if (!productSalesMap[pid]) {
        productSalesMap[pid] = {
          name: item.products?.name || 'Menu',
          image_url: item.products?.image_url,
          qty: 0,
          revenue: 0,
        };
      }
      productSalesMap[pid].qty += item.quantity || 1;
      productSalesMap[pid].revenue += (item.unit_price || 0) * (item.quantity || 1);
    });
  });

  const topProducts = Object.values(productSalesMap)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 4);

  const recentOrders = orders.slice(0, 4);
  const isStoreOpen = merchant?.is_open ?? true;

  const getStatusBadge = (status: string) => {
    switch (status) {
      case 'pending_merchant':
        return { text: 'Order Baru', cls: 'bg-[#FFF5F6] text-[#E60023] border border-rose-200' };
      case 'finding_driver':
        return { text: 'Cari Kurir', cls: 'bg-amber-50 text-amber-800 border border-amber-200' };
      case 'driver_assigned':
      case 'picked_up':
      case 'delivering':
        return { text: 'Diantar', cls: 'bg-sky-50 text-sky-800 border border-sky-200' };
      case 'completed':
        return {
          text: 'Selesai',
          cls: 'bg-emerald-50 text-emerald-800 border border-emerald-200',
        };
      case 'cancelled':
        return { text: 'Batal', cls: 'bg-rose-100 text-rose-700 border border-rose-200' };
      default:
        return { text: status, cls: 'bg-zinc-100 text-zinc-700' };
    }
  };

  return (
    <div className="space-y-4 sm:space-y-6">
      {/* HEADER BANNER TOKO CERAH (Dominan Hijau + Aksen Merah ANTERiN) */}
      <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 p-4 sm:p-7 relative overflow-hidden shadow-xs">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#2ECC71] via-[#2ECC71] to-[#E60023]" />
        <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#2ECC71]/[0.06] pointer-events-none" />
        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-[#E60023]/[0.05] pointer-events-none" />

        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 sm:gap-4 relative z-10">
          <div className="flex items-center gap-3 sm:gap-4 min-w-0">
            {merchant?.logo_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={merchant.logo_url}
                alt={merchant.store_name}
                className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl object-cover border border-zinc-200 bg-white shrink-0 shadow-2xs"
              />
            ) : (
              <div className="w-12 h-12 sm:w-16 sm:h-16 rounded-2xl bg-[#2ECC71] text-white flex items-center justify-center shrink-0 shadow-2xs">
                <Store className="w-6 h-6 sm:w-7 sm:h-7" />
              </div>
            )}

            <div className="min-w-0 flex-1">
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-[#2ECC71]/15 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider mb-1">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isStoreOpen ? 'bg-[#2ECC71]' : 'bg-[#E60023]'
                  }`}
                />
                <span>
                  <span className="text-[#E60023]">ANTERiN</span> •{' '}
                  {isStoreOpen ? 'Toko Buka' : 'Toko Tutup'}
                </span>
              </div>

              {loading ? (
                <div className="h-6 w-40 bg-zinc-100 rounded-xl animate-pulse" />
              ) : (
                <h1 className="text-base sm:text-2xl font-extrabold text-[#1F1F1F] tracking-tight truncate">
                  {merchant?.store_name || 'Toko Mitra'}
                </h1>
              )}

              <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 flex items-start gap-1">
                <MapPin className="w-3.5 h-3.5 text-[#E60023] shrink-0 mt-0.5" />
                <span className="line-clamp-1 sm:line-clamp-2">
                  {merchant?.address ||
                    'Pantau penjualan, pesanan masuk, dan etalase menu tokomu secara real-time.'}
                </span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 shrink-0">
            <Link
              href="/merchant/profile"
              className="flex-1 sm:flex-initial text-center px-3.5 py-2 rounded-xl sm:rounded-2xl bg-emerald-50 hover:bg-emerald-100 text-xs font-extrabold text-emerald-800 border border-emerald-200 transition"
            >
              Edit Profil Toko
            </Link>

            <button
              type="button"
              onClick={() => void handleManualRefresh()}
              disabled={refreshing}
              title="Muat Ulang Data"
              className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-zinc-50 hover:bg-[#FFF5F6] text-zinc-600 hover:text-[#E60023] border border-zinc-200/90 flex items-center justify-center transition shrink-0 cursor-pointer"
            >
              <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#E60023]' : ''}`} />
            </button>
          </div>
        </div>
      </div>

      {/* BANNER NOTIFIKASI ORDER BARU (AKSEN MERAH ANTERiN) */}
      {!loading && pendingCount > 0 && (
        <Link
          href="/merchant/orders"
          className="flex items-center justify-between gap-3 p-3.5 sm:p-4 rounded-2xl bg-[#FFF5F6] border border-[#E60023]/30 text-[#1F1F1F] shadow-2xs hover:bg-rose-50 transition"
        >
          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E60023] text-white flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4 sm:w-5 sm:h-5 animate-bounce" />
            </span>
            <div className="min-w-0">
              <p className="text-xs sm:text-sm font-extrabold text-[#E60023] truncate">
                {pendingCount} Pesanan Baru Menunggu Konfirmasi!
              </p>
              <p className="text-[11px] font-semibold text-zinc-600 truncate">
                Ketuk untuk segera menerima pesanan dan memanggil kurir.
              </p>
            </div>
          </div>
          <ChevronRight className="w-5 h-5 shrink-0 text-[#E60023]" />
        </Link>
      )}

      {/* 4 KARTU STATISTIK UTAMA (2x2 di HP, 4 kolom di Desktop) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-4">
        {/* KARTU 1: TOTAL OMZET (Dominan Hijau) */}
        <div className="bg-gradient-to-br from-white via-white to-emerald-50/70 rounded-2xl sm:rounded-3xl border border-[#2ECC71]/35 p-3.5 sm:p-5 shadow-xs hover:shadow-md transition relative overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-[#2ECC71] to-emerald-400" />
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold text-zinc-600 truncate">
              Total Omzet
            </span>
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
              <TrendingUp className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-7 w-24 bg-emerald-100/60 rounded-xl animate-pulse mt-2.5" />
          ) : (
            <p className="text-base sm:text-2xl font-extrabold text-[#1F1F1F] mt-2 sm:mt-3 truncate">
              Rp {totalRevenue.toLocaleString('id-ID')}
            </p>
          )}
          <p className="inline-flex items-center gap-1 text-[10px] sm:text-[11px] font-bold text-emerald-600 mt-1 truncate max-w-full">
            <CheckCircle2 className="w-3 h-3 sm:w-3.5 sm:h-3.5 shrink-0" />
            <span className="truncate">100% pendapatan menu</span>
          </p>
        </div>

        {/* KARTU 2: ORDER SELESAI (Hijau) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 p-3.5 sm:p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold text-zinc-500 truncate">
              Order Selesai
            </span>
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
              <CheckCircle2 className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-7 w-14 bg-zinc-100 rounded-xl animate-pulse mt-2.5" />
          ) : (
            <p className="text-base sm:text-2xl font-extrabold text-[#1F1F1F] mt-2 sm:mt-3">
              {completedCount}
            </p>
          )}
          <p className="text-[10px] sm:text-[11px] font-bold text-emerald-600 mt-1 truncate">
            Transaksi sukses
          </p>
        </div>

        {/* KARTU 3: SEDANG DIPROSES (Aksen Merah ANTERiN) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 p-3.5 sm:p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold text-zinc-500 truncate">
              Sedang Diproses
            </span>
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-7 w-14 bg-zinc-100 rounded-xl animate-pulse mt-2.5" />
          ) : (
            <p className="text-base sm:text-2xl font-extrabold text-[#1F1F1F] mt-2 sm:mt-3">
              {pendingCount + activeCount}
            </p>
          )}
          <p className="text-[10px] sm:text-[11px] font-bold text-[#E60023] mt-1 truncate">
            {pendingCount} baru • {activeCount} jalan
          </p>
        </div>

        {/* KARTU 4: TOTAL MENU (Hitam/Netral + Aksen Merah) */}
        <div className="bg-white rounded-2xl sm:rounded-3xl border border-zinc-200/80 p-3.5 sm:p-5 shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between gap-1.5">
            <span className="text-[11px] sm:text-xs font-bold text-zinc-500 truncate">
              Total Menu
            </span>
            <span className="w-8 h-8 sm:w-10 sm:h-10 rounded-xl sm:rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
              <Package className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-7 w-14 bg-zinc-100 rounded-xl animate-pulse mt-2.5" />
          ) : (
            <p className="text-base sm:text-2xl font-extrabold text-[#1F1F1F] mt-2 sm:mt-3">
              {productsCount}
            </p>
          )}
          <p className="text-[10px] sm:text-[11px] font-semibold text-zinc-500 mt-1 truncate">
            Item di etalase
          </p>
        </div>
      </div>

      {/* AKSI CEPAT 3 KOLOM */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5 sm:gap-3">
        <Link
          href="/merchant/orders"
          className="bg-white hover:bg-[#FFF5F6]/50 p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 flex items-center justify-between transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
              <BellRing className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1F1F1F]">Kelola Pesanan</p>
              <p className="text-[11px] text-zinc-500">Terima & lacak kurir</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#E60023]" />
        </Link>

        <Link
          href="/merchant/products/new"
          className="bg-white hover:bg-emerald-50/50 p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 flex items-center justify-between transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
              <PlusCircle className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1F1F1F]">Tambah Menu Baru</p>
              <p className="text-[11px] text-zinc-500">Upload produk ke toko</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-[#2ECC71]" />
        </Link>

        <Link
          href="/merchant/settings"
          className="bg-white hover:bg-zinc-50 p-3.5 sm:p-4 rounded-2xl border border-zinc-200/80 flex items-center justify-between transition shadow-2xs"
        >
          <div className="flex items-center gap-3">
            <span className="w-9 h-9 sm:w-10 sm:h-10 rounded-xl bg-zinc-100 text-[#1F1F1F] flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-4 h-4 sm:w-5 sm:h-5" />
            </span>
            <div>
              <p className="text-xs font-extrabold text-[#1F1F1F]">Pengaturan Toko</p>
              <p className="text-[11px] text-zinc-500">Banner, promo & ongkir</p>
            </div>
          </div>
          <ChevronRight className="w-4 h-4 text-zinc-400" />
        </Link>
      </div>

      {/* GRID BAWAH: PESANAN TERBARU + MENU TERLARIS */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 sm:gap-5">
        <div className="lg:col-span-7 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-3.5 sm:space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="text-sm font-extrabold text-[#1F1F1F] flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
                <ShoppingBag className="w-3.5 h-3.5" />
              </span>
              <span>Pesanan Terbaru</span>
            </h2>
            <Link
              href="/merchant/orders"
              className="text-xs font-extrabold text-[#E60023] hover:underline flex items-center gap-0.5"
            >
              <span>Lihat Semua</span>
              <ChevronRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 py-2">
              <div className="h-12 bg-zinc-100 rounded-2xl animate-pulse" />
              <div className="h-12 bg-zinc-100 rounded-2xl animate-pulse" />
            </div>
          ) : recentOrders.length === 0 ? (
            <p className="text-xs text-zinc-400 font-medium text-center py-8">
              Belum ada pesanan masuk.
            </p>
          ) : (
            <div className="space-y-2.5">
              {recentOrders.map((o) => {
                const badge = getStatusBadge(o.status);
                const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
                return (
                  <Link
                    key={o.id}
                    href="/merchant/orders"
                    className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-zinc-50/80 hover:bg-zinc-100/80 border border-zinc-200/70 transition"
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                          {o.profiles?.full_name || 'Pelanggan'}
                        </p>
                        <span className="text-[10px] text-zinc-400 flex items-center gap-0.5 shrink-0">
                          <Clock className="w-2.5 h-2.5" />
                          {new Date(o.created_at).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                      <p className="text-[11px] text-zinc-600 truncate mt-0.5">
                        {o.order_items
                          ?.map((i) => `${i.products?.name} (${i.quantity}x)`)
                          .join(', ')}
                      </p>
                    </div>

                    <div className="text-right shrink-0 space-y-1">
                      <span
                        className={`inline-block text-[10px] font-extrabold px-2 py-0.5 rounded-full ${badge.cls}`}
                      >
                        {badge.text}
                      </span>
                      <p className="text-xs font-extrabold text-[#1F1F1F]">
                        Rp {subtotal.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          )}
        </div>

        <div className="lg:col-span-5 bg-white p-4 sm:p-6 rounded-2xl sm:rounded-3xl border border-zinc-200/80 shadow-xs space-y-3.5 sm:space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-zinc-100">
            <h2 className="text-sm font-extrabold text-[#1F1F1F] flex items-center gap-2">
              <span className="w-7 h-7 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
                <TrendingUp className="w-3.5 h-3.5" />
              </span>
              <span>Menu Terlaris</span>
            </h2>
            <Link
              href="/merchant/products"
              className="text-xs font-extrabold text-[#2ECC71] hover:underline"
            >
              Katalog
            </Link>
          </div>

          {loading ? (
            <div className="space-y-3 py-2">
              <div className="h-12 bg-zinc-100 rounded-2xl animate-pulse" />
              <div className="h-12 bg-zinc-100 rounded-2xl animate-pulse" />
            </div>
          ) : topProducts.length === 0 ? (
            <p className="text-xs text-zinc-400 font-medium text-center py-8">
              Belum ada data penjualan menu.
            </p>
          ) : (
            <div className="space-y-2.5">
              {topProducts.map((item, idx) => (
                <div
                  key={idx}
                  className="flex items-center justify-between gap-2.5 p-2.5 rounded-2xl bg-zinc-50/80 border border-zinc-200/70"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <span
                      className={`w-6 h-6 rounded-lg text-white text-[11px] font-extrabold flex items-center justify-center shrink-0 ${
                        idx === 0 ? 'bg-[#E60023]' : 'bg-[#1F1F1F]'
                      }`}
                    >
                      #{idx + 1}
                    </span>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1F1F1F] truncate">{item.name}</p>
                      <p className="text-[10px] text-zinc-500">
                        Rp {item.revenue.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-xl bg-emerald-100 text-emerald-800 text-[11px] font-extrabold shrink-0">
                    {item.qty} terjual
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}