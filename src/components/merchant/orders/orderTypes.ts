import {
  BellRing,
  Bike,
  Navigation,
  CheckCircle2,
  XCircle,
  ShoppingBag,
  Store,
  ChefHat,
  PackageCheck,
} from 'lucide-react';

export interface OrderItemDetail {
  quantity: number;
  unit_price?: number;
  products?: {
    name?: string | null;
  } | null;
}

export interface DriverProfileInfo {
  full_name?: string | null;
  phone?: string | null;
  avatar_url?: string | null;
}

export interface OrderDriverInfo {
  id: string;
  vehicle_type?: string | null;
  plate_number?: string | null;
  photo_url?: string | null;
  current_lat?: number | null;
  current_lng?: number | null;
  profiles?: DriverProfileInfo | null;
}

export interface MerchantOrder {
  id: string;
  status: string;
  payment_method?: string | null;
  created_at: string;
  delivery_address?: string | null;
  delivery_lat?: number | null;
  delivery_lng?: number | null;
  notes?: string | null;
  subtotal_amount?: number | null;
  subtotal?: number | null;
  total_amount?: number | null;
  driver_id?: string | null;
  profiles?: {
    full_name?: string | null;
    phone?: string | null;
  } | null;
  drivers?: OrderDriverInfo | null;
  order_items?: OrderItemDetail[] | null;
}

export interface MerchantInfo {
  id: string;
  store_name?: string | null;
  latitude?: number | null;
  longitude?: number | null;
}

export type OrderFilterType = 'all' | 'pending' | 'delivering' | 'completed';

export const TRACKING_STEPS = [
  { key: 'pending_merchant', short: 'Baru', icon: Store },
  { key: 'finding_driver', short: 'Cari Kurir', icon: ChefHat },
  { key: 'driver_assigned', short: 'Ke Toko', icon: Bike },
  { key: 'delivering', short: 'Diantar', icon: Navigation },
  { key: 'completed', short: 'Selesai', icon: PackageCheck },
] as const;

export function getStatusStyle(status: string) {
  switch (status) {
    case 'pending_merchant':
      return {
        label: 'Pesanan Baru',
        badge: 'bg-amber-50 text-amber-800 border-amber-200',
        dot: 'bg-amber-500',
        Icon: BellRing,
      };
    case 'finding_driver':
      return {
        label: 'Mencari Kurir',
        badge: 'bg-sky-50 text-sky-800 border-sky-200',
        dot: 'bg-sky-500',
        Icon: Bike,
      };
    case 'driver_assigned':
      return {
        label: 'Kurir Menuju Toko',
        badge: 'bg-indigo-50 text-indigo-800 border-indigo-200',
        dot: 'bg-indigo-500',
        Icon: Bike,
      };
    case 'picked_up':
    case 'delivering':
      return {
        label: 'Sedang Diantar',
        badge: 'bg-emerald-50 text-emerald-800 border-emerald-200',
        dot: 'bg-emerald-500',
        Icon: Navigation,
      };
    case 'completed':
      return {
        label: 'Selesai',
        badge: 'bg-zinc-100 text-zinc-700 border-zinc-200',
        dot: 'bg-emerald-600',
        Icon: CheckCircle2,
      };
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        badge: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500',
        Icon: XCircle,
      };
    default:
      return {
        label: status,
        badge: 'bg-zinc-100 text-zinc-700 border-zinc-200',
        dot: 'bg-zinc-400',
        Icon: ShoppingBag,
      };
  }
}