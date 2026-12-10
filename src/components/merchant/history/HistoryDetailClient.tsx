/* eslint-disable @typescript-eslint/no-explicit-any */
/* eslint-disable @next/next/no-img-element */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  ReceiptText,
  Printer,
  Utensils,
  Store,
  MapPin,
  Bike,
  CheckCircle2,
  XCircle,
  FileText,
  ShieldCheck,
} from 'lucide-react';

interface HistoryDetailClientProps {
  orderId: string;
}

export default function HistoryDetailClient({ orderId }: HistoryDetailClientProps) {
  const [loading, setLoading] = useState(true);
  const [order, setOrder] = useState<any | null>(null);

  useEffect(() => {
    let active = true;

    (async () => {
      const { data, error } = await supabase
        .from('orders')
        .select(
          `
          *,
          merchants(store_name, address),
          profiles(full_name, phone),
          drivers(
            plate_number,
            vehicle_type,
            photo_url,
            profiles(full_name, phone, avatar_url)
          ),
          order_items(*, products(name))
        `
        )
        .eq('id', orderId)
        .maybeSingle();

      if (!error && active && data) {
        setOrder(data);
      } else if (error && active) {
        const { data: fallbackData } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name))')
          .eq('id', orderId)
          .maybeSingle();

        if (active && fallbackData) {
          setOrder(fallbackData);
        }
      }

      if (active) setLoading(false);
    })();

    return () => {
      active = false;
    };
  }, [orderId]);

  if (loading) {
    return <AnterinLoader fullScreen message="Memuat bukti transaksi..." />;
  }

  if (!order) {
    return (
      <div className="max-w-xl mx-auto py-12 px-4 text-center space-y-4">
        <div className="bg-white p-8 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
          <ReceiptText className="w-10 h-10 text-zinc-400 mx-auto" />
          <h1 className="text-base font-black text-[#1F1F1F]">Transaksi Tidak Ditemukan</h1>
          <p className="text-xs text-zinc-500">
            Data pesanan tidak tersedia atau sudah dihapus dari sistem.
          </p>
          <Link
            href="/merchant/history"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Riwayat</span>
          </Link>
        </div>
      </div>
    );
  }

  const statusLower = String(order.status || '').toLowerCase();
  const isCompleted = ['completed', 'delivered', 'done'].includes(statusLower);
  const items = Array.isArray(order.order_items) ? order.order_items : [];

  // Perhitungan rincian harga
  const rawSubtotal =
    order.subtotal !== null && order.subtotal !== undefined
      ? Number(order.subtotal)
      : order.items_total !== null && order.items_total !== undefined
      ? Number(order.items_total)
      : items.reduce((acc: number, it: any) => {
          const q = Number(it.quantity || 1);
          const p = Number(it.price ?? it.unit_price ?? 0);
          return acc + (it.subtotal !== undefined ? Number(it.subtotal) : p * q);
        }, 0);

  const discountAmount = Number(order.discount_amount || 0);
  const deliveryFee = Number(order.delivery_fee || 0);
  const appFee = Number(order.service_fee ?? order.app_fee ?? 0);
  const netMerchantRevenue = Math.max(0, rawSubtotal - discountAmount);
  const grandTotalBuyer =
    order.total_amount !== null && order.total_amount !== undefined
      ? Number(order.total_amount)
      : order.total_price !== null && order.total_price !== undefined
      ? Number(order.total_price)
      : netMerchantRevenue + deliveryFee + appFee;

  const storeName = order.merchants?.store_name || 'Mitra Toko ANTERiN';
  const storeAddress = order.merchants?.address || 'Lokasi Toko Terdaftar';
  const customerName =
    order.profiles?.full_name || order.customer_name || 'Pelanggan ANTERiN';
  const driverProfile = order.drivers?.profiles;
  const driverName = driverProfile?.full_name || null;
  const driverPhoto = order.drivers?.photo_url || driverProfile?.avatar_url;

  const formattedDate = new Date(order.created_at).toLocaleDateString('id-ID', {
    weekday: 'long',
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  });
  const formattedTime = new Date(order.created_at).toLocaleTimeString('id-ID', {
    hour: '2-digit',
    minute: '2-digit',
  });

  return (
    <div className="max-w-2xl mx-auto space-y-4 pb-10">
      {/* CSS Khusus Cetak agar warna hijau tercetak & tombol navigasi tersembunyi */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden;
          }
          #anterin-receipt-sheet,
          #anterin-receipt-sheet * {
            visibility: visible;
            -webkit-print-color-adjust: exact !important;
            print-color-adjust: exact !important;
          }
          #anterin-receipt-sheet {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
            box-shadow: none !important;
            border: none !important;
          }
        }
      `}</style>

      {/* Bar Aksi Atas (Tidak ikut tercetak saat Print) */}
      <div className="bg-white p-3.5 sm:p-4 rounded-3xl border border-zinc-200/85 shadow-xs flex items-center justify-between gap-3 print:hidden">
        <Link
          href="/merchant/history"
          className="inline-flex items-center gap-2 px-3.5 py-2 rounded-2xl bg-zinc-100 hover:bg-[#E6F7E8] text-[#1F1F1F] hover:text-[#00880F] text-xs font-extrabold transition"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali</span>
        </Link>

        <button
          type="button"
          onClick={() => window.print()}
          className="px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-2xs transition cursor-pointer"
        >
          <Printer className="w-3.5 h-3.5" />
          <span>Cetak Struk</span>
        </button>
      </div>

      {/* KERTAS STRUK RESMI ALA GOJEK / GOFOOD VERSI ANTERiN */}
      <div
        id="anterin-receipt-sheet"
        className="bg-zinc-100/90 p-3 sm:p-6 rounded-3xl border border-zinc-200/80 shadow-xs space-y-5"
      >
        {/* Kartu Struk Utama */}
        <div className="bg-white rounded-3xl overflow-hidden shadow-sm border border-zinc-200/70">
          {/* Header Banner Hijau Gojek */}
          <div className="bg-gradient-to-r from-[#00AA13] to-[#00880F] px-5 sm:px-7 py-4 text-white flex items-center justify-between gap-3">
            <div className="flex items-center gap-2">
              <span className="w-7 h-7 rounded-full bg-white text-[#00AA13] flex items-center justify-center shadow-2xs">
                <Utensils className="w-3.5 h-3.5" />
              </span>
              <span className="font-black text-base sm:text-lg tracking-tight">
                ANTERiN <span className="font-semibold text-white/90 text-xs">Food</span>
              </span>
            </div>

            <div className="text-right text-[11px] sm:text-xs leading-snug">
              <p className="font-extrabold">{formattedDate}</p>
              <p className="text-white/90 font-mono">
                ID pesanan: ORD-{String(order.id).slice(0, 8).toUpperCase()}
              </p>
            </div>
          </div>

          {/* Isi Konten Struk */}
          <div className="p-5 sm:p-7 space-y-6">
            {/* Ucapan & Ikon Makanan */}
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <h2 className="text-lg sm:text-xl font-black text-[#1F1F1F]">
                  {isCompleted
                    ? 'Makasih udah pesan di ANTERiN'
                    : 'Pesanan ini telah dibatalkan'}
                </h2>
                <p className="text-xs text-zinc-500">
                  {isCompleted
                    ? 'Bukti rincian transaksi resmi mitra penjual & pelanggan.'
                    : order.cancel_reason || 'Transaksi dibatalkan sebelum selesai diantar.'}
                </p>
              </div>

              <div className="w-12 h-12 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
                <Utensils className="w-6 h-6" />
              </div>
            </div>

            {/* Banner Highlight Total Dibayar / Pendapatan Toko */}
            <div className="px-4 sm:px-5 py-3.5 rounded-2xl bg-zinc-100/90 border border-zinc-200/70 flex items-center justify-between gap-2">
              <div>
                <span className="text-xs sm:text-sm font-extrabold text-zinc-700 block">
                  {isCompleted ? 'Pendapatan Bersih Toko' : 'Total Nilai Pesanan'}
                </span>
                <span className="text-[10px] text-zinc-500">
                  Total bayar pembeli: Rp {grandTotalBuyer.toLocaleString('id-ID')}
                </span>
              </div>
              <span
                className={`text-xl sm:text-2xl font-black tabular-nums ${
                  isCompleted ? 'text-[#00AA13]' : 'text-zinc-400 line-through'
                }`}
              >
                Rp {netMerchantRevenue.toLocaleString('id-ID')}
              </span>
            </div>

            {/* Grid 2 Kolom: Rincian Pesanan (Kiri) & Detail Pengantaran (Kanan) */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-5 items-start">
              {/* KOLOM KIRI: Rincian Pesanan */}
              <div className="md:col-span-6 space-y-2.5">
                <h3 className="text-xs sm:text-sm font-black text-[#1F1F1F]">
                  Rincian pesanan
                </h3>

                <div className="p-4 rounded-2xl bg-zinc-50/90 border border-zinc-200/75 space-y-3 text-xs">
                  {items.length === 0 ? (
                    <p className="text-zinc-500">Detail item menu tidak tersedia.</p>
                  ) : (
                    <div className="space-y-2.5">
                      {items.map((item: any, idx: number) => {
                        const qty = Number(item.quantity || 1);
                        const unitPrice = Number(item.price ?? item.unit_price ?? 0);
                        const lineTotal =
                          item.subtotal !== undefined ? Number(item.subtotal) : unitPrice * qty;
                        const pName =
                          item.products?.name || item.product_name || item.name || 'Menu Toko';

                        return (
                          <div
                            key={item.id || idx}
                            className="flex items-start justify-between gap-2"
                          >
                            <div className="flex items-start gap-2 min-w-0">
                              <span className="font-extrabold text-zinc-500 shrink-0">
                                {qty}
                              </span>
                              <div className="min-w-0">
                                <p className="font-bold text-[#1F1F1F] leading-snug">
                                  {pName}
                                </p>
                                {item.notes && (
                                  <p className="text-[10px] text-zinc-500 mt-0.5">
                                    Catatan: {item.notes}
                                  </p>
                                )}
                              </div>
                            </div>

                            <div className="text-right shrink-0 tabular-nums">
                              <span className="text-[11px] text-zinc-400 mr-2">
                                @ Rp{unitPrice.toLocaleString('id-ID')}
                              </span>
                              <span className="font-extrabold text-[#1F1F1F]">
                                Rp{lineTotal.toLocaleString('id-ID')}
                              </span>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}

                  {/* Garis Pemisah Rincian Biaya */}
                  <div className="pt-3 border-t border-zinc-200/80 space-y-1.5 text-xs">
                    <div className="flex items-center justify-between font-bold text-[#1F1F1F]">
                      <span>Total harga menu</span>
                      <span className="tabular-nums">
                        Rp{rawSubtotal.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {discountAmount > 0 && (
                      <div className="flex items-center justify-between text-[#00AA13] font-semibold">
                        <span>Diskon promo toko</span>
                        <span className="tabular-nums">
                          -Rp{discountAmount.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}

                    <div className="flex items-center justify-between text-zinc-600">
                      <span>Ongkir kurir</span>
                      <span className="tabular-nums">
                        Rp{deliveryFee.toLocaleString('id-ID')}
                      </span>
                    </div>

                    {appFee > 0 && (
                      <div className="flex items-center justify-between text-zinc-600">
                        <span>Biaya jasa aplikasi</span>
                        <span className="tabular-nums">
                          Rp{appFee.toLocaleString('id-ID')}
                        </span>
                      </div>
                    )}
                  </div>

                  {/* Total Pembayaran & Metode */}
                  <div className="pt-3 border-t border-zinc-200/80 space-y-1 text-xs">
                    <div className="flex items-center justify-between font-black text-[#1F1F1F]">
                      <span>Total pembayaran</span>
                      <span className="tabular-nums">
                        Rp{grandTotalBuyer.toLocaleString('id-ID')}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-zinc-500">
                      <span className="capitalize">
                        Dibayar ({order.payment_method || 'Tunai / Saldo'})
                      </span>
                      <span className="tabular-nums">
                        Rp{grandTotalBuyer.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* KOLOM KANAN: Detail Pengantaran */}
              <div className="md:col-span-6 space-y-2.5">
                <h3 className="text-xs sm:text-sm font-black text-[#1F1F1F]">
                  Detail pengantaran
                </h3>

                <div className="space-y-3.5 text-xs">
                  {/* Titik Asal (Toko) */}
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-[#00AA13] text-white flex items-center justify-center shrink-0 mt-0.5">
                      <Store className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] text-zinc-400">
                        Dipesan pukul {formattedTime} dari
                      </p>
                      <p className="font-extrabold text-[#1F1F1F] text-xs sm:text-sm">
                        {storeName}
                      </p>
                      <p className="text-[11px] text-zinc-500 leading-relaxed mt-0.5">
                        {storeAddress}
                      </p>
                    </div>
                  </div>

                  {/* Titik Tujuan (Pelanggan) */}
                  <div className="flex items-start gap-2.5">
                    <span className="w-6 h-6 rounded-full bg-orange-500 text-white flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-3.5 h-3.5" />
                    </span>
                    <div className="min-w-0">
                      <p className="text-[11px] text-zinc-400">Tujuan pengantaran ke</p>
                      <p className="font-extrabold text-[#1F1F1F] text-xs sm:text-sm">
                        {customerName}
                      </p>
                      <p className="text-[11px] text-zinc-500 leading-relaxed mt-0.5">
                        {order.delivery_address || 'Alamat pengantaran pelanggan'}
                      </p>
                    </div>
                  </div>

                  {/* Info Kurir */}
                  {driverName && (
                    <div className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/75 flex items-center gap-3">
                      {driverPhoto ? (
                        <img
                          src={driverPhoto}
                          alt={driverName}
                          className="w-10 h-10 rounded-xl object-cover border border-zinc-200 shrink-0"
                        />
                      ) : (
                        <div className="w-10 h-10 rounded-xl bg-[#00AA13] text-white font-extrabold text-sm flex items-center justify-center shrink-0">
                          {driverName.charAt(0).toUpperCase()}
                        </div>
                      )}
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#1F1F1F] truncate">{driverName}</p>
                        <p className="text-[11px] text-zinc-500 font-semibold capitalize">
                          {order.drivers?.plate_number || 'Mitra Kurir'} •{' '}
                          {order.drivers?.vehicle_type || 'Motor'}
                        </p>
                      </div>
                    </div>
                  )}

                  {/* Status Akhir Order */}
                  <div className="pt-1 flex items-center gap-2">
                    {isCompleted ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 text-[11px] font-extrabold">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#00AA13]" />
                        <span>Pesanan Selesai &amp; Dana Masuk Saldo Toko</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-50 text-[#E60023] border border-rose-200 text-[11px] font-extrabold">
                        <XCircle className="w-3.5 h-3.5 text-[#E60023]" />
                        <span>Pesanan Dibatalkan</span>
                      </span>
                    )}
                  </div>

                  {order.notes && (
                    <div className="p-2.5 rounded-xl bg-amber-50/80 border border-amber-200 text-[11px] text-zinc-700 flex items-start gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-amber-500 shrink-0 mt-0.5" />
                      <span>Catatan: &ldquo;{order.notes}&rdquo;</span>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Footer Struk Resmi ANTERiN */}
        <div className="text-center space-y-2.5 px-3 pt-1">
          <p className="text-[11px] text-zinc-500 max-w-lg mx-auto leading-relaxed">
            Total harga final adalah harga yang dibayarkan ketika pesanan selesai. Bukti
            transaksi ini diterbitkan secara otomatis oleh sistem Mitra Penjual ANTERiN.
          </p>

          <div className="pt-2 flex flex-col items-center justify-center gap-1">
            <div className="inline-flex items-center gap-1.5 font-black text-sm text-[#1F1F1F]">
              <span className="w-5 h-5 rounded-full bg-[#00AA13] text-white flex items-center justify-center">
                <Bike className="w-3 h-3" />
              </span>
              <span>ANTERiN</span>
            </div>
            <p className="text-[10px] text-zinc-400 flex items-center gap-1">
              <ShieldCheck className="w-3 h-3 text-[#00AA13]" />
              <span>Layanan Pesan Antar Makanan &amp; Kebutuhan Harian</span>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}