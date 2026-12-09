'use client';

import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';

interface AnterinLoaderProps {
  message?: string;
  fullScreen?: boolean;
  darkBg?: boolean;
  transparent?: boolean;
}

export default function AnterinLoader({
  message = 'Memuat data ANTERiN...',
  fullScreen = false,
  darkBg = false,
  transparent = false,
}: AnterinLoaderProps) {
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    const frame = requestAnimationFrame(() => setMounted(true));
    return () => cancelAnimationFrame(frame);
  }, []);

  const bgStyle = transparent
    ? 'bg-transparent text-[#1F1F1F]'
    : darkBg
    ? 'bg-[#1F1F1F] text-white'
    : 'bg-white text-[#1F1F1F]';

  const containerClass = fullScreen
    ? `fixed inset-0 z-40 w-screen h-screen flex flex-col items-center justify-center gap-3 px-4 ${bgStyle}`
    : `w-full py-12 flex flex-col items-center justify-center gap-2.5 px-4 text-center ${
        transparent ? 'bg-transparent' : ''
      }`;

  const content = (
    <div className={containerClass}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src="/loading.gif"
        alt="Memuat ANTERiN..."
        className="w-28 h-28 sm:w-32 sm:h-32 object-contain"
      />
      {message && (
        <p
          className={`text-xs font-bold tracking-wide animate-pulse ${
            darkBg && !transparent ? 'text-zinc-300' : 'text-zinc-600'
          }`}
        >
          {message}
        </p>
      )}
    </div>
  );

  if (fullScreen && mounted && typeof document !== 'undefined') {
    return createPortal(content, document.body);
  }

  return content;
}