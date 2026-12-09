'use client';

import type { ElementType } from 'react';
import {
  RefreshCw,
  BellRing,
  Bike,
  Navigation,
  Wallet,
  ClipboardList,
  Layers,
  CheckCircle2,
  Volume2,
  VolumeX,
} from 'lucide-react';
import { OrderFilterType } from './orderTypes';

interface MerchantOrderStatsProps {
  loading: boolean;
  filter: OrderFilterType;
  onFilterChange: (next: OrderFilterType) => void;
  onRefresh: () => void;
  soundEnabled: boolean;
  onToggleSound: () => void;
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
  soundEnabled,
  onToggleSound,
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
    Icon: ElementType;
    iconColor: string;
    activeTabClass: string;
    activeBadgeClass: string;
    inactiveBadgeClass: string;
  }> = [
    {
      id: 'all',
      label: 'Semua',
      count: totalCount,
      Icon: Layers,
      iconColor: 'text-sky-600',
      activeTabClass: 'bg-sky-600 text-white shadow-2xs',
      activeBadgeClass: 'bg-white/20 text-white',
      inactiveBadgeClass: 'bg-sky-50/80 text-sky-700 border border-sky-200/70',
    },
    {
      id: 'pending',
      label: 'Baru',
      count: pendingCount,
      Icon: BellRing,
      iconColor: 'text-amber-600',
      activeTabClass: 'bg-amber-500 text-white shadow-2xs',
      activeBadgeClass: 'bg-white/25 text-white',
      inactiveBadgeClass: 'bg-amber-50/80 text-amber-700 border border-amber-200/70',
    },
    {
      id: 'delivering',
      label: 'Diantar',
      count: findingCount + deliveringCount,
      Icon: Navigation,
      iconColor: 'text-teal-600',
      activeTabClass: 'bg-teal-600 text-white shadow-2xs',
      activeBadgeClass: 'bg-white/20 text-white',
      inactiveBadgeClass: 'bg-teal-50/80 text-teal-700 border border-teal-200/70',
    },
    {
      id: 'completed',
      label: 'Selesai',
      count: completedCount,
      Icon: CheckCircle2,
      iconColor: 'text-emerald-600',
      activeTabClass: 'bg-emerald-600 text-white shadow-2xs',
      activeBadgeClass: 'bg-white/20 text-white',
      inactiveBadgeClass: 'bg-emerald-50/80 text-emerald-700 border border-emerald-200/70',
    },
  ];

  return (
    <div className="space-y-3.5">
      {/* Container Card Header Halaman */}
      <div className="relative bg-white rounded-3xl p-4 sm:p-5 border border-zinc-200/85 shadow-xs overflow-hidden">
        <ClipboardList
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-emerald-600/[0.05] -rotate-12"
        />

        <div className="relative z-10 flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-3 min-w-0">
            <span className="w-11 h-11 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
              <ClipboardList className="w-5 h-5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-black text-zinc-950 truncate">
                  Kelola Pesanan
                </h1>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-600 text-white text-[10px] font-extrabold shrink-0 shadow-2xs">
                  <span className="relative flex h-1.5 w-1.5">
                    <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-white opacity-75" />
                    <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-white" />
                  </span>
                  Live
                </span>
              </div>
              <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
                Konfirmasi order masuk &amp; pantau kurir penjemput
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={onToggleSound}
              title={soundEnabled ? 'Suara notifikasi aktif' : 'Suara notifikasi dibisukan'}
              className={`p-2 rounded-xl border text-xs font-extrabold transition cursor-pointer active:scale-95 ${
                soundEnabled
                  ? 'bg-amber-50/80 border-amber-200/80 text-amber-700 hover:bg-amber-100'
                  : 'bg-zinc-100 border-zinc-200 text-zinc-500 hover:bg-zinc-200/70'
              }`}
            >
              {soundEnabled ? (
                <Volume2 className="w-4 h-4 text-amber-600" />
              ) : (
                <VolumeX className="w-4 h-4 text-zinc-400" />
              )}
            </button>

            <button
              type="button"
              onClick={onRefresh}
              className="px-3 py-2 bg-sky-50/80 hover:bg-sky-100 border border-sky-200/80 rounded-xl text-sky-700 transition flex items-center gap-1.5 text-xs font-extrabold cursor-pointer active:scale-95"
              title="Muat ulang pesanan"
            >
              <RefreshCw
                className={`w-3.5 h-3.5 text-sky-600 ${loading ? 'animate-spin' : ''}`}
              />
              <span className="hidden sm:inline">Segarkan</span>
            </button>
          </div>
        </div>
      </div>

      {/* 4 Kartu Ringkasan (Variasi Badge Solid & Transparan) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-2.5 sm:gap-3">
        <div className="relative bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs overflow-hidden">
          <BellRing
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 w-14 h-14 text-amber-500/[0.06] -rotate-12"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-zinc-600">Order Baru</span>
            <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <BellRing className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-zinc-950 mt-1 tabular-nums">
            {pendingCount}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-amber-50/75 text-amber-700 border border-amber-200/75 text-[10px] font-extrabold truncate max-w-full">
            Batas 5 menit
          </span>
        </div>

        <div className="relative bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs overflow-hidden">
          <Bike
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 w-14 h-14 text-sky-500/[0.06] -rotate-12"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-zinc-600">Cari Kurir</span>
            <span className="w-7 h-7 rounded-lg bg-sky-50/80 border border-sky-200/80 text-sky-600 flex items-center justify-center shrink-0">
              <Bike className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-zinc-950 mt-1 tabular-nums">
            {findingCount}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-sky-50/75 text-sky-700 border border-sky-200/75 text-[10px] font-extrabold truncate max-w-full">
            Auto-dispatch
          </span>
        </div>

        <div className="relative bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs overflow-hidden">
          <Navigation
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 w-14 h-14 text-teal-500/[0.06] -rotate-12"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-zinc-600">Jemput &amp; Antar</span>
            <span className="w-7 h-7 rounded-lg bg-teal-600 text-white flex items-center justify-center shrink-0 shadow-2xs">
              <Navigation className="w-3.5 h-3.5" />
            </span>
          </div>
          <p className="text-xl sm:text-2xl font-black text-zinc-950 mt-1 tabular-nums">
            {deliveringCount}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-teal-50/75 text-teal-700 border border-teal-200/75 text-[10px] font-extrabold truncate max-w-full">
            Kurir aktif
          </span>
        </div>

        <div className="relative bg-white rounded-2xl border border-zinc-200/85 p-3.5 shadow-2xs overflow-hidden">
          <Wallet
            aria-hidden="true"
            className="pointer-events-none absolute -right-2 -bottom-2 w-14 h-14 text-emerald-500/[0.06] -rotate-12"
          />
          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px] font-extrabold text-zinc-600">Saldo Penjual</span>
            <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white text-[10px] font-extrabold shrink-0 shadow-2xs">
              {completedCount}x
            </span>
          </div>
          <p className="text-base sm:text-lg font-black text-emerald-600 mt-1.5 truncate tabular-nums">
            Rp {completedRevenue.toLocaleString('id-ID')}
          </p>
          <span className="inline-block mt-1 px-2 py-0.5 rounded-md bg-emerald-50/75 text-emerald-700 border border-emerald-200/75 text-[10px] font-extrabold truncate max-w-full">
            100% harga makanan
          </span>
        </div>
      </div>

      {/* Filter Tab Warna-Warni Saat Aktif */}
      <div className="grid grid-cols-4 gap-1.5 bg-white p-1.5 rounded-2xl border border-zinc-200/85 shadow-2xs">
        {filterTabs.map((tab) => {
          const isActive = filter === tab.id;
          const IconComp = tab.Icon;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => onFilterChange(tab.id)}
              className={`flex items-center justify-center gap-1 py-2 px-1.5 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                isActive
                  ? tab.activeTabClass
                  : 'text-zinc-600 hover:bg-zinc-50 hover:text-zinc-950'
              }`}
            >
              <IconComp
                className={`w-3.5 h-3.5 shrink-0 ${
                  isActive ? 'text-white' : tab.iconColor
                }`}
              />
              <span className="truncate">{tab.label}</span>
              <span
                className={`px-1.5 py-0.2 rounded-full text-[10px] font-black tabular-nums shrink-0 ${
                  isActive ? tab.activeBadgeClass : tab.inactiveBadgeClass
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