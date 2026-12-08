'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import PerformanceScoreHeader from './PerformanceScoreHeader';
import PerformanceMetricsGrid from './PerformanceMetricsGrid';
import CustomerReviewsList, { DriverReviewItem } from './CustomerReviewsList';

interface PerformanceSnapshot {
  rating: number;
  completedCount: number;
  cancelledCount: number;
  completionRate: number;
  fiveStarCount: number;
  reviews: DriverReviewItem[];
}

async function fetchDriverPerformance(): Promise<PerformanceSnapshot | null> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const [driverRes, ordersRes] = await Promise.all([
    supabase.from('drivers').select('rating').eq('id', user.id).single(),
    supabase
      .from('orders')
      .select('*')
      .eq('driver_id', user.id)
      .order('created_at', { ascending: false })
      .limit(100),
  ]);

  const rows = (ordersRes.data as Record<string, unknown>[]) || [];

  const completed = rows.filter((r) =>
    ['completed', 'delivered'].includes(String(r.status || ''))
  );
  const cancelled = rows.filter((r) =>
    ['cancelled', 'canceled'].includes(String(r.status || ''))
  );

  const totalHandled = completed.length + cancelled.length;
  const completionRate =
    totalHandled > 0 ? Math.round((completed.length / totalHandled) * 100) : 100;

  const ratedOrders = completed.filter((r) => Number(r.driver_rating ?? r.rating ?? 0) > 0);
  const fiveStarCount = ratedOrders.filter(
    (r) => Number(r.driver_rating ?? r.rating ?? 0) === 5
  ).length;

  const calculatedAvg =
    ratedOrders.length > 0
      ? ratedOrders.reduce((acc, r) => acc + Number(r.driver_rating ?? r.rating ?? 5), 0) /
        ratedOrders.length
      : Number(driverRes.data?.rating || 5.0);

  const reviews: DriverReviewItem[] = ratedOrders
    .filter((r) => String(r.driver_review ?? r.review_comment ?? '').trim().length > 0)
    .slice(0, 15)
    .map((r) => {
      const rawId = String(r.id || '');
      return {
        id: rawId,
        orderCode: String(r.order_code || rawId.slice(0, 8).toUpperCase()),
        rating: Number(r.driver_rating ?? r.rating ?? 5),
        comment: String(r.driver_review ?? r.review_comment ?? ''),
        createdAt: String(r.updated_at || r.created_at),
      };
    });

  return {
    rating: calculatedAvg,
    completedCount: completed.length,
    cancelledCount: cancelled.length,
    completionRate,
    fiveStarCount,
    reviews,
  };
}

export default function DriverPerformanceClient() {
  const [loading, setLoading] = useState(true);
  const [data, setData] = useState<PerformanceSnapshot>({
    rating: 5.0,
    completedCount: 0,
    cancelledCount: 0,
    completionRate: 100,
    fiveStarCount: 0,
    reviews: [],
  });

  useEffect(() => {
    let isMounted = true;

    const load = async () => {
      const snap = await fetchDriverPerformance();
      if (!isMounted) return;
      if (snap) setData(snap);
      setLoading(false);
    };

    void load();

    return () => {
      isMounted = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="fixed inset-0 z-50 bg-white flex items-center justify-center">
        <AnterinLoader message="Memuat statistik performa..." />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      <PerformanceScoreHeader
        rating={data.rating}
        totalReviews={data.reviews.length}
        completionRate={data.completionRate}
      />

      <PerformanceMetricsGrid
        completedCount={data.completedCount}
        cancelledCount={data.cancelledCount}
        completionRate={data.completionRate}
        fiveStarCount={data.fiveStarCount}
      />

      <CustomerReviewsList reviews={data.reviews} />
    </div>
  );
}