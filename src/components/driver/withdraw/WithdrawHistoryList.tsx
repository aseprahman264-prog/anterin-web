'use client';

import Image from 'next/image';
import { CheckCircle2, Clock, History, XCircle } from 'lucide-react';

export interface WithdrawalRecord {
  id: string;
  amount: number;
  net_amount: number;
  bank_name: string;
  account_number: string;
  account_holder: string;
  status: 'pending' | 'approved' | 'rejected';
  admin_note: string | null;
  created_at: string;
}

interface WithdrawHistoryListProps {
  items: WithdrawalRecord[];
}

export default function WithdrawHistoryList({ items }: WithdrawHistoryListProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <History className="w-4 h-4 text-red-600" />
          Riwayat Pencairan Dana
        </h2>
        <span className="text-[11px] font-bold text-zinc-400">{items.length} transaksi</span>
      </div>

      {items.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/60">
          <div className="relative w-32 h-32 mb-2">
            <Image
              src="/images/driver/withdraw-empty.png?v=2"
              alt="Belum ada riwayat penarikan"
              fill
              unoptimized
              sizes="128px"
              className="object-contain"
            />
          </div>
          <p className="text-sm font-extrabold text-zinc-800">Belum Ada Riwayat Penarikan</p>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            Pengajuan pencairan saldo ongkir kamu akan tampil di sini.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {items.map((item) => {
            const dateStr = new Date(item.created_at).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
              hour: '2-digit',
              minute: '2-digit',
            });

            return (
              <div
                key={item.id}
                className="p-4 rounded-2xl border border-zinc-100 bg-zinc-50/70 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
              >
                <div className="space-y-1">
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-black text-zinc-900">
                      Rp {item.amount.toLocaleString('id-ID')}
                    </span>
                    <span className="text-[11px] font-extrabold px-2 py-0.5 rounded-lg bg-zinc-200/80 text-zinc-700">
                      {item.bank_name}
                    </span>
                  </div>
                  <p className="text-xs font-semibold text-zinc-600">
                    {item.account_number} • a.n. {item.account_holder}
                  </p>
                  <p className="text-[11px] text-zinc-400">{dateStr}</p>
                  {item.admin_note && (
                    <p className="text-[11px] font-semibold text-rose-600 pt-0.5">
                      Catatan: {item.admin_note}
                    </p>
                  )}
                </div>

                <div className="self-start sm:self-center">
                  {item.status === 'approved' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200">
                      <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" /> Berhasil Ditransfer
                    </span>
                  )}
                  {item.status === 'pending' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200">
                      <Clock className="w-3.5 h-3.5 text-amber-600" /> Menunggu Proses
                    </span>
                  )}
                  {item.status === 'rejected' && (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-[11px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200">
                      <XCircle className="w-3.5 h-3.5 text-rose-600" /> Ditolak
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}