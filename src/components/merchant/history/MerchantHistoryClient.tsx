/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  History,
  Search,
  CheckCircle2,
  XCircle,
  ChevronRight,
  Clock,
  Sparkles,
} from 'lucide-react';
import HistorySummaryStrip from './HistorySummaryStrip';

type StatusTab = 'all' | 'completed' | 'cancelled';
type TimeRange = 'all' | 'today' | '7d' | '30d';

export default function MerchantHistoryClient() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<any[]>([]);
  const [statusTab, setStatusTab] = useState<StatusTab>('all');
  const [timeRange, setTimeRange] = useState<TimeRange>('all');
  const [search, setSearch] = useState('');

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
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!active) return;

      if (mData) {
        const { data: oData, error: oErr } = await supabase
          .from('orders')
          .select('*, profiles(full_name), order_items(*, products(name))')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false });

        if (!oErr && active && Array.isArray(oData)) {
          setOrders(oData);
        } else if (oErr && active) {
          const { data: fallbackOrders } = await supabase
            .from('orders')
            .select('*, order_items(*, products(name))')
            .eq('merchant_id', mData.id)
            .order('created_at', { ascending: false });

          if (active && Array.isArray(fallbackOrders)) {
            setOrders(fallbackOrders);
          }
        }
      }

      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, []);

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

  // Ambil hanya transaksi yang sudah berstatus riwayat (selesai atau dibatalkan)
  const archivedOrders = useMemo(() => {
    return orders.filter((o) => {
      const st = String(o.status || '').toLowerCase();
      return ['completed', 'delivered', 'done', 'cancelled', 'rejected'].includes(st);
    });
  }, [orders]);

  // Filter berdasarkan rentang waktu
  const timeFilteredOrders = useMemo(() => {
    if (timeRange === 'all') return archivedOrders;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const dayMs = 24 * 60 * 60 * 1000;
    const cutoff =
      timeRange === 'today'
        ? startOfToday
        : timeRange === '7d'
        ? startOfToday - 6 * dayMs
        : startOfToday - 29 * dayMs;

    return archivedOrders.filter((o) => new Date(o.created_at).getTime() >= cutoff);
  }, [archivedOrders, timeRange]);

  const completedList = useMemo(
    () =>
      timeFilteredOrders.filter((o) =>
        ['completed', 'delivered', 'done'].includes(String(o.status || '').toLowerCase())
      ),
    [timeFilteredOrders]
  );

  const cancelledList = useMemo(
    () =>
      timeFilteredOrders.filter((o) =>
        ['cancelled', 'rejected'].includes(String(o.status || '').toLowerCase())
      ),
    [timeFilteredOrders]
  );

  const totalArchivedRevenue = useMemo(
    () => completedList.reduce((acc, row) => acc + getNetOrderRevenue(row), 0),
    [completedList]
  );

  const displayedOrders = useMemo(() => {
    const base =
      statusTab === 'completed'
        ? completedList
        : statusTab === 'cancelled'
        ? cancelledList
        : timeFilteredOrders;

    if (!search.trim()) return base;

    const q = search.toLowerCase();
    return base.filter((o) => {
      const idMatch = String(o.id || '').toLowerCase().includes(q);
      const custName = String(o.profiles?.full_name || o.customer_name || '').toLowerCase();
      const items = Array.isArray(o.order_items) ? o.order_items : [];
      const itemMatch = items.some((it: any) =>
        String(it.products?.name || it.product_name || it.name || '')
          .toLowerCase()
          .includes(q)
      );
      return idMatch || custName.includes(q) || itemMatch;
    });
  }, [statusTab, completedList, cancelledList, timeFilteredOrders, search]);

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat ringkasan riwayat..." />;
  }

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman dalam Card Container */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3.5 overflow-hidden">
        <History
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <History className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
              Riwayat Transaksi Toko
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5 flex items-center gap-1">
              <Sparkles className="w-3.5 h-3.5 text-amber-500 shrink-0" />
              <span>Ringkasan arsip pesanan selesai, pembatalan &amp; struk transaksi</span>
            </p>
          </div>
        </div>

        {/* Filter Rentang Waktu */}
        <div className="relative z-10 w-full sm:w-auto grid grid-cols-4 gap-1 bg-[#E6F7E8]/60 border border-[#00AA13]/20 p-1 rounded-2xl shrink-0">
          {(
            [
              { id: 'all', label: 'Semua' },
              { id: 'today', label: 'Hari Ini' },
              { id: '7d', label: '7 Hari' },
              { id: '30d', label: '30 Hari' },
            ] as { id: TimeRange; label: string }[]
          ).map((r) => (
            <button
              key={r.id}
              type="button"
              onClick={() => setTimeRange(r.id)}
              className={`py-2 px-2 sm:px-3 rounded-xl text-[11px] font-extrabold text-center whitespace-nowrap transition cursor-pointer ${
                timeRange === r.id
                  ? 'bg-[#00AA13] text-white shadow-2xs'
                  : 'text-[#00880F] hover:bg-white/80'
              }`}
            >
              {r.label}
            </button>
          ))}
        </div>
      </div>

      {/* 3 Kartu Ringkasan Riwayat */}
      <HistorySummaryStrip
        completedCount={completedList.length}
        cancelledCount={cancelledList.length}
        totalArchivedRevenue={totalArchivedRevenue}
      />

      {/* Pencarian & Tab Status Riwayat */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#00AA13] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari ID pesanan, nama pelanggan, atau nama menu..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] shadow-2xs"
          />
        </div>

        <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
          <button
            type="button"
            onClick={() => setStatusTab('all')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              statusTab === 'all'
                ? 'bg-sky-600 text-white shadow-xs'
                : 'text-sky-700 hover:bg-sky-50'
            }`}
          >
            Semua ({timeFilteredOrders.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab('completed')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              statusTab === 'completed'
                ? 'bg-[#00AA13] text-white shadow-xs'
                : 'text-[#00880F] hover:bg-[#E6F7E8]'
            }`}
          >
            Selesai ({completedList.length})
          </button>

          <button
            type="button"
            onClick={() => setStatusTab('cancelled')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
              statusTab === 'cancelled'
                ? 'bg-[#E60023] text-white shadow-xs'
                : 'text-[#E60023] hover:bg-rose-50/70'
            }`}
          >
            Batal ({cancelledList.length})
          </button>
        </div>
      </div>

      {/* Daftar Kartu Riwayat Transaksi (Pindah ke Halaman Detail) */}
      {displayedOrders.length === 0 ? (
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-zinc-200/80 shadow-2xs text-center flex flex-col items-center justify-center space-y-3.5">
          <div className="w-28 h-28 flex items-center justify-center">
            <img
              src="/images/empty-withdraw.png"
              alt="Belum Ada Riwayat Transaksi"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <p className="text-sm sm:text-base font-black text-[#1F1F1F]">
              Belum Ada Riwayat Transaksi
            </p>
            <p className="text-xs text-zinc-500 max-w-sm mx-auto leading-relaxed">
              Pesanan yang telah selesai diantar maupun yang dibatalkan akan otomatis terarsip di
              halaman ini.
            </p>
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {displayedOrders.map((order) => {
            const isCompleted = ['completed', 'delivered', 'done'].includes(
              String(order.status || '').toLowerCase()
            );
            const items = Array.isArray(order.order_items) ? order.order_items : [];
            const itemSummary =
              items.length > 0
                ? items
                    .map(
                      (it: any) =>
                        `${it.quantity || 1}x ${
                          it.products?.name || it.product_name || it.name || 'Menu'
                        }`
                    )
                    .join(', ')
                : 'Pesanan Toko';
            const netRev = getNetOrderRevenue(order);
            const customerName =
              order.profiles?.full_name || order.customer_name || 'Pelanggan ANTERiN';

            return (
              <Link
                key={order.id}
                href={`/merchant/history/${order.id}`}
                className="bg-white p-4 rounded-3xl border border-zinc-200/80 hover:border-[#00AA13]/40 shadow-2xs hover:shadow-md transition text-left flex flex-col justify-between gap-3 active:scale-[0.99]"
              >
                <div className="space-y-1.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-[11px] font-mono font-extrabold text-zinc-500">
                      #{String(order.id).slice(0, 8).toUpperCase()} • {customerName}
                    </span>

                    <span
                      className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold flex items-center gap-1 shrink-0 ${
                        isCompleted
                          ? 'bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25'
                          : 'bg-rose-50 text-[#E60023] border border-rose-200'
                      }`}
                    >
                      {isCompleted ? (
                        <>
                          <CheckCircle2 className="w-3 h-3 text-[#00AA13]" />
                          <span>Selesai</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3 h-3 text-[#E60023]" />
                          <span>Dibatalkan</span>
                        </>
                      )}
                    </span>
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] line-clamp-1">
                    {itemSummary}
                  </p>
                </div>

                <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Clock className="w-3 h-3 text-amber-500" />
                    {new Date(order.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </span>

                  <div className="flex items-center gap-1">
                    <span
                      className={`text-xs sm:text-sm font-extrabold tabular-nums ${
                        isCompleted ? 'text-[#00AA13]' : 'text-zinc-400 line-through'
                      }`}
                    >
                      Rp {netRev.toLocaleString('id-ID')}
                    </span>
                    <ChevronRight className="w-4 h-4 text-zinc-400" />
                  </div>
                </div>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
}