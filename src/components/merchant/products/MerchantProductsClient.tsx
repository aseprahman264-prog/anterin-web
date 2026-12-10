/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  Package,
  PlusCircle,
  Search,
  Trash2,
  Utensils,
  CheckCircle2,
  XCircle,
  Pencil,
  Star,
  Tag,
  Clock,
  Truck,
  ShoppingBag,
  Layers,
  FolderPlus,
} from 'lucide-react';
import {
  BADGE_STYLES,
  MerchantProductDefaults,
  getCategoryStyle,
  getEffectiveProductMeta,
  getProductCategoriesList,
  getRatingInfo,
} from './productCatalogHelpers';
import ProductDetailBottomSheet from './ProductDetailBottomSheet';
import ProductEditModal from './ProductEditModal';
import ManageCategoriesModal from './ManageCategoriesModal';

export default function MerchantProductsClient() {
  const [merchantId, setMerchantId] = useState<string>('');
  const [products, setProducts] = useState<any[]>([]);
  const [soldCountMap, setSoldCountMap] = useState<Record<string, number>>({});
  const [merchantDefaults, setMerchantDefaults] = useState<MerchantProductDefaults>({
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
  const [savingCategory, setSavingCategory] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [editingProduct, setEditingProduct] = useState<any | null>(null);
  const [selectedProduct, setSelectedProduct] = useState<any | null>(null);
  const [showCategoriesModal, setShowCategoriesModal] = useState(false);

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

  const loadProducts = useCallback(async () => {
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
      setMerchantId(mData.id);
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
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) {
        await loadProducts();
      }
    })();
    return () => {
      active = false;
    };
  }, [loadProducts]);

  const handleAddCategory = async (clean: string) => {
    if (!merchantId) return;
    if (storeCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Kategori Sudah Ada',
        message: `Kategori "${clean}" sudah terdaftar di toko kamu.`,
        confirmText: 'OK',
        onConfirm: closeModal,
      });
      return;
    }

    const next = [...storeCategories, clean];
    setSavingCategory(true);
    const { error } = await supabase
      .from('merchants')
      .update({ menu_categories: next })
      .eq('id', merchantId);
    setSavingCategory(false);

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menambah Kategori',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      setStoreCategories(next);
    }
  };

  const handleRemoveCategory = async (cat: string) => {
    if (!merchantId) return;
    const next = storeCategories.filter((c) => c !== cat);
    setSavingCategory(true);
    const { error } = await supabase
      .from('merchants')
      .update({ menu_categories: next })
      .eq('id', merchantId);
    setSavingCategory(false);

    if (!error) {
      setStoreCategories(next);
      if (selectedCategoryFilter === cat) setSelectedCategoryFilter('Semua');
    }
  };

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

  const handleOpenEdit = (e: React.MouseEvent, product: any) => {
    e.stopPropagation();
    setSelectedProduct(null);
    setEditingProduct(product);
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
        void loadProducts();
      },
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat katalog menu..." />;
  }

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
    new Set([...storeCategories, ...products.flatMap((p) => getProductCategoriesList(p))])
  );

  return (
    <div className="space-y-4">
      {/* Header Halaman dalam Card Container (Badge ikon & watermark seragam dengan Kelola Pesanan) */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Package
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Package className="w-5 h-5" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Katalog Menu
              </h1>
              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 shadow-2xs tabular-nums">
                {products.length} Menu
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Atur stok, kategori etalase, ongkir &amp; label highlight per produk
            </p>
          </div>
        </div>

        <div className="relative z-10 flex items-center gap-2 shrink-0">
          <button
            type="button"
            onClick={() => setShowCategoriesModal(true)}
            className="px-3 py-2.5 bg-zinc-100 hover:bg-zinc-200 text-[#1F1F1F] text-xs font-extrabold rounded-2xl flex items-center gap-1.5 transition cursor-pointer"
          >
            <FolderPlus className="w-4 h-4 text-[#00AA13]" />
            <span>Kategori</span>
          </button>

          <Link
            href="/merchant/products/new"
            className="px-3.5 sm:px-4 py-2.5 bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold rounded-2xl flex items-center justify-center gap-1.5 shadow-sm transition"
          >
            <PlusCircle className="w-4 h-4 text-white" />
            <span>Tambah Menu</span>
          </Link>
        </div>
      </div>

      {/* Pencarian + Filter Kategori + Filter Status Stok */}
      <div className="space-y-2.5">
        <div className="relative">
          <Search className="w-4 h-4 text-[#00AA13] absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Cari nama menu atau barang..."
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-zinc-200 rounded-2xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13] shadow-2xs"
          />
        </div>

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
                  selectedCategoryFilter === 'Semua' ? 'text-[#00AA13]' : 'text-sky-600'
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
                stockFilter === 'all' ? 'text-amber-400' : 'text-sky-600'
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
                ? 'bg-[#00AA13] text-white shadow-xs'
                : 'text-[#00880F] hover:bg-[#E6F7E8]'
            }`}
          >
            <CheckCircle2
              className={`w-4 h-4 sm:w-3.5 sm:h-3.5 ${
                stockFilter === 'available' ? 'text-white' : 'text-[#00AA13]'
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

      {filtered.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 text-center space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-orange-50 text-orange-500 flex items-center justify-center mx-auto">
            <Utensils className="w-6 h-6" />
          </div>
          <p className="text-sm font-extrabold text-[#1F1F1F]">Tidak ada produk pada filter ini</p>
          {products.length === 0 && (
            <Link
              href="/merchant/products/new"
              className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold rounded-xl shadow-sm transition"
            >
              <PlusCircle className="w-3.5 h-3.5" /> Tambah Produk Sekarang
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-3 sm:gap-4">
          {filtered.map((p) => {
            const isAvailable = p.is_available ?? true;
            const ratingInfo = getRatingInfo(p);
            const meta = getEffectiveProductMeta(p, merchantDefaults, soldCountMap);

            return (
              <div
                key={p.id}
                onClick={() => setSelectedProduct(p)}
                className={`group bg-white rounded-2xl border overflow-hidden shadow-2xs transition flex flex-col justify-between cursor-pointer active:scale-[0.99] ${
                  isAvailable
                    ? 'border-zinc-200/80 hover:border-[#00AA13]/40 hover:shadow-md'
                    : 'border-zinc-200/90 bg-zinc-50/60'
                }`}
              >
                <div className="flex flex-row gap-3 sm:gap-3.5 p-3 pb-2">
                  <div className="relative w-24 h-24 sm:w-28 sm:h-28 rounded-xl bg-zinc-100 overflow-hidden shrink-0">
                    {p.image_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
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

                    <div className="absolute top-1.5 left-1.5 px-1.5 py-0.5 rounded-full bg-[#1F1F1F]/85 backdrop-blur-xs text-white text-[9px] font-extrabold flex items-center gap-1 shadow-xs">
                      <Star className="w-2.5 h-2.5 text-amber-400 fill-amber-400" />
                      <span>{ratingInfo.count > 0 ? ratingInfo.avg : 'Baru'}</span>
                      {ratingInfo.count > 0 && (
                        <span className="text-white/75 font-semibold">({ratingInfo.count})</span>
                      )}
                    </div>
                  </div>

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

                        <div className="flex items-center gap-1 shrink-0">
                          <button
                            type="button"
                            onClick={(e) => handleOpenEdit(e, p)}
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

                {meta.badges.length > 0 && (
                  <div className="px-3 pb-2 flex flex-wrap gap-1">
                    {meta.badges.map((b) => {
                      const bStyle = BADGE_STYLES[b] || {
                        pillClass: 'bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25',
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

                <div className="px-3 py-2 border-t border-zinc-100 bg-zinc-50/40 flex items-center justify-between gap-2">
                  <p
                    className={`text-xs sm:text-sm font-extrabold truncate ${
                      isAvailable ? 'text-[#00AA13]' : 'text-zinc-400'
                    }`}
                  >
                    Rp {p.price.toLocaleString('id-ID')}
                  </p>

                  <button
                    type="button"
                    onClick={(e) => toggleAvailability(e, p)}
                    className={`px-2.5 py-1 rounded-lg text-[10px] sm:text-[11px] font-extrabold flex items-center gap-1 shrink-0 transition cursor-pointer ${
                      isAvailable
                        ? 'bg-[#00AA13] text-white hover:bg-[#00880F] shadow-2xs'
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

      {/* Modal Kelola Kategori Etalase */}
      <ManageCategoriesModal
        isOpen={showCategoriesModal}
        categories={storeCategories}
        saving={savingCategory}
        onClose={() => setShowCategoriesModal(false)}
        onAddCategory={handleAddCategory}
        onRemoveCategory={handleRemoveCategory}
      />

      {/* Bottom Sheet Detail Menu & Ulasan */}
      {selectedProduct && (
        <ProductDetailBottomSheet
          product={selectedProduct}
          allCategoryChips={allCategoryChips}
          merchantDefaults={merchantDefaults}
          soldCountMap={soldCountMap}
          onClose={() => setSelectedProduct(null)}
          onToggleAvailability={toggleAvailability}
          onOpenEdit={handleOpenEdit}
        />
      )}

      {/* Modal Edit Produk */}
      {editingProduct && (
        <ProductEditModal
          key={editingProduct.id}
          product={editingProduct}
          allCategoryChips={allCategoryChips}
          merchantDefaults={merchantDefaults}
          onClose={() => setEditingProduct(null)}
          onSaved={() => {
            setEditingProduct(null);
            void loadProducts();
            setModal({
              isOpen: true,
              variant: 'success',
              title: 'Produk Diperbarui',
              message:
                'Pengaturan kategori, harga, ongkir, estimasi, dan label berhasil disimpan.',
              confirmText: 'OK',
              onConfirm: closeModal,
            });
          }}
          onNotify={({ variant, title, message, confirmText }) =>
            setModal({
              isOpen: true,
              variant,
              title,
              message,
              confirmText: confirmText || 'OK',
              onConfirm: closeModal,
            })
          }
        />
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