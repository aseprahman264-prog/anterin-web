'use client';

import { useEffect, useRef, useState, useSyncExternalStore } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import {
  ShoppingBag,
  Store,
  Bike,
  ChevronRight,
  ChevronDown,
  Languages,
  ArrowLeft,
  ShieldCheck,
  Check,
  Zap,
} from 'lucide-react';

type LangCode = 'id' | 'en';

interface AuthSlideItem {
  id?: string;
  title: string;
  description: string;
  image_url?: string | null;
}

const TRANSLATIONS = {
  id: {
    langName: 'Bahasa Indonesia',
    shortCode: 'Bahasa Indonesia',
    officialBadge: 'Portal Resmi',
    chooseRoleLabel: 'Pilih Peran Untuk Melanjutkan',
    backHome: 'Kembali ke Beranda Utama',
    fallbackTagline: 'Tinggal Pesan, Kami Anterin!',
    slides: [
      {
        title: 'Selamat datang di {brand}!',
        description: 'Cepat, aman, terpercaya, dan mudah. Pilih peran akunmu untuk mulai.',
      },
      {
        title: 'Dukung UMKM & Kurir Lokal',
        description: 'Layanan pengiriman modern yang menghubungkan pelanggan, penjual, dan kurir.',
      },
    ],
    roles: {
      customer: {
        title: 'Masuk sebagai Pembeli',
        subtitle: 'Pesan makanan, minuman & kebutuhan harian',
        badge: 'Pelanggan',
      },
      merchant: {
        title: 'Masuk sebagai Mitra Penjual',
        subtitle: 'Kelola toko, katalog menu & terima pesanan',
        badge: 'UMKM / Resto',
      },
      driver: {
        title: 'Masuk sebagai Mitra Kurir',
        subtitle: 'Antar pesanan sekitar & dapatkan penghasilan',
        badge: 'Driver',
      },
    },
  },
  en: {
    langName: 'English',
    shortCode: 'English',
    officialBadge: 'Official Portal',
    chooseRoleLabel: 'Choose Account Role to Continue',
    backHome: 'Back to Home Page',
    fallbackTagline: 'Just Order, We Deliver!',
    slides: [
      {
        title: 'Welcome to {brand}!',
        description: 'Fast, safe, trusted, and easy. Select your account role below to continue.',
      },
      {
        title: 'Support Local Merchants & Couriers',
        description: 'Modern local delivery connecting customers, merchants, and couriers.',
      },
    ],
    roles: {
      customer: {
        title: 'Continue as Customer',
        subtitle: 'Order food, drinks & daily essentials',
        badge: 'Customer',
      },
      merchant: {
        title: 'Continue as Merchant Partner',
        subtitle: 'Manage your store, menu catalog & incoming orders',
        badge: 'Merchant / Store',
      },
      driver: {
        title: 'Continue as Courier Partner',
        subtitle: 'Deliver local orders & earn daily income',
        badge: 'Driver',
      },
    },
  },
} as const;

const PORTAL_ROLES = [
  {
    id: 'customer' as const,
    href: '/auth/customer',
    iconUrl: '/icons/role-pembeli.png',
    fallbackIcon: ShoppingBag,
    cardStyle: 'border-zinc-200 hover:border-[#E60000] hover:bg-[#FFF5F5]',
    iconBg: 'bg-[#FFF5F5] text-[#E60000] border border-[#E60000]/25',
    badgeBg: 'bg-[#E60000] text-white',
    arrowColor: 'text-[#E60000]',
  },
  {
    id: 'merchant' as const,
    href: '/auth/merchant',
    iconUrl: '/icons/role-penjual.png',
    fallbackIcon: Store,
    cardStyle: 'border-zinc-200 hover:border-[#111111] hover:bg-zinc-50',
    iconBg: 'bg-zinc-100 text-[#111111] border border-zinc-300',
    badgeBg: 'bg-[#111111] text-white',
    arrowColor: 'text-[#111111]',
  },
  {
    id: 'driver' as const,
    href: '/auth/driver',
    iconUrl: '/icons/role-kurir.png',
    fallbackIcon: Bike,
    cardStyle: 'border-zinc-200 hover:border-[#00B81D] hover:bg-[#F2FBF4]',
    iconBg: 'bg-[#F2FBF4] text-[#00B81D] border border-[#00B81D]/30',
    badgeBg: 'bg-[#00B81D] text-white',
    arrowColor: 'text-[#00B81D]',
  },
];

