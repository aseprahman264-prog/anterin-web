'use client';

import { Flame, Gift, Sparkles } from 'lucide-react';

interface IncentivesHeroHeaderProps {
  todayCompleted: number;
  totalPotentialBonus: number;
  earnedTodayBonus: number;
}

export default function IncentivesHeroHeader({
  todayCompleted,
  totalPotentialBonus,
  earnedTodayBonus,
}: IncentivesHeroHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-amber-400/20 blur-2xl" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-400/15 border border-amber-400/30 text-amber-300">
          <Sparkles className="w-3.5 h-3.5 text-amber-400" />
          Program Bonus Mitra
        </span>

        <span className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-300">
          <Flame className="w-4 h-4 text-orange-400" />
          {todayCompleted} Order Selesai Hari Ini
        </span>
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-zinc-400">Potensi Bonus Harian</p>
          <h1 className="text-3xl sm:text-4xl font-black tracking-tight text-white">
            Rp {totalPotentialBonus.toLocaleString('id-ID')}
          </h1>
          <p className="text-xs text-zinc-400">
            Selesaikan target order harian dan klaim bonus langsung ke saldo dompet.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center">
            <Gift className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Diklaim Hari Ini
            </p>
            <p className="text-sm font-black text-emerald-400">
              Rp {earnedTodayBonus.toLocaleString('id-ID')}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}