'use client';

import Image from 'next/image';
import { CheckCircle2, Clock, LifeBuoy, MessageSquareReply } from 'lucide-react';
import { SupportCategory } from './SupportTicketForm';

export interface SupportTicketRecord {
  id: string;
  category: SupportCategory;
  order_code: string | null;
  subject: string;
  description: string;
  status: 'open' | 'in_progress' | 'resolved';
  admin_reply: string | null;
  created_at: string;
}

interface SupportTicketHistoryProps {
  tickets: SupportTicketRecord[];
}

const CATEGORY_LABELS: Record<SupportCategory, string> = {
  order_issue: 'Order',
  withdrawal: 'Pencairan',
  account_doc: 'Dokumen',
  app_bug: 'Aplikasi',
  other: 'Lainnya',
};

export default function SupportTicketHistory({ tickets }: SupportTicketHistoryProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <LifeBuoy className="w-4 h-4 text-red-600" />
          Riwayat Laporan Bantuan
        </h2>
        <span className="text-[11px] font-bold text-zinc-400">{tickets.length} tiket</span>
      </div>

      {tickets.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/60">
          <div className="relative w-32 h-32 mb-2">
            <Image
              src="/images/driver/support-empty.png?v=2"
              alt="Belum ada tiket laporan"
              fill
              unoptimized
              sizes="128px"
              className="object-contain"
            />
          </div>
          <p className="text-sm font-extrabold text-zinc-800">Belum Ada Tiket Laporan</p>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            Riwayat kendala yang pernah kamu kirimkan akan muncul di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {tickets.map((t) => {
            const dateStr = new Date(t.created_at).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={t.id}
                className="p-4 rounded-2xl border border-zinc-100 bg-zinc-50/70 space-y-2.5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-zinc-200/80 text-zinc-700">
                      {CATEGORY_LABELS[t.category] || 'Umum'}
                    </span>
                    {t.order_code && (
                      <span className="text-[11px] font-mono font-black text-red-600">
                        #{t.order_code}
                      </span>
                    )}
                  </div>

                  {t.status === 'resolved' ? (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Selesai
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3 h-3 text-amber-600" />
                      {t.status === 'in_progress' ? 'Sedang Ditangani' : 'Menunggu Admin'}
                    </span>
                  )}
                </div>

                <div>
                  <h3 className="text-xs sm:text-sm font-black text-zinc-900">{t.subject}</h3>
                  <p className="text-xs text-zinc-600 mt-0.5 leading-relaxed">{t.description}</p>
                  <p className="text-[10px] text-zinc-400 font-semibold mt-1.5">{dateStr}</p>
                </div>

                {t.admin_reply && (
                  <div className="p-3 rounded-2xl bg-emerald-50/80 border border-emerald-200/80 space-y-1">
                    <p className="text-[11px] font-extrabold text-emerald-800 flex items-center gap-1.5">
                      <MessageSquareReply className="w-3.5 h-3.5 text-emerald-600" />
                      Tanggapan Tim ANTERiN
                    </p>
                    <p className="text-xs text-emerald-900 leading-relaxed">{t.admin_reply}</p>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}