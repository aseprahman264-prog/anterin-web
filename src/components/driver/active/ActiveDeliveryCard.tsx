'use client';

import DriverRouteMap from '@/components/driver/active/DriverRouteMap';
import {
  Navigation,
  CheckCircle2,
  MapPin,
  ExternalLink,
  Store,
  Phone,
  FileText,
  PackageCheck,
  ChefHat,
  Receipt,
  Banknote,
  QrCode,
  Wallet,
} from 'lucide-react';

interface ActiveDeliveryCardProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orders?: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  driver?: any;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onUpdateStatus: (order: any, nextStatus: string) => void;
}

const DRIVER_STEPS = [
  { key: 'driver_assigned', label: '1. Menuju Resto', icon: Store },
  { key: 'delivering', label: '2. Pesanan Diantar', icon: Navigation },
  { key: 'completed', label: '3. Selesai', icon: PackageCheck },
];

export default function ActiveDeliveryCard({
  orders = [],
  driver,
  onUpdateStatus,
}: ActiveDeliveryCardProps) {
  if (!orders || orders.length === 0) return null;

  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-2xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-zinc-950 text-sm sm:text-base flex items-center gap-2">
          <span className="w-8 h-8 rounded-xl bg-red-50 border border-red-200/80 text-red-600 flex items-center justify-center">
            <Navigation className="w-4 h-4" />
          </span>
          <span>Pengantaran Aktif</span>
        </h2>
        <span className="text-[11px] font-extrabold px-3 py-1 rounded-full bg-emerald-600 text-white shadow-2xs">
          {orders.length} Aktif
        </span>
      </div>

      {orders.map((o) => {
        const subtotal = o.subtotal_amount || o.subtotal || 0;
        const deliveryFee = o.delivery_fee || 0;
        const totalAmount = o.total_amount || subtotal + deliveryFee;
        const isCod = o.payment_method?.toLowerCase() === 'cod';
        const normalizedStatus = o.status === 'picked_up' ? 'delivering' : o.status;
        const currentStepIdx = DRIVER_STEPS.findIndex((s) => s.key === normalizedStatus);

        const merchantMapLink =
          o.merchants?.latitude && o.merchants?.longitude
            ? `https://www.google.com/maps/dir/?api=1&destination=${o.merchants.latitude},${o.merchants.longitude}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                o.merchants?.address || o.merchants?.store_name || ''
              )}`;

        const customerMapLink =
          o.delivery_lat && o.delivery_lng
            ? `https://www.google.com/maps/dir/?api=1&destination=${o.delivery_lat},${o.delivery_lng}`
            : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                o.delivery_address || ''
              )}`;

        return (
          <div
            key={o.id}
            className="bg-zinc-50/80 p-4 rounded-2xl border border-zinc-200/85 space-y-4"
          >
            {/* Baris Identitas Order + Metode Pembayaran */}
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-1.5">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-600 text-white font-mono text-[11px] font-black tracking-wide">
                  <Receipt className="w-3 h-3 text-sky-100" />
                  <span>#ORD-{String(o.id).slice(0, 4).toUpperCase()}</span>
                </span>

                <span
                  className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
                    !isCod
                      ? 'bg-cyan-50 text-cyan-700 border-cyan-200/80'
                      : 'bg-amber-50 text-amber-800 border-amber-200/80'
                  }`}
                >
                  {!isCod ? (
                    <>
                      <QrCode className="w-3 h-3 text-cyan-600" /> Non-Tunai (Lunas)
                    </>
                  ) : (
                    <>
                      <Banknote className="w-3 h-3 text-amber-600" /> COD Tunai
                    </>
                  )}
                </span>
              </div>

              <span className="px-2.5 py-0.5 rounded-full bg-white border border-zinc-200 text-[11px] font-extrabold text-zinc-700">
                {o.status === 'driver_assigned'
                  ? 'Kurir Menuju Resto'
                  : 'Pesanan Diantar'}
              </span>
            </div>

            {/* Stepper 3 Langkah */}
            <div className="grid grid-cols-3 gap-1.5 bg-white p-2 rounded-2xl border border-zinc-200/80">
              {DRIVER_STEPS.map((step, idx) => {
                const IconComp = step.icon;
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div
                    key={step.key}
                    className={`flex items-center justify-center gap-1.5 px-2 py-1.5 rounded-xl text-[11px] ${
                      isCurrent
                        ? 'bg-red-600 text-white font-extrabold shadow-2xs'
                        : isDone
                        ? 'bg-emerald-50 text-emerald-700 font-bold border border-emerald-200/70'
                        : 'bg-zinc-50 text-zinc-400 font-semibold'
                    }`}
                  >
                    <IconComp className="w-3.5 h-3.5 shrink-0" />
                    <span className="truncate">{step.label}</span>
                  </div>
                );
              })}
            </div>

            {/* Banner Tahap 3: Penjual Sedang Menyiapkan Pesanan */}
            {o.status === 'driver_assigned' && (
              <div className="px-3.5 py-2.5 rounded-xl bg-amber-50/90 border border-amber-200/80 flex items-center gap-2.5 text-xs text-amber-900 font-semibold">
                <ChefHat className="w-4 h-4 text-amber-600 shrink-0" />
                <span>
                  Resto sedang menyiapkan makanan. Ambil pesanan lalu ubah status ke{' '}
                  <b>Pesanan Diantar</b>.
                </span>
              </div>
            )}

            {/* Peta Rute Geoapify Ringan */}
            <DriverRouteMap
              merchantName={o.merchants?.store_name || 'Toko'}
              merchantLat={o.merchants?.latitude}
              merchantLng={o.merchants?.longitude}
              customerLat={o.delivery_lat}
              customerLng={o.delivery_lng}
              driverLat={driver?.current_lat}
              driverLng={driver?.current_lng}
              status={o.status}
            />

            {/* Titik Ambil & Titik Antar */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
              <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase text-red-600 flex items-center gap-1">
                  <Store className="w-3.5 h-3.5" /> 1. Titik Ambil (Resto)
                </span>
                <p className="font-extrabold text-zinc-950 text-sm">{o.merchants?.store_name}</p>
                <p className="text-zinc-500">{o.merchants?.address}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={merchantMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-red-600 font-bold hover:underline"
                  >
                    Buka Maps <ExternalLink className="w-3 h-3" />
                  </a>
                  {o.merchants?.phone && (
                    <a
                      href={`https://wa.me/${o.merchants.phone.replace(/^0/, '62')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                    >
                      <Phone className="w-3 h-3" /> Chat Resto
                    </a>
                  )}
                </div>
              </div>

              <div className="bg-white p-3.5 rounded-xl border border-zinc-200/80 space-y-1.5">
                <span className="text-[10px] font-extrabold uppercase text-emerald-600 flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5" /> 2. Titik Antar (Pembeli)
                </span>
                <p className="font-extrabold text-zinc-950 text-sm">{o.profiles?.full_name}</p>
                <p className="text-zinc-500">{o.delivery_address}</p>
                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <a
                    href={customerMapLink}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 text-sky-700 font-bold hover:underline"
                  >
                    Buka Maps <ExternalLink className="w-3 h-3" />
                  </a>
                  {o.profiles?.phone && (
                    <a
                      href={`https://wa.me/${o.profiles.phone.replace(/^0/, '62')}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 text-emerald-600 font-bold hover:underline"
                    >
                      <Phone className="w-3 h-3" /> Chat Pembeli
                    </a>
                  )}
                </div>
              </div>
            </div>

            {/* Daftar Menu & Catatan */}
            <div className="text-xs text-zinc-700 bg-white px-3.5 py-2.5 rounded-xl border border-zinc-200/70 space-y-1">
              <div>
                <span className="font-bold text-zinc-500">Daftar Menu: </span>
                {o.order_items
                  // eslint-disable-next-line @typescript-eslint/no-explicit-any
                  ?.map((i: any) => `${i.products?.name} (${i.quantity}x)`)
                  .join(', ')}
              </div>
              {o.notes && (
                <div className="flex items-center gap-1 text-amber-700 font-semibold">
                  <FileText className="w-3.5 h-3.5 shrink-0 text-amber-600" />
                  <span>Catatan: &ldquo;{o.notes}&rdquo;</span>
                </div>
              )}
            </div>

            {/* Ringkasan Pembayaran & Pembagian Dana Otomatis */}
            <div className="bg-zinc-950 text-white p-3.5 rounded-2xl space-y-2.5">
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <p className="text-zinc-400 text-[10px]">Bayar ke Resto</p>
                  <p className="font-extrabold text-amber-400 mt-0.5">
                    {isCod ? `Rp ${subtotal.toLocaleString('id-ID')}` : 'Via Saldo'}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400 text-[10px]">Tagih Pembeli</p>
                  <p className="font-extrabold text-emerald-400 mt-0.5">
                    {isCod ? `Rp ${totalAmount.toLocaleString('id-ID')}` : 'Sudah Lunas'}
                  </p>
                </div>
                <div>
                  <p className="text-zinc-400 text-[10px]">Ongkir Kurir</p>
                  <p className="font-extrabold text-sky-400 mt-0.5">
                    +Rp {deliveryFee.toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <div className="pt-2 border-t border-white/10 flex items-center gap-1.5 text-[10px] text-zinc-300">
                <Wallet className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                <span>
                  Saat selesai: harga menu otomatis masuk ke saldo penjual &amp; ongkir masuk ke saldo kurir.
                </span>
              </div>
            </div>

            {/* Tombol Aksi Tahap 3 -> Tahap 4 */}
            {o.status === 'driver_assigned' && (
              <button
                type="button"
                onClick={() => onUpdateStatus(o, 'delivering')}
                className="w-full py-3 bg-red-600 hover:bg-red-700 text-white text-xs sm:text-sm font-extrabold rounded-xl flex items-center justify-center gap-2 transition cursor-pointer shadow-2xs"
              >
                <Navigation className="w-4 h-4" />
                <span>Makanan Diambil — Pesanan Diantar</span>
              </button>
            )}

            {(o.status === 'picked_up' || o.status === 'delivering') && (
              <button
                type="button"
                onClick={() => onUpdateStatus(o, 'completed')}
                className="w-full py-3 bg-emerald-600 hover:bg-emerald-700 text-white text-xs sm:text-sm font-extrabold rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Selesaikan Pesanan</span>
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}