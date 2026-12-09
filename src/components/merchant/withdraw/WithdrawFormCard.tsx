'use client';

import {
  Banknote,
  Building2,
  UserCheck,
  Hash,
  Send,
  Loader2,
  Info,
} from 'lucide-react';

const BANK_AND_WALLET_OPTIONS = [
  'BCA',
  'BRI',
  'BNI',
  'Mandiri',
  'BSI',
  'SeaBank',
  'DANA',
  'GoPay',
  'OVO',
  'ShopeePay',
];

const QUICK_AMOUNTS = [50000, 100000, 250000, 500000];

interface WithdrawFormCardProps {
  availableBalance: number;
  amount: string;
  bankName: string;
  accountNumber: string;
  accountHolder: string;
  submitting: boolean;
  onChangeAmount: (val: string) => void;
  onChangeBankName: (val: string) => void;
  onChangeAccountNumber: (val: string) => void;
  onChangeAccountHolder: (val: string) => void;
  onSubmit: (e: React.FormEvent) => void;
}

export default function WithdrawFormCard({
  availableBalance,
  amount,
  bankName,
  accountNumber,
  accountHolder,
  submitting,
  onChangeAmount,
  onChangeBankName,
  onChangeAccountNumber,
  onChangeAccountHolder,
  onSubmit,
}: WithdrawFormCardProps) {
  return (
    <form
      onSubmit={onSubmit}
      className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4"
    >
      <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
        <span className="w-9 h-9 rounded-xl bg-emerald-50 text-[#2ECC71] flex items-center justify-center shrink-0">
          <Banknote className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-[#1F1F1F]">Ajukan Penarikan Dana</h2>
          <p className="text-[11px] text-zinc-500">
            Minimal penarikan Rp 20.000 • Bebas biaya admin
          </p>
        </div>
      </div>

      {/* Nominal Penarikan + Pilihan Cepat */}
      <div className="space-y-2">
        <label className="block text-xs font-bold text-[#1F1F1F]">
          Nominal Penarikan (Rp)
        </label>
        <input
          type="number"
          required
          min={20000}
          max={Math.max(20000, availableBalance)}
          step={1000}
          placeholder="Contoh: 100000"
          value={amount}
          onChange={(e) => onChangeAmount(e.target.value)}
          className="w-full px-3.5 py-3 border border-zinc-200 rounded-2xl text-base font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
        />

        <div className="flex flex-wrap gap-1.5 pt-0.5">
          {QUICK_AMOUNTS.map((nom) => (
            <button
              key={nom}
              type="button"
              disabled={availableBalance < nom}
              onClick={() => onChangeAmount(String(nom))}
              className="px-2.5 py-1.5 rounded-xl bg-zinc-50 hover:bg-emerald-50 text-zinc-700 hover:text-emerald-700 border border-zinc-200 hover:border-emerald-200 text-[11px] font-extrabold transition cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              Rp {(nom / 1000).toLocaleString('id-ID')}rb
            </button>
          ))}

          {availableBalance >= 20000 && (
            <button
              type="button"
              onClick={() => onChangeAmount(String(Math.floor(availableBalance)))}
              className="px-3 py-1.5 rounded-xl bg-emerald-50 hover:bg-[#2ECC71] text-emerald-700 hover:text-white border border-emerald-200 text-[11px] font-extrabold transition cursor-pointer"
            >
              Tarik Semua
            </button>
          )}
        </div>
      </div>

      {/* Bank / E-Wallet Tujuan */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
        <div>
          <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
            <Building2 className="w-3.5 h-3.5 text-sky-600" />
            <span>Bank / E-Wallet Tujuan</span>
          </label>
          <select
            required
            value={bankName}
            onChange={(e) => onChangeBankName(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#2ECC71]"
          >
            <option value="">-- Pilih Bank / E-Wallet --</option>
            {BANK_AND_WALLET_OPTIONS.map((b) => (
              <option key={b} value={b}>
                {b}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
            <Hash className="w-3.5 h-3.5 text-amber-500" />
            <span>Nomor Rekening / HP</span>
          </label>
          <input
            type="text"
            required
            placeholder="Contoh: 1234567890"
            value={accountNumber}
            onChange={(e) => onChangeAccountNumber(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-mono font-bold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>
      </div>

      <div>
        <label className="flex items-center gap-1 text-xs font-bold text-[#1F1F1F] mb-1">
          <UserCheck className="w-3.5 h-3.5 text-teal-600" />
          <span>Nama Pemilik Rekening / Akun</span>
        </label>
        <input
          type="text"
          required
          placeholder="Sesuai buku tabungan atau akun e-wallet"
          value={accountHolder}
          onChange={(e) => onChangeAccountHolder(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
        />
      </div>

      <div className="p-3 rounded-2xl bg-sky-50/80 border border-sky-200 flex items-start gap-2 text-[11px] text-sky-900">
        <Info className="w-4 h-4 text-sky-600 shrink-0 mt-0.5" />
        <p className="font-semibold">
          Data rekening di atas otomatis tersimpan untuk penarikan berikutnya. Proses transfer
          membutuhkan waktu maksimal 1×24 jam kerja.
        </p>
      </div>

      <button
        type="submit"
        disabled={submitting || availableBalance < 20000}
        className="w-full py-3 bg-[#2ECC71] hover:bg-[#27AE60] text-white font-extrabold rounded-2xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {submitting ? (
          <Loader2 className="w-4 h-4 animate-spin text-white" />
        ) : (
          <Send className="w-4 h-4 text-white" />
        )}
        <span>
          {availableBalance < 20000
            ? 'Saldo Belum Mencukupi (Min. Rp 20.000)'
            : 'Ajukan Pencairan Sekarang'}
        </span>
      </button>
    </form>
  );
}