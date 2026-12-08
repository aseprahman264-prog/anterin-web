'use client';

import { useState } from 'react';
import {
  PlusCircle,
  Upload,
  Loader2,
  Copy,
  Check,
  Building2,
  X,
} from 'lucide-react';

interface WalletTopupFormProps {
  adminBankInfo: string;
  submitting: boolean;
  onSubmitTopup: (amountNum: number, proofFile: File | null) => Promise<boolean>;
}

const QUICK_NOMINALS = ['25000', '50000', '100000', '200000'];

export default function WalletTopupForm({
  adminBankInfo,
  submitting,
  onSubmitTopup,
}: WalletTopupFormProps) {
  const [topupAmount, setTopupAmount] = useState('50000');
  const [proofFile, setProofFile] = useState<File | null>(null);
  const [copied, setCopied] = useState(false);

  const handleCopyBank = () => {
    if (!adminBankInfo) return;
    void navigator.clipboard.writeText(adminBankInfo);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const ok = await onSubmitTopup(Number(topupAmount), proofFile);
    if (ok) {
      setProofFile(null);
    }
  };

  return (
    <form
      onSubmit={handleFormSubmit}
      className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-5"
    >
      <div className="border-b border-zinc-100 pb-4 space-y-2.5">
        <div className="flex items-center justify-between">
          <h2 className="font-extrabold text-sm sm:text-base text-zinc-900 flex items-center gap-2">
            <PlusCircle className="w-4 h-4 text-red-600" />
            Ajukan Top-Up Saldo Deposit
          </h2>
        </div>
        <p className="text-xs text-zinc-500">
          Transfer ke rekening resmi Admin di bawah ini, lalu unggah foto bukti transfer:
        </p>
        <div className="p-3.5 rounded-2xl bg-red-50/80 border border-red-200/80 flex items-center justify-between gap-3">
          <div className="flex items-start gap-2.5 min-w-0">
            <Building2 className="w-4 h-4 text-red-600 shrink-0 mt-0.5" />
            <p className="text-xs font-extrabold text-zinc-900 break-words">
              {adminBankInfo}
            </p>
          </div>
          <button
            type="button"
            onClick={handleCopyBank}
            className="px-2.5 py-1.5 rounded-xl bg-white border border-red-200 hover:bg-red-100 text-[11px] font-bold text-red-700 flex items-center gap-1 shrink-0 transition cursor-pointer"
          >
            {copied ? (
              <>
                <Check className="w-3.5 h-3.5 text-emerald-600" /> Disalin
              </>
            ) : (
              <>
                <Copy className="w-3.5 h-3.5" /> Salin
              </>
            )}
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Input Nominal */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1.5">
            Nominal Top-Up (Rp)
          </label>
          <input
            type="number"
            min={10000}
            step={5000}
            required
            value={topupAmount}
            onChange={(e) => setTopupAmount(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-extrabold text-zinc-900 focus:outline-none focus:border-red-500 focus:ring-2 focus:ring-red-500/15"
          />
          <div className="flex flex-wrap gap-1.5 mt-2">
            {QUICK_NOMINALS.map((nom) => {
              const selected = topupAmount === nom;
              return (
                <button
                  key={nom}
                  type="button"
                  onClick={() => setTopupAmount(nom)}
                  className={`text-[11px] font-bold px-2.5 py-1 rounded-lg transition cursor-pointer ${
                    selected
                      ? 'bg-red-600 text-white shadow-xs'
                      : 'bg-zinc-100 hover:bg-red-50 hover:text-red-700 text-zinc-700'
                  }`}
                >
                  Rp {Number(nom).toLocaleString('id-ID')}
                </button>
              );
            })}
          </div>
        </div>

        {/* Upload Bukti Transfer */}
        <div>
          <label className="block text-xs font-bold text-zinc-700 mb-1.5">
            Bukti Transfer (Foto / Screenshot)
          </label>
          <div className="relative">
            <label className="flex items-center justify-center gap-2 w-full px-3.5 py-2.5 border-2 border-dashed border-red-200 hover:border-red-400 rounded-xl text-xs font-bold text-red-700 bg-red-50/40 cursor-pointer transition">
              <Upload className="w-4 h-4 shrink-0" />
              <span className="truncate">
                {proofFile ? proofFile.name : 'Pilih Foto Bukti Transfer'}
              </span>
              <input
                type="file"
                accept="image/*"
                required
                className="hidden"
                onChange={(e) => setProofFile(e.target.files?.[0] || null)}
              />
            </label>
            {proofFile && (
              <button
                type="button"
                onClick={() => setProofFile(null)}
                title="Hapus file"
                className="mt-1.5 inline-flex items-center gap-1 text-[11px] font-semibold text-zinc-500 hover:text-red-600 cursor-pointer"
              >
                <X className="w-3 h-3" /> Ganti file
              </button>
            )}
          </div>
        </div>
      </div>

      <button
        type="submit"
        disabled={submitting}
        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-zinc-950 hover:bg-red-600 disabled:opacity-60 text-white text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
      >
        {submitting ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Mengirim Pengajuan...
          </>
        ) : (
          'Kirim Pengajuan Top-Up'
        )}
      </button>
    </form>
  );
}