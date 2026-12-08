'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import EarningsSummaryHeader, { EarningsPeriod } from './EarningsSummaryHeader';
import EarningsDailyChart, { DailyEarningPoint } from './EarningsDailyChart';
import EarningsTransactionList, { EarningOrderItem } from './EarningsTransactionList';

const DAY_NAMES = ['Min', 'Sen', 'Sel', 'Rab', 'Kam', 'Jum', 'Sab'];

async function fetchCompletedDriverOrders(): Promise<EarningOrderItem[]> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return [];

  const thirtyDaysAgo = new Date();
  thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

  const { data } = await supabase
    .from('orders')
    .select('*')
    .eq('driver_id', user.id)
    .in('status', ['completed', 'delivered'])
    .gte('created_at', thirtyDaysAgo.toISOString())
    .order('created_at', { ascending: false });

  if (!data) return [];

  return data.map((row: Record<string, unknown>) => {
    const gross = Number(row.delivery_fee ?? row.shipping_fee ?? row.total_amount ?? 0);
    const fee = Number(row.platform_fee ?? row.admin_fee ?? 0);
    const net = Number(row.driver_earning ?? Math.max(0, gross - fee));
    const rawId = String(row.id || '');

    return {
      id: rawId,
      orderCode: String(row.order_code || rawId.slice(0, 8).toUpperCase()),
      serviceType: String(row.service_type || row.order_type || 'ANTERiN'),
      grossFee: gross,
      platformFee: fee,
      netEarning: net,
      completedAt: String(row.updated_at || row.created_at),
    };
  });
}

export default function DriverEarningsClient() {
  const [loading, setLoading] = useState(true);
  const [period, setPeriod] = useState<EarningsPeriod>('today');
  const [orders, setOrders] = useState<EarningOrderItem[]>([]);

  useEffect(() => {
    let isMounted = true;

    const loadOrders = async () => {
      const items = await fetchCompletedDriverOrders();
      if (!isMounted) return;
      setOrders(items);
      setLoading(false);
    };

    void loadOrders();

    return () => {
      isMounted = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    const now = new Date();
    const startOfToday = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const sevenDaysAgo = startOfToday - 6 * 24 * 60 * 60 * 1000;
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1).getTime();

    return orders.filter((item) => {
      const ts = new Date(item.completedAt).getTime();
      if (period === 'today') return ts >= startOfToday;
      if (period === 'week') return ts >= sevenDaysAgo;
      return ts >= startOfMonth;
    });
  }, [orders, period]);

  const dailyChartData = useMemo<DailyEarningPoint[]>(() => {
    const points: DailyEarningPoint[] = [];
    const now = new Date();

    for (let i = 6; i >= 0; i--) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() - i);
      const key = `${d.getFullYear()}-${d.getMonth()}-${d.getDate()}`;
      const matched = orders.filter((o) => {
        const od = new Date(o.completedAt);
        return `${od.getFullYear()}-${od.getMonth()}-${od.getDate()}` === key;
      });

      points.push({
        dateKey: key,
        label: DAY_NAMES[d.getDay()],
        amount: matched.reduce((sum, item) => sum + item.netEarning, 0),
        count: matched.length,
      });
    }

    return points;
  }, [orders]);

  const totalNet = filteredOrders.reduce((acc, item) => acc + item.netEarning, 0);
  const totalOrders = filteredOrders.length;
  const avgPerOrder = totalOrders > 0 ? Math.round(totalNet / totalOrders) : 0;

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Menghitung rincian pendapatan..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <EarningsSummaryHeader
        period={period}
        setPeriod={setPeriod}
        totalNet={totalNet}
        totalOrders={totalOrders}
        avgPerOrder={avgPerOrder}
      />

      <EarningsDailyChart days={dailyChartData} />

      <EarningsTransactionList items={filteredOrders} />
    </div>
  );
}