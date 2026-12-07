'use client';

import {
  CheckCircle2,
  AlertTriangle,
  LogIn,
  Store,
  X,
} from 'lucide-react';

export type ModalVariant =
  | 'info'
  | 'success'
  | 'warning'
  | 'danger'
  | 'auth'
  | 'switch_store';

interface CustomModalProps {
  isOpen: boolean;
  variant?: ModalVariant;
  title: string;
  message: string;
  confirmText?: string;
  cancelText?: string;
  onConfirm: () => void;
  onClose: () => void;
}

export default function CustomModal({
  isOpen,
  variant = 'info',
  title,
  message,
  confirmText = 'Mengerti',
  cancelText,
  onConfirm,
  onClose,
}: CustomModalProps) {
  if (!isOpen) return null;

  const getVisuals = () => {
    switch (variant) {
      case 'success':
        return {
          icon: <CheckCircle2 className="w-7 h-7 text-emerald-500" />,
          badgeBg: 'bg-emerald-500/15 border-emerald-500/25',
          btnBg: 'from-emerald-500 to-teal-600 shadow-emerald-500/25',
        };
      case 'danger':
        return {
          icon: <AlertTriangle className="w-7 h-7 text-[#E60023]" />,
          badgeBg: 'bg-rose-500/15 border-rose-500/25',
          btnBg: 'from-[#E60023] to-rose-600 shadow-rose-500/25',
        };
      case 'auth':
        return {
          icon: <LogIn className="w-7 h-7 text-orange-500" />,
          badgeBg: 'bg-orange-500/15 border-orange-500/25',
          btnBg: 'from-orange-500 to-amber-500 shadow-orange-500/25',
        };
      case 'switch_store':
        return {
          icon: <Store className="w-7 h-7 text-amber-500" />,
          badgeBg: 'bg-amber-500/15 border-amber-500/25',
          btnBg: 'from-orange-500 to-amber-500 shadow-orange-500/25',
        };
      case 'warning':
      default:
        return {
          icon: <AlertTriangle className="w-7 h-7 text-rose-500" />,
          badgeBg: 'bg-rose-500/15 border-rose-500/25',
          btnBg: 'from-zinc-900 to-zinc-800 shadow-zinc-900/20',
        };
    }
  };

  const visual = getVisuals();

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-fadeIn">
      <div
        className="relative w-full max-w-sm bg-white rounded-3xl border border-zinc-200/80 shadow-2xl p-6 text-center space-y-4 overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Tombol Tutup Pojok Kanan */}
        <button
          type="button"
          onClick={onClose}
          className="absolute top-4 right-4 p-1.5 rounded-xl text-zinc-400 hover:text-zinc-700 hover:bg-zinc-100 transition cursor-pointer"
          aria-label="Tutup"
        >
          <X className="w-4 h-4" />
        </button>

        {/* Ikon Lingkaran Tengah */}
        <div
          className={`w-14 h-14 rounded-2xl border mx-auto flex items-center justify-center ${visual.badgeBg}`}
        >
          {visual.icon}
        </div>

        {/* Judul & Pesan */}
        <div className="space-y-1.5">
          <h3 className="text-base sm:text-lg font-extrabold text-zinc-900">
            {title}
          </h3>
          <p className="text-xs sm:text-sm text-zinc-500 leading-relaxed">
            {message}
          </p>
        </div>

        {/* Tombol Aksi */}
        <div className={`pt-2 flex gap-2.5 ${cancelText ? 'grid grid-cols-2' : 'flex-col'}`}>
          {cancelText && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-3 px-4 rounded-2xl border border-zinc-200 bg-zinc-50 hover:bg-zinc-100 text-zinc-700 font-bold text-xs sm:text-sm transition cursor-pointer"
            >
              {cancelText}
            </button>
          )}
          <button
            type="button"
            onClick={() => {
              onConfirm();
            }}
            className={`w-full py-3 px-4 rounded-2xl bg-gradient-to-r ${visual.btnBg} text-white font-extrabold text-xs sm:text-sm shadow-lg hover:opacity-95 transition cursor-pointer`}
          >
            {confirmText}
          </button>
        </div>
      </div>
    </div>
  );
}