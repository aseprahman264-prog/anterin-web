'use client';

import { RefreshCw } from 'lucide-react';
import { OrderFilterType } from './orderTypes';

interface MerchantOrderStatsProps {
  loading: boolean;
  filter: OrderFilterType;
  onFilterChange: (next: OrderFilterType) => void;
  onRefresh: () => void;
  totalCount: number;
  pendingCount: number;
  findingCount: number;
  deliveringCount: number;
  completedCount: number;
  completedRevenue: number;
}

export default function MerchantOrderStats({
  loading,
  filter,
  onFilterChange,
  onRefresh,
  totalCount,
  pendingCount,
  findingCount,
  deliveringCount,
  completedCount,
  completedRevenue,
}: MerchantOrderStatsProps) {
  const filterTabs: Array<{
    id: OrderFilterType;
    label: string;
    count: number;
  }> = [
    { id: 'all', label: 'Semua', count: totalCount },
    { id: 'pending', label: 'Baru', count: pendingCount },
    { id: 'delivering', label: 'Diantar', count: findingCount + deliveringCount },
    { id: 'completed', label: 'Selesai', count: completedCount },
  ];

  return (
    <div className="space-y-4">
      {/* Header Halaman */}
      <div className="flex items-center justify-between gap-3">
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="text-lg sm:text-xl font-extrabold text-zinc-900 truncate">
              Pesanan Masuk
            </h1>
            <span className="inline-flex items-center gap-1.5 text-[11px] font-semibold text-emerald-700 shrink-0">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500" />
              </span>
              Live
            </span>
          </div>
          <p className="text-xs text-zinc-500 truncate mt-0.5">
            Kelola order masuk dan pantau posisi kurir
          </p>
        </div>

        <button
          type="button"
          onClick={onRefresh}
          className="px-3 py-2 bg-white border border-zinc-200/90 hover:bg-zinc-50 rounded-xl text-zinc-700 transition flex items-center gap-1.5 text-xs font-bold cursor-pointer shrink-0 shadow-2xs"
          title="Muat ulang pesanan"
        >
          <RefreshCw className={`w-3.5 h-3.5 text-zinc-600 ${loading ? 'animate-spin' : ''}`} />
          <span className="hidden sm:inline">Segarkan</span>
        </button>
      </div>

      {/* 4 Kartu Ringkasan Bersih */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-zinc-500">Order Baru</span>
            <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-zinc-900 mt-1.5 tabular-nums">
            {pendingCount}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">Perlu direspons</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-zinc-500">Cari Kurir</span>
            <span className="w-2 h-2 rounded-full bg-sky-500 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-zinc-900 mt-1.5 tabular-nums">
            {findingCount}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">Menunggu driver</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-zinc-500">Sedang Diantar</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
          </div>
          <p className="text-xl sm:text-2xl font-extrabold text-zinc-900 mt-1.5 tabular-nums">
            {deliveringCount}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">Dalam perjalanan</p>
        </div>

        <div className="bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-semibold text-zinc-500">Omzet Selesai</span>
            <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded-md border border-emerald-200/70">
              {completedCount}x
            </span>
          </div>
          <p className="text-base sm:text-lg font-extrabold text-zinc-900 mt-1.5 truncate tabular-nums">
            Rp {completedRevenue.toLocaleString('id-ID')}
          </p>
          <p className="text-[11px] text-zinc-400 mt-0.5 truncate">100% harga menu</p>
        </div>
      </div>

      {/* Filter Tab Segmented */}
      <div className="grid grid-cols-4 gap-1.5 bg-zinc-100/90 p-1 rounded-2xl border border-zinc-200/70">
        {filterTabs.map((tab) => {
          const isActive = filter === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`flex items-center justify-center gap-1.5 py-2 px-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                isActive
                  ? 'bg-white text-zinc-900 shadow-2xs border border-zinc-200/80'
                  : 'text-zinc-600 hover:text-zinc-900'
              }`}
            >
              <span className="truncate">{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold tabular-nums ${
                  isActive
                    ? 'bg-zinc-900 text-white'
                    : 'bg-zinc-200/80 text-zinc-700'
                }`}
              >
                {tab.count}
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
}