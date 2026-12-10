/* eslint-disable @next/next/no-img-element */
'use client';

import {
  History,
  CheckCircle2,
  Clock,
  XCircle,
  Building2,
} from 'lucide-react';

export interface WithdrawalRecord {
  id: string;
  amount: number;
  bank_name: string;
  account_number: string;
  account_holder: string;
  status: 'pending' | 'approved' | 'completed' | 'rejected' | string;
  created_at: string;
  notes?: string | null;
}

interface WithdrawHistoryCardProps {
  records: WithdrawalRecord[];
}

export default function WithdrawHistoryCard({ records }: WithdrawHistoryCardProps) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-3.5">
      <div className="flex items-center justify-between gap-2 pb-3 border-b border-zinc-100">
        <div className="flex items-center gap-2.5">
          <span className="w-9 h-9 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center shrink-0">
            <History className="w-4 h-4" />
          </span>
          <div>
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">Riwayat Pencairan Dana</h2>
            <p className="text-[11px] text-zinc-500">Status transfer ke rekening toko kamu</p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-full bg-zinc-100 text-zinc-700 text-[11px] font-extrabold">
          {records.length} Riwayat
        </span>
      </div>

      {records.length === 0 ? (
        <div className="py-8 px-4 text-center flex flex-col items-center justify-center space-y-3 bg-zinc-50/70 rounded-2xl border border-dashed border-zinc-200">
          <div className="w-28 h-28 flex items-center justify-center">
            <img
              src="/images/empty-withdraw.png"
              alt="Belum Ada Riwayat Pencairan"
              className="w-full h-full object-contain"
            />
          </div>
          <div className="space-y-1">
            <p className="text-xs sm:text-sm font-black text-[#1F1F1F]">
              Belum Ada Riwayat Pencairan
            </p>
            <p className="text-[11px] text-zinc-500 max-w-xs mx-auto leading-relaxed">
              Setiap pengajuan tarik saldo yang kamu kirim akan tercatat rapi di sini.
            </p>
          </div>
        </div>
      ) : (
        <div className="space-y-2.5">
          {records.map((item) => {
            const isDone = item.status === 'completed' || item.status === 'approved';
            const isRejected = item.status === 'rejected';

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/40 flex items-center justify-between gap-3"
              >
                <div className="min-w-0 space-y-1">
                  <p className="text-sm font-extrabold text-[#1F1F1F]">
                    Rp {Number(item.amount).toLocaleString('id-ID')}
                  </p>
                  <p className="text-[11px] font-semibold text-zinc-600 flex items-center gap-1 truncate">
                    <Building2 className="w-3 h-3 text-sky-600 shrink-0" />
                    <span>
                      {item.bank_name} • {item.account_number} ({item.account_holder})
                    </span>
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    {new Date(item.created_at).toLocaleDateString('id-ID', {
                      day: 'numeric',
                      month: 'short',
                      year: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>

                <span
                  className={`px-2.5 py-1 rounded-xl text-[10px] font-extrabold flex items-center gap-1 shrink-0 ${
                    isDone
                      ? 'bg-[#E6F7E8] text-[#00880F] border border-[#00AA13]/25'
                      : isRejected
                      ? 'bg-rose-50 text-[#E60023] border border-rose-200'
                      : 'bg-amber-50 text-amber-700 border border-amber-200'
                  }`}
                >
                  {isDone ? (
                    <>
                      <CheckCircle2 className="w-3 h-3 text-[#00AA13]" />
                      <span>Berhasil</span>
                    </>
                  ) : isRejected ? (
                    <>
                      <XCircle className="w-3 h-3 text-[#E60023]" />
                      <span>Ditolak</span>
                    </>
                  ) : (
                    <>
                      <Clock className="w-3 h-3 text-amber-500" />
                      <span>Diproses</span>
                    </>
                  )}
                </span>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}