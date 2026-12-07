'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Package,
  PlusCircle,
  Search,
  Trash2,
  Utensils,
  CheckCircle2,
  XCircle,
  Loader2,
  Pencil,
  Star,
  MessageSquare,
  X,
  Camera,
  Save,
  Tag,
  Clock,
  Truck,
  Flame,
  ShoppingBag,
  Check,
  Layers,
  Award,
  Zap,
  TrendingUp,
  BadgePercent,
  Coffee,
  Soup,
  Cookie,
  UtensilsCrossed,
  SlidersHorizontal,
} from 'lucide-react';

// Konfigurasi Warna & Ikon Unik untuk Tiap Label Highlight
const BADGE_STYLES: Record<
  string,
  {
    activeClass: string;
    idleClass: string;
    pillClass: string;
    icon: any;
  }
> = {
  'Menu Murah': {
    activeClass: 'bg-[#2ECC71] text-white border-[#2ECC71] shadow-xs',
    idleClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    pillClass: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    icon: BadgePercent,
  },
  'Promo hemat': {
    activeClass: 'bg-[#E60023] text-white border-[#E60023] shadow-xs',
    idleClass: 'bg-rose-50 text-[#E60023] border-rose-200 hover:bg-rose-100',
    pillClass: 'bg-rose-50 text-[#E60023] border border-rose-200',
    icon: Flame,
  },
  Terlaris: {
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    idleClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    pillClass: 'bg-amber-50 text-amber-700 border border-amber-200',
    icon: TrendingUp,
  },
  'Porsi Jumbo': {
    activeClass: 'bg-orange-500 text-white border-orange-500 shadow-xs',
    idleClass: 'bg-orange-50 text-orange-700 border-orange-200 hover:bg-orange-100',
    pillClass: 'bg-orange-50 text-orange-700 border border-orange-200',
    icon: UtensilsCrossed,
  },
  'Siap Cepat': {
    activeClass: 'bg-sky-500 text-white border-sky-500 shadow-xs',
    idleClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    pillClass: 'bg-sky-50 text-sky-700 border border-sky-200',
    icon: Zap,
  },
  'Best Seller': {
    activeClass: 'bg-violet-600 text-white border-violet-600 shadow-xs',
    idleClass: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
    pillClass: 'bg-violet-50 text-violet-700 border border-violet-200',
    icon: Award,
  },
};

const AVAILABLE_BADGES = Object.keys(BADGE_STYLES);

// Palet Warna-Warni Otomatis untuk Tiap Kategori Menu
const CATEGORY_PALETTES = [
  {
    active: 'bg-[#E60023] text-white border-[#E60023] shadow-xs',
    idle: 'bg-rose-50/70 text-[#E60023] border-rose-200 hover:bg-rose-100',
    pill: 'bg-rose-50 text-[#E60023] border border-rose-200',
    iconColor: 'text-[#E60023]',
  },
  {
    active: 'bg-orange-500 text-white border-orange-500 shadow-xs',
    idle: 'bg-orange-50/70 text-orange-700 border-orange-200 hover:bg-orange-100',
    pill: 'bg-orange-50 text-orange-700 border border-orange-200',
    iconColor: 'text-orange-500',
  },
  {
    active: 'bg-sky-500 text-white border-sky-500 shadow-xs',
    idle: 'bg-sky-50/70 text-sky-700 border-sky-200 hover:bg-sky-100',
    pill: 'bg-sky-50 text-sky-700 border border-sky-200',
    iconColor: 'text-sky-500',
  },
  {
    active: 'bg-violet-600 text-white border-violet-600 shadow-xs',
    idle: 'bg-violet-50/70 text-violet-700 border-violet-200 hover:bg-violet-100',
    pill: 'bg-violet-50 text-violet-700 border border-violet-200',
    iconColor: 'text-violet-600',
  },
  {
    active: 'bg-[#2ECC71] text-white border-[#2ECC71] shadow-xs',
    idle: 'bg-emerald-50/70 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    pill: 'bg-emerald-50 text-emerald-700 border border-emerald-200',
    iconColor: 'text-emerald-600',
  },
  {
    active: 'bg-amber-500 text-white border-amber-500 shadow-xs',
    idle: 'bg-amber-50/70 text-amber-700 border-amber-200 hover:bg-amber-100',
    pill: 'bg-amber-50 text-amber-700 border border-amber-200',
    iconColor: 'text-amber-500',
  },
];

