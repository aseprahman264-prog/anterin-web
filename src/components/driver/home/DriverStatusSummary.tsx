'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Lock } from 'lucide-react';
import { DRIVER_GRID_MENUS, DRIVER_STAT_ICONS } from './driverMenu';

interface DriverStatusSummaryProps {
  loading?: boolean;
  walletBalance: number;
  minBalance: number;
  isBalanceSufficient: boolean;
  availableCount: number;
  activeCount: number;
  totalEarnings: number;
  completedCount: number;
}

export default function DriverStatusSummary({
  loading = false,
  walletBalance,
  minBalance,
  isBalanceSufficient,
  availableCount,
  activeCount,
  totalEarnings,
  completedCount,
}: DriverStatusSummaryProps) {
  const getBadgeCount = (id: string) => {
    if (id === 'order-masuk') return availableCount;
    if (id === 'sedang-antar') return activeCount;
    return 0;
  };

  return (
    <div className="space-y-4">
      {/* 3 KARTU RINGKAS ATAS */}
      <div className="grid grid-cols-3 gap-2.5">
        <Link
          href="/driver/wallet"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-red-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src={DRIVER_STAT_ICONS.saldoDeposit}
            alt="Saldo Deposit"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Saldo Deposit</span>
          {loading ? (
            <span className="h-4 w-16 mt-1 rounded-md bg-zinc-200/80 animate-pulse" />
          ) : (
            <span
              className={`text-xs sm:text-sm font-black tracking-tight mt-0.5 truncate max-w-full ${
                isBalanceSufficient ? 'text-zinc-950' : 'text-red-600'
              }`}
            >
              Rp {walletBalance.toLocaleString('id-ID')}
            </span>
          )}
        </Link>

        <Link
          href="/driver/history"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-green-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src={DRIVER_STAT_ICONS.totalOngkir}
            alt="Total Ongkir"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Total Ongkir</span>
          {loading ? (
            <span className="h-4 w-16 mt-1 rounded-md bg-zinc-200/80 animate-pulse" />
          ) : (
            <span className="text-xs sm:text-sm font-black tracking-tight text-green-600 mt-0.5 truncate max-w-full">
              Rp {totalEarnings.toLocaleString('id-ID')}
            </span>
          )}
        </Link>

        <Link
          href="/driver/history"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-zinc-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src={DRIVER_STAT_ICONS.selesaiAntar}
            alt="Selesai Antar"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Selesai Antar</span>
          {loading ? (
            <span className="h-4 w-14 mt-1 rounded-md bg-zinc-200/80 animate-pulse" />
          ) : (
            <span className="text-xs sm:text-sm font-black tracking-tight text-zinc-950 mt-0.5">
              {completedCount} Order
            </span>
          )}
        </Link>
      </div>

      {/* GRID MENU 4 KOLOM × 2 BARIS */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-zinc-200/70">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {DRIVER_GRID_MENUS.map((item) => {
            const badge = getBadgeCount(item.id);
            const cardContent = (
              <>
                <div className="relative w-[72px] h-[72px] rounded-2xl bg-[#f9fafb] border border-zinc-200/75 group-hover:border-red-400 group-hover:bg-white group-hover:shadow-sm flex items-center justify-center p-0.5 transition">
                  <Image
                    src={item.iconSrc}
                    alt={item.label}
                    width={68}
                    height={68}
                    className="w-full h-full object-contain group-hover:scale-105 transition-transform"
                  />
                  {!loading && badge > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-1.5 min-w-[21px] h-5 px-1.5 rounded-full text-[10px] font-black flex items-center justify-center shadow-sm ring-2 ring-white ${item.badgeColor}`}
                    >
                      {badge}
                    </span>
                  )}
                </div>
                <span className="text-[11px] font-bold text-zinc-800 text-center leading-tight">
                  {item.label}
                </span>
              </>
            );

            if (item.isAnchor) {
              return (
                <a
                  key={item.id}
                  href={item.href}
                  className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <Link
                key={item.id}
                href={item.href}
                className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
              >
                {cardContent}
              </Link>
            );
          })}
        </div>
      </div>

      {/* BANNER PERINGATAN SALDO KURANG */}
      {!loading && !isBalanceSufficient && (
        <div className="bg-red-50 border border-red-200 p-3.5 rounded-2xl flex items-center justify-between gap-2.5">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-red-100 text-red-600 flex items-center justify-center shrink-0">
              <Lock className="w-4 h-4" />
            </span>
            <p className="text-[11px] font-bold text-red-800 leading-snug">
              Saldo deposit di bawah batas minimum (Rp {minBalance.toLocaleString('id-ID')}). Isi saldo untuk mulai narik.
            </p>
          </div>
          <Link
            href="/driver/wallet"
            className="px-3.5 py-2 rounded-xl bg-red-600 hover:bg-red-700 text-white text-[11px] font-extrabold shrink-0 transition"
          >
            Top Up
          </Link>
        </div>
      )}
    </div>
  );
}