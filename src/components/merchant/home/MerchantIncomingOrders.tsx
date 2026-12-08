'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Store,
  ShoppingBag,
  Clock,
  CheckCircle2,
  ChevronRight,
  Utensils,
  PackageCheck,
  Sparkles,
  BellOff,
} from 'lucide-react';

export interface MerchantHomeOrderItem {
  quantity: number;
  unit_price: number;
  products?: {
    id: string;
    name: string;
    image_url?: string | null;
  } | null;
}

export interface MerchantHomeOrder {
  id: string;
  status: string;
  payment_method?: string | null;
  subtotal_amount?: number | null;
  subtotal?: number | null;
  created_at: string;
  profiles?: { full_name?: string | null } | null;
  order_items?: MerchantHomeOrderItem[] | null;
}

interface MerchantIncomingOrdersProps {
  orders: MerchantHomeOrder[];
  acceptingId: string | null;
  onAcceptOrder: (order: MerchantHomeOrder) => void;
}

const EMPTY_ORDER_ICON_SRC = '/images/merchant/orders-empty.png';

export default function MerchantIncomingOrders({
  orders,
  acceptingId,
  onAcceptOrder,
}: MerchantIncomingOrdersProps) {
  const [imgError, setImgError] = useState(false);

  const pendingOrders = orders.filter((o) => o.status === 'pending_merchant');

  return (
    <div
      id="pesanan-masuk"
      className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <span className="w-7 h-7 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Store className="w-4 h-4" />
          </span>
          <div>
            <h2 className="font-extrabold text-zinc-950 text-sm sm:text-base leading-none">
              Antrean Pesanan ({pendingOrders.length})
            </h2>
            <p className="text-[10px] font-semibold text-zinc-400 mt-1">
              Konfirmasi pesanan untuk memanggil kurir
            </p>
          </div>
        </div>

        <Link
          href="/merchant/orders"
          className="px-2.5 py-1.5 rounded-xl bg-zinc-100 hover:bg-zinc-200/70 text-[11px] font-extrabold text-zinc-700 flex items-center gap-0.5 transition"
        >
          <span>Semua</span>
          <ChevronRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      {pendingOrders.length === 0 ? (
        <div className="py-7 px-4 rounded-2xl bg-emerald-50/40 border border-dashed border-emerald-200/80 flex flex-col items-center text-center">
          {!imgError ? (
            <div className="relative w-24 h-24 sm:w-28 sm:h-28 mb-2.5">
              <Image
                src={EMPTY_ORDER_ICON_SRC}
                alt="Belum ada antrean pesanan baru"
                fill
                unoptimized
                sizes="112px"
                onError={() => setImgError(true)}
                className="object-contain drop-shadow-[0_8px_14px_rgba(16,185,129,0.16)]"
              />
            </div>
          ) : (
            <div className="relative w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-500 to-teal-600 text-white flex items-center justify-center mb-3 shadow-lg shadow-emerald-500/25">
              <ShoppingBag className="w-10 h-10 stroke-[2.2]" />
              <span className="absolute -top-1.5 -right-1.5 w-7 h-7 rounded-full bg-amber-400 text-zinc-950 flex items-center justify-center ring-2 ring-white shadow-xs">
                <Sparkles className="w-4 h-4" />
              </span>
            </div>
          )}

          <p className="text-sm font-extrabold text-zinc-900 inline-flex items-center gap-1.5">
            <BellOff className="w-4 h-4 text-emerald-600 shrink-0" />
            <span>Belum ada antrean pesanan baru</span>
          </p>

          <p className="text-xs text-zinc-500 font-medium mt-1.5 max-w-xs leading-relaxed inline-flex items-start justify-center gap-1.5">
            <span>
              Pastikan stok menu di katalog selalu update agar pelanggan mudah memesan.
            </span>
          </p>

          <Link
            href="/merchant/products"
            className="mt-4 inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-emerald-50 text-emerald-700 border border-emerald-200/90 text-[11px] font-extrabold shadow-2xs transition active:scale-95"
          >
            <PackageCheck className="w-4 h-4 text-emerald-600" />
            <span>Cek &amp; Update Stok Menu</span>
          </Link>
        </div>
      ) : (
        <div className="space-y-3">
          {pendingOrders.map((o) => {
            const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
            const isCod = o.payment_method?.toLowerCase() === 'cod';
            const isBusy = acceptingId === o.id;

            return (
              <div
                key={o.id}
                className="p-4 bg-zinc-50/60 hover:bg-white border border-zinc-200/90 hover:border-emerald-400 rounded-2xl space-y-3 transition"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-1.5">
                      <p className="font-extrabold text-sm text-zinc-950">
                        {o.profiles?.full_name || 'Pelanggan'}
                      </p>
                      <span
                        className={`text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md ${
                          isCod
                            ? 'bg-amber-100 text-amber-800'
                            : 'bg-emerald-100 text-emerald-800'
                        }`}
                      >
                        {!isCod ? 'Non-Tunai' : 'COD Tunai'}
                      </span>
                    </div>
                    <p className="text-[11px] font-semibold text-zinc-400 inline-flex items-center gap-1 mt-0.5">
                      <Clock className="w-3 h-3" />
                      Masuk pukul{' '}
                      {new Date(o.created_at).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </p>
                  </div>

                  <div className="text-right shrink-0">
                    <span className="text-[10px] font-bold text-zinc-400 block">Pendapatan</span>
                    <span className="text-sm font-black text-emerald-600">
                      Rp {subtotal.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>

                {/* Daftar Item dalam Pill Tag Kasir */}
                <div className="flex flex-wrap gap-1.5">
                  {o.order_items?.map((item, idx) => (
                    <span
                      key={idx}
                      className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-zinc-200 text-xs font-bold text-zinc-800"
                    >
                      <Utensils className="w-3 h-3 text-emerald-600 shrink-0" />
                      <span>{item.products?.name || 'Menu'}</span>
                      <span className="text-emerald-700 font-black">×{item.quantity}</span>
                    </span>
                  ))}
                </div>

                <button
                  type="button"
                  onClick={() => onAcceptOrder(o)}
                  disabled={isBusy}
                  className="w-full py-2.5 px-4 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer bg-emerald-600 hover:bg-emerald-700 disabled:bg-zinc-200 disabled:text-zinc-500 text-white shadow-sm"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  <span>{isBusy ? 'Memproses Pesanan...' : 'Terima & Panggil Kurir'}</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}