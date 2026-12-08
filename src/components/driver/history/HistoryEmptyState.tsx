/* eslint-disable @next/next/no-img-element */
'use client';

import { Calendar } from 'lucide-react';

interface HistoryEmptyStateProps {
  isFiltered?: boolean;
}

export default function HistoryEmptyState({ isFiltered = false }: HistoryEmptyStateProps) {
  return (
    <div className="bg-white p-6 sm:p-8 rounded-3xl border border-zinc-200/85 shadow-xs text-center flex flex-col items-center justify-center space-y-3">
      {/* Maskot Kurir ANTERiN Sedang Mencari Riwayat */}
      <div className="relative w-32 h-32 sm:w-36 sm:h-36 flex items-center justify-center">
        <div className="absolute inset-0 rounded-full bg-red-50/60 scale-90 blur-xl animate-pulse" />
        <img
          src="/images/driver/history-empty.png"
          alt="Belum ada riwayat"
          className="relative z-10 w-full h-full object-contain drop-shadow-md"
        />
      </div>

      <div className="space-y-1 max-w-sm">
        <h3 className="text-sm sm:text-base font-black text-zinc-900 flex items-center justify-center gap-1.5">
          <Calendar className="w-4 h-4 text-red-600" />
          {isFiltered ? 'Tidak ada pengantaran di periode ini' : 'Belum ada pengantaran selesai'}
        </h3>
        <p className="text-xs text-zinc-500 leading-relaxed">
          {isFiltered
            ? 'Coba ubah filter periode ke "Semua" atau tunggu orderan berikutnya masuk.'
            : 'Ambil orderan di halaman Beranda dan selesaikan pengantaran untuk melihat riwayatmu di sini.'}
        </p>
      </div>
    </div>
  );
}