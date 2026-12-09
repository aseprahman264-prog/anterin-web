'use client';

import { MapPin, Crosshair, Loader2, ExternalLink } from 'lucide-react';

interface ProfileLocationCardProps {
  address: string;
  latitude: number | null;
  longitude: number | null;
  gettingLocation: boolean;
  onChangeAddress: (val: string) => void;
  onDetectLocation: () => void;
}

export default function ProfileLocationCard({
  address,
  latitude,
  longitude,
  gettingLocation,
  onChangeAddress,
  onDetectLocation,
}: ProfileLocationCardProps) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-8 h-8 rounded-xl bg-rose-50 text-[#E60023] flex items-center justify-center shrink-0">
            <MapPin className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <h2 className="text-sm font-extrabold text-[#1F1F1F] truncate">
              Alamat &amp; Titik Jemput Kurir
            </h2>
            <p className="text-[11px] text-zinc-500 truncate">
              Patokan lokasi agar kurir cepat sampai
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={onDetectLocation}
          disabled={gettingLocation}
          className="px-3 py-2 rounded-xl bg-[#1F1F1F] hover:bg-[#E60023] text-white text-xs font-extrabold flex items-center gap-1.5 transition cursor-pointer shrink-0 shadow-2xs"
        >
          {gettingLocation ? (
            <Loader2 className="w-3.5 h-3.5 animate-spin" />
          ) : (
            <Crosshair className="w-3.5 h-3.5 text-[#2ECC71]" />
          )}
          <span>{latitude ? 'Perbarui GPS' : 'Kunci GPS'}</span>
        </button>
      </div>

      <textarea
        rows={3}
        required
        placeholder="Tulis alamat lengkap beserta patokan jalan agar kurir mudah menemukan toko..."
        value={address}
        onChange={(e) => onChangeAddress(e.target.value)}
        className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
      />

      {latitude && longitude ? (
        <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50/70 border border-emerald-200 text-xs">
          <span className="text-[#1F1F1F] font-semibold">
            Titik GPS terkunci ({latitude.toFixed(5)}, {longitude.toFixed(5)})
          </span>
          <a
            href={`https://www.google.com/maps?q=${latitude},${longitude}`}
            target="_blank"
            rel="noopener noreferrer"
            className="font-extrabold text-[#27AE60] hover:underline flex items-center gap-1 shrink-0"
          >
            Cek Maps <ExternalLink className="w-3 h-3" />
          </a>
        </div>
      ) : (
        <p className="text-[11px] text-amber-700 bg-amber-50 border border-amber-200 rounded-xl px-3.5 py-2 font-semibold">
          Titik koordinat GPS belum dikunci. Tekan tombol &ldquo;Kunci GPS&rdquo; saat berada di toko.
        </p>
      )}
    </div>
  );
}