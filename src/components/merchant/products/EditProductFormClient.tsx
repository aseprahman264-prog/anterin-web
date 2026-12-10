/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  Utensils,
  Loader2,
  Pencil,
  MessageSquare,
  Camera,
  Save,
  Tag,
  Clock,
  Truck,
  Check,
  BadgePercent,
  Sparkles,
  PlusCircle,
} from 'lucide-react';
import {
  AVAILABLE_BADGES,
  BADGE_STYLES,
  MerchantProductDefaults,
  getCategoryStyle,
  getProductCategoriesList,
} from './productCatalogHelpers';

export default function EditProductFormClient({ productId }: { productId: string }) {
  const router = useRouter();

  const [loading, setLoading] = useState(true);
  const [allCategoryChips, setAllCategoryChips] = useState<string[]>([
    'Makanan Berat',
    'Minuman',
    'Cemilan',
  ]);
  const [merchantDefaults, setMerchantDefaults] = useState<MerchantProductDefaults>({
    prepTime: 15,
    deliveryFee: null,
    badges: ['Menu Murah', 'Promo hemat'],
  });

  const [editName, setEditName] = useState('');
  const [editPrice, setEditPrice] = useState('');
  const [editCategories, setEditCategories] = useState<string[]>([]);
  const [editDescription, setEditDescription] = useState('');
  const [editPrepTime, setEditPrepTime] = useState('');
  const [editDeliveryFee, setEditDeliveryFee] = useState('');
  const [editBadges, setEditBadges] = useState<string[]>([]);
  const [editImageUrl, setEditImageUrl] = useState<string | null>(null);

  const [uploadingImage, setUploadingImage] = useState(false);
  const [savingEdit, setSavingEdit] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadProduct = useCallback(async () => {
    if (!productId) return;
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) {
      setLoading(false);
      return;
    }

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, menu_categories, prep_time_minutes, delivery_fee, store_badges')
      .eq('owner_id', user.id)
      .single();

    if (mData) {
      const defaults: MerchantProductDefaults = {
        prepTime: Number(mData.prep_time_minutes ?? 15),
        deliveryFee:
          mData.delivery_fee !== null && mData.delivery_fee !== undefined
            ? Number(mData.delivery_fee)
            : null,
        badges: Array.isArray(mData.store_badges)
          ? mData.store_badges
          : ['Menu Murah', 'Promo hemat'],
      };
      setMerchantDefaults(defaults);

      const { data: pData } = await supabase
        .from('products')
        .select('*')
        .eq('id', productId)
        .eq('merchant_id', mData.id)
        .single();

      if (pData) {
        const prodCats = getProductCategoriesList(pData);
        const storeCats =
          Array.isArray(mData.menu_categories) && mData.menu_categories.length > 0
            ? mData.menu_categories
            : ['Makanan Berat', 'Minuman', 'Cemilan'];

        setAllCategoryChips(Array.from(new Set([...storeCats, ...prodCats])));
        setEditName(pData.name || '');
        setEditPrice(String(pData.price || 0));
        setEditCategories(prodCats);
        setEditDescription(pData.description || '');
        setEditPrepTime(
          pData.prep_time_minutes !== null && pData.prep_time_minutes !== undefined
            ? String(pData.prep_time_minutes)
            : ''
        );
        setEditDeliveryFee(
          pData.delivery_fee !== null && pData.delivery_fee !== undefined
            ? String(pData.delivery_fee)
            : ''
        );
        setEditBadges(Array.isArray(pData.badges) ? pData.badges : [...defaults.badges]);
        setEditImageUrl(pData.image_url || null);
      }
    }
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadProduct();
    })();
    return () => {
      active = false;
    };
  }, [loadProduct]);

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
    if (!file || !productId) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Foto Terlalu Besar',
        message: 'Ukuran foto menu maksimal 2 MB agar tampil cepat di aplikasi pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setUploadingImage(true);
    try {
      const ext = file.name.split('.').pop();
      const filePath = `products/prod-${productId}-${Date.now()}.${ext}`;

      const { error: upErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (upErr) throw upErr;

      const { data: pub } = supabase.storage.from('avatars').getPublicUrl(filePath);
      setEditImageUrl(pub.publicUrl);
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Unggah Foto',
        message: err.message || 'Terjadi kesalahan saat mengunggah foto produk.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setUploadingImage(false);
    }
  };

  const handleSaveEdit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!productId) return;

    const numericPrice = Number(editPrice);
    if (!editName.trim() || isNaN(numericPrice) || numericPrice <= 0) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Belum Valid',
        message: 'Nama menu wajib diisi dan harga harus lebih dari Rp 0.',
        confirmText: 'Perbaiki',
        onConfirm: closeModal,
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
      .eq('id', productId);

    setSavingEdit(false);

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Perubahan',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      router.push('/merchant/products');
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat data menu..." />;
  }

  return (
    <div className="max-w-2xl space-y-4">
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center gap-3 overflow-hidden">
        <Pencil
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <Link
          href="/merchant/products"
          className="relative z-10 p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-[#1F1F1F] hover:border-zinc-400 hover:bg-zinc-100 transition shrink-0"
          title="Kembali ke Katalog Menu"
        >
          <ArrowLeft className="w-4 h-4" />
        </Link>

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Pencil className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
              Edit Menu Produk
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Perbarui foto, harga, kategori, ongkir &amp; label highlight produk
            </p>
          </div>
        </div>
      </div>

      <form
        onSubmit={handleSaveEdit}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
      >
        <div className="flex items-center gap-4 p-3.5 rounded-2xl bg-zinc-50/80 border border-zinc-200/75">
          <div className="relative w-20 h-20 sm:w-24 sm:h-24 rounded-2xl bg-orange-50/50 border border-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
            {editImageUrl ? (
              <img src={editImageUrl} alt={editName} className="w-full h-full object-cover" />
            ) : (
              <Utensils className="w-8 h-8 text-orange-400" />
            )}
            <label className="absolute bottom-1.5 right-1.5 w-7 h-7 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white flex items-center justify-center cursor-pointer shadow-sm transition">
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

          <div className="text-xs text-zinc-500 space-y-1">
            <p className="font-extrabold text-[#1F1F1F] flex items-center gap-1">
              <Camera className="w-3.5 h-3.5 text-[#00AA13]" /> Foto Produk
            </p>
            <p className="leading-relaxed">
              Ketuk ikon kamera hijau pada foto untuk mengganti gambar menu (maks. 2 MB).
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <Utensils className="w-3.5 h-3.5 text-orange-500" />
              <span>Nama Menu / Barang</span>
              <span className="text-[#E60023]">*</span>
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
              <BadgePercent className="w-3.5 h-3.5 text-[#00AA13]" />
              <span>Harga Jual (Rp)</span>
              <span className="text-[#E60023]">*</span>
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

        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-violet-600" /> Kategori Etalase Menu{' '}
              <span className="text-zinc-400 font-normal">(Bisa pilih lebih dari 1)</span>
            </label>
            <Link
              href="/merchant/products/categories"
              className="text-[11px] font-bold text-[#00AA13] hover:underline flex items-center gap-0.5"
            >
              <PlusCircle className="w-3 h-3" /> Kelola Kategori
            </Link>
          </div>
          <div className="flex flex-wrap gap-2">
            {allCategoryChips.map((cat, idx) => {
              const active = editCategories.includes(cat);
              const style = getCategoryStyle(cat, idx);
              const CatIcon = style.Icon;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleEditCategory(cat)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                    active ? style.active : style.idle
                  }`}
                >
                  {active ? (
                    <Check className="w-3.5 h-3.5 text-white" />
                  ) : (
                    <CatIcon className={`w-3.5 h-3.5 ${style.iconColor}`} />
                  )}
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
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
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-orange-500"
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
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Label Highlight Produk Ini{' '}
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
                  className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                    active ? bStyle.activeClass : bStyle.idleClass
                  }`}
                >
                  <BIcon className="w-3.5 h-3.5" />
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
            rows={3}
            value={editDescription}
            onChange={(e) => setEditDescription(e.target.value)}
            placeholder="Contoh: Ayam geprek sambal bawang pedas level 1-5..."
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div className="flex items-center gap-2.5 pt-2">
          <Link
            href="/merchant/products"
            className="px-4 py-3.5 rounded-xl border border-zinc-200 text-xs sm:text-sm font-bold text-zinc-600 hover:bg-zinc-50 flex items-center justify-center gap-1.5 transition"
          >
            <span>Batal</span>
          </Link>
          <button
            type="submit"
            disabled={savingEdit || uploadingImage}
            className="flex-1 py-3.5 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
          >
            {savingEdit ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>Menyimpan Perubahan...</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan</span>
              </>
            )}
          </button>
        </div>
      </form>

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}