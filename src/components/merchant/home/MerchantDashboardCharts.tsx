'use client';

import { useMemo } from 'react';
import {
  TrendingUp,
  TrendingDown,
  Wallet,
  Banknote,
  CalendarDays,
} from 'lucide-react';

export interface DailySalesPoint {
  label: string;
  dateKey: string;
  total: number;
}

interface MerchantDashboardChartsProps {
  loading: boolean;
  todayRevenue: number;
  yesterdayRevenue: number;
  totalRevenue: number;
  dailySales: DailySalesPoint[];
  hideBalance: boolean;
}

export default function MerchantDashboardCharts({
  loading,
  todayRevenue,
  yesterdayRevenue,
  totalRevenue,
  dailySales,
  hideBalance,
}: MerchantDashboardChartsProps) {
  const formatRupiah = (val: number) =>
    hideBalance ? 'Rp •••••••' : `Rp ${val.toLocaleString('id-ID')}`;

  const growthPercent = useMemo(() => {
    if (yesterdayRevenue <= 0) return todayRevenue > 0 ? 100 : 0;
    return Number((((todayRevenue - yesterdayRevenue) / yesterdayRevenue) * 100).toFixed(1));
  }, [todayRevenue, yesterdayRevenue]);

  const weeklyTotal = useMemo(
    () => dailySales.reduce((sum, d) => sum + d.total, 0),
    [dailySales]
  );

  const chartGeometry = useMemo(() => {
    const width = 320;
    const height = 105;
    const padX = 14;
    const padTop = 26;
    const padBottom = 10;
    const usableW = width - padX * 2;
    const usableH = height - padTop - padBottom;

    const points =
      dailySales.length > 0
        ? dailySales
        : [
            { label: 'Sen', dateKey: '1', total: 0 },
            { label: 'Sel', dateKey: '2', total: 0 },
            { label: 'Rab', dateKey: '3', total: 0 },
            { label: 'Kam', dateKey: '4', total: 0 },
            { label: 'Jum', dateKey: '5', total: 0 },
            { label: 'Sab', dateKey: '6', total: 0 },
            { label: 'Min', dateKey: '7', total: 0 },
          ];

    const maxVal = Math.max(...points.map((p) => p.total), 10000);

    const coords = points.map((pt, idx) => {
      const x =
        points.length === 1
          ? width / 2
          : padX + (idx / (points.length - 1)) * usableW;
      const ratio = pt.total / maxVal;
      const y = padTop + usableH - ratio * usableH;
      return { ...pt, x, y };
    });

    let linePath = '';
    coords.forEach((pt, idx) => {
      if (idx === 0) {
        linePath += `M ${pt.x} ${pt.y}`;
      } else {
        const prev = coords[idx - 1];
        const midX = (prev.x + pt.x) / 2;
        linePath += ` C ${midX} ${prev.y}, ${midX} ${pt.y}, ${pt.x} ${pt.y}`;
      }
    });

    const first = coords[0];
    const last = coords[coords.length - 1];
    const areaPath = `${linePath} L ${last.x} ${height} L ${first.x} ${height} Z`;

    const peakCoord = coords.reduce(
      (best, cur) => (cur.total > best.total ? cur : best),
      coords[0]
    );

    return { width, height, coords, linePath, areaPath, peakCoord };
  }, [dailySales]);

  return (
    <div className="space-y-3.5">
      {/* 1. HERO CARD PUTIH BERSIH DENGAN WATERMARK ICON */}
      <div className="relative rounded-3xl bg-white p-5 border border-zinc-200/85 shadow-xs overflow-hidden">
        {/* Watermark Ikon Halus */}
        <Wallet
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-32 h-32 text-emerald-600/[0.045] -rotate-12"
        />

        <div className="relative z-10 grid grid-cols-2 divide-x divide-zinc-200/80">
          {/* Kolom Kiri: Total Penjualan Hari Ini */}
          <div className="pr-3.5 space-y-2 min-w-0">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200/70 text-[11px] font-extrabold">
              <Banknote className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span className="truncate">Penjualan Hari Ini</span>
            </span>

            {loading ? (
              <div className="h-8 w-32 rounded-xl bg-zinc-200/80 animate-pulse" />
            ) : (
              <p className="text-xl sm:text-2xl font-black tracking-tight text-emerald-600 tabular-nums leading-tight truncate">
                {formatRupiah(todayRevenue)}
              </p>
            )}

            <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
              <span
                className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                  growthPercent >= 0
                    ? 'bg-emerald-100 text-emerald-700'
                    : 'bg-rose-100 text-rose-700'
                }`}
              >
                {growthPercent >= 0 ? (
                  <TrendingUp className="w-3 h-3" />
                ) : (
                  <TrendingDown className="w-3 h-3" />
                )}
                {growthPercent >= 0 ? `+${growthPercent}%` : `${growthPercent}%`}
              </span>
              <span className="text-[11px] text-zinc-500 font-medium">
                dari kemarin
              </span>
            </div>
          </div>

          {/* Kolom Kanan: Saldo Tersedia */}
          <div className="pl-3.5 space-y-2 min-w-0 flex flex-col justify-between">
            <div className="space-y-2 min-w-0">
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200/70 text-[11px] font-extrabold">
                <Wallet className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span className="truncate">Saldo Tersedia</span>
              </span>

              {loading ? (
                <div className="h-8 w-32 rounded-xl bg-zinc-200/80 animate-pulse" />
              ) : (
                <p className="text-xl sm:text-2xl font-black tracking-tight text-zinc-950 tabular-nums leading-tight truncate">
                  {formatRupiah(totalRevenue)}
                </p>
              )}
            </div>

            <p className="text-[11px] text-sky-700 font-semibold pt-0.5 truncate">
              Pendapatan bersih toko
            </p>
          </div>
        </div>
      </div>

      {/* 2. GRAFIK PERFORMA PENJUALAN DENGAN ICON PADA 7 HARI TERAKHIR & WATERMARK ICON */}
      <div className="relative bg-white rounded-3xl p-4 sm:p-5 border border-zinc-200/80 shadow-2xs space-y-3 overflow-hidden">
        {/* Watermark Ikon Halus */}
        <TrendingUp
          aria-hidden="true"
          className="pointer-events-none absolute -right-3 -top-3 w-28 h-28 text-indigo-600/[0.045] -rotate-6"
        />

        <div className="relative z-10 flex items-start justify-between gap-2">
          <div className="flex items-start gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-indigo-50 border border-indigo-200/70 text-indigo-600 flex items-center justify-center shrink-0 mt-0.5">
              <TrendingUp className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-zinc-950">
                  Performa Penjualan
                </h2>
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 border border-indigo-200/70 text-indigo-700 text-[10px] font-extrabold">
                  <CalendarDays className="w-3 h-3 text-indigo-600 shrink-0" />
                  <span>7 Hari Terakhir</span>
                </span>
              </div>
              {loading ? (
                <div className="h-6 w-32 rounded bg-zinc-200/80 animate-pulse mt-1" />
              ) : (
                <p className="text-lg sm:text-xl font-black text-zinc-950 tabular-nums mt-0.5">
                  {formatRupiah(weeklyTotal)}
                </p>
              )}
            </div>
          </div>
        </div>

        <div className="relative z-10 pt-1">
          <svg
            viewBox={`0 0 ${chartGeometry.width} ${chartGeometry.height}`}
            className="w-full h-28 overflow-visible"
          >
            <defs>
              <linearGradient id="merchantSalesArea" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#10B981" stopOpacity="0.28" />
                <stop offset="100%" stopColor="#10B981" stopOpacity="0.01" />
              </linearGradient>
            </defs>

            {[26, 60, 95].map((yPos) => (
              <line
                key={yPos}
                x1="10"
                y1={yPos}
                x2={chartGeometry.width - 10}
                y2={yPos}
                stroke="#F4F4F5"
                strokeWidth="1"
              />
            ))}

            <path d={chartGeometry.areaPath} fill="url(#merchantSalesArea)" />
            <path
              d={chartGeometry.linePath}
              fill="none"
              stroke="#059669"
              strokeWidth="2.75"
              strokeLinecap="round"
            />

            {chartGeometry.coords.map((pt) => {
              const isPeak =
                chartGeometry.peakCoord &&
                pt.dateKey === chartGeometry.peakCoord.dateKey &&
                pt.total > 0;
              return (
                <g key={pt.dateKey}>
                  {isPeak && (
                    <line
                      x1={pt.x}
                      y1={pt.y}
                      x2={pt.x}
                      y2={chartGeometry.height - 8}
                      stroke="#059669"
                      strokeWidth="1.2"
                      strokeDasharray="3 3"
                    />
                  )}
                  <circle
                    cx={pt.x}
                    cy={pt.y}
                    r={isPeak ? 4.5 : 3}
                    fill={isPeak ? '#059669' : '#FFFFFF'}
                    stroke="#059669"
                    strokeWidth="2"
                  />
                </g>
              );
            })}
          </svg>

          <div className="grid grid-cols-7 text-center pt-1">
            {chartGeometry.coords.map((pt) => (
              <span
                key={pt.dateKey}
                className="text-[10px] font-bold text-zinc-400"
              >
                {pt.label}
              </span>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}