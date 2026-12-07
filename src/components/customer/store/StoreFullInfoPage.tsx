'use client';

import { ArrowLeft, ShieldCheck, Clock } from 'lucide-react';
import StoreInfoSection, { StoreInfoData } from './StoreInfoSection';

interface StoreFullInfoPageProps {
  merchant: StoreInfoData;
  reviewsCount: number;
  onBack: () => void;
}

export default function StoreFullInfoPage({
  merchant,
  reviewsCount,
  onBack,
}: StoreFullInfoPageProps) {
  return (
    <div className="min-h-screen bg-white animate-page-enter">
      <div className="max-w-2xl mx-auto">
        {/* Header Halaman Informasi */}
        <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-3.5 sm:px-5 py-3 flex items-center gap-3 border-b border-zinc-100">
          <button
            type="button"
            onClick={onBack}
            aria-label="Kembali ke Toko"
            className="w-9 h-9 rounded-full hover:bg-zinc-100 text-[#E60023] flex items-center justify-center cursor-pointer transition shrink-0"
          >
            <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
          </button>
          <h1 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">Informasi</h1>
        </header>

        {/* Identitas Toko & Ringkasan Penilaian + Estimasi Waktu */}
        <div className="px-4 sm:px-5 pt-4 pb-1 space-y-1.5">
          <div className="flex items-center gap-2">
            <span className="w-5 h-5 rounded-full bg-[#2ECC71] text-white flex items-center justify-center shrink-0">
              <ShieldCheck className="w-3.5 h-3.5" />
            </span>
            <h2 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F] uppercase tracking-tight">
              {merchant.store_name}
            </h2>
          </div>

          <div className="flex items-center gap-2 text-xs text-zinc-600">
            <span className="font-semibold">{reviewsCount} Penilaian</span>
            <span className="text-zinc-300">|</span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <Clock className="w-3.5 h-3.5 text-[#E60023]" />
              25 min
            </span>
          </div>
        </div>

        {/* Peta + Alamat + Kategori + Sertifikasi + NIB + Jam Buka */}
        <StoreInfoSection merchant={merchant} />
      </div>
    </div>
  );
}