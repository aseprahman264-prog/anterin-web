/* eslint-disable @next/next/no-img-element */
'use client';

import {
  MapPin,
  Phone,
  CheckCircle2,
  Banknote,
  QrCode,
  Clock,
  MessageCircle,
  FileText,
  XCircle,
  Navigation,
} from 'lucide-react';
import { MerchantOrder, TRACKING_STEPS, getStatusStyle } from './orderTypes';

interface MerchantOrderCardProps {
  order: MerchantOrder;
  onAccept: (orderId: string) => void;
  onReject: (orderId: string) => void;
  onTrack: (order: MerchantOrder) => void;
}

export default function MerchantOrderCard({
  order: o,
  onAccept,
  onReject,
  onTrack,
}: MerchantOrderCardProps) {
  const style = getStatusStyle(o.status);
  const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
  const totalBayarPembeli = o.total_amount ?? subtotal;
  const isCod = o.payment_method?.toLowerCase() === 'cod';

  const normalizedStatus = o.status === 'picked_up' ? 'delivering' : o.status;
  const currentStepIdx = TRACKING_STEPS.findIndex((s) => s.key === normalizedStatus);

  const driverProfile = o.drivers?.profiles;
  const driverPhoto = o.drivers?.photo_url || driverProfile?.avatar_url;
  const driverName = driverProfile?.full_name || 'Mitra Kurir';
  const driverPhone = driverProfile?.phone || '';
  const driverWa = driverPhone.replace(/^0/, '62').replace(/\D/g, '');

  return (
    <div className="bg-white rounded-2xl border border-zinc-200/85 p-4 sm:p-5 shadow-2xs space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4">
        <div className="space-y-2.5 flex-1 min-w-0">
          {/* Baris Status + Metode Bayar + Jam */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-1.5">
              <span
                className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-0.5 rounded-full border ${style.badge}`}
              >
                <span className={`w-1.5 h-1.5 rounded-full ${style.dot}`} />
                {style.label}
              </span>

              <span className="text-[10px] font-bold uppercase px-2 py-0.5 rounded-md bg-zinc-100 text-zinc-700 border border-zinc-200/80 inline-flex items-center gap-1">
                {!isCod ? (
                  <>
                    <QrCode className="w-3 h-3 text-zinc-600" /> Transfer
                  </>
                ) : (
                  <>
                    <Banknote className="w-3 h-3 text-emerald-600" /> COD Tunai
                  </>
                )}
              </span>
            </div>

            <span className="text-[11px] text-zinc-400 font-medium flex items-center gap-1">
              <Clock className="w-3 h-3" />
              {new Date(o.created_at).toLocaleTimeString('id-ID', {
                hour: '2-digit',
                minute: '2-digit',
              })}
            </span>
          </div>

          {/* Nama & WhatsApp Pelanggan */}
          <div className="flex flex-wrap items-center gap-2">
            <span className="font-extrabold text-sm sm:text-base text-zinc-900">
              {o.profiles?.full_name || 'Pelanggan'}
            </span>
            {o.profiles?.phone && (
              <a
                href={`https://wa.me/${o.profiles.phone.replace(/\D/g, '').replace(/^0/, '62')}`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-[11px] font-semibold text-zinc-700 bg-zinc-50 hover:bg-zinc-100 border border-zinc-200 px-2.5 py-0.5 rounded-full inline-flex items-center gap-1 transition"
              >
                <Phone className="w-3 h-3 text-emerald-600" />
                <span>{o.profiles.phone}</span>
              </a>
            )}
          </div>

          {/* Daftar Item Menu & Catatan Pembeli */}
          <div className="text-xs font-semibold text-zinc-800 bg-zinc-50/90 px-3.5 py-2.5 rounded-xl border border-zinc-200/75 space-y-1">
            <p>
              {o.order_items
                ?.map((i) => `${i.products?.name ?? 'Menu'} (${i.quantity}x)`)
                .join(', ')}
            </p>
            {o.notes && (
              <p className="text-[11px] text-zinc-600 font-medium flex items-center gap-1 pt-0.5">
                <FileText className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
                <span>Catatan: &ldquo;{o.notes}&rdquo;</span>
              </p>
            )}
          </div>

          {/* Alamat Antar */}
          <p className="text-xs text-zinc-500 flex items-start gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-zinc-400 shrink-0 mt-0.5" />
            <span className="line-clamp-2">{o.delivery_address}</span>
          </p>

          {/* Pendapatan Toko */}
          <div className="pt-0.5 flex flex-wrap items-baseline gap-x-3 gap-y-1">
            <p className="text-sm font-extrabold text-zinc-900">
              Pendapatan: Rp {subtotal.toLocaleString('id-ID')}
            </p>
            <span className="text-[11px] text-zinc-400">
              Total pembeli Rp {totalBayarPembeli.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        {/* Tombol Aksi */}
        <div className="shrink-0 pt-2 sm:pt-0 border-t sm:border-t-0 border-zinc-100 flex flex-row sm:flex-col gap-2">
          {o.status === 'pending_merchant' ? (
            <>
              <button
                type="button"
                onClick={() => onAccept(o.id)}
                className="flex-1 sm:flex-initial bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold px-4 py-2.5 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
              >
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                <span>Terima Order</span>
              </button>
              <button
                type="button"
                onClick={() => onReject(o.id)}
                className="bg-white hover:bg-rose-50 text-rose-600 border border-rose-200 text-xs font-bold px-3.5 py-2.5 rounded-xl flex items-center justify-center gap-1 transition cursor-pointer"
              >
                <XCircle className="w-3.5 h-3.5" />
                <span>Tolak</span>
              </button>
            </>
          ) : o.status === 'cancelled' ? (
            <div className="text-xs font-bold px-3.5 py-2 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center justify-center gap-1.5">
              <XCircle className="w-3.5 h-3.5" />
              <span>Dibatalkan</span>
            </div>
          ) : (
            <>
              {o.status !== 'completed' && (
                <button
                  type="button"
                  onClick={() => onTrack(o)}
                  className="flex-1 sm:flex-initial bg-zinc-900 hover:bg-zinc-800 text-white text-xs font-bold px-3.5 py-2 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Navigation className="w-3.5 h-3.5 text-emerald-400" />
                  <span>Lacak Peta</span>
                </button>
              )}
              <div className="flex-1 sm:flex-initial text-[11px] font-bold px-3 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80 text-zinc-700 flex items-center justify-center gap-1">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                <span>Diproses</span>
              </div>
            </>
          )}
        </div>
      </div>

      {/* STEPPER HORIZONTAL 5 TAHAP + KARTU KURIR PENJEMPUT */}
      {o.status !== 'cancelled' && (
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
                          ? 'bg-zinc-900 text-white shadow-2xs ring-2 ring-emerald-500/30'
                          : isDone
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-white text-zinc-400 border border-zinc-200'
                      }`}
                    >
                      <IconComp className="w-3.5 h-3.5" />
                    </div>
                    <span
                      className={`mt-1 text-[10px] leading-tight ${
                        isCurrent
                          ? 'font-extrabold text-zinc-900'
                          : isDone
                          ? 'font-semibold text-zinc-700'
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

          {/* Info Kurir Penjemput */}
          {o.drivers && (
            <div className="p-3 rounded-xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-between gap-3">
              <div className="flex items-center gap-2.5 min-w-0">
                {driverPhoto ? (
                  <img
                    src={driverPhoto}
                    alt={driverName}
                    className="w-9 h-9 rounded-lg object-cover border border-zinc-200 shrink-0 bg-white"
                  />
                ) : (
                  <div className="w-9 h-9 rounded-lg bg-zinc-900 text-white flex items-center justify-center font-bold text-xs shrink-0">
                    {driverName.charAt(0).toUpperCase()}
                  </div>
                )}

                <div className="min-w-0">
                  <p className="text-[10px] font-semibold text-zinc-400 uppercase tracking-wider">
                    Kurir Penjemput
                  </p>
                  <p className="text-xs font-extrabold text-zinc-900 truncate">{driverName}</p>
                  <p className="text-[11px] text-zinc-500 capitalize truncate">
                    {o.drivers.vehicle_type || 'Motor'} •{' '}
                    <span className="font-mono font-bold text-zinc-800">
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
                    className="w-8 h-8 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white flex items-center justify-center transition"
                    title="Chat WhatsApp Kurir"
                  >
                    <MessageCircle className="w-3.5 h-3.5" />
                  </a>
                  <a
                    href={`tel:${driverPhone}`}
                    className="w-8 h-8 rounded-lg bg-white hover:bg-zinc-100 text-zinc-700 border border-zinc-200 flex items-center justify-center transition"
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