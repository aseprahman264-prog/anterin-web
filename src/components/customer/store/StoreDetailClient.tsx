'use client';

import { Suspense, useEffect, useState } from 'react';
import { useParams, useRouter, useSearchParams } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import StoreForYouTab, { StoreTabProduct } from '@/components/customer/store/StoreForYouTab';
import StoreReviewsTab from '@/components/customer/store/StoreReviewsTab';
import StoreInfoSection, { StoreInfoData } from '@/components/customer/store/StoreInfoSection';
import StoreFullInfoPage from '@/components/customer/store/StoreFullInfoPage';
import ProductDetailPage from '@/components/customer/store/ProductDetailPage';
import OrderConfirmationPage, {
  CartItemEntry,
} from '@/components/customer/store/OrderConfirmationPage';
import {
  ArrowLeft,
  Search,
  Share2,
  Star,
  BadgePercent,
  ChevronRight,
  Utensils,
  UtensilsCrossed,
  Plus,
  Minus,
  ShoppingCart,
  Clock,
  X,
  Store,
  ShieldCheck,
  Flame,
  CreditCard,
  Tag,
  FileText,
  Bike,
  Cookie,
  Soup,
  CupSoda,
  LayoutGrid,
  Sparkles,
  TicketPercent,
} from 'lucide-react';

interface MerchantPromoItem {
  id: string;
  title: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value?: number | string | null;
  min_order?: number | string | null;
  is_active?: boolean;
}

interface StoreMerchantDetail extends StoreInfoData {
  logo_url?: string | null;
  banner_url?: string | null;
  is_open?: boolean | null;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  store_badges?: string[] | null;
  promos?: MerchantPromoItem[] | null;
}

interface DetailedStoreProduct extends StoreTabProduct {
  categories?: string[] | null;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  badges?: string[] | null;
}

function getCategoryVisual(categoryName: string) {
  const lower = categoryName.toLowerCase();
  if (lower === 'semua') {
    return {
      icon: LayoutGrid,
      iconColor: 'text-[#2ECC71]',
    };
  }
  if (lower === 'terlaris') {
    return {
      icon: Flame,
      iconColor: 'text-orange-500',
    };
  }
  if (lower.includes('berat') || lower.includes('nasi') || lower.includes('ayam')) {
    return {
      icon: UtensilsCrossed,
      iconColor: 'text-[#E60023]',
    };
  }
  if (lower.includes('cemilan') || lower.includes('snack') || lower.includes('jajanan')) {
    return {
      icon: Cookie,
      iconColor: 'text-amber-500',
    };
  }
  if (
    lower.includes('seblak') ||
    lower.includes('kuah') ||
    lower.includes('bakso') ||
    lower.includes('mie')
  ) {
    return {
      icon: Soup,
      iconColor: 'text-purple-500',
    };
  }
  if (lower.includes('minum') || lower.includes('kopi') || lower.includes('es')) {
    return {
      icon: CupSoda,
      iconColor: 'text-sky-500',
    };
  }
  return {
    icon: Sparkles,
    iconColor: 'text-indigo-500',
  };
}

function getPromoCardTheme(promo: MerchantPromoItem) {
  const val = Number(promo.discount_value || 0);
  const isPercent = promo.discount_type === 'percent';

  if ((isPercent && val >= 50) || (!isPercent && val >= 25000)) {
    return {
      cardBg: 'border-purple-300 bg-gradient-to-r from-purple-50 via-white to-fuchsia-50/70',
      iconBg: 'from-purple-600 to-fuchsia-500',
      badgeStyle: 'border-purple-200 text-purple-700',
    };
  }
  if ((isPercent && val >= 20) || (!isPercent && val >= 15000)) {
    return {
      cardBg: 'border-[#E60023]/45 bg-gradient-to-r from-[#FFF5F6] via-white to-rose-50/70',
      iconBg: 'from-[#E60023] to-rose-500',
      badgeStyle: 'border-[#E60023]/30 text-[#E60023]',
    };
  }
  if ((isPercent && val >= 10) || (!isPercent && val >= 10000)) {
    return {
      cardBg: 'border-sky-300 bg-gradient-to-r from-sky-50 via-white to-indigo-50/70',
      iconBg: 'from-sky-500 to-indigo-600',
      badgeStyle: 'border-sky-200 text-sky-700',
    };
  }
  if ((isPercent && val >= 5) || (!isPercent && val >= 5000)) {
    return {
      cardBg: 'border-[#2ECC71]/55 bg-gradient-to-r from-emerald-50 via-white to-teal-50/70',
      iconBg: 'from-[#2ECC71] to-teal-500',
      badgeStyle: 'border-[#2ECC71]/45 text-emerald-700',
    };
  }
  return {
    cardBg: 'border-amber-300 bg-gradient-to-r from-amber-50 via-white to-orange-50/70',
    iconBg: 'from-amber-500 to-orange-500',
    badgeStyle: 'border-amber-200 text-amber-700',
  };
}