function subscribeLangStore(callback: () => void) {
  window.addEventListener('storage', callback);
  window.addEventListener('anterin-lang-change', callback);
  return () => {
    window.removeEventListener('storage', callback);
    window.removeEventListener('anterin-lang-change', callback);
  };
}

function getLangSnapshot(): LangCode {
  try {
    const saved = window.localStorage.getItem('anterin_lang');
    return saved === 'en' ? 'en' : 'id';
  } catch {
    return 'id';
  }
}

export default function AuthPortalClient() {
  const lang = useSyncExternalStore<LangCode>(
    subscribeLangStore,
    getLangSnapshot,
    () => 'id'
  );
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const langDropdownRef = useRef<HTMLDivElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(0);
  const [dbSlides, setDbSlides] = useState<AuthSlideItem[]>([]);
  const [brokenIcons, setBrokenIcons] = useState<Record<string, boolean>>({});
  const [brand, setBrand] = useState<{
    name: string;
    tagline: string;
    logoUrl: string | null;
  }>({
    name: 'ANTERiN',
    tagline: '',
    logoUrl: null,
  });

  const handleSelectLang = (nextLang: LangCode) => {
    setLangMenuOpen(false);
    try {
      window.localStorage.setItem('anterin_lang', nextLang);
      document.documentElement.lang = nextLang;
      window.dispatchEvent(new Event('anterin-lang-change'));
    } catch {
      // Abaikan jika storage diblokir
    }
  };

  useEffect(() => {
    const onClickOutside = (e: MouseEvent) => {
      if (langDropdownRef.current && !langDropdownRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    document.addEventListener('mousedown', onClickOutside);
    return () => document.removeEventListener('mousedown', onClickOutside);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const loadData = async () => {
      const [settingsRes, slidesRes] = await Promise.all([
        supabase
          .from('app_settings')
          .select('app_name, app_tagline, web_logo_url')
          .eq('id', 1)
          .maybeSingle(),
        supabase
          .from('auth_slides')
          .select('id, title, description, image_url')
          .eq('is_active', true)
          .order('sort_order', { ascending: true }),
      ]);

      if (!isMounted) return;

      if (settingsRes.data) {
        setBrand({
          name: settingsRes.data.app_name || 'ANTERiN',
          tagline: settingsRes.data.app_tagline || '',
          logoUrl: settingsRes.data.web_logo_url || null,
        });
      }

      if (slidesRes.data && slidesRes.data.length > 0) {
        setDbSlides(slidesRes.data);
      }
    };

    void loadData();
    return () => {
      isMounted = false;
    };
  }, []);

  const t = TRANSLATIONS[lang];

  const localizedFallbackSlides: AuthSlideItem[] = t.slides.map((s) => ({
    title: s.title.replace('{brand}', brand.name),
    description: s.description,
    image_url: null,
  }));

  const slides: AuthSlideItem[] =
    dbSlides.length > 0
      ? dbSlides.map((item, idx) => {
          if (lang === 'en') {
            const enFallback = localizedFallbackSlides[idx % localizedFallbackSlides.length];
            return {
              ...item,
              title: enFallback.title,
              description: enFallback.description,
            };
          }
          return item;
        })
      : localizedFallbackSlides;

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActiveSlide((prev) => (prev + 1) % slides.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [slides.length]);

  const safeIdx = activeSlide % slides.length;
  const currentSlide = slides[safeIdx];
  const displayTagline =
    lang === 'en' ? t.fallbackTagline : brand.tagline || t.fallbackTagline;

  return (
    <div className="min-h-screen bg-[#F5F5F5] flex flex-col items-center justify-center lg:p-6">
      <div className="w-full max-w-md lg:max-w-lg min-h-screen lg:min-h-[760px] bg-white lg:rounded-[32px] lg:shadow-xl lg:shadow-black/5 lg:border lg:border-zinc-200 flex flex-col justify-between px-6 pt-6 pb-8 relative overflow-hidden">
        {/* Garis Identitas Atas Logo ANTERiN: Merah Speed + Hijau Lintasan */}
        <div className="absolute top-0 inset-x-0 h-1.5 flex">
          <div className="w-1/2 bg-[#E60000]" />
          <div className="w-1/2 bg-[#00B81D]" />
        </div>

        {/* TOP BAR + PEMILIH BAHASA INTERAKTIF */}
        <div className="flex items-center justify-between gap-2 relative z-30 pt-1">
          <Link href="/" className="flex items-center gap-2.5">
            {brand.logoUrl ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={brand.logoUrl} alt={brand.name} className="h-9 w-auto object-contain" />
            ) : (
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-[#111111] text-white flex items-center justify-center font-black text-sm border-b-2 border-[#00B81D]">
                  {brand.name.charAt(0).toUpperCase()}
                </div>
                <span className="font-black text-xl tracking-tight text-[#111111] uppercase italic">
                  ANTER<span className="text-[#E60000]">i</span>N
                </span>
              </div>
            )}
          </Link>

          <div ref={langDropdownRef} className="relative">
            <button
              type="button"
              onClick={() => setLangMenuOpen((prev) => !prev)}
              aria-expanded={langMenuOpen}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-xs font-bold text-[#111111] transition cursor-pointer"
            >
              <Languages className="w-3.5 h-3.5 text-[#E60000]" />
              <span>{t.shortCode}</span>
              <ChevronDown
                className={`w-3.5 h-3.5 text-zinc-500 transition-transform duration-200 ${
                  langMenuOpen ? 'rotate-180' : ''
                }`}
              />
            </button>

            {langMenuOpen && (
              <div className="absolute right-0 mt-2 w-48 rounded-2xl bg-white border border-zinc-200 shadow-lg py-1.5 z-50">
                <button
                  type="button"
                  onClick={() => handleSelectLang('id')}
                  className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between transition cursor-pointer ${
                    lang === 'id'
                      ? 'bg-[#FFF5F5] text-[#E60000] font-extrabold'
                      : 'text-[#111111] font-semibold hover:bg-zinc-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇮🇩</span>
                    <span>Bahasa Indonesia</span>
                  </span>
                  {lang === 'id' && <Check className="w-3.5 h-3.5 text-[#E60000]" />}
                </button>

                <button
                  type="button"
                  onClick={() => handleSelectLang('en')}
                  className={`w-full px-3.5 py-2.5 text-left text-xs flex items-center justify-between transition cursor-pointer ${
                    lang === 'en'
                      ? 'bg-[#F2FBF4] text-[#00B81D] font-extrabold'
                      : 'text-[#111111] font-semibold hover:bg-zinc-50'
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className="text-sm">🇬🇧</span>
                    <span>English</span>
                  </span>
                  {lang === 'en' && <Check className="w-3.5 h-3.5 text-[#00B81D]" />}
                </button>
              </div>
            )}
          </div>
        </div>

        {/* BANNER SLIDE PROPORSIONAL 16:9 (CARBON BLACK + ELEMEN MERAH & HIJAU LOGO) */}
        <div className="my-5 text-center">
          <div
            onClick={() => setActiveSlide((prev) => (prev + 1) % slides.length)}
            className="w-full aspect-[16/9] rounded-3xl bg-[#111111] relative overflow-hidden flex items-center justify-center mb-4 cursor-pointer select-none border border-zinc-800"
          >
            {/* 3 Garis Speed Merah di Kiri Atas & Lintasan Hijau di Kanan Bawah */}
            {!currentSlide.image_url && (
              <>
                <div className="absolute top-4 left-4 flex flex-col gap-1">
                  <span className="w-8 h-1 rounded-full bg-[#E60000]" />
                  <span className="w-6 h-1 rounded-full bg-[#E60000]" />
                  <span className="w-4 h-1 rounded-full bg-[#E60000]" />
                </div>
                <div className="absolute bottom-0 inset-x-0 h-1.5 flex">
                  <div className="w-1/2 bg-[#E60000]" />
                  <div className="w-1/2 bg-[#00B81D]" />
                </div>
              </>
            )}

            {currentSlide.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={currentSlide.image_url}
                alt={currentSlide.title}
                className="w-full h-full object-cover object-center"
              />
            ) : (
              <div className="px-6 text-white space-y-2 relative z-10">
                <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-zinc-900 border border-[#00B81D] text-[10px] font-extrabold uppercase tracking-wider">
                  <ShieldCheck className="w-3.5 h-3.5 text-[#00B81D]" />
                  <span>
                    {t.officialBadge} {brand.name}
                  </span>
                  <Zap className="w-3 h-3 text-[#E60000]" />
                </span>
                <p className="text-base sm:text-lg font-extrabold leading-snug tracking-wide">
                  {displayTagline}
                </p>
              </div>
            )}
          </div>

          <h1 className="text-xl sm:text-2xl font-extrabold text-[#111111] tracking-tight">
            {currentSlide.title}
          </h1>
          <p className="text-xs sm:text-sm text-zinc-500 mt-1 max-w-sm mx-auto leading-relaxed">
            {currentSlide.description}
          </p>

          {slides.length > 1 && (
            <div className="flex items-center justify-center gap-1.5 mt-3">
              {slides.map((_, idx) => (
                <button
                  key={idx}
                  type="button"
                  aria-label={`Slide ${idx + 1}`}
                  onClick={() => setActiveSlide(idx)}
                  className={`h-1.5 rounded-full transition-all cursor-pointer ${
                    safeIdx === idx
                      ? 'w-6 bg-[#E60000]'
                      : 'w-1.5 bg-zinc-300 hover:bg-[#00B81D]'
                  }`}
                />
              ))}
            </div>
          )}
        </div>

        {/* 3 PILIHAN PORTAL PERAN */}
        <div className="space-y-2.5">
          <div className="flex items-center gap-2 px-1">
            <span className="w-2 h-2 rounded-xs bg-[#E60000]" />
            <span className="w-2 h-2 rounded-xs bg-[#00B81D] -ml-1" />
            <p className="text-[11px] font-extrabold uppercase tracking-wider text-zinc-500">
              {t.chooseRoleLabel}
            </p>
          </div>

          {PORTAL_ROLES.map((item) => {
            const FallbackIcon = item.fallbackIcon;
            const useFallback = Boolean(brokenIcons[item.id]);
            const roleText = t.roles[item.id];

            return (
              <Link
                key={item.id}
                href={item.href}
                className={`flex items-center justify-between gap-3.5 p-3.5 rounded-2xl border-[1.5px] bg-white transition-all group ${item.cardStyle}`}
              >
                <div className="flex items-center gap-3.5 min-w-0">
                  <div
                    className={`w-13 h-13 rounded-2xl flex items-center justify-center p-2 shrink-0 ${item.iconBg}`}
                  >
                    {!useFallback ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={item.iconUrl}
                        alt={roleText.badge}
                        draggable={false}
                        onError={() =>
                          setBrokenIcons((prev) => ({ ...prev, [item.id]: true }))
                        }
                        className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
                      />
                    ) : (
                      <FallbackIcon className="w-6 h-6" />
                    )}
                  </div>

                  <div className="min-w-0">
                    <span
                      className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-extrabold uppercase tracking-wide mb-1 ${item.badgeBg}`}
                    >
                      {roleText.badge}
                    </span>
                    <p className="text-sm font-extrabold text-[#111111] leading-tight truncate">
                      {roleText.title}
                    </p>
                    <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
                      {roleText.subtitle}
                    </p>
                  </div>
                </div>

                <div className="w-8 h-8 rounded-full bg-zinc-100 group-hover:bg-white border border-transparent group-hover:border-zinc-200 flex items-center justify-center shrink-0 transition-colors">
                  <ChevronRight
                    className={`w-4 h-4 group-hover:translate-x-0.5 transition-all ${item.arrowColor}`}
                  />
                </div>
              </Link>
            );
          })}
        </div>

        {/* FOOTER KEMBALI KE BERANDA */}
        <div className="pt-5 text-center">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 text-xs font-bold text-zinc-600 hover:text-[#E60000] transition"
          >
            <ArrowLeft className="w-3.5 h-3.5 text-[#00B81D]" />
            <span>{t.backHome}</span>
          </Link>
        </div>
      </div>
    </div>
  );
}