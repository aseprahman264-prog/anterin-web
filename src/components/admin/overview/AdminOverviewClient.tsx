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
    <div className="space-y-6">
      {/* HEADER BANNER CERAH */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 p-6 sm:p-7 relative overflow-hidden shadow-xs">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="absolute -right-12 -top-12 w-44 h-44 rounded-full bg-[#E60023]/[0.04] pointer-events-none" />
        <div className="absolute right-24 -bottom-16 w-40 h-40 rounded-full bg-[#2ECC71]/[0.06] pointer-events-none" />

        <div className="flex items-start sm:items-center justify-between gap-4 relative z-10">
          <div>
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-[#2ECC71]/15 text-emerald-700 text-[10px] font-extrabold uppercase tracking-wider mb-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71]" />
              <span>ANTERiN • Control Overview</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F] tracking-tight">
              Dashboard Operasional
            </h1>
            <p className="text-xs text-zinc-500 mt-1">
              Pantau pertumbuhan mitra penjual, kurir, dan transaksi aplikasi secara real-time.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void handleManualRefresh()}
            disabled={refreshing}
            title="Muat Ulang Data"
            className="w-10 h-10 rounded-2xl bg-zinc-50 hover:bg-[#FFF5F6] text-zinc-600 hover:text-[#E60023] border border-zinc-200/90 flex items-center justify-center transition shrink-0 cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${refreshing ? 'animate-spin text-[#E60023]' : ''}`} />
          </button>
        </div>
      </div>

      {/* 4 KARTU STATISTIK UTAMA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* KARTU 1: MITRA PENJUAL */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-xs hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Mitra Penjual</span>
            <span className="w-10 h-10 rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
              <Store className="w-5 h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-8 w-16 bg-zinc-100 rounded-xl animate-pulse mt-3" />
          ) : (
            <p className="text-2xl font-extrabold text-[#1F1F1F] mt-3">{stats.totalMerchants}</p>
          )}
          <p className="text-[11px] font-bold text-[#E60023] mt-1">
            {stats.pendingMerchants} menunggu verifikasi
          </p>
        </div>

        {/* KARTU 2: MITRA KURIR */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-xs hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Mitra Kurir</span>
            <span className="w-10 h-10 rounded-2xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
              <Bike className="w-5 h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-8 w-16 bg-zinc-100 rounded-xl animate-pulse mt-3" />
          ) : (
            <p className="text-2xl font-extrabold text-[#1F1F1F] mt-3">{stats.totalDrivers}</p>
          )}
          <p className="text-[11px] font-bold text-emerald-600 mt-1">
            {stats.pendingDrivers} menunggu verifikasi
          </p>
        </div>

        {/* KARTU 3: TOTAL PESANAN */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-xs hover:shadow-md transition relative overflow-hidden">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-500">Total Pesanan</span>
            <span className="w-10 h-10 rounded-2xl bg-zinc-100 text-[#1F1F1F] flex items-center justify-center">
              <ShoppingBag className="w-5 h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-8 w-16 bg-zinc-100 rounded-xl animate-pulse mt-3" />
          ) : (
            <p className="text-2xl font-extrabold text-[#1F1F1F] mt-3">{stats.totalOrders}</p>
          )}
          <p className="text-[11px] font-semibold text-zinc-500 mt-1">
            {stats.completedOrders} selesai diantar
          </p>
        </div>

        {/* KARTU 4: KOMISI APLIKASI */}
        <div className="bg-gradient-to-br from-white via-white to-emerald-50/70 rounded-3xl border border-[#2ECC71]/35 p-5 shadow-xs hover:shadow-md transition relative overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-1 bg-gradient-to-r from-[#2ECC71] to-emerald-400" />
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-zinc-600">Komisi Aplikasi</span>
            <span className="w-10 h-10 rounded-2xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
              <Wallet className="w-5 h-5" />
            </span>
          </div>
          {loading ? (
            <div className="h-8 w-28 bg-emerald-100/60 rounded-xl animate-pulse mt-3" />
          ) : (
            <p className="text-2xl font-extrabold text-[#1F1F1F] mt-3">
              Rp {stats.platformCommission.toLocaleString('id-ID')}
            </p>
          )}
          <p className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-600 mt-1">
            <CheckCircle2 className="w-3.5 h-3.5" />
            <span>Pendapatan bersih platform</span>
          </p>
        </div>
      </div>

      {/* 2 PANEL ANTRIAN VERIFIKASI */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        {/* TOKO MENUNGGU PERSETUJUAN */}
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
                <Store className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">Toko Menunggu Persetujuan</h2>
            </div>

            <Link
              href="/admin/merchants"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#E60023] hover:underline"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center pt-4">
            {loading ? (
              <div className="space-y-3 py-2">
                <div className="h-10 bg-zinc-100 rounded-xl animate-pulse" />
                <div className="h-10 bg-zinc-100 rounded-xl animate-pulse" />
              </div>
            ) : pendingMerchantList.length === 0 ? (
              <p className="text-xs text-zinc-400 font-medium text-center py-8">
                Semua pendaftar toko sudah diverifikasi.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {pendingMerchantList.map((merchant) => (
                  <div
                    key={merchant.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                        {merchant.store_name || merchant.name || 'Mitra Toko Baru'}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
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
                      className="px-3 py-1.5 rounded-xl bg-[#E60023]/10 hover:bg-[#E60023] text-[#E60023] hover:text-white text-[11px] font-extrabold transition shrink-0"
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
        <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 sm:p-6 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-4 border-b border-zinc-100">
            <div className="flex items-center gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center">
                <Bike className="w-4 h-4" />
              </span>
              <h2 className="text-sm font-extrabold text-[#1F1F1F]">Kurir Menunggu Persetujuan</h2>
            </div>

            <Link
              href="/admin/drivers"
              className="inline-flex items-center gap-1 text-xs font-extrabold text-[#2ECC71] hover:underline"
            >
              <span>Kelola Semua</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="flex-1 flex flex-col justify-center pt-4">
            {loading ? (
              <div className="space-y-3 py-2">
                <div className="h-10 bg-zinc-100 rounded-xl animate-pulse" />
                <div className="h-10 bg-zinc-100 rounded-xl animate-pulse" />
              </div>
            ) : pendingDriverList.length === 0 ? (
              <p className="text-xs text-zinc-400 font-medium text-center py-8">
                Semua pendaftar kurir sudah diverifikasi.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100">
                {pendingDriverList.map((driver) => (
                  <div
                    key={driver.id}
                    className="py-3 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
                  >
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                        {driver.full_name || driver.name || 'Calon Kurir Baru'}
                      </p>
                      <p className="inline-flex items-center gap-1 text-[11px] text-zinc-400 mt-0.5">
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
                      className="px-3 py-1.5 rounded-xl bg-[#2ECC71]/15 hover:bg-[#2ECC71] text-emerald-700 hover:text-white text-[11px] font-extrabold transition shrink-0"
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