'use client';

import { useCallback, useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import AnterinLoader from '@/components/ui/AnterinLoader';
import MerchantDashboardCharts, { DailySalesPoint } from './MerchantDashboardCharts';
import MerchantStatusSummary from './MerchantStatusSummary';
import MerchantIncomingOrders, {
  MerchantHomeOrder,
  TopSellingProduct,
} from './MerchantIncomingOrders';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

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
  const completedOrders = useMemo(
    () => orders.filter((o) => o.status === 'completed'),
    [orders]
  );

  const totalRevenue = useMemo(
    () =>
      completedOrders.reduce(
        (sum, o) => sum + (o.subtotal_amount ?? o.subtotal ?? 0),
        0
      ),
    [completedOrders]
  );

  const { todayRevenue, yesterdayRevenue, todayOrdersCount, todayItemsSold, dailySales } =
    useMemo(() => {
      const now = new Date();
      const todayKey = now.toDateString();

      const yesterdayDate = new Date(now);
      yesterdayDate.setDate(now.getDate() - 1);
      const yesterdayKey = yesterdayDate.toDateString();

      let todayRev = 0;
      let yesterdayRev = 0;
      let todayOrd = 0;
      let todaySold = 0;

      completedOrders.forEach((o) => {
        const dKey = new Date(o.created_at).toDateString();
        const amount = o.subtotal_amount ?? o.subtotal ?? 0;
        if (dKey === todayKey) {
          todayRev += amount;
          todayOrd += 1;
          todaySold +=
            o.order_items?.reduce((acc, item) => acc + (item.quantity || 0), 0) ?? 0;
        } else if (dKey === yesterdayKey) {
          yesterdayRev += amount;
        }
      });

      // Data grafik 7 hari terakhir
      const points: DailySalesPoint[] = [];
      for (let i = 6; i >= 0; i -= 1) {
        const d = new Date(now);
        d.setDate(now.getDate() - i);
        const key = d.toDateString();
        const sumForDay = completedOrders
          .filter((o) => new Date(o.created_at).toDateString() === key)
          .reduce((sum, o) => sum + (o.subtotal_amount ?? o.subtotal ?? 0), 0);

        points.push({
          label: DAY_NAMES[d.getDay()],
          dateKey: key,
          total: sumForDay,
        });
      }

      return {
        todayRevenue: todayRev,
        yesterdayRevenue: yesterdayRev,
        todayOrdersCount: todayOrd,
        todayItemsSold: todaySold,
        dailySales: points,
      };
    }, [completedOrders]);

  // Agregasi Menu Terlaris dari order selesai
  const topProducts = useMemo<TopSellingProduct[]>(() => {
    const map = new Map<string, TopSellingProduct>();
    completedOrders.forEach((o) => {
      o.order_items?.forEach((item) => {
        const prodId = item.products?.id || item.products?.name || 'unknown';
        const prodName = item.products?.name || 'Menu Toko';
        const qty = item.quantity || 1;
        const rev = (item.unit_price || 0) * qty;

        const existing = map.get(prodId);
        if (existing) {
          existing.soldCount += qty;
          existing.revenue += rev;
        } else {
          map.set(prodId, {
            id: prodId,
            name: prodName,
            imageUrl: item.products?.image_url,
            soldCount: qty,
            revenue: rev,
          });
        }
      });
    });

    return Array.from(map.values()).sort((a, b) => b.soldCount - a.soldCount);
  }, [completedOrders]);

  return (
    <div className="space-y-3.5 pb-6">
      <MerchantDashboardCharts
        loading={loading}
        todayRevenue={todayRevenue}
        yesterdayRevenue={yesterdayRevenue}
        totalRevenue={totalRevenue}
        dailySales={dailySales}
        hideBalance={false}
      />

      <MerchantStatusSummary
        loading={loading}
        totalRevenue={totalRevenue}
        todayRevenue={todayRevenue}
        completedCount={completedOrders.length}
        productsCount={productsCount}
        pendingCount={pendingCount}
        activeCount={activeCount}
        todayOrdersCount={todayOrdersCount}
        todayItemsSold={todayItemsSold}
      />

      {loading ? (
        <div className="py-8">
          <AnterinLoader transparent message="Memuat dashboard toko..." />
        </div>
      ) : (
        <MerchantIncomingOrders
          orders={orders}
          topProducts={topProducts}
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