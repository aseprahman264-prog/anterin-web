'use client';

import { useState } from 'react';
import {
  TicketPercent,
  Layers,
  ShoppingBag,
  CopyCheck,
  Eye,
  X,
  Check,
  BadgePercent,
} from 'lucide-react';

export interface PromoTemplate {
  id: string;
  title: string;
  suggested_code: string;
  description?: string | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order: number;
  banner_url?: string | null;
  badge_label?: string | null;
}

interface PromoTemplatesStripProps {
  templates: PromoTemplate[];
  selectedTemplateId?: string | null;
  onApplyTemplate: (template: PromoTemplate) => void;
}

export default function PromoTemplatesStrip({
  templates,
  selectedTemplateId,
  onApplyTemplate,
}: PromoTemplatesStripProps) {
  const [previewTpl, setPreviewTpl] = useState<PromoTemplate | null>(null);

  if (templates.length === 0) return null;

  return (
    <>
      <div className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3.5">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-9 h-9 rounded-xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
              <Layers className="w-4 h-4" />
            </span>
            <div className="min-w-0">
              <h2 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                Template Voucher Resmi ANTERiN
              </h2>
              <p className="text-[11px] text-zinc-500 truncate">
                Pilih template siap pakai dari Admin — klik Pakai untuk langsung mengisi form &amp; banner
              </p>
            </div>
          </div>

          <span className="px-2.5 py-0.5 rounded-full bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 text-[11px] font-extrabold shrink-0 tabular-nums">
            {templates.length} Template
          </span>
        </div>

        {/* Grid 2 Kolom dengan Visual Banner Penuh Proporsional */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {templates.map((tpl) => {
            const discountLabel =
              tpl.discount_type === 'percent'
                ? `${tpl.discount_value}%`
                : `Rp ${tpl.discount_value.toLocaleString('id-ID')}`;
            const isSelected = selectedTemplateId === tpl.id;

            return (
              <div
                key={tpl.id}
                className={`rounded-2xl border overflow-hidden flex flex-col justify-between transition ${
                  isSelected
                    ? 'border-[#00AA13] bg-[#E6F7E8]/35 ring-2 ring-[#00AA13]/15'
                    : 'border-zinc-200/90 hover:border-[#00AA13]/50 bg-white'
                }`}
              >
                {/* Bagian Atas: Visual Banner 21:8 atau Kartu Hijau Gojek */}
                <div>
                  {tpl.banner_url ? (
                    <button
                      type="button"
                      onClick={() => setPreviewTpl(tpl)}
                      title="Klik untuk memperbesar pratinjau banner"
                      className="relative w-full aspect-[21/8] bg-[#F4F6F4] border-b border-zinc-100 overflow-hidden block cursor-pointer group"
                    >
                      {/* eslint-disable-next-line @next/next/no-img-element */}
                      <img
                        src={tpl.banner_url}
                        alt={tpl.title}
                        className="w-full h-full object-cover group-hover:scale-[1.02] transition duration-200"
                      />
                      {tpl.badge_label && (
                        <span className="absolute top-2.5 right-2.5 px-2.5 py-0.5 rounded-full bg-amber-400 text-[#1F1F1F] text-[10px] font-black shadow-xs">
                          {tpl.badge_label}
                        </span>
                      )}
                    </button>
                  ) : (
                    <div className="relative w-full aspect-[21/8] bg-gradient-to-r from-[#00AA13] via-[#009911] to-[#007A0D] px-4 py-3 text-white flex items-center justify-between gap-3 overflow-hidden">
                      <TicketPercent
                        aria-hidden="true"
                        className="pointer-events-none absolute -right-3 -bottom-4 w-24 h-24 text-white/15 -rotate-12"
                      />
                      <div className="relative z-10 min-w-0">
                        <span className="text-[10px] font-bold uppercase tracking-wider text-white/85 block">
                          Voucher Resmi ANTERiN
                        </span>
                        <span className="text-xl sm:text-2xl font-black tracking-tight leading-tight block mt-0.5 tabular-nums">
                          DISKON {discountLabel}
                        </span>
                      </div>
                      {tpl.badge_label && (
                        <span className="relative z-10 px-2.5 py-1 rounded-full bg-amber-400 text-[#1F1F1F] text-[10px] font-black shrink-0">
                          {tpl.badge_label}
                        </span>
                      )}
                    </div>
                  )}

                  {/* Bagian Tengah: Info Kode, Judul, & Syarat */}
                  <div className="p-3.5 space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                        {tpl.title}
                      </p>
                      <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25 font-mono text-[10px] font-extrabold shrink-0">
                        <TicketPercent className="w-2.5 h-2.5 text-[#00AA13]" />
                        {tpl.suggested_code}
                      </span>
                    </div>

                    <div className="flex items-center justify-between gap-2 pt-0.5">
                      <div className="flex flex-wrap items-center gap-1.5 min-w-0">
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-[#E6F7E8]/80 text-[#00880F] text-[10px] font-extrabold">
                          <BadgePercent className="w-3 h-3 text-[#00AA13]" />
                          Diskon {discountLabel}
                        </span>
                        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 text-[10px] font-bold">
                          <ShoppingBag className="w-3 h-3" />
                          Min. Rp {tpl.min_order.toLocaleString('id-ID')}
                        </span>
                      </div>

                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => setPreviewTpl(tpl)}
                          className="p-1.5 rounded-xl bg-zinc-50 hover:bg-sky-50 text-sky-600 border border-zinc-200 hover:border-sky-200 transition cursor-pointer"
                          title="Lihat detail template"
                        >
                          <Eye className="w-3.5 h-3.5" />
                        </button>

                        <button
                          type="button"
                          onClick={() => onApplyTemplate(tpl)}
                          className="py-1.5 px-3 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white text-[11px] font-extrabold flex items-center gap-1.5 whitespace-nowrap shadow-2xs transition cursor-pointer"
                        >
                          <CopyCheck className="w-3.5 h-3.5 shrink-0" />
                          <span>Pakai</span>
                        </button>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Modal Preview Template */}
      {previewTpl && (
        <div
          onClick={() => setPreviewTpl(null)}
          className="fixed inset-0 z-50 bg-[#1F1F1F]/65 backdrop-blur-xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="bg-white w-full max-w-md rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden"
          >
            <div className="px-4 py-3 border-b border-zinc-100 flex items-center justify-between">
              <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-[#00880F]">
                <Eye className="w-3.5 h-3.5 text-[#00AA13]" />
                <span>Detail Template Resmi ANTERiN</span>
              </span>
              <button
                type="button"
                onClick={() => setPreviewTpl(null)}
                className="w-7 h-7 rounded-full bg-zinc-100 hover:bg-zinc-200 text-zinc-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3">
              {previewTpl.banner_url ? (
                <div className="rounded-2xl border border-zinc-200 bg-[#F4F6F4] overflow-hidden">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={previewTpl.banner_url}
                    alt={previewTpl.title}
                    className="w-full h-auto max-h-64 object-contain block"
                  />
                </div>
              ) : (
                <div className="rounded-2xl bg-gradient-to-br from-[#00AA13] via-[#009911] to-[#007A0D] p-5 text-white flex items-center justify-between gap-3 relative overflow-hidden">
                  <TicketPercent
                    aria-hidden="true"
                    className="pointer-events-none absolute -right-4 -bottom-4 w-28 h-28 text-white/15 -rotate-12"
                  />
                  <div className="relative z-10">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-white/85">
                      {previewTpl.badge_label || 'Template Resmi ANTERiN'}
                    </p>
                    <p className="text-2xl font-black mt-0.5 tabular-nums">
                      DISKON{' '}
                      {previewTpl.discount_type === 'percent'
                        ? `${previewTpl.discount_value}%`
                        : `Rp ${previewTpl.discount_value.toLocaleString('id-ID')}`}
                    </p>
                  </div>
                  <span className="relative z-10 px-2.5 py-1 rounded-lg bg-white/15 border border-white/25 font-mono text-xs font-extrabold shrink-0">
                    {previewTpl.suggested_code}
                  </span>
                </div>
              )}

              <div className="space-y-1">
                <h3 className="text-sm font-black text-[#1F1F1F]">{previewTpl.title}</h3>
                {previewTpl.description && (
                  <p className="text-xs text-zinc-500 leading-relaxed">{previewTpl.description}</p>
                )}
              </div>

              <div className="p-3 rounded-2xl bg-[#E6F7E8]/65 border border-[#00AA13]/20 flex items-center justify-between text-xs">
                <span className="font-semibold text-zinc-700">
                  Min. Belanja: Rp {previewTpl.min_order.toLocaleString('id-ID')}
                </span>
                <span className="font-mono font-extrabold text-[#00880F]">
                  Kode: {previewTpl.suggested_code}
                </span>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <button
                  type="button"
                  onClick={() => {
                    const chosen = previewTpl;
                    setPreviewTpl(null);
                    onApplyTemplate(chosen);
                  }}
                  className="flex-1 py-2.5 rounded-xl bg-[#00AA13] hover:bg-[#00880F] text-white text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Check className="w-4 h-4" />
                  <span>Gunakan Template Ini</span>
                </button>
                <button
                  type="button"
                  onClick={() => setPreviewTpl(null)}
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