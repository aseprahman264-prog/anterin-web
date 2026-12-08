'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  BellRing,
  Clock,
  PackageCheck,
  PlusCircle,
  Wallet,
  BarChart3,
  History,
  TicketPercent,
  CalendarClock,
  Star,
  Store,
  Headphones,
  CheckCircle2,
  Package,
  ChevronRight,
  Eye,
  EyeOff,
  RotateCw,
  Megaphone,
} from 'lucide-react';
import {
  MERCHANT_GRID_MENUS,
  MERCHANT_STAT_ICONS,
  MerchantMenuCategory,
} from './merchantMenu';

interface MerchantStatusSummaryProps {
  loading?: boolean;
  totalRevenue: number;
  todayRevenue?: number;
  completedCount: number;
  productsCount: number;
  pendingCount: number;
  activeCount: number;
  onRefresh?: () => void;
}

const STATS_DIR = '/icons/merchant/stats';

function getPpobIconStyle(id: string) {
  switch (id) {
    case 'pesanan-masuk':
      return { Icon: BellRing, color: 'text-rose-600' };
    case 'sedang-proses':
      return { Icon: Clock, color: 'text-amber-600' };
    case 'atur-stok':
      return { Icon: PackageCheck, color: 'text-emerald-600' };
    case 'tambah-menu':
      return { Icon: PlusCircle, color: 'text-teal-600' };
    case 'tarik-saldo':
      return { Icon: Wallet, color: 'text-sky-600' };
    case 'laporan-omzet':
      return { Icon: BarChart3, color: 'text-indigo-600' };
    case 'riwayat-order':
      return { Icon: History, color: 'text-cyan-600' };
    case 'promo-toko':
      return { Icon: TicketPercent, color: 'text-fuchsia-600' };
    case 'jam-buka':
      return { Icon: CalendarClock, color: 'text-orange-600' };
    case 'ulasan-toko':
      return { Icon: Star, color: 'text-amber-500' };
    case 'profil-toko':
      return { Icon: Store, color: 'text-emerald-700' };
    default:
      return { Icon: Headphones, color: 'text-zinc-700' };
  }
}

