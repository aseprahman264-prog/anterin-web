'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import MerchantHeader, { MerchantHeaderProfile } from './MerchantHeader';
import MerchantBottomNav from './MerchantBottomNav';

export default function MerchantShell({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [merchant, setMerchant] = useState<MerchantHeaderProfile | null>(null);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [brand, setBrand] = useState<{ name: string; logoUrl: string | null }>({
    name: 'ANTERIN',
    logoUrl: null,
  });

  const refreshPendingBadge = useCallback(async (merchantId: string) => {
    const { count } = await supabase
      .from('orders')
      .select('id', { count: 'exact', head: true })
      .eq('merchant_id', merchantId)
      .eq('status', 'pending_merchant');

    setPendingOrdersCount(count || 0);
  }, []);

  useEffect(() => {
    let isMounted = true;

    const initMerchantLayout = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) return router.push('/auth');

      const [settingsRes, profileRes, mRes] = await Promise.all([
        supabase.from('app_settings').select('app_name, web_logo_url').eq('id', 1).maybeSingle(),
        supabase.from('profiles').select('role').eq('id', user.id).maybeSingle(),
        supabase
          .from('merchants')
          .select('id, store_name, logo_url, is_open, is_verified')
          .eq('owner_id', user.id)
          .maybeSingle(),
      ]);

      if (!isMounted) return;

      if (profileRes.data && profileRes.data.role && profileRes.data.role !== 'merchant') {
        return router.push('/');
      }

      if (settingsRes.data) {
        setBrand({
          name: settingsRes.data.app_name || 'ANTERIN',
          logoUrl: settingsRes.data.web_logo_url || null,
        });
        if (settingsRes.data.app_name) {
          document.title = `${settingsRes.data.app_name} - Mitra Penjual`;
        }
      }

      if (mRes.data) {
        setMerchant(mRes.data as MerchantHeaderProfile);
        await refreshPendingBadge(mRes.data.id);
      }

      if (isMounted) setLoadingProfile(false);
    };

    void initMerchantLayout();

    const handleProfileUpdated = () => {
      void initMerchantLayout();
    };
    window.addEventListener('merchant-profile-updated', handleProfileUpdated);

    return () => {
      isMounted = false;
      window.removeEventListener('merchant-profile-updated', handleProfileUpdated);
    };
  }, [router, refreshPendingBadge]);

  useEffect(() => {
    if (!merchant?.id) return;

    const channel = supabase
      .channel(`merchant-shell-orders-${merchant.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchant.id}`,
        },
        () => {
          void refreshPendingBadge(merchant.id);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchant?.id, refreshPendingBadge]);

  const toggleStoreOpenStatus = async () => {
    if (!merchant?.id) return;
    const nextOpen = !(merchant.is_open ?? true);
    setMerchant((prev) => (prev ? { ...prev, is_open: nextOpen } : prev));

    const { error } = await supabase
      .from('merchants')
      .update({ is_open: nextOpen })
      .eq('id', merchant.id);

    if (error) {
      setMerchant((prev) => (prev ? { ...prev, is_open: !nextOpen } : prev));
    }
  };

  return (
    <div className="min-h-screen w-full overflow-x-clip bg-[#f5f6f8] pb-24">
      <MerchantHeader
        brand={brand}
        merchant={merchant}
        loadingProfile={loadingProfile}
        onToggleStoreOpen={() => {
          void toggleStoreOpenStatus();
        }}
        pendingOrdersCount={pendingOrdersCount}
      />

      <main className="relative z-20 max-w-2xl mx-auto px-4 sm:px-5 -mt-10 space-y-5">
        {children}
      </main>

      <MerchantBottomNav
        logoUrl={merchant?.logo_url}
        pendingOrdersCount={pendingOrdersCount}
      />
    </div>
  );
}