/* eslint-disable @next/next/no-img-element */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  MerchantInfo,
  MerchantOrder,
  OrderFilterType,
} from './orderTypes';
import MerchantOrderStats from './MerchantOrderStats';
import MerchantOrderCard from './MerchantOrderCard';
import MerchantTrackingModal from './MerchantTrackingModal';

function playIncomingOrderChime() {
  if (typeof window === 'undefined') return;
  try {
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext })
        .webkitAudioContext;
    if (!AudioCtx) return;

    const ctx = new AudioCtx();
    const notes = [587.33, 880]; // D5 -> A5
    notes.forEach((freq, idx) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, ctx.currentTime + idx * 0.16);
      gain.gain.setValueAtTime(0.18, ctx.currentTime + idx * 0.16);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + idx * 0.16 + 0.35);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(ctx.currentTime + idx * 0.16);
      osc.stop(ctx.currentTime + idx * 0.16 + 0.36);
    });
  } catch {
    // Abaikan jika browser memblokir autoplay audio sebelum interaksi pengguna
  }
}

export default function MerchantOrdersClient() {
  const [merchant, setMerchant] = useState<MerchantInfo | null>(null);
  const [orders, setOrders] = useState<MerchantOrder[]>([]);
  const [filter, setFilter] = useState<OrderFilterType>('all');
  const [loading, setLoading] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [trackingOrderId, setTrackingOrderId] = useState<string | null>(null);
  const soundEnabledRef = useRef(true);

  useEffect(() => {
    soundEnabledRef.current = soundEnabled;
  }, [soundEnabled]);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    cancelText?: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'OK',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const fetchOrdersData = useCallback(async (showSpinner: boolean) => {
    if (showSpinner) {
      setLoading(true);
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      setLoading(false);
      return;
    }

    const { data: mData } = await supabase
      .from('merchants')
      .select('id, store_name, latitude, longitude')
      .eq('owner_id', user.id)
      .single();

    if (mData) {
      setMerchant(mData);
      const { data: oData } = await supabase
        .from('orders')
        .select(
          `
          *,
          profiles(full_name, phone),
          drivers(
            id,
            vehicle_type,
            plate_number,
            photo_url,
            current_lat,
            current_lng,
            profiles(full_name, phone, avatar_url)
          ),
          order_items(quantity, unit_price, products(name))
        `
        )
        .eq('merchant_id', mData.id)
        .order('created_at', { ascending: false });

      if (oData) {
        setOrders(oData as MerchantOrder[]);
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    const runInitialLoad = async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!active) return;

      if (!user) {
        setLoading(false);
        return;
      }

      const { data: mData } = await supabase
        .from('merchants')
        .select('id, store_name, latitude, longitude')
        .eq('owner_id', user.id)
        .single();

      if (!active) return;

      if (mData) {
        setMerchant(mData);
        const { data: oData } = await supabase
          .from('orders')
          .select(
            `
            *,
            profiles(full_name, phone),
            drivers(
              id,
              vehicle_type,
              plate_number,
              photo_url,
              current_lat,
              current_lng,
              profiles(full_name, phone, avatar_url)
            ),
            order_items(quantity, unit_price, products(name))
          `
          )
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false });

        if (active && oData) {
          setOrders(oData as MerchantOrder[]);
        }
      }

      if (active) {
        setLoading(false);
      }
    };

    void runInitialLoad();

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    if (!merchant?.id) return;

    const channel = supabase
      .channel(`merchant-orders-${merchant.id}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'orders',
          filter: `merchant_id=eq.${merchant.id}`,
        },
        (payload) => {
          const newStatus = (payload.new as { status?: string } | null)?.status;
          if (
            payload.eventType === 'INSERT' &&
            newStatus === 'pending_merchant' &&
            soundEnabledRef.current
          ) {
            playIncomingOrderChime();
          }
          void fetchOrdersData(false);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [merchant?.id, fetchOrdersData]);

  const handleDriverLocationUpdate = useCallback(
    (orderId: string, lat: number, lng: number) => {
      setOrders((prev) =>
        prev.map((item) =>
          item.id === orderId && item.drivers
            ? {
                ...item,
                drivers: {
                  ...item.drivers,
                  current_lat: lat,
                  current_lng: lng,
                },
              }
            : item
        )
      );
    },
    []
  );

  // Tahap 2 -> Tahap 3: Penjual konfirmasi pesanan & memicu Auto-Dispatch pencarian kurir
  const acceptOrder = async (orderId: string) => {
    await supabase
      .from('orders')
      .update({
        status: 'finding_driver',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .eq('status', 'pending_merchant');

    void fetchOrdersData(false);
  };

  // Memicu ulang timestamp agar radar kurir online terdekat kembali memprioritaskan order ini
  const retryDispatchDriver = async (orderId: string) => {
    await supabase
      .from('orders')
      .update({
        status: 'finding_driver',
        updated_at: new Date().toISOString(),
      })
      .eq('id', orderId)
      .eq('status', 'finding_driver');

    void fetchOrdersData(false);
  };

  // Auto-Cancel jika timer konfirmasi 5 menit habis
  const handleAutoExpireOrder = useCallback(
    async (orderId: string) => {
      await supabase
        .from('orders')
        .update({
          status: 'cancelled',
          cancel_reason: 'Batas waktu konfirmasi resto (5 menit) telah habis',
        })
        .eq('id', orderId)
        .eq('status', 'pending_merchant');

      void fetchOrdersData(false);
    },
    [fetchOrdersData]
  );

  const rejectOrder = (orderId: string) => {
    setModal({
      isOpen: true,
      variant: 'danger',
      title: 'Tolak Pesanan Ini?',
      message:
        'Pesanan akan dibatalkan. Jika pembayaran non-tunai, dana pembeli otomatis dikembalikan ke saldo pembeli.',
      confirmText: 'Ya, Tolak Pesanan',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            cancel_reason: 'Pesanan ditolak oleh pihak penjual',
          })
          .eq('id', orderId)
          .eq('status', 'pending_merchant');
        void fetchOrdersData(false);
      },
    });
  };

  const pendingCount = orders.filter((o) => o.status === 'pending_merchant').length;
  const findingCount = orders.filter((o) => o.status === 'finding_driver').length;
  const deliveringCount = orders.filter((o) =>
    ['driver_assigned', 'picked_up', 'delivering'].includes(o.status)
  ).length;
  const completedCount = orders.filter((o) => o.status === 'completed').length;

  const completedRevenue = orders
    .filter((o) => o.status === 'completed')
    .reduce((sum, o) => {
      const menuTotal = o.subtotal_amount ?? o.subtotal ?? 0;
      return sum + menuTotal;
    }, 0);

  const filteredOrders = orders.filter((o) => {
    if (filter === 'pending') return o.status === 'pending_merchant';
    if (filter === 'delivering')
      return ['finding_driver', 'driver_assigned', 'picked_up', 'delivering'].includes(o.status);
    if (filter === 'completed') return o.status === 'completed';
    return true;
  });

  const activeTrackingOrder =
    trackingOrderId ? orders.find((o) => o.id === trackingOrderId) || null : null;

  return (
    <div className="space-y-4">
      <MerchantOrderStats
        loading={loading}
        filter={filter}
        onFilterChange={setFilter}
        onRefresh={() => void fetchOrdersData(true)}
        soundEnabled={soundEnabled}
        onToggleSound={() => setSoundEnabled((prev) => !prev)}
        totalCount={orders.length}
        pendingCount={pendingCount}
        findingCount={findingCount}
        deliveringCount={deliveringCount}
        completedCount={completedCount}
        completedRevenue={completedRevenue}
      />

      {filteredOrders.length === 0 ? (
        <div className="bg-white p-8 sm:p-10 rounded-3xl border border-zinc-200/85 text-center flex flex-col items-center justify-center space-y-4 shadow-2xs">
          <div className="w-32 h-32 flex items-center justify-center">
            <img
              src="/images/empty-orders.png"
              alt="Tidak ada pesanan pada filter ini"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1 max-w-xs">
            <p className="text-sm sm:text-base font-black text-[#1F1F1F]">
              Tidak ada pesanan pada filter ini
            </p>
            <p className="text-xs text-zinc-500 font-medium leading-relaxed">
              Pesanan baru dari pelanggan akan muncul otomatis di sini dengan notifikasi suara.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredOrders.map((order) => (
            <MerchantOrderCard
              key={order.id}
              order={order}
              onAccept={acceptOrder}
              onReject={rejectOrder}
              onAutoExpire={handleAutoExpireOrder}
              onRetryDispatch={retryDispatchDriver}
              onTrack={(item) => setTrackingOrderId(item.id)}
            />
          ))}
        </div>
      )}

      <MerchantTrackingModal
        order={activeTrackingOrder}
        merchant={merchant}
        onClose={() => setTrackingOrderId(null)}
        onDriverLocationUpdate={handleDriverLocationUpdate}
      />

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}