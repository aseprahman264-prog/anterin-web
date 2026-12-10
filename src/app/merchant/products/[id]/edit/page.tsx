import EditProductFormClient from '@/components/merchant/products/EditProductFormClient';

export default async function EditMerchantProductPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <EditProductFormClient productId={id} />;
}