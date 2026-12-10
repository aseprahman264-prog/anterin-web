/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  Printer,
  Receipt,
  Copy,
  Check,
  Search,
  Banknote,
  QrCode,
  Tag,
} from 'lucide-react';

export default function MerchantReceiptsClient() {
  const [loading, setLoading] = useState(true);
  const [storeName, setStoreName] = useState('Mitra ANTERiN');
  const [storeAddress, setStoreAddress] = useState('');
  const [orders, setOrders] = useState<any[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<any | null>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [paperSize, setPaperSize] = useState<'58mm' | '80mm'>('58mm');
  const [receiptMode, setReceiptMode] = useState<'customer' | 'kitchen'>('customer');
  const [copied, setCopied] = useState(false);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      const { data: mData } = await supabase
        .from('merchants')
        .select('id, store_name, name, address')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        setStoreName(mData.store_name || mData.name || 'Mitra ANTERiN');
        setStoreAddress(mData.address || '');

        const { data: ordRows } = await supabase
          .from('orders')
          .select('*, order_items(*, products(name)), profiles(full_name)')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false })
          .limit(30);

        if (Array.isArray(ordRows) && ordRows.length > 0) {
          setOrders(ordRows);
          setSelectedOrder(ordRows[0]);
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const filteredOrders = useMemo(() => {
    if (!searchQuery.trim()) return orders;
    const q = searchQuery.toLowerCase();
    return orders.filter((ord) => {
      const code = String(ord.id).slice(0, 8).toLowerCase();
      const cust = String(ord.profiles?.full_name || ord.customer_name || '').toLowerCase();
      return code.includes(q) || cust.includes(q);
    });
  }, [orders, searchQuery]);

  const getOrderTotal = (ord: any) =>
    Number(ord?.subtotal_amount ?? ord?.subtotal ?? ord?.total_price ?? 0);

  const handlePrint = () => {
    window.print();
  };

  const handleCopyText = () => {
    if (!selectedOrder) return;
    const orderCode = String(selectedOrder.id).slice(0, 8).toUpperCase();
    const customerName =
      selectedOrder.profiles?.full_name || selectedOrder.customer_name || 'Pelanggan';
    const total = getOrderTotal(selectedOrder);
    const payMethod = String(selectedOrder.payment_method || 'COD').toUpperCase();

    const lines = [
      receiptMode === 'kitchen'
        ? `=== LABEL DAPUR / KEMASAN ===`
        : `=== ${storeName.toUpperCase()} ===`,
      `Order #${orderCode}`,
      `Pemesan: ${customerName}`,
      `Waktu: ${new Date(selectedOrder.created_at).toLocaleString('id-ID', {
        day: '2-digit',
        month: 'short',
        hour: '2-digit',
        minute: '2-digit',
      })}`,
      '--------------------------------',
      ...(selectedOrder.order_items || []).map((it: any) => {
        const itemName = it.products?.name || it.product_name || 'Menu';
        const linePrice = Number(
          it.subtotal ?? (it.unit_price ?? it.price ?? 0) * (it.quantity || 1)
        );
        return receiptMode === 'kitchen'
          ? `[ ] ${it.quantity}x ${itemName}`
          : `${it.quantity}x ${itemName} - Rp ${linePrice.toLocaleString('id-ID')}`;
      }),
      '--------------------------------',
      ...(receiptMode === 'customer'
        ? [`TOTAL: Rp ${total.toLocaleString('id-ID')}`, `Metode: ${payMethod}`]
        : [`Metode: ${payMethod}`, `Tempelkan pada kemasan pesanan`]),
    ].join('\n');

    void navigator.clipboard.writeText(lines);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat data nota..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* CSS Khusus Cetak Thermal */}
      <style jsx global>{`
        @media print {
          body * {
            visibility: hidden !important;
          }
          #thermal-receipt-area,
          #thermal-receipt-area * {
            visibility: visible !important;
          }
          #thermal-receipt-area {
            position: fixed !important;
            left: 0 !important;
            top: 0 !important;
            width: ${paperSize === '58mm' ? '58mm' : '80mm'} !important;
            padding: 8px !important;
            margin: 0 !important;
            border: none !important;
            background: #ffffff !important;
            color: #000000 !important;
          }
        }
      `}</style>

      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <Printer
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Link
            href="/merchant"
            aria-label="Kembali ke Beranda Mitra"
            className="w-10 h-10 rounded-2xl bg-zinc-100 hover:bg-[#E6F7E8] text-[#1F1F1F] hover:text-[#00AA13] flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <Printer className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Struk &amp; Cetak Nota
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0">
                Thermal {paperSize}
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Cetak nota dapur &amp; label kemasan pesanan untuk kurir ANTERiN
            </p>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
        {/* Kiri: Daftar Transaksi */}
        <div className="lg:col-span-6 bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
          <div className="p-3.5 sm:p-4 bg-zinc-50/70 border-b border-zinc-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold text-[#1F1F1F]">
                Pilih Transaksi ({filteredOrders.length})
              </p>
            </div>
            <div className="relative">
              <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
              <input
                type="text"
                placeholder="Cari kode order atau nama pelanggan..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-8 pr-3 py-2 bg-white border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>
          </div>

          <div className="divide-y divide-zinc-100 max-h-[460px] overflow-y-auto">
            {filteredOrders.length === 0 ? (
              <p className="p-8 text-center text-xs text-zinc-500">
                Belum ada transaksi yang sesuai.
              </p>
            ) : (
              filteredOrders.map((ord) => {
                const active = selectedOrder?.id === ord.id;
                const isCod = String(ord.payment_method || '').toLowerCase() === 'cod';
                return (
                  <button
                    key={ord.id}
                    type="button"
                    onClick={() => setSelectedOrder(ord)}
                    className={`w-full px-4 py-3 flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                      active ? 'bg-[#E6F7E8]/80' : 'hover:bg-zinc-50'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-black font-mono text-[#1F1F1F]">
                          #{String(ord.id).slice(0, 8).toUpperCase()}
                        </span>
                        <span
                          className={`inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded text-[9px] font-extrabold ${
                            isCod
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-[#E6F7E8] text-[#00AA13]'
                          }`}
                        >
                          {isCod ? <Banknote className="w-2.5 h-2.5" /> : <QrCode className="w-2.5 h-2.5" />}
                          {isCod ? 'COD' : 'Transfer'}
                        </span>
                      </div>
                      <p className="text-xs font-bold text-zinc-700 truncate mt-0.5">
                        {ord.profiles?.full_name || ord.customer_name || 'Pelanggan'}
                      </p>
                      <p className="text-[11px] text-zinc-400">
                        {new Date(ord.created_at).toLocaleString('id-ID', {
                          day: 'numeric',
                          month: 'short',
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </p>
                    </div>
                    <span className="text-xs font-black text-[#00AA13] tabular-nums shrink-0">
                      Rp {getOrderTotal(ord).toLocaleString('id-ID')}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Kanan: Pengaturan & Preview Struk Thermal */}
        <div className="lg:col-span-6 bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
          {/* Opsi Format Struk */}
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={() => setReceiptMode('customer')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                  receiptMode === 'customer'
                    ? 'bg-[#00AA13] text-white'
                    : 'bg-[#E6F7E8] text-[#00AA13]'
                }`}
              >
                Nota Pelanggan
              </button>
              <button
                type="button"
                onClick={() => setReceiptMode('kitchen')}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold inline-flex items-center gap-1 transition cursor-pointer ${
                  receiptMode === 'kitchen'
                    ? 'bg-[#00AA13] text-white'
                    : 'bg-[#E6F7E8] text-[#00AA13]'
                }`}
              >
                <Tag className="w-3 h-3" />
                Label Kemasan
              </button>
            </div>

            <div className="flex items-center gap-1 bg-zinc-100 p-1 rounded-xl">
              {(['58mm', '80mm'] as const).map((sz) => (
                <button
                  key={sz}
                  type="button"
                  onClick={() => setPaperSize(sz)}
                  className={`px-2.5 py-1 rounded-lg text-[10px] font-extrabold transition cursor-pointer ${
                    paperSize === sz
                      ? 'bg-[#00AA13] text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#1F1F1F]'
                  }`}
                >
                  {sz}
                </button>
              ))}
            </div>
          </div>

          {!selectedOrder ? (
            <div className="py-12 text-center text-xs text-zinc-500">
              Pilih pesanan di sebelah kiri untuk melihat pratinjau nota.
            </div>
          ) : (
            <>
              <div className="flex justify-center bg-zinc-100/70 p-4 rounded-2xl">
                <div
                  id="thermal-receipt-area"
                  className={`w-full ${
                    paperSize === '58mm' ? 'max-w-[270px]' : 'max-w-[340px]'
                  } p-4 rounded-xl bg-white border border-dashed border-zinc-300 font-mono text-xs text-[#1F1F1F] space-y-2.5 shadow-2xs`}
                >
                  <div className="text-center border-b border-dashed border-zinc-300 pb-2">
                    <p className="font-black text-sm uppercase tracking-tight">
                      {receiptMode === 'kitchen' ? 'LABEL KEMASAN ORDER' : storeName}
                    </p>
                    {receiptMode === 'customer' && storeAddress && (
                      <p className="text-[10px] text-zinc-500 mt-0.5">{storeAddress}</p>
                    )}
                  </div>

                  <div className="flex justify-between text-[11px]">
                    <span>No: #{String(selectedOrder.id).slice(0, 8).toUpperCase()}</span>
                    <span>
                      {new Date(selectedOrder.created_at).toLocaleTimeString('id-ID', {
                        hour: '2-digit',
                        minute: '2-digit',
                      })}
                    </span>
                  </div>
                  <p className="text-[11px]">
                    Pemesan:{' '}
                    <strong>
                      {selectedOrder.profiles?.full_name ||
                        selectedOrder.customer_name ||
                        'Pelanggan'}
                    </strong>
                  </p>

                  <div className="border-y border-dashed border-zinc-300 py-2 space-y-1.5">
                    {(selectedOrder.order_items || []).map((it: any, i: number) => {
                      const linePrice = Number(
                        it.subtotal ?? (it.unit_price ?? it.price ?? 0) * (it.quantity || 1)
                      );
                      return (
                        <div key={i} className="flex justify-between gap-2 text-[11px]">
                          <span>
                            {receiptMode === 'kitchen' ? '[ ] ' : ''}
                            {it.quantity}x {it.products?.name || it.product_name || 'Menu'}
                          </span>
                          {receiptMode === 'customer' && (
                            <span className="shrink-0">
                              Rp {linePrice.toLocaleString('id-ID')}
                            </span>
                          )}
                        </div>
                      );
                    })}
                  </div>

                  {receiptMode === 'customer' ? (
                    <>
                      <div className="flex justify-between font-black text-xs pt-0.5">
                        <span>TOTAL BAYAR</span>
                        <span>Rp {getOrderTotal(selectedOrder).toLocaleString('id-ID')}</span>
                      </div>
                      <div className="flex justify-between text-[10px] text-zinc-600">
                        <span>Pembayaran</span>
                        <span className="uppercase font-bold">
                          {selectedOrder.payment_method || 'COD'}
                        </span>
                      </div>
                    </>
                  ) : (
                    <p className="text-center text-[10px] font-bold">
                      Metode: {String(selectedOrder.payment_method || 'COD').toUpperCase()}
                    </p>
                  )}

                  <p className="text-center text-[10px] text-zinc-500 pt-1.5 border-t border-dashed border-zinc-200">
                    Terima kasih telah memesan via ANTERiN
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyText}
                  className="py-3 rounded-2xl bg-[#E6F7E8] hover:bg-emerald-100 text-[#00AA13] text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
                  <span>{copied ? 'Nota Tersalin' : 'Salin Teks Nota'}</span>
                </button>

                <button
                  type="button"
                  onClick={handlePrint}
                  className="py-3 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
                >
                  <Receipt className="w-4 h-4" />
                  <span>Cetak Nota</span>
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}