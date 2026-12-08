'use client';

import Image from 'next/image';
import { Award, CheckCircle2 } from 'lucide-react';

export interface IncentiveClaimRecord {
  id: string;
  programTitle: string;
  bonusAmount: number;
  claimDate: string;
  status: string;
}

interface IncentiveClaimsHistoryProps {
  claims: IncentiveClaimRecord[];
}

export default function IncentiveClaimsHistory({ claims }: IncentiveClaimsHistoryProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <Award className="w-4 h-4 text-amber-500" />
          Riwayat Klaim Bonus
        </h2>
        <span className="text-[11px] font-bold text-zinc-400">{claims.length} riwayat</span>
      </div>

      {claims.length === 0 ? (
        <div className="py-8 px-4 flex flex-col items-center text-center border border-dashed border-zinc-200 rounded-2xl bg-zinc-50/60">
          <div className="relative w-32 h-32 mb-2">
            <Image
              src="/images/driver/incentives-empty.png?v=2"
              alt="Belum ada riwayat klaim bonus"
              fill
              unoptimized
              sizes="128px"
              className="object-contain"
            />
          </div>
          <p className="text-sm font-extrabold text-zinc-800">Belum Ada Riwayat Klaim</p>
          <p className="text-xs text-zinc-500 max-w-xs mt-1">
            Selesaikan target misi harian di atas untuk mulai mencairkan bonus insentif.
          </p>
        </div>
      ) : (
        <div className="space-y-2.5">
          {claims.map((item) => {
            const formattedDate = new Date(item.claimDate).toLocaleDateString('id-ID', {
              day: '2-digit',
              month: 'short',
              year: 'numeric',
            });

            return (
              <div
                key={item.id}
                className="p-3.5 rounded-2xl border border-zinc-100 bg-zinc-50/70 flex items-center justify-between gap-3"
              >
                <div>
                  <p className="text-xs font-black text-zinc-900">{item.programTitle}</p>
                  <p className="text-[11px] text-zinc-400 font-semibold">{formattedDate}</p>
                </div>

                <div className="text-right">
                  <p className="text-xs font-black text-emerald-600">
                    +Rp {item.bonusAmount.toLocaleString('id-ID')}
                  </p>
                  <span className="inline-flex items-center gap-1 text-[10px] font-bold text-emerald-700">
                    <CheckCircle2 className="w-3 h-3" /> Masuk Saldo
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}