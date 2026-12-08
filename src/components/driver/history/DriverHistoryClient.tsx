'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import HistorySummaryCard, { HistoryFilterPeriod } from './HistorySummaryCard';
import HistoryOrderCard, { CompletedOrderItem } from './HistoryOrderCard';
import HistoryEmptyState from './HistoryEmptyState';

async function fetchCompletedOrders(): Promise<CompletedOrderItem[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const { data } = await supabase
    .from('orders')
    .select('*, merchants(store_name), profiles(full_name)')
    .eq('driver_id', user.id)
    .eq('status', 'completed')
    .order('created_at', { ascending: false });

  return (data as CompletedOrderItem[]) || [];
}

export default function DriverHistoryClient() {
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState<CompletedOrderItem[]>([]);
  const [period, setPeriod] = useState<HistoryFilterPeriod>('all');

  useEffect(() => {
    let isMounted = true;

    const initHistory = async () => {
      const data = await fetchCompletedOrders();
      if (!isMounted) return;

      setOrders(data);
      setLoading(false);
    };

    void initHistory();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (period === 'all') return orders;

    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;

    return orders.filter((order) => {
      const createdTime = new Date(order.created_at).getTime();
      if (period === 'today') return createdTime >= startOfToday;
      return createdTime >= sevenDaysAgo;
    });
  }, [orders, period]);

  const totalOngkir = useMemo(
    () => filteredOrders.reduce((sum, o) => sum + (o.delivery_fee || 0), 0),
    [filteredOrders]
  );

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat riwayat pengantaran..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <HistorySummaryCard
        totalOrders={filteredOrders.length}
        totalOngkir={totalOngkir}
        period={period}
        onPeriodChange={setPeriod}
      />

      {filteredOrders.length === 0 ? (
        <HistoryEmptyState isFiltered={period !== 'all' && orders.length > 0} />
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <HistoryOrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}