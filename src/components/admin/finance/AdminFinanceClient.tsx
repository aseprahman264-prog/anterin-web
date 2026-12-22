'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Wallet,
  TrendingUp,
  ShoppingBag,
  Download,
  RefreshCw,
  Calendar,
  ArrowDownLeft,
  CheckCircle2,
} from 'lucide-react';

type PeriodFilter = 'today' | '7d' | '30d' | 'all';

interface DailyCashflowRow {
  dateKey: string;
  displayDate: string;
  completedOrdersCount: number;
  grossOrderValue: number;
  appCommissionTotal: number;
  approvedTopupCount: number;
  approvedTopupAmount: number;
}

interface RawOrderFinance {
  id: string;
  status: string;
  total_amount: number | null;
  app_commission: number | null;
  created_at: string;
}

interface RawTopupFinance {
  id: string;
  status: string;
  amount: number;
  created_at: string;
}

export default function AdminFinanceClient() {
  const [period, setPeriod] = useState<PeriodFilter>('30d');
  const [orders, setOrders] = useState<RawOrderFinance[]>([]);
  const [topups, setTopups] = useState<RawTopupFinance[]>([]);
  const [loading, setLoading] = useState(true);

  const loadFinanceData = async () => {
    const [oRes, tRes] = await Promise.all([
      supabase
        .from('orders')
        .select('id, status, total_amount, app_commission, created_at')
        .eq('status', 'completed')
        .order('created_at', { ascending: false }),
      supabase
        .from('wallet_topups')
        .select('id, status, amount, created_at')
        .eq('status', 'approved')
        .order('created_at', { ascending: false }),
    ]);

    return {
      ordersData: (oRes.data as RawOrderFinance[]) || [],
      topupsData: (tRes.data as RawTopupFinance[]) || [],
    };
  };

  useEffect(() => {
    let isMounted = true;

    loadFinanceData().then((res) => {
      if (!isMounted) return;
      setOrders(res.ordersData);
      setTopups(res.topupsData);
      setLoading(false);
    });

    return () => {
      isMounted = false;
    };
  }, []);

  const handleManualRefresh = async () => {
    setLoading(true);
    const res = await loadFinanceData();
    setOrders(res.ordersData);
    setTopups(res.topupsData);
    setLoading(false);
  };

  const isWithinPeriod = (isoString: string) => {
    if (period === 'all') return true;
    const itemDate = new Date(isoString);
    const now = new Date();

    if (period === 'today') {
      return (
        itemDate.getFullYear() === now.getFullYear() &&
        itemDate.getMonth() === now.getMonth() &&
        itemDate.getDate() === now.getDate()
      );
    }

    const days = period === '7d' ? 7 : 30;
    const cutoff = new Date();
    cutoff.setDate(now.getDate() - days);
    return itemDate >= cutoff;
  };

  const filteredOrders = orders.filter((o) => isWithinPeriod(o.created_at));
  const filteredTopups = topups.filter((t) => isWithinPeriod(t.created_at));

  const totalGrossValue = filteredOrders.reduce((sum, o) => sum + (o.total_amount || 0), 0);
  const totalCommission = filteredOrders.reduce((sum, o) => sum + (o.app_commission || 0), 0);
  const totalTopupCashIn = filteredTopups.reduce((sum, t) => sum + (t.amount || 0), 0);

  // Kelompokkan arus kas per tanggal (YYYY-MM-DD)
  const dailyMap = new Map<string, DailyCashflowRow>();

  const getOrCreateRow = (isoDate: string): DailyCashflowRow => {
    const d = new Date(isoDate);
    const yyyy = d.getFullYear();
    const mm = String(d.getMonth() + 1).padStart(2, '0');
    const dd = String(d.getDate()).padStart(2, '0');
    const dateKey = `${yyyy}-${mm}-${dd}`;

    if (!dailyMap.has(dateKey)) {
      dailyMap.set(dateKey, {
        dateKey,
        displayDate: d.toLocaleDateString('id-ID', {
          weekday: 'short',
          day: 'numeric',
          month: 'short',
          year: 'numeric',
        }),
        completedOrdersCount: 0,
        grossOrderValue: 0,
        appCommissionTotal: 0,
        approvedTopupCount: 0,
        approvedTopupAmount: 0,
      });
    }
    return dailyMap.get(dateKey)!;
  };

  filteredOrders.forEach((o) => {
    const row = getOrCreateRow(o.created_at);
    row.completedOrdersCount += 1;
    row.grossOrderValue += o.total_amount || 0;
    row.appCommissionTotal += o.app_commission || 0;
  });

  filteredTopups.forEach((t) => {
    const row = getOrCreateRow(t.created_at);
    row.approvedTopupCount += 1;
    row.approvedTopupAmount += t.amount || 0;
  });

  const dailyRows = Array.from(dailyMap.values()).sort((a, b) =>
    b.dateKey.localeCompare(a.dateKey)
  );

  const handleExportCSV = () => {
    const headers = [
      'Tanggal',
      'Pesanan Selesai',
      'Total Omzet (Rp)',
      'Komisi Platform (Rp)',
      'Jumlah Top-Up Disetujui',
      'Kas Masuk Top-Up Kurir (Rp)',
    ];

    const rows = dailyRows.map((r) => [
      `"${r.displayDate}"`,
      r.completedOrdersCount,
      r.grossOrderValue,
      r.appCommissionTotal,
      r.approvedTopupCount,
      r.approvedTopupAmount,
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [headers.join(','), ...rows.map((e) => e.join(','))].join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `laporan-keuangan-anterin-${period}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="space-y-4">
      {/* HEADER BANNER PUTIH BERSIH */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <Wallet
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-teal-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#0D8A7E] text-white shadow-sm shadow-[#0D8A7E]/25 flex items-center justify-center shrink-0">
              <Wallet className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-teal-50 text-[#0B7369] border-teal-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0D8A7E]" />
                ANTERiN • Keuangan &amp; Arus Kas
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Laporan Keuangan &amp; Arus Kas
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Rekap kas masuk Top-Up deposit kurir, pendapatan komisi platform, dan ekspor pembukuan.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-start sm:self-center shrink-0">
            <button
              type="button"
              onClick={handleExportCSV}
              disabled={dailyRows.length === 0}
              className="px-3.5 py-1.5 rounded-full bg-[#009E19] hover:bg-[#008A15] disabled:opacity-40 text-white text-[11px] font-extrabold flex items-center gap-1.5 shadow-xs transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export CSV</span>
            </button>

            <button
              type="button"
              onClick={handleManualRefresh}
              disabled={loading}
              title="Muat Ulang Keuangan"
              className="inline-flex items-center gap-1.5 bg-slate-50 hover:bg-teal-50 text-slate-700 hover:text-[#0B7369] border border-slate-200/90 hover:border-teal-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-[#0D8A7E] ${loading ? 'animate-spin' : ''}`}
              />
              <span>{loading ? 'Memuat...' : 'Muat Ulang'}</span>
            </button>
          </div>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="bg-white p-3.5 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-extrabold text-slate-700">
          <Calendar className="w-4 h-4 text-[#CC001F]" />
          <span>Periode Laporan:</span>
        </div>

        <div className="flex items-center gap-1.5 text-xs overflow-x-auto">
          {[
            { id: 'today', label: 'Hari Ini' },
            { id: '7d', label: '7 Hari Terakhir' },
            { id: '30d', label: '30 Hari Terakhir' },
            { id: 'all', label: 'Semua Waktu' },
          ].map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id as PeriodFilter)}
              className={`px-3.5 py-1.5 rounded-xl font-extrabold whitespace-nowrap transition cursor-pointer ${
                period === p.id
                  ? 'bg-[#0D8A7E] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Kartu Ringkasan Arus Kas (Warna Solid Khas Brand) */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3.5">
        {/* KARTU 1: KAS MASUK TOP-UP KURIR */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#008A15] bg-[#009E19] hover:bg-[#008A15] shadow-sm shadow-[#009E19]/25 p-4 transition-all">
          <ArrowDownLeft
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#008214] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#007D13] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                Kas Masuk Top-Up
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#009E19] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <ArrowDownLeft className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-28 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                Rp {totalTopupCashIn.toLocaleString('id-ID')}
              </p>
            )}
            <p className="text-[11px] font-semibold text-emerald-50 mt-1">
              Dari {filteredTopups.length} transfer deposit disetujui
            </p>
          </div>
        </div>

        {/* KARTU 2: PENDAPATAN KOMISI APP */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#B3001B] bg-[#CC001F] hover:bg-[#B3001B] shadow-sm shadow-[#CC001F]/25 p-4 transition-all">
          <TrendingUp
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#A8001A] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#AD001A] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                Komisi Platform
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#CC001F] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <TrendingUp className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-28 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                Rp {totalCommission.toLocaleString('id-ID')}
              </p>
            )}
            <p className="text-[11px] font-semibold text-rose-50 mt-1">
              Potongan otomatis dari {filteredOrders.length} order selesai
            </p>
          </div>
        </div>

        {/* KARTU 3: TOTAL OMZET TRANSAKSI */}
        <div className="group relative overflow-hidden rounded-2xl border border-[#0266A3] bg-[#0277BD] hover:bg-[#0266A3] shadow-sm shadow-[#0277BD]/25 p-4 transition-all">
          <ShoppingBag
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 text-[#015A8F] transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6"
          />
          <div className="relative z-10">
            <div className="flex items-center justify-between gap-2">
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-[#015D94] text-[9px] font-extrabold uppercase tracking-wider">
                <span className="w-1.5 h-1.5 rounded-full bg-[#0277BD]" />
                Total Omzet
              </span>
              <span className="w-9 h-9 rounded-xl bg-white text-[#0277BD] shadow-xs flex items-center justify-center shrink-0 transition-transform duration-300 group-hover:scale-105">
                <ShoppingBag className="w-4 h-4" />
              </span>
            </div>

            {loading ? (
              <div className="h-8 w-28 bg-white/25 rounded-xl animate-pulse mt-3" />
            ) : (
              <p className="text-xl sm:text-2xl font-extrabold text-white mt-2.5 tracking-tight">
                Rp {totalGrossValue.toLocaleString('id-ID')}
              </p>
            )}
            <p className="text-[11px] font-semibold text-sky-50 mt-1">
              Nilai bruto pesanan pelanggan selesai
            </p>
          </div>
        </div>
      </div>

      {/* Tabel Arus Kas Harian */}
      <div className="bg-white rounded-2xl border border-slate-200/90 shadow-2xs overflow-hidden">
        <div className="px-5 py-4 border-b border-slate-100 flex items-center justify-between">
          <h2 className="font-extrabold text-xs sm:text-sm text-slate-800 flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-emerald-50 text-[#009E19] border border-emerald-200 flex items-center justify-center">
              <CheckCircle2 className="w-4 h-4" />
            </span>
            <span>Rincian Arus Kas Harian</span>
          </h2>
          <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-full bg-slate-100 text-slate-600">
            {dailyRows.length} hari tercatat
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-xs font-medium text-slate-500">
            Menghitung arus kas...
          </div>
        ) : dailyRows.length === 0 ? (
          <div className="p-8 text-center text-xs font-medium text-slate-500">
            Belum ada catatan keuangan pada rentang waktu ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[10px] font-extrabold uppercase tracking-wider text-slate-500">
                  <th className="py-3 px-4 sm:px-5">Tanggal</th>
                  <th className="py-3 px-4">Order Selesai</th>
                  <th className="py-3 px-4">Omzet Transaksi</th>
                  <th className="py-3 px-4">Komisi Platform</th>
                  <th className="py-3 px-4 sm:px-5">Kas Masuk Top-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs">
                {dailyRows.map((row) => (
                  <tr key={row.dateKey} className="hover:bg-slate-50/80 transition">
                    <td className="py-3.5 px-4 sm:px-5 font-extrabold text-slate-800 whitespace-nowrap">
                      {row.displayDate}
                    </td>
                    <td className="py-3.5 px-4 text-slate-600 font-semibold whitespace-nowrap">
                      {row.completedOrdersCount} pesanan
                    </td>
                    <td className="py-3.5 px-4 font-bold text-slate-800 whitespace-nowrap">
                      Rp {row.grossOrderValue.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#CC001F] whitespace-nowrap">
                      + Rp {row.appCommissionTotal.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 sm:px-5 font-extrabold text-[#008A15] whitespace-nowrap">
                      + Rp {row.approvedTopupAmount.toLocaleString('id-ID')}{' '}
                      <span className="text-[10px] text-slate-400 font-normal">
                        ({row.approvedTopupCount}x)
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}