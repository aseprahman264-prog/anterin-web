'use client';

import { Suspense, useCallback, useEffect, useRef, useState } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import LiveDeliveryMap from '@/components/customer/orders/LiveDeliveryMap';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  Store,
  Bike,
  Phone,
  MessageCircle,
  CheckCircle2,
  Clock,
  Loader2,
  MapPin,
  Receipt,
  Star,
  Send,
  XCircle,
  Utensils,
  ShieldCheck,
  ChefHat,
  Navigation,
  PackageCheck,
  Route,
  Timer,
  CalendarClock,
} from 'lucide-react';

interface OrderDetailItem {
  id: string;
  product_id: string;
  quantity: number;
  unit_price: number;
  products?: {
    id: string;
    name: string;
    image_url?: string | null;
  } | null;
}

interface OrderDetailData {
  id: string;
  customer_id: string;
  driver_id?: string | null;
  status: string;
  cancel_reason?: string | null;
  created_at: string;
  delivery_address: string;
  delivery_lat?: number | null;
  delivery_lng?: number | null;
  subtotal_amount?: number | null;
  subtotal?: number | null;
  delivery_fee?: number | null;
  total_amount: number;
  payment_method?: string | null;
  merchants?: {
    id: string;
    store_name: string;
    address?: string | null;
    phone?: string | null;
    logo_url?: string | null;
    latitude?: number | null;
    longitude?: number | null;
  } | null;
  drivers?: {
    id: string;
    vehicle_type?: string | null;
    plate_number?: string | null;
    photo_url?: string | null;
    current_lat?: number | null;
    current_lng?: number | null;
    profiles?: {
      full_name?: string | null;
      phone?: string | null;
      avatar_url?: string | null;
    } | null;
  } | null;
  order_items?: OrderDetailItem[];
}

const MERCHANT_CONFIRM_TIMEOUT_SECONDS = 300;

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1.25;
}

