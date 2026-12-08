'use client';

import { CheckCircle2, Gift, Loader2, Lock, Target } from 'lucide-react';

export interface IncentiveProgramItem {
  id: string;
  title: string;
  description: string;
  targetOrders: number;
  bonusAmount: number;
  periodType: 'daily' | 'weekly';
}

interface IncentiveMissionsListProps {
  programs: IncentiveProgramItem[];
  todayCompleted: number;
  claimedProgramIds: string[];
  claimingId: string | null;
  onClaim: (program: IncentiveProgramItem) => void;
}

export default function IncentiveMissionsList({
  programs,
  todayCompleted,
  claimedProgramIds,
  claimingId,
  onClaim,
}: IncentiveMissionsListProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
            <Target className="w-4 h-4 text-red-600" />
            Misi Kejar Bonus Hari Ini
          </h2>
          <p className="text-xs text-zinc-500">Reset otomatis setiap pukul 00:00 WIB</p>
        </div>
        <span className="text-[11px] font-extrabold px-2.5 py-1 rounded-xl bg-zinc-100 text-zinc-700">
          {programs.length} Misi Aktif
        </span>
      </div>

      <div className="space-y-3.5">
        {programs.map((prog) => {
          const current = Math.min(todayCompleted, prog.targetOrders);
          const pct = Math.min(100, Math.round((current / prog.targetOrders) * 100));
          const isReached = todayCompleted >= prog.targetOrders;
          const isClaimed = claimedProgramIds.includes(prog.id);
          const isClaiming = claimingId === prog.id;

          return (
            <div
              key={prog.id}
              className={`p-4 rounded-2xl border transition space-y-3 ${
                isClaimed
                  ? 'bg-emerald-50/50 border-emerald-200/80'
                  : isReached
                  ? 'bg-amber-50/50 border-amber-300'
                  : 'bg-zinc-50/70 border-zinc-200/80'
              }`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-black text-zinc-900">{prog.title}</h3>
                    <span className="text-[11px] font-black px-2 py-0.5 rounded-lg bg-emerald-100 text-emerald-800">
                      +Rp {prog.bonusAmount.toLocaleString('id-ID')}
                    </span>
                  </div>
                  <p className="text-xs text-zinc-500">{prog.description}</p>
                </div>

                <div className="shrink-0">
                  {isClaimed ? (
                    <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Sudah Diklaim
                    </span>
                  ) : isReached ? (
                    <button
                      type="button"
                      disabled={isClaiming}
                      onClick={() => onClaim(prog)}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#E12020] hover:bg-red-700 text-white text-xs font-extrabold shadow-sm shadow-red-600/20 transition cursor-pointer disabled:opacity-60"
                    >
                      {isClaiming ? (
                        <>
                          <Loader2 className="w-3.5 h-3.5 animate-spin" /> Mengklaim...
                        </>
                      ) : (
                        <>
                          <Gift className="w-3.5 h-3.5" /> Klaim Bonus
                        </>
                      )}
                    </button>
                  ) : (
                    <span className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-zinc-200/70 text-zinc-600 text-xs font-bold">
                      <Lock className="w-3 h-3" /> Kurang {prog.targetOrders - todayCompleted} Order
                    </span>
                  )}
                </div>
              </div>

              {/* Progress Bar */}
              <div className="space-y-1">
                <div className="flex items-center justify-between text-[11px] font-bold">
                  <span className="text-zinc-500">Progres Pengantaran</span>
                  <span className="text-zinc-900 font-black">
                    {current} / {prog.targetOrders} Order ({pct}%)
                  </span>
                </div>
                <div className="w-full h-2.5 bg-zinc-200/80 rounded-full overflow-hidden">
                  <div
                    style={{ width: `${pct}%` }}
                    className={`h-full rounded-full transition-all duration-300 ${
                      isClaimed || isReached
                        ? 'bg-gradient-to-r from-emerald-500 to-emerald-400'
                        : 'bg-gradient-to-r from-[#E12020] to-red-500'
                    }`}
                  />
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}