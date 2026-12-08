'use client';

import { ArrowUpRight, ShieldAlert, Wallet } from 'lucide-react';

interface WithdrawBalanceHeaderProps {
  balance: number;
  pendingAmount: number;
  minWithdraw: number;
}

export default function WithdrawBalanceHeader({
  balance,
  pendingAmount,
  minWithdraw,
}: WithdrawBalanceHeaderProps) {
  const availableToWithdraw = Math.max(0, balance - pendingAmount);

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-red-600/20 blur-2xl" />

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5">
          <span className="text-[11px] font-bold text-zinc-300 flex items-center gap-1.5">
            <Wallet className="w-3.5 h-3.5 text-emerald-400" />
            Saldo Dapat Ditarik
          </span>
          <div className="flex items-baseline gap-2">
            <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
              Rp {availableToWithdraw.toLocaleString('id-ID')}
            </h1>
            <span className="inline-flex items-center gap-0.5 text-[11px] font-extrabold px-2 py-0.5 rounded-full bg-emerald-500/15 text-emerald-300 border border-emerald-400/30">
              <ArrowUpRight className="w-3 h-3" /> Cairkan
            </span>
          </div>
          <p className="text-xs text-zinc-400">
            Minimal penarikan{' '}
            <span className="font-bold text-zinc-200">
              Rp {minWithdraw.toLocaleString('id-ID')}
            </span>{' '}
            • Proses verifikasi Admin maksimal 1×24 jam
          </p>
        </div>

        {pendingAmount > 0 && (
          <div className="bg-amber-500/15 border border-amber-400/30 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5 shrink-0">
            <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0" />
            <div>
              <p className="text-[10px] font-bold uppercase tracking-wider text-amber-300">
                Sedang Diproses
              </p>
              <p className="text-xs font-black text-white">
                Rp {pendingAmount.toLocaleString('id-ID')}
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}