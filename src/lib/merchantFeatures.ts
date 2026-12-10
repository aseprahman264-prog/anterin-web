import { supabase } from '@/lib/supabase';

export type MerchantFeatureKey =
  | 'bundles'
  | 'showcase'
  | 'expenses'
  | 'staff'
  | 'customers'
  | 'promos';

export interface MerchantFeatureFlag {
  feature_key: MerchantFeatureKey;
  label: string;
  description: string | null;
  route_path: string;
  is_enabled: boolean;
  disabled_reason: string | null;
  updated_at: string;
}

export async function fetchMerchantFeatureFlags(): Promise<
  Record<string, MerchantFeatureFlag>
> {
  const { data, error } = await supabase
    .from('merchant_feature_flags')
    .select('*')
    .order('label', { ascending: true });

  if (error || !Array.isArray(data)) return {};

  return data.reduce((acc, row) => {
    acc[row.feature_key] = row as MerchantFeatureFlag;
    return acc;
  }, {} as Record<string, MerchantFeatureFlag>);
}