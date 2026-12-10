import { Suspense } from 'react';
import HistoryDetailClient from '@/components/merchant/history/HistoryDetailClient';
import AnterinLoader from '@/components/ui/AnterinLoader';

async function HistoryDetailContent({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <HistoryDetailClient orderId={id} />;
}

export default function MerchantHistoryDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  return (
    <Suspense fallback={<AnterinLoader fullScreen message="Memuat rincian transaksi..." />}>
      <HistoryDetailContent params={params} />
    </Suspense>
  );
}