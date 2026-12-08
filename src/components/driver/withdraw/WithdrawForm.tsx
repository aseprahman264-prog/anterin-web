'use client';

import { Banknote, Building2, CreditCard, Loader2, Send, UserCheck } from 'lucide-react';

const PAYMENT_CHANNELS = [
  { group: 'E-Wallet', items: ['DANA', 'OVO', 'GoPay', 'ShopeePay'] },
  { group: 'Transfer Bank', items: ['BRI', 'BCA', 'Mandiri', 'BNI', 'BSI', 'SeaBank'] },
];

const QUICK_AMOUNTS = [25000, 50000, 100000, 200000];

interface WithdrawFormProps {
  availableBalance: number;
  minWithdraw: number;
  bankName: string;
  setBankName: (val: string) => void;
  accountNumber: string;
  setAccountNumber: (val: string) => void;
  accountHolder: string;
  setAccountHolder: (val: string) => void;
  amount: string;
  setAmount: (val: string) => void;
  submitting: boolean;
  onSubmit: (e: React.FormEvent) => void;
}

export default function WithdrawForm({
  availableBalance,
  minWithdraw,
  bankName,
  setBankName,
  accountNumber,
  setAccountNumber,
  accountHolder,
  setAccountHolder,
  amount,
  setAmount,
  submitting,
  onSubmit,
}: WithdrawFormProps) {
  const numericAmount = Number(amount.replace(/\D/g, '')) || 0;
  const isInvalidAmount = numericAmount < minWithdraw || numericAmount > availableBalance;

  const handleAmountChange = (raw: string) => {
    const clean = raw.replace(/\D/g, '');
    setAmount(clean);
  };

  return (
    <form
      onSubmit={onSubmit}
      className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-5"
    >
      <div className="flex items-center justify-between border-b border-zinc-100 pb-3.5">
        <div>
          <h2 className="text-base font-black text-zinc-900">Ajukan Pencairan Dana</h2>
          <p className="text-xs text-zinc-500">
            Pastikan nomor rekening / e-wallet dan nama pemilik sesuai
          </p>
        </div>
        <span className="px-2.5 py-1 rounded-xl bg-emerald-50 text-emerald-700 text-[11px] font-extrabold border border-emerald-200">
          Bebas Biaya Admin
        </span>
      </div>

      {/* Pilihan Nominal Cepat */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5">
            <Banknote className="w-3.5 h-3.5 text-emerald-600" /> Nominal Penarikan
          </label>
          <button
            type="button"
            onClick={() => setAmount(String(availableBalance))}
            disabled={availableBalance < minWithdraw}
            className="text-[11px] font-extrabold text-red-600 hover:text-red-700 disabled:text-zinc-400 cursor-pointer"
          >
            Tarik Semua (Rp {availableBalance.toLocaleString('id-ID')})
          </button>
        </div>

        <div className="relative">
          <span className="absolute left-3.5 top-1/2 -translate-y-1/2 text-sm font-black text-zinc-400">
            Rp
          </span>
          <input
            type="text"
            inputMode="numeric"
            required
            value={numericAmount > 0 ? numericAmount.toLocaleString('id-ID') : ''}
            onChange={(e) => handleAmountChange(e.target.value)}
            placeholder="0"
            className="w-full pl-10 pr-4 py-3 border border-zinc-200 rounded-2xl text-base font-black text-zinc-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
          />
        </div>

        <div className="grid grid-cols-4 gap-2 pt-1">
          {QUICK_AMOUNTS.map((preset) => {
            const disabled = preset > availableBalance;
            const active = numericAmount === preset;
            return (
              <button
                key={preset}
                type="button"
                disabled={disabled}
                onClick={() => setAmount(String(preset))}
                className={`py-2 px-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? 'bg-[#0d0d0f] text-white border-[#0d0d0f]'
                    : disabled
                    ? 'bg-zinc-50 text-zinc-300 border-zinc-100 cursor-not-allowed'
                    : 'bg-zinc-50 hover:bg-red-50 text-zinc-700 hover:text-red-600 border-zinc-200'
                }`}
              >
                {preset / 1000}rb
              </button>
            );
          })}
        </div>
      </div>

      {/* Rekening / E-Wallet Tujuan */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
            <Building2 className="w-3.5 h-3.5 text-red-600" /> Bank / E-Wallet
          </label>
          <select
            value={bankName}
            onChange={(e) => setBankName(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-red-600 bg-white"
          >
            {PAYMENT_CHANNELS.map((group) => (
              <optgroup key={group.group} label={group.group}>
                {group.items.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </optgroup>
            ))}
          </select>
        </div>

        <div>
          <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
            <CreditCard className="w-3.5 h-3.5 text-zinc-600" /> Nomor Rekening / HP
          </label>
          <input
            type="text"
            inputMode="numeric"
            required
            value={accountNumber}
            onChange={(e) => setAccountNumber(e.target.value.replace(/\D/g, ''))}
            placeholder="Contoh: 0812xxxx"
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-mono font-extrabold text-zinc-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
          />
        </div>

        <div>
          <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
            <UserCheck className="w-3.5 h-3.5 text-emerald-600" /> Nama Pemilik
          </label>
          <input
            type="text"
            required
            value={accountHolder}
            onChange={(e) => setAccountHolder(e.target.value.toUpperCase())}
            placeholder="NAMA SESUAI REKENING"
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 uppercase focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
          />
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting || isInvalidAmount}
        className="w-full py-3.5 rounded-2xl bg-[#E12020] hover:bg-red-700 disabled:bg-zinc-200 disabled:text-zinc-400 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md shadow-red-600/15 transition cursor-pointer disabled:cursor-not-allowed"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Memproses Pengajuan...
          </>
        ) : (
          <>
            <Send className="w-4 h-4" /> Ajukan Tarik Dana Sekarang
          </>
        )}
      </button>
    </form>
  );
}