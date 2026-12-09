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
  cancel_reason?: string | null;
  subtotal_amount?: number | null;
  subtotal?: number | null;
  delivery_fee?: number | null;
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

/** Batas waktu konfirmasi penjual sebelum auto-cancel (5 menit = 300 detik) */
export const MERCHANT_CONFIRM_TIMEOUT_SECONDS = 300;

export const TRACKING_STEPS = [
  {
    key: 'pending_merchant',
    short: 'Konfirmasi',
    icon: Store,
    activeBg: 'bg-amber-500 text-white ring-amber-500/25',
    doneBg: 'bg-amber-50/80 text-amber-700 border-amber-200',
  },
  {
    key: 'finding_driver',
    short: 'Cari Kurir',
    icon: ChefHat,
    activeBg: 'bg-sky-600 text-white ring-sky-500/25',
    doneBg: 'bg-sky-50/80 text-sky-700 border-sky-200',
  },
  {
    key: 'driver_assigned',
    short: 'Kurir ke Toko',
    icon: Bike,
    activeBg: 'bg-cyan-600 text-white ring-cyan-500/25',
    doneBg: 'bg-cyan-50/80 text-cyan-700 border-cyan-200',
  },
  {
    key: 'delivering',
    short: 'Diantar',
    icon: Navigation,
    activeBg: 'bg-teal-600 text-white ring-teal-500/25',
    doneBg: 'bg-teal-50/80 text-teal-700 border-teal-200',
  },
  {
    key: 'completed',
    short: 'Selesai',
    icon: PackageCheck,
    activeBg: 'bg-emerald-600 text-white ring-emerald-500/25',
    doneBg: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
  },
] as const;

export function getStatusStyle(status: string) {
  switch (status) {
    case 'pending_merchant':
      return {
        label: 'Menunggu Konfirmasi Resto',
        badge: 'bg-amber-500 text-white border-amber-500 shadow-2xs',
        iconColor: 'text-white',
        Icon: BellRing,
      };
    case 'finding_driver':
      return {
        label: 'Mencari Kurir',
        badge: 'bg-sky-50/80 text-sky-700 border-sky-200',
        iconColor: 'text-sky-600',
        Icon: Bike,
      };
    case 'driver_assigned':
      return {
        label: 'Kurir Menuju Resto',
        badge: 'bg-cyan-50/80 text-cyan-700 border-cyan-200',
        iconColor: 'text-cyan-600',
        Icon: Bike,
      };
    case 'picked_up':
    case 'delivering':
      return {
        label: 'Pesanan Diantar',
        badge: 'bg-teal-600 text-white border-teal-600 shadow-2xs',
        iconColor: 'text-white',
        Icon: Navigation,
      };
    case 'completed':
      return {
        label: 'Selesai',
        badge: 'bg-emerald-50/80 text-emerald-700 border-emerald-200',
        iconColor: 'text-emerald-600',
        Icon: CheckCircle2,
      };
    case 'cancelled':
      return {
        label: 'Dibatalkan',
        badge: 'bg-rose-50/80 text-rose-700 border-rose-200',
        iconColor: 'text-rose-600',
        Icon: XCircle,
      };
    default:
      return {
        label: status,
        badge: 'bg-zinc-100/80 text-zinc-700 border-zinc-200',
        iconColor: 'text-zinc-600',
        Icon: ShoppingBag,
      };
  }
}