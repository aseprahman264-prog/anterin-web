'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  Store,
  Bike,
  ShoppingBag,
  CheckCircle2,
  RefreshCw,
  ArrowRight,
  Clock,
  Wallet,
  LayoutDashboard,
} from 'lucide-react';

interface PendingMerchant {
  id: string;
  store_name: string | null;
  name: string | null;
  created_at: string;
}

interface PendingDriver {
  id: string;
  full_name: string | null;
  name: string | null;
  vehicle_plate?: string | null;
  created_at: string;
}

async function queryOverviewPayload() {
  const [merchantsSettled, driversSettled, ordersSettled] = await Promise.allSettled([
    supabase
      .from('merchants')
      .select('id, store_name, name, is_verified, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('drivers')
      .select('id, full_name, name, vehicle_plate, is_verified, status, created_at')
      .order('created_at', { ascending: false }),
    supabase
      .from('orders')
      .select('id, status, app_fee, platform_fee, delivery_fee, total_amount'),
  ]);

  const merchants =
    merchantsSettled.status === 'fulfilled' && merchantsSettled.value.data
      ? merchantsSettled.value.data
      : [];
  const drivers =
    driversSettled.status === 'fulfilled' && driversSettled.value.data
      ? driversSettled.value.data
      : [];
  const orders =
    ordersSettled.status === 'fulfilled' && ordersSettled.value.data
      ? ordersSettled.value.data
      : [];

  const unverifiedMerchants = merchants.filter(
    (m) => m.is_verified === false || m.status === 'pending'
  );
  const unverifiedDrivers = drivers.filter(
    (d) => d.is_verified === false || d.status === 'pending'
  );

  const completed = orders.filter(
    (o) => o.status === 'completed' || o.status === 'delivered'
  );

  const commissionSum = completed.reduce((acc, item) => {
    const fee = Number(item.app_fee ?? item.platform_fee ?? 0);
    return acc + (Number.isFinite(fee) ? fee : 0);
  }, 0);

  return {
    stats: {
      totalMerchants: merchants.length,
      pendingMerchants: unverifiedMerchants.length,
      totalDrivers: drivers.length,
      pendingDrivers: unverifiedDrivers.length,
      totalOrders: orders.length,
      completedOrders: completed.length,
      platformCommission: commissionSum,
    },
    pendingMerchantList: unverifiedMerchants.slice(0, 5),
    pendingDriverList: unverifiedDrivers.slice(0, 5),
  };
}

export default function AdminOverviewClient() {
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const [stats, setStats] = useState({
    totalMerchants: 0,
    pendingMerchants: 0,
    totalDrivers: 0,
    pendingDrivers: 0,
    totalOrders: 0,
    completedOrders: 0,
    platformCommission: 0,
  });

  const [pendingMerchantList, setPendingMerchantList] = useState<PendingMerchant[]>([]);
  const [pendingDriverList, setPendingDriverList] = useState<PendingDriver[]>([]);

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 5000);

    const loadInitial = async () => {
      try {
        const result = await queryOverviewPayload();
        if (!isMounted) return;
        setStats(result.stats);
        setPendingMerchantList(result.pendingMerchantList);
        setPendingDriverList(result.pendingDriverList);
      } catch {
        // Tetap aman jika ada kolom yang belum terisi
      } finally {
        clearTimeout(safetyTimer);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadInitial();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  const handleManualRefresh = async () => {
    setRefreshing(true);
    try {
      const result = await queryOverviewPayload();
      setStats(result.stats);
      setPendingMerchantList(result.pendingMerchantList);
      setPendingDriverList(result.pendingDriverList);
    } catch {
      // Tetap aman
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* HEADER BANNER PUTIH BERSIH */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <LayoutDashboard
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
              <LayoutDashboard className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                ANTERiN • Control Overview
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Dashboard Operasional
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pantau pertumbuhan mitra penjual, kurir, dan transaksi aplikasi secara real-time.
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleManualRefresh()}
            disabled={refreshing}
            title="Muat Ulang Data"
            className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#008A15] border border-slate-200/90 hover:border-emerald-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
          >
            <RefreshCw
              className={`w-3.5 h-3.5 text-[#009E19] ${refreshing ? 'animate-spin' : ''}`}
            />
            <span>{refreshing ? 'Memuat...' : 'Muat Ulang'}</span>
          </button>
        </div>
      </div>

      {/* 4 KARTU STATISTIK UTAMA (WARNA SOLID KHAS BRAND) */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
        {/* KARTU 1: MITRA PENJUAL */}
        <Link
          href="/admin/merchants"
          className="group relative overflow-hidden rounded-2xl border border-[#B3001B] bg-[#CC001F] hover:bg-[#B3001B] shadow-sm shadow-[#CC001F]/25 p-4 transition-all"
        >
          <Store
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#A8001A] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#AD001A] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                Mitra Penjual
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#CC001F] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Store className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-16 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                {stats.totalMerchants}
              </p>
            )}
            <p className="text-[11px] font-semibold text-rose-50 mt-1">
              {stats.pendingMerchants} menunggu verifikasi
            </p>
          </div>
        </Link>

        {/* KARTU 2: MITRA KURIR */}
        <Link
          href="/admin/drivers"
          className="group relative overflow-hidden rounded-2xl border border-[#008A15] bg-[#009E19] hover:bg-[#008A15] shadow-sm shadow-[#009E19]/25 p-4 transition-all"
        >
          <Bike
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#008214] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#007D13] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                Mitra Kurir
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#009E19] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Bike className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-16 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                {stats.totalDrivers}
              </p>
            )}
            <p className="text-[11px] font-semibold text-emerald-50 mt-1">
              {stats.pendingDrivers} menunggu verifikasi
            </p>
          </div>
        </Link>

        {/* KARTU 3: TOTAL PESANAN */}
        <Link
          href="/admin/orders"
          className="group relative overflow-hidden rounded-2xl border border-[#0266A3] bg-[#0277BD] hover:bg-[#0266A3] shadow-sm shadow-[#0277BD]/25 p-4 transition-all"
        >
          <ShoppingBag
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#015A8F] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#015D94] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0277BD]" />
                Total Pesanan
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#0277BD] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <ShoppingBag className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-16 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                {stats.totalOrders}
              </p>
            )}
            <p className="text-[11px] font-semibold text-sky-50 mt-1">
              {stats.completedOrders} selesai diantar
            </p>
          </div>
        </Link>

        {/* KARTU 4: KOMISI APLIKASI */}
        <Link
          href="/admin/finance"
          className="group relative overflow-hidden rounded-2xl border border-[#0A756B] bg-[#0D8A7E] hover:bg-[#0A756B] shadow-sm shadow-[#0D8A7E]/25 p-4 transition-all"
        >
          <Wallet
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#096B62] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#0B7369] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D8A7E]" />
                Komisi Aplikasi
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#0D8A7E] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <Wallet className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-28 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                Rp {stats.platformCommission.toLocaleString('id-ID')}
              </p>
            )}
            <p className="inline-flex items-center gap-1 text-[11px] font-semibold text-teal-50 mt-1">
              <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              <span>Pendapatan bersih platform</span>
            </p>
          </div>
        </Link>
      </div>

      {/* 2 PANEL ANTRIAN VERIFIKASI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        {/* TOKO MENUNGGU PERSETUJUAN */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#CC001F] text-white shadow-xs flex items-center justify-center">
                <Store className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs sm:text-sm font-extrabold text-slate-800">
                  Toko Menunggu Persetujuan
                </h2>
                <p className="text-[10px] text-slate-400 font-medium">
                  Verifikasi pendaftaran mitra UMKM baru
                </p>
              </div>
            </div>

            <Link
              href="/admin/merchants"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-rose-50 hover:bg-rose-100 text-[#CC001F] text-[11px] font-extrabold transition"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center pt-3.5">
            {loading ? (
              <div className="space-y-2.5 py-2">
                <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
              </div>
            ) : pendingMerchantList.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium text-center py-8">
                Semua pendaftar toko sudah diverifikasi.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingMerchantList.map((merchant) => (
                  <div
                    key={merchant.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-800 truncate">
                        {merchant.store_name || merchant.name || 'Mitra Toko Baru'}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>
                          {new Date(merchant.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </p>
                    </div>

                    <Link
                      href="/admin/merchants"
                      className="px-3 py-1.5 rounded-xl bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200/80 hover:border-[#CC001F] text-[11px] font-extrabold transition shrink-0"
                    >
                      Tinjau
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* KURIR MENUNGGU PERSETUJUAN */}
        <div className="bg-white rounded-2xl border border-slate-200/90 p-5 shadow-2xs flex flex-col">
          <div className="flex items-center justify-between pb-3.5 border-b border-slate-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#009E19] text-white shadow-xs flex items-center justify-center">
                <Bike className="w-4 h-4" />
              </span>
              <div>
                <h2 className="text-xs sm:text-sm font-extrabold text-slate-800">
                  Kurir Menunggu Persetujuan
                </h2>
                <p className="text-[10px] text-slate-400 font-medium">
                  Verifikasi kelengkapan armada pengemudi
                </p>
              </div>
            </div>

            <Link
              href="/admin/drivers"
              className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 hover:bg-emerald-100 text-[#008A15] text-[11px] font-extrabold transition"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center pt-3.5">
            {loading ? (
              <div className="space-y-2.5 py-2">
                <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
                <div className="h-10 bg-slate-100 rounded-xl animate-pulse" />
              </div>
            ) : pendingDriverList.length === 0 ? (
              <p className="text-xs text-slate-400 font-medium text-center py-8">
                Semua pendaftar kurir sudah diverifikasi.
              </p>
            ) : (
              <div className="divide-y divide-slate-100">
                {pendingDriverList.map((driver) => (
                  <div
                    key={driver.id}
                    className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-slate-800 truncate">
                        {driver.full_name || driver.name || 'Calon Kurir Baru'}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-slate-400 mt-0.5">
                        <Clock className="w-3 h-3" />
                        <span>
                          {driver.vehicle_plate ? `${driver.vehicle_plate} • ` : ''}
                          {new Date(driver.created_at).toLocaleDateString('id-ID', {
                            day: 'numeric',
                            month: 'short',
                            year: 'numeric',
                          })}
                        </span>
                      </p>
                    </div>

                    <Link
                      href="/admin/drivers"
                      className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-[#009E19] text-[#008A15] hover:text-white border border-emerald-200/80 hover:border-[#009E19] text-[11px] font-extrabold transition shrink-0"
                    >
                      Tinjau
                    </Link>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}