'use client';

import { KeyRound, LogOut, RefreshCw, Shield } from 'lucide-react';

interface AccountSecurityCardProps {
  sendingReset: boolean;
  onSendPasswordReset: () => void;
  onClearLocalCache: () => void;
  onLogout: () => void;
}

export default function AccountSecurityCard({
  sendingReset,
  onSendPasswordReset,
  onClearLocalCache,
  onLogout,
}: AccountSecurityCardProps) {
  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-4">
      <div>
        <h2 className="text-base font-black text-zinc-900 flex items-center gap-2">
          <Shield className="w-4 h-4 text-red-600" />
          Keamanan & Perangkat
        </h2>
        <p className="text-xs text-zinc-500">Kelola kata sandi akun dan sesi perangkat</p>
      </div>

      <div className="space-y-2.5">
        <button
          type="button"
          disabled={sendingReset}
          onClick={onSendPasswordReset}
          className="w-full p-3.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 hover:bg-zinc-100/80 flex items-center justify-between text-left transition cursor-pointer disabled:opacity-60"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-700">
              <KeyRound className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-zinc-900">
                {sendingReset ? 'Mengirim Tautan Reset...' : 'Ubah Kata Sandi Akun'}
              </p>
              <p className="text-[11px] text-zinc-500">
                Kirim tautan pembaruan password ke email terdaftar
              </p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onClearLocalCache}
          className="w-full p-3.5 rounded-2xl border border-zinc-200/80 bg-zinc-50/70 hover:bg-zinc-100/80 flex items-center justify-between text-left transition cursor-pointer"
        >
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-700">
              <RefreshCw className="w-4 h-4" />
            </div>
            <div>
              <p className="text-xs sm:text-sm font-black text-zinc-900">
                Segarkan Cache Aplikasi
              </p>
              <p className="text-[11px] text-zinc-500">
                Reset preferensi lokal jika tampilan terasa lambat
              </p>
            </div>
          </div>
        </button>

        <button
          type="button"
          onClick={onLogout}
          className="w-full py-3 px-4 rounded-2xl bg-rose-50 hover:bg-rose-100 border border-rose-200 text-rose-700 text-xs font-black flex items-center justify-center gap-2 transition cursor-pointer mt-2"
        >
          <LogOut className="w-4 h-4" /> Keluar dari Akun Mitra
        </button>
      </div>
    </div>
  );
}