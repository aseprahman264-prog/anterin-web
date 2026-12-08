'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import ActiveDeliveryCard from '@/components/driver/active/ActiveDeliveryCard';
import AnterinLoader from '@/components/ui/AnterinLoader';
import { ArrowLeft, Navigation } from 'lucide-react';

async function loadDriverActiveData() {
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { userId: null, driver: null, orders: [] };
  }

  const [driverRes, ordersRes] = await Promise.all([
    supabase.from('drivers').select('*').eq('id', user.id).maybeSingle(),
    supabase
      .from('orders')
      .select(
        '*, merchants(store_name, address, latitude, longitude, phone), profiles(full_name, phone), order_items(quantity, products(name))'
      )
      .eq('driver_id', user.id)
      .in('status', ['driver_assigned', 'picked_up', 'delivering'])
      .order('created_at', { ascending: false }),
  ]);

  return {
    userId: user.id,
    driver: driverRes.data || null,
    orders: ordersRes.data || [],
  };
}

export default function DriverActiveClient() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [driver, setDriver] = useState<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [myOrders, setMyOrders] = useState<any[]>([]);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  useEffect(() => {
    let active = true;
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    let gpsChannel: any = null;

    loadDriverActiveData().then((res) => {
      if (!active) return;
      setDriver(res.driver);
      setMyOrders(res.orders);
      setLoading(false);

      if (res.userId) {
        gpsChannel = supabase
          .channel(`driver-motor-gps-${res.userId}`)
          .on(
            'postgres_changes',
            {
              event: 'UPDATE',
              schema: 'public',
              table: 'drivers',
              filter: `id=eq.${res.userId}`,
            },
            (payload) => {
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              setDriver((prev: any) =>
                prev
                  ? {
                      ...prev,
                      current_lat: payload.new.current_lat,
                      current_lng: payload.new.current_lng,
                    }
                  : prev
              );
            }
          )
          .subscribe();
      }
    });

    return () => {
      active = false;
      if (gpsChannel) {
        supabase.removeChannel(gpsChannel);
      }
    };
  }, []);

  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const updateOrderStatus = async (order: any, nextStatus: string) => {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any
    const payload: any = { status: nextStatus };
    if (nextStatus === 'completed') payload.payment_status = 'paid';

    const { error } = await supabase.from('orders').update(payload).eq('id', order.id);
    if (!error) {
      const res = await loadDriverActiveData();
      setDriver(res.driver);
      setMyOrders(res.orders);

      if (nextStatus === 'completed') {
        const commission = order.app_commission || 0;
        setModal({
          isOpen: true,
          variant: 'success',
          title: 'Pengantaran Selesai!',
          message:
            order.payment_method?.toLowerCase() === 'cod'
              ? `Order COD selesai. Saldo deposit terpotong Rp ${commission.toLocaleString('id-ID')} untuk komisi aplikasi.`
              : 'Order Transfer selesai. Terima kasih atas pengantaran cepatmu!',
          confirmText: 'Kembali ke Beranda',
          onConfirm: () => {
            closeModal();
            router.push('/driver');
          },
        });
      }
    }
  };

  return (
    <div className="space-y-4">
      <div className="bg-white rounded-2xl px-4 py-3 shadow-sm border border-zinc-200 flex items-center justify-between">
        <Link
          href="/driver"
          className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-800 hover:text-red-600 transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Beranda</span>
        </Link>
        <span className="text-[11px] font-extrabold text-green-600">
          {myOrders.length} Pengantaran
        </span>
      </div>

      {loading ? (
        <div className="py-10">
          <AnterinLoader transparent message="Memuat pengantaran aktif..." />
        </div>
      ) : myOrders.length > 0 ? (
        <ActiveDeliveryCard
          orders={myOrders}
          driver={driver}
          onUpdateStatus={updateOrderStatus}
        />
      ) : (
        <div className="bg-white rounded-3xl p-8 text-center border border-zinc-200 space-y-3">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 text-zinc-500 flex items-center justify-center mx-auto">
            <Navigation className="w-6 h-6" />
          </div>
          <p className="text-sm font-extrabold text-zinc-900">Belum Ada Pengantaran Aktif</p>
          <p className="text-xs text-zinc-500">
            Silakan ambil order baru yang masuk di halaman Beranda.
          </p>
          <Link
            href="/driver"
            className="inline-flex items-center justify-center px-5 py-2.5 rounded-xl bg-red-600 hover:bg-red-700 text-white text-xs font-extrabold transition"
          >
            Cari Order Masuk
          </Link>
        </div>
      )}

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}