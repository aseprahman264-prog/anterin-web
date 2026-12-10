'use client';

import {
  TicketPercent,
  Store,
  ImagePlus,
  X,
  Tag,
  Layers,
  BadgePercent,
  ShoppingBag,
  Loader2,
  Plus,
  Pencil,
  Check,
  Eye,
} from 'lucide-react';

interface PromoFormCardProps {
  saving: boolean;
  isEditing?: boolean;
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
  onCancelEdit?: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function PromoFormCard({
  saving,
  isEditing = false,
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
  onCancelEdit,
  onSubmit,
}: PromoFormCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      className={`bg-white p-5 rounded-3xl border shadow-2xs space-y-4 transition ${
        isEditing ? 'border-[#00AA13] ring-2 ring-[#00AA13]/15' : 'border-zinc-200/80'
      }`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <span
            className={`w-9 h-9 rounded-xl text-white flex items-center justify-center shrink-0 shadow-xs ${
              isEditing ? 'bg-[#00AA13]' : 'bg-amber-500'
            }`}
          >
            {isEditing ? (
              <Pencil className="w-4 h-4 text-white" />
            ) : (
              <TicketPercent className="w-4 h-4 text-white" />
            )}
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">
              {isEditing ? 'Edit Promo & Voucher' : 'Buat Promo & Banner Baru'}
            </h2>
            <p className="text-[11px] text-zinc-500">
              {isEditing
                ? 'Ubah rincian promo atau ganti desain banner di bawah ini'
                : 'Upload poster desain promo buatanmu agar tampil di beranda pembeli'}
            </p>
          </div>
        </div>

        {isEditing ? (
          <button
            type="button"
            onClick={onCancelEdit}
            className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-extrabold transition cursor-pointer shrink-0"
          >
            <X className="w-3.5 h-3.5" />
            <span>Batal Edit</span>
          </button>
        ) : (
          <span className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 text-[10px] font-extrabold">
            <Store className="w-3 h-3 text-[#00AA13]" />
            <span>Tampil di Beranda</span>
          </span>
        )}
      </div>

      {/* Area Upload Desain Banner Promo */}
      <div>
        <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1.5">
          <ImagePlus className="w-3.5 h-3.5 text-[#00AA13]" />
          <span>Desain Banner / Poster Promo</span>
          <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
            Maks. 2MB
          </span>
        </label>

        {promoBannerPreview ? (
          <div className="relative rounded-2xl overflow-hidden border-2 border-[#00AA13]/40 bg-[#F4F6F4] aspect-video max-h-48 w-full flex items-center justify-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={promoBannerPreview}
              alt="Preview Desain Promo"
              className="w-full h-full object-contain"
            />
            <button
              type="button"
              onClick={onClearBanner}
              title="Hapus gambar"
              className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-zinc-900/75 hover:bg-[#E60023] text-white flex items-center justify-center shadow-md transition cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
            <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-[#00880F]/90 text-white text-[10px] font-extrabold backdrop-blur-xs">
              <Eye className="w-3 h-3 text-white" />
              <span>Preview Tampilan di Pembeli</span>
            </span>
          </div>
        ) : (
          <label className="cursor-pointer border-2 border-dashed border-[#00AA13]/40 hover:border-[#00AA13] bg-[#E6F7E8]/45 hover:bg-[#E6F7E8]/80 rounded-2xl p-4 flex flex-col sm:flex-row items-center gap-3.5 transition">
            <div className="w-12 h-12 rounded-2xl bg-[#00AA13] text-white flex items-center justify-center shrink-0 shadow-xs">
              <ImagePlus className="w-5 h-5 text-white" />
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
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <TicketPercent className="w-3.5 h-3.5 text-[#00AA13]" />
            <span>Kode Voucher</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: JUMATHEMAT"
            value={promoCode}
            onChange={(e) => onChangeCode(e.target.value.toUpperCase())}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-mono font-extrabold uppercase text-[#00880F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <Layers className="w-3.5 h-3.5 text-[#00AA13]" />
            <span>Jenis Potongan</span>
          </label>
          <select
            value={promoType}
            onChange={(e) => onChangeType(e.target.value as 'percent' | 'fixed')}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#00AA13]"
          >
            <option value="percent">Persen (%)</option>
            <option value="fixed">Nominal (Rp)</option>
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
            <BadgePercent className="w-3.5 h-3.5 text-[#00AA13]" />
            <span>{promoType === 'percent' ? 'Besar Diskon (%)' : 'Potongan Harga (Rp)'}</span>
          </label>
          <input
            type="number"
            required
            min={1}
            placeholder={promoType === 'percent' ? 'Contoh: 15' : 'Contoh: 5000'}
            value={promoValue}
            onChange={(e) => onChangeValue(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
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
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-5 py-3 bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
        >
          {saving ? (
            <Loader2 className="w-4 h-4 animate-spin text-white" />
          ) : isEditing ? (
            <Check className="w-4 h-4 text-white" />
          ) : (
            <Plus className="w-4 h-4 text-white" />
          )}
          <span>{isEditing ? 'Simpan Perubahan Promo' : 'Tayangkan Promo Toko'}</span>
        </button>

        {isEditing && onCancelEdit && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="w-full sm:w-auto px-4 py-3 bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-extrabold rounded-xl transition cursor-pointer"
          >
            Batal
          </button>
        )}
      </div>
    </form>
  );
}