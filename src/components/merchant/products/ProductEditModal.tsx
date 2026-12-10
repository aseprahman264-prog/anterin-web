/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import { ModalVariant } from '@/components/ui/CustomModal';
import {
  Utensils,
  Loader2,
  Pencil,
  MessageSquare,
  X,
  Camera,
  Save,
  Tag,
  Clock,
  Truck,
  Check,
  BadgePercent,
} from 'lucide-react';
import {
  AVAILABLE_BADGES,
  BADGE_STYLES,
  MerchantProductDefaults,
  getCategoryStyle,
  getProductCategoriesList,
} from './productCatalogHelpers';

interface ProductEditModalProps {
  product: any;
  allCategoryChips: string[];
  merchantDefaults: MerchantProductDefaults;
  onClose: () => void;
  onSaved: () => void;
  onNotify: (cfg: {
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText?: string;
  }) => void;
}

export default function ProductEditModal({
  product,
  allCategoryChips,
  merchantDefaults,
  onClose,
  onSaved,
  onNotify,
}: ProductEditModalProps) {
  const [editName, setEditName] = useState(product.name || '');
  const [editPrice, setEditPrice] = useState(String(product.price || 0));
  const [editCategories, setEditCategories] = useState<string[]>(() =>
    getProductCategoriesList(product)
  );
  const [editDescription, setEditDescription] = useState(product.description || '');
  const [editPrepTime, setEditPrepTime] = useState(
    product.prep_time_minutes !== null && product.prep_time_minutes !== undefined
      ? String(product.prep_time_minutes)
      : ''
  );
  const [editDeliveryFee, setEditDeliveryFee] = useState(
    product.delivery_fee !== null && product.delivery_fee !== undefined
      ? String(product.delivery_fee)
      : ''
  );
  const [editBadges, setEditBadges] = useState<string[]>(() =>
    Array.isArray(product.badges) ? product.badges : [...merchantDefaults.badges]
  );
  const [editImageUrl, setEditImageUrl] = useState<string | null>(product.image_url || null);
  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const toggleEditCategory = (cat: string) => {
    setEditCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleEditBadge = (badge: string) => {
    setEditBadges((prev) => {
      if (prev.includes(badge)) return prev.filter((b) => b !== badge);
      if (prev.length >= 3) return [...prev.slice(1), badge];
      return [...prev, badge];
    });
  };

  const handleUploadEditImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      onNotify({
        variant: 'warning',
        title: 'Ukuran Foto Terlalu Besar',
        message: 'Ukuran foto menu maksimal 2 MB agar tampil cepat di aplikasi pembeli.',
        confirmText: 'Mengerti',
      });
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `products/prod-${product.id}-${Date.now()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setEditImageUrl(pub.publicUrl);
    } catch (err: any) {
      onNotify({
        variant: 'warning',
        title: 'Gagal Unggah Foto',
        message: err.message || 'Terjadi kesalahan saat mengunggah foto produk.',
        confirmText: 'Tutup',
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();

    const numericPrice = Number(editPrice);
    if (!editName.trim() || isNaN(numericPrice) || numericPrice <= 0) {
      onNotify({
        variant: 'warning',
        title: 'Data Belum Valid',
        message: 'Nama menu wajib diisi dan harga harus lebih dari Rp 0.',
        confirmText: 'Perbaiki',
      });
      return;
    }

    const parsedPrep =
      editPrepTime.trim() === '' ? null : Math.max(5, Number(editPrepTime) || 15);
    const parsedDelivery =
      editDeliveryFee.trim() === '' ? null : Math.max(0, Number(editDeliveryFee) || 0);

    setSavingEdit(true);
    const { error } = await supabase
      .from('products')
      .update({
        name: editName.trim(),
        price: numericPrice,
        category: editCategories[0] || null,
        categories: editCategories,
        description: editDescription.trim(),
        prep_time_minutes: parsedPrep,
        delivery_fee: parsedDelivery,
        badges: editBadges,
        image_url: editImageUrl,
      })
      .eq('id', product.id);

    setSavingEdit(false);

    if (error) {
      onNotify({
        variant: 'warning',
        title: 'Gagal Menyimpan Perubahan',
        message: error.message,
        confirmText: 'Tutup',
      });
    } else {
      onSaved();
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#1F1F1F]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white w-full max-w-lg rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-[#1F1F1F] text-white px-5 py-4 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2">
            <span className="w-7 h-7 rounded-xl bg-sky-500 text-white flex items-center justify-center">
              <Pencil className="w-3.5 h-3.5" />
            </span>
            <h2 className="font-extrabold text-sm">Edit Menu &amp; Pengaturan Produk</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <form onSubmit={handleSaveEdit} className="p-5 space-y-4 overflow-y-auto">
          <div className="flex items-center gap-4">
            <div className="relative w-20 h-20 rounded-2xl bg-orange-50/50 border border-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
              {editImageUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img src={editImageUrl} alt={editName} className="w-full h-full object-cover" />
              ) : (
                <Utensils className="w-7 h-7 text-orange-400" />
              )}
              <label className="absolute bottom-1 right-1 w-7 h-7 rounded-xl bg-sky-500 hover:bg-sky-600 text-white flex items-center justify-center cursor-pointer shadow-sm transition">
                {uploadingImage ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <Camera className="w-3.5 h-3.5" />
                )}
                <input
                  type="file"
                  accept="image/*"
                  disabled={uploadingImage}
                  onChange={handleUploadEditImage}
                  className="hidden"
                />
              </label>
            </div>

            <div className="text-xs text-zinc-500 space-y-0.5">
              <p className="font-extrabold text-[#1F1F1F] flex items-center gap-1">
                <Camera className="w-3.5 h-3.5 text-sky-500" /> Foto Produk
              </p>
              <p>Klik ikon kamera biru pada foto untuk mengganti gambar menu (maks. 2MB).</p>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                <Utensils className="w-3.5 h-3.5 text-orange-500" /> Nama Menu / Barang
              </label>
              <input
                type="text"
                required
                value={editName}
                onChange={(e) => setEditName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                <BadgePercent className="w-3.5 h-3.5 text-[#00AA13]" /> Harga Jual (Rp)
              </label>
              <input
                type="number"
                required
                min={500}
                value={editPrice}
                onChange={(e) => setEditPrice(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>
          </div>

          {/* Multi-Select Kategori Menu */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-violet-600" /> Kategori Menu{' '}
              <span className="text-zinc-400 font-normal">(Bisa pilih lebih dari 1)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {allCategoryChips.map((cat, idx) => {
                const active = editCategories.includes(cat);
                const style = getCategoryStyle(cat, idx);
                const CatIcon = style.Icon;
                return (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => toggleEditCategory(cat)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                      active ? style.active : style.idle
                    }`}
                  >
                    {active ? (
                      <Check className="w-3 h-3 text-white" />
                    ) : (
                      <CatIcon className={`w-3 h-3 ${style.iconColor}`} />
                    )}
                    <span>{cat}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Settingan Khusus Produk: Estimasi Menit & Ongkir */}
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-500" /> Estimasi Siap (Menit)
              </label>
              <input
                type="number"
                min={5}
                max={120}
                placeholder={`Default toko (${merchantDefaults.prepTime} mnt)`}
                value={editPrepTime}
                onChange={(e) => setEditPrepTime(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-orange-500"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-sky-500" /> Ongkir Produk Ini (Rp)
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                placeholder="Kosong = ikut toko/app"
                value={editDeliveryFee}
                onChange={(e) => setEditDeliveryFee(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-sky-500"
              />
            </div>
          </div>

          {/* Pilihan Label Highlight */}
          <div className="space-y-1.5">
            <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-amber-500" /> Label Highlight Produk Ini{' '}
              <span className="text-zinc-400 font-normal">(Maks. 3 label)</span>
            </label>
            <div className="flex flex-wrap gap-1.5">
              {AVAILABLE_BADGES.map((badge) => {
                const active = editBadges.includes(badge);
                const bStyle = BADGE_STYLES[badge];
                const BIcon = bStyle.icon;
                return (
                  <button
                    key={badge}
                    type="button"
                    onClick={() => toggleEditBadge(badge)}
                    className={`px-2.5 py-1.5 rounded-xl text-[11px] font-extrabold flex items-center gap-1 border transition cursor-pointer ${
                      active ? bStyle.activeClass : bStyle.idleClass
                    }`}
                  >
                    <BIcon className="w-3 h-3" />
                    <span>{badge}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <MessageSquare className="w-3.5 h-3.5 text-indigo-500" /> Deskripsi Menu
            </label>
            <textarea
              rows={2}
              value={editDescription}
              onChange={(e) => setEditDescription(e.target.value)}
              placeholder="Contoh: Ayam geprek sambal bawang pedas level 1-5..."
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-indigo-500"
            />
          </div>

          <div className="flex items-center justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 flex items-center gap-1 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
              <span>Batal</span>
            </button>
            <button
              type="submit"
              disabled={savingEdit || uploadingImage}
              className="px-5 py-2.5 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {savingEdit ? (
                <Loader2 className="w-3.5 h-3.5 animate-spin" />
              ) : (
                <Save className="w-3.5 h-3.5" />
              )}
              <span>Simpan Perubahan</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}