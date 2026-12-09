/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useRef, useState } from 'react';
import {
  MapPin,
  Phone,
  CheckCircle2,
  Banknote,
  QrCode,
  CalendarClock,
  MessageCircle,
  FileText,
  XCircle,
  Navigation,
  User,
  Receipt,
  Coins,
  Timer,
  ChefHat,
  RefreshCw,
} from 'lucide-react';
import {
  MERCHANT_CONFIRM_TIMEOUT_SECONDS,
  MerchantOrder,
  TRACKING_STEPS,
  getStatusStyle,
} from './orderTypes';

interface MerchantOrderCardProps {
  order: MerchantOrder;
  onAccept: (orderId: string) => void;
  onReject: (orderId: string) => void;
  onAutoExpire: (orderId: string) => void;
  onRetryDispatch: (orderId: string) => void;
  onTrack: (order: MerchantOrder) => void;
}

export default function MerchantOrderCard({
  order: o,
  onAccept,
  onReject,
  onAutoExpire,
  onRetryDispatch,
  onTrack,
}: MerchantOrderCardProps) {
  const style = getStatusStyle(o.status);
  const StatusIcon = style.Icon;

  const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
  const totalBayarPembeli = o.total_amount ?? subtotal;
  const ongkirKurir = Math.max(0, o.delivery_fee ?? totalBayarPembeli - subtotal);

  const isCod = o.payment_method?.toLowerCase() === 'cod';
  const isPending = o.status === 'pending_merchant';
  const isFindingDriver = o.status === 'finding_driver';
  const isDriverAssigned = o.status === 'driver_assigned';
  const isCompleted = o.status === 'completed';
  const isCancelled = o.status === 'cancelled';

  const normalizedStatus = o.status === 'picked_up' ? 'delivering' : o.status;
  const currentStepIdx = TRACKING_STEPS.findIndex((s) => s.key === normalizedStatus);

  const driverProfile = o.drivers?.profiles;
  const driverPhoto = o.drivers?.photo_url || driverProfile?.avatar_url;
  const driverName = driverProfile?.full_name || 'Mitra Kurir';
  const driverPhone = driverProfile?.phone || '';
  const driverWa = driverPhone.replace(/^0/, '62').replace(/\D/g, '');

  const orderDate = new Date(o.created_at);
  const formattedDate = orderDate.toLocaleDateString('id-ID', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  });
  const formattedTime = orderDate.toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  // Countdown Timer 5 menit untuk konfirmasi penjual
  const [secondsLeft, setSecondsLeft] = useState<number>(() => {
    const elapsedSec = Math.floor((Date.now() - new Date(o.created_at).getTime()) / 1000);
    return Math.max(0, MERCHANT_CONFIRM_TIMEOUT_SECONDS - elapsedSec);
  });
  const expiredTriggeredRef = useRef(false);

  useEffect(() => {
    if (!isPending) return;

    const updateCountdown = () => {
      const elapsedSec = Math.floor((Date.now() - new Date(o.created_at).getTime()) / 1000);
      const remaining = Math.max(0, MERCHANT_CONFIRM_TIMEOUT_SECONDS - elapsedSec);
      setSecondsLeft(remaining);

      if (remaining === 0 && !expiredTriggeredRef.current) {
        expiredTriggeredRef.current = true;
        onAutoExpire(o.id);
      }
    };

    updateCountdown();
    const timer = setInterval(updateCountdown, 1000);
    return () => clearInterval(timer);
  }, [isPending, o.created_at, o.id, onAutoExpire]);

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const countdownText = `${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;

  return (
    <div
      className={`bg-white rounded-3xl border p-4 sm:p-5 shadow-2xs space-y-4 transition ${
        isPending
          ? 'border-amber-300 ring-2 ring-amber-500/15'
          : 'border-zinc-200/85'
      }`}
    >
      {/* Baris Atas: ID Order + Status + Metode Bayar + Tanggal & Jam */}
      <div className="flex flex-wrap items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex flex-wrap items-center gap-1.5">
          <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md bg-sky-600 text-white font-mono text-[11px] font-black tracking-wide shadow-2xs">
            <Receipt className="w-3 h-3 text-sky-100" />
            <span>#ORD-{o.id.slice(0, 4).toUpperCase()}</span>
          </span>

          <span
            className={`inline-flex items-center gap-1 text-[11px] font-extrabold px-2.5 py-0.5 rounded-full border ${style.badge}`}
          >
            <StatusIcon className={`w-3 h-3 ${style.iconColor}`} />
            <span>{style.label}</span>
          </span>

          <span
            className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md border inline-flex items-center gap-1 ${
              !isCod
                ? 'bg-cyan-50/75 text-cyan-700 border-cyan-200/80'
                : 'bg-amber-50/75 text-amber-800 border-amber-200/80'
            }`}
          >
            {!isCod ? (
              <>
                <QrCode className="w-3 h-3 text-cyan-600" /> Transfer / Saldo
              </>
            ) : (
              <>
                <Banknote className="w-3 h-3 text-amber-600" /> COD Tunai
              </>
            )}
          </span>
        </div>

        <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-md bg-sky-50/70 border border-sky-200/75 text-[11px] text-sky-800 font-bold">
          <CalendarClock className="w-3.5 h-3.5 text-sky-600 shrink-0" />
          <span>
            {formattedDate} • {formattedTime}
          </span>
        </span>
      </div>

      {/* Banner Timer Konfirmasi (Tahap 2: Penerimaan Order) */}
      {isPending && (
        <div className="px-3.5 py-2.5 rounded-2xl bg-amber-50/90 border border-amber-200 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2 min-w-0">
            <span className="w-7 h-7 rounded-lg bg-amber-500 text-white flex items-center justify-center shrink-0">
              <Timer className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-amber-950 truncate">
                Batas Waktu Konfirmasi Resto
              </p>
              <p className="text-[11px] text-amber-800 truncate">
                Otomatis batal &amp; refund jika melewati waktu
              </p>
            </div>
          </div>

          <span
            className={`px-2.5 py-1 rounded-lg font-mono text-xs font-black tabular-nums shrink-0 ${
              secondsLeft <= 60
                ? 'bg-rose-600 text-white animate-pulse'
                : 'bg-amber-500 text-white'
            }`}
          >
            {countdownText}
          </span>
        </div>
      )}

      {/* Info Pelanggan + Tombol Chat WA */}
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          <span className="w-9 h-9 rounded-xl bg-teal-50/80 border border-teal-200/80 text-teal-600 flex items-center justify-center shrink-0">
            <User className="w-4 h-4" />
          </span>
          <div className="min-w-0">
            <span className="inline-block px-1.5 py-0.2 rounded bg-teal-50/75 border border-teal-200/70 text-[10px] font-extrabold uppercase tracking-wider text-teal-700">
              Pemesan
            </span>
            <p className="font-extrabold text-sm sm:text-base text-zinc-950 truncate mt-0.5">
              {o.profiles?.full_name || 'Pelanggan'}
            </p>
          </div>
        </div>

        {o.profiles?.phone && (
          <a
            href={`https://wa.me/${o.profiles.phone.replace(/\D/g, '').replace(/^0/, '62')}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-extrabold text-emerald-700 bg-emerald-50/80 hover:bg-emerald-100 border border-emerald-200/80 px-3 py-1.5 rounded-full inline-flex items-center gap-1.5 transition shrink-0"
          >
            <Phone className="w-3.5 h-3.5 text-emerald-600" />
            <span>{o.profiles.phone}</span>
          </a>
        )}
      </div>

      {/* Daftar Item Menu & Catatan */}
      <div className="bg-zinc-50/90 px-3.5 py-3 rounded-2xl border border-zinc-200/75 space-y-2">
        <div className="divide-y divide-zinc-200/60">
          {o.order_items?.map((item, idx) => (
            <div
              key={idx}
              className="py-1.5 first:pt-0 last:pb-0 flex items-center justify-between gap-2 text-xs"
            >
              <div className="flex items-center gap-2 min-w-0">
                <span className="px-2 py-0.5 rounded-md bg-emerald-600 text-white font-black text-[11px] shrink-0">
                  {item.quantity}×
                </span>
                <span className="font-bold text-zinc-900 truncate">
                  {item.products?.name ?? 'Menu'}
                </span>
              </div>
              {typeof item.unit_price === 'number' && (
                <span className="font-extrabold text-zinc-700 tabular-nums shrink-0">
                  Rp {(item.unit_price * item.quantity).toLocaleString('id-ID')}
                </span>
              )}
            </div>
          ))}
        </div>

        {o.notes && (
          <div className="pt-2 border-t border-dashed border-zinc-200 text-[11px] text-amber-800 bg-amber-50/80 px-2.5 py-1.5 rounded-lg font-bold flex items-start gap-1.5">
            <FileText className="w-3.5 h-3.5 text-amber-600 shrink-0 mt-0.5" />
            <span>Catatan: &ldquo;{o.notes}&rdquo;</span>
          </div>
        )}
      </div>

      {/* Alamat Pengantaran */}
      {o.delivery_address && (
        <div className="flex items-start gap-2.5 text-xs text-zinc-700 bg-rose-50/45 px-3 py-2.5 rounded-xl border border-rose-200/60">
          <span className="w-6 h-6 rounded-lg bg-rose-500 text-white flex items-center justify-center shrink-0 mt-0.5 shadow-2xs">
            <MapPin className="w-3.5 h-3.5" />
          </span>
          <span className="leading-relaxed line-clamp-2 font-medium">{o.delivery_address}</span>
        </div>
      )}

      {/* Keterangan Pembatalan Jika Dibatalkan */}
      {isCancelled && o.cancel_reason && (
        <div className="px-3 py-2 rounded-xl bg-rose-50/80 border border-rose-200 text-xs font-semibold text-rose-700 flex items-center gap-2">
          <XCircle className="w-4 h-4 text-rose-600 shrink-0" />
          <span>
            {o.cancel_reason}
            {!isCod ? ' • Dana pembeli otomatis di-refund' : ''}
          </span>
        </div>
      )}

      {/* Footer Pembagian Dana (Harga Makanan -> Penjual, Ongkir -> Kurir) & Aksi */}
      <div className="pt-3 border-t border-zinc-100 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-emerald-50/80 border border-emerald-200/80 text-emerald-600 flex items-center justify-center shrink-0">
            <Coins className="w-4.5 h-4.5" />
          </span>
          <div>
            <span className="text-[11px] font-bold text-zinc-500 block">
              Saldo Penjual (100% Menu)
            </span>
            <div className="flex flex-wrap items-center gap-1.5 mt-0.5">
              <p className="text-base sm:text-lg font-black text-emerald-600 tabular-nums">
                Rp {subtotal.toLocaleString('id-ID')}
              </p>
              <span className="px-2 py-0.5 rounded-md bg-sky-50/75 border border-sky-200/75 text-[10px] text-sky-700 font-bold">
                Ongkir kurir Rp {ongkirKurir.toLocaleString('id-ID')}
              </span>
            </div>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          {isPending ? (
            <>
              <button
                type="button"
                onClick={() => onReject(o.id)}
                className="flex-1 sm:flex-initial bg-rose-50/80 hover:bg-rose-100 text-rose-700 border border-rose-200 text-xs font-extrabold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <XCircle className="w-4 h-4 text-rose-600" />
                <span>Tolak</span>
              </button>
              <button
                type="button"
                onClick={() => onAccept(o.id)}
                className="flex-1 sm:flex-initial bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Terima Pesanan</span>
              </button>
            </>
          ) : isCancelled ? (
            <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-rose-50/80 border border-rose-200 text-rose-700 inline-flex items-center gap-1.5">
              <XCircle className="w-3.5 h-3.5 text-rose-600" />
              <span>Dibatalkan</span>
            </span>
          ) : isCompleted ? (
            <span className="text-xs font-extrabold px-3 py-1.5 rounded-full bg-emerald-600 text-white inline-flex items-center gap-1.5 shadow-2xs">
              <CheckCircle2 className="w-3.5 h-3.5 text-white" />
              <span>Dana Diteruskan</span>
            </span>
          ) : (
            <button
              type="button"
              onClick={() => onTrack(o)}
              className="w-full sm:w-auto bg-sky-600 hover:bg-sky-700 text-white text-xs font-extrabold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
            >
              <Navigation className="w-3.5 h-3.5 text-white" />
              <span>Lacak Kurir di Peta</span>
            </button>
          )}
        </div>
      </div>

      {/* STEPPER HORIZONTAL 5 TAHAP + STATUS AUTO-DISPATCH / DAPUR / KURIR */}
      {!isCancelled && (
        <div className="pt-3.5 border-t border-zinc-100 space-y-3">
          <div className="relative">
            <div className="absolute left-[10%] right-[10%] top-3.5 h-0.5 bg-zinc-100 rounded-full" />
            <div
              style={{
                width: `${(Math.max(0, currentStepIdx) / (TRACKING_STEPS.length - 1)) * 80}%`,
              }}
              className="absolute left-[10%] top-3.5 h-0.5 bg-emerald-500 rounded-full transition-all duration-500"
            />

            <div className="relative z-10 grid grid-cols-5 gap-1">
              {TRACKING_STEPS.map((step, idx) => {
                const IconComp = step.icon;
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div key={step.key} className="flex flex-col items-center text-center">
                    <div
                      className={`w-7 h-7 rounded-lg flex items-center justify-center transition-all ${
                        isCurrent
                          ? `${step.activeBg} shadow-2xs ring-2`
                          : isDone
                          ? `${step.doneBg} border`
                          : 'bg-white text-zinc-400 border border-zinc-200'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                    </div>
                    <span
                      className={`mt-1 text-[10px] leading-tight ${
                        isCurrent
                          ? 'font-extrabold text-zinc-950'
                          : isDone
                          ? 'font-bold text-zinc-700'
                          : 'font-medium text-zinc-400'
                      }`}
                    >
                      {step.short}
                    </span>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Tahap 3A: Auto-Dispatch Mencari Kurir Terdekat */}
          {isFindingDriver && (
            <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200/80 flex items-center justify-between gap-2.5">
              <div className="flex items-center gap-2.5 min-w-0">
                <span className="w-8 h-8 rounded-xl bg-sky-600 text-white flex items-center justify-center shrink-0">
                  <ChefHat className="w-4 h-4" />
                </span>
                <div className="min-w-0">
                  <p className="text-xs font-extrabold text-sky-950 truncate">
                    Auto-Dispatch Kurir &amp; Siapkan Pesanan
                  </p>
                  <p className="text-[11px] text-sky-700 truncate">
                    Mencari kurir online terdekat dari titik toko...
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => onRetryDispatch(o.id)}
                className="px-2.5 py-1.5 rounded-lg bg-white hover:bg-sky-100 border border-sky-200 text-sky-700 text-[11px] font-extrabold inline-flex items-center gap-1 shrink-0 cursor-pointer"
                title="Panggil ulang kurir terdekat"
              >
                <RefreshCw className="w-3 h-3" />
                <span>Cari Ulang</span>
              </button>
            </div>
          )}

          {/* Tahap 3B: Kurir Menerima Order & Menuju Resto (Penjual Memasak) */}
          {isDriverAssigned && (
            <div className="px-3 py-2 rounded-xl bg-amber-50/80 border border-amber-200/80 flex items-center gap-2 text-[11px] font-bold text-amber-900">
              <ChefHat className="w-4 h-4 text-amber-600 shrink-0" />
              <span>
                Kurir sedang menuju resto — pastikan makanan siap saat kurir tiba.
              </span>
            </div>
          )}

          {/* Kartu Info Kurir Penjemput */}
          {o.drivers && (
            <div className="p-3 rounded-2xl bg-sky-50/45 border border-sky-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {driverPhoto ? (
                  <img
                    src={driverPhoto}
                    alt={driverName}
                    className="w-9 h-9 rounded-xl object-cover border border-sky-200 shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-xl bg-sky-600 text-white flex items-center justify-center font-extrabold text-xs shrink-0">
                    {driverName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <span className="inline-block px-1.5 py-0.2 rounded bg-sky-600 text-[9px] font-extrabold text-white uppercase tracking-wider">
                    Kurir Penjemput
                  </span>
                  <p className="text-xs font-extrabold text-zinc-950 truncate mt-0.5">
                    {driverName}
                  </p>
                  <p className="text-[11px] text-zinc-600 capitalize truncate">
                    {o.drivers.vehicle_type || 'Motor'} •{' '}
                    <span className="font-mono font-bold text-cyan-700">
                      {o.drivers.plate_number}
                    </span>
                  </p>
                </div>
              </div>

              {driverPhone && (
                <div className="flex items-center gap-1.5 shrink-0">
                  <a
                    href={`https://wa.me/${driverWa}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="w-8 h-8 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition shadow-2xs"
                    title="Chat WhatsApp Kurir"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`tel:${driverPhone}`}
                    className="w-8 h-8 rounded-xl bg-sky-50 hover:bg-sky-100 text-sky-700 border border-sky-200 flex items-center justify-center transition"
                    title="Telepon Kurir"
                  >
                    <Phone className="w-3.5 h-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}