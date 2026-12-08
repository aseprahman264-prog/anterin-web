'use client';

import { useState } from 'react';
import { Wallet, Clock, ArrowDownLeft, ArrowUpRight } from 'lucide-react';

export interface WalletTopupItem {
  id: string;
  amount: number;
  status: 'pending' | 'approved' | 'rejected' | string;
  created_at: string;
}

export interface WalletMutationItem {
  id: string;
  amount: number;
  description: string;
  created_at?: string;
}

interface WalletHistorySectionProps {
  topups: WalletTopupItem[];
  mutations: WalletMutationItem[];
}

export default function WalletHistorySection({
  topups,
  mutations,
}: WalletHistorySectionProps) {
  const [activeTab, setActiveTab] = useState<'mutations' | 'topups'>('mutations');

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      {/* Tab Switcher Mobile & Desktop */}
      <div className="flex items-center gap-2 p-1 bg-zinc-100 rounded-2xl">
        <button
          type="button"
          onClick={() => setActiveTab('mutations')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'mutations'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Wallet className="w-3.5 h-3.5 text-emerald-600" />
          <span>Mutasi Saldo ({mutations.length})</span>
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('topups')}
          className={`flex-1 py-2 px-3 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition cursor-pointer ${
            activeTab === 'topups'
              ? 'bg-white text-zinc-900 shadow-xs'
              : 'text-zinc-500 hover:text-zinc-800'
          }`}
        >
          <Clock className="w-3.5 h-3.5 text-red-600" />
          <span>Status Top-Up ({topups.length})</span>
        </button>
      </div>

      {/* Konten Tab Mutasi Saldo */}
      {activeTab === 'mutations' && (
        <div className="space-y-2.5">
          {mutations.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs font-semibold text-zinc-400">
                Belum ada riwayat mutasi saldo.
              </p>
            </div>
          ) : (
            mutations.map((m) => {
              const isCredit = m.amount >= 0;
              return (
                <div
                  key={m.id}
                  className="flex items-center justify-between gap-3 text-xs p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100"
                >
                  <div className="flex items-center gap-2.5 min-w-0">
                    <div
                      className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
                        isCredit
                          ? 'bg-emerald-100 text-emerald-600'
                          : 'bg-rose-100 text-rose-600'
                      }`}
                    >
                      {isCredit ? (
                        <ArrowDownLeft className="w-4 h-4" />
                      ) : (
                        <ArrowUpRight className="w-4 h-4" />
                      )}
                    </div>
                    <div className="min-w-0">
                      <p className="font-bold text-zinc-800 truncate">{m.description}</p>
                      {m.created_at && (
                        <p className="text-[10px] text-zinc-400 mt-0.5">
                          {new Date(m.created_at).toLocaleDateString('id-ID', {
                            day: '2-digit',
                            month: 'short',
                            year: 'numeric',
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </p>
                      )}
                    </div>
                  </div>

                  <span
                    className={`font-extrabold shrink-0 ${
                      isCredit ? 'text-emerald-600' : 'text-rose-600'
                    }`}
                  >
                    {isCredit ? '+' : ''}Rp {m.amount.toLocaleString('id-ID')}
                  </span>
                </div>
              );
            })
          )}
        </div>
      )}

      {/* Konten Tab Status Pengajuan Top-Up */}
      {activeTab === 'topups' && (
        <div className="space-y-2.5">
          {topups.length === 0 ? (
            <div className="py-8 text-center">
              <p className="text-xs font-semibold text-zinc-400">
                Belum ada pengajuan Top-Up.
              </p>
            </div>
          ) : (
            topups.map((t) => (
              <div
                key={t.id}
                className="flex items-center justify-between gap-3 text-xs p-3.5 rounded-2xl bg-zinc-50 border border-zinc-100"
              >
                <div>
                  <p className="font-extrabold text-zinc-900">
                    Rp {t.amount.toLocaleString('id-ID')}
                  </p>
                  <p className="text-[10px] text-zinc-400 mt-0.5">
                    {new Date(t.created_at).toLocaleDateString('id-ID', {
                      day: '2-digit',
                      month: 'short',
                      year: 'numeric',
                    })}
                  </p>
                </div>

                <span
                  className={`text-[10px] font-extrabold px-2.5 py-1 rounded-full ${
                    t.status === 'approved'
                      ? 'bg-emerald-100 text-emerald-700'
                      : t.status === 'rejected'
                      ? 'bg-rose-100 text-rose-700'
                      : 'bg-amber-100 text-amber-700'
                  }`}
                >
                  {t.status === 'approved'
                    ? 'Disetujui'
                    : t.status === 'rejected'
                    ? 'Ditolak'
                    : 'Menunggu Admin'}
                </span>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}