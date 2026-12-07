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
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="absolute top-0 right-0 w-36 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-36 h-1.5 bg-[#2ECC71]" />

        <div>
          <div className="inline-flex items-center gap-1.5 text-[11px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
            <Wallet className="w-3.5 h-3.5 text-[#E60023]" />
            <span>ANTERiN • Keuangan &amp; Arus Kas</span>
          </div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-white mt-0.5">
            Laporan Keuangan &amp; Arus Kas
          </h1>
          <p className="text-xs text-zinc-400 mt-0.5">
            Rekap kas masuk Top-Up deposit kurir, pendapatan komisi platform, dan ekspor pembukuan
          </p>
        </div>

        <div className="flex items-center gap-2 self-start sm:self-center">
          <button
            type="button"
            onClick={handleExportCSV}
            disabled={dailyRows.length === 0}
            className="px-3.5 py-2.5 rounded-xl bg-[#2ECC71] hover:opacity-95 disabled:opacity-40 text-[#1F1F1F] text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer"
          >
            <Download className="w-4 h-4" />
            <span>Export CSV</span>
          </button>

          <button
            type="button"
            onClick={handleManualRefresh}
            title="Refresh keuangan"
            className="p-2.5 bg-zinc-900 border border-zinc-700 rounded-xl text-[#2ECC71] hover:bg-[#E60023] hover:text-white hover:border-[#E60023] transition cursor-pointer"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
          </button>
        </div>
      </div>

      {/* Filter Periode */}
      <div className="bg-white p-3.5 rounded-2xl border border-zinc-200 shadow-xs flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2 text-xs font-bold text-[#1F1F1F]">
          <Calendar className="w-4 h-4 text-[#E60023]" />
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
              className={`px-3.5 py-2 rounded-xl font-bold whitespace-nowrap transition cursor-pointer ${
                period === p.id
                  ? 'bg-[#1F1F1F] text-white'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200'
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Kartu Ringkasan Arus Kas */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-3 sm:gap-4">
        <div className="bg-[#1F1F1F] p-5 rounded-2xl border border-zinc-800 text-white shadow-sm relative overflow-hidden">
          <div className="absolute bottom-0 inset-x-0 h-1 bg-[#2ECC71]" />
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-300">Kas Masuk Top-Up Kurir</span>
            <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/20 text-[#2ECC71] flex items-center justify-center">
              <ArrowDownLeft className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-white">
            Rp {totalTopupCashIn.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#2ECC71] font-semibold mt-1">
            Dari {filteredTopups.length} transfer deposit disetujui
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-500">Pendapatan Komisi App</span>
            <span className="w-8 h-8 rounded-xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F]">
            Rp {totalCommission.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-[#E60023] font-bold mt-1">
            Potongan otomatis dari {filteredOrders.length} order selesai
          </p>
        </div>

        <div className="bg-white p-5 rounded-2xl border border-zinc-200 shadow-xs">
          <div className="flex items-center justify-between mb-2">
            <span className="text-xs font-bold text-zinc-500">Total Omzet Transaksi</span>
            <span className="w-8 h-8 rounded-xl bg-zinc-100 text-[#1F1F1F] flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F]">
            Rp {totalGrossValue.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-zinc-500 font-semibold mt-1">
            Nilai bruto pesanan pelanggan selesai
          </p>
        </div>
      </div>

      {/* Tabel Arus Kas Harian */}
      <div className="bg-white rounded-2xl border border-zinc-200 shadow-xs overflow-hidden">
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
          <h2 className="font-extrabold text-sm text-[#1F1F1F] flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
            <span>Rincian Arus Kas Harian</span>
          </h2>
          <span className="text-[11px] font-bold text-zinc-500">
            {dailyRows.length} hari tercatat
          </span>
        </div>

        {loading ? (
          <div className="p-8 text-center text-sm text-zinc-500">Menghitung arus kas...</div>
        ) : dailyRows.length === 0 ? (
          <div className="p-8 text-center text-sm text-zinc-500">
            Belum ada catatan keuangan pada rentang waktu ini.
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-zinc-50 border-b border-zinc-200 text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
                  <th className="py-3 px-4 sm:px-6">Tanggal</th>
                  <th className="py-3 px-4">Order Selesai</th>
                  <th className="py-3 px-4">Omzet Transaksi</th>
                  <th className="py-3 px-4">Komisi Platform</th>
                  <th className="py-3 px-4 sm:px-6">Kas Masuk Top-Up</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 text-xs">
                {dailyRows.map((row) => (
                  <tr key={row.dateKey} className="hover:bg-zinc-50/80 transition">
                    <td className="py-3.5 px-4 sm:px-6 font-extrabold text-[#1F1F1F] whitespace-nowrap">
                      {row.displayDate}
                    </td>
                    <td className="py-3.5 px-4 text-zinc-600 font-semibold whitespace-nowrap">
                      {row.completedOrdersCount} pesanan
                    </td>
                    <td className="py-3.5 px-4 font-bold text-[#1F1F1F] whitespace-nowrap">
                      Rp {row.grossOrderValue.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-[#E60023] whitespace-nowrap">
                      + Rp {row.appCommissionTotal.toLocaleString('id-ID')}
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 font-extrabold text-[#2ECC71] whitespace-nowrap">
                      + Rp {row.approvedTopupAmount.toLocaleString('id-ID')}{' '}
                      <span className="text-[10px] text-zinc-400 font-normal">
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