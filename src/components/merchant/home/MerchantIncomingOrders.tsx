/* eslint-disable @next/next/no-img-element */
'use client';

import { useState } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import {
  Utensils,
  CheckCircle2,
  Flame,
  Lightbulb,
  BellRing,
  ShoppingBag,
  Banknote,
  QrCode,
  Clock,
  ChevronRight,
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

export interface TopSellingProduct {
  id: string;
  name: string;
  imageUrl?: string | null;
  soldCount: number;
  revenue: number;
}

interface MerchantIncomingOrdersProps {
  orders: MerchantHomeOrder[];
  topProducts?: TopSellingProduct[];
  acceptingId: string | null;
  onAcceptOrder: (order: MerchantHomeOrder) => void;
}

const EMPTY_ORDER_ICON_SRC = '/images/merchant/orders-empty.png';

export default function MerchantIncomingOrders({
  orders,
  topProducts = [],
  acceptingId,
  onAcceptOrder,
}: MerchantIncomingOrdersProps) {
  const [imgError, setImgError] = useState(false);

  const incomingOrders = orders.filter((o) => o.status === 'pending_merchant');

  return (
    <div className="space-y-3.5">
      {/* 1. PESANAN MASUK */}
      <div
        id="pesanan-masuk"
        className="bg-white rounded-3xl p-4 sm:p-5 border border-zinc-200/80 shadow-2xs space-y-3.5"
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-amber-50 border border-amber-200/80 text-amber-600 flex items-center justify-center shrink-0">
              <BellRing className="w-4.5 h-4.5" />
            </span>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h2 className="text-sm sm:text-base font-extrabold text-zinc-950 truncate">
                  Pesanan Masuk
                </h2>
                <span
                  className={`px-2 py-0.5 rounded-full text-[11px] font-black tabular-nums ${
                    incomingOrders.length > 0
                      ? 'bg-rose-600 text-white shadow-2xs'
                      : 'bg-[#E6F7E8] text-[#00AA13] border border-[#00AA13]/25'
                  }`}
                >
                  {incomingOrders.length}
                </span>
              </div>
              <p className="text-[11px] text-zinc-500 font-medium truncate">
                Konfirmasi pesanan baru untuk memanggil kurir
              </p>
            </div>
          </div>

          <Link
            href="/merchant/orders"
            className="text-xs font-bold text-[#00AA13] hover:text-[#00880F] inline-flex items-center gap-0.5 shrink-0"
          >
            <span>Semua Order</span>
            <ChevronRight className="w-3.5 h-3.5" />
          </Link>
        </div>

        {incomingOrders.length === 0 ? (
          <div className="py-5 px-4 rounded-2xl bg-zinc-50/80 border border-dashed border-zinc-200 flex flex-col items-center text-center">
            {!imgError ? (
              <div className="relative w-32 h-32 sm:w-36 sm:h-36 -mt-2 mb-0 flex items-center justify-center overflow-visible">
                <Image
                  src={EMPTY_ORDER_ICON_SRC}
                  alt="Belum ada pesanan masuk"
                  fill
                  unoptimized
                  sizes="144px"
                  onError={() => setImgError(true)}
                  className="object-contain scale-125 drop-shadow-[0_6px_10px_rgba(0,0,0,0.06)]"
                />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center mb-2">
                <ShoppingBag className="w-6 h-6" />
              </div>
            )}

            <p className="-mt-2 text-sm font-extrabold text-zinc-900">
              Belum ada pesanan masuk
            </p>
            <p className="text-xs text-zinc-500 max-w-xs mx-auto leading-relaxed mt-1">
              Pesanan baru dari pelanggan akan langsung muncul di sini untuk segera Anda terima.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {incomingOrders.map((o) => {
              const subtotal = o.subtotal_amount ?? o.subtotal ?? 0;
              const firstItemImage = o.order_items?.[0]?.products?.image_url;
              const isCod = o.payment_method?.toLowerCase() === 'cod';
              const isBusy = acceptingId === o.id;

              return (
                <div
                  key={o.id}
                  className="p-3.5 rounded-2xl bg-amber-50/35 border border-amber-300/80 space-y-3"
                >
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3 min-w-0">
                      {firstItemImage ? (
                        <img
                          src={firstItemImage}
                          alt="Menu"
                          className="w-12 h-12 rounded-2xl object-cover border border-zinc-200/80 shrink-0"
                        />
                      ) : (
                        <div className="w-12 h-12 rounded-2xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
                          <Utensils className="w-5 h-5" />
                        </div>
                      )}

                      <div className="min-w-0 space-y-1">
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="text-xs font-black text-zinc-900 font-mono">
                            #ORD-{o.id.slice(0, 4).toUpperCase()}
                          </span>
                          <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-amber-100 text-amber-800">
                            Baru
                          </span>
                          <span
                            className={`inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-[10px] font-extrabold ${
                              isCod
                                ? 'bg-zinc-900 text-white'
                                : 'bg-[#E6F7E8] text-[#00AA13]'
                            }`}
                          >
                            {isCod ? (
                              <>
                                <Banknote className="w-3 h-3" /> COD
                              </>
                            ) : (
                              <>
                                <QrCode className="w-3 h-3" /> Transfer
                              </>
                            )}
                          </span>
                        </div>

                        <p className="text-xs sm:text-sm font-extrabold text-zinc-950 truncate">
                          {o.profiles?.full_name || 'Pelanggan'}
                        </p>

                        <p className="text-[11px] text-zinc-500 font-medium inline-flex items-center gap-1">
                          <Clock className="w-3 h-3 text-amber-600" />
                          {new Date(o.created_at).toLocaleTimeString('id-ID', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="text-right shrink-0">
                      <span className="text-[10px] font-bold text-zinc-400 block">
                        Pendapatan
                      </span>
                      <p className="text-sm sm:text-base font-black text-[#00AA13] tabular-nums">
                        Rp {subtotal.toLocaleString('id-ID')}
                      </p>
                    </div>
                  </div>

                  <div className="flex flex-wrap gap-1.5">
                    {o.order_items?.map((item, idx) => (
                      <span
                        key={idx}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white border border-zinc-200/90 text-xs font-bold text-zinc-800"
                      >
                        <span>{item.products?.name || 'Menu'}</span>
                        <span className="text-[#00AA13] font-black">×{item.quantity}</span>
                      </span>
                    ))}
                  </div>

                  <button
                    type="button"
                    onClick={() => onAcceptOrder(o)}
                    disabled={isBusy}
                    className="w-full py-2.5 px-4 rounded-xl bg-[#00AA13] hover:bg-[#00880F] disabled:bg-zinc-200 text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer shadow-2xs"
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{isBusy ? 'Memproses...' : 'Terima Pesanan Sekarang'}</span>
                  </button>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* 2. MENU TERLARIS */}
      {topProducts.length > 0 && (
        <div className="rounded-3xl bg-[#161B2E] p-4 sm:p-5 text-white shadow-md space-y-3.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Flame className="w-4 h-4 text-amber-400" />
              <h2 className="text-sm sm:text-base font-extrabold">Menu Terlaris</h2>
            </div>
            <Link
              href="/merchant/products"
              className="text-xs font-bold text-[#00AA13] hover:text-emerald-300"
            >
              Lihat semua
            </Link>
          </div>

          <div className="divide-y divide-white/10">
            {topProducts.slice(0, 3).map((item, idx) => (
              <div
                key={item.id}
                className="py-2.5 first:pt-0 last:pb-0 flex items-center justify-between gap-3"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <span
                    className={`w-6 h-6 rounded-lg text-xs font-black flex items-center justify-center shrink-0 ${
                      idx === 0
                        ? 'bg-amber-400 text-zinc-950'
                        : idx === 1
                        ? 'bg-zinc-300 text-zinc-950'
                        : 'bg-amber-700 text-white'
                    }`}
                  >
                    {idx + 1}
                  </span>

                  {item.imageUrl ? (
                    <img
                      src={item.imageUrl}
                      alt={item.name}
                      className="w-10 h-10 rounded-xl object-cover border border-white/15 shrink-0"
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-white/10 flex items-center justify-center shrink-0">
                      <Utensils className="w-4 h-4 text-white/70" />
                    </div>
                  )}

                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-white truncate">
                      {item.name}
                    </p>
                    <p className="text-[11px] text-white/60 font-medium">
                      {item.soldCount} terjual
                    </p>
                  </div>
                </div>

                <span className="text-xs font-extrabold text-emerald-400 tabular-nums shrink-0">
                  Rp {item.revenue.toLocaleString('id-ID')}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 3. TIPS SUKSES */}
      <div className="rounded-2xl bg-amber-50/90 border border-amber-200/80 p-3.5 flex items-center gap-3">
        <div className="w-9 h-9 rounded-xl bg-amber-400/25 text-amber-700 flex items-center justify-center shrink-0">
          <Lightbulb className="w-5 h-5" />
        </div>
        <div className="min-w-0">
          <p className="text-xs font-extrabold text-zinc-900">Tips Sukses</p>
          <p className="text-[11px] text-zinc-600 leading-snug mt-0.5">
            Pastikan foto menu menarik dan deskripsi lengkap untuk meningkatkan penjualan!
          </p>
        </div>
      </div>
    </div>
  );
}