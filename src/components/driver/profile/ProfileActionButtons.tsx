'use client';

import { Loader2, LogOut, Save } from 'lucide-react';

interface ProfileActionButtonsProps {
  saving: boolean;
  onSignOut: () => void;
}

export default function ProfileActionButtons({ saving, onSignOut }: ProfileActionButtonsProps) {
  return (
    <div className="pt-2 flex flex-wrap items-center justify-between gap-3">
      <button
        type="submit"
        disabled={saving}
        className="w-full sm:w-auto px-6 py-3 rounded-2xl bg-[#E12020] hover:bg-red-700 text-white text-xs font-extrabold flex items-center justify-center gap-2 shadow-md shadow-red-600/15 transition cursor-pointer disabled:opacity-75"
      >
        {saving ? (
          <>
            <Loader2 className="w-4 h-4 animate-spin" /> Menyimpan...
          </>
        ) : (
          <>
            <Save className="w-4 h-4" /> Simpan Perubahan
          </>
        )}
      </button>

      <button
        type="button"
        onClick={onSignOut}
        className="lg:hidden w-full sm:w-auto px-5 py-3 rounded-2xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer"
      >
        <LogOut className="w-4 h-4" /> Keluar Akun
      </button>
    </div>
  );
}