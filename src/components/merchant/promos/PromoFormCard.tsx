'use client';

import {
  TicketPercent,
  Sparkles,
  ImagePlus,
  X,
  Tag,
  Layers,
  BadgePercent,
  ShoppingBag,
  Loader2,
  Plus,
} from 'lucide-react';

interface PromoFormCardProps {
  saving: boolean;
  promoTitle: string;
  promoCode: string;
  promoType: 'percent' | 'fixed';
  promoValue: string;
  promoMinOrder: string;
  promoBannerPreview: string | null;
  onChangeTitle: (v: string) => void;
  onChangeCode: (v: string) => void;
  onChangeType: (v: 'percent' | 'fixed') => void;
  onChangeValue: (v: string) => void;
  onChangeMinOrder: (v: string) => void;
  onSelectBanner: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearBanner: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PromoFormCard({
  saving,
  promoTitle,
  promoCode,
  promoType,
  promoValue,
  promoMinOrder,
  promoBannerPreview,
  onChangeTitle,
  onChangeCode,
  onChangeType,
  onChangeValue,
  onChangeMinOrder,
  onSelectBanner,
  onClearBanner,
  onSubmit,
}: PromoFormCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
            <TicketPercent className="w-4 h-4 text-white" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">Buat Promo &amp; Banner Baru</h2>
            <p className="text-[11px] text-zinc-500">
              Upload poster desain promo buatanmu agar tampil di beranda pembeli
            </p>
          </div>
        </div>
        <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
          <Sparkles className="w-3 h-3 text-[#2ECC71]" />
          Tampil di Beranda
        </span>
      </div>

      {/* Area Upload Desain Banner Promo */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1.5">
          <ImagePlus className="w-3.5 h-3.5 text-[#2ECC71]" />
          <span>Desain Banner / Poster Promo</span>
          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
            Maks. 2MB
          </span>
        </label>

        {promoBannerPreview ? (
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#2ECC71]/40 bg-[#1F1F1F] aspect-video max-h-56 w-full">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={promoBannerPreview}
              alt="Preview Desain Promo"
              className="w-full h-full object-cover"
            />
            <button
              type="button"
              onClick={onClearBanner}
              title="Hapus gambar"
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/75 hover:bg-[#E60023] text-white flex items-center justify-center shadow-md transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[10px] font-extrabold backdrop-blur-xs">
              <Sparkles className="w-3 h-3 text-amber-400" />
              Preview Tampilan di Pembeli
            </span>
          </div>
        ) : (
          <label className="cursor-pointer border-2 border-dashed border-emerald-300 hover:border-[#2ECC71] bg-emerald-50/40 hover:bg-emerald-50/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 transition">
            <div className="w-14 h-14 rounded-2xl bg-[#2ECC71] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ImagePlus className="w-6 h-6 text-white" />
            </div>
            <div className="text-center sm:text-left">
              <p className="text-xs font-extrabold text-[#1F1F1F]">
                Upload Desain Poster / Banner Promo
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5">
                Kreasi bebas (Canva / Foto Produk). Akan tampil langsung di beranda pelanggan.
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              onChange={onSelectBanner}
              className="hidden"
            />
          </label>
        )}
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <Tag className="w-3.5 h-3.5 text-amber-500" />
            <span>Judul Promo</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: Promo Jumat Berkah Seblak"
            value={promoTitle}
            onChange={(e) => onChangeTitle(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <TicketPercent className="w-3.5 h-3.5 text-[#2ECC71]" />
            <span>Kode Voucher</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: JUMATHEMAT"
            value={promoCode}
            onChange={(e) => onChangeCode(e.target.value.toUpperCase())}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-mono font-extrabold uppercase text-emerald-700 focus:outline-none focus:border-[#2ECC71]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <Layers className="w-3.5 h-3.5 text-teal-600" />
            <span>Jenis Potongan</span>
          </label>
          <select
            value={promoType}
            onChange={(e) => onChangeType(e.target.value as 'percent' | 'fixed')}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#2ECC71]"
          >
            <option value="percent">Persen (%)</option>
            <option value="fixed">Nominal (Rp)</option>
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <BadgePercent className="w-3.5 h-3.5 text-emerald-600" />
            <span>{promoType === 'percent' ? 'Besar Diskon (%)' : 'Potongan Harga (Rp)'}</span>
          </label>
          <input
            type="number"
            required
            min={1}
            placeholder={promoType === 'percent' ? 'Contoh: 15' : 'Contoh: 5000'}
            value={promoValue}
            onChange={(e) => onChangeValue(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <ShoppingBag className="w-3.5 h-3.5 text-sky-600" />
            <span>Min. Belanja (Rp)</span>
          </label>
          <input
            type="number"
            min={0}
            value={promoMinOrder}
            onChange={(e) => onChangeMinOrder(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto px-5 py-3 bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
      >
        {saving ? (
          <Loader2 className="w-4 h-4 animate-spin text-white" />
        ) : (
          <Plus className="w-4 h-4 text-white" />
        )}
        <span>Tayangkan Promo Toko</span>
      </button>
    </form>
  );
}