import MerchantShell from '@/components/merchant/MerchantShell';

export const instant = false;

export default function MerchantLayout({ children }: { children: React.ReactNode }) {
  return <MerchantShell>{children}</MerchantShell>;
}