'use client';

import Link from 'next/link';
import {
  ClipboardList,
  Package,
  Wallet,
  Store,
  ChevronRight,
  Compass,
} from 'lucide-react';

const QUICK_GUIDES = [
  {
    id: 'orders',
    title: 'Cara Terima & Proses Pesanan',
    desc: 'Konfirmasi order masuk, siapkan pesanan & serahkan ke kurir',
    href: '/merchant/orders',
    icon: ClipboardList,
    iconBg: 'bg-[#E6F7E8]',
    iconColor: 'text-[#00AA13]',
  },
  {
    id: 'products',
    title: 'Atur Stok & Kategori Menu',
    desc: 'Tandai menu habis, ubah harga, ongkir & label highlight',
    href: '/merchant/products',
    icon: Package,
    iconBg: 'bg-orange-50',
    iconColor: 'text-orange-500',
  },
  {
    id: 'withdraw',
    title: 'Pencairan Saldo Penjualan',
    desc: 'Atur rekening bank/e-wallet dan ajukan tarik dana',
    href: '/merchant/withdraw',
    icon: Wallet,
    iconBg: 'bg-sky-50',
    iconColor: 'text-sky-600',
  },
  {
    id: 'profile',
    title: 'Buka/Tutup Toko & Titik GPS',
    desc: 'Atur jadwal operasional, banner toko & koordinat jemput',
    href: '/merchant/profile',
    icon: Store,
    iconBg: 'bg-teal-50',
    iconColor: 'text-teal-600',
  },
];

export default function HelpQuickGuidesCard() {
  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3.5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
        <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
          <Compass className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-[#1F1F1F]">Pintasan Panduan &amp; Fitur</h2>
          <p className="text-[11px] text-zinc-500">
            Akses cepat ke pengaturan operasional utama toko kamu
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
        {QUICK_GUIDES.map((item) => {
          const Icon = item.icon;
          return (
            <Link
              key={item.id}
              href={item.href}
              className="p-3.5 rounded-2xl border border-zinc-200/80 hover:border-[#00AA13]/50 bg-zinc-50/40 hover:bg-[#E6F7E8]/40 flex items-center justify-between gap-3 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                <span
                  className={`w-10 h-10 rounded-xl ${item.iconBg} ${item.iconColor} flex items-center justify-center shrink-0`}
                >
                  <Icon className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-[#1F1F1F] truncate">{item.title}</p>
                  <p className="text-[11px] text-zinc-500 line-clamp-1 mt-0.5">{item.desc}</p>
                </div>
              </div>

              <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
            </Link>
          );
        })}
      </div>
    </div>
  );
}