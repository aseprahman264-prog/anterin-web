'use client';

import {
  Wallet,
  ArrowUpRight,
  Clock,
  CheckCircle2,
  Building2,
  ShieldCheck,
} from 'lucide-react';

interface WithdrawSummaryCardProps {
  availableBalance: number;
  totalEarned: number;
  totalWithdrawn: number;
  pendingWithdraw: number;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
}

export default function WithdrawSummaryCard({
  availableBalance,
  totalEarned,
  totalWithdrawn,
  pendingWithdraw,
  bankName,
  accountNumber,
  accountHolder,
}: WithdrawSummaryCardProps) {
  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 shadow-2xs overflow-hidden">
      {/* Banner Atas Saldo Tersedia - Gojek Green Theme */}
      <div className="p-5 sm:p-6 bg-gradient-to-br from-[#00AA13] via-[#00880F] to-[#005509] text-white relative overflow-hidden">
        <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="space-y-1">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/20 text-white text-[11px] font-extrabold shadow-2xs">
              <Wallet className="w-3.5 h-3.5 text-white" />
              <span>Saldo Toko Siap Tarik</span>
            </span>
            <p className="text-2xl sm:text-3xl font-extrabold tracking-tight pt-1">
              Rp {Math.max(0, availableBalance).toLocaleString('id-ID')}
            </p>
            <p className="text-[11px] text-zinc-100 flex items-center gap-1">
              <ShieldCheck className="w-3.5 h-3.5 text-white shrink-0" />
              <span>Otomatis terakumulasi dari pesanan berstatus selesai</span>
            </p>
          </div>

          {/* Info Rekening Tersimpan */}
          <div className="p-3.5 rounded-2xl bg-white/15 border border-white/20 backdrop-blur-xs min-w-[210px] space-y-1">
            <p className="text-[10px] uppercase tracking-wider font-extrabold text-zinc-100 flex items-center gap-1">
              <Building2 className="w-3 h-3 text-amber-300" />
              <span>Rekening Tujuan Utama</span>
            </p>
            {bankName && accountNumber ? (
              <>
                <p className="text-xs sm:text-sm font-extrabold text-white">
                  {bankName} • {accountNumber}
                </p>
                <p className="text-[11px] text-amber-200 font-semibold truncate">
                  a.n. {accountHolder || 'Mitra Toko'}
                </p>
              </>
            ) : (
              <p className="text-xs font-bold text-amber-300">
                Belum diatur — isi pada form di bawah
              </p>
            )}
          </div>
        </div>
      </div>

      {/* 3 Ringkasan Statistik Keuangan */}
      <div className="grid grid-cols-3 divide-x divide-zinc-100 bg-white">
        <div className="p-3.5 sm:p-4 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500 flex items-center gap-1">
            <ArrowUpRight className="w-3.5 h-3.5 text-[#00AA13] shrink-0" />
            <span className="truncate">Total Masuk</span>
          </p>
          <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
            Rp {totalEarned.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="p-3.5 sm:p-4 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500 flex items-center gap-1">
            <Clock className="w-3.5 h-3.5 text-amber-500 shrink-0" />
            <span className="truncate">Diproses</span>
          </p>
          <p className="text-xs sm:text-sm font-extrabold text-amber-600 truncate">
            Rp {pendingWithdraw.toLocaleString('id-ID')}
          </p>
        </div>

        <div className="p-3.5 sm:p-4 space-y-1">
          <p className="text-[10px] sm:text-xs font-bold text-zinc-500 flex items-center gap-1">
            <CheckCircle2 className="w-3.5 h-3.5 text-sky-500 shrink-0" />
            <span className="truncate">Dicairkan</span>
          </p>
          <p className="text-xs sm:text-sm font-extrabold text-sky-700 truncate">
            Rp {totalWithdrawn.toLocaleString('id-ID')}
          </p>
        </div>
      </div>
    </div>
  );
}