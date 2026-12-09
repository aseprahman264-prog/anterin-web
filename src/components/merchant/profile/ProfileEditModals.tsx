'use client';

import {
  X,
  Save,
  Loader2,
  Store,
  Tag,
  Phone,
  FileText,
  Clock,
  MapPin,
  Crosshair,
  ExternalLink,
  ImagePlus,
  CheckCircle2,
  Timer,
  Truck,
  ShoppingBag,
  ThumbsUp,
  Zap,
  Coins,
  BadgePercent,
  Flame,
  Crown,
  Award,
} from 'lucide-react';

export type ActiveProfileModal = 'identity' | 'hours' | 'location' | 'banner' | 'orderRules' | null;

const BADGE_OPTIONS = [
  {
    label: 'Menu Murah',
    activeClass: 'bg-emerald-500 text-white border-emerald-500 shadow-xs',
    idleClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    icon: Coins,
  },
  {
    label: 'Promo hemat',
    activeClass: 'bg-[#E60023] text-white border-[#E60023] shadow-xs',
    idleClass: 'bg-rose-50 text-[#E60023] border-rose-200 hover:bg-rose-100',
    icon: BadgePercent,
  },
  {
    label: 'Terlaris',
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    idleClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    icon: Flame,
  },
  {
    label: 'Porsi Jumbo',
    activeClass: 'bg-sky-500 text-white border-sky-500 shadow-xs',
    idleClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    icon: Crown,
  },
  {
    label: 'Siap Cepat',
    activeClass: 'bg-teal-500 text-white border-teal-500 shadow-xs',
    idleClass: 'bg-teal-50 text-teal-700 border-teal-200 hover:bg-teal-100',
    icon: Zap,
  },
  {
    label: 'Best Seller',
    activeClass: 'bg-orange-500 text-white border-orange-500 shadow-xs',
    idleClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
    icon: Award,
  },
];

