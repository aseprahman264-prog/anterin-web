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
  CheckCircle2,
  XCircle,
  Pencil,
  Trash2,
  Star,
  MessageSquare,
  Tag,
  Clock,
  Truck,
  ShoppingBag,
} from 'lucide-react';
import {
  BADGE_STYLES,
  MerchantProductDefaults,
  getCategoryStyle,
  getEffectiveProductMeta,
  getProductCategoriesList,
  getRatingInfo,
} from './productCatalogHelpers';

export default function ProductDetailClient({ productId }: { productId: string }) {
  const router = useRouter();

  const [product, setProduct] = useState<any | null>(null);
  const [soldCountMap, setSoldCountMap] = useState<Record<string, number>>({});
  const [allCategoryChips, setAllCategoryChips] = useState<string[]>([]);
  const [merchantDefaults, setMerchantDefaults] = useState<MerchantProductDefaults>({
    prepTime: 15,
    deliveryFee: null,
    badges: ['Menu Murah', 'Promo hemat'],
  });
  const [loading, setLoading] = useState(true);
  const [toggling, setToggling] = useState(false);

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
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const loadDetail = useCallback(async () => {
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
          .eq('id', productId)
          .eq('merchant_id', mData.id)
          .single(),
        supabase
          .from('order_items')
          .select('product_id, quantity, orders!inner(status, merchant_id)')
          .eq('product_id', productId)
          .eq('orders.merchant_id', mData.id)
          .eq('orders.status', 'completed'),
      ]);

      if (pData) {
        setProduct(pData);
        const storeCats = Array.isArray(mData.menu_categories) ? mData.menu_categories : [];
        setAllCategoryChips(Array.from(new Set([...storeCats, ...getProductCategoriesList(pData)])));
      }

      if (soldItems) {
        const totalSold = soldItems.reduce((sum: number, r: any) => sum + (r.quantity || 1), 0);
        setSoldCountMap({ [productId]: totalSold });
      }
    }
    setLoading(false);
  }, [productId]);

  useEffect(() => {
    let active = true;
    (async () => {
      if (active) await loadDetail();
    })();
    return () => {
      active = false;
    };
  }, [loadDetail]);

  const handleToggleAvailability = async () => {
    if (!product || toggling) return;
    const currentStatus = product.is_available ?? true;
    const nextStatus = !currentStatus;

    setToggling(true);
    setProduct((prev: any) => ({ ...prev, is_available: nextStatus }));

    const { error } = await supabase
      .from('products')
      .update({ is_available: nextStatus })
      .eq('id', product.id);

    setToggling(false);

    if (error) {
      setProduct((prev: any) => ({ ...prev, is_available: currentStatus }));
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

  const confirmDelete = () => {
    if (!product) return;
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Hapus Menu?',
      message: `Menu "${product.name}" akan dihapus permanen dari katalog tokomu.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase.from('products').delete().eq('id', product.id);
        router.push('/merchant/products');
      },
    });
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat detail menu..." />;
  }

  if (!product) {
    return (
      <div className="max-w-2xl bg-white p-8 rounded-3xl border border-zinc-200/85 text-center space-y-3">
        <p className="text-sm font-extrabold text-[#1F1F1F]">Menu tidak ditemukan</p>
        <Link
          href="/merchant/products"
          className="inline-flex items-center gap-1.5 px-4 py-2.5 bg-[#00AA13] text-white text-xs font-extrabold rounded-xl"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Kembali ke Katalog
        </Link>
      </div>
    );
  }

  const info = getRatingInfo(product);
  const isAvailable = product.is_available ?? true;
  const meta = getEffectiveProductMeta(product, merchantDefaults, soldCountMap);

  return (
    <div className="max-w-2xl space-y-4">
      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/85 shadow-2xs flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <Link
            href="/merchant/products"
            className="p-2.5 bg-zinc-50 border border-zinc-200 rounded-xl text-[#1F1F1F] hover:border-zinc-400 hover:bg-zinc-100 transition shrink-0"
            title="Kembali ke Katalog Menu"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>
          <div className="min-w-0">
            <h1 className="text-sm sm:text-base font-black text-[#1F1F1F] truncate">
              Detail &amp; Ulasan Menu
            </h1>
            <p className="text-[11px] text-zinc-500 truncate">
              Kelola stok, edit info, atau pantau rating pembeli
            </p>
          </div>
        </div>

        <div className="flex items-center gap-1.5 shrink-0">
          <Link
            href={`/merchant/products/${product.id}/edit`}
            className="px-3 py-2 rounded-xl bg-sky-500 hover:bg-sky-600 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit</span>
          </Link>
          <button
            type="button"
            onClick={confirmDelete}
            className="p-2 rounded-xl bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white border border-rose-200 transition cursor-pointer"
            title="Hapus Menu"
          >
            <Trash2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      <div className="bg-white rounded-3xl border border-zinc-200/85 shadow-2xs overflow-hidden">
        <div className="relative h-52 sm:h-64 bg-[#1F1F1F]">
          {product.image_url ? (
            <img
              src={product.image_url}
              alt={product.name}
              className={`w-full h-full object-cover ${
                !isAvailable ? 'grayscale opacity-60' : ''
              }`}
            />
          ) : (
            <div className="w-full h-full flex flex-col items-center justify-center text-white/40 gap-1.5">
              <Utensils className="w-12 h-12" />
              <span className="text-xs font-bold">Belum ada foto produk</span>
            </div>
          )}

          <div className="absolute inset-0 bg-gradient-to-t from-[#1F1F1F]/95 via-[#1F1F1F]/30 to-transparent" />

          <div className="absolute bottom-4 left-4 right-4 flex items-end justify-between gap-3 text-white">
            <div className="min-w-0">
              {meta.categories.length > 0 && (
                <div className="flex flex-wrap gap-1 mb-1.5">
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
              <h2 className="font-black text-lg sm:text-xl leading-tight">{product.name}</h2>
              <p className="text-base font-black text-[#4ADE80] mt-0.5 tabular-nums">
                Rp {product.price.toLocaleString('id-ID')}
              </p>
            </div>

            <button
              type="button"
              onClick={handleToggleAvailability}
              className={`px-3.5 py-2 rounded-xl text-xs font-extrabold flex items-center gap-1.5 shadow-md cursor-pointer transition shrink-0 ${
                isAvailable
                  ? 'bg-[#00AA13] text-white hover:bg-[#00880F]'
                  : 'bg-[#E60023] text-white hover:bg-[#C4001D]'
              }`}
            >
              {isAvailable ? (
                <>
                  <CheckCircle2 className="w-4 h-4" />
                  <span>Stok Ada</span>
                </>
              ) : (
                <>
                  <XCircle className="w-4 h-4" />
                  <span>Stok Habis</span>
                </>
              )}
            </button>
          </div>
        </div>

        <div className="p-4 sm:p-5 space-y-4">
          {product.description && (
            <p className="text-xs sm:text-sm text-zinc-600 leading-relaxed">
              {product.description}
            </p>
          )}

          <div className="grid grid-cols-3 gap-2.5">
            <div className="p-3 rounded-2xl bg-amber-50/80 border border-amber-200/80">
              <p className="text-[11px] font-bold text-amber-700 flex items-center gap-1">
                <ShoppingBag className="w-3.5 h-3.5 text-amber-500" /> Terjual
              </p>
              <p className="text-sm font-black text-[#1F1F1F] mt-0.5">{meta.sold} porsi</p>
            </div>
            <div className="p-3 rounded-2xl bg-orange-50/80 border border-orange-200/80">
              <p className="text-[11px] font-bold text-orange-700 flex items-center gap-1">
                <Clock className="w-3.5 h-3.5 text-orange-500" /> Estimasi
              </p>
              <p className="text-sm font-black text-[#1F1F1F] mt-0.5">
                {meta.prep}–{meta.prep + 10} min
              </p>
            </div>
            <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200/80">
              <p className="text-[11px] font-bold text-sky-700 flex items-center gap-1">
                <Truck className="w-3.5 h-3.5 text-sky-500" /> Ongkir
              </p>
              <p className="text-sm font-black text-[#1F1F1F] mt-0.5 truncate">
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
                  pillClass: 'bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25',
                  icon: Tag,
                };
                const BIcon = bStyle.icon;
                return (
                  <span
                    key={b}
                    className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-xl text-[11px] font-extrabold ${bStyle.pillClass}`}
                  >
                    <BIcon className="w-3 h-3" /> {b}
                  </span>
                );
              })}
            </div>
          )}

          <div className="p-4 rounded-2xl bg-amber-50/50 border border-amber-200/70 flex items-center gap-4">
            <div className="text-center shrink-0 pr-4 border-r border-amber-200">
              <div className="flex items-center justify-center gap-1">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="text-2xl font-black text-[#1F1F1F]">
                  {info.count > 0 ? info.avg : '0.0'}
                </span>
              </div>
              <p className="text-[11px] font-bold text-zinc-500 mt-0.5">
                dari 5.0 ({info.count} ulasan)
              </p>
            </div>

            <div className="flex-1 space-y-1.5">
              {[5, 4, 3, 2, 1].map((star, idx) => {
                const countStar = info.breakdown[idx];
                const pct = info.count > 0 ? (countStar / info.count) * 100 : 0;
                return (
                  <div key={star} className="flex items-center gap-1.5 text-[11px]">
                    <span className="font-extrabold text-[#1F1F1F] w-3">{star}</span>
                    <Star className="w-3 h-3 text-amber-400 fill-amber-400 shrink-0" />
                    <div className="flex-1 h-1.5 rounded-full bg-amber-100 overflow-hidden">
                      <div
                        className="h-full rounded-full bg-amber-400 transition-all"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <span className="text-zinc-500 font-bold w-4 text-right">{countStar}</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <h3 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] flex items-center justify-between">
              <span className="flex items-center gap-1.5">
                <MessageSquare className="w-4 h-4 text-sky-500" />
                <span>Komentar &amp; Ulasan Pembeli</span>
              </span>
              <span className="text-xs font-bold text-sky-600">{info.count} Ulasan</span>
            </h3>

            {info.reviews.length === 0 ? (
              <div className="text-center py-8 px-4 rounded-2xl bg-sky-50/40 border border-dashed border-sky-200 space-y-1.5">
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
                      <div className="w-7 h-7 rounded-full bg-[#00AA13] text-white text-xs font-extrabold flex items-center justify-center shrink-0">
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
                        className={`w-3.5 h-3.5 ${
                          s <= rev.rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300'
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