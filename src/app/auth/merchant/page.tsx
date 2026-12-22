import { Suspense } from 'react';
import MerchantAuthClient from '@/components/auth/MerchantAuthClient';

export default function MerchantAuthPage() {
  return (
    <Suspense fallback={null}>
      <MerchantAuthClient />
    </Suspense>
  );
}