function getCategoryStyle(cat: string, index: number) {
  const palette = CATEGORY_PALETTES[index % CATEGORY_PALETTES.length];
  const lower = cat.toLowerCase();
  let Icon = Tag;
  if (lower.includes('minum') || lower.includes('kopi') || lower.includes('es') || lower.includes('jus')) {
    Icon = Coffee;
  } else if (lower.includes('seblak') || lower.includes('kuah') || lower.includes('pedas') || lower.includes('mie')) {
    Icon = Soup;
  } else if (lower.includes('cemil') || lower.includes('snack') || lower.includes('kue') || lower.includes('goreng')) {
    Icon = Cookie;
  } else if (lower.includes('makan') || lower.includes('nasi') || lower.includes('berat') || lower.includes('ayam')) {
    Icon = Utensils;
  }
  return { ...palette, Icon };
}

function getProductCategoriesList(product: any): string[] {
  if (Array.isArray(product.categories) && product.categories.length > 0) {
    return product.categories;
  }
  if (product.category && typeof product.category === 'string') {
    return [product.category];
  }
  return [];
}

export default function MerchantProductsPage() {
  const [products, setProducts] = useState<any[]>([]);
  const [soldCountMap, setSoldCountMap] = useState<Record<string, number>>({});
  const [merchantDefaults, setMerchantDefaults] = useState<{
    prepTime: number;
    deliveryFee: number | null;
    badges: string[];
  }>({
    prepTime: 15,
    deliveryFee: null,
    badges: ['Menu Murah', 'Promo hemat'],
  });

  const [storeCategories, setStoreCategories] = useState<string[]>([
    'Makanan Berat',
    'Minuman',
    'Cemilan',
  ]);
  const [selectedCategoryFilter, setSelectedCategoryFilter] = useState<string>('Semua');

  const [search, setSearch] = useState('');
  const [stockFilter, setStockFilter] = useState<'all' | 'available' | 'out'>('all');
  const [loading, setLoading] = useState(true);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  // State Modal Edit Produk
  const [editingProduct, setEditingProduct] = useState<any | null>(null);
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

  // State Bottom Sheet Detail Menu & Ulasan Pembeli
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Ya',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadProducts = async (silent = false) => {
    if (!silent) setLoading(true);
    const {
      data: { user },
    } = await supabase.auth.getUser();
    if (!user) return;

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, menu_categories, prep_time_minutes, delivery_fee, store_badges')
      .eq('owner_id', user.id)
      .single();

    if (mData) {
      if (Array.isArray(mData.menu_categories) && mData.menu_categories.length > 0) {
        setStoreCategories(mData.menu_categories);
      }

      setMerchantDefaults({
        prepTime: Number(mData.prep_time_minutes ?? 15),
        deliveryFee:
          mData.delivery_fee !== null && mData.delivery_fee !== undefined
            ? Number(mData.delivery_fee)
            : null,
        badges: Array.isArray(mData.store_badges)
          ? mData.store_badges
          : ['Menu Murah', 'Promo hemat'],
      });

      const [{ data: pData }, { data: soldItems }] = await Promise.all([
        supabase
          .from('products')
          .select('*, product_reviews(id, rating, comment, created_at, profiles(full_name))')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('order_items')
          .select('product_id, quantity, orders!inner(status, merchant_id)')
          .eq('orders.merchant_id', mData.id)
          .eq('orders.status', 'completed'),
      ]);

      if (pData) setProducts(pData);

      if (soldItems) {
        const counts: Record<string, number> = {};
        soldItems.forEach((row: any) => {
          if (row.product_id) {
            counts[row.product_id] = (counts[row.product_id] || 0) + (row.quantity || 1);
          }
        });
        setSoldCountMap(counts);
      }
    }
    if (!silent) setLoading(false);
  };

  useEffect(() => {
    loadProducts();
  }, []);

  const toggleAvailability = async (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    if (togglingId === product.id) return;

    const currentStatus = product.is_available ?? true;
    const nextStatus = !currentStatus;

    setTogglingId(product.id);
    setProducts((prev) =>
      prev.map((item) =>
        item.id === product.id ? { ...item, is_available: nextStatus } : item
      )
    );
    if (selectedProduct?.id === product.id) {
      setSelectedProduct((prev: any) => (prev ? { ...prev, is_available: nextStatus } : null));
    }

    const { error } = await supabase
      .from('products')
      .update({ is_available: nextStatus })
      .eq('id', product.id);

    setTogglingId(null);

    if (error) {
      setProducts((prev) =>
        prev.map((item) =>
          item.id === product.id ? { ...item, is_available: currentStatus } : item
        )
      );
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengubah Status Stok',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    }
  };

  const openEditModal = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    setSelectedProduct(null);
    setEditingProduct(product);
    setEditName(product.name || '');
    setEditPrice(String(product.price || 0));
    setEditCategories(getProductCategoriesList(product));
    setEditDescription(product.description || '');
    setEditPrepTime(
      product.prep_time_minutes !== null && product.prep_time_minutes !== undefined
        ? String(product.prep_time_minutes)
        : ''
    );
    setEditDeliveryFee(
      product.delivery_fee !== null && product.delivery_fee !== undefined
        ? String(product.delivery_fee)
        : ''
    );
    setEditBadges(
      Array.isArray(product.badges) ? product.badges : [...merchantDefaults.badges]
    );
    setEditImageUrl(product.image_url || null);
  };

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
    if (!file || !editingProduct) return;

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
      const filePath = `products/prod-${editingProduct.id}-${Date.now()}.${ext}`;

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
    if (!editingProduct) return;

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
      .eq('id', editingProduct.id);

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
      setEditingProduct(null);
      loadProducts(true);
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Produk Diperbarui',
        message: 'Pengaturan kategori, harga, ongkir, estimasi, dan label berhasil disimpan.',
        confirmText: 'OK',
        onConfirm: closeModal,
      });
    }
  };

  const confirmDelete = (e: React.MouseEvent, id: string, name: string) => {
    e.stopPropagation();
    setSelectedProduct(null);
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Hapus Menu?',
      message: `Menu "${name}" akan dihapus permanen dari katalog tokomu.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase.from('products').delete().eq('id', id);
        loadProducts(true);
      },
    });
  };

  const getRatingInfo = (product: any) => {
    const reviews = product.product_reviews || [];
    if (reviews.length === 0) {
      return { avg: '0.0', count: 0, reviews: [], breakdown: [0, 0, 0, 0, 0] };
    }
    const total = reviews.reduce((sum: number, r: any) => sum + (r.rating || 0), 0);
    const breakdown = [5, 4, 3, 2, 1].map(
      (star) => reviews.filter((r: any) => r.rating === star).length
    );
    return {
      avg: (total / reviews.length).toFixed(1),
      count: reviews.length,
      breakdown,
      reviews: [...reviews].sort(
        (a: any, b: any) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
      ),
    };
  };

  const availableCount = products.filter((p) => (p.is_available ?? true) === true).length;
  const outCount = products.filter((p) => (p.is_available ?? true) === false).length;

  const filtered = products.filter((p) => {
    const matchesSearch = p.name.toLowerCase().includes(search.toLowerCase());
    const prodCats = getProductCategoriesList(p);
    const matchesCat =
      selectedCategoryFilter === 'Semua' || prodCats.includes(selectedCategoryFilter);
    const isAvail = p.is_available ?? true;
    if (!matchesSearch || !matchesCat) return false;
    if (stockFilter === 'available') return isAvail;
    if (stockFilter === 'out') return !isAvail;
    return true;
  });

  const allCategoryChips = Array.from(
    new Set([
      ...storeCategories,
      ...products.flatMap((p) => getProductCategoriesList(p)),
    ])
  );

  const getEffectiveProductMeta = (p: any) => {
    const prep =
      p.prep_time_minutes !== null && p.prep_time_minutes !== undefined
        ? Number(p.prep_time_minutes)
        : merchantDefaults.prepTime;

    const fee =
      p.delivery_fee !== null && p.delivery_fee !== undefined
        ? Number(p.delivery_fee)
        : merchantDefaults.deliveryFee;

    const badges: string[] = Array.isArray(p.badges) ? p.badges : merchantDefaults.badges;
    const sold = soldCountMap[p.id] || 0;
    const categories = getProductCategoriesList(p);

    return { prep, fee, badges, sold, categories };
  };

  return (
    <div className="space-y-4">
      {/* Header Halaman dengan Ikon Berwarna & Tombol Tambah Menu Hijau */}
      <div className="flex items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F] flex items-center gap-2">
            <span className="w-9 h-9 rounded-xl bg-gradient-to-br from-[#E60023] to-orange-500 text-white flex items-center justify-center shadow-xs shrink-0">
              <Package className="w-4 h-4" />
            </span>
            <span>Katalog Menu</span>
          </h1>
          <p className="text-xs text-zinc-500 mt-0.5 flex items-center gap-1">
            <SlidersHorizontal className="w-3.5 h-3.5 text-orange-500 shrink-0" />
            <span>Atur stok, multi-kategori, ongkir & label highlight per produk</span>
          </p>
        </div>

        <Link
          href="/merchant/products/new"
          className="px-3.5 sm:px-4 py-2.5 bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-extrabold rounded-2xl flex items-center justify-center gap-1.5 shadow-sm transition shrink-0"
        >
          <PlusCircle className="w-4 h-4 text-white" />
          <span>Tambah Menu</span>
        </Link>
      </div>

      {/* Pencarian + Filter Kategori Icon-Only Center + Filter Status Stok Icon-Only */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#E60023] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama menu atau barang..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023] shadow-2xs"
          />
        </div>

        {/* Filter Kategori: Di HP Rata Tengah (Center) Tanpa Teks di Samping Kanan */}
        <div className="bg-white p-2 rounded-2xl border border-zinc-200/80 shadow-2xs">
          <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
            <button
              type="button"
              title="Semua Kategori"
              aria-label="Semua Kategori"
              onClick={() => setSelectedCategoryFilter('Semua')}
              className={`w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 ${
                selectedCategoryFilter === 'Semua'
                  ? 'bg-[#1F1F1F] text-white border-[#1F1F1F] shadow-xs'
                  : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:border-zinc-400'
              }`}
            >
              <Layers
                className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                  selectedCategoryFilter === 'Semua' ? 'text-[#2ECC71]' : 'text-indigo-500'
                }`}
              />
              <span className="hidden sm:inline">Semua</span>
            </button>

            {allCategoryChips.map((cat, idx) => {
              const active = selectedCategoryFilter === cat;
              const style = getCategoryStyle(cat, idx);
              const CatIcon = style.Icon;
              return (
                <button
                  key={cat}
                  type="button"
                  title={cat}
                  aria-label={cat}
                  onClick={() => setSelectedCategoryFilter(cat)}
                  className={`w-10 h-10 sm:w-auto sm:h-auto sm:px-3 sm:py-1.5 rounded-xl text-[11px] font-extrabold border flex items-center justify-center gap-1.5 transition cursor-pointer shrink-0 ${
                    active ? style.active : style.idle
                  }`}
                >
                  <CatIcon
                    className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                      active ? 'text-white' : style.iconColor
                    }`}
                  />
                  <span className="hidden sm:inline">{cat}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Tab Status Stok: Icon-Only + Angka di HP, Teks Lengkap di Desktop */}
        <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
          <button
            type="button"
            title={`Semua (${products.length})`}
            aria-label={`Semua (${products.length})`}
            onClick={() => setStockFilter('all')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              stockFilter === 'all'
                ? 'bg-[#1F1F1F] text-white shadow-xs'
                : 'text-zinc-600 hover:bg-zinc-50'
            }`}
          >
            <Package
              className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                stockFilter === 'all' ? 'text-amber-400' : 'text-indigo-500'
              }`}
            />
            <span className="sm:hidden">{products.length}</span>
            <span className="hidden sm:inline">Semua ({products.length})</span>
          </button>

          <button
            type="button"
            title={`Tersedia (${availableCount})`}
            aria-label={`Tersedia (${availableCount})`}
            onClick={() => setStockFilter('available')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              stockFilter === 'available'
                ? 'bg-[#2ECC71] text-white shadow-xs'
                : 'text-emerald-700 hover:bg-emerald-50/70'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                stockFilter === 'available' ? 'text-white' : 'text-[#2ECC71]'
              }`}
            />
            <span className="sm:hidden">{availableCount}</span>
            <span className="hidden sm:inline">Tersedia ({availableCount})</span>
          </button>

          <button
            type="button"
            title={`Habis (${outCount})`}
            aria-label={`Habis (${outCount})`}
            onClick={() => setStockFilter('out')}
            className={`py-2 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
              stockFilter === 'out'
                ? 'bg-[#E60023] text-white shadow-xs'
                : 'text-[#E60023] hover:bg-rose-50/70'
            }`}
          >
            <XCircle
              className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                stockFilter === 'out' ? 'text-white' : 'text-[#E60023]'
              }`}
            />
            <span className="sm:hidden">{outCount}</span>
            <span className="hidden sm:inline">Habis ({outCount})</span>
          </button>
        </div>
      </div>

      {loading ? (
        <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 py-8">
          <Loader2 className="w-4 h-4 text-[#E60023] animate-spin" />
          <span>Memuat katalog menu...</span>
        </div>
      ) : filtered.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto">
            <Utensils className="w-6 h-6" />
          </div>
          <p className="text-sm font-extrabold text-[#1F1F1F]">Tidak ada produk pada filter ini</p>
          {products.length === 0 && (
            <Link
              href="/merchant/products/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-extrabold rounded-xl shadow-sm transition"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Tambah Produk Sekarang
            </Link>
          )}
        </div>
      ) : (
        /* Kartu Horizontal Seragam: 1 Kolom di HP, 2 Kolom Kiri-Kanan di Desktop (Foto Kotak 1:1 Tidak Gepeng) */
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((p) => {
            const isAvailable = p.is_available ?? true;
            const ratingInfo = getRatingInfo(p);
            const meta = getEffectiveProductMeta(p);

            return (
              <div
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`group bg-white rounded-2xl border overflow-hidden shadow-2xs transition flex flex-col justify-between cursor-pointer active:scale-[0.99] ${
                  isAvailable
                    ? 'border-zinc-200/80 hover:border-[#E60023]/40 hover:shadow-md'
                    : 'border-zinc-200/90 bg-zinc-50/60'
                }`}
              >
                {/* Bagian Atas: Foto Kotak Presisi 1:1 di Kiri + Info Utama di Kanan (Berlaku di HP & Desktop) */}
                <div className="flex flex-row gap-3 sm:gap-3.5 p-3 pb-2">
                  {/* Foto Kotak Presisi 1:1 (w-24 h-24 di HP, w-28 h-28 di Desktop) */}
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-zinc-100 overflow-hidden shrink-0">
                    {p.image_url ? (
                      <img
                        src={p.image_url}
                        alt={p.name}
                        className={`w-full h-full object-cover transition duration-300 ${
                          isAvailable ? 'group-hover:scale-105' : 'grayscale opacity-50'
                        }`}
                      />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-orange-400 bg-orange-50/50 gap-1 p-1.5">
                        <Utensils className="w-6 h-6 sm:w-7 sm:h-7" />
                        <span className="text-[9px] sm:text-[10px] font-bold text-zinc-500 text-center">
                          Tanpa Foto
                        </span>
                      </div>
                    )}

                    {!isAvailable && (
                      <div className="absolute inset-0 bg-[#1F1F1F]/65 flex items-center justify-center pointer-events-none p-1">
                        <span className="px-2 py-0.5 rounded-lg bg-[#1F1F1F]/95 border border-white/15 text-white text-[9px] sm:text-[10px] font-extrabold uppercase tracking-wider shadow-md flex items-center gap-1">
                          <XCircle className="w-3 h-3 text-[#E60023]" />
                          Habis
                        </span>
                      </div>
                    )}

                    {/* Pill Rating Pojok Kiri Atas */}
                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#1F1F1F]/85 backdrop-blur-xs text-white text-[9px] font-extrabold flex items-center gap-1 shadow-xs">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      <span>{ratingInfo.count > 0 ? ratingInfo.avg : 'Baru'}</span>
                      {ratingInfo.count > 0 && (
                        <span className="text-white/75 font-semibold">({ratingInfo.count})</span>
                      )}
                    </div>
                  </div>

                  {/* Info Utama di Samping Kanan Foto */}
                  <div className="flex-1 min-w-0 flex flex-col justify-between space-y-1">
                    <div>
                      <div className="flex items-start justify-between gap-1.5">
                        <h3
                          className={`font-extrabold text-sm sm:text-base line-clamp-1 ${
                            isAvailable ? 'text-[#1F1F1F]' : 'text-zinc-500'
                          }`}
                        >
                          {p.name}
                        </h3>

                        {/* Tombol Edit & Hapus di Pojok Kanan Atas */}
                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => openEditModal(e, p)}
                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-sky-50 hover:bg-sky-500 text-sky-600 hover:text-white flex items-center justify-center transition cursor-pointer"
                            title="Edit menu & settingan produk"
                          >
                            <Pencil className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                          <button
                            type="button"
                            onClick={(e) => confirmDelete(e, p.id, p.name)}
                            className="w-6 h-6 sm:w-7 sm:h-7 rounded-lg bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white flex items-center justify-center transition cursor-pointer"
                            title="Hapus produk"
                          >
                            <Trash2 className="w-3 h-3 sm:w-3.5 sm:h-3.5" />
                          </button>
                        </div>
                      </div>

                      <p className="text-[11px] sm:text-xs text-zinc-500 line-clamp-1 mt-0.5">
                        {p.description || 'Ketuk untuk lihat ulasan & detail'}
                      </p>
                    </div>

                    {/* Kategori & Terjual */}
                    <div className="flex flex-wrap items-center gap-1 pt-0.5">
                      {meta.categories.map((cat) => {
                        const catIdx = allCategoryChips.indexOf(cat);
                        const style = getCategoryStyle(cat, catIdx >= 0 ? catIdx : 0);
                        const CatIcon = style.Icon;
                        return (
                          <span
                            key={cat}
                            className={`inline-flex items-center gap-1 px-1.5 py-0.5 rounded-md text-[9px] sm:text-[10px] font-extrabold ${style.pill}`}
                          >
                            <CatIcon className="w-2.5 h-2.5" />
                            {cat}
                          </span>
                        );
                      })}
                      <span className="inline-flex items-center gap-0.5 text-[9px] sm:text-[10px] font-bold text-amber-700 bg-amber-50 px-1.5 py-0.5 rounded-md shrink-0">
                        <ShoppingBag className="w-2.5 h-2.5 text-amber-500" />
                        {meta.sold} terjual
                      </span>
                    </div>

                    {/* Ongkir & Estimasi Menit */}
                    <div className="flex flex-wrap items-center gap-x-2 gap-y-0.5 text-[10px] sm:text-[11px] font-bold text-zinc-600">
                      <span className="inline-flex items-center gap-0.5 text-sky-700">
                        <Truck className="w-3 h-3 text-sky-500" />
                        {meta.fee === null
                          ? 'Ongkir Standar'
                          : meta.fee === 0
                          ? 'Gratis Ongkir'
                          : `Ongkir ${(meta.fee / 1000).toFixed(0)}rb`}
                      </span>
                      <span className="text-zinc-300">•</span>
                      <span className="inline-flex items-center gap-0.5 text-orange-700">
                        <Clock className="w-3 h-3 text-orange-500" />
                        {meta.prep}–{meta.prep + 10} min
                      </span>
                    </div>
                  </div>
                </div>

                {/* Label Highlight Produk Memanjang Rapi */}
                {meta.badges.length > 0 && (
                  <div className="px-3 pb-2 flex flex-wrap gap-1">
                    {meta.badges.map((b) => {
                      const bStyle = BADGE_STYLES[b] || {
                        pillClass: 'bg-violet-50 text-violet-700 border border-violet-200',
                        icon: Tag,
                      };
                      const BIcon = bStyle.icon;
                      return (
                        <span
                          key={b}
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] sm:text-[10px] font-extrabold ${bStyle.pillClass}`}
                        >
                          <BIcon className="w-2.5 h-2.5" />
                          {b}
                        </span>
                      );
                    })}
                  </div>
                )}

                {/* Harga & Saklar Stok Ada / Habis di Bawah */}
                <div className="px-3 py-2 border-t border-zinc-100 bg-zinc-50/40 flex items-center justify-between gap-2">
                  <p
                    className={`text-xs sm:text-sm font-extrabold truncate ${
                      isAvailable ? 'text-[#E60023]' : 'text-zinc-400'
                    }`}
                  >
                    Rp {p.price.toLocaleString('id-ID')}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => toggleAvailability(e, p)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold flex items-center gap-1 shrink-0 transition cursor-pointer ${
                      isAvailable
                        ? 'bg-[#2ECC71] text-white hover:bg-[#27AE60] shadow-2xs'
                        : 'bg-rose-50 text-[#E60023] border border-rose-200 hover:bg-rose-100'
                    }`}
                  >
                    {isAvailable ? (
                      <>
                        <CheckCircle2 className="w-3 h-3" />
                        <span>Ada</span>
                      </>
                    ) : (
                      <>
                        <XCircle className="w-3 h-3" />
                        <span>Habis</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* BOTTOM SHEET DETAIL MENU */}
      {selectedProduct && (() => {
        const info = getRatingInfo(selectedProduct);
        const isSelAvailable = selectedProduct.is_available ?? true;
        const meta = getEffectiveProductMeta(selectedProduct);
        return (
          <div
            onClick={() => setSelectedProduct(null)}
            className="fixed inset-0 z-50 bg-[#1F1F1F]/75 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
          >
            <div
              onClick={(e) => e.stopPropagation()}
              className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden flex flex-col max-h-[88vh] animate-in slide-in-from-bottom-4 duration-200"
            >
              <div className="relative h-44 sm:h-48 bg-[#1F1F1F] shrink-0">
                {selectedProduct.image_url ? (
                  <img
                    src={selectedProduct.image_url}
                    alt={selectedProduct.name}
                    className={`w-full h-full object-cover ${
                      !isSelAvailable ? 'grayscale opacity-60' : ''
                    }`}
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-white/40 gap-1">
                    <Utensils className="w-10 h-10" />
                    <span className="text-xs font-bold">Belum ada foto produk</span>
                  </div>
                )}

                <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F]/95 via-[#1F1F1F]/30 to-transparent" />

                <button
                  type="button"
                  onClick={() => setSelectedProduct(null)}
                  className="absolute top-3.5 right-3.5 w-8 h-8 rounded-full bg-[#1F1F1F]/80 text-white hover:bg-[#1F1F1F] flex items-center justify-center backdrop-blur-xs transition cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>

                <div className="absolute bottom-3.5 left-4 right-4 flex items-end justify-between gap-2 text-white">
                  <div className="min-w-0">
                    {meta.categories.length > 0 && (
                      <div className="flex flex-wrap gap-1 mb-1">
                        {meta.categories.map((cat) => {
                          const catIdx = allCategoryChips.indexOf(cat);
                          const style = getCategoryStyle(cat, catIdx >= 0 ? catIdx : 0);
                          const CatIcon = style.Icon;
                          return (
                            <span
                              key={cat}
                              className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${style.active}`}
                            >
                              <CatIcon className="w-2.5 h-2.5" />
                              {cat}
                            </span>
                          );
                        })}
                      </div>
                    )}
                    <h2 className="font-extrabold text-base sm:text-lg leading-tight truncate">
                      {selectedProduct.name}
                    </h2>
                    <p className="text-sm font-extrabold text-amber-300 mt-0.5">
                      Rp {selectedProduct.price.toLocaleString('id-ID')}
                    </p>
                  </div>

                  <div className="flex items-center gap-1.5 shrink-0">
                    <button
                      type="button"
                      onClick={(e) => toggleAvailability(e, selectedProduct)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1 shadow-md cursor-pointer transition ${
                        isSelAvailable
                          ? 'bg-[#2ECC71] text-white hover:bg-[#27AE60]'
                          : 'bg-[#E60023] text-white hover:bg-[#C4001D]'
                      }`}
                    >
                      {isSelAvailable ? (
                        <>
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          <span>Ada</span>
                        </>
                      ) : (
                        <>
                          <XCircle className="w-3.5 h-3.5" />
                          <span>Habis</span>
                        </>
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={(e) => openEditModal(e, selectedProduct)}
                      className="px-3 py-1.5 rounded-xl bg-sky-500 text-white hover:bg-sky-600 text-xs font-extrabold flex items-center gap-1 shadow-md cursor-pointer"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>
                  </div>
                </div>
              </div>

              <div className="p-4 sm:p-5 overflow-y-auto space-y-4 flex-1">
                {selectedProduct.description && (
                  <p className="text-xs text-zinc-600 leading-relaxed">
                    {selectedProduct.description}
                  </p>
                )}

                <div className="grid grid-cols-3 gap-2">
                  <div className="p-2.5 rounded-2xl bg-amber-50/80 border border-amber-200/80">
                    <p className="text-[10px] font-bold text-amber-700 flex items-center gap-1">
                      <ShoppingBag className="w-3 h-3 text-amber-500" /> Terjual
                    </p>
                    <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">
                      {meta.sold} porsi
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-orange-50/80 border border-orange-200/80">
                    <p className="text-[10px] font-bold text-orange-700 flex items-center gap-1">
                      <Clock className="w-3 h-3 text-orange-500" /> Estimasi
                    </p>
                    <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">
                      {meta.prep}–{meta.prep + 10} min
                    </p>
                  </div>
                  <div className="p-2.5 rounded-2xl bg-sky-50/80 border border-sky-200/80">
                    <p className="text-[10px] font-bold text-sky-700 flex items-center gap-1">
                      <Truck className="w-3 h-3 text-sky-500" /> Ongkir
                    </p>
                    <p className="text-xs font-extrabold text-[#1F1F1F] mt-0.5">
                      {meta.fee === null
                        ? 'Standar App'
                        : meta.fee === 0
                        ? 'Gratis Ongkir'
                        : `Rp ${meta.fee.toLocaleString('id-ID')}`}
                    </p>
                  </div>
                </div>

                {meta.badges.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1.5">
                    {meta.badges.map((b) => {
                      const bStyle = BADGE_STYLES[b] || {
                        pillClass: 'bg-violet-50 text-violet-700 border border-violet-200',
                        icon: Tag,
                      };
                      const BIcon = bStyle.icon;
                      return (
                        <span
                          key={b}
                          className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[10px] font-extrabold ${bStyle.pillClass}`}
                        >
                          <BIcon className="w-3 h-3" /> {b}
                        </span>
                      );
                    })}
                  </div>
                )}

                <div className="p-3.5 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-center gap-4">
                  <div className="text-center shrink-0 pr-3 border-r border-amber-200">
                    <div className="flex items-center justify-center gap-1">
                      <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                      <span className="text-2xl font-extrabold text-[#1F1F1F]">
                        {info.count > 0 ? info.avg : '0.0'}
                      </span>
                    </div>
                    <p className="text-[10px] font-bold text-zinc-500 mt-0.5">
                      dari 5.0 ({info.count} ulasan)
                    </p>
                  </div>

                  <div className="flex-1 space-y-1">
                    {[5, 4, 3, 2, 1].map((star, idx) => {
                      const countStar = info.breakdown[idx];
                      const pct = info.count > 0 ? (countStar / info.count) * 100 : 0;
                      return (
                        <div key={star} className="flex items-center gap-1.5 text-[10px]">
                          <span className="font-extrabold text-[#1F1F1F] w-3">{star}</span>
                          <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400 shrink-0" />
                          <div className="flex-1 h-1.5 rounded-full bg-amber-100 overflow-hidden">
                            <div
                              className="h-full rounded-full bg-amber-400 transition-all"
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                          <span className="text-zinc-500 font-bold w-4 text-right">
                            {countStar}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                <div className="space-y-2.5">
                  <h3 className="text-xs font-extrabold text-[#1F1F1F] flex items-center justify-between">
                    <span className="flex items-center gap-1.5">
                      <MessageSquare className="w-3.5 h-3.5 text-sky-500" />
                      <span>Komentar & Ulasan Pembeli</span>
                    </span>
                    <span className="text-[11px] font-bold text-sky-600">
                      {info.count} Ulasan
                    </span>
                  </h3>

                  {info.reviews.length === 0 ? (
                    <div className="text-center py-7 px-4 rounded-2xl bg-sky-50/40 border border-dashed border-sky-200 space-y-1.5">
                      <div className="w-10 h-10 rounded-xl bg-sky-100 text-sky-600 flex items-center justify-center mx-auto">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <p className="text-xs font-extrabold text-[#1F1F1F]">
                        Belum ada komentar pelanggan
                      </p>
                      <p className="text-[11px] text-zinc-500">
                        Rating dan ulasan pembeli akan otomatis tampil di sini setelah pesanan selesai.
                      </p>
                    </div>
                  ) : (
                    info.reviews.map((rev: any) => (
                      <div
                        key={rev.id}
                        className="p-3.5 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-1.5"
                      >
                        <div className="flex items-center justify-between gap-2">
                          <div className="flex items-center gap-2 min-w-0">
                            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-[#E60023] to-orange-500 text-white text-[10px] font-extrabold flex items-center justify-center shrink-0">
                              {(rev.profiles?.full_name || 'P').charAt(0).toUpperCase()}
                            </div>
                            <span className="text-xs font-extrabold text-[#1F1F1F] truncate">
                              {rev.profiles?.full_name || 'Pelanggan'}
                            </span>
                          </div>
                          <span className="text-[10px] text-zinc-400 font-semibold shrink-0">
                            {new Date(rev.created_at).toLocaleDateString('id-ID', {
                              day: 'numeric',
                              month: 'short',
                              year: 'numeric',
                            })}
                          </span>
                        </div>

                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((s) => (
                            <Star
                              key={s}
                              className={`w-3 h-3 ${
                                s <= rev.rating
                                  ? 'text-amber-400 fill-amber-400'
                                  : 'text-zinc-300'
                              }`}
                            />
                          ))}
                        </div>

                        <p className="text-xs text-zinc-700 leading-relaxed">
                          {rev.comment || 'Pelanggan memberikan bintang tanpa komentar tertulis.'}
                        </p>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* MODAL EDIT PRODUK (TOMBOL SIMPAN PERUBAHAN HIJAU) */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-[#1F1F1F]/75 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden max-h-[92vh] flex flex-col animate-in fade-in zoom-in-95 duration-200">
            <div className="bg-[#1F1F1F] text-white px-5 py-4 flex items-center justify-between shrink-0">
              <div className="flex items-center gap-2">
                <span className="w-7 h-7 rounded-xl bg-sky-500 text-white flex items-center justify-center">
                  <Pencil className="w-3.5 h-3.5" />
                </span>
                <h2 className="font-extrabold text-sm">Edit Menu & Pengaturan Produk</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-xl text-white/70 hover:text-white hover:bg-white/10 transition cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveEdit} className="p-5 space-y-4 overflow-y-auto">
              <div className="flex items-center gap-4">
                <div className="relative w-20 h-20 rounded-2xl bg-orange-50/50 border border-zinc-200 overflow-hidden flex items-center justify-center shrink-0">
                  {editImageUrl ? (
                    <img
                      src={editImageUrl}
                      alt={editName}
                      className="w-full h-full object-cover"
                    />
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
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
                    <BadgePercent className="w-3.5 h-3.5 text-[#2ECC71]" /> Harga Jual (Rp)
                  </label>
                  <input
                    type="number"
                    required
                    min={500}
                    value={editPrice}
                    onChange={(e) => setEditPrice(e.target.value)}
                    className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              {/* Multi-Select Kategori Menu Warna-Warni */}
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

              {/* Pilihan Label Highlight Warna-Warni */}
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
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 hover:bg-zinc-50 flex items-center gap-1 cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                  <span>Batal</span>
                </button>
                <button
                  type="submit"
                  disabled={savingEdit || uploadingImage}
                  className="px-5 py-2.5 rounded-xl bg-[#2ECC71] hover:bg-[#27AE60] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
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
      )}

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}