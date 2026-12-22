'use client';

import { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import BrandingSettingsTab from '@/components/admin/settings/BrandingSettingsTab';
import RatesSettingsTab from '@/components/admin/settings/RatesSettingsTab';
import SupportSystemTab from '@/components/admin/settings/SupportSystemTab';
import AdminSecurityTab from '@/components/admin/settings/AdminSecurityTab';
import AuthSlidesManager from '@/components/admin/settings/AuthSlidesManager';
import {
  Settings,
  Globe,
  DollarSign,
  Headphones,
  Layers,
  KeyRound,
  ArrowUpRight,
  ArrowLeft,
  LucideIcon,
} from 'lucide-react';

type TabKey = 'branding' | 'rates' | 'support' | 'slides' | 'security';

export interface AppSettingsData {
  app_name: string;
  app_tagline: string;
  web_logo_url: string;
  apk_icon_url: string;
  admin_login_banner_url: string;
  base_delivery_fee: number;
  per_km_fee: number;
  commission_percent: number;
  support_whatsapp: string;
  support_email: string;
  is_maintenance: boolean;
}

interface SettingsHubCard {
  key: TabKey;
  href: string;
  title: string;
  description: string;
  badge: string;
  icon: LucideIcon;
  cardBg: string;
  border: string;
  shadow: string;
  iconBox: string;
  badgeStyle: string;
  dot: string;
  watermark: string;
  arrow: string;
  desc: string;
}

const SETTINGS_HUB_CARDS: SettingsHubCard[] = [
  {
    key: 'branding',
    href: '/admin/settings?tab=branding',
    title: 'Identitas & Logo',
    description:
      'Atur nama aplikasi, tagline utama, logo website, ikon APK, dan banner halaman masuk admin.',
    badge: 'Identitas Brand',
    icon: Globe,
    cardBg: 'bg-[#009E19] hover:bg-[#008A15]',
    border: 'border-[#008A15]',
    shadow: 'shadow-sm shadow-[#009E19]/25',
    iconBox: 'bg-white text-[#009E19] shadow-xs',
    badgeStyle: 'bg-white text-[#007D13] border-white',
    dot: 'bg-[#009E19]',
    watermark: 'text-[#008214]',
    arrow: 'bg-white text-[#007D13] group-hover:scale-110',
    desc: 'text-emerald-50',
  },
  {
    key: 'rates',
    href: '/admin/settings?tab=rates',
    title: 'Tarif & Komisi',
    description:
      'Atur ongkir dasar, tarif tambahan per kilometer, dan persentase komisi bagi hasil aplikasi.',
    badge: 'Skema Ongkir',
    icon: DollarSign,
    cardBg: 'bg-[#0D8A7E] hover:bg-[#0B7369]',
    border: 'border-[#0B7369]',
    shadow: 'shadow-sm shadow-[#0D8A7E]/25',
    iconBox: 'bg-white text-[#0D8A7E] shadow-xs',
    badgeStyle: 'bg-white text-[#0B7369] border-white',
    dot: 'bg-[#0D8A7E]',
    watermark: 'text-[#096159]',
    arrow: 'bg-white text-[#0B7369] group-hover:scale-110',
    desc: 'text-teal-50',
  },
  {
    key: 'support',
    href: '/admin/settings?tab=support',
    title: 'Bantuan & Sistem',
    description:
      'Kelola kontak WhatsApp & email layanan pelanggan serta sakelar mode pemeliharaan sistem.',
    badge: 'Layanan & Sistem',
    icon: Headphones,
    cardBg: 'bg-[#0277BD] hover:bg-[#0266A3]',
    border: 'border-[#0266A3]',
    shadow: 'shadow-sm shadow-[#0277BD]/25',
    iconBox: 'bg-white text-[#0277BD] shadow-xs',
    badgeStyle: 'bg-white text-[#015D94] border-white',
    dot: 'bg-[#0277BD]',
    watermark: 'text-[#015A8F]',
    arrow: 'bg-white text-[#015D94] group-hover:scale-110',
    desc: 'text-sky-50',
  },
  {
    key: 'slides',
    href: '/admin/settings?tab=slides',
    title: 'Slide Welcome',
    description:
      'Atur gambar ilustrasi dan teks pengantar carousel di halaman awal masuk aplikasi.',
    badge: 'Tampilan Awal',
    icon: Layers,
    cardBg: 'bg-[#D97706] hover:bg-[#BD6605]',
    border: 'border-[#BD6605]',
    shadow: 'shadow-sm shadow-[#D97706]/25',
    iconBox: 'bg-white text-[#D97706] shadow-xs',
    badgeStyle: 'bg-white text-[#B45309] border-white',
    dot: 'bg-[#D97706]',
    watermark: 'text-[#B35E04]',
    arrow: 'bg-white text-[#B45309] group-hover:scale-110',
    desc: 'text-amber-50',
  },
  {
    key: 'security',
    href: '/admin/settings?tab=security',
    title: 'Akun Admin',
    description:
      'Perbarui profil administrator, email akses login, dan keamanan kata sandi panel kendali.',
    badge: 'Keamanan Akun',
    icon: KeyRound,
    cardBg: 'bg-[#CC001F] hover:bg-[#B3001B]',
    border: 'border-[#B3001B]',
    shadow: 'shadow-sm shadow-[#CC001F]/25',
    iconBox: 'bg-white text-[#CC001F] shadow-xs',
    badgeStyle: 'bg-white text-[#AD001A] border-white',
    dot: 'bg-[#CC001F]',
    watermark: 'text-[#A8001A]',
    arrow: 'bg-white text-[#AD001A] group-hover:scale-110',
    desc: 'text-rose-50',
  },
];

export default function AdminSettingsClient() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const tabParam = searchParams.get('tab') as TabKey | null;

  const activeModule = SETTINGS_HUB_CARDS.find((card) => card.key === tabParam) || null;
  const [loading, setLoading] = useState(true);

  const [settings, setSettings] = useState<AppSettingsData>({
    app_name: 'ANTERiN',
    app_tagline: 'TINGGAL PESAN, KAMI ANTERiN!',
    web_logo_url: '',
    apk_icon_url: '',
    admin_login_banner_url: '',
    base_delivery_fee: 8000,
    per_km_fee: 2500,
    commission_percent: 10,
    support_whatsapp: '',
    support_email: '',
    is_maintenance: false,
  });

  useEffect(() => {
    let isMounted = true;

    const loadSettings = async () => {
      const { data } = await supabase
        .from('app_settings')
        .select('*')
        .eq('id', 1)
        .maybeSingle();

      if (!isMounted) return;

      if (data) {
        setSettings({
          app_name: data.app_name || 'ANTERiN',
          app_tagline: data.app_tagline || 'TINGGAL PESAN, KAMI ANTERiN!',
          web_logo_url: data.web_logo_url || '',
          apk_icon_url: data.apk_icon_url || '',
          admin_login_banner_url: data.admin_login_banner_url || '',
          base_delivery_fee: data.base_delivery_fee ?? 8000,
          per_km_fee: data.per_km_fee ?? 2500,
          commission_percent: data.commission_percent ?? 10,
          support_whatsapp: data.support_whatsapp || '',
          support_email: data.support_email || '',
          is_maintenance: Boolean(data.is_maintenance),
        });
      }
      setLoading(false);
    };

    loadSettings();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return null;
  }

  // TAMPILAN SUB-MODUL KETIKA SALAH SATU KARTU HUB DIKLIK
  if (activeModule) {
    const ActiveIcon = activeModule.icon;

    return (
      <div className="space-y-4">
        {/* Header Sub-Modul + Tombol Kembali ke Hub */}
        <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
          <ActiveIcon
            strokeWidth={1.3}
            className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-slate-100"
          />

          <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div className="flex items-center gap-3.5">
              <div
                className={`w-11 h-11 rounded-2xl ${activeModule.cardBg} text-white shadow-sm flex items-center justify-center shrink-0`}
              >
                <ActiveIcon className="w-5 h-5" />
              </div>
              <div>
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                  {activeModule.badge}
                </span>
                <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                  {activeModule.title}
                </h1>
                <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                  {activeModule.description}
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={() => router.push('/admin/settings')}
              className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 hover:bg-emerald-50 text-slate-700 hover:text-[#008A15] border border-slate-200/90 hover:border-emerald-200 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold transition cursor-pointer"
            >
              <ArrowLeft className="w-3.5 h-3.5 text-[#009E19]" />
              <span>Kembali ke Pengaturan</span>
            </button>
          </div>
        </div>

        {/* Isi Formulir Modul Terpilih */}
        <div>
          {activeModule.key === 'branding' && (
            <BrandingSettingsTab
              settings={settings}
              onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
            />
          )}

          {activeModule.key === 'rates' && (
            <RatesSettingsTab
              settings={settings}
              onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
            />
          )}

          {activeModule.key === 'support' && (
            <SupportSystemTab
              settings={settings}
              onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
            />
          )}

          {activeModule.key === 'slides' && <AuthSlidesManager />}

          {activeModule.key === 'security' && <AdminSecurityTab />}
        </div>
      </div>
    );
  }

  // TAMPILAN HUB PENGATURAN (DEFAULT SAAT BUKA /admin/settings)
  return (
    <div className="space-y-4">
      {/* Header Banner Putih Bersih */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <Settings
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-emerald-100"
        />

        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#009E19] text-white shadow-sm shadow-[#009E19]/25 flex items-center justify-center shrink-0">
              <Settings className="w-5 h-5" />
            </div>
            <div>
              <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-emerald-50 text-[#008A15] border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider mb-1">
                <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
                Konfigurasi Inti • {settings.app_name}
              </span>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Pengaturan Sistem &amp; Identitas Brand
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pilih modul pengaturan logo aplikasi, tarif ongkir, layanan bantuan, slide login, atau akun admin.
              </p>
            </div>
          </div>

          <div className="shrink-0 self-start sm:self-center inline-flex items-center gap-1.5 bg-slate-50 border border-slate-200/90 px-3.5 py-1.5 rounded-full text-[11px] font-extrabold text-slate-700">
            <Layers className="w-3.5 h-3.5 text-[#009E19]" />
            <span>{SETTINGS_HUB_CARDS.length} Modul</span>
          </div>
        </div>
      </div>

      {/* Grid 5 Kartu Hub Warna Solid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {SETTINGS_HUB_CARDS.map((item) => {
          const CardIcon = item.icon;

          return (
            <Link
              key={item.key}
              href={item.href}
              className={`group relative overflow-hidden rounded-2xl border ${item.cardBg} ${item.border} ${item.shadow} p-4 transition-all flex items-start justify-between gap-3`}
            >
              <CardIcon
                strokeWidth={1.3}
                className={`pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 -rotate-12 transition-transform duration-300 group-hover:scale-110 group-hover:-rotate-6 ${item.watermark}`}
              />

              <div className="relative z-10 flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-xl ${item.iconBox} flex items-center justify-center shrink-0 mt-0.5 transition-transform duration-300 group-hover:scale-105`}
                >
                  <CardIcon className="w-4 h-4" />
                </div>

                <div className="min-w-0">
                  <span
                    className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-full border text-[9px] font-extrabold uppercase tracking-wider mb-1 ${item.badgeStyle}`}
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${item.dot}`} />
                    {item.badge}
                  </span>

                  <h2 className="text-xs sm:text-sm font-extrabold text-white leading-snug truncate">
                    {item.title}
                  </h2>
                  <p className={`text-[11px] mt-1 leading-relaxed line-clamp-2 ${item.desc}`}>
                    {item.description}
                  </p>
                </div>
              </div>

              <span
                className={`relative z-10 w-6 h-6 rounded-lg shadow-xs ${item.arrow} flex items-center justify-center shrink-0 transition-transform`}
              >
                <ArrowUpRight className="w-3.5 h-3.5" />
              </span>
            </Link>
          );
        })}
      </div>
    </div>
  );
}