export default function MerchantStatusSummary({
  loading = false,
  totalRevenue,
  todayRevenue = 0,
  completedCount,
  productsCount,
  pendingCount,
  activeCount,
  onRefresh,
}: MerchantStatusSummaryProps) {
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});
  const [activeCategory, setActiveCategory] = useState<MerchantMenuCategory>('all');
  const [hideBalance, setHideBalance] = useState(false);

  const markFailed = (key: string) => {
    setFailedIcons((prev) => ({ ...prev, [key]: true }));
  };

  const getBadgeCount = (id: string) => {
    if (id === 'pesanan-masuk') return pendingCount;
    if (id === 'sedang-proses') return activeCount;
    return 0;
  };

  const visibleMenus =
    activeCategory === 'all'
      ? MERCHANT_GRID_MENUS
      : MERCHANT_GRID_MENUS.filter((m) => m.category === activeCategory);

  const totalOmzetSrc = MERCHANT_STAT_ICONS.totalOmzet || `${STATS_DIR}/total-omzet.png`;
  const todayOmzetSrc = `${STATS_DIR}/omzet-hari-ini.png`;
  const selesaiSrc = `${STATS_DIR}/selesai.png`;

  const formatRupiah = (val: number) =>
    hideBalance ? 'Rp •••••••' : `Rp ${val.toLocaleString('id-ID')}`;

  return (
    <div className="space-y-4">
      {/* KARTU SALDO UTAMA + 2 METRIK HARIAN */}
      <div className="bg-white rounded-3xl p-4 shadow-md shadow-zinc-950/6 border border-zinc-200/80 space-y-3">
        <div className="flex items-center justify-between gap-2">
          <Link
            href="/merchant/orders?tab=history"
            className="flex items-center gap-2 min-w-0 group"
          >
            {!failedIcons.totalOmzet ? (
              <Image
                src={totalOmzetSrc}
                alt="Saldo Toko"
                width={28}
                height={28}
                unoptimized
                onError={() => markFailed('totalOmzet')}
                className="w-7 h-7 object-contain shrink-0"
              />
            ) : (
              <span className="w-7 h-7 rounded-lg bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                <Wallet className="w-4 h-4" />
              </span>
            )}
            <span className="text-xs font-extrabold text-zinc-800 group-hover:text-emerald-700 truncate">
              Saldo Pendapatan
            </span>
            <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
          </Link>

          <div className="flex items-center gap-2 shrink-0">
            {loading ? (
              <div className="h-5 w-24 rounded-md bg-zinc-200/80 animate-pulse" />
            ) : (
              <span className="text-base sm:text-lg font-black tracking-tight text-zinc-950">
                {formatRupiah(totalRevenue)}
              </span>
            )}
            <button
              type="button"
              onClick={() => setHideBalance((prev) => !prev)}
              aria-label="Sembunyikan atau tampilkan saldo"
              className="p-1 rounded-lg text-zinc-500 hover:bg-zinc-100 hover:text-zinc-800 transition cursor-pointer"
            >
              {hideBalance ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 pt-3 border-t border-zinc-100 divide-x divide-zinc-200/80">
          <Link
            href="/merchant/orders"
            className="pr-3 flex flex-col gap-1 hover:opacity-85 transition min-w-0"
          >
            <div className="flex items-center gap-1.5">
              {!failedIcons.selesai ? (
                <Image
                  src={selesaiSrc}
                  alt="Order Selesai"
                  width={22}
                  height={22}
                  unoptimized
                  onError={() => markFailed('selesai')}
                  className="w-5.5 h-5.5 object-contain shrink-0"
                />
              ) : (
                <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span className="text-[11px] font-semibold text-zinc-500 truncate">
                Order selesai ({productsCount} menu)
              </span>
            </div>
            {loading ? (
              <div className="h-5 w-16 rounded bg-zinc-200/80 animate-pulse" />
            ) : (
              <span className="text-sm sm:text-base font-black text-zinc-950">
                {completedCount} Order
              </span>
            )}
          </Link>

          <div className="pl-3 flex flex-col gap-1 min-w-0">
            <div className="flex items-center gap-1.5">
              {!failedIcons.omzetHariIni ? (
                <Image
                  src={todayOmzetSrc}
                  alt="Penjualan Hari Ini"
                  width={22}
                  height={22}
                  unoptimized
                  onError={() => markFailed('omzetHariIni')}
                  className="w-5.5 h-5.5 object-contain shrink-0"
                />
              ) : (
                <Package className="w-4 h-4 text-emerald-600 shrink-0" />
              )}
              <span className="text-[11px] font-semibold text-zinc-500 truncate">
                Penjualan hari ini
              </span>
            </div>
            {loading ? (
              <div className="h-5 w-24 rounded bg-zinc-200/80 animate-pulse" />
            ) : (
              <span className="text-sm sm:text-base font-black text-zinc-950 truncate">
                {formatRupiah(todayRevenue)}
              </span>
            )}
          </div>
        </div>

        <div className="pt-2 border-t border-zinc-100 flex items-center justify-center gap-1.5 text-[11px] text-zinc-400 font-medium">
          <span>Data toko real-time</span>
          {onRefresh && (
            <button
              type="button"
              onClick={onRefresh}
              aria-label="Segarkan data"
              className="p-1 rounded-full hover:bg-zinc-100 text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              <RotateCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
            </button>
          )}
        </div>
      </div>

      {/* GRID 12 MENU MITRA — IKON POLOS TANPA BINGKAI KOTAK */}
      <div className="bg-white rounded-3xl p-4 shadow-xs border border-zinc-200/80 space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <h2 className="text-sm font-extrabold text-zinc-950">Fitur Mitra</h2>

          <div className="flex items-center gap-1.5">
            {(
              [
                { id: 'all', label: 'Semua' },
                { id: 'operasional', label: 'Toko' },
                { id: 'keuangan', label: 'Keuangan' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveCategory(tab.id)}
                className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold border transition cursor-pointer ${
                  activeCategory === tab.id
                    ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
                    : 'bg-white text-zinc-600 border-zinc-200 hover:bg-zinc-50'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-4 gap-x-2 gap-y-4 pt-1">
          {visibleMenus.map((item) => {
            const badge = getBadgeCount(item.id);
            const { Icon: FallbackIcon, color } = getPpobIconStyle(item.id);
            const isFailed = Boolean(failedIcons[item.id]);

            const content = (
              <>
                <div className="relative w-14 h-14 sm:w-16 sm:h-16 flex items-center justify-center group-hover:scale-105 transition-transform">
                  {!isFailed ? (
                    <Image
                      src={item.iconSrc}
                      alt={item.label}
                      width={64}
                      height={64}
                      unoptimized
                      onError={() => markFailed(item.id)}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <FallbackIcon className={`w-9 h-9 stroke-[2.1] ${color}`} />
                  )}

                  {!loading && badge > 0 && (
                    <span
                      className={`absolute -top-1 -right-1 min-w-[19px] h-[19px] px-1 rounded-full text-[10px] font-black flex items-center justify-center ring-2 ring-white ${
                        item.badgeColor || 'bg-red-600 text-white'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-semibold text-zinc-800 text-center leading-tight">
                  {item.label}
                </span>
              </>
            );

            if (item.isAnchor) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className="flex flex-col items-center gap-1 active:scale-95 transition-transform"
                >
                  {content}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex flex-col items-center gap-1 active:scale-95 transition-transform"
              >
                {content}
              </Link>
            );
          })}
        </div>
      </div>

      {/* BANNER PROGRAM & TIPS MITRA */}
      <Link
        href="/merchant/products/new"
        className="bg-white rounded-2xl p-3.5 border border-zinc-200/80 shadow-2xs flex items-center justify-between gap-3 hover:border-emerald-300 transition"
      >
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-11 h-11 rounded-2xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
            <Megaphone className="w-5 h-5" />
          </div>
          <div className="min-w-0">
            <p className="text-xs sm:text-sm font-extrabold text-zinc-950 truncate">
              Tips Laris Mitra
            </p>
            <p className="text-[11px] text-zinc-500 truncate mt-0.5">
              Lengkapi foto menu &amp; stok agar orderan makin lancar.
            </p>
          </div>
        </div>
        <ChevronRight className="w-5 h-5 text-zinc-400 shrink-0" />
      </Link>
    </div>
  );
}