/* eslint-disable @next/next/no-img-element */
'use client';

import { Wallet, PlusCircle, ShieldCheck, AlertTriangle } from 'lucide-react';

interface WalletBalanceCardProps {
  walletBalance: number;
  minBalance: number;
  isTopupOpen: boolean;
  onToggleTopup: () => void;
}

export default function WalletBalanceCard({
  walletBalance,
  minBalance,
  isTopupOpen,
  onToggleTopup,
}: WalletBalanceCardProps) {
  const isBalanceSafe = walletBalance >= minBalance;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl">
      <div className="pointer-events-none absolute -top-12 -right-12 w-44 h-44 rounded-full bg-red-600/20 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-12 -left-12 w-40 h-40 rounded-full bg-emerald-500/15 blur-2xl" />

      <div className="relative z-10 flex items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <span className="text-xs text-zinc-300 flex items-center gap-1.5 font-semibold">
            <Wallet className="w-4 h-4 text-red-400" />
            Saldo Deposit Aktif
          </span>
          <p className="text-2xl sm:text-3xl font-black tracking-tight">
            Rp {walletBalance.toLocaleString('id-ID')}
          </p>
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span
              className={`inline-flex items-center gap-1 text-[10px] font-extrabold px-2.5 py-0.5 rounded-full border ${
                isBalanceSafe
                  ? 'bg-emerald-500/15 border-emerald-400/35 text-emerald-300'
                  : 'bg-amber-500/20 border-amber-400/40 text-amber-200'
              }`}
            >
              {isBalanceSafe ? (
                <>
                  <ShieldCheck className="w-3 h-3" /> Siap Ambil Order
                </>
              ) : (
                <>
                  <AlertTriangle className="w-3 h-3" /> Saldo Kurang dari Minimum
                </>
              )}
            </span>
            <span className="text-[11px] text-zinc-400 font-medium">
              Min. Rp {minBalance.toLocaleString('id-ID')}
            </span>
          </div>
        </div>

        <img
          src="/icons/driver/nav/dompet.png"
          alt="Dompet ANTERiN"
          className="w-16 h-16 sm:w-20 sm:h-20 object-contain shrink-0 drop-shadow-md"
        />
      </div>

      <div className="relative z-10 mt-5 pt-4 border-t border-white/10 flex items-center justify-between gap-3">
        <p className="text-[11px] text-zinc-400">
          Isi deposit untuk kelancaran order COD & Transfer
        </p>
        <button
          type="button"
          onClick={onToggleTopup}
          className="px-4 py-2 rounded-xl bg-red-600 hover:bg-red-500 text-white text-xs font-extrabold flex items-center gap-1.5 shadow-md shadow-red-600/30 transition active:scale-95 shrink-0 cursor-pointer"
        >
          <PlusCircle className="w-4 h-4" />
          <span>{isTopupOpen ? 'Tutup Form' : 'Top-Up Saldo'}</span>
        </button>
      </div>
    </div>
  );
}