'use client';

import { Store, Camera, Loader2, Power, Clock } from 'lucide-react';

interface ProfileHeaderCardProps {
  storeName: string;
  category: string;
  logoUrl: string | null;
  uploadingLogo: boolean;
  isOpen: boolean;
  openTime: string;
  closeTime: string;
  onUploadLogo: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onToggleOpen: (next: boolean) => void;
  onChangeOpenTime: (val: string) => void;
  onChangeCloseTime: (val: string) => void;
}

export default function ProfileHeaderCard({
  storeName,
  category,
  logoUrl,
  uploadingLogo,
  isOpen,
  openTime,
  closeTime,
  onUploadLogo,
  onToggleOpen,
  onChangeOpenTime,
  onChangeCloseTime,
}: ProfileHeaderCardProps) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      {/* Baris Atas: Logo Toko + Nama Toko + Pill Status */}
      <div className="flex items-center justify-between gap-3">
        <div className="flex items-center gap-3.5 min-w-0">
          <div className="relative shrink-0">
            <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden bg-orange-50/60 border border-zinc-200 flex items-center justify-center shadow-2xs">
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={logoUrl}
                  alt={storeName}
                  className="w-full h-full object-cover"
                />
              ) : (
                <Store className="w-8 h-8 text-[#E60023]" />
              )}
            </div>

            <label
              title="Ganti Logo Toko"
              className="absolute -bottom-1.5 -right-1.5 w-7 h-7 rounded-xl bg-[#1F1F1F] hover:bg-[#E60023] text-white flex items-center justify-center shadow-sm cursor-pointer transition border-2 border-white"
            >
              {uploadingLogo ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Camera className="w-3.5 h-3.5" />
              )}
              <input
                type="file"
                accept="image/*"
                disabled={uploadingLogo}
                onChange={onUploadLogo}
                className="hidden"
              />
            </label>
          </div>

          <div className="min-w-0">
            <h1 className="text-base sm:text-xl font-extrabold text-[#1F1F1F] truncate">
              {storeName || 'Profil Toko'}
            </h1>
            <p className="text-xs font-semibold text-zinc-500 truncate mt-0.5">{category}</p>
            <p className="text-[11px] text-zinc-400 mt-0.5 hidden sm:block">
              Ketuk ikon kamera untuk mengganti foto/logo toko
            </p>
          </div>
        </div>

        <span
          className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 shrink-0 ${
            isOpen
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : 'bg-rose-50 text-[#E60023] border border-rose-200'
          }`}
        >
          <span
            className={`w-2 h-2 rounded-full ${
              isOpen ? 'bg-[#2ECC71] animate-pulse' : 'bg-[#E60023]'
            }`}
          />
          <span>{isOpen ? 'Toko Buka' : 'Toko Tutup'}</span>
        </span>
      </div>

      {/* Baris Kontrol Cepat: Saklar Buka/Tutup + Jam Operasional */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-3.5 border-t border-zinc-100">
        <button
          type="button"
          onClick={() => onToggleOpen(!isOpen)}
          className={`p-3 rounded-2xl border flex items-center justify-between gap-3 text-left transition cursor-pointer ${
            isOpen
              ? 'bg-emerald-50/70 border-emerald-200 hover:bg-emerald-50'
              : 'bg-rose-50/70 border-rose-200 hover:bg-rose-50'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <span
              className={`w-9 h-9 rounded-xl flex items-center justify-center text-white shrink-0 ${
                isOpen ? 'bg-[#2ECC71]' : 'bg-[#E60023]'
              }`}
            >
              <Power className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#1F1F1F]">
                {isOpen ? 'Menerima Pesanan' : 'Tutup Sementara'}
              </p>
              <p className="text-[11px] text-zinc-500 truncate">
                Ketuk untuk {isOpen ? 'menutup' : 'membuka'} toko
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold text-white shrink-0 ${
              isOpen ? 'bg-[#2ECC71]' : 'bg-[#E60023]'
            }`}
          >
            {isOpen ? 'ON' : 'OFF'}
          </span>
        </button>

        <div className="p-3 rounded-2xl bg-zinc-50/80 border border-zinc-200/80 flex flex-col justify-center">
          <span className="text-[11px] font-extrabold text-zinc-600 flex items-center gap-1 mb-1.5">
            <Clock className="w-3.5 h-3.5 text-amber-500" />
            <span>Jam Operasional Harian</span>
          </span>
          <div className="flex items-center gap-2">
            <input
              type="time"
              value={openTime}
              onChange={(e) => onChangeOpenTime(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-xl text-xs font-extrabold text-[#1F1F1F] focus:outline-none focus:border-amber-500"
            />
            <span className="text-xs font-bold text-zinc-400">–</span>
            <input
              type="time"
              value={closeTime}
              onChange={(e) => onChangeCloseTime(e.target.value)}
              className="w-full px-2.5 py-1.5 bg-white border border-zinc-200 rounded-xl text-xs font-extrabold text-[#1F1F1F] focus:outline-none focus:border-amber-500"
            />
          </div>
        </div>
      </div>
    </div>
  );
}