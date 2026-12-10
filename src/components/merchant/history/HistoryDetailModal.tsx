/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import {
  X,
  ReceiptText,
  CheckCircle2,
  XCircle,
  User,
  Clock,
  Utensils,
  FileText,
} from 'lucide-react';

interface HistoryDetailModalProps {
  order: any | null;
  netRevenue: number;
  onClose: () => void;
}

export default function HistoryDetailModal({
  order,
  netRevenue,
  onClose,
}: HistoryDetailModalProps) {
  if (!order) return null;

  const statusLower = String(order.status || '').toLowerCase();
  const isCompleted = ['completed', 'delivered', 'done'].includes(statusLower);
  const items = Array.isArray(order.order_items) ? order.order_items : [];
  const customerName =
    order.profiles?.full_name || order.customer_name || 'Pelanggan ANTERiN';

  return (
    <div
      onClick={onClose}
      className="fixed inset-0 z-50 bg-[#1F1F1F]/70 backdrop-blur-xs flex items-end sm:items-center justify-center p-0 sm:p-4"
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-white w-full max-w-md rounded-t-3xl sm:rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden animate-in slide-in-from-bottom-4 duration-200 max-h-[88vh] flex flex-col"
      >
        {/* Header Struk */}
        <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between shrink-0">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center">
              <ReceiptText className="w-4 h-4" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-[#1F1F1F]">Rincian Transaksi</h3>
              <p className="text-[11px] font-mono text-zinc-500">
                #{String(order.id).slice(0, 8).toUpperCase()}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="w-8 h-8 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Isi Struk */}
        <div className="p-5 space-y-4 overflow-y-auto">
          <div className="flex items-center justify-between gap-2 p-3 rounded-2xl bg-zinc-50 border border-zinc-200/80">
            <div className="space-y-0.5 min-w-0">
              <p className="text-xs font-extrabold text-[#1F1F1F] flex items-center gap-1.5 truncate">
                <User className="w-3.5 h-3.5 text-sky-600 shrink-0" />
                <span>{customerName}</span>
              </p>
              <p className="text-[11px] text-zinc-500 flex items-center gap-1">
                <Clock className="w-3 h-3 text-amber-500 shrink-0" />
                <span>
                  {new Date(order.created_at).toLocaleDateString('id-ID', {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </span>
              </p>
            </div>

            <span
              className={`px-2.5 py-1 rounded-xl text-[11px] font-extrabold flex items-center gap-1 shrink-0 ${
                isCompleted
                  ? 'bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25'
                  : 'bg-rose-50 text-[#E60023] border border-rose-200'
              }`}
            >
              {isCompleted ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#00AA13]" />
                  <span>Selesai</span>
                </>
              ) : (
                <>
                  <XCircle className="w-3.5 h-3.5 text-[#E60023]" />
                  <span>Dibatalkan</span>
                </>
              )}
            </span>
          </div>

          {/* Daftar Menu Dipesan */}
          <div className="space-y-2">
            <p className="text-xs font-extrabold text-[#1F1F1F] flex items-center gap-1.5">
              <Utensils className="w-3.5 h-3.5 text-orange-500" />
              <span>Daftar Menu ({items.length} item)</span>
            </p>

            {items.length === 0 ? (
              <p className="text-xs text-zinc-500 bg-zinc-50 p-3 rounded-xl">
                Detail item tidak tersedia.
              </p>
            ) : (
              <div className="divide-y divide-zinc-100 border border-zinc-200/80 rounded-2xl overflow-hidden">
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
                      className="px-3.5 py-2.5 flex items-center justify-between gap-2 text-xs"
                    >
                      <div className="min-w-0">
                        <p className="font-extrabold text-[#1F1F1F] truncate">
                          <span className="text-[#00AA13] mr-1.5">{qty}x</span>
                          {pName}
                        </p>
                        {item.notes && (
                          <p className="text-[10px] text-zinc-500 truncate mt-0.5">
                            Catatan: {item.notes}
                          </p>
                        )}
                      </div>
                      <span className="font-extrabold text-[#1F1F1F] shrink-0 tabular-nums">
                        Rp {lineTotal.toLocaleString('id-ID')}
                      </span>
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {order.notes && (
            <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-200 text-xs text-zinc-700 flex items-start gap-2">
              <FileText className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
              <div>
                <p className="font-extrabold text-[#1F1F1F] text-[11px]">Catatan Pesanan:</p>
                <p className="mt-0.5">{order.notes}</p>
              </div>
            </div>
          )}

          {/* Ringkasan Pendapatan Toko */}
          <div className="p-3.5 rounded-2xl bg-[#E6F7E8]/70 border border-[#00AA13]/25 flex items-center justify-between">
            <span className="text-xs font-extrabold text-[#1F1F1F]">
              {isCompleted ? 'Pendapatan Bersih Toko' : 'Nilai Pesanan Dibatalkan'}
            </span>
            <span
              className={`text-base font-extrabold tabular-nums ${
                isCompleted ? 'text-[#00AA13]' : 'text-zinc-500 line-through'
              }`}
            >
              Rp {netRevenue.toLocaleString('id-ID')}
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}