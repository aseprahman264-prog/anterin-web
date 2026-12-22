'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import RatesSettingsTab from '@/components/admin/settings/RatesSettingsTab';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import { Loader2 } from 'lucide-react';

export default function DeliveryRatesClient() {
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
    supabase
      .from('app_settings')
      .select('*')
      .eq('id', 1)
      .maybeSingle()
      .then(({ data }) => {
        if (!isMounted) return;
        if (data) {
          setSettings((prev) => ({
            ...prev,
            base_delivery_fee: data.base_delivery_fee ?? 8000,
            per_km_fee: data.per_km_fee ?? 2500,
            commission_percent: data.commission_percent ?? 10,
          }));
        }
        setLoading(false);
      });

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="p-8 flex items-center gap-2.5 text-sm font-semibold text-[#111111]">
        <Loader2 className="w-4 h-4 animate-spin text-[#00B81D]" />
        <span>Memuat tarif pengantaran...</span>
      </div>
    );
  }

  return (
    <RatesSettingsTab
      settings={settings}
      onUpdated={(updated) => setSettings((prev) => ({ ...prev, ...updated }))}
    />
  );
}