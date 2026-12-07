'use client';

import { useEffect } from 'react';
import { supabase } from '@/lib/supabase';

export default function AppBrandSync() {
  useEffect(() => {
    const syncBrand = async () => {
      const { data } = await supabase
        .from('app_settings')
        .select('app_name, app_tagline, apk_icon_url')
        .eq('id', 1)
        .single();

      if (!data) return;

      if (data.app_name) {
        document.title = data.app_tagline
          ? `${data.app_name} — ${data.app_tagline}`
          : data.app_name;
      }

      if (data.apk_icon_url) {
        // Update Favicon Browser
        let iconLink: HTMLLinkElement | null = document.querySelector("link[rel~='icon']");
        if (!iconLink) {
          iconLink = document.createElement('link');
          iconLink.rel = 'icon';
          document.head.appendChild(iconLink);
        }
        iconLink.href = data.apk_icon_url;

        // Update Apple Touch Icon (Ikon saat web disimpan ke Home Screen HP / PWA)
        let appleLink: HTMLLinkElement | null = document.querySelector("link[rel='apple-touch-icon']");
        if (!appleLink) {
          appleLink = document.createElement('link');
          appleLink.rel = 'apple-touch-icon';
          document.head.appendChild(appleLink);
        }
        appleLink.href = data.apk_icon_url;
      }
    };

    syncBrand();
  }, []);

  return null;
}