'use client';

import {
  Navigation,
  ChevronRight,
  Utensils,
  FileBadge2,
  ShieldCheck,
  Clock,
  Info,
} from 'lucide-react';

export interface StoreInfoData {
  id: string;
  store_name: string;
  description?: string | null;
  address?: string | null;
  phone?: string | null;
  category?: string | null;
  halal_cert?: string | null;
  nib_number?: string | null;
  open_hours?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

interface StoreInfoSectionProps {
  merchant: StoreInfoData;
  distanceLabel?: string;
}

export default function StoreInfoSection({
  merchant,
  distanceLabel = '2.4km',
}: StoreInfoSectionProps) {
  const fullAddress =
    merchant.address?.trim() || 'Alamat lengkap mitra terverifikasi di area layanan ANTERiN';

  const mapsQuery =
    merchant.latitude && merchant.longitude
      ? `${merchant.latitude},${merchant.longitude}`
      : encodeURIComponent(`${merchant.store_name} ${fullAddress}`);

  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${mapsQuery}`;

  return (
    <div className="p-3.5 sm:p-5 space-y-3">
      {/* Peta Lokasi Toko dengan Pin & Badge Jarak */}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="block relative h-36 sm:h-44 rounded-2xl overflow-hidden border border-zinc-200/80 bg-[#1B313E] group"
      >
        {/* Pola Visual Peta Gelap + Sungai + Jalan */}
        <svg
          viewBox="0 0 400 180"
          className="w-full h-full object-cover opacity-90"
          preserveAspectRatio="xMidYMid slice"
        >
          <rect width="400" height="180" fill="#1C313E" />
          <path
            d="M0,45 Q110,20 190,85 T400,70"
            fill="none"
            stroke="#2D556B"
            strokeWidth="12"
          />
          <path
            d="M40,180 Q130,110 210,125 T380,20"
            fill="none"
            stroke="#274659"
            strokeWidth="8"
          />
          <path
            d="M120,0 L165,90 L140,180"
            fill="none"
            stroke="#365A70"
            strokeWidth="4"
          />
          <path
            d="M230,0 L205,95 L265,180"
            fill="none"
            stroke="#365A70"
            strokeWidth="4"
          />
          <circle cx="200" cy="78" r="34" fill="#2ECC71" fillOpacity="0.14" />
        </svg>

        {/* Pin Resto di Tengah */}
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="-mt-4 flex flex-col items-center">
            <div className="w-10 h-10 rounded-full bg-[#E60023] border-2 border-white shadow-lg flex items-center justify-center text-white group-hover:scale-110 transition">
              <Utensils className="w-4 h-4" />
            </div>
            <div className="w-2.5 h-2.5 bg-[#E60023] rotate-45 -mt-1.5 border-r border-b border-white" />
          </div>
        </div>

        {/* Watermark Peta & Badge Jarak di Kanan Bawah */}
        <span className="absolute bottom-2.5 left-3 text-xs font-extrabold tracking-tight text-white/85">
          ANTERiN Maps
        </span>
        <span className="absolute bottom-2.5 right-3 px-2.5 py-1 rounded-md bg-white text-[#1F1F1F] text-[11px] font-extrabold shadow-sm">
          {distanceLabel}
        </span>
      </a>

      {/* Baris Alamat Lengkap (Klik untuk buka Google Maps) */}
      <a
        href={mapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="flex items-start justify-between gap-3 py-3 border-b border-zinc-100 hover:bg-zinc-50/70 rounded-xl px-1 transition"
      >
        <div className="flex items-start gap-2.5 min-w-0">
          <Navigation className="w-4 h-4 text-[#2ECC71] shrink-0 mt-0.5" />
          <p className="text-xs font-medium text-[#1F1F1F] leading-relaxed">{fullAddress}</p>
        </div>
        <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0 mt-0.5" />
      </a>

      {/* Baris Kategori */}
      <div className="flex items-center gap-2.5 py-2.5 border-b border-zinc-100 px-1">
        <Utensils className="w-4 h-4 text-[#E60023] shrink-0" />
        <p className="text-xs text-[#1F1F1F]">
          <span className="font-semibold text-zinc-600">Kategori: </span>
          <span className="font-bold">{merchant.category || 'Kuliner & Minuman'}</span>
        </p>
      </div>

      {/* Baris No. Sertifikasi (Halal) */}
      <div className="flex items-center justify-between gap-2 py-2.5 border-b border-zinc-100 px-1">
        <div className="flex items-center gap-2.5 min-w-0">
          <FileBadge2 className="w-4 h-4 text-[#2ECC71] shrink-0" />
          <p className="text-xs text-[#1F1F1F] truncate">
            <span className="font-semibold text-zinc-600">No. Sertifikasi (Halal): </span>
            <span className="font-bold">{merchant.halal_cert || '-'}</span>
          </p>
        </div>
        <Info className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
      </div>

      {/* Baris NIB */}
      <div className="flex items-center gap-2.5 py-2.5 border-b border-zinc-100 px-1">
        <ShieldCheck className="w-4 h-4 text-[#2ECC71] shrink-0" />
        <p className="text-xs text-[#1F1F1F]">
          <span className="font-semibold text-zinc-600">NIB: </span>
          <span className="font-bold">{merchant.nib_number || 'Mitra Terverifikasi ANTERiN'}</span>
        </p>
      </div>

      {/* Baris Jam Buka (WIB) */}
      <div className="py-2.5 px-1 space-y-2">
        <div className="flex items-center gap-2.5">
          <Clock className="w-4 h-4 text-[#E60023] shrink-0" />
          <p className="text-xs font-bold text-[#1F1F1F]">Jam Buka (WIB):</p>
        </div>

        <div className="pl-6 flex items-center justify-between max-w-xs text-xs text-zinc-600">
          <span>Sen-Min</span>
          <span className="font-semibold text-[#1F1F1F]">
            {merchant.open_hours || '00:00-23:59'}
          </span>
        </div>
      </div>
    </div>
  );
}