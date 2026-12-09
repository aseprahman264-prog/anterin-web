'use client';

import {
  TicketPercent,
  Percent,
  BadgePercent,
  ShoppingBag,
  CheckCircle2,
  Trash2,
} from 'lucide-react';

export interface StorePromo {
  id: string;
  title: string;
  code: string;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order: number;
  banner_url?: string | null;
  is_active: boolean;
}

interface PromoListCardProps {
  promos: StorePromo[];
  onToggleActive: (id: string) => void;
  onDelete: (id: string, title: string) => void;
}

export default function PromoListCard({
  promos,
  onToggleActive,
  onDelete,
}: PromoListCardProps) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
      <div className="flex items-center justify-between">
        <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
          <TicketPercent className="w-4 h-4 text-[#2ECC71]" />
          <span>Daftar Promo Toko</span>
        </h3>
        <span className="px-2.5 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 text-[11px] font-extrabold">
          {promos.length} Promo
        </span>
      </div>

      {promos.length === 0 ? (
        <div className="py-8 text-center text-xs text-zinc-500 space-y-1.5 bg-zinc-50/80 rounded-2xl border border-dashed border-zinc-200">
          <Percent className="w-7 h-7 text-[#2ECC71]/50 mx-auto" />
          <p className="font-bold text-[#1F1F1F]">Belum ada promo aktif</p>
          <p>Upload poster desain promo di atas agar pelanggan makin tertarik jajan.</p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          {promos.map((p) => (
            <div
              key={p.id}
              className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition ${
                p.is_active
                  ? 'bg-emerald-50/40 border-emerald-200/80'
                  : 'bg-zinc-50 border-zinc-200 opacity-65'
              }`}
            >
              <div>
                {p.banner_url ? (
                  <div className="relative aspect-video bg-[#1F1F1F] overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={p.banner_url}
                      alt={p.title}
                      className="w-full h-full object-cover"
                    />
                    <span className="absolute top-2 left-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-black/80 text-white font-mono text-[11px] font-extrabold shadow-xs">
                      <TicketPercent className="w-3 h-3 text-amber-400" />
                      {p.code}
                    </span>
                  </div>
                ) : (
                  <div className="px-3.5 pt-3.5 flex items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-lg bg-teal-50 text-teal-800 border border-teal-200 font-mono text-xs font-extrabold">
                      <TicketPercent className="w-3 h-3" />
                      {p.code}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[10px] font-extrabold">
                      Voucher
                    </span>
                  </div>
                )}

                <div className="p-3.5 space-y-1.5">
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] line-clamp-1">
                    {p.title}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                      <BadgePercent className="w-3 h-3" />
                      Diskon{' '}
                      {p.discount_type === 'percent'
                        ? `${p.discount_value}%`
                        : `Rp ${p.discount_value.toLocaleString('id-ID')}`}
                    </span>
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-100 text-sky-700 text-[11px] font-bold">
                      <ShoppingBag className="w-3 h-3" />
                      Min. Rp {p.min_order.toLocaleString('id-ID')}
                    </span>
                  </div>
                </div>
              </div>

              <div className="px-3.5 pb-3.5 pt-2 border-t border-zinc-200/70 flex items-center justify-between gap-2">
                <button
                  type="button"
                  onClick={() => onToggleActive(p.id)}
                  className={`inline-flex items-center gap-1 px-3 py-1.5 rounded-xl text-[11px] font-extrabold cursor-pointer transition ${
                    p.is_active
                      ? 'bg-[#2ECC71] text-white shadow-2xs'
                      : 'bg-zinc-200 text-zinc-700'
                  }`}
                >
                  <CheckCircle2 className="w-3 h-3" />
                  <span>{p.is_active ? 'Aktif' : 'Nonaktif'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => onDelete(p.id, p.title)}
                  className="p-2 rounded-xl bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white transition cursor-pointer"
                  title="Hapus promo"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}