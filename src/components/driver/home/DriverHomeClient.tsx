'use client';

import { useCallback, useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import DriverStatusSummary from '@/components/driver/home/DriverStatusSummary';
import AvailableOrdersRadar from '@/components/driver/home/AvailableOrdersRadar';
import AnterinLoader from '@/components/ui/AnterinLoader';

export default function DriverHomeClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [driver, setDriver] = useState<any>(null);
  const [walletBalance, setWalletBalance] = useState<number>(0);
  const [minBalance, setMinBalance] = useState<number>(10000);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [availableOrders, setAvailableOrders] = useState<any[]>([]);
  const [activeCount, setActiveCount] = useState<number>(0);
  const [completedCount, setCompletedCount] = useState<number>(0);
  const [totalEarnings, setTotalEarnings] = useState<number>(0);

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

  const fetchHomeData = useCallback(async () => {
    try {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        setLoading(false);
        return;
      }

      const [settingsSettled, dSettled, profileSettled, openSettled, activeSettled, doneSettled] =
        await Promise.allSettled([
          supabase.from('app_settings').select('min_driver_balance').eq('id', 1).maybeSingle(),
          supabase.from('drivers').select('*').eq('id', user.id).maybeSingle(),
          supabase.from('profiles').select('wallet_balance').eq('id', user.id).maybeSingle(),
          supabase
            .from('orders')
            .select(
              '*, merchants(store_name, address, latitude, longitude, phone), profiles(full_name, phone), order_items(quantity, products(name))'
            )
            .eq('status', 'finding_driver')
            .order('created_at', { ascending: false }),
          supabase
            .from('orders')
            .select('id', { count: 'exact', head: true })
            .eq('driver_id', user.id)
            .in('status', ['driver_assigned', 'picked_up', 'delivering']),
          supabase
            .from('orders')
            .select('delivery_fee')
            .eq('driver_id', user.id)
            .eq('status', 'completed'),
        ]);

      if (settingsSettled.status === 'fulfilled' && settingsSettled.value.data) {
        setMinBalance(settingsSettled.value.data.min_driver_balance ?? 10000);
      }
      if (dSettled.status === 'fulfilled' && dSettled.value.data) {
        setDriver(dSettled.value.data);
      }
      if (profileSettled.status === 'fulfilled' && profileSettled.value.data) {
        setWalletBalance(profileSettled.value.data.wallet_balance ?? 0);
      }
      if (openSettled.status === 'fulfilled' && openSettled.value.data) {
        setAvailableOrders(openSettled.value.data);
      }
      if (activeSettled.status === 'fulfilled') {
        setActiveCount(activeSettled.value.count ?? 0);
      }
      if (doneSettled.status === 'fulfilled' && doneSettled.value.data) {
        setCompletedCount(doneSettled.value.data.length);
        setTotalEarnings(
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          doneSettled.value.data.reduce((sum: number, item: any) => sum + (item.delivery_fee || 0), 0)
        );
      }
    } catch {
      // Tetap aman jika salah satu query gagal
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const safetyTimer = setTimeout(() => {
      if (active) setLoading(false);
    }, 6000);

    const init = async () => {
      await fetchHomeData();
      clearTimeout(safetyTimer);
    };
    void init();

    return () => {
      active = false;
      clearTimeout(safetyTimer);
    };
  }, [fetchHomeData]);

  // Realtime radar order masuk
  useEffect(() => {
    if (!driver?.id) return;
    const channel = supabase
      .channel(`driver-home-feed-${driver.id}`)
      .on('postgres_changes', { event: '*', schema: 'public', table: 'orders' }, () => {
        void fetchHomeData();
      })
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [driver?.id, fetchHomeData]);

  const isBalanceSufficient = loading ? true : walletBalance >= minBalance;

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const takeOrder = async (order: any) => {
    if (!driver || loading) return;
    if (!isBalanceSufficient) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Saldo Deposit Kurang',
        message: `Saldo deposit kamu Rp ${walletBalance.toLocaleString('id-ID')}. Minimal saldo Rp ${minBalance.toLocaleString('id-ID')}. Isi saldo di menu Dompet terlebih dahulu.`,
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    const { error } = await supabase
      .from('orders')
      .update({ driver_id: driver.id, status: 'driver_assigned' })
      .eq('id', order.id)
      .eq('status', 'finding_driver');

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengambil Order',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      if (!driver.is_online) {
        await supabase.from('drivers').update({ is_online: true }).eq('id', driver.id);
      }
      router.push('/driver/active');
    }
  };

  return (
    <div className="space-y-4">
      <DriverStatusSummary
        loading={loading}
        walletBalance={walletBalance}
        minBalance={minBalance}
        isBalanceSufficient={isBalanceSufficient}
        availableCount={availableOrders.length}
        activeCount={activeCount}
        totalEarnings={totalEarnings}
        completedCount={completedCount}
      />

      {loading ? (
        <div className="py-10">
          <AnterinLoader transparent message="Memuat radar orderan..." />
        </div>
      ) : (
        <AvailableOrdersRadar
          orders={availableOrders}
          driver={driver}
          isBalanceSufficient={isBalanceSufficient}
          onTakeOrder={takeOrder}
        />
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