function StoreDetailContent() {
  const params = useParams();
  const router = useRouter();
  const searchParams = useSearchParams();
  const merchantId = (params?.merchantId || params?.id) as string;
  const highlightedProductId = searchParams.get('product');

  const [loading, setLoading] = useState(true);
  const [submittingOrder, setSubmittingOrder] = useState(false);
  const [userId, setUserId] = useState<string | null>(null);
  const [customerProfile, setCustomerProfile] = useState<{
    fullName: string;
    phone: string;
  }>({ fullName: '', phone: '' });

  const [merchant, setMerchant] = useState<StoreMerchantDetail | null>(null);
  const [products, setProducts] = useState<DetailedStoreProduct[]>([]);
  const [soldCountMap, setSoldCountMap] = useState<Record<string, number>>({});
  const [settings, setSettings] = useState({
    baseDeliveryFee: 8000,
    commissionPercent: 10,
    isMaintenance: false,
  });

  const [orderMode, setOrderMode] = useState<'delivery' | 'pickup'>('delivery');
  const [activeTab, setActiveTab] = useState<'menu' | 'for_you' | 'reviews' | 'info'>('menu');
  const [showFullStoreInfo, setShowFullStoreInfo] = useState(false);
  const [selectedProductDetail, setSelectedProductDetail] = useState<StoreTabProduct | null>(null);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchMenu, setSearchMenu] = useState('');
  const [showSearchInput, setShowSearchInput] = useState(false);

  const [cart, setCart] = useState<CartItemEntry[]>([]);
  const [showCartDrawer, setShowCartDrawer] = useState(false);
  const [isCheckoutPageOpen, setIsCheckoutPageOpen] = useState(false);
  const [editingNoteProductId, setEditingNoteProductId] = useState<string | null>(null);

  const [deliveryAddress, setDeliveryAddress] = useState('');
  const [orderNotes, setOrderNotes] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod' | 'transfer'>('cod');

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    if (!merchantId) return;
    let isMounted = true;

    const loadStoreData = async () => {
      setLoading(true);
      const [userRes, settingsRes, merchantRes, productsRes, completedItemsRes] = await Promise.all([
        supabase.auth.getUser(),
        supabase.from('app_settings').select('*').eq('id', 1).single(),
        supabase.from('merchants').select('*').eq('id', merchantId).single(),
        supabase
          .from('products')
          .select('*, product_reviews(id, rating, comment, created_at, profiles(full_name))')
          .eq('merchant_id', merchantId)
          .order('created_at', { ascending: false }),
        supabase
          .from('order_items')
          .select('product_id, quantity, orders!inner(status, merchant_id)')
          .eq('orders.status', 'completed')
          .eq('orders.merchant_id', merchantId),
      ]);

      if (!isMounted) return;

      const currentUser = userRes.data?.user || null;
      setUserId(currentUser?.id || null);

      if (currentUser) {
        const { data: prof } = await supabase
          .from('profiles')
          .select('address, full_name, phone')
          .eq('id', currentUser.id)
          .single();
        if (isMounted && prof) {
          if (prof.address) setDeliveryAddress(prof.address);
          setCustomerProfile({
            fullName: prof.full_name || '',
            phone: prof.phone || '',
          });
        }
      }

      if (settingsRes.data) {
        setSettings({
          baseDeliveryFee: settingsRes.data.base_delivery_fee ?? 8000,
          commissionPercent: settingsRes.data.commission_percent ?? 10,
          isMaintenance: Boolean(settingsRes.data.is_maintenance),
        });
      }

      if (completedItemsRes.data) {
        const counts: Record<string, number> = {};
        (completedItemsRes.data as { product_id: string | null; quantity: number | null }[]).forEach(
          (row) => {
            if (row.product_id) {
              counts[row.product_id] = (counts[row.product_id] || 0) + (row.quantity || 1);
            }
          }
        );
        setSoldCountMap(counts);
      }

      setMerchant((merchantRes.data as StoreMerchantDetail) || null);
      setProducts((productsRes.data as DetailedStoreProduct[]) || []);
      setLoading(false);
    };

    void loadStoreData();

    return () => {
      isMounted = false;
    };
  }, [merchantId]);

  const addToCart = (product: StoreTabProduct) => {
    const isAvailable = product.is_available ?? true;
    const isStoreOpen = merchant?.is_open ?? true;
    if (!isAvailable || !isStoreOpen) return;

    setCart((prev) => {
      const existing = prev.find((item) => item.product.id === product.id);
      if (existing) {
        return prev.map((item) =>
          item.product.id === product.id ? { ...item, quantity: item.quantity + 1 } : item
        );
      }
      return [...prev, { product, quantity: 1, note: '' }];
    });
  };

  const updateQty = (productId: string, delta: number) => {
    setCart((prev) => {
      const next = prev
        .map((item) =>
          item.product.id === productId ? { ...item, quantity: item.quantity + delta } : item
        )
        .filter((item) => item.quantity > 0);
      if (next.length === 0) {
        setShowCartDrawer(false);
        setIsCheckoutPageOpen(false);
      }
      return next;
    });
  };

  const updateItemNote = (productId: string, note: string) => {
    setCart((prev) =>
      prev.map((item) => (item.product.id === productId ? { ...item, note } : item))
    );
  };

  const getQty = (productId: string) =>
    cart.find((item) => item.product.id === productId)?.quantity || 0;

  const handleOpenProductDetail = (product: StoreTabProduct) => {
    setSelectedProductDetail(product);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleOpenCheckoutPage = () => {
    if (cart.length === 0) return;
    if (!userId) {
      setModal({
        isOpen: true,
        variant: 'auth',
        title: 'Masuk untuk Melanjutkan',
        message: 'Silakan masuk akun terlebih dahulu untuk melanjutkan ke Konfirmasi Pesanan.',
        confirmText: 'Masuk / Daftar',
        cancelText: 'Batal',
        onConfirm: () => {
          closeModal();
          router.push('/auth');
        },
      });
      return;
    }
    setShowCartDrawer(false);
    setIsCheckoutPageOpen(true);
    if (typeof window !== 'undefined') {
      window.scrollTo({ top: 0, behavior: 'smooth' });
    }
  };

  const handleCreateOrder = async (options: {
    finalDeliveryFee: number;
    tipAmount: number;
    speedLabel: string;
    addressDetail: string;
  }) => {
    if (!userId || cart.length === 0) return;

    setSubmittingOrder(true);
    try {
      const subtotal = cart.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
      const serviceFee = 2000;
      const appCommission = Math.round((subtotal * settings.commissionPercent) / 100);
      const grandTotal = subtotal + options.finalDeliveryFee + serviceFee + options.tipAmount;

      const itemNotesSummary = cart
        .filter((item) => item.note && item.note.trim())
        .map((item) => `${item.product.name}: ${item.note?.trim()}`)
        .join('; ');

      const combinedNotes = [
        orderMode === 'delivery' ? `Pengiriman: ${options.speedLabel}` : 'Ambil Sendiri (Pickup)',
        options.tipAmount > 0 ? `Tip Driver: Rp${options.tipAmount.toLocaleString('id-ID')}` : '',
        itemNotesSummary,
        orderNotes.trim(),
      ]
        .filter(Boolean)
        .join(' | ');

      const fullAddress =
        orderMode === 'pickup'
          ? 'Ambil Sendiri di Toko (Pickup)'
          : [deliveryAddress.trim(), options.addressDetail].filter(Boolean).join(' — ');

      const { data: newOrder, error: orderErr } = await supabase
        .from('orders')
        .insert({
          customer_id: userId,
          merchant_id: merchantId,
          status: 'pending_merchant',
          payment_method: paymentMethod,
          payment_status: 'unpaid',
          subtotal,
          subtotal_amount: subtotal,
          delivery_fee: options.finalDeliveryFee,
          app_commission: appCommission,
          total_amount: grandTotal,
          delivery_address: fullAddress,
          notes: combinedNotes || null,
        })
        .select()
        .single();

      if (orderErr) throw orderErr;

      const orderItemsPayload = cart.map((item) => ({
        order_id: newOrder.id,
        product_id: item.product.id,
        quantity: item.quantity,
        unit_price: item.product.price,
      }));

      const { error: itemsErr } = await supabase.from('order_items').insert(orderItemsPayload);
      if (itemsErr) throw itemsErr;

      setCart([]);
      setIsCheckoutPageOpen(false);
      router.push(`/orders/${newOrder.id}`);
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat memproses pesanan.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Membuat Pesanan',
        message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSubmittingOrder(false);
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Membuka halaman resto..." />;
  }

  if (!merchant) {
    return (
      <div className="min-h-screen bg-anterin-canvas flex flex-col items-center justify-center p-6 text-center space-y-3">
        <p className="font-extrabold text-[#1F1F1F]">Toko tidak ditemukan</p>
        <button
          type="button"
          onClick={() => router.push('/')}
          className="px-4 py-2 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white text-xs font-bold cursor-pointer"
        >
          Kembali ke Beranda
        </button>
      </div>
    );
  }

  const allReviews = products.flatMap((p) =>
    (p.product_reviews || []).map((r) => ({ ...r, productName: p.name }))
  );

  const avgRating =
    allReviews.length > 0
      ? (
          allReviews.reduce((sum, r) => sum + (r.rating || 0), 0) / allReviews.length
        ).toFixed(1)
      : '5.0';

  // 1. HALAMAN PENUH KONFIRMASI PESANAN
  if (isCheckoutPageOpen) {
    return (
      <>
        <OrderConfirmationPage
          merchant={merchant}
          cart={cart}
          orderMode={orderMode}
          onChangeOrderMode={setOrderMode}
          baseDeliveryFee={settings.baseDeliveryFee}
          customerName={customerProfile.fullName}
          customerPhone={customerProfile.phone}
          deliveryAddress={deliveryAddress}
          onChangeDeliveryAddress={setDeliveryAddress}
          orderNotes={orderNotes}
          onChangeOrderNotes={setOrderNotes}
          paymentMethod={paymentMethod}
          onChangePaymentMethod={setPaymentMethod}
          submitting={submittingOrder}
          onUpdateQty={updateQty}
          onBack={() => setIsCheckoutPageOpen(false)}
          onSubmitOrder={handleCreateOrder}
        />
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
      </>
    );
  }

  // 2. HALAMAN PENUH DETAIL PRODUK (SAAT PRODUK DIKLIK)
  if (selectedProductDetail) {
    return (
      <ProductDetailPage
        product={selectedProductDetail}
        merchant={merchant}
        storeRating={avgRating}
        storeReviewsCount={allReviews.length}
        isStoreOpen={merchant.is_open ?? true}
        soldCount={soldCountMap[selectedProductDetail.id] || 0}
        baseDeliveryFee={settings.baseDeliveryFee}
        onOpenStoreInfo={() => {
          setSelectedProductDetail(null);
          setShowFullStoreInfo(true);
        }}
        onBack={() => setSelectedProductDetail(null)}
      />
    );
  }

  // 3. HALAMAN PENUH INFORMASI TOKO
  if (showFullStoreInfo) {
    return (
      <StoreFullInfoPage
        merchant={merchant}
        reviewsCount={allReviews.length}
        onBack={() => setShowFullStoreInfo(false)}
      />
    );
  }

  const storeBanner =
    merchant.banner_url ||
    products.find((p) => p.id === highlightedProductId)?.image_url ||
    products.find((p) => p.image_url)?.image_url ||
    'https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=1000&q=80';

  const filteredProducts = products.filter((p) =>
    p.name.toLowerCase().includes(searchMenu.toLowerCase())
  );

  const popularIds = new Set(filteredProducts.slice(0, 3).map((p) => p.id));

  const forYouProducts = [...products].sort((a, b) => {
    const aAvail = a.is_available ?? true ? 1 : 0;
    const bAvail = b.is_available ?? true ? 1 : 0;
    if (bAvail !== aAvail) return bAvail - aAvail;
    return (b.product_reviews?.length || 0) - (a.product_reviews?.length || 0);
  });

  // Susun kategori diawali "Semua", lalu "Terlaris", lalu kategori produk dari penjual
  const sellerCategorySet = new Set<string>();
  filteredProducts.forEach((p) => {
    if (Array.isArray(p.categories) && p.categories.length > 0) {
      p.categories.forEach((c) => {
        const clean = c?.trim();
        if (clean && clean.toLowerCase() !== 'terlaris' && clean.toLowerCase() !== 'semua') {
          sellerCategorySet.add(clean);
        }
      });
    } else if (p.category && p.category.trim()) {
      const clean = p.category.trim();
      if (clean.toLowerCase() !== 'terlaris' && clean.toLowerCase() !== 'semua') {
        sellerCategorySet.add(clean);
      }
    }
  });
  const dynamicCategories = Array.from(sellerCategorySet);

  const categoryTabs = [
    'Semua',
    'Terlaris',
    ...(dynamicCategories.length > 0 ? dynamicCategories : [merchant.category || 'Menu Utama']),
  ];

  const activeCategoryName = categoryTabs.includes(selectedCategory)
    ? selectedCategory
    : 'Semua';

  const displayedMenuProducts = filteredProducts.filter((p) => {
    if (searchMenu.trim()) return true;
    if (activeCategoryName === 'Semua') return true;
    if (activeCategoryName === 'Terlaris') return popularIds.has(p.id);
    if (dynamicCategories.length > 0) {
      const itemCats =
        Array.isArray(p.categories) && p.categories.length > 0
          ? p.categories.map((c) => c.trim())
          : p.category
          ? [p.category.trim()]
          : [];
      return itemCats.includes(activeCategoryName);
    }
    return true;
  });

  // Voucher promo aktif yang disetting oleh toko
  const activeStorePromos = Array.isArray(merchant.promos)
    ? merchant.promos.filter((p) => p && p.is_active)
    : [];

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);
  const totalCartPrice = cart.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );
  const isStoreOpen = merchant.is_open ?? true;

  return (
    <>
      <div className="min-h-screen bg-white pb-28">
        <div className="max-w-2xl mx-auto">
          {/* 1. TOP BAR BERSIH */}
          <header className="sticky top-0 z-30 bg-white/95 backdrop-blur-md px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-2 border-b border-zinc-100">
            <button
              type="button"
              onClick={() => router.back()}
              aria-label="Kembali"
              className="w-9 h-9 rounded-full hover:bg-zinc-100 text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center cursor-pointer transition shrink-0"
            >
              <ArrowLeft className="w-5 h-5 stroke-[2.2]" />
            </button>

            {showSearchInput ? (
              <div className="flex-1 flex items-center gap-1.5 bg-zinc-100 rounded-full px-3.5 py-1.5">
                <Search className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <input
                  type="text"
                  value={searchMenu}
                  onChange={(e) => {
                    setSearchMenu(e.target.value);
                    setActiveTab('menu');
                  }}
                  placeholder={`Cari di ${merchant.store_name}...`}
                  autoFocus
                  className="w-full bg-transparent text-xs text-[#1F1F1F] focus:outline-none"
                />
                <button
                  type="button"
                  onClick={() => {
                    setSearchMenu('');
                    setShowSearchInput(false);
                  }}
                  className="text-zinc-400 hover:text-[#E60023] cursor-pointer"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setShowSearchInput(true)}
                  aria-label="Cari Menu"
                  className="w-9 h-9 rounded-full hover:bg-zinc-100 text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center cursor-pointer transition"
                >
                  <Search className="w-4 h-4 stroke-[2.2]" />
                </button>

                <button
                  type="button"
                  onClick={() => setShowFullStoreInfo(true)}
                  className="px-3 py-1 rounded-full border border-zinc-200 hover:border-[#E60023]/40 text-[11px] font-bold text-[#1F1F1F] cursor-pointer transition"
                >
                  Info Toko
                </button>

                <button
                  type="button"
                  onClick={() => {
                    if (typeof navigator !== 'undefined' && navigator.clipboard) {
                      void navigator.clipboard.writeText(window.location.href);
                      setModal({
                        isOpen: true,
                        variant: 'success',
                        title: 'Link Toko Disalin!',
                        message: 'Link toko berhasil disalin dan siap dibagikan.',
                        confirmText: 'Mantap',
                        onConfirm: closeModal,
                      });
                    }
                  }}
                  aria-label="Bagikan"
                  className="w-9 h-9 rounded-full hover:bg-[#FFF5F6] text-[#E60023] flex items-center justify-center cursor-pointer transition"
                >
                  <Share2 className="w-4 h-4 stroke-[2.2]" />
                </button>
              </div>
            )}
          </header>

          {/* 2. BANNER TOKO */}
          <div className="px-3.5 sm:px-5 pt-2">
            <div className="relative h-36 sm:h-48 rounded-2xl overflow-hidden bg-zinc-100 border border-zinc-200/70 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={storeBanner}
                alt={`Banner ${merchant.store_name}`}
                className="w-full h-full object-cover"
              />
              {!isStoreOpen && (
                <div className="absolute inset-0 bg-black/55 flex items-center justify-center">
                  <span className="px-3.5 py-1 rounded-full bg-rose-600 text-white text-xs font-extrabold">
                    Toko Sedang Tutup
                  </span>
                </div>
              )}
            </div>
          </div>

          {/* 3. CONTAINER IDENTITAS TOKO */}
          <div className="px-3.5 sm:px-5 pt-3.5 pb-3 space-y-3">
            <button
              type="button"
              onClick={() => setShowFullStoreInfo(true)}
              className="w-full flex items-center justify-between gap-3 text-left cursor-pointer group rounded-2xl p-1 -mx-1 hover:bg-zinc-50/90 transition"
            >
              <div className="flex items-center gap-3 min-w-0">
                {merchant.logo_url ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={merchant.logo_url}
                    alt={merchant.store_name}
                    className="w-12 h-12 rounded-xl object-cover border border-zinc-200 shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-12 h-12 rounded-xl bg-[#FFF5F6] border border-[#E60023]/20 text-[#E60023] flex items-center justify-center font-extrabold text-lg shrink-0">
                    {merchant.store_name.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="w-4 h-4 rounded-full bg-[#2ECC71] text-white flex items-center justify-center shrink-0">
                      <ShieldCheck className="w-3 h-3" />
                    </span>
                    <h1 className="font-extrabold text-base sm:text-lg text-[#1F1F1F] truncate group-hover:text-[#E60023] transition">
                      {merchant.store_name}
                    </h1>
                  </div>

                  <div className="flex flex-wrap items-center gap-1.5 text-xs text-zinc-500 mt-0.5">
                    <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F1F1F]">
                      <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                      {avgRating}
                    </span>
                    <span>•</span>
                    <span>{allReviews.length} Penilaian</span>
                    <span>•</span>
                    <span className="inline-flex items-center gap-1">
                      <Clock className="w-3 h-3 text-[#E60023]" /> 20–30 menit
                    </span>
                  </div>
                </div>
              </div>

              <ChevronRight className="w-5 h-5 text-zinc-400 group-hover:text-[#E60023] shrink-0 transition" />
            </button>

            {/* Segmented Control: Anterin (Merah Aktif) vs Pickup di Toko (Hijau Aktif) */}
            <div className="grid grid-cols-2 gap-1.5 p-1 rounded-xl bg-zinc-100 border border-zinc-200/80">
              <button
                type="button"
                onClick={() => setOrderMode('delivery')}
                className={`py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  orderMode === 'delivery'
                    ? 'bg-[#E60023] text-white shadow-sm shadow-[#E60023]/25'
                    : 'text-zinc-500 hover:text-[#1F1F1F]'
                }`}
              >
                <Bike className="w-3.5 h-3.5" />
                <span>Anterin</span>
              </button>
              <button
                type="button"
                onClick={() => setOrderMode('pickup')}
                className={`py-2 rounded-lg text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
                  orderMode === 'pickup'
                    ? 'bg-[#2ECC71] text-white shadow-sm shadow-[#2ECC71]/25'
                    : 'text-zinc-500 hover:text-[#1F1F1F]'
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>Pickup di Toko</span>
              </button>
            </div>

            {/* 4. KARTU VOUCHER PROMO DARI TOKO (WARNA BERBEDA SESUAI NOMINAL DISKON) */}
            {activeStorePromos.length > 0 ? (
              <div className="grid grid-cols-2 gap-2">
                {activeStorePromos.map((promo) => {
                  const theme = getPromoCardTheme(promo);
                  return (
                    <div
                      key={promo.id}
                      className={`px-3 py-2 rounded-xl border border-dashed ${theme.cardBg} flex items-center justify-between gap-2 shadow-2xs`}
                    >
                      <div className="flex items-center gap-2 min-w-0">
                        <div
                          className={`w-7 h-7 rounded-lg bg-gradient-to-br ${theme.iconBg} text-white flex items-center justify-center shrink-0 shadow-2xs`}
                        >
                          <TicketPercent className="w-3.5 h-3.5" />
                        </div>
                        <div className="min-w-0">
                          <p className="text-[11px] font-extrabold text-[#1F1F1F] truncate">
                            Diskon{' '}
                            {promo.discount_type === 'percent'
                              ? `${Number(promo.discount_value || 0)}%`
                              : `Rp ${Number(promo.discount_value || 0).toLocaleString('id-ID')}`}
                          </p>
                          <p className="text-[10px] text-zinc-500 truncate">{promo.title}</p>
                        </div>
                      </div>
                      <span
                        className={`px-2 py-0.5 rounded-md bg-white border ${theme.badgeStyle} font-mono text-[9px] font-extrabold shrink-0`}
                      >
                        {promo.code}
                      </span>
                    </div>
                  );
                })}
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-2">
                <div className="px-3 py-2 rounded-xl border border-dashed border-[#2ECC71]/60 bg-emerald-50/50 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-lg bg-[#2ECC71] text-white flex items-center justify-center shrink-0">
                      <BadgePercent className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold text-[#1F1F1F] truncate">
                        Ongkir Hemat
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        Mulai Rp {settings.baseDeliveryFee.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-[#2ECC71]/40 text-[#2ECC71] text-[10px] font-extrabold shrink-0">
                    Aktif
                  </span>
                </div>

                <div className="px-3 py-2 rounded-xl border border-dashed border-[#E60023]/40 bg-[#FFF5F6]/70 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2 min-w-0">
                    <div className="w-6 h-6 rounded-lg bg-[#E60023] text-white flex items-center justify-center shrink-0">
                      <Store className="w-3.5 h-3.5" />
                    </div>
                    <div className="min-w-0">
                      <p className="text-[11px] font-extrabold text-[#1F1F1F] truncate">
                        Promo Mitra
                      </p>
                      <p className="text-[10px] text-zinc-500 truncate">
                        {products.length} menu siap pesan
                      </p>
                    </div>
                  </div>
                  <span className="px-2 py-0.5 rounded-md bg-white border border-[#E60023]/30 text-[#E60023] text-[10px] font-extrabold shrink-0">
                    Buka
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* 5. TAB NAVIGASI 4 KOLOM + KATEGORI IKON BERWARNA POLOS TANPA KOTAK AKTIF */}
          <div className="sticky top-[57px] z-20 bg-white border-y border-zinc-200/80">
            <div className="grid grid-cols-4 text-center">
              {(
                [
                  { key: 'menu', label: 'Menu' },
                  { key: 'for_you', label: 'Untukmu' },
                  { key: 'reviews', label: 'Penilaian' },
                  { key: 'info', label: 'Informasi' },
                ] as const
              ).map((tabItem) => {
                const isActive = activeTab === tabItem.key;
                return (
                  <button
                    key={tabItem.key}
                    type="button"
                    onClick={() => setActiveTab(tabItem.key)}
                    className={`py-2.5 px-1 text-xs font-extrabold relative cursor-pointer transition ${
                      isActive ? 'text-[#E60023]' : 'text-zinc-500 hover:text-[#1F1F1F]'
                    }`}
                  >
                    {tabItem.label}
                    {isActive && (
                      <span className="absolute bottom-0 inset-x-3 sm:inset-x-5 h-0.5 bg-[#E60023] rounded-full" />
                    )}
                  </button>
                );
              })}
            </div>

            {activeTab === 'menu' && (
              <div className="px-3.5 sm:px-5 py-2.5 bg-zinc-50/60 border-t border-zinc-100">
                <div className="grid grid-cols-5 gap-1.5 sm:gap-2">
                  {categoryTabs.map((cat) => {
                    const visual = getCategoryVisual(cat);
                    const IconComponent = visual.icon;

                    return (
                      <button
                        key={cat}
                        type="button"
                        onClick={() => {
                          setSearchMenu('');
                          setSelectedCategory(cat);
                        }}
                        title={cat}
                        className="flex flex-col items-center justify-center py-1 px-1 bg-transparent border-none shadow-none outline-none focus:outline-none cursor-pointer"
                      >
                        <IconComponent className={`w-4 h-4 sm:w-5 sm:h-5 ${visual.iconColor}`} />
                        <span className="mt-1 text-[10px] sm:text-[11px] font-semibold text-zinc-600 leading-tight line-clamp-1 text-center">
                          {cat}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>

          {/* 6. KONTEN TAB */}
          {activeTab === 'menu' && (
            <div className="px-3.5 sm:px-5 py-3.5">
              <h2 className="text-xs font-extrabold text-[#1F1F1F] mb-2.5">
                {searchMenu.trim()
                  ? `Hasil pencarian "${searchMenu}" (${displayedMenuProducts.length})`
                  : `${activeCategoryName} (${displayedMenuProducts.length})`}
              </h2>

              {displayedMenuProducts.length === 0 ? (
                <div className="py-12 text-center space-y-2">
                  <p className="text-xs font-bold text-zinc-500">Menu tidak ditemukan.</p>
                </div>
              ) : (
                <div className="space-y-2.5">
                  {displayedMenuProducts.map((item) => {
                    const isAvailable = item.is_available ?? true;
                    const canOrder = isAvailable && isStoreOpen;
                    const qty = getQty(item.id);
                    const isHighlighted = item.id === highlightedProductId;
                    const soldCount = soldCountMap[item.id] || 0;

                    const reviews = item.product_reviews || [];
                    const reviewCount = reviews.length;
                    const avgItemRating =
                      reviewCount > 0
                        ? (
                            reviews.reduce((sum, r) => sum + (r.rating || 0), 0) / reviewCount
                          ).toFixed(1)
                        : 'Baru';

                    const effectiveDeliveryFee =
                      item.delivery_fee !== null && item.delivery_fee !== undefined
                        ? Number(item.delivery_fee)
                        : merchant.delivery_fee !== null && merchant.delivery_fee !== undefined
                        ? Number(merchant.delivery_fee)
                        : settings.baseDeliveryFee;

                    const prepMin =
                      item.prep_time_minutes !== null && item.prep_time_minutes !== undefined
                        ? Number(item.prep_time_minutes)
                        : Number(merchant.prep_time_minutes || 10);
                    const estLabel = `${prepMin}–${prepMin + 10} min`;

                    const productCategories: string[] =
                      Array.isArray(item.categories) && item.categories.length > 0
                        ? item.categories
                        : item.category
                        ? [item.category]
                        : merchant.category
                        ? [merchant.category]
                        : [];

                    const displayBadges: string[] = Array.isArray(item.badges)
                      ? item.badges
                      : Array.isArray(merchant.store_badges)
                      ? merchant.store_badges
                      : item.price <= 20000
                      ? ['Menu Murah', 'Promo hemat']
                      : ['Promo hemat'];

                    return (
                      <div
                        key={item.id}
                        onClick={() => handleOpenProductDetail(item)}
                        className={`rounded-2xl p-3 border transition cursor-pointer hover:border-zinc-300 ${
                          isHighlighted
                            ? 'bg-[#FFF5F6] border-[#E60023]/40 shadow-xs'
                            : 'bg-white border-zinc-200/80 shadow-2xs'
                        } ${!canOrder ? 'opacity-65' : ''}`}
                      >
                        <div className="flex gap-3 items-start">
                          {/* Foto Produk + Ribbon Ongkir */}
                          <div className="relative w-22 h-22 sm:w-25 sm:h-25 rounded-2xl bg-[#FFF5F6] overflow-hidden shrink-0 border border-zinc-200/70">
                            {item.image_url ? (
                              // eslint-disable-next-line @next/next/no-img-element
                              <img
                                src={item.image_url}
                                alt={item.name}
                                className={`w-full h-full object-cover ${
                                  !canOrder ? 'grayscale' : ''
                                }`}
                              />
                            ) : (
                              <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
                                <Utensils className="w-6 h-6" />
                              </div>
                            )}

                            <div
                              className={`absolute bottom-0 inset-x-0 text-white text-[9px] font-extrabold text-center py-0.5 leading-tight ${
                                canOrder ? 'bg-[#E60023]' : 'bg-zinc-600'
                              }`}
                            >
                              {canOrder
                                ? effectiveDeliveryFee === 0
                                  ? 'Gratis Ongkir'
                                  : 'Promo Ongkir'
                                : !isStoreOpen
                                ? 'Toko Tutup'
                                : 'Stok Habis'}
                            </div>
                          </div>

                          {/* Detail Info Produk */}
                          <div className="flex-1 min-w-0">
                            <div className="flex items-start justify-between gap-2">
                              <h3 className="font-extrabold text-[14px] sm:text-[15px] text-[#1F1F1F] leading-snug line-clamp-1">
                                {item.name}
                              </h3>

                              {canOrder && (
                                <div
                                  onClick={(e) => e.stopPropagation()}
                                  className="shrink-0"
                                >
                                  {qty > 0 ? (
                                    <div className="flex items-center gap-1.5">
                                      <button
                                        type="button"
                                        onClick={() => updateQty(item.id, -1)}
                                        aria-label={`Kurangi ${item.name}`}
                                        className="w-6 h-6 rounded-md border border-[#E60023] text-[#E60023] hover:bg-[#FFF5F6] flex items-center justify-center cursor-pointer transition"
                                      >
                                        <Minus className="w-3 h-3" />
                                      </button>
                                      <span className="text-xs font-extrabold text-[#1F1F1F] min-w-[14px] text-center">
                                        {qty}
                                      </span>
                                      <button
                                        type="button"
                                        onClick={() => updateQty(item.id, 1)}
                                        aria-label={`Tambah ${item.name}`}
                                        className="w-6 h-6 rounded-md bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center cursor-pointer transition"
                                      >
                                        <Plus className="w-3 h-3" />
                                      </button>
                                    </div>
                                  ) : (
                                    <button
                                      type="button"
                                      onClick={() => addToCart(item)}
                                      aria-label={`Tambah ${item.name}`}
                                      className="w-7 h-7 rounded-md bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center shadow-2xs cursor-pointer transition"
                                    >
                                      <Plus className="w-4 h-4 stroke-[2.5]" />
                                    </button>
                                  )}
                                </div>
                              )}
                            </div>

                            <div className="flex flex-wrap items-center gap-x-1.5 gap-y-0.5 text-[11px] sm:text-xs text-zinc-500 mt-0.5">
                              <span className="inline-flex items-center gap-0.5 font-extrabold text-[#1F1F1F]">
                                <Star className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                                {avgItemRating}
                              </span>
                              {reviewCount > 0 && <span>({reviewCount})</span>}
                              <span>•</span>
                              <span className="inline-flex items-center gap-1 font-semibold text-zinc-600">
                                <ShoppingCart className="w-3 h-3 text-[#2ECC71]" />
                                {soldCount > 0 ? `${soldCount} terjual` : 'Baru rilis'}
                              </span>
                              <span>•</span>
                              <span className="font-extrabold text-[#E60023]">
                                Rp {item.price.toLocaleString('id-ID')}
                              </span>
                            </div>

                            <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
                              {effectiveDeliveryFee === 0
                                ? 'Gratis Ongkir'
                                : `Ongkir ${(effectiveDeliveryFee / 1000).toFixed(0)}rb`}{' '}
                              • {estLabel}
                              {productCategories.length > 0
                                ? ` • ${productCategories.join(', ')}`
                                : ''}
                            </p>

                            {item.description && (
                              <p className="text-[11px] text-zinc-400 line-clamp-1 mt-0.5">
                                {item.description}
                              </p>
                            )}

                            {displayBadges.length > 0 && (
                              <div className="mt-1.5 flex flex-wrap items-center gap-1.5">
                                {displayBadges.map((badge, idx) => (
                                  <span
                                    key={badge}
                                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                                      idx === 0
                                        ? 'bg-[#2ECC71]/15 text-emerald-700'
                                        : 'bg-[#FFF5F6] text-[#E60023] border border-[#E60023]/15'
                                    }`}
                                  >
                                    {idx === 0 ? (
                                      <Flame className="w-2.5 h-2.5 text-[#2ECC71]" />
                                    ) : idx === 1 ? (
                                      <CreditCard className="w-2.5 h-2.5" />
                                    ) : (
                                      <Tag className="w-2.5 h-2.5" />
                                    )}
                                    {badge}
                                  </span>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          )}

          {activeTab === 'for_you' && (
            <StoreForYouTab
              products={forYouProducts}
              isStoreOpen={isStoreOpen}
              soldCountMap={soldCountMap}
              baseDeliveryFee={settings.baseDeliveryFee}
              merchant={merchant}
              getQty={getQty}
              onAddToCart={addToCart}
              onUpdateQty={updateQty}
              onSelectProduct={handleOpenProductDetail}
            />
          )}

          {activeTab === 'reviews' && (
            <StoreReviewsTab
              avgRating={avgRating}
              reviews={allReviews}
              onSelectProductName={(productName) => {
                setSearchMenu(productName);
                setActiveTab('menu');
              }}
            />
          )}

          {activeTab === 'info' && <StoreInfoSection merchant={merchant} />}
        </div>
      </div>

      {/* DRAWER "KERANJANG SAYA" */}
      {showCartDrawer && totalCartItems > 0 && (
        <div
          onClick={() => setShowCartDrawer(false)}
          className="fixed inset-0 z-40 bg-black/45 backdrop-blur-xs flex items-end justify-center"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-2xl rounded-t-3xl border-t border-zinc-200 pb-22 shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3.5 border-b border-zinc-100 flex items-center justify-between">
              <div className="w-8" />
              <h3 className="text-sm sm:text-base font-extrabold text-[#1F1F1F]">
                Keranjang Saya
              </h3>
              <button
                type="button"
                onClick={() => setShowCartDrawer(false)}
                aria-label="Tutup Keranjang"
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center text-zinc-500 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 max-h-[55vh] overflow-y-auto divide-y divide-zinc-100">
              {cart.map((item) => (
                <div key={item.product.id} className="py-3 first:pt-0 last:pb-0 space-y-2">
                  <div className="flex items-start gap-3">
                    <div className="w-15 h-15 rounded-xl bg-[#FFF5F6] overflow-hidden shrink-0 border border-zinc-200/70">
                      {item.product.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.product.image_url}
                          alt={item.product.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-[#E60023]/35">
                          <Utensils className="w-5 h-5" />
                        </div>
                      )}
                    </div>

                    <div className="flex-1 min-w-0">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] line-clamp-1">
                        {item.product.name}
                      </p>

                      <button
                        type="button"
                        onClick={() =>
                          setEditingNoteProductId(
                            editingNoteProductId === item.product.id ? null : item.product.id
                          )
                        }
                        className="mt-0.5 inline-flex items-center gap-1 text-[11px] text-zinc-400 hover:text-[#E60023] cursor-pointer"
                      >
                        <FileText className="w-3 h-3" />
                        <span>{item.note ? item.note : 'Tambahkan catatan...'}</span>
                      </button>

                      <div className="flex items-center justify-between mt-2">
                        <span className="text-xs sm:text-sm font-extrabold text-[#E60023]">
                          Rp{(item.product.price * item.quantity).toLocaleString('id-ID')}
                        </span>

                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            onClick={() => updateQty(item.product.id, -1)}
                            className="w-6 h-6 rounded-md border border-zinc-300 text-zinc-700 hover:border-[#E60023] hover:text-[#E60023] flex items-center justify-center cursor-pointer transition"
                          >
                            <Minus className="w-3 h-3" />
                          </button>
                          <span className="text-xs font-extrabold text-[#1F1F1F] min-w-[16px] text-center">
                            {item.quantity}
                          </span>
                          <button
                            type="button"
                            onClick={() => updateQty(item.product.id, 1)}
                            className="w-6 h-6 rounded-md bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center cursor-pointer transition"
                          >
                            <Plus className="w-3 h-3" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>

                  {editingNoteProductId === item.product.id && (
                    <input
                      type="text"
                      value={item.note || ''}
                      onChange={(e) => updateItemNote(item.product.id, e.target.value)}
                      placeholder="Contoh: Pedas sedang, sambal dipisah..."
                      autoFocus
                      className="w-full px-3 py-1.5 rounded-xl bg-zinc-50 border border-zinc-200 text-xs text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                    />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM CART BAR: SELALU STICKY/FIXED DI BAWAH SAAT DI-SCROLL */}
      {totalCartItems > 0 && (
        <div className="fixed bottom-0 inset-x-0 z-50 bg-white border-t border-zinc-200/90 shadow-lg">
          <div className="max-w-2xl mx-auto px-4 py-2.5 flex items-center justify-between gap-3">
            {/* Area Kiri: Ikon Keranjang Merah Polos Tanpa Badge */}
            <button
              type="button"
              onClick={() => setShowCartDrawer((prev) => !prev)}
              className="flex-1 flex items-center justify-between gap-3 py-1 cursor-pointer text-left"
            >
              <ShoppingCart className="w-6 h-6 text-[#E60023] stroke-[2.3] shrink-0" />

              <div className="text-right">
                <p className="text-[10px] text-zinc-400 font-semibold">
                  {showCartDrawer ? 'Tutup keranjang' : `Lihat keranjang (${totalCartItems})`}
                </p>
                <p className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
                  Rp{totalCartPrice.toLocaleString('id-ID')}
                </p>
              </div>
            </button>

            {/* Tombol Kanan: Checkout Hijau */}
            <button
              type="button"
              onClick={handleOpenCheckoutPage}
              className="px-6 py-3 rounded-xl bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs sm:text-sm font-extrabold shadow-md shadow-[#2ECC71]/25 cursor-pointer transition shrink-0"
            >
              Checkout
            </button>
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
    </>
  );
}

export default function StoreDetailClient() {
  return (
    <Suspense fallback={<AnterinLoader fullScreen message="Membuka halaman resto..." />}>
      <StoreDetailContent />
    </Suspense>
  );
}