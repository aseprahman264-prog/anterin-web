'use client';

import { useState } from 'react';
import {
  TicketPercent,
  Percent,
  BadgePercent,
  ShoppingBag,
  CheckCircle2,
  Trash2,
  Eye,
  Pencil,
  X,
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
  editingPromoId: string | null;
  onToggleActive: (id: string) => void;
  onEdit: (promo: StorePromo) => void;
  onDelete: (id: string, title: string) => void;
}

export default function PromoListCard({
  promos,
  editingPromoId,
  onToggleActive,
  onEdit,
  onDelete,
}: PromoListCardProps) {
  const [previewPromo, setPreviewPromo] = useState<StorePromo | null>(null);

  return (
    <>
      <div className="bg-white p-4 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3">
        <div className="flex items-center justify-between">
          <h3 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
            <TicketPercent className="w-4 h-4 text-[#00AA13]" />
            <span>Daftar Promo Toko</span>
          </h3>
          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 text-[11px] font-extrabold tabular-nums">
            {promos.length} Promo
          </span>
        </div>

        {promos.length === 0 ? (
          <div className="py-6 text-center text-xs text-zinc-500 space-y-1 bg-zinc-50/80 rounded-2xl border border-dashed border-zinc-200">
            <Percent className="w-5 h-5 text-[#00AA13]/50 mx-auto" />
            <p className="font-bold text-[#1F1F1F]">Belum ada promo aktif</p>
            <p className="text-[11px]">
              Upload poster promo di atas agar pelanggan makin tertarik jajan.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5">
            {promos.map((p) => {
              const discountLabel =
                p.discount_type === 'percent'
                  ? `${p.discount_value}%`
                  : `Rp ${p.discount_value.toLocaleString('id-ID')}`;
              const isBeingEdited = editingPromoId === p.id;

              return (
                <div
                  key={p.id}
                  className={`rounded-2xl border p-2.5 flex items-center gap-3 transition ${
                    isBeingEdited
                      ? 'bg-[#E6F7E8]/50 border-[#00AA13] ring-2 ring-[#00AA13]/15'
                      : p.is_active
                      ? 'bg-white border-[#00AA13]/30 shadow-2xs'
                      : 'bg-zinc-50 border-zinc-200 opacity-70'
                  }`}
                >
                  {/* Thumbnail Kecil Sisi Kiri */}
                  <button
                    type="button"
                    onClick={() => setPreviewPromo(p)}
                    title="Lihat Preview Promo"
                    className="w-20 h-16 rounded-xl overflow-hidden shrink-0 cursor-pointer group relative"
                  >
                    {p.banner_url ? (
                      <div className="w-full h-full bg-[#F4F6F4] border border-zinc-200/70 flex items-center justify-center">
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={p.banner_url}
                          alt={p.title}
                          className="w-full h-full object-contain group-hover:scale-105 transition"
                        />
                      </div>
                    ) : (
                      <div className="w-full h-full bg-gradient-to-br from-[#00AA13] to-[#007A0D] text-white p-1.5 flex flex-col items-center justify-center text-center relative overflow-hidden">
                        <TicketPercent
                          aria-hidden="true"
                          className="pointer-events-none absolute -right-2 -bottom-2 w-11 h-11 text-white/15 -rotate-12"
                        />
                        <span className="text-[8px] font-bold uppercase tracking-wider text-white/85 leading-none">
                          DISKON
                        </span>
                        <span className="text-xs font-black leading-tight mt-0.5 tabular-nums">
                          {discountLabel}
                        </span>
                      </div>
                    )}
                  </button>

                  {/* Konten Tengah + Aksi */}
                  <div className="flex-1 min-w-0 space-y-1">
                    <div className="flex items-center justify-between gap-1">
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 font-mono text-[10px] font-extrabold truncate">
                        <TicketPercent className="w-2.5 h-2.5 text-[#00AA13] shrink-0" />
                        <span className="truncate">{p.code}</span>
                      </span>

                      <div className="flex items-center gap-1 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewPromo(p)}
                          className="p-1 rounded-lg bg-sky-50 hover:bg-sky-600 text-sky-600 hover:text-white border border-sky-200/70 transition cursor-pointer"
                          title="Preview tampilan promo"
                        >
                          <Eye className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onEdit(p)}
                          className="p-1 rounded-lg bg-amber-50 hover:bg-amber-500 text-amber-600 hover:text-white border border-amber-200/70 transition cursor-pointer"
                          title="Edit promo"
                        >
                          <Pencil className="w-3 h-3" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onToggleActive(p.id)}
                          className={`inline-flex items-center gap-0.5 px-2 py-0.5 rounded-lg text-[10px] font-extrabold cursor-pointer transition ${
                            p.is_active
                              ? 'bg-[#00AA13] hover:bg-[#00880F] text-white'
                              : 'bg-zinc-200 text-zinc-700'
                          }`}
                          title="Ubah status aktif"
                        >
                          <CheckCircle2 className="w-2.5 h-2.5" />
                          <span>{p.is_active ? 'Aktif' : 'Off'}</span>
                        </button>

                        <button
                          type="button"
                          onClick={() => onDelete(p.id, p.title)}
                          className="p-1 rounded-lg bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white border border-rose-200/60 transition cursor-pointer"
                          title="Hapus promo"
                        >
                          <Trash2 className="w-3 h-3" />
                        </button>
                      </div>
                    </div>

                    <p className="text-xs font-extrabold text-[#1F1F1F] truncate">
                      {p.title}
                    </p>

                    <div className="flex flex-wrap items-center gap-1">
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-[#E6F7E8]/80 text-[#00880F] text-[10px] font-extrabold">
                        <BadgePercent className="w-2.5 h-2.5 text-[#00AA13]" />
                        {discountLabel}
                      </span>
                      <span className="inline-flex items-center gap-0.5 px-1.5 py-0.5 rounded bg-sky-50 text-sky-700 text-[10px] font-bold">
                        <ShoppingBag className="w-2.5 h-2.5" />
                        Min. Rp {p.min_order.toLocaleString('id-ID')}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Modal Preview Proporsional Mengikuti Ukuran Asli Banner */}
      {previewPromo && (
        <div
          onClick={() => setPreviewPromo(null)}
          className="fixed inset-0 z-50 bg-[#1F1F1F]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden animate-in zoom-in-95 duration-150"
          >
            {/* Header Modal Preview (Ikon Eye, Tanpa Sparkles) */}
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#00880F]">
                <Eye className="w-3.5 h-3.5 text-[#00AA13]" />
                <span>Preview Tampilan Pembeli</span>
              </span>
              <button
                type="button"
                onClick={() => setPreviewPromo(null)}
                className="w-7 h-7 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Simulasi Kartu Promo Proporsional */}
            <div className="p-4 space-y-3">
              <div className="rounded-2xl border border-[#00AA13]/25 overflow-hidden bg-white shadow-sm">
                {previewPromo.banner_url ? (
                  <div className="w-full bg-[#F4F6F4] border-b border-zinc-100 overflow-hidden">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={previewPromo.banner_url}
                      alt={previewPromo.title}
                      className="w-full h-auto max-h-64 object-contain block"
                    />
                  </div>
                ) : (
                  <div className="bg-gradient-to-br from-[#00AA13] via-[#009911] to-[#007A0D] px-5 py-4 text-white flex items-center justify-between gap-3 relative overflow-hidden">
                    <TicketPercent
                      aria-hidden="true"
                      className="pointer-events-none absolute -right-4 -bottom-4 w-28 h-28 text-white/15 -rotate-12"
                    />
                    <div className="relative z-10">
                      <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                        Voucher Hemat Toko
                      </p>
                      <p className="text-2xl font-black tracking-tight mt-0.5 tabular-nums">
                        DISKON{' '}
                        {previewPromo.discount_type === 'percent'
                          ? `${previewPromo.discount_value}%`
                          : `Rp ${previewPromo.discount_value.toLocaleString('id-ID')}`}
                      </p>
                    </div>
                    <span className="relative z-10 inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 font-mono text-xs font-extrabold shrink-0">
                      <TicketPercent className="w-3.5 h-3.5 text-amber-300" />
                      {previewPromo.code}
                    </span>
                  </div>
                )}

                <div className="p-3.5 space-y-2">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-sm font-black text-[#1F1F1F]">
                      {previewPromo.title}
                    </p>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold shrink-0 ${
                        previewPromo.is_active
                          ? 'bg-[#E6F7E8] text-[#00880F]'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      {previewPromo.is_active ? 'Tayang' : 'Nonaktif'}
                    </span>
                  </div>

                  <div className="flex items-center justify-between pt-2 border-t border-dashed border-zinc-200 text-xs">
                    <span className="text-zinc-500 font-semibold">
                      Min. belanja Rp {previewPromo.min_order.toLocaleString('id-ID')}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-[#00AA13] text-white font-mono text-[11px] font-extrabold">
                      {previewPromo.code}
                    </span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    const target = previewPromo;
                    setPreviewPromo(null);
                    onEdit(target);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Pencil className="w-3.5 h-3.5" />
                  <span>Edit Promo Ini</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewPromo(null)}
                  className="px-4 py-2.5 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-xs font-extrabold transition cursor-pointer"
                >
                  Tutup
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}