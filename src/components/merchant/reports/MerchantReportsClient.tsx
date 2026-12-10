/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  BarChart3,
  Download,
  CalendarDays,
} from 'lucide-react';
import ReportSummaryCards from './ReportSummaryCards';
import DailySalesChartCard, { DailySalesPoint } from './DailySalesChartCard';
import TopProductsReportCard, { TopProductStat } from './TopProductsReportCard';

type PeriodFilter = 'today' | '7d' | '30d' | 'all';

const PERIOD_OPTIONS: { id: PeriodFilter; label: string }[] = [
  { id: 'all', label: 'Semua' },
  { id: 'today', label: 'Hari Ini' },
  { id: '7d', label: '7 Hari' },
  { id: '30d', label: '30 Hari' },
];

export default function MerchantReportsClient() {
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Toko');
  const [orders, setOrders] = useState<any[]>([]);
  const [period, setPeriod] = useState<PeriodFilter>('all');

  useEffect(() => {
    let active = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      const { data: mData } = await supabase
        .from('merchants')
        .select('id, store_name')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!active) return;

      if (mData) {
        setStoreName(mData.store_name || 'Toko');

        // Ambil seluruh kolom asli orders & order_items agar tidak gagal karena perbedaan nama kolom
        const { data: oData, error: oErr } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name))')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false });

        if (!oErr && active && Array.isArray(oData)) {
          setOrders(oData);
        } else if (oErr && active) {
          // Fallback jika relasi order_items berbeda nama
          const { data: plainOrders } = await supabase
            .from('orders')
            .select('*')
            .eq('merchant_id', mData.id)
            .order('created_at', { ascending: false });

          if (active && Array.isArray(plainOrders)) {
            setOrders(plainOrders);
          }
        }
      }

      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (period === 'all') return orders;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayMs = 24 * 60 * 60 * 1000;

    const cutoff =
      period === 'today'
        ? startOfToday
        : period === '7d'
        ? startOfToday - 6 * dayMs
        : startOfToday - 29 * dayMs;

    return orders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [orders, period]);

  const getNetOrderRevenue = (row: any): number => {
    if (row.subtotal !== null && row.subtotal !== undefined) {
      return Math.max(0, Number(row.subtotal) - Number(row.discount_amount || 0));
    }
    if (row.items_total !== null && row.items_total !== undefined) {
      return Math.max(0, Number(row.items_total) - Number(row.discount_amount || 0));
    }
    return Math.max(
      0,
      Number(row.total_amount ?? row.total_price ?? 0) - Number(row.delivery_fee || 0)
    );
  };

  const completedOrders = useMemo(
    () =>
      filteredOrders.filter((o) =>
        ['completed', 'delivered', 'done'].includes(String(o.status || '').toLowerCase())
      ),
    [filteredOrders]
  );

  const cancelledCount = useMemo(
    () =>
      filteredOrders.filter((o) =>
        ['cancelled', 'rejected'].includes(String(o.status || '').toLowerCase())
      ).length,
    [filteredOrders]
  );

  const totalRevenue = useMemo(
    () => completedOrders.reduce((acc, row) => acc + getNetOrderRevenue(row), 0),
    [completedOrders]
  );

  const averageOrderValue =
    completedOrders.length > 0 ? totalRevenue / completedOrders.length : 0;

  // Grafik 7 hari terakhir
  const dailyPoints: DailySalesPoint[] = useMemo(() => {
    const dayNames = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];
    const result: DailySalesPoint[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(
        d.getDate()
      ).padStart(2, '0')}`;

      result.push({
        dateKey: key,
        label: i === 0 ? 'Hari Ini' : dayNames[d.getDay()],
        revenue: 0,
        orders: 0,
      });
    }

    const map = new Map(result.map((r) => [r.dateKey, r]));
    orders
      .filter((o) =>
        ['completed', 'delivered', 'done'].includes(String(o.status || '').toLowerCase())
      )
      .forEach((o) => {
        const dt = new Date(o.created_at);
        const key = `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}-${String(
          dt.getDate()
        ).padStart(2, '0')}`;
        const bucket = map.get(key);
        if (bucket) {
          bucket.revenue += getNetOrderRevenue(o);
          bucket.orders += 1;
        }
      });

    return result;
  }, [orders]);

  // Top 5 Menu Terlaris pada periode terpilih
  const topProducts: TopProductStat[] = useMemo(() => {
    const productMap = new Map<string, TopProductStat>();

    completedOrders.forEach((order) => {
      const items = Array.isArray(order.order_items) ? order.order_items : [];
      items.forEach((item: any) => {
        const pid = String(item.product_id || item.products?.name || item.product_name || 'unknown');
        const pName = item.products?.name || item.product_name || item.name || 'Menu Toko';
        const qty = Number(item.quantity || 1);
        const unitPrice = Number(item.price ?? item.unit_price ?? item.subtotal ?? 0);
        const rev = item.subtotal !== undefined ? Number(item.subtotal) : unitPrice * qty;

        const existing = productMap.get(pid);
        if (existing) {
          existing.quantitySold += qty;
          existing.totalRevenue += rev;
        } else {
          productMap.set(pid, {
            productId: pid,
            name: pName,
            quantitySold: qty,
            totalRevenue: rev,
          });
        }
      });
    });

    return Array.from(productMap.values())
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 5);
  }, [completedOrders]);

  const handleExportCsv = () => {
    const header = ['ID Pesanan', 'Tanggal', 'Status', 'Omzet Bersih (Rp)'];
    const rows = completedOrders.map((o) => [
      o.id,
      new Date(o.created_at).toLocaleString('id-ID'),
      o.status,
      String(getNetOrderRevenue(o)),
    ]);

    const csvContent =
      'data:text/csv;charset=utf-8,' +
      [header, ...rows].map((e) => e.map((v) => `"${v}"`).join(',')).join('\n');

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute(
      'download',
      `laporan-${storeName.toLowerCase().replace(/\s+/g, '-')}-${period}.csv`
    );
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat laporan penjualan..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman dalam Card Container */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <BarChart3
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <BarChart3 className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
              Laporan Penjualan
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5 flex items-center gap-1">
            <span>Analisis omzet harian, transaksi selesai &amp; performa menu terlaris</span>
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={handleExportCsv}
          disabled={completedOrders.length === 0}
          className="relative z-10 px-3.5 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition cursor-pointer shrink-0 disabled:opacity-40 disabled:cursor-not-allowed"
        >
          <Download className="w-3.5 h-3.5 text-white" />
          <span>Unduh CSV</span>
        </button>
      </div>

      {/* Filter Periode */}
      <div className="bg-white p-2 rounded-2xl border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-2">
        <span className="hidden sm:flex items-center gap-1.5 pl-2.5 text-xs font-extrabold text-zinc-500">
          <CalendarDays className="w-3.5 h-3.5 text-[#00AA13]" />
          <span>Periode:</span>
        </span>

        <div className="grid grid-cols-4 gap-1.5 flex-1 sm:flex-initial sm:min-w-[320px]">
          {PERIOD_OPTIONS.map((opt) => {
            const active = period === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() => setPeriod(opt.id)}
                className={`py-2 px-3 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                  active
                    ? 'bg-[#00AA13] text-white shadow-xs'
                    : 'text-zinc-600 hover:bg-[#E6F7E8]/60 hover:text-[#00880F]'
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* 4 Kartu Statistik */}
      <ReportSummaryCards
        totalRevenue={totalRevenue}
        completedCount={completedOrders.length}
        cancelledCount={cancelledCount}
        averageOrderValue={averageOrderValue}
      />

      {/* Grafik Harian & Top Menu */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        <div className="lg:col-span-6">
          <DailySalesChartCard points={dailyPoints} />
        </div>

        <div className="lg:col-span-6">
          <TopProductsReportCard items={topProducts} />
        </div>
      </div>
    </div>
  );
}