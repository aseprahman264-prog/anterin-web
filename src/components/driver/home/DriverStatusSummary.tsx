'use client';

import Link from 'next/link';
import Image from 'next/image';
import { Lock } from 'lucide-react';

interface DriverStatusSummaryProps {
  walletBalance: number;
  minBalance: number;
  isBalanceSufficient: boolean;
  availableCount: number;
  activeCount: number;
  totalEarnings: number;
  completedCount: number;
}

export default function DriverStatusSummary({
  walletBalance,
  minBalance,
  isBalanceSufficient,
  availableCount,
  activeCount,
  totalEarnings,
  completedCount,
}: DriverStatusSummaryProps) {
  const menuItems = [
    {
      label: 'Order Masuk',
      href: '#radar-order',
      isAnchor: true,
      iconSrc: '/icons/driver/order-masuk.png',
      badge: availableCount,
      badgeColor: 'bg-red-600 text-white',
    },
    {
      label: 'Sedang Antar',
      href: '/driver/active',
      isAnchor: false,
      iconSrc: '/icons/driver/sedang-antar.png',
      badge: activeCount,
      badgeColor: 'bg-green-600 text-white',
    },
    {
      label: 'Top Up Saldo',
      href: '/driver/wallet',
      isAnchor: false,
      iconSrc: '/icons/driver/top-up.png',
      badge: 0,
      badgeColor: '',
    },
    {
      label: 'Tarik Dana',
      href: '/driver/wallet',
      isAnchor: false,
      iconSrc: '/icons/driver/tarik-dana.png',
      badge: 0,
      badgeColor: '',
    },
    {
      label: 'Riwayat Order',
      href: '/driver/history',
      isAnchor: false,
      iconSrc: '/icons/driver/riwayat-order.png',
      badge: 0,
      badgeColor: '',
    },
    {
      label: 'Pendapatan',
      href: '/driver/history',
      isAnchor: false,
      iconSrc: '/icons/driver/pendapatan.png',
      badge: 0,
      badgeColor: '',
    },
    {
      label: 'Peta Rute',
      href: '/driver/active',
      isAnchor: false,
      iconSrc: '/icons/driver/peta-rute.png',
      badge: 0,
      badgeColor: '',
    },
    {
      label: 'Akun Mitra',
      href: '/driver/profile',
      isAnchor: false,
      iconSrc: '/icons/driver/akun-mitra.png',
      badge: 0,
      badgeColor: '',
    },
  ];

  return (
    <div className="space-y-4">
      {/* 3 KARTU RINGKAS ATAS DENGAN IKON MASKOT PNG LEBIH BESAR */}
      <div className="grid grid-cols-3 gap-2.5">
        <Link
          href="/driver/wallet"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-red-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src="/icons/driver/saldo-deposit.png"
            alt="Saldo Deposit"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Saldo Deposit</span>
          <span
            className={`text-xs sm:text-sm font-black tracking-tight mt-0.5 truncate max-w-full ${
              isBalanceSufficient ? 'text-zinc-950' : 'text-red-600'
            }`}
          >
            Rp {walletBalance.toLocaleString('id-ID')}
          </span>
        </Link>

        <Link
          href="/driver/history"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-green-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src="/icons/driver/total-ongkir.png"
            alt="Total Ongkir"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Total Ongkir</span>
          <span className="text-xs sm:text-sm font-black tracking-tight text-green-600 mt-0.5 truncate max-w-full">
            Rp {totalEarnings.toLocaleString('id-ID')}
          </span>
        </Link>

        <Link
          href="/driver/history"
          className="bg-white rounded-2xl p-3 shadow-md shadow-zinc-950/5 border border-zinc-200/80 hover:border-zinc-400 flex flex-col items-center text-center transition active:scale-95"
        >
          <Image
            src="/icons/driver/selesai-antar.png"
            alt="Selesai Antar"
            width={60}
            height={60}
            className="w-14 h-14 object-contain mb-1"
          />
          <span className="text-[10px] font-bold text-zinc-500 leading-tight">Selesai Antar</span>
          <span className="text-xs sm:text-sm font-black tracking-tight text-zinc-950 mt-0.5">
            {completedCount} Order
          </span>
        </Link>
      </div>

      {/* GRID MENU 4 KOLOM × 2 BARIS DENGAN IKON MASKOT PNG LEBIH BESAR */}
      <div className="bg-white rounded-3xl p-4 shadow-sm border border-zinc-200/70">
        <div className="grid grid-cols-4 gap-x-2 gap-y-4">
          {menuItems.map((item) => {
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
                  {item.badge > 0 && (
                    <span
                      className={`absolute -top-1.5 -right-1.5 min-w-[21px] h-5 px-1.5 rounded-full text-[10px] font-black flex items-center justify-center shadow-sm ring-2 ring-white ${item.badgeColor}`}
                    >
                      {item.badge}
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
                  key={item.label}
                  href={item.href}
                  className="flex flex-col items-center gap-1.5 group active:scale-95 transition-transform"
                >
                  {cardContent}
                </a>
              );
            }

            return (
              <Link
                key={item.label}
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
      {!isBalanceSufficient && (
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