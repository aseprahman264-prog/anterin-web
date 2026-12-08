'use client';

import { BellRing, CheckCircle2, MapPin, Settings2, Smartphone } from 'lucide-react';

interface SettingsHeroHeaderProps {
  driverName: string;
  driverEmail: string;
  gpsGranted: boolean;
  notifGranted: boolean;
}

export default function SettingsHeroHeader({
  driverName,
  driverEmail,
  gpsGranted,
  notifGranted,
}: SettingsHeroHeaderProps) {
  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-white/10 border border-white/15 text-zinc-200">
          <Settings2 className="w-3.5 h-3.5 text-emerald-400" />
          Pengaturan Aplikasi Mitra
        </span>

        <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-zinc-400">
          <Smartphone className="w-3.5 h-3.5 text-red-400" />
          ANTERiN Driver v2.4
        </span>
      </div>

      <div className="relative z-10 space-y-1">
        <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
          {driverName || 'Mitra Kurir ANTERiN'}
        </h1>
        <p className="text-xs text-zinc-400 font-medium">{driverEmail}</p>
      </div>

      <div className="relative z-10 grid grid-cols-2 gap-3">
        <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              gpsGranted
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            <MapPin className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Izin Lokasi GPS
            </p>
            <p className="text-xs font-black text-white flex items-center gap-1">
              {gpsGranted ? (
                <>
                  Aktif <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                </>
              ) : (
                'Perlu Izin'
              )}
            </p>
          </div>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-3.5 py-2.5 flex items-center gap-2.5">
          <div
            className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 ${
              notifGranted
                ? 'bg-emerald-500/20 text-emerald-400'
                : 'bg-amber-500/20 text-amber-400'
            }`}
          >
            <BellRing className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Notifikasi Push
            </p>
            <p className="text-xs font-black text-white flex items-center gap-1">
              {notifGranted ? (
                <>
                  Aktif <CheckCircle2 className="w-3 h-3 text-emerald-400" />
                </>
              ) : (
                'Nonaktif'
              )}
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}