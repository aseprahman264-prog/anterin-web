'use client';

import { CheckCircle2, MapPin, Store, User } from 'lucide-react';

export interface CompletedOrderItem {
  id: string;
  created_at: string;
  delivery_address: string;
  delivery_fee: number;
  merchants?: { store_name?: string | null } | null;
  profiles?: { full_name?: string | null } | null;
}

interface HistoryOrderCardProps {
  order: CompletedOrderItem;
}

export default function HistoryOrderCard({ order }: HistoryOrderCardProps) {
  return (
    <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs hover:border-zinc-300 transition flex flex-col sm:flex-row sm:items-center justify-between gap-3.5">
      <div className="space-y-1.5 min-w-0">
        <div className="flex flex-wrap items-center gap-2">
          <span className="inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-700">
            <CheckCircle2 className="w-3 h-3" /> Selesai
          </span>
          <span className="text-[11px] font-medium text-zinc-400">
            {new Date(order.created_at).toLocaleString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            })}
          </span>
        </div>

        <div className="flex flex-wrap items-center gap-1.5 text-sm font-extrabold text-zinc-900">
          <span className="inline-flex items-center gap-1.5">
            <Store className="w-3.5 h-3.5 text-red-600 shrink-0" />
            <span>{order.merchants?.store_name || 'Mitra Toko'}</span>
          </span>
          <span className="text-zinc-400 font-normal">→</span>
          <span className="inline-flex items-center gap-1 text-zinc-700 font-bold">
            <User className="w-3.5 h-3.5 text-zinc-400 shrink-0" />
            <span>{order.profiles?.full_name || 'Pelanggan'}</span>
          </span>
        </div>

        <p className="text-xs text-zinc-500 flex items-start gap-1.5 leading-relaxed">
          <MapPin className="w-3.5 h-3.5 text-red-500 shrink-0 mt-0.5" />
          <span>{order.delivery_address}</span>
        </p>
      </div>

      <div className="pt-2.5 sm:pt-0 border-t sm:border-t-0 border-zinc-100 flex sm:flex-col items-center sm:items-end justify-between shrink-0">
        <p className="text-[10px] font-bold text-zinc-400 uppercase tracking-wider">
          Ongkir Diterima
        </p>
        <p className="text-base font-black text-emerald-600">
          + Rp {(order.delivery_fee || 0).toLocaleString('id-ID')}
        </p>
      </div>
    </div>
  );
}