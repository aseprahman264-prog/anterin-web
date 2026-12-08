'use client';

import { useEffect, useState } from 'react';
import Image from 'next/image';
import { AlertTriangle, Check, Info, ShieldAlert } from 'lucide-react';

export type ModalVariant = 'success' | 'warning' | 'danger' | 'info';

interface CustomModalProps {
  isOpen: boolean;
  variant?: ModalVariant;
  title: string;
  message: string;
  detailBadge?: string;
  confirmText?: string;
  cancelText?: string;
  customMascotSrc?: string;
  onConfirm: () => void;
  onClose: () => void;
}

const VARIANT_CONFIG: Record<
  ModalVariant,
  {
    mascotSrc: string;
    confirmClass: string;
    fallbackIcon: typeof Check;
    fallbackBg: string;
  }
> = {
  success: {
    mascotSrc: '/images/ui/modal-success.png?v=1',
    confirmClass:
      'bg-gradient-to-b from-[#ef2b2d] to-[#c91416] hover:from-[#f4383a] hover:to-[#d4191b] text-white shadow-[0_8px_20px_-4px_rgba(225,32,32,0.45)] border-t border-white/25',
    fallbackIcon: Check,
    fallbackBg: 'bg-emerald-500 text-white shadow-emerald-500/30',
  },
  warning: {
    mascotSrc: '/images/ui/modal-warning.png?v=1',
    confirmClass:
      'bg-gradient-to-b from-[#ef2b2d] to-[#c91416] hover:from-[#f4383a] hover:to-[#d4191b] text-white shadow-[0_8px_20px_-4px_rgba(225,32,32,0.45)] border-t border-white/25',
    fallbackIcon: AlertTriangle,
    fallbackBg: 'bg-amber-500 text-white shadow-amber-500/30',
  },
  danger: {
    mascotSrc: '/images/ui/modal-danger.png?v=1',
    confirmClass:
      'bg-gradient-to-b from-[#ef2b2d] to-[#c91416] hover:from-[#f4383a] hover:to-[#d4191b] text-white shadow-[0_8px_20px_-4px_rgba(225,32,32,0.45)] border-t border-white/25',
    fallbackIcon: ShieldAlert,
    fallbackBg: 'bg-[#E12020] text-white shadow-red-600/30',
  },
  info: {
    mascotSrc: '/images/ui/modal-info.png?v=1',
    confirmClass:
      'bg-gradient-to-b from-[#ef2b2d] to-[#c91416] hover:from-[#f4383a] hover:to-[#d4191b] text-white shadow-[0_8px_20px_-4px_rgba(225,32,32,0.45)] border-t border-white/25',
    fallbackIcon: Info,
    fallbackBg: 'bg-zinc-900 text-white shadow-zinc-900/25',
  },
};

export default function CustomModal({
  isOpen,
  variant = 'info',
  title,
  message,
  detailBadge,
  confirmText = 'Mantap, Terima Kasih!',
  cancelText,
  customMascotSrc,
  onConfirm,
  onClose,
}: CustomModalProps) {
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const cfg = VARIANT_CONFIG[variant] || VARIANT_CONFIG.info;
  const activeSrc = customMascotSrc || cfg.mascotSrc;
  const hasImgError = failedSrc === activeSrc;
  const FallbackIcon = cfg.fallbackIcon;

  useEffect(() => {
    if (!isOpen) return;
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <div
      onClick={onClose}
      style={{ animation: 'anterinCleanBackdrop 0.2s ease-out forwards' }}
      className="fixed inset-0 z-[100] flex items-center justify-center p-5 bg-zinc-950/55 backdrop-blur-xs"
    >
      <style>{`
        @keyframes anterinCleanBackdrop {
          from { opacity: 0; }
          to { opacity: 1; }
        }
        @keyframes anterinCleanCardPop {
          0% { opacity: 0; transform: translateY(20px) scale(0.93); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
        @keyframes anterinMascotPop {
          0% { opacity: 0; transform: translateY(14px) scale(0.86); }
          65% { opacity: 1; transform: translateY(-4px) scale(1.03); }
          100% { opacity: 1; transform: translateY(0) scale(1); }
        }
      `}</style>

      <div
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        style={{ animation: 'anterinCleanCardPop 0.28s cubic-bezier(0.16, 1, 0.3, 1) forwards' }}
        className="relative w-full max-w-[370px] mt-14 rounded-3xl bg-white px-6 pb-7 pt-2 text-center shadow-[0_24px_60px_-12px_rgba(0,0,0,0.22)] border border-zinc-100"
      >
        {/* Maskot Pop-Out Menyembul di Atas Kartu */}
        <div
          style={{ animation: 'anterinMascotPop 0.42s cubic-bezier(0.22, 1, 0.36, 1) 0.05s both' }}
          className="relative z-10 -mt-20 mb-2 flex justify-center pointer-events-none select-none"
        >
          {!hasImgError ? (
            <div className="relative w-40 h-40">
              <Image
                key={activeSrc}
                src={activeSrc}
                alt="Maskot ANTERiN"
                fill
                unoptimized
                sizes="160px"
                onError={() => setFailedSrc(activeSrc)}
                className="object-contain drop-shadow-[0_10px_18px_rgba(0,0,0,0.14)]"
              />
            </div>
          ) : (
            <div
              className={`w-20 h-20 mt-10 mb-3 rounded-3xl flex items-center justify-center shadow-lg ${cfg.fallbackBg}`}
            >
              <FallbackIcon className="w-10 h-10 stroke-[2.5]" />
            </div>
          )}
        </div>

        {/* Judul & Pesan */}
        <div className="space-y-2.5">
          <h3 className="text-[22px] font-black tracking-tight text-zinc-900 leading-snug">
            {title}
          </h3>

          <p className="text-sm text-zinc-500 font-medium leading-relaxed px-1">
            {message}
          </p>

          {/* Badge Detail Opsional (seperti ID Pesanan) */}
          {detailBadge && (
            <div className="pt-1.5 flex justify-center">
              <span className="inline-block px-4 py-2 rounded-xl bg-zinc-100/90 border border-zinc-200/70 text-xs font-extrabold text-zinc-800 tracking-wide">
                {detailBadge}
              </span>
            </div>
          )}
        </div>

        {/* Tombol Utama Merah & Tombol Sekunder Bawah */}
        <div className="mt-6 space-y-2.5">
          <button
            type="button"
            onClick={onConfirm}
            className={`w-full py-3.5 px-5 rounded-xl text-sm font-extrabold tracking-wide transition cursor-pointer active:scale-[0.98] ${cfg.confirmClass}`}
          >
            {confirmText}
          </button>

          {cancelText && (
            <button
              type="button"
              onClick={onClose}
              className="w-full py-2 text-xs font-bold text-zinc-500 hover:text-zinc-800 transition cursor-pointer"
            >
              {cancelText}
            </button>
          )}
        </div>
      </div>
    </div>
  );
}