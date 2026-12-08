'use client';

import Image from 'next/image';
import { ReceiptText } from 'lucide-react';

export interface EarningOrderItem {
  id: string;
  orderCode: string;
  serviceType: string;
  grossFee: number;
  platformFee: number;
  netEarning: number;
  completedAt: string;
}

interface EarningsTransactionListProps {
  items: EarningOrderItem[];
}

export default function EarningsTransactionList({ items }: EarningsTransactionListProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <ReceiptText className="w-4 h-4 text-red-600" />
          Rincian Pendapatan Order
        </h2>
        <span className="text-[11px] font-bold text-zinc-400">{items.length} order</span>
      </div>

      {items.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/60">
          <div className="relative w-28 h-28 mb-2">
            <Image
              src="/images/driver/earnings-empty.png"
              alt="Belum ada pendapatan di periode ini"
              fill
              sizes="112px"
              className="object-contain"
            />
          </div>
          <p className="text-sm font-extrabold text-zinc-800">Belum Ada Pendapatan</p>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            Selesaikan pengantaran order untuk mulai mengumpulkan pendapatan ongkir.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const dateStr = new Date(item.completedAt).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-zinc-100 bg-zinc-50/70 space-y-2.5"
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-mono font-black text-zinc-800">
                      #{item.orderCode}
                    </span>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-red-50 text-red-600 border border-red-100">
                      {item.serviceType}
                    </span>
                  </div>
                  <span className="text-[11px] text-zinc-400 font-semibold">{dateStr}</span>
                </div>

                <div className="grid grid-cols-3 gap-2 pt-2 border-t border-zinc-200/70 text-xs">
                  <div>
                    <p className="text-[10px] text-zinc-400 font-bold">Ongkir Kotor</p>
                    <p className="font-bold text-zinc-700">
                      Rp {item.grossFee.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div>
                    <p className="text-[10px] text-zinc-400 font-bold">Potongan</p>
                    <p className="font-bold text-rose-600">
                      -Rp {item.platformFee.toLocaleString('id-ID')}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-[10px] text-emerald-700 font-bold">Bersih Masuk</p>
                    <p className="font-black text-emerald-600">
                      +Rp {item.netEarning.toLocaleString('id-ID')}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}