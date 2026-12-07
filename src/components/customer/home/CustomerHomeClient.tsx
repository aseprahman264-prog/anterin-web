'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import type { User } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import CustomerHero, { HeroBannerItem } from '@/components/customer/home/CustomerHero';
import CategoryRoundGrid from '@/components/customer/home/CategoryRoundGrid';
import ProductFeedCard, { getProductRatingInfo } from '@/components/customer/home/ProductFeedCard';
import PromoInterludeCard from '@/components/customer/home/PromoInterludeCard';
import CustomerFooter from '@/components/customer/shared/CustomerFooter';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  Store,
  AlertTriangle,
  SlidersHorizontal,
  BadgePercent,
  TicketPercent,
  Home,
  Receipt,
  User as UserIcon,
} from 'lucide-react';

const FILTER_CHIPS = [
  { id: 'under_20k', label: 'Dibawah 20rb', hasIcon: true },
  { id: 'menu_30k', label: 'Menu 30rb', hasIcon: true },
  { id: 'nearest', label: 'Terdekat', hasIcon: false },
  { id: 'top_rated', label: 'Bintang 4.0+', hasIcon: false },
  { id: 'open_now', label: 'Buka Sekarang', hasIcon: false },
];

const CULINARY_TYPES = [
  'Semua kuliner',
  'Minuman',
  'Jajanan',
  'Sweets',
  'Aneka nasi',
  'Ayam & bebek',
  'Cepat saji',
  'Roti',
  'Jepang',
  'Bakso & soto',
  'Bakmie',
  'Korea',
  'Kopi',
  'Martabak',
  'Pizza & pasta',
  'Chinese',
  'Sate',
  'Barat',
  'Seafood',
  'Timur Tengah',
  'Thailand',
  'India',
];

interface MerchantPromoBanner {
  id: string;
  merchantId: string;
  storeName: string;
  title: string;
  code: string;
  discountType: 'percent' | 'fixed';
  discountValue: number;
  minOrder: number;
  bannerUrl?: string | null;
}

interface RawMerchantPromo {
  id: string;
  title: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value?: number | string | null;
  min_order?: number | string | null;
  banner_url?: string | null;
  is_active?: boolean;
}

interface MerchantPromoRow {
  id: string;
  store_name: string;
  promos?: RawMerchantPromo[] | null;
  is_verified?: boolean;
  is_open?: boolean;
}

interface ProductMerchantInfo {
  id: string;
  store_name: string;
  category?: string | null;
  address?: string | null;
  is_verified?: boolean;
  is_open?: boolean;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  store_badges?: string[] | null;
}

interface ProductReviewItem {
  id: string;
  rating: number;
  comment?: string | null;
  created_at: string;
  profiles?: {
    full_name?: string | null;
  } | null;
}

interface FeedProduct {
  id: string;
  name: string;
  price: number;
  description?: string | null;
  image_url?: string | null;
  category?: string | null;
  categories?: string[] | null;
  is_available?: boolean | null;
  prep_time_minutes?: number | null;
  delivery_fee?: number | null;
  badges?: string[] | null;
  created_at?: string;
  merchants?: ProductMerchantInfo | null;
  product_reviews?: ProductReviewItem[];
}

interface AuthSlideItem {
  id: string;
  title?: string;
  subtitle?: string;
  description?: string;
  image_url?: string | null;
  is_active?: boolean;
  sort_order?: number;
}

interface CompletedOrderItemRow {
  product_id: string | null;
  quantity: number | null;
}

export default function CustomerHomeClient() {
  const router = useRouter();
  const menuListRef = useRef<HTMLDivElement | null>(null);
  const promoSectionRef = useRef<HTMLDivElement | null>(null);

  const [loading, setLoading] = useState(true);
  const [user, setUser] = useState<User | null>(null);
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [savedProfileAddress, setSavedProfileAddress] = useState('');

  const [settings, setSettings] = useState({
    appName: 'ANTERiN',
    appTagline: 'Tinggal Pesan, Kami Anterin!',
    logoUrl: null as string | null,
    baseDeliveryFee: 8000,
    isMaintenance: false,
  });

  const [heroBanners, setHeroBanners] = useState<HeroBannerItem[]>([]);
  const [merchantPromos, setMerchantPromos] = useState<MerchantPromoBanner[]>([]);

  const [products, setProducts] = useState<FeedProduct[]>([]);
  const [soldCountMap, setSoldCountMap] = useState<Record<string, number>>({});
  const [promoSlides, setPromoSlides] = useState<AuthSlideItem[]>([]);
  const [activePromoIdx1, setActivePromoIdx1] = useState(0);
  const [activePromoIdx2, setActivePromoIdx2] = useState(1);
  const [activeOrdersCount, setActiveOrdersCount] = useState(0);

  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('Semua');
  const [selectedRoundId, setSelectedRoundId] = useState<string | null>(null);
  const [topShortcutMode, setTopShortcutMode] = useState<string | null>(null);
  const [activeFilterChips, setActiveFilterChips] = useState<string[]>([]);
  const [selectedCulinaryType, setSelectedCulinaryType] = useState('Semua kuliner');
  const [mobileNavTab, setMobileNavTab] = useState<'home' | 'promo'>('home');

  const [showFilterModal, setShowFilterModal] = useState(false);
  const [draftFilterChips, setDraftFilterChips] = useState<string[]>([]);
  const [draftCulinaryType, setDraftCulinaryType] = useState('Semua kuliner');

  const toggleFilterChip = (chipId: string) => {
    setActiveFilterChips((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const toggleDraftChip = (chipId: string) => {
    setDraftFilterChips((prev) =>
      prev.includes(chipId) ? prev.filter((id) => id !== chipId) : [...prev, chipId]
    );
  };

  const handleOpenFilterModal = () => {
    setDraftFilterChips(activeFilterChips);
    setDraftCulinaryType(selectedCulinaryType);
    setShowFilterModal(true);
  };

  const handleApplyFilterModal = () => {
    setActiveFilterChips(draftFilterChips);
    setSelectedCulinaryType(draftCulinaryType);
    setShowFilterModal(false);
  };

  const handleClearFilterModal = () => {
    setDraftFilterChips([]);
    setDraftCulinaryType('Semua kuliner');
    setActiveFilterChips([]);
    setSelectedCulinaryType('Semua kuliner');
    setTopShortcutMode(null);
    setSelectedCategory('Semua');
    setSelectedRoundId(null);
    setShowFilterModal(false);
  };

  const handleTopQuickAction = (actionId: string) => {
    setTopShortcutMode(actionId);
    menuListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 6000);

    const loadData = async () => {
      try {
        const [
          userSettled,
          settingsSettled,
          productsSettled,
          slidesSettled,
          heroSettled,
          merchantsPromoSettled,
          completedItemsSettled,
        ] = await Promise.allSettled([
          supabase.auth.getUser(),
          supabase.from('app_settings').select('*').eq('id', 1).maybeSingle(),
          supabase
            .from('products')
            .select(
              '*, merchants!inner(id, store_name, category, address, is_verified, is_open, prep_time_minutes, delivery_fee, store_badges), product_reviews(id, rating, comment, created_at, profiles(full_name))'
            )
            .eq('merchants.is_verified', true)
            .order('created_at', { ascending: false }),
          supabase
            .from('auth_slides')
            .select('*')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase
            .from('hero_banners')
            .select('*')
            .eq('is_active', true)
            .order('sort_order', { ascending: true }),
          supabase
            .from('merchants')
            .select('id, store_name, promos, is_verified, is_open')
            .eq('is_verified', true)
            .eq('is_open', true),
          supabase
            .from('order_items')
            .select('product_id, quantity, orders!inner(status)')
            .eq('orders.status', 'completed'),
        ]);

        if (!isMounted) return;

        const currentUser =
          userSettled.status === 'fulfilled' ? userSettled.value.data?.user || null : null;
        setUser(currentUser);

        let userProfile: {
          role?: string | null;
          address?: string | null;
          avatar_url?: string | null;
        } | null = null;

        if (currentUser) {
          const { data: profileData } = await supabase
            .from('profiles')
            .select('role, address, avatar_url')
            .eq('id', currentUser.id)
            .maybeSingle();

          if (!isMounted) return;

          if (profileData?.role === 'admin') {
            router.push('/admin');
            return;
          }
          if (profileData?.role === 'merchant') {
            router.push('/merchant');
            return;
          }
          if (profileData?.role === 'driver') {
            router.push('/driver');
            return;
          }
          userProfile = profileData;
        }

        const settingsData =
          settingsSettled.status === 'fulfilled' ? settingsSettled.value.data : null;
        if (settingsData) {
          setSettings({
            appName: settingsData.app_name || 'ANTERiN',
            appTagline: settingsData.app_tagline || 'Tinggal Pesan, Kami Anterin!',
            logoUrl: settingsData.web_logo_url || null,
            baseDeliveryFee: settingsData.base_delivery_fee ?? 8000,
            isMaintenance: Boolean(settingsData.is_maintenance),
          });
        }

        const heroData = heroSettled.status === 'fulfilled' ? heroSettled.value.data : null;
        if (heroData) {
          setHeroBanners(heroData as HeroBannerItem[]);
        }

        const completedData =
          completedItemsSettled.status === 'fulfilled' ? completedItemsSettled.value.data : null;
        if (completedData) {
          const counts: Record<string, number> = {};
          (completedData as CompletedOrderItemRow[]).forEach((row) => {
            if (row.product_id) {
              counts[row.product_id] = (counts[row.product_id] || 0) + (row.quantity || 1);
            }
          });
          setSoldCountMap(counts);
        }

        const merchantsPromoData =
          merchantsPromoSettled.status === 'fulfilled' ? merchantsPromoSettled.value.data : null;
        if (merchantsPromoData) {
          const collectedPromos: MerchantPromoBanner[] = [];
          (merchantsPromoData as MerchantPromoRow[]).forEach((m) => {
            if (Array.isArray(m.promos)) {
              m.promos.forEach((p) => {
                if (p && p.is_active) {
                  collectedPromos.push({
                    id: p.id,
                    merchantId: m.id,
                    storeName: m.store_name,
                    title: p.title,
                    code: p.code,
                    discountType: p.discount_type,
                    discountValue: Number(p.discount_value || 0),
                    minOrder: Number(p.min_order || 0),
                    bannerUrl: p.banner_url || null,
                  });
                }
              });
            }
          });
          setMerchantPromos(collectedPromos);
        }

        const productsData =
          productsSettled.status === 'fulfilled' ? productsSettled.value.data : null;
        if (productsData) {
          const sortedProducts = [...(productsData as FeedProduct[])].sort((a, b) => {
            const aReady = (a.is_available ?? true) && (a.merchants?.is_open ?? true);
            const bReady = (b.is_available ?? true) && (b.merchants?.is_open ?? true);
            return Number(bReady) - Number(aReady);
          });
          setProducts(sortedProducts);
        }

        const slidesData = slidesSettled.status === 'fulfilled' ? slidesSettled.value.data : null;
        if (slidesData && slidesData.length > 0) {
          setPromoSlides(slidesData as AuthSlideItem[]);
        }

        if (currentUser) {
          const { count } = await supabase
            .from('orders')
            .select('id', { count: 'exact', head: true })
            .eq('customer_id', currentUser.id)
            .not('status', 'in', '("completed","cancelled")');

          if (!isMounted) return;

          setActiveOrdersCount(count || 0);

          if (userProfile) {
            if (userProfile.avatar_url) setAvatarUrl(userProfile.avatar_url);
            if (userProfile.address) setSavedProfileAddress(userProfile.address);
          }
        }
      } catch {
        // Tetap aman jika salah satu resource gagal dimuat
      } finally {
        clearTimeout(safetyTimer);
        if (isMounted) {
          setLoading(false);
        }
      }
    };

    void loadData();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, [router]);

  const filteredProducts = products
    .filter((p) => {
      const matchSearch =
        p.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        p.merchants?.store_name?.toLowerCase().includes(searchQuery.toLowerCase());
      const matchCat =
        selectedCategory === 'Semua' || p.merchants?.category === selectedCategory;

      if (!matchSearch || !matchCat) return false;

      if (selectedCulinaryType !== 'Semua kuliner') {
        const lowerCull = selectedCulinaryType.toLowerCase();
        const inName = p.name.toLowerCase().includes(lowerCull);
        const inCat = p.category?.toLowerCase().includes(lowerCull);
        const inCats =
          Array.isArray(p.categories) &&
          p.categories.some((c) => c.toLowerCase().includes(lowerCull));
        const inStoreCat = p.merchants?.category?.toLowerCase().includes(lowerCull);
        if (!inName && !inCat && !inCats && !inStoreCat) return false;
      }

      if (topShortcutMode === 'under_20k' && p.price > 20000) return false;
      if (topShortcutMode === 'top_rated' && getProductRatingInfo(p).avgNum < 4.0) return false;
      if (
        topShortcutMode === 'open_now' &&
        (!(p.merchants?.is_open ?? true) || !(p.is_available ?? true))
      ) {
        return false;
      }

      if (activeFilterChips.includes('under_20k') && p.price > 20000) return false;
      if (activeFilterChips.includes('menu_30k') && p.price > 30000) return false;
      if (activeFilterChips.includes('under_5k') && p.price > 5000) return false;
      if (activeFilterChips.includes('top_rated') && getProductRatingInfo(p).avgNum < 4.0) {
        return false;
      }
      if (activeFilterChips.includes('rating_45') && getProductRatingInfo(p).avgNum < 4.5) {
        return false;
      }
      if (
        activeFilterChips.includes('open_now') &&
        (!(p.merchants?.is_open ?? true) || !(p.is_available ?? true))
      ) {
        return false;
      }

      return true;
    })
    .sort((a, b) => {
      if (topShortcutMode === 'cheap_delivery') return a.price - b.price;
      if (
        topShortcutMode === 'top_rated' ||
        activeFilterChips.includes('top_rated') ||
        activeFilterChips.includes('rating_45')
      ) {
        return getProductRatingInfo(b).avgNum - getProductRatingInfo(a).avgNum;
      }
      return 0;
    });

  const shortLocation = savedProfileAddress ? savedProfileAddress.split(',')[0] : 'Cihamerang';
  const hasAnyActiveFilter =
    activeFilterChips.length > 0 ||
    topShortcutMode !== null ||
    selectedCulinaryType !== 'Semua kuliner';

  return (
    <>
      <div className="min-h-screen w-full overflow-x-clip bg-anterin-canvas flex flex-col justify-between pb-20 md:pb-0">
        <div>
          <CustomerHero
            appName={settings.appName}
            logoUrl={settings.logoUrl}
            tagline={settings.appTagline}
            banners={heroBanners}
            loadingBanners={loading}
            user={user}
            avatarUrl={avatarUrl}
            locationLabel={shortLocation}
            ordersCount={activeOrdersCount}
            onToggleOrders={() => router.push('/orders')}
            onLogout={async () => {
              await supabase.auth.signOut();
              setUser(null);
              router.push('/auth');
            }}
            searchQuery={searchQuery}
            onSearchChange={setSearchQuery}
            onQuickActionClick={handleTopQuickAction}
          />

          {settings.isMaintenance && (
            <div className="max-w-3xl mx-auto px-4 sm:px-6 mt-3">
              <div className="bg-[#FFF5F6] border border-[#E60023]/25 text-[#E60023] px-4 py-2.5 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2">
                <AlertTriangle className="w-4 h-4 shrink-0" />
                <span>Aplikasi sedang dalam mode perawatan sementara.</span>
              </div>
            </div>
          )}

          <div className="max-w-3xl mx-auto px-4 sm:px-6 pt-4 space-y-5">
            <CategoryRoundGrid
              selectedRoundId={selectedRoundId}
              onSelectCategory={(roundId, filterVal) => {
                setSelectedRoundId(roundId);
                setSelectedCategory(filterVal);
              }}
              onResetAll={() => {
                setSelectedCategory('Semua');
                setSelectedRoundId(null);
                setTopShortcutMode(null);
                setActiveFilterChips([]);
                setSelectedCulinaryType('Semua kuliner');
              }}
            />

            {/* BANNER PROMO MITRA TOKO: VOUCHER GARIS PUTUS-PUTUS MERAH/HIJAU */}
            {!loading && merchantPromos.length > 0 && (
              <div ref={promoSectionRef} className="space-y-2.5 scroll-mt-4">
                <div className="flex items-center gap-2.5">
                  <span className="w-8 h-8 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
                    <TicketPercent className="w-4 h-4" />
                  </span>
                  <div>
                    <h2 className="font-extrabold text-[15px] sm:text-base text-[#1F1F1F] leading-tight">
                      Promo Spesial Mitra Toko
                    </h2>
                    <p className="text-[11px] text-zinc-500">
                      Ketuk banner promo untuk langsung belanja di tokonya
                    </p>
                  </div>
                </div>

                <div className="overflow-hidden">
                  <div
                    style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                    className="flex items-stretch gap-2.5 overflow-x-auto flex-nowrap -mb-4 pb-5 [&::-webkit-scrollbar]:hidden"
                  >
                    {merchantPromos.map((promo, idx) => {
  const isGreen = idx % 2 === 1;
  return (
    <Link
      key={promo.id}
      href={`/store/${promo.merchantId}`}
      className="shrink-0 w-[265px] sm:w-[300px] h-20 sm:h-22 block group"
    >
      {promo.bannerUrl ? (
        <div className="w-full h-full rounded-2xl overflow-hidden border border-zinc-200/90 bg-white shadow-2xs group-hover:shadow-sm transition">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={promo.bannerUrl}
            alt={promo.title}
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />
        </div>
      ) : (
        <div
          className={`w-full h-full rounded-2xl border border-dashed px-3.5 flex items-center justify-between gap-2.5 transition ${
            isGreen
              ? 'bg-emerald-50/70 border-[#2ECC71]/45'
              : 'bg-[#FFF5F6] border-[#E60023]/35'
          }`}
        >
          <div className="flex items-center gap-2.5 min-w-0">
            <div
              className={`w-10 h-10 rounded-xl text-white flex items-center justify-center shrink-0 shadow-2xs ${
                isGreen
                  ? 'bg-gradient-to-br from-[#2ECC71] to-[#27ae60]'
                  : 'bg-gradient-to-br from-[#E60023] to-[#ff2a4b]'
              }`}
            >
              <TicketPercent className="w-5 h-5" />
            </div>

            <div className="min-w-0">
              <p className="font-extrabold text-xs sm:text-sm text-[#1F1F1F] leading-tight truncate">
                Diskon{' '}
                {promo.discountType === 'percent'
                  ? `${promo.discountValue}%`
                  : `Rp ${promo.discountValue.toLocaleString('id-ID')}`}
              </p>
              <p className="text-[11px] text-zinc-500 mt-0.5 truncate">
                {promo.title} • {promo.storeName}
              </p>
            </div>
          </div>

          <span
            className={`px-2 py-1 rounded-lg bg-white border font-mono text-[10px] font-extrabold uppercase shrink-0 ${
              isGreen
                ? 'border-[#2ECC71]/40 text-emerald-700'
                : 'border-[#E60023]/30 text-[#E60023]'
            }`}
          >
            {promo.code}
          </span>
        </div>
      )}
    </Link>
  );
})}
                  </div>
                </div>
              </div>
            )}

            {/* CHIP FILTER: 1 BARIS MEMANJANG KE SAMPING TANPA BATANG SCROLLBAR */}
            <div ref={menuListRef} className="space-y-2.5 pt-1 scroll-mt-4">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <h2 className="font-extrabold text-[15px] sm:text-base text-[#1F1F1F]">
                    Jajanan & menu enak buat kamu
                  </h2>
                  <p className="text-xs text-zinc-500">
                    Coba yang baru dan terlaris di {settings.appName}!
                  </p>
                </div>

                {hasAnyActiveFilter && (
                  <button
                    type="button"
                    onClick={handleClearFilterModal}
                    className="text-[11px] font-extrabold text-[#E60023] hover:underline shrink-0 cursor-pointer"
                  >
                    Reset Filter
                  </button>
                )}
              </div>

              <div className="overflow-hidden">
                <div
                  style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
                  className="flex items-center gap-2 overflow-x-auto flex-nowrap -mb-4 pb-5 [&::-webkit-scrollbar]:hidden"
                >
                  <button
                    type="button"
                    onClick={handleOpenFilterModal}
                    title="Buka Filter Resto"
                    className={`w-8 h-8 rounded-full border flex items-center justify-center shrink-0 transition cursor-pointer ${
                      hasAnyActiveFilter
                        ? 'bg-[#FFF5F6] border-[#E60023] text-[#E60023]'
                        : 'bg-white border-zinc-200 text-[#1F1F1F]'
                    }`}
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                  </button>

                  {FILTER_CHIPS.map((chip) => {
                    const active = activeFilterChips.includes(chip.id);
                    return (
                      <button
                        key={chip.id}
                        type="button"
                        onClick={() => toggleFilterChip(chip.id)}
                        className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap border flex items-center gap-1 transition cursor-pointer shrink-0 ${
                          active
                            ? 'bg-[#E60023] text-white border-[#E60023] font-bold shadow-xs shadow-[#E60023]/20'
                            : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-[#E60023]/50'
                        }`}
                      >
                        <span>{chip.label}</span>
                        {chip.hasIcon && (
                          <BadgePercent
                            className={`w-3.5 h-3.5 ${
                              active ? 'text-[#2ECC71]' : 'text-[#E60023]'
                            }`}
                          />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* LIST MENU + BANNER SELINGAN */}
            {loading ? (
              <div className="py-10">
                <AnterinLoader transparent message="Memuat menu lezat untukmu..." />
              </div>
            ) : filteredProducts.length === 0 ? (
              <div className="p-10 rounded-3xl border-2 border-dashed border-zinc-200 bg-white text-center space-y-2">
                <div className="w-12 h-12 rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center mx-auto">
                  <Store className="w-6 h-6" />
                </div>
                <p className="text-sm font-extrabold text-[#1F1F1F]">Belum ada menu ditemukan</p>
                <p className="text-xs text-zinc-500">
                  Coba kurangi filter yang aktif atau pilih kategori lain.
                </p>
              </div>
            ) : (
              <div>
                {filteredProducts.slice(0, 2).map((product) => (
                  <ProductFeedCard
                    key={product.id}
                    product={product}
                    baseDeliveryFee={settings.baseDeliveryFee}
                    soldCount={soldCountMap[product.id] || 0}
                  />
                ))}

                <PromoInterludeCard
                  appName={settings.appName}
                  slides={promoSlides}
                  activeIndex={activePromoIdx1}
                  variant="first"
                  onNextSlide={() => setActivePromoIdx1((prev) => prev + 1)}
                />

                {filteredProducts.slice(2, 4).map((product) => (
                  <ProductFeedCard
                    key={product.id}
                    product={product}
                    baseDeliveryFee={settings.baseDeliveryFee}
                    soldCount={soldCountMap[product.id] || 0}
                  />
                ))}

                {filteredProducts.length > 2 && (
                  <PromoInterludeCard
                    appName={settings.appName}
                    slides={promoSlides}
                    activeIndex={activePromoIdx2}
                    variant="second"
                    onNextSlide={() => setActivePromoIdx2((prev) => prev + 1)}
                  />
                )}

                {filteredProducts.slice(4).map((product) => (
                  <ProductFeedCard
                    key={product.id}
                    product={product}
                    baseDeliveryFee={settings.baseDeliveryFee}
                    soldCount={soldCountMap[product.id] || 0}
                  />
                ))}
              </div>
            )}
          </div>
        </div>

        <CustomerFooter
          appName={settings.appName}
          tagline={settings.appTagline}
          logoUrl={settings.logoUrl}
        />
      </div>

      {/* BOTTOM SHEET "FILTER RESTO" */}
      {showFilterModal && (
        <div
          onClick={() => setShowFilterModal(false)}
          className="fixed inset-0 z-50 bg-black/45 backdrop-blur-2xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-lg bg-white rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl flex flex-col max-h-[85vh] overflow-hidden"
          >
            <div className="pt-2.5 sm:pt-4 pb-3 px-5 border-b border-zinc-100 shrink-0">
              <div className="w-9 h-1 rounded-full bg-zinc-300 mx-auto mb-3 sm:hidden" />
              <h3 className="text-base sm:text-lg font-extrabold text-[#1F1F1F]">
                Filter resto
              </h3>
            </div>

            <div
              style={{ scrollbarWidth: 'none', msOverflowStyle: 'none' }}
              className="px-5 py-4 overflow-y-auto space-y-5 flex-1 [&::-webkit-scrollbar]:hidden"
            >
              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1F1F]">Price</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'menu_30k', label: 'Menu 30rb' },
                    { id: 'under_20k', label: 'Dibawah 20rb' },
                  ].map((item) => {
                    const active = draftFilterChips.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleDraftChip(item.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                            : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1F1F]">Urutkan</p>
                <div className="flex flex-wrap gap-2">
                  <button
                    type="button"
                    onClick={() => toggleDraftChip('nearest')}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                      draftFilterChips.includes('nearest')
                        ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                        : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                    }`}
                  >
                    Terdekat
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1F1F]">Rating resto</p>
                <div className="grid grid-cols-2 rounded-full border border-zinc-200 overflow-hidden">
                  <button
                    type="button"
                    onClick={() => toggleDraftChip('top_rated')}
                    className={`py-2 text-xs font-bold text-center border-r border-zinc-200 transition cursor-pointer ${
                      draftFilterChips.includes('top_rated')
                        ? 'bg-[#2ECC71] text-white'
                        : 'bg-white text-[#1F1F1F] hover:bg-zinc-50'
                    }`}
                  >
                    Bintang 4.0+
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleDraftChip('rating_45')}
                    className={`py-2 text-xs font-bold text-center transition cursor-pointer ${
                      draftFilterChips.includes('rating_45')
                        ? 'bg-[#2ECC71] text-white'
                        : 'bg-white text-[#1F1F1F] hover:bg-zinc-50'
                    }`}
                  >
                    Bintang 4.5+
                  </button>
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1F1F]">Diskonan</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'under_5k', label: 'Dibawah 5rb' },
                    { id: 'promo_food', label: 'Promo makanan' },
                    { id: 'anterin_plus', label: `${settings.appName} PLUS` },
                  ].map((item) => {
                    const active = draftFilterChips.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleDraftChip(item.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                            : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-2">
                <p className="text-xs font-extrabold text-[#1F1F1F]">Lainnya</p>
                <div className="flex flex-wrap gap-2">
                  {[
                    { id: 'viral', label: 'Viral' },
                    { id: 'exclusive', label: `Hanya di ${settings.appName}` },
                    { id: 'open_now', label: 'Buka sekarang' },
                    { id: 'pickup', label: 'Pickup' },
                  ].map((item) => {
                    const active = draftFilterChips.includes(item.id);
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => toggleDraftChip(item.id)}
                        className={`px-3.5 py-1.5 rounded-full text-xs font-bold border transition cursor-pointer ${
                          active
                            ? 'bg-[#2ECC71] text-white border-[#2ECC71]'
                            : 'bg-white text-[#1F1F1F] border-zinc-200 hover:border-zinc-300'
                        }`}
                      >
                        {item.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              <div className="space-y-1">
                <p className="text-xs font-extrabold text-[#1F1F1F] pb-1">Jenis kuliner</p>
                <div className="divide-y divide-zinc-100">
                  {CULINARY_TYPES.map((culinary) => {
                    const isSelected = draftCulinaryType === culinary;
                    return (
                      <button
                        key={culinary}
                        type="button"
                        onClick={() => setDraftCulinaryType(culinary)}
                        className="w-full py-3 flex items-center justify-between text-left cursor-pointer hover:bg-zinc-50/70 transition"
                      >
                        <span
                          className={`text-xs ${
                            isSelected ? 'font-extrabold text-[#1F1F1F]' : 'font-medium text-zinc-700'
                          }`}
                        >
                          {culinary}
                        </span>

                        <span
                          className={`w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 ${
                            isSelected ? 'border-[#2ECC71]' : 'border-zinc-300'
                          }`}
                        >
                          {isSelected && (
                            <span className="w-2.5 h-2.5 rounded-full bg-[#2ECC71]" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            <div className="p-4 border-t border-zinc-100 grid grid-cols-2 gap-3 bg-white shrink-0">
              <button
                type="button"
                onClick={handleClearFilterModal}
                className="py-2.5 rounded-full border border-[#2ECC71] text-[#2ECC71] hover:bg-emerald-50 text-xs sm:text-sm font-extrabold cursor-pointer transition"
              >
                Hapus filter
              </button>
              <button
                type="button"
                onClick={handleApplyFilterModal}
                className="py-2.5 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs sm:text-sm font-extrabold cursor-pointer transition"
              >
                Pasang
              </button>
            </div>
          </div>
        </div>
      )}

      {/* BOTTOM NAVBAR KHUSUS LAYAR HP / ANDROID */}
      <nav
        aria-label="Navigasi Mobile"
        className="md:hidden fixed bottom-0 inset-x-0 z-40 bg-white border-t border-zinc-200/90 shadow-lg"
      >
        <div className="grid grid-cols-4 h-16">
          <button
            type="button"
            onClick={() => {
              setMobileNavTab('home');
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
              mobileNavTab === 'home' ? 'text-[#E60023]' : 'text-zinc-400 hover:text-[#1F1F1F]'
            }`}
          >
            <Home className="w-5 h-5 stroke-[2.2]" />
            <span className="text-[10px] font-extrabold">Beranda</span>
          </button>

          <button
            type="button"
            onClick={() => {
              setMobileNavTab('promo');
              if (promoSectionRef.current) {
                promoSectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
              } else {
                setTopShortcutMode('top_rated');
                menuListRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' });
              }
            }}
            className={`flex flex-col items-center justify-center gap-0.5 cursor-pointer transition ${
              mobileNavTab === 'promo' ? 'text-[#E60023]' : 'text-zinc-400 hover:text-[#1F1F1F]'
            }`}
          >
            <BadgePercent className="w-5 h-5 stroke-[2.2]" />
            <span className="text-[10px] font-extrabold">Promo</span>
          </button>

          <Link
            href={user ? '/orders' : '/auth'}
            className="relative flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:text-[#E60023] transition"
          >
            <div className="relative">
              <Receipt className="w-5 h-5 stroke-[2.2]" />
              {user && activeOrdersCount > 0 && (
                <span className="-top-1.5 -right-2.5 absolute min-w-[16px] h-4 px-1 rounded-full bg-[#2ECC71] text-white text-[9px] font-extrabold flex items-center justify-center">
                  {activeOrdersCount}
                </span>
              )}
            </div>
            <span className="text-[10px] font-extrabold">Pesanan</span>
          </Link>

          <Link
            href={user ? '/profile' : '/auth'}
            className="flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:text-[#E60023] transition"
          >
            <UserIcon className="w-5 h-5 stroke-[2.2]" />
            <span className="text-[10px] font-extrabold">{user ? 'Akun' : 'Masuk'}</span>
          </Link>
        </div>
      </nav>
    </>
  );
}