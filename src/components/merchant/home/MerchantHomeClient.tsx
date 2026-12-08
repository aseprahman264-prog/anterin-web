'use client';

import { useCallback, useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import AnterinLoader from '@/components/ui/AnterinLoader';
import MerchantStatusSummary from './MerchantStatusSummary';
import MerchantIncomingOrders, { MerchantHomeOrder } from './MerchantIncomingOrders';

export default function MerchantHomeClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState<string | null>(null);
  const [orders, setOrders] = useState<MerchantHomeOrder[]>([]);
  const [productsCount, setProductsCount] = useState(0);
  const [acceptingId, setAcceptingId] = useState<string | null>(null);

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

      const { data: mData } = await supabase
        .from('merchants')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (!mData) {
        setLoading(false);
        return;
      }

      setMerchantId(mData.id);

      const [ordersSettled, productsSettled] = await Promise.allSettled([
        supabase
          .from('orders')
          .select(
            'id, status, payment_method, subtotal_amount, subtotal, created_at, profiles(full_name), order_items(quantity, unit_price, products(id, name, image_url))'
          )
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false }),
        supabase
          .from('products')
          .select('id', { count: 'exact', head: true })
          .eq('merchant_id', mData.id),
      ]);

      if (ordersSettled.status === 'fulfilled' && ordersSettled.value.data) {
        setOrders(ordersSettled.value.data as unknown as MerchantHomeOrder[]);
      }
      if (productsSettled.status === 'fulfilled') {
        setProductsCount(productsSettled.value.count ?? 0);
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

  useEffect(() => {
    if (!merchantId) return;
    const channel = supabase
      .channel(`merchant-home-feed-${merchantId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchantId}`,
        },
        () => {
          void fetchHomeData();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchantId, fetchHomeData]);

  const handleAcceptOrder = async (order: MerchantHomeOrder) => {
    if (acceptingId) return;
    setAcceptingId(order.id);

    const { error } = await supabase
      .from('orders')
      .update({ status: 'finding_driver' })
      .eq('id', order.id)
      .eq('status', 'pending_merchant');

    setAcceptingId(null);

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menerima Pesanan',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Pesanan Diterima!',
        message: 'Sistem sedang mencarikan kurir ANTERiN terdekat untuk menjemput pesanan ini.',
        confirmText: 'Siap, Mantap!',
        onConfirm: closeModal,
      });
      void fetchHomeData();
    }
  };

  const pendingCount = orders.filter((o) => o.status === 'pending_merchant').length;
  const activeCount = orders.filter((o) =>
    ['finding_driver', 'driver_assigned', 'picked_up', 'delivering'].includes(o.status)
  ).length;
  const completedOrders = orders.filter((o) => o.status === 'completed');
  const completedCount = completedOrders.length;

  const totalRevenue = completedOrders.reduce(
    (sum, o) => sum + (o.subtotal_amount ?? o.subtotal ?? 0),
    0
  );

  const todayDateStr = new Date().toDateString();
  const todayRevenue = completedOrders
    .filter((o) => new Date(o.created_at).toDateString() === todayDateStr)
    .reduce((sum, o) => sum + (o.subtotal_amount ?? o.subtotal ?? 0), 0);

  return (
    <div className="space-y-4">
      <MerchantStatusSummary
        loading={loading}
        totalRevenue={totalRevenue}
        todayRevenue={todayRevenue}
        completedCount={completedCount}
        productsCount={productsCount}
        pendingCount={pendingCount}
        activeCount={activeCount}
      />

      {loading ? (
        <div className="py-10">
          <AnterinLoader transparent message="Memuat antrean toko..." />
        </div>
      ) : (
        <MerchantIncomingOrders
          orders={orders}
          acceptingId={acceptingId}
          onAcceptOrder={handleAcceptOrder}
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