import ProductDetailClient from '@/components/merchant/products/ProductDetailClient';

export default async function MerchantProductDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <ProductDetailClient productId={id} />;
}