function OrderTrackingDetailContent() {
  const params = useParams();
  const router = useRouter();
  const orderId = params?.id as string;

  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<OrderDetailData | null>(null);
  const [reviewedProductIds, setReviewedProductIds] = useState<string[]>([]);
  const [activeReviewItem, setActiveReviewItem] = useState<OrderDetailItem | null>(null);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState('');
  const [submittingReview, setSubmittingReview] = useState(false);
  const [confirmingComplete, setConfirmingComplete] = useState(false);
  const [secondsLeft, setSecondsLeft] = useState<number>(MERCHANT_CONFIRM_TIMEOUT_SECONDS);
  const autoExpireCalledRef = useRef(false);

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

  const loadOrderDetail = useCallback(
    async (silent = false) => {
      if (!silent) setLoading(true);
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user) {
        router.push('/auth');
        return;
      }

      const { data: orderData } = await supabase
        .from('orders')
        .select(
          `
          *,
          merchants(id, store_name, address, phone, logo_url, latitude, longitude),
          drivers(
            id,
            vehicle_type,
            plate_number,
            photo_url,
            current_lat,
            current_lng,
            profiles(full_name, phone, avatar_url)
          ),
          order_items(
            id,
            product_id,
            quantity,
            unit_price,
            products(id, name, image_url)
          )
        `
        )
        .eq('id', orderId)
        .eq('customer_id', user.id)
        .single();

      if (orderData) {
        setOrder(orderData as OrderDetailData);

        const { data: revData } = await supabase
          .from('product_reviews')
          .select('product_id')
          .eq('order_id', orderId)
          .eq('customer_id', user.id);

        if (revData) {
          setReviewedProductIds(
            (revData as { product_id: string }[]).map((r) => r.product_id)
          );
        }
      }

      if (!silent) setLoading(false);
    },
    [orderId, router]
  );

  useEffect(() => {
    if (!orderId) return;
    let isMounted = true;

    const init = async () => {
      if (isMounted) {
        await loadOrderDetail();
      }
    };
    void init();

    return () => {
      isMounted = false;
    };
  }, [orderId, loadOrderDetail]);

  useEffect(() => {
    if (!orderId) return;

    const channel = supabase
      .channel(`tracking-order-${orderId}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'orders',
          filter: `id=eq.${orderId}`,
        },
        () => {
          void loadOrderDetail(true);
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [orderId, loadOrderDetail]);

  useEffect(() => {
    if (!order?.driver_id) return;

    const driverChannel = supabase
      .channel(`tracking-driver-${order.driver_id}`)
      .on(
        'postgres_changes',
        {
          event: 'UPDATE',
          schema: 'public',
          table: 'drivers',
          filter: `id=eq.${order.driver_id}`,
        },
        (payload) => {
          const newLat = (payload.new as { current_lat?: number | null }).current_lat;
          const newLng = (payload.new as { current_lng?: number | null }).current_lng;
          setOrder((prev) =>
            prev
              ? {
                  ...prev,
                  drivers: {
                    ...prev.drivers,
                    id: prev.drivers?.id || order.driver_id || '',
                    current_lat: newLat,
                    current_lng: newLng,
                  },
                }
              : prev
          );
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(driverChannel);
    };
  }, [order?.driver_id]);

  // Timer 5 menit menunggu konfirmasi resto (Tahap 2)
  useEffect(() => {
    if (!order || order.status !== 'pending_merchant') return;

    const tick = async () => {
      const elapsed = Math.floor((Date.now() - new Date(order.created_at).getTime()) / 1000);
      const remaining = Math.max(0, MERCHANT_CONFIRM_TIMEOUT_SECONDS - elapsed);
      setSecondsLeft(remaining);

      if (remaining === 0 && !autoExpireCalledRef.current) {
        autoExpireCalledRef.current = true;
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            cancel_reason: 'Batas waktu konfirmasi resto (5 menit) telah habis',
          })
          .eq('id', order.id)
          .eq('status', 'pending_merchant');
        void loadOrderDetail(true);
      }
    };

    void tick();
    const interval = setInterval(() => {
      void tick();
    }, 1000);

    return () => clearInterval(interval);
  }, [order, loadOrderDetail]);

  const handleConfirmReceived = () => {
    if (!order) return;
    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Konfirmasi Pesanan Diterima?',
      message:
        'Pastikan seluruh pesanan sudah kamu terima dengan baik dari kurir sebelum menyelesaikan transaksi.',
      confirmText: 'Ya, Sudah Diterima',
      cancelText: 'Belum',
      onConfirm: async () => {
        closeModal();
        setConfirmingComplete(true);
        await supabase
          .from('orders')
          .update({
            status: 'completed',
            payment_status: 'paid',
          })
          .eq('id', order.id);
        setConfirmingComplete(false);
        void loadOrderDetail(true);
      },
    });
  };

  const handleCancelOrder = () => {
    if (!order) return;
    const isCod = order.payment_method?.toLowerCase() === 'cod';
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Batalkan Pesanan?',
      message: isCod
        ? 'Pesanan masih menunggu konfirmasi resto. Yakin ingin membatalkannya?'
        : 'Pesanan masih menunggu konfirmasi resto. Dana non-tunai kamu akan otomatis dikembalikan ke saldo.',
      confirmText: 'Ya, Batalkan',
      cancelText: 'Tidak',
      onConfirm: async () => {
        closeModal();
        await supabase
          .from('orders')
          .update({
            status: 'cancelled',
            cancel_reason: 'Dibatalkan oleh pembeli',
          })
          .eq('id', order.id)
          .eq('status', 'pending_merchant');
        void loadOrderDetail(true);
      },
    });
  };

  const handleSubmitReview = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeReviewItem || !order) return;

    setSubmittingReview(true);
    const { error } = await supabase.from('product_reviews').insert({
      product_id: activeReviewItem.product_id,
      order_id: order.id,
      customer_id: order.customer_id,
      rating,
      comment: comment.trim(),
    });
    setSubmittingReview(false);

    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Mengirim Ulasan',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } else {
      setActiveReviewItem(null);
      setComment('');
      setRating(5);
      void loadOrderDetail(true);
      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Terima Kasih atas Ulasanmu!',
        message: 'Rating & komentarmu sangat membantu pembeli lain dan mitra toko.',
        confirmText: 'Mantap',
        onConfirm: closeModal,
      });
    }
  };

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat pelacakan pesanan..." />;
  }

  if (!order) {
    return (
      <div className="min-h-screen bg-anterin-canvas flex flex-col items-center justify-center p-4 text-center space-y-3">
        <p className="text-sm font-extrabold text-[#1F1F1F]">Pesanan tidak ditemukan</p>
        <Link
          href="/orders"
          className="px-4 py-2 rounded-xl bg-[#E60023] text-white text-xs font-extrabold"
        >
          Kembali ke Daftar Pesanan
        </Link>
      </div>
    );
  }

  const steps = [
    { key: 'pending_merchant', label: 'Menunggu Konfirmasi Resto', short: 'Konfirmasi', icon: Store },
    { key: 'finding_driver', label: 'Resto Masak & Cari Kurir', short: 'Cari Kurir', icon: ChefHat },
    { key: 'driver_assigned', label: 'Kurir Menuju ke Resto', short: 'Ke Resto', icon: Bike },
    { key: 'delivering', label: 'Pesanan Sedang Diantar', short: 'Diantar', icon: Navigation },
    { key: 'completed', label: 'Pesanan Selesai Diterima', short: 'Selesai', icon: PackageCheck },
  ];

  const normalizedStatus = order.status === 'picked_up' ? 'delivering' : order.status;
  const currentStepIndex = steps.findIndex((s) => s.key === normalizedStatus);

  const mLat = order.merchants?.latitude;
  const mLng = order.merchants?.longitude;
  const cLat = order.delivery_lat;
  const cLng = order.delivery_lng;
  const dLat = order.drivers?.current_lat;
  const dLng = order.drivers?.current_lng;

  const storeToCustomerKm =
    mLat && mLng && cLat && cLng ? calculateDistanceKm(mLat, mLng, cLat, cLng) : null;

  const driverToCustomerKm =
    dLat && dLng && cLat && cLng ? calculateDistanceKm(dLat, dLng, cLat, cLng) : null;

  const driverProfile = order.drivers?.profiles;
  const driverPhoto = order.drivers?.photo_url || driverProfile?.avatar_url;
  const driverName = driverProfile?.full_name || 'Mitra Kurir ANTERiN';
  const driverPhone = driverProfile?.phone || '';
  const waPhone = driverPhone.replace(/^0/, '62').replace(/[^0-9]/g, '');

  const isCod = order.payment_method?.toLowerCase() === 'cod';
  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const countdownText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  const orderDate = new Date(order.created_at);
  const formattedDateTime = `${orderDate.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  })} • ${orderDate.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  })}`;

  return (
    <div className="min-h-screen bg-anterin-canvas pb-12 animate-page-enter">
      {/* Top Bar Navigasi Putih Bersih */}
      <div className="sticky top-0 z-30 bg-white/95 backdrop-blur-md text-[#1F1F1F] px-4 py-3.5 border-b border-zinc-200/80 shadow-2xs relative">
        <div className="absolute top-0 inset-x-0 h-0.5 bg-gradient-to-r from-[#E60023] via-[#E60023] to-[#2ECC71]" />
        <div className="max-w-2xl mx-auto flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5 min-w-0">
            <Link
              href="/orders"
              className="w-8 h-8 rounded-xl bg-zinc-100 hover:bg-[#FFF5F6] text-[#1F1F1F] hover:text-[#E60023] flex items-center justify-center shrink-0 transition"
            >
              <ArrowLeft className="w-4 h-4" />
            </Link>
            <div className="min-w-0">
              <h1 className="text-sm font-extrabold text-[#1F1F1F] truncate">
                Lacak Pengantaran
              </h1>
              <p className="text-[10px] text-zinc-500 flex items-center gap-1">
                <span>#{order.id.slice(0, 8).toUpperCase()}</span>
                <span>•</span>
                <span>{formattedDateTime}</span>
              </p>
            </div>
          </div>

          <Link
            href="/"
            className="px-3 py-1.5 rounded-xl bg-[#2ECC71] hover:bg-[#27ae60] text-white text-[11px] font-extrabold shrink-0 shadow-2xs transition"
          >
            Pesan Lagi
          </Link>
        </div>
      </div>

      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* KARTU PETA & ANIMASI KURIR JALAN REALTIME */}
        {order.status !== 'cancelled' && (
          <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-sm overflow-hidden">
            <LiveDeliveryMap
              merchantName={order.merchants?.store_name || 'Toko'}
              merchantLat={mLat}
              merchantLng={mLng}
              customerLat={cLat}
              customerLng={cLng}
              driverLat={dLat}
              driverLng={dLng}
              status={order.status}
            />

            {/* Status Headline & Ringkasan Jarak Real-Time di Bawah Peta */}
            <div className="p-4 flex items-center justify-between gap-3 bg-gradient-to-r from-[#FFF5F6] via-white to-emerald-50/80 border-t border-zinc-100">
              <div className="space-y-0.5 min-w-0">
                <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
                  Status Terkini
                </p>
                <p className="text-sm sm:text-base font-extrabold text-[#1F1F1F] truncate">
                  {order.status === 'pending_merchant' && 'Menunggu Konfirmasi Resto...'}
                  {order.status === 'finding_driver' && 'Mencari Kurir Terdekat untukmu...'}
                  {order.status === 'driver_assigned' && 'Kurir Menuju Resto & Pesanan Dimasak'}
                  {(order.status === 'picked_up' || order.status === 'delivering') &&
                    'Pesanan Sedang Diantar ke Lokasimu!'}
                  {order.status === 'completed' && 'Pesanan Telah Tiba & Selesai!'}
                </p>
                {storeToCustomerKm !== null && (
                  <p className="text-[11px] text-zinc-600 flex items-center gap-1 pt-0.5">
                    <Route className="w-3 h-3 text-[#E60023] shrink-0" />
                    <span>
                      Jarak Resto ke Tujuan: <strong>{storeToCustomerKm.toFixed(1)} km</strong>
                      {driverToCustomerKm !== null && order.status !== 'completed' && (
                        <>
                          {' '}
                          • Posisi Kurir: <strong>{driverToCustomerKm.toFixed(1)} km lagi</strong>
                        </>
                      )}
                    </span>
                  </p>
                )}
              </div>

              <div className="w-10 h-10 rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
                {order.status === 'completed' ? (
                  <CheckCircle2 className="w-5 h-5 text-[#2ECC71]" />
                ) : (
                  <Clock className="w-5 h-5 animate-pulse" />
                )}
              </div>
            </div>
          </div>
        )}

        {/* BANNER TIMER KONFIRMASI RESTO (TAHAP 2) */}
        {order.status === 'pending_merchant' && (
          <div className="bg-amber-50 border border-amber-200 p-4 rounded-3xl flex items-center justify-between gap-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <span className="w-9 h-9 rounded-xl bg-amber-500 text-white flex items-center justify-center shrink-0">
                <Timer className="w-4.5 h-4.5" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-extrabold text-amber-950">
                  Menunggu Resto Menerima Pesanan
                </p>
                <p className="text-[11px] text-amber-800">
                  {isCod
                    ? 'Otomatis dibatalkan jika resto tidak merespons.'
                    : 'Dana non-tunai otomatis di-refund jika resto menolak atau waktu habis.'}
                </p>
              </div>
            </div>
            <span className="px-3 py-1.5 rounded-xl bg-amber-500 text-white font-mono text-xs font-black tabular-nums shrink-0">
              {countdownText}
            </span>
          </div>
        )}

        {/* KARTU IDENTITAS KURIR */}
        {order.drivers && (
          <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-[#E60023] flex items-center gap-1">
                <ShieldCheck className="w-3.5 h-3.5" /> Kurir Pengantar Kamu
              </span>
              <span className="px-2.5 py-0.5 rounded-lg bg-[#2ECC71]/15 text-emerald-700 text-xs font-extrabold tracking-wide">
                {order.drivers.plate_number}
              </span>
            </div>

            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3 min-w-0">
                {driverPhoto ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={driverPhoto}
                    alt={driverName}
                    className="w-14 h-14 rounded-2xl object-cover border-2 border-[#E60023]/25 shrink-0"
                  />
                ) : (
                  <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#E60023] to-[#C4001D] text-white flex items-center justify-center font-extrabold text-lg shrink-0">
                    {driverName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <h3 className="font-extrabold text-sm sm:text-base text-[#1F1F1F] truncate">
                    {driverName}
                  </h3>
                  <p className="text-xs font-bold text-zinc-500 capitalize flex items-center gap-1 mt-0.5">
                    <Bike className="w-3.5 h-3.5 text-[#E60023] shrink-0" />
                    <span>
                      Kendaraan: {order.drivers.vehicle_type || 'Motor'} •{' '}
                      <strong className="text-[#1F1F1F]">{order.drivers.plate_number}</strong>
                    </span>
                  </p>
                </div>
              </div>

              {driverPhone && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`https://wa.me/${waPhone}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-10 h-10 rounded-2xl bg-[#2ECC71] hover:bg-[#27ae60] text-white flex items-center justify-center shadow-sm transition"
                    title="Chat WhatsApp Kurir"
                  >
                    <MessageCircle className="w-4 h-4" />
                  </a>
                  <a
                    href={`tel:${driverPhone}`}
                    className="w-10 h-10 rounded-2xl bg-[#E60023] hover:bg-[#C4001D] text-white flex items-center justify-center shadow-sm transition"
                    title="Telepon Kurir"
                  >
                    <Phone className="w-4 h-4" />
                  </a>
                </div>
              )}
            </div>
          </div>
        )}

        {/* TIMELINE PROGRESS STEPPER HORIZONTAL MENYAMPING (5 IKON SEJAJAR) */}
        {order.status === 'cancelled' ? (
          <div className="bg-rose-50 border border-rose-200 p-4 rounded-3xl flex items-start gap-3">
            <XCircle className="w-6 h-6 text-rose-600 shrink-0 mt-0.5" />
            <div>
              <h3 className="text-sm font-extrabold text-rose-900">Pesanan Dibatalkan</h3>
              <p className="text-xs text-rose-700 mt-0.5">
                {order.cancel_reason || 'Pesanan ini telah dibatalkan.'}
                {!isCod ? ' Dana pembayaranmu otomatis dikembalikan ke saldo.' : ''}
              </p>
            </div>
          </div>
        ) : (
          <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500">
                Tahapan
              </h2>
              <span className="text-[11px] font-extrabold text-[#E60023] truncate">
                {steps[Math.max(0, currentStepIndex)]?.label}
              </span>
            </div>

            <div className="relative pt-1">
              <div className="absolute left-[10%] right-[10%] top-5 h-1 bg-zinc-100 rounded-full" />
              <div
                style={{
                  width: `${(Math.max(0, currentStepIndex) / (steps.length - 1)) * 80}%`,
                }}
                className="absolute left-[10%] top-5 h-1 bg-gradient-to-r from-[#E60023] to-[#2ECC71] rounded-full transition-all duration-500"
              />

              <div className="relative z-10 grid grid-cols-5 gap-1">
                {steps.map((step, idx) => {
                  const IconComponent = step.icon;
                  const isDone = idx <= currentStepIndex;
                  const isCurrent = idx === currentStepIndex;

                  return (
                    <div key={step.key} className="flex flex-col items-center text-center">
                      <div
                        className={`w-9 h-9 sm:w-10 sm:h-10 rounded-2xl flex items-center justify-center transition-all ${
                          isCurrent
                            ? 'bg-[#E60023] text-white shadow-md shadow-[#E60023]/25 ring-4 ring-[#E60023]/15 scale-105'
                            : isDone
                            ? 'bg-[#2ECC71] text-white shadow-2xs'
                            : 'bg-white text-zinc-400 border-2 border-zinc-200'
                        }`}
                      >
                        <IconComponent className="w-4 h-4" />
                      </div>

                      <span
                        className={`mt-2 text-[10px] sm:text-[11px] leading-tight ${
                          isCurrent
                            ? 'font-extrabold text-[#E60023]'
                            : isDone
                            ? 'font-bold text-[#1F1F1F]'
                            : 'font-semibold text-zinc-400'
                        }`}
                      >
                        {step.short}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Tombol Konfirmasi Pesanan Diterima oleh Pembeli */}
            {(order.status === 'picked_up' || order.status === 'delivering') && (
              <div className="pt-1">
                <button
                  type="button"
                  disabled={confirmingComplete}
                  onClick={handleConfirmReceived}
                  className="w-full py-3 rounded-2xl bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs sm:text-sm font-extrabold flex items-center justify-center gap-2 shadow-md shadow-[#2ECC71]/25 cursor-pointer transition"
                >
                  <CheckCircle2 className="w-4 h-4 text-white" />
                  <span>Konfirmasi Pesanan Sudah Diterima</span>
                </button>
              </div>
            )}

            {/* Tombol Batalkan jika belum dikonfirmasi resto */}
            {order.status === 'pending_merchant' && (
              <div className="pt-1">
                <button
                  type="button"
                  onClick={handleCancelOrder}
                  className="w-full py-2.5 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-extrabold flex items-center justify-center gap-1.5 cursor-pointer transition"
                >
                  <XCircle className="w-4 h-4" />
                  <span>Batalkan Pesanan</span>
                </button>
              </div>
            )}
          </div>
        )}

        {/* RINCIAN MENU, JARAK & RATING PASCA-PESANAN */}
        <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
          <div className="flex items-start justify-between gap-2 border-b border-zinc-100 pb-3">
            <div className="flex items-center gap-2.5 min-w-0">
              <div className="w-9 h-9 rounded-xl bg-[#FFF5F6] text-[#E60023] flex items-center justify-center shrink-0">
                <Store className="w-4 h-4" />
              </div>
              <div className="min-w-0">
                <h3 className="text-sm font-extrabold text-[#1F1F1F] truncate">
                  {order.merchants?.store_name}
                </h3>
                <p className="text-[11px] text-zinc-500 flex items-center gap-1 truncate">
                  <MapPin className="w-3 h-3 shrink-0 text-[#E60023]" />
                  <span className="truncate">{order.delivery_address}</span>
                </p>
              </div>
            </div>

            <div className="flex flex-col items-end gap-1 shrink-0">
              {storeToCustomerKm !== null && (
                <span className="px-2.5 py-0.5 rounded-xl bg-[#FFF5F6] border border-[#E60023]/20 text-[#E60023] text-[10px] font-extrabold">
                  {storeToCustomerKm.toFixed(1)} km
                </span>
              )}
              <span className="inline-flex items-center gap-1 text-[10px] text-zinc-500 font-semibold">
                <CalendarClock className="w-3 h-3 text-sky-600" />
                {formattedDateTime}
              </span>
            </div>
          </div>

          {/* Daftar Item Menu + Tombol Beri Rating setelah Pesanan Selesai */}
          <div className="space-y-3">
            {order.order_items?.map((item) => {
              const alreadyReviewed = reviewedProductIds.includes(item.product_id);
              return (
                <div
                  key={item.id}
                  className="flex items-center justify-between gap-3 p-2.5 rounded-2xl bg-zinc-50/90 border border-zinc-200/70"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div className="w-11 h-11 rounded-xl bg-[#FFF5F6] overflow-hidden shrink-0 flex items-center justify-center">
                      {item.products?.image_url ? (
                        // eslint-disable-next-line @next/next/no-img-element
                        <img
                          src={item.products.image_url}
                          alt={item.products.name}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <Utensils className="w-4 h-4 text-[#E60023]/40" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                        {item.quantity}x {item.products?.name}
                      </p>
                      <p className="text-[11px] font-bold text-[#E60023]">
                        Rp {(item.unit_price * item.quantity).toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  {order.status === 'completed' &&
                    (alreadyReviewed ? (
                      <span className="px-2.5 py-1 rounded-xl bg-[#2ECC71]/15 text-emerald-700 text-[10px] font-extrabold shrink-0">
                        ✓ Sudah Diulas
                      </span>
                    ) : (
                      <button
                        type="button"
                        onClick={() => {
                          setActiveReviewItem(item);
                          setRating(5);
                          setComment('');
                        }}
                        className="px-3 py-1.5 rounded-xl bg-[#2ECC71] hover:bg-[#27ae60] text-white text-[11px] font-extrabold flex items-center gap-1 shadow-2xs shrink-0 cursor-pointer transition"
                      >
                        <Star className="w-3 h-3 fill-white" />
                        <span>Beri Rating</span>
                      </button>
                    ))}
                </div>
              );
            })}
          </div>

          {/* Rincian Pembayaran */}
          <div className="pt-3 border-t border-zinc-100 space-y-1.5 text-xs">
            <div className="flex justify-between text-zinc-500">
              <span>Subtotal Menu</span>
              <span className="font-bold text-[#1F1F1F]">
                Rp {(order.subtotal_amount || order.subtotal || 0).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between text-zinc-500">
              <span>
                Ongkos Kirim Kurir
                {storeToCustomerKm !== null ? ` (${storeToCustomerKm.toFixed(1)} km)` : ''}
              </span>
              <span className="font-bold text-[#1F1F1F]">
                Rp {(order.delivery_fee || 0).toLocaleString('id-ID')}
              </span>
            </div>
            <div className="flex justify-between items-center pt-1.5 border-t border-dashed border-zinc-200">
              <span className="font-extrabold text-[#1F1F1F] flex items-center gap-1.5">
                <Receipt className="w-3.5 h-3.5 text-[#E60023]" />
                Total Bayar ({order.payment_method?.toUpperCase() || 'COD'})
              </span>
              <span className="text-sm font-extrabold text-[#E60023]">
                Rp {order.total_amount.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* MODAL FORM RATING & KOMENTAR SETELAH PESANAN SELESAI */}
      {activeReviewItem && (
        <div
          onClick={() => setActiveReviewItem(null)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200/80 p-5 space-y-4 shadow-2xl"
          >
            <div>
              <p className="text-[10px] font-extrabold uppercase tracking-wider text-[#2ECC71]">
                Ulasan Pesanan Selesai
              </p>
              <h3 className="text-base font-extrabold text-[#1F1F1F]">
                Bagaimana rasa {activeReviewItem.products?.name}?
              </h3>
            </div>

            <form onSubmit={handleSubmitReview} className="space-y-4">
              <div className="flex items-center justify-center gap-2 py-2 bg-[#FFF5F6] rounded-2xl border border-[#E60023]/15">
                {[1, 2, 3, 4, 5].map((s) => (
                  <button
                    key={s}
                    type="button"
                    onClick={() => setRating(s)}
                    className="p-1 cursor-pointer transition hover:scale-110"
                  >
                    <Star
                      className={`w-8 h-8 ${
                        s <= rating ? 'text-amber-400 fill-amber-400' : 'text-zinc-300'
                      }`}
                    />
                  </button>
                ))}
              </div>

              <div>
                <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                  Tulis Komentarmu
                </label>
                <textarea
                  rows={3}
                  required
                  value={comment}
                  onChange={(e) => setComment(e.target.value)}
                  placeholder="Ceritakan pengalamanmu tentang rasa makanan, porsi, atau kecepatan pengantaran..."
                  className="w-full px-3.5 py-2.5 rounded-2xl border border-zinc-200 text-xs sm:text-sm text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                />
              </div>

              <div className="flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setActiveReviewItem(null)}
                  className="px-4 py-2.5 rounded-xl border border-zinc-200 text-xs font-bold text-zinc-600 cursor-pointer"
                >
                  Nanti Saja
                </button>
                <button
                  type="submit"
                  disabled={submittingReview}
                  className="px-5 py-2.5 rounded-xl bg-[#E60023] hover:bg-[#C4001D] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-[#E60023]/20 cursor-pointer disabled:opacity-50"
                >
                  {submittingReview ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Send className="w-3.5 h-3.5 text-[#2ECC71]" />
                  )}
                  <span>Kirim Ulasan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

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

export default function OrderTrackingDetailPage() {
  return (
    <Suspense
      fallback={<AnterinLoader fullScreen message="Memuat pelacakan pesanan..." />}
    >
      <OrderTrackingDetailContent />
    </Suspense>
  );
}