interface ProfileEditModalsProps {
  activeModal: ActiveProfileModal;
  saving: boolean;
  gettingLocation: boolean;
  storeName: string;
  category: string;
  phone: string;
  description: string;
  openTime: string;
  closeTime: string;
  address: string;
  latitude: number | null;
  longitude: number | null;
  displayedStoreBanner: string | null;
  hasNewBannerFile: boolean;
  prepTimeMinutes: string;
  deliveryFee: string;
  minOrderAmount: string;
  storeBadges: string[];
  autoAcceptOrder: boolean;
  onChangeStoreName: (v: string) => void;
  onChangeCategory: (v: string) => void;
  onChangePhone: (v: string) => void;
  onChangeDescription: (v: string) => void;
  onChangeOpenTime: (v: string) => void;
  onChangeCloseTime: (v: string) => void;
  onChangeAddress: (v: string) => void;
  onDetectLocation: () => void;
  onSelectStoreBanner: (e: React.ChangeEvent<HTMLInputElement>) => void;
  onClearStoreBanner: () => void;
  onChangePrepTime: (v: string) => void;
  onChangeDeliveryFee: (v: string) => void;
  onChangeMinOrder: (v: string) => void;
  onToggleBadge: (badge: string) => void;
  onChangeAutoAccept: (v: boolean) => void;
  onClose: () => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function ProfileEditModals({
  activeModal,
  saving,
  gettingLocation,
  storeName,
  category,
  phone,
  description,
  openTime,
  closeTime,
  address,
  latitude,
  longitude,
  displayedStoreBanner,
  hasNewBannerFile,
  prepTimeMinutes,
  deliveryFee,
  minOrderAmount,
  storeBadges,
  autoAcceptOrder,
  onChangeStoreName,
  onChangeCategory,
  onChangePhone,
  onChangeDescription,
  onChangeOpenTime,
  onChangeCloseTime,
  onChangeAddress,
  onDetectLocation,
  onSelectStoreBanner,
  onClearStoreBanner,
  onChangePrepTime,
  onChangeDeliveryFee,
  onChangeMinOrder,
  onToggleBadge,
  onChangeAutoAccept,
  onClose,
  onSubmit,
}: ProfileEditModalsProps) {
  if (!activeModal) return null;

  const modalTitle =
    activeModal === 'identity'
      ? 'Ubah Profil & Kontak Toko'
      : activeModal === 'hours'
      ? 'Atur Jam Operasional'
      : activeModal === 'location'
      ? 'Alamat & Titik Jemput GPS'
      : activeModal === 'banner'
      ? 'Banner Utama Halaman Toko'
      : 'Aturan Pesanan, Ongkir & Label';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1F1F1F]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200 max-h-[90vh] flex flex-col"
      >
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
          <h3 className="text-sm sm:text-base font-extrabold text-[#1F1F1F]">{modalTitle}</h3>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={onSubmit} className="p-5 space-y-4 overflow-y-auto">
          {activeModal === 'identity' && (
            <>
              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5 text-[#E60023]" />
                  <span>Nama Toko / Usaha</span>
                </label>
                <input
                  type="text"
                  required
                  value={storeName}
                  onChange={(e) => onChangeStoreName(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                  <Tag className="w-3.5 h-3.5 text-orange-500" />
                  <span>Kategori Usaha</span>
                </label>
                <select
                  value={category}
                  onChange={(e) => onChangeCategory(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#E60023]"
                >
                  <option value="Makanan & Minuman">Makanan &amp; Minuman</option>
                  <option value="Kopi & Jajanan">Kopi &amp; Jajanan</option>
                  <option value="Sembako & Kelontong">Sembako &amp; Kelontong</option>
                  <option value="Apotek & Kesehatan">Apotek &amp; Kesehatan</option>
                  <option value="Lainnya">Lainnya</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                  <Phone className="w-3.5 h-3.5 text-[#2ECC71]" />
                  <span>WhatsApp Toko / Kasir</span>
                </label>
                <input
                  type="tel"
                  placeholder="Contoh: 081234567890"
                  value={phone}
                  onChange={(e) => onChangePhone(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                  <FileText className="w-3.5 h-3.5 text-sky-500" />
                  <span>Slogan / Deskripsi Singkat</span>
                </label>
                <textarea
                  rows={2}
                  placeholder="Spesialis ayam geprek sambal bawang & es teh jumbo..."
                  value={description}
                  onChange={(e) => onChangeDescription(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-sky-500"
                />
              </div>
            </>
          )}

          {activeModal === 'hours' && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">
                Tentukan jam buka dan tutup harian toko kamu agar pelanggan tahu kapan bisa memesan.
              </p>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#2ECC71]" />
                    <span>Jam Buka</span>
                  </label>
                  <input
                    type="time"
                    value={openTime}
                    onChange={(e) => onChangeOpenTime(e.target.value)}
                    className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                    <Clock className="w-3.5 h-3.5 text-[#E60023]" />
                    <span>Jam Tutup</span>
                  </label>
                  <input
                    type="time"
                    value={closeTime}
                    onChange={(e) => onChangeCloseTime(e.target.value)}
                    className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                  />
                </div>
              </div>
            </div>
          )}

          {activeModal === 'location' && (
            <div className="space-y-3">
              <div className="flex items-center justify-between gap-2">
                <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-[#E60023]" />
                  <span>Alamat Lengkap Toko</span>
                </label>
                <button
                  type="button"
                  onClick={onDetectLocation}
                  disabled={gettingLocation}
                  className="px-3 py-1.5 rounded-xl bg-[#1F1F1F] hover:bg-[#E60023] text-white text-[11px] font-extrabold flex items-center gap-1.5 transition cursor-pointer"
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
                placeholder="Tulis alamat lengkap beserta patokan jalan..."
                value={address}
                onChange={(e) => onChangeAddress(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
              />

              {latitude && longitude && (
                <div className="flex items-center justify-between px-3.5 py-2.5 rounded-xl bg-emerald-50/80 border border-emerald-200 text-xs">
                  <span className="text-[#1F1F1F] font-semibold">
                    GPS ({latitude.toFixed(5)}, {longitude.toFixed(5)})
                  </span>
                  <a
                    href={`https://www.google.com/maps?q=${latitude},${longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-extrabold text-[#27AE60] hover:underline flex items-center gap-1"
                  >
                    Cek Maps <ExternalLink className="w-3 h-3" />
                  </a>
                </div>
              )}
            </div>
          )}

          {activeModal === 'banner' && (
            <div className="space-y-3">
              <p className="text-xs text-zinc-500">
                Foto banner ini tampil di bagian paling atas saat pembeli membuka halaman tokomu
                (Rasio lebar 16:9, maks. 2MB).
              </p>

              {displayedStoreBanner ? (
                <div className="relative rounded-2xl overflow-hidden border border-zinc-200/80 bg-zinc-100 h-44 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={displayedStoreBanner}
                    alt="Banner Utama Toko"
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#1F1F1F] text-[11px] font-extrabold shadow-md cursor-pointer transition">
                      <ImagePlus className="w-3.5 h-3.5 text-[#2ECC71]" />
                      <span>Ganti</span>
                      <input
                        type="file"
                        accept="image/*"
                        onChange={onSelectStoreBanner}
                        className="hidden"
                      />
                    </label>
                    <button
                      type="button"
                      onClick={onClearStoreBanner}
                      title="Hapus banner"
                      className="w-8 h-8 rounded-xl bg-black/75 hover:bg-[#E60023] text-white flex items-center justify-center shadow-md transition cursor-pointer"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[10px] font-extrabold">
                    <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                    {hasNewBannerFile ? 'Siap disimpan' : 'Banner Toko Aktif'}
                  </span>
                </div>
              ) : (
                <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#2ECC71] bg-zinc-50/80 hover:bg-emerald-50/40 rounded-2xl p-5 flex flex-col items-center text-center gap-2.5 transition">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#2ECC71] flex items-center justify-center">
                    <ImagePlus className="w-6 h-6" />
                  </div>
                  <div>
                    <p className="text-xs font-extrabold text-[#1F1F1F]">
                      Pilih Foto Banner Header Toko
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Jika kosong, otomatis menampilkan foto menu unggulan tokomu.
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={onSelectStoreBanner}
                    className="hidden"
                  />
                </label>
              )}
            </div>
          )}

          {activeModal === 'orderRules' && (
            <div className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
                    <Timer className="w-3.5 h-3.5 text-amber-500" />
                    <span>Estimasi (Mnt)</span>
                  </label>
                  <input
                    type="number"
                    min={5}
                    max={120}
                    value={prepTimeMinutes}
                    onChange={(e) => onChangePrepTime(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
                    <Truck className="w-3.5 h-3.5 text-emerald-600" />
                    <span>Ongkir Toko</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    placeholder="Kosong = standar"
                    value={deliveryFee}
                    onChange={(e) => onChangeDeliveryFee(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>

                <div>
                  <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
                    <ShoppingBag className="w-3.5 h-3.5 text-sky-600" />
                    <span>Min. Order</span>
                  </label>
                  <input
                    type="number"
                    min={0}
                    step={1000}
                    value={minOrderAmount}
                    onChange={(e) => onChangeMinOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
                    <ThumbsUp className="w-3.5 h-3.5 text-[#2ECC71]" />
                    <span>Label Highlight Toko</span>
                  </label>
                  <span className="text-[11px] font-extrabold text-emerald-700">
                    {storeBadges.length}/3 dipilih
                  </span>
                </div>

                <div className="flex flex-wrap gap-1.5">
                  {BADGE_OPTIONS.map((item) => {
                    const active = storeBadges.includes(item.label);
                    const BadgeIcon = item.icon;
                    return (
                      <button
                        key={item.label}
                        type="button"
                        onClick={() => onToggleBadge(item.label)}
                        className={`px-2.5 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 border transition cursor-pointer ${
                          active ? item.activeClass : item.idleClass
                        }`}
                      >
                        <BadgeIcon className="w-3 h-3" />
                        <span>{item.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="p-3.5 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-3">
                <div className="flex items-start gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                    <Zap className="w-4 h-4 text-white" />
                  </span>
                  <div>
                    <p className="text-xs font-extrabold text-[#1F1F1F]">
                      Otomatis Terima Pesanan
                    </p>
                    <p className="text-[11px] text-zinc-600">
                      Order masuk langsung panggil kurir tanpa klik terima manual.
                    </p>
                  </div>
                </div>
                <input
                  type="checkbox"
                  checked={autoAcceptOrder}
                  onChange={(e) => onChangeAutoAccept(e.target.checked)}
                  className="w-5 h-5 accent-[#2ECC71] cursor-pointer shrink-0"
                />
              </div>
            </div>
          )}

          <div className="flex items-center justify-end gap-2 pt-2 border-t border-zinc-100">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 cursor-pointer"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-xl bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Simpan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}