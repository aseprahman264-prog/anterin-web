'use client';

import { Headphones, MessageCircle, ShieldAlert } from 'lucide-react';

interface SupportHeroHeaderProps {
  openTicketsCount: number;
}

export default function SupportHeroHeader({ openTicketsCount }: SupportHeroHeaderProps) {
  const adminWhatsapp = process.env.NEXT_PUBLIC_ADMIN_WHATSAPP || '6281234567890';
  const waText = encodeURIComponent(
    'Halo Admin ANTERiN, saya Mitra Kurir membutuhkan bantuan operasional.'
  );

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-red-500/20 blur-2xl" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/10 border border-white/15 text-zinc-200">
          <Headphones className="w-3.5 h-3.5 text-emerald-400" />
          Pusat Bantuan Mitra ANTERiN
        </span>

        <span className="text-xs font-extrabold text-amber-300">
          {openTicketsCount} Tiket Aktif
        </span>
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Ada Kendala di Jalan?
          </h1>
          <p className="text-xs text-zinc-300 max-w-md leading-relaxed">
            Cek panduan cepat di bawah atau kirim laporan kendala agar tim operasional ANTERiN
            segera membantu.
          </p>
        </div>

        <a
          href={`https://wa.me/${adminWhatsapp}?text=${waText}`}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center gap-2 px-4 py-3 rounded-2xl bg-emerald-500 hover:bg-emerald-600 text-zinc-950 text-xs font-black transition shadow-lg shadow-emerald-500/20 shrink-0"
        >
          <MessageCircle className="w-4 h-4" />
          Chat WhatsApp Admin
        </a>
      </div>

      <div className="relative z-10 p-3 rounded-2xl bg-red-500/15 border border-red-400/25 flex items-center gap-2.5 text-[11px] text-red-100 font-semibold">
        <ShieldAlert className="w-4 h-4 text-red-400 shrink-0" />
        <span>
          Untuk keadaan darurat kecelakaan atau paket hilang saat pengantaran aktif, segera
          hubungi WhatsApp Admin di atas.
        </span>
      </div>
    </div>
  );
}