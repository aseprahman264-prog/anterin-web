'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import BrandingSettingsTab from '@/components/admin/settings/BrandingSettingsTab';
import RatesSettingsTab from '@/components/admin/settings/RatesSettingsTab';
import SupportSystemTab from '@/components/admin/settings/SupportSystemTab';
import AdminSecurityTab from '@/components/admin/settings/AdminSecurityTab';
import HeroBannersManager from '@/components/admin/settings/HeroBannersManager';
import PromoTemplatesManager from '@/components/admin/settings/PromoTemplatesManager';
import AuthSlidesManager from '@/components/admin/settings/AuthSlidesManager';
import {
  Settings,
  Globe,
  DollarSign,
  Headphones,
  Image as ImageIcon,
  TicketPercent,
  Layers,
  KeyRound,
  Loader2,
  Zap,
  ShieldCheck,
  Handshake,
  Smile,
} from 'lucide-react';

type TabKey =
  | 'branding'
  | 'rates'
  | 'support'
  | 'banners'
  | 'promos'
  | 'slides'
  | 'security';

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

export default function AdminSettingsClient() {
  const [activeTab, setActiveTab] = useState<TabKey>('branding');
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

  const tabs: { key: TabKey; label: string; icon: React.ElementType }[] = [
    { key: 'branding', label: 'Identitas & Logo', icon: Globe },
    { key: 'rates', label: 'Tarif & Komisi', icon: DollarSign },
    { key: 'support', label: 'Bantuan & Sistem', icon: Headphones },
    { key: 'banners', label: 'Banner Pelanggan', icon: ImageIcon },
    { key: 'promos', label: 'Template Voucher', icon: TicketPercent },
    { key: 'slides', label: 'Slide Welcome', icon: Layers },
    { key: 'security', label: 'Akun Admin', icon: KeyRound },
  ];

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-2.5 text-sm font-semibold text-[#1F1F1F]">
        <Loader2 className="w-4 h-4 animate-spin text-[#E60023]" />
        <span>Memuat pengaturan {settings.app_name}...</span>
      </div>
    );
  }

  return (
    <div className="space-y-5 max-w-6xl mx-auto">
      {/* HEADER BRAND ANTERiN */}
      <div className="bg-[#1F1F1F] text-white p-5 sm:p-6 rounded-2xl border border-zinc-800 shadow-sm relative overflow-hidden">
        <div className="absolute top-0 right-0 w-40 h-1.5 bg-[#E60023]" />
        <div className="absolute bottom-0 left-0 w-40 h-1.5 bg-[#2ECC71]" />

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div>
            <div className="inline-flex items-center gap-2 text-xs font-extrabold tracking-wider uppercase text-[#2ECC71] mb-1">
              <Settings className="w-4 h-4 text-[#E60023]" />
              <span>Control Center • {settings.app_name}</span>
            </div>
            <h1 className="text-xl sm:text-2xl font-extrabold tracking-tight text-white">
              Pengaturan Sistem &amp; Identitas Brand
            </h1>
            <p className="text-xs text-zinc-400 mt-1">
              Pilih kategori pengaturan di bawah untuk mengelola konfigurasi aplikasi secara terpisah.
            </p>
          </div>

          <div className="grid grid-cols-4 gap-2 shrink-0">
            <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <Zap className="w-3.5 h-3.5 text-[#E60023] mx-auto mb-1" />
              <p className="text-[10px] font-bold text-white">Cepat</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <ShieldCheck className="w-3.5 h-3.5 text-[#2ECC71] mx-auto mb-1" />
              <p className="text-[10px] font-bold text-white">Aman</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <Handshake className="w-3.5 h-3.5 text-white mx-auto mb-1" />
              <p className="text-[10px] font-bold text-white">Terpercaya</p>
            </div>
            <div className="px-3 py-2 rounded-xl bg-zinc-900 border border-zinc-800 text-center">
              <Smile className="w-3.5 h-3.5 text-[#2ECC71] mx-auto mb-1" />
              <p className="text-[10px] font-bold text-white">Mudah</p>
            </div>
          </div>
        </div>
      </div>

      {/* BAR TOMBOL NAVIGASI TAB MENYAMPING */}
      <div className="bg-white p-2 rounded-2xl border border-zinc-200 shadow-xs flex items-center gap-1.5 overflow-x-auto">
        {tabs.map((tab) => {
          const Icon = tab.icon;
          const isActive = activeTab === tab.key;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => setActiveTab(tab.key)}
              className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs font-extrabold whitespace-nowrap transition cursor-pointer ${
                isActive
                  ? 'bg-[#1F1F1F] text-white shadow-sm'
                  : 'text-zinc-600 hover:bg-zinc-100 hover:text-[#1F1F1F]'
              }`}
            >
              <Icon className={`w-4 h-4 ${isActive ? 'text-[#E60023]' : 'text-zinc-400'}`} />
              <span>{tab.label}</span>
              {isActive && <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71]" />}
            </button>
          );
        })}
      </div>

      {/* KONTEN SESUAI TAB AKTIF */}
      <div>
        {activeTab === 'branding' && (
          <BrandingSettingsTab
            settings={settings}
            onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
          />
        )}

        {activeTab === 'rates' && (
          <RatesSettingsTab
            settings={settings}
            onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
          />
        )}

        {activeTab === 'support' && (
          <SupportSystemTab
            settings={settings}
            onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
          />
        )}

        {activeTab === 'banners' && <HeroBannersManager />}

        {activeTab === 'promos' && <PromoTemplatesManager />}

        {activeTab === 'slides' && <AuthSlidesManager />}

        {activeTab === 'security' && <AdminSecurityTab />}
      </div>
    </div>
  );
}