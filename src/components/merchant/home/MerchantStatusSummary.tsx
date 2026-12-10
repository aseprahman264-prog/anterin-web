'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import {
  BellRing,
  Clock,
  PackageCheck,
  PlusCircle,
  PackagePlus,
  Pin,
  Printer,
  Wallet,
  BookOpen,
  BarChart3,
  History,
  TicketPercent,
  Users,
  UserCog,
  QrCode,
  Receipt,
  CalendarClock,
  Star,
  Store,
  Headphones,
  LayoutGrid,
} from 'lucide-react';
import { MERCHANT_GRID_MENUS } from './merchantMenu';

interface MerchantStatusSummaryProps {
  loading?: boolean;
  totalRevenue: number;
  todayRevenue?: number;
  completedCount: number;
  productsCount: number;
  pendingCount: number;
  activeCount: number;
  todayOrdersCount?: number;
  todayItemsSold?: number;
  storeRating?: string;
}

function getFallbackIconStyle(id: string) {
  switch (id) {
    case 'pesanan-masuk':
      return { Icon: BellRing, color: 'text-rose-600' };
    case 'sedang-proses':
      return { Icon: Clock, color: 'text-amber-600' };
    case 'atur-stok':
      return { Icon: PackageCheck, color: 'text-[#00AA13]' };
    case 'tambah-menu':
      return { Icon: PlusCircle, color: 'text-teal-600' };
    case 'menu-paket':
      return { Icon: PackagePlus, color: 'text-emerald-600' };
    case 'etalase-pin':
      return { Icon: Pin, color: 'text-orange-500' };
    case 'cetak-nota':
      return { Icon: Printer, color: 'text-sky-600' };
    case 'tarik-saldo':
      return { Icon: Wallet, color: 'text-sky-600' };
    case 'mutasi-dana':
      return { Icon: BookOpen, color: 'text-[#00AA13]' };
    case 'laporan-omzet':
      return { Icon: BarChart3, color: 'text-[#00AA13]' };
    case 'riwayat-order':
      return { Icon: History, color: 'text-cyan-600' };
    case 'promo-toko':
      return { Icon: TicketPercent, color: 'text-rose-500' };
    case 'pelanggan-setia':
      return { Icon: Users, color: 'text-amber-600' };
    case 'akses-kasir':
      return { Icon: UserCog, color: 'text-teal-600' };
    case 'qr-toko':
      return { Icon: QrCode, color: 'text-[#00AA13]' };
    case 'catatan-modal':
      return { Icon: Receipt, color: 'text-amber-600' };
    case 'jam-buka':
      return { Icon: CalendarClock, color: 'text-orange-600' };
    case 'ulasan-toko':
      return { Icon: Star, color: 'text-amber-500' };
    case 'profil-toko':
      return { Icon: Store, color: 'text-[#00AA13]' };
    default:
      return { Icon: Headphones, color: 'text-zinc-700' };
  }
}

export default function MerchantStatusSummary({
  loading = false,
  pendingCount,
  activeCount,
}: MerchantStatusSummaryProps) {
  const [failedIcons, setFailedIcons] = useState<Record<string, boolean>>({});

  const markFailed = (key: string) => {
    setFailedIcons((prev) => ({ ...prev, [key]: true }));
  };

  const getBadgeCount = (id: string) => {
    if (id === 'pesanan-masuk') return pendingCount;
    if (id === 'sedang-proses') return activeCount;
    return 0;
  };

  return (
    <div className="bg-white rounded-3xl p-4 sm:p-5 border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex items-center gap-2.5 min-w-0">
        <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
          <LayoutGrid className="w-4.5 h-4.5" />
        </span>
        <div className="min-w-0">
          <h2 className="text-sm sm:text-base font-extrabold text-[#1F1F1F] truncate">
            Fitur Mitra
          </h2>
          <p className="text-[11px] text-zinc-500 font-medium truncate">
            Kelola operasional &amp; keuangan toko
          </p>
        </div>
      </div>

      <div className="grid grid-cols-4 gap-x-1.5 gap-y-4 sm:gap-x-3 sm:gap-y-5">
        {MERCHANT_GRID_MENUS.map((item) => {
          const badge = getBadgeCount(item.id);
          const { Icon: FallbackIcon, color } = getFallbackIconStyle(item.id);
          const isFailed = Boolean(failedIcons[item.id]);

          const content = (
            <>
              {/* Ikon 3D diperbesar & melayang tanpa background kotak */}
              <div className="relative w-16 h-16 sm:w-20 sm:h-20 flex items-center justify-center transition-transform duration-200 group-hover:scale-108 group-active:scale-95">
                {!isFailed ? (
                  <Image
                    src={item.iconSrc}
                    alt={item.label}
                    width={80}
                    height={80}
                    unoptimized
                    onError={() => markFailed(item.id)}
                    className="w-full h-full object-contain scale-105 drop-shadow-[0_4px_8px_rgba(0,0,0,0.08)]"
                  />
                ) : (
                  <FallbackIcon className={`w-9 h-9 stroke-[2.1] ${color}`} />
                )}

                {!loading && badge > 0 && (
                  <span
                    className={`absolute -top-0.5 -right-0.5 min-w-[20px] h-[20px] px-1 rounded-full text-[10px] font-black flex items-center justify-center ring-2 ring-white shadow-2xs ${
                      item.badgeColor || 'bg-[#E60023] text-white'
                    }`}
                  >
                    {badge}
                  </span>
                )}
              </div>
              <span className="text-[11px] sm:text-xs font-extrabold text-[#1F1F1F] group-hover:text-[#00AA13] text-center leading-tight line-clamp-1 transition-colors">
                {item.label}
              </span>
            </>
          );

          if (item.isAnchor) {
            return (
              <a
                key={item.id}
                href={item.href}
                className="group flex flex-col items-center gap-1"
              >
                {content}
              </a>
            );
          }

          return (
            <Link
              key={item.id}
              href={item.href}
              className="group flex flex-col items-center gap-1"
            >
              {content}
            </Link>
          );
        })}
      </div>
    </div>
  );
}