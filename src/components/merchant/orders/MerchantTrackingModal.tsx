'use client';

import { useEffect } from 'react';
import { X } from 'lucide-react';
import { supabase } from '@/lib/supabase';
import LiveDeliveryMap from '@/components/customer/orders/LiveDeliveryMap';
import { MerchantInfo, MerchantOrder, getStatusStyle } from './orderTypes';

interface MerchantTrackingModalProps {
  order: MerchantOrder | null;
  merchant: MerchantInfo | null;
  onClose: () => void;
  onDriverLocationUpdate: (orderId: string, lat: number, lng: number) => void;
}

export default function MerchantTrackingModal({
  order,
  merchant,
  onClose,
  onDriverLocationUpdate,
}: MerchantTrackingModalProps) {
  useEffect(() => {
    if (!order?.driver_id) return;

    const driverChannel = supabase
      .channel(`merchant-track-driver-${order.driver_id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'drivers',
          filter: `id=eq.${order.driver_id}`,
        },
        (payload) => {
          onDriverLocationUpdate(
            order.id,
            payload.new.current_lat,
            payload.new.current_lng
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(driverChannel);
    };
  }, [order?.id, order?.driver_id, onDriverLocationUpdate]);

  if (!order) return null;

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-zinc-950/55 backdrop-blur-2xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-lg rounded-t-3xl sm:rounded-2xl border border-zinc-200 shadow-xl overflow-hidden"
      >
        <div className="px-4 py-3.5 bg-white border-b border-zinc-200 flex items-center justify-between gap-2">
          <div className="min-w-0">
            <h3 className="text-sm font-extrabold text-zinc-900 truncate">
              Lacak Pengantaran Kurir
            </h3>
            <p className="text-[11px] text-zinc-500 truncate">
              Pembeli: {order.profiles?.full_name || 'Pelanggan'} • #{order.id.slice(0, 8).toUpperCase()}
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center cursor-pointer shrink-0"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <LiveDeliveryMap
          merchantName={merchant?.store_name || 'Toko Kamu'}
          merchantLat={merchant?.latitude ?? undefined}
          merchantLng={merchant?.longitude ?? undefined}
          customerLat={order.delivery_lat ?? undefined}
          customerLng={order.delivery_lng ?? undefined}
          driverLat={order.drivers?.current_lat ?? undefined}
          driverLng={order.drivers?.current_lng ?? undefined}
          status={order.status}
        />

        <div className="p-3.5 bg-zinc-50 border-t border-zinc-200/80 text-xs flex items-center justify-between gap-2">
          <span className="font-semibold text-zinc-700 truncate">
            Tujuan: {order.delivery_address}
          </span>
          <span
            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border shrink-0 ${
              getStatusStyle(order.status).badge
            }`}
          >
            {getStatusStyle(order.status).label}
          </span>
        </div>
      </div>
    </div>
  );
}