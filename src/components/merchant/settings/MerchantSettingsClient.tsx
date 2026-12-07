'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  SlidersHorizontal,
  Tag,
  FolderPlus,
  Clock,
  Plus,
  Trash2,
  Loader2,
  Save,
  CheckCircle2,
  Percent,
  TicketPercent,
  Utensils,
  AlertCircle,
  ImagePlus,
  X,
  Flame,
  Store,
  Sparkles,
  BadgePercent,
  Coins,
  ShoppingBag,
  Truck,
  Zap,
  Layers,
  Award,
  ThumbsUp,
  Timer,
  Crown,
} from 'lucide-react';

interface StorePromo {
  id: string;
  title: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order: number;
  banner_url?: string | null;
  is_active: boolean;
}

interface BadgeOption {
  label: string;
  activeClass: string;
  idleClass: string;
  icon: typeof Flame;
}

const BADGE_OPTIONS: BadgeOption[] = [
  {
    label: 'Menu Murah',
    activeClass: 'bg-emerald-500 text-white border-emerald-500 shadow-sm shadow-emerald-500/25',
    idleClass: 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100',
    icon: Coins,
  },
  {
    label: 'Promo hemat',
    activeClass: 'bg-[#E60023] text-white border-[#E60023] shadow-sm shadow-[#E60023]/25',
    idleClass: 'bg-rose-50 text-[#E60023] border-rose-200 hover:bg-rose-100',
    icon: BadgePercent,
  },
  {
    label: 'Terlaris',
    activeClass: 'bg-amber-500 text-white border-amber-500 shadow-sm shadow-amber-500/25',
    idleClass: 'bg-amber-50 text-amber-700 border-amber-200 hover:bg-amber-100',
    icon: Flame,
  },
  {
    label: 'Porsi Jumbo',
    activeClass: 'bg-sky-500 text-white border-sky-500 shadow-sm shadow-sky-500/25',
    idleClass: 'bg-sky-50 text-sky-700 border-sky-200 hover:bg-sky-100',
    icon: Crown,
  },
  {
    label: 'Siap Cepat',
    activeClass: 'bg-violet-500 text-white border-violet-500 shadow-sm shadow-violet-500/25',
    idleClass: 'bg-violet-50 text-violet-700 border-violet-200 hover:bg-violet-100',
    icon: Zap,
  },
  {
    label: 'Best Seller',
    activeClass: 'bg-pink-500 text-white border-pink-500 shadow-sm shadow-pink-500/25',
    idleClass: 'bg-pink-50 text-pink-700 border-pink-200 hover:bg-pink-100',
    icon: Award,
  },
];

const CATEGORY_PILL_COLORS = [
  'bg-emerald-50 text-emerald-700 border-emerald-200',
  'bg-rose-50 text-[#E60023] border-rose-200',
  'bg-amber-50 text-amber-700 border-amber-200',
  'bg-sky-50 text-sky-700 border-sky-200',
  'bg-violet-50 text-violet-700 border-violet-200',
  'bg-teal-50 text-teal-700 border-teal-200',
];

function createUniqueSuffix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2, 8)}`;
}

export default function MerchantSettingsClient() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);
  const [merchantId, setMerchantId] = useState<string>('');

  // Tab aktif: promo | categories | operational
  const [activeTab, setActiveTab] = useState<'promo' | 'categories' | 'operational'>('promo');

  // State Banner Utama Toko (Tampil di Header Atas Halaman Toko Customer)
  const [storeBannerUrl, setStoreBannerUrl] = useState<string | null>(null);
  const [storeBannerFile, setStoreBannerFile] = useState<File | null>(null);
  const [storeBannerPreview, setStoreBannerPreview] = useState<string | null>(null);

  // State Kategori Menu Toko
  const [menuCategories, setMenuCategories] = useState<string[]>([
    'Makanan Berat',
    'Minuman',
    'Cemilan',
  ]);
  const [newCategory, setNewCategory] = useState('');

  // State Promo Toko + Banner Desain
  const [promos, setPromos] = useState<StorePromo[]>([]);
  const [promoTitle, setPromoTitle] = useState('');
  const [promoCode, setPromoCode] = useState('');
  const [promoType, setPromoType] = useState<'percent' | 'fixed'>('percent');
  const [promoValue, setPromoValue] = useState('');
  const [promoMinOrder, setPromoMinOrder] = useState('15000');
  const [promoBannerFile, setPromoBannerFile] = useState<File | null>(null);
  const [promoBannerPreview, setPromoBannerPreview] = useState<string | null>(null);

  // State Operasional Pesanan & Tampilan Kartu Customer
  const [prepTimeMinutes, setPrepTimeMinutes] = useState('15');
  const [deliveryFee, setDeliveryFee] = useState('');
  const [storeBadges, setStoreBadges] = useState<string[]>(['Menu Murah', 'Promo hemat']);
  const [minOrderAmount, setMinOrderAmount] = useState('0');
  const [autoAcceptOrder, setAutoAcceptOrder] = useState(false);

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
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let isMounted = true;

    const safetyTimer = setTimeout(() => {
      if (isMounted) setLoading(false);
    }, 4000);

    const loadSettings = async () => {
      try {
        const {
          data: { session },
        } = await supabase.auth.getSession();

        const user = session?.user;
        if (!isMounted || !user) return;

        const { data, error } = await supabase
          .from('merchants')
          .select('*')
          .eq('owner_id', user.id)
          .maybeSingle();

        if (!isMounted) return;
        if (error) {
          console.error('Gagal memuat data merchant:', error.message);
          return;
        }

        if (data) {
          setMerchantId(data.id);
          setStoreBannerUrl(data.banner_url || null);
          if (Array.isArray(data.menu_categories) && data.menu_categories.length > 0) {
            setMenuCategories(data.menu_categories);
          }
          if (Array.isArray(data.promos)) {
            setPromos(data.promos);
          }
          setPrepTimeMinutes(String(data.prep_time_minutes ?? 15));
          setDeliveryFee(
            data.delivery_fee !== null && data.delivery_fee !== undefined
              ? String(data.delivery_fee)
              : ''
          );
          if (Array.isArray(data.store_badges)) {
            setStoreBadges(data.store_badges);
          }
          setMinOrderAmount(String(data.min_order_amount ?? 0));
          setAutoAcceptOrder(Boolean(data.auto_accept_order ?? false));
        }
      } catch (err) {
        console.error('Error loadSettings:', err);
      } finally {
        clearTimeout(safetyTimer);
        if (isMounted) setLoading(false);
      }
    };

    void loadSettings();

    return () => {
      isMounted = false;
      clearTimeout(safetyTimer);
    };
  }, []);

  const toggleBadge = (badge: string) => {
    setStoreBadges((prev) => {
      if (prev.includes(badge)) return prev.filter((b) => b !== badge);
      if (prev.length >= 3) return [...prev.slice(1), badge];
      return [...prev, badge];
    });
  };

  // Helper upload gambar ke Storage (products -> fallback avatars)
  const uploadImageToStorage = async (file: File, folder: string): Promise<string> => {
    const ext = file.name.split('.').pop();
    const uniqueKey = createUniqueSuffix();
    const filePath = `${folder}/${merchantId}-${uniqueKey}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from('products')
      .upload(filePath, file, { upsert: true });

    if (upErr) {
      const { error: fallbackErr } = await supabase.storage
        .from('avatars')
        .upload(filePath, file, { upsert: true });

      if (fallbackErr) throw fallbackErr;

      const { data: pubAv } = supabase.storage.from('avatars').getPublicUrl(filePath);
      return pubAv.publicUrl;
    }

    const { data: pubProd } = supabase.storage.from('products').getPublicUrl(filePath);
    return pubProd.publicUrl;
  };

  // Simpan seluruh pengaturan ke tabel merchants
  const saveAllToDatabase = async (
    updatedCategories = menuCategories,
    updatedPromos = promos,
    overrideBannerUrl?: string | null
  ) => {
    if (!merchantId) return;
    setSaving(true);
    setSavedNotice(false);

    try {
      let finalStoreBannerUrl =
        overrideBannerUrl !== undefined ? overrideBannerUrl : storeBannerUrl;

      if (storeBannerFile) {
        finalStoreBannerUrl = await uploadImageToStorage(storeBannerFile, 'store-banners');
      }

      const parsedDeliveryFee =
        deliveryFee.trim() === '' ? null : Math.max(0, Number(deliveryFee) || 0);

      const { error } = await supabase
        .from('merchants')
        .update({
          banner_url: finalStoreBannerUrl,
          menu_categories: updatedCategories,
          promos: updatedPromos,
          prep_time_minutes: Number(prepTimeMinutes) || 15,
          delivery_fee: parsedDeliveryFee,
          store_badges: storeBadges,
          min_order_amount: Number(minOrderAmount) || 0,
          auto_accept_order: autoAcceptOrder,
        })
        .eq('id', merchantId);

      if (error) throw error;

      setStoreBannerUrl(finalStoreBannerUrl);
      setStoreBannerFile(null);
      setStoreBannerPreview(null);
      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3000);
    } catch (err: unknown) {
      const msg =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan pengaturan.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Pengaturan',
        message: msg.includes('column')
          ? 'Kolom pengaturan belum tersedia di tabel merchants. Jalankan SQL migrasi terlebih dahulu.'
          : msg,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  // Handler Pilih Banner Utama Toko
  const handleSelectStoreBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Banner Terlalu Besar',
        message: 'Ukuran banner toko maksimal 2 MB agar cepat dimuat oleh pembeli.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setStoreBannerFile(file);
    setStoreBannerPreview(URL.createObjectURL(file));
  };

  // Handler Pilih Foto Banner Promo
  const handleSelectPromoBanner = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 2 * 1024 * 1024) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Ukuran Banner Terlalu Besar',
        message: 'Ukuran desain promo maksimal 2 MB agar tampil cepat di aplikasi customer.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setPromoBannerFile(file);
    setPromoBannerPreview(URL.createObjectURL(file));
  };

  // Handler Tambah Kategori Menu
  const handleAddCategory = async (e: React.FormEvent) => {
    e.preventDefault();
    const clean = newCategory.trim();
    if (!clean) return;

    if (menuCategories.some((c) => c.toLowerCase() === clean.toLowerCase())) {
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

    const next = [...menuCategories, clean];
    setMenuCategories(next);
    setNewCategory('');
    await saveAllToDatabase(next, promos);
  };

  const handleRemoveCategory = async (cat: string) => {
    const next = menuCategories.filter((c) => c !== cat);
    setMenuCategories(next);
    await saveAllToDatabase(next, promos);
  };

  // Handler Tambah Promo Toko + Upload Banner
  const handleAddPromo = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(promoValue);
    if (!promoTitle.trim() || !promoCode.trim() || isNaN(val) || val <= 0) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Promo Belum Lengkap',
        message: 'Isi nama promo, kode voucher, dan nominal diskon dengan benar.',
        confirmText: 'Perbaiki',
        onConfirm: closeModal,
      });
      return;
    }

    if (promoType === 'percent' && val > 90) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Persentase Terlalu Besar',
        message: 'Diskon persentase maksimal 90%.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setSaving(true);
    let uploadedBannerUrl: string | null = null;

    try {
      if (promoBannerFile && merchantId) {
        uploadedBannerUrl = await uploadImageToStorage(promoBannerFile, 'promos');
      }

      const promoId = `promo-${createUniqueSuffix()}`;

      const newItem: StorePromo = {
        id: promoId,
        title: promoTitle.trim(),
        code: promoCode.trim().toUpperCase().replace(/\s+/g, ''),
        discount_type: promoType,
        discount_value: val,
        min_order: Number(promoMinOrder) || 0,
        banner_url: uploadedBannerUrl,
        is_active: true,
      };

      const next = [newItem, ...promos];
      setPromos(next);
      setPromoTitle('');
      setPromoCode('');
      setPromoValue('');
      setPromoBannerFile(null);
      setPromoBannerPreview(null);
      await saveAllToDatabase(menuCategories, next);
    } catch (err: unknown) {
      setSaving(false);
      const message =
        err instanceof Error ? err.message : 'Terjadi kesalahan saat mengunggah banner promo.';
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengunggah Desain Promo',
        message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    }
  };

  const togglePromoActive = async (id: string) => {
    const next = promos.map((p) => (p.id === id ? { ...p, is_active: !p.is_active } : p));
    setPromos(next);
    await saveAllToDatabase(menuCategories, next);
  };

  const deletePromo = async (id: string) => {
    const next = promos.filter((p) => p.id !== id);
    setPromos(next);
    await saveAllToDatabase(menuCategories, next);
  };

  if (loading) {
    return (
      <div className="min-h-[65vh] flex items-center justify-center">
        <AnterinLoader transparent message="Memuat pengaturan toko..." />
      </div>
    );
  }

  const displayedStoreBanner = storeBannerPreview || storeBannerUrl;

  return (
    <div className="max-w-5xl mx-auto space-y-5 pb-12 animate-page-enter">
      {/* Header Halaman */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-xl sm:text-2xl font-extrabold text-[#1F1F1F] flex items-center gap-2.5">
            <span className="w-9 h-9 rounded-xl bg-[#2ECC71] text-white flex items-center justify-center shrink-0 shadow-xs">
              <SlidersHorizontal className="w-4 h-4 text-white" />
            </span>
            <span>Pengaturan Toko</span>
            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
              <Sparkles className="w-3 h-3 text-[#2ECC71]" />
              Mitra Pro
            </span>
          </h1>
          <p className="text-xs text-zinc-500 mt-1">
            Atur banner halaman toko, promo kreatif, kategori etalase menu, ongkir & label toko
          </p>
        </div>

        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full bg-[#2ECC71] text-white text-xs font-extrabold shadow-xs shrink-0">
            <CheckCircle2 className="w-3.5 h-3.5 text-white" />
            <span>Tersimpan</span>
          </span>
        )}
      </div>

      {/* Tab Navigasi 3 Bagian */}
      <div className="grid grid-cols-3 gap-2 bg-white p-1.5 rounded-2xl border border-zinc-200/80 shadow-2xs">
        <button
          type="button"
          onClick={() => setActiveTab('promo')}
          className={`py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'promo'
              ? 'bg-[#2ECC71] text-white shadow-sm shadow-[#2ECC71]/25'
              : 'text-zinc-600 hover:bg-emerald-50/70 hover:text-emerald-700'
          }`}
        >
          <Tag className={`w-4 h-4 ${activeTab === 'promo' ? 'text-white' : 'text-[#2ECC71]'}`} />
          <span>Promo Toko</span>
          {promos.length > 0 && (
            <span
              className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
                activeTab === 'promo'
                  ? 'bg-white/25 text-white'
                  : 'bg-emerald-100 text-emerald-700'
              }`}
            >
              {promos.length}
            </span>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('categories')}
          className={`py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'categories'
              ? 'bg-[#2ECC71] text-white shadow-sm shadow-[#2ECC71]/25'
              : 'text-zinc-600 hover:bg-emerald-50/70 hover:text-emerald-700'
          }`}
        >
          <FolderPlus
            className={`w-4 h-4 ${activeTab === 'categories' ? 'text-white' : 'text-emerald-600'}`}
          />
          <span>Kategori Menu</span>
          <span
            className={`px-1.5 py-0.2 rounded-full text-[10px] font-extrabold ${
              activeTab === 'categories'
                ? 'bg-white/25 text-white'
                : 'bg-emerald-100 text-emerald-700'
            }`}
          >
            {menuCategories.length}
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('operational')}
          className={`py-2.5 px-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'operational'
              ? 'bg-[#2ECC71] text-white shadow-sm shadow-[#2ECC71]/25'
              : 'text-zinc-600 hover:bg-emerald-50/70 hover:text-emerald-700'
          }`}
        >
          <Clock
            className={`w-4 h-4 ${activeTab === 'operational' ? 'text-white' : 'text-sky-600'}`}
          />
          <span>Banner & Aturan</span>
        </button>
      </div>

      {/* TAB 1: PROMO & BANNER DESAIN TOKO */}
      {activeTab === 'promo' && (
        <div className="space-y-4">
          <form
            onSubmit={handleAddPromo}
            className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <TicketPercent className="w-4 h-4 text-white" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                    Buat Promo & Banner Baru
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Upload poster desain promo buatanmu agar tampil di beranda customer
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
                <Sparkles className="w-3 h-3 text-[#2ECC71]" />
                Tampil di Beranda
              </span>
            </div>

            {/* Area Upload Desain Banner Promo */}
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1.5">
                <ImagePlus className="w-3.5 h-3.5 text-[#2ECC71]" />
                <span>Desain Banner / Poster Promo</span>
                <span className="px-2 py-0.5 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-bold">
                  Maks. 2MB
                </span>
              </label>

              {promoBannerPreview ? (
                <div className="relative rounded-2xl overflow-hidden border-2 border-[#2ECC71]/40 bg-[#1F1F1F] aspect-video max-h-56 w-full">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={promoBannerPreview}
                    alt="Preview Desain Promo"
                    className="w-full h-full object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setPromoBannerFile(null);
                      setPromoBannerPreview(null);
                    }}
                    title="Hapus gambar"
                    className="absolute top-2.5 right-2.5 w-8 h-8 rounded-full bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center shadow-md transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                  <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[10px] font-extrabold backdrop-blur-xs">
                    <Sparkles className="w-3 h-3 text-amber-400" />
                    Preview Tampilan di Customer
                  </span>
                </div>
              ) : (
                <label className="cursor-pointer border-2 border-dashed border-emerald-300 hover:border-[#2ECC71] bg-emerald-50/40 hover:bg-emerald-50/80 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 transition">
                  <div className="w-14 h-14 rounded-2xl bg-[#2ECC71] text-white flex items-center justify-center shrink-0 shadow-xs">
                    <ImagePlus className="w-6 h-6 text-white" />
                  </div>
                  <div className="text-center sm:text-left">
                    <p className="text-xs font-extrabold text-[#1F1F1F]">
                      Upload Desain Poster / Banner Promo
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5">
                      Kreasi bebas (Canva / Photoshop / Foto Produk). Akan tampil langsung di
                      beranda pelanggan.
                    </p>
                  </div>
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleSelectPromoBanner}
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
                  onChange={(e) => setPromoTitle(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                  <TicketPercent className="w-3.5 h-3.5 text-[#2ECC71]" />
                  <span>Kode Voucher</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="Contoh: JUMATHEMAT"
                  value={promoCode}
                  onChange={(e) => setPromoCode(e.target.value.toUpperCase())}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-mono font-extrabold uppercase text-emerald-700 focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                  <Layers className="w-3.5 h-3.5 text-violet-500" />
                  <span>Jenis Potongan</span>
                </label>
                <select
                  value={promoType}
                  onChange={(e) => setPromoType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#2ECC71]"
                >
                  <option value="percent">Persen (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>

              <div>
                <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                  <BadgePercent className="w-3.5 h-3.5 text-emerald-600" />
                  <span>{promoType === 'percent' ? 'Besar Diskon (%)' : 'Potongan Harga (Rp)'}</span>
                </label>
                <input
                  type="number"
                  required
                  min={1}
                  placeholder={promoType === 'percent' ? 'Contoh: 15' : 'Contoh: 5000'}
                  value={promoValue}
                  onChange={(e) => setPromoValue(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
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
                  onChange={(e) => setPromoMinOrder(e.target.value)}
                  className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={saving}
              className="w-full sm:w-auto px-5 py-3 bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold rounded-xl flex items-center justify-center gap-2 shadow-md shadow-[#2ECC71]/25 transition cursor-pointer disabled:opacity-50"
            >
              {saving ? (
                <Loader2 className="w-4 h-4 animate-spin text-white" />
              ) : (
                <Plus className="w-4 h-4 text-white" />
              )}
              <span>Tayangkan Promo Toko</span>
            </button>
          </form>

          {/* Daftar Promo Aktif */}
          <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
                <TicketPercent className="w-4 h-4 text-[#2ECC71]" />
                <span>Daftar Promo Toko</span>
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold">
                {promos.length} Promo
              </span>
            </div>

            {promos.length === 0 ? (
              <div className="py-8 text-center text-xs text-zinc-500 space-y-1.5 bg-zinc-50/80 rounded-2xl border border-dashed border-zinc-200">
                <Percent className="w-7 h-7 text-[#2ECC71]/50 mx-auto" />
                <p className="font-bold text-[#1F1F1F]">Belum ada promo aktif</p>
                <p>Upload poster desain promo di atas agar pelanggan makin tertarik jajan.</p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {promos.map((p) => (
                  <div
                    key={p.id}
                    className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition ${
                      p.is_active
                        ? 'bg-emerald-50/40 border-emerald-200/80'
                        : 'bg-zinc-50 border-zinc-200 opacity-65'
                    }`}
                  >
                    <div>
                      {p.banner_url ? (
                        <div className="relative aspect-video bg-[#1F1F1F] overflow-hidden">
                          {/* eslint-disable-next-line @next/next/no-img-element */}
                          <img
                            src={p.banner_url}
                            alt={p.title}
                            className="w-full h-full object-cover"
                          />
                          <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-black/80 text-white font-mono text-[11px] font-extrabold shadow-xs">
                            <TicketPercent className="w-3 h-3 text-amber-400" />
                            {p.code}
                          </span>
                        </div>
                      ) : (
                        <div className="px-3.5 pt-3.5 flex items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-violet-100 text-violet-800 border border-violet-200 font-mono text-xs font-extrabold">
                            <TicketPercent className="w-3 h-3" />
                            {p.code}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                            Voucher
                          </span>
                        </div>
                      )}

                      <div className="p-3.5 space-y-1.5">
                        <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] line-clamp-1">
                          {p.title}
                        </p>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                            <BadgePercent className="w-3 h-3" />
                            Diskon{' '}
                            {p.discount_type === 'percent'
                              ? `${p.discount_value}%`
                              : `Rp ${p.discount_value.toLocaleString('id-ID')}`}
                          </span>
                          <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 text-[11px] font-bold">
                            <ShoppingBag className="w-3 h-3" />
                            Min. Rp {p.min_order.toLocaleString('id-ID')}
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="px-3.5 pb-3.5 pt-2 border-t border-zinc-200/70 flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => togglePromoActive(p.id)}
                        className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${
                          p.is_active
                            ? 'bg-[#2ECC71] text-white shadow-2xs'
                            : 'bg-zinc-200 text-zinc-700'
                        }`}
                      >
                        <CheckCircle2 className="w-3 h-3" />
                        <span>{p.is_active ? 'Aktif' : 'Nonaktif'}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => deletePromo(p.id)}
                        className="p-2 rounded-xl bg-rose-50 hover:bg-rose-500 text-rose-500 hover:text-white transition cursor-pointer"
                        title="Hapus promo"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* TAB 2: KATEGORI MENU DI ETALASE TOKO */}
      {activeTab === 'categories' && (
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-5">
          <div className="flex items-center justify-between gap-2.5">
            <div className="flex items-center gap-2.5">
              <span className="w-9 h-9 rounded-xl bg-[#2ECC71] text-white flex items-center justify-center shrink-0 shadow-xs">
                <Utensils className="w-4 h-4 text-white" />
              </span>
              <div>
                <h2 className="text-sm font-extrabold text-[#1F1F1F]">Kategori Etalase Menu</h2>
                <p className="text-[11px] text-zinc-500">
                  Kelompokkan daftar menu di halaman tokomu (contoh: Paket Hemat, Minuman Segar,
                  Topping)
                </p>
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold shrink-0">
              {menuCategories.length} Kategori
            </span>
          </div>

          <form onSubmit={handleAddCategory} className="flex gap-2">
            <input
              type="text"
              placeholder="Nama kategori baru (misal: Paket Hemat)..."
              value={newCategory}
              onChange={(e) => setNewCategory(e.target.value)}
              className="flex-1 px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
            />
            <button
              type="submit"
              disabled={saving}
              className="px-4 py-2.5 bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold rounded-xl flex items-center gap-1.5 shadow-sm transition cursor-pointer shrink-0"
            >
              <Plus className="w-4 h-4 text-white" />
              <span>Tambah</span>
            </button>
          </form>

          <div className="flex flex-wrap gap-2">
            {menuCategories.map((cat, idx) => {
              const colorStyle = CATEGORY_PILL_COLORS[idx % CATEGORY_PILL_COLORS.length];
              return (
                <div
                  key={cat}
                  className={`inline-flex items-center gap-2 pl-3 pr-2 py-2 rounded-2xl border text-xs font-extrabold ${colorStyle}`}
                >
                  <Utensils className="w-3.5 h-3.5 opacity-80" />
                  <span>{cat}</span>
                  <button
                    type="button"
                    onClick={() => handleRemoveCategory(cat)}
                    className="w-6 h-6 rounded-lg bg-white/70 hover:bg-rose-500 text-zinc-500 hover:text-white flex items-center justify-center transition cursor-pointer"
                    title="Hapus kategori"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              );
            })}
          </div>

          <div className="p-3.5 rounded-2xl bg-sky-50 border border-sky-200 flex items-start gap-2.5 text-xs text-sky-900">
            <AlertCircle className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
            <p className="font-semibold">
              Kategori warna-warni di atas akan muncul sebagai pilihan pengelompokan menu di
              etalase toko kamu.
            </p>
          </div>
        </div>
      )}

      {/* TAB 3: BANNER UTAMA TOKO, ATURAN ORDER, ONGKIR & BADGE HIGHLIGHT */}
      {activeTab === 'operational' && (
        <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-6">
          {/* KARTU SETTING BANNER UTAMA HALAMAN TOKO */}
          <div className="space-y-2.5 pb-5 border-b border-zinc-100">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <span className="w-9 h-9 rounded-xl bg-sky-500 text-white flex items-center justify-center shrink-0 shadow-xs">
                  <Store className="w-4 h-4 text-white" />
                </span>
                <div>
                  <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                    Banner Utama Halaman Toko
                  </h2>
                  <p className="text-[11px] text-zinc-500">
                    Foto banner ini akan tampil paling atas saat pembeli membuka halaman tokomu
                  </p>
                </div>
              </div>
              <span className="hidden sm:inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-sky-50 text-sky-700 border border-sky-200 text-[10px] font-extrabold">
                Header Toko
              </span>
            </div>

            {displayedStoreBanner ? (
              <div className="relative rounded-2xl overflow-hidden border border-zinc-200/80 bg-zinc-100 h-40 sm:h-48 w-full">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={displayedStoreBanner}
                  alt="Banner Utama Toko"
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-2.5 right-2.5 flex items-center gap-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/95 hover:bg-white text-[#1F1F1F] text-[11px] font-extrabold shadow-md cursor-pointer transition">
                    <ImagePlus className="w-3.5 h-3.5 text-[#2ECC71]" />
                    <span>Ganti Banner</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleSelectStoreBanner}
                      className="hidden"
                    />
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setStoreBannerFile(null);
                      setStoreBannerPreview(null);
                      setStoreBannerUrl(null);
                    }}
                    title="Hapus banner"
                    className="w-8 h-8 rounded-xl bg-black/75 hover:bg-rose-600 text-white flex items-center justify-center shadow-md transition cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>
                <span className="absolute bottom-2.5 left-2.5 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/75 text-white text-[10px] font-extrabold backdrop-blur-xs">
                  <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                  {storeBannerFile
                    ? 'Banner baru siap disimpan — klik Simpan di bawah'
                    : 'Banner Toko Aktif'}
                </span>
              </div>
            ) : (
              <label className="cursor-pointer border-2 border-dashed border-zinc-300 hover:border-[#2ECC71] bg-zinc-50/80 hover:bg-emerald-50/40 rounded-2xl p-5 flex flex-col sm:flex-row items-center gap-4 transition">
                <div className="w-12 h-12 rounded-2xl bg-emerald-50 text-[#2ECC71] flex items-center justify-center shrink-0">
                  <ImagePlus className="w-6 h-6" />
                </div>
                <div className="text-center sm:text-left">
                  <p className="text-xs font-extrabold text-[#1F1F1F]">
                    Upload Banner Header Toko (Rasio Lebar 16:9, Maks. 2MB)
                  </p>
                  <p className="text-[11px] text-zinc-500 mt-0.5">
                    Jika kosong, sistem otomatis menampilkan foto menu unggulan tokomu.
                  </p>
                </div>
                <input
                  type="file"
                  accept="image/*"
                  onChange={handleSelectStoreBanner}
                  className="hidden"
                />
              </label>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                <Timer className="w-3.5 h-3.5 text-amber-500" />
                <span>Estimasi Siap (Menit)</span>
              </label>
              <input
                type="number"
                min={5}
                max={120}
                value={prepTimeMinutes}
                onChange={(e) => setPrepTimeMinutes(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
              />
              <p className="text-[11px] text-zinc-500 mt-1">
                Tampil di kartu customer ({Number(prepTimeMinutes) || 15}–
                {(Number(prepTimeMinutes) || 15) + 10} min).
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                <Truck className="w-3.5 h-3.5 text-emerald-600" />
                <span>Tarif Ongkir Toko (Rp)</span>
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                placeholder="Kosong = tarif standar"
                value={deliveryFee}
                onChange={(e) => setDeliveryFee(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
              />
              <p className="text-[11px] text-zinc-500 mt-1">
                Isi 0 untuk Gratis Ongkir, atau kosongkan untuk ikut ongkir aplikasi.
              </p>
            </div>

            <div>
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F] mb-1">
                <ShoppingBag className="w-3.5 h-3.5 text-sky-600" />
                <span>Minimal Pembelian (Rp)</span>
              </label>
              <input
                type="number"
                min={0}
                step={1000}
                value={minOrderAmount}
                onChange={(e) => setMinOrderAmount(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
              />
              <p className="text-[11px] text-zinc-500 mt-1">
                Isi 0 jika tanpa batas minimal order.
              </p>
            </div>
          </div>

          {/* Pilihan Label Highlight Kartu Produk Customer (Badge Warna-Warni) */}
          <div className="space-y-2.5">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <label className="flex items-center gap-1.5 text-xs font-bold text-[#1F1F1F]">
                <ThumbsUp className="w-3.5 h-3.5 text-[#2ECC71]" />
                <span>Label Highlight Kartu Menu di Beranda Customer</span>
              </label>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-extrabold">
                Terpilih {storeBadges.length}/3 Badge
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {BADGE_OPTIONS.map((item) => {
                const active = storeBadges.includes(item.label);
                const BadgeIcon = item.icon;
                return (
                  <button
                    key={item.label}
                    type="button"
                    onClick={() => toggleBadge(item.label)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-extrabold flex items-center gap-1.5 border transition cursor-pointer ${
                      active ? item.activeClass : item.idleClass
                    }`}
                  >
                    <BadgeIcon className="w-3.5 h-3.5" />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 flex items-center justify-between gap-3">
            <div className="flex items-start gap-2.5">
              <span className="w-8 h-8 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                <Zap className="w-4 h-4 text-white" />
              </span>
              <div>
                <p className="text-xs font-extrabold text-[#1F1F1F]">
                  Otomatis Terima Pesanan & Panggil Kurir
                </p>
                <p className="text-[11px] text-zinc-600">
                  Pesanan masuk langsung diteruskan mencari kurir tanpa perlu klik terima manual.
                </p>
              </div>
            </div>
            <input
              type="checkbox"
              checked={autoAcceptOrder}
              onChange={(e) => setAutoAcceptOrder(e.target.checked)}
              className="w-5 h-5 accent-[#2ECC71] cursor-pointer shrink-0"
            />
          </div>

          <button
            type="button"
            disabled={saving}
            onClick={() =>
              saveAllToDatabase(
                menuCategories,
                promos,
                storeBannerUrl === null && !storeBannerFile ? null : undefined
              )
            }
            className="px-6 py-3 bg-[#2ECC71] hover:bg-[#27ae60] text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center gap-2 shadow-md shadow-[#2ECC71]/25 transition cursor-pointer"
          >
            {saving ? (
              <Loader2 className="w-4 h-4 animate-spin text-white" />
            ) : (
              <Save className="w-4 h-4 text-white" />
            )}
            <span>Simpan Banner & Aturan</span>
          </button>
        </div>
      )}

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