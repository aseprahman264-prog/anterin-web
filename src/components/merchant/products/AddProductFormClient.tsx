/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  PlusCircle,
  Upload,
  Loader2,
  ArrowLeft,
  Tag,
  Check,
  Utensils,
  BadgePercent,
  Clock,
  Truck,
  Sparkles,
  MessageSquare,
  Camera,
} from 'lucide-react';
import {
  AVAILABLE_BADGES,
  BADGE_STYLES,
  getCategoryStyle,
} from './productCatalogHelpers';

export default function AddProductFormClient() {
  const router = useRouter();
  const [name, setName] = useState('');
  const [price, setPrice] = useState('');
  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [prepTime, setPrepTime] = useState('');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [badges, setBadges] = useState<string[]>(['Menu Murah', 'Promo hemat']);

  const [storeCategories, setStoreCategories] = useState<string[]>([
    'Makanan Berat',
    'Minuman',
    'Cemilan',
  ]);
  const [defaultStorePrep, setDefaultStorePrep] = useState(15);

  const [description, setDescription] = useState('');
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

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

  useEffect(() => {
    let active = true;

    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) return;

      const { data: merchant } = await supabase
        .from('merchants')
        .select('menu_categories, prep_time_minutes, store_badges')
        .eq('owner_id', user.id)
        .single();

      if (!active) return;

      if (merchant) {
        if (Array.isArray(merchant.menu_categories) && merchant.menu_categories.length > 0) {
          setStoreCategories(merchant.menu_categories);
          setSelectedCategories([merchant.menu_categories[0]]);
        } else {
          setSelectedCategories(['Makanan Berat']);
        }
        if (merchant.prep_time_minutes) {
          setDefaultStorePrep(Number(merchant.prep_time_minutes));
        }
        if (Array.isArray(merchant.store_badges)) {
          setBadges(merchant.store_badges);
        }
      }
    })();

    return () => {
      active = false;
    };
  }, []);

  const toggleCategory = (cat: string) => {
    setSelectedCategories((prev) =>
      prev.includes(cat) ? prev.filter((c) => c !== cat) : [...prev, cat]
    );
  };

  const toggleBadge = (badge: string) => {
    setBadges((prev) => {
      if (prev.includes(badge)) return prev.filter((b) => b !== badge);
      if (prev.length >= 3) return [...prev.slice(1), badge];
      return [...prev, badge];
    });
  };

  const handleSelectImage = (file: File | null) => {
    if (!file) {
      setImageFile(null);
      setImagePreview(null);
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Foto Terlalu Besar',
        message: 'Ukuran foto menu maksimal 2 MB agar cepat dimuat oleh pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setImageFile(file);
    setImagePreview(URL.createObjectURL(file));
  };

  const handleAddProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    setUploading(true);

    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) throw new Error('Sesi berakhir, silakan login ulang.');

      const { data: merchant } = await supabase
        .from('merchants')
        .select('id')
        .eq('owner_id', user.id)
        .single();

      if (!merchant) throw new Error('Data toko tidak ditemukan.');

      let imageUrl = '';
      if (imageFile) {
        const fileExt = imageFile.name.split('.').pop();
        const fileName = `${merchant.id}-${Date.now()}.${fileExt}`;
        const { error: uploadErr } = await supabase.storage
          .from('products')
          .upload(fileName, imageFile);

        if (uploadErr) throw uploadErr;

        const { data: publicUrlData } = supabase.storage
          .from('products')
          .getPublicUrl(fileName);
        imageUrl = publicUrlData.publicUrl;
      }

      const parsedPrep = prepTime.trim() === '' ? null : Math.max(5, Number(prepTime) || 15);
      const parsedDelivery =
        deliveryFee.trim() === '' ? null : Math.max(0, Number(deliveryFee) || 0);

      const { error: insertErr } = await supabase.from('products').insert({
        merchant_id: merchant.id,
        name: name.trim(),
        price: parseInt(price, 10),
        category: selectedCategories[0] || null,
        categories: selectedCategories,
        prep_time_minutes: parsedPrep,
        delivery_fee: parsedDelivery,
        badges,
        description: description.trim(),
        image_url: imageUrl,
      });

      if (insertErr) throw insertErr;

      router.push('/merchant/products');
    } catch (err: any) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menambah Produk',
        message: err.message || 'Terjadi kesalahan saat menyimpan produk baru.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="max-w-2xl space-y-4">
      {/* Header Halaman dalam Card Container (Badge ikon & watermark seragam) */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center gap-3 overflow-hidden">
        <PlusCircle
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
            <PlusCircle className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
              Tambah Menu Baru
            </h1>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Atur harga, multi-kategori, ongkir &amp; label highlight khusus produk ini
            </p>
          </div>
        </div>
      </div>

      {/* Form Input Menu */}
      <form
        onSubmit={handleAddProduct}
        className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
      >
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
              placeholder="Contoh: Seblak Komplit Ceker"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-orange-500"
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
              placeholder="Contoh: 15000"
              value={price}
              onChange={(e) => setPrice(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
            />
          </div>
        </div>

        {/* Multi-Select Kategori Menu */}
        <div className="space-y-1.5">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-violet-600" /> Kategori Etalase Menu{' '}
              <span className="text-zinc-400 font-normal">(Bisa pilih lebih dari 1)</span>
            </label>
            <Link
              href="/merchant/products/categories"
              className="text-[11px] font-bold text-violet-600 hover:underline flex items-center gap-0.5"
            >
              <PlusCircle className="w-3 h-3" /> Kelola Kategori
            </Link>
          </div>

          <div className="flex flex-wrap gap-2">
            {storeCategories.map((cat, idx) => {
              const active = selectedCategories.includes(cat);
              const style = getCategoryStyle(cat, idx);
              const CatIcon = style.Icon;
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() => toggleCategory(cat)}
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

        {/* Ongkir & Estimasi Khusus Produk */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-orange-500" /> Estimasi Siap (Menit)
            </label>
            <input
              type="number"
              min={5}
              max={120}
              placeholder={`Kosong = ikut toko (${defaultStorePrep} mnt)`}
              value={prepTime}
              onChange={(e) => setPrepTime(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-orange-500"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <Truck className="w-3.5 h-3.5 text-sky-500" /> Ongkir Khusus Produk Ini (Rp)
            </label>
            <input
              type="number"
              min={0}
              step={1000}
              placeholder="0 = Gratis, kosong = ikut toko"
              value={deliveryFee}
              onChange={(e) => setDeliveryFee(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-sky-500"
            />
          </div>
        </div>

        {/* Pilihan Label Highlight */}
        <div className="space-y-1.5">
          <label className="block text-xs font-bold text-[#1F1F1F] flex items-center gap-1">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Label Highlight Produk{' '}
            <span className="text-zinc-400 font-normal">(Maks. 3 label)</span>
          </label>
          <div className="flex flex-wrap gap-1.5">
            {AVAILABLE_BADGES.map((badge) => {
              const active = badges.includes(badge);
              const bStyle = BADGE_STYLES[badge];
              const BIcon = bStyle.icon;
              return (
                <button
                  key={badge}
                  type="button"
                  onClick={() => toggleBadge(badge)}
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
            <MessageSquare className="w-3.5 h-3.5 text-indigo-500" /> Deskripsi Singkat (Opsional)
          </label>
          <textarea
            rows={3}
            placeholder="Jelaskan porsi, rasa, atau kelengkapan menu..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-indigo-500"
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1F1F] mb-1.5 flex items-center gap-1">
            <Camera className="w-3.5 h-3.5 text-sky-500" /> Foto Menu / Produk
          </label>
          <label className="cursor-pointer border-2 border-dashed border-sky-200 hover:border-sky-500 bg-sky-50/40 hover:bg-sky-50 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 transition">
            {imagePreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={imagePreview}
                alt="Preview Produk"
                className="w-28 h-28 rounded-2xl object-cover border border-sky-200 shrink-0"
              />
            ) : (
              <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-sky-500 to-indigo-600 text-white flex items-center justify-center shrink-0 shadow-xs">
                <Upload className="w-7 h-7" />
              </div>
            )}
            <div className="text-center sm:text-left">
              <p className="text-xs font-extrabold text-[#1F1F1F]">
                {imagePreview ? 'Ganti Foto Produk' : 'Pilih Foto Menu dari Perangkat'}
              </p>
              <p className="text-[11px] text-zinc-500 mt-1">
                Gunakan foto asli makanan/barang agar pembeli lebih tertarik memesan (maks. 2MB).
              </p>
            </div>
            <input
              type="file"
              accept="image/*"
              className="hidden"
              onChange={(e) => handleSelectImage(e.target.files?.[0] || null)}
            />
          </label>
        </div>

        <button
          type="submit"
          disabled={uploading}
          className="w-full py-3.5 bg-[#00AA13] hover:bg-[#00880F] text-white font-extrabold rounded-xl text-sm flex justify-center items-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50"
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin text-white" />
              <span>Menyimpan Menu...</span>
            </>
          ) : (
            <>
              <PlusCircle className="w-4 h-4 text-white" />
              <span>Simpan &amp; Tayangkan Produk</span>
            </>
          )}
        </button>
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