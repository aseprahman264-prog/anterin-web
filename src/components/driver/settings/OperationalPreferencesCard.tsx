'use client';

import {
  Compass,
  Play,
  SmartphoneNfc,
  Volume2,
  Zap,
} from 'lucide-react';

export interface DriverAppPreferences {
  autoAcceptOrder: boolean;
  soundAlert: boolean;
  keepScreenAwake: boolean;
  navigationApp: 'google_maps' | 'waze';
}

interface OperationalPreferencesCardProps {
  prefs: DriverAppPreferences;
  onTogglePref: (key: 'autoAcceptOrder' | 'soundAlert' | 'keepScreenAwake') => void;
  onChangeNavApp: (app: 'google_maps' | 'waze') => void;
  onTestSound: () => void;
}

export default function OperationalPreferencesCard({
  prefs,
  onTogglePref,
  onChangeNavApp,
  onTestSound,
}: OperationalPreferencesCardProps) {
  const toggleItems = [
    {
      key: 'autoAcceptOrder' as const,
      title: 'Terima Order Otomatis (Auto-Accept)',
      desc: 'Otomatis mengambil order yang masuk saat status akun Online.',
      icon: Zap,
      accent: 'text-amber-600 bg-amber-50 border-amber-100',
    },
    {
      key: 'soundAlert' as const,
      title: 'Suara Dering Order Masuk',
      desc: 'Putar nada peringatan keras saat ada pesanan baru di sekitar.',
      icon: Volume2,
      accent: 'text-red-600 bg-red-50 border-red-100',
    },
    {
      key: 'keepScreenAwake' as const,
      title: 'Layar Tetap Menyala saat Online',
      desc: 'Mencegah layar ponsel redup atau terkunci otomatis selama beroperasi.',
      icon: SmartphoneNfc,
      accent: 'text-emerald-600 bg-emerald-50 border-emerald-100',
    },
  ];

  return (
    <div className="bg-white p-5 sm:p-6 rounded-3xl border border-zinc-200/85 shadow-xs space-y-5">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-base font-black text-zinc-900">Preferensi Operasional</h2>
          <p className="text-xs text-zinc-500">Atur perilaku aplikasi saat sedang narik order</p>
        </div>

        <button
          type="button"
          onClick={onTestSound}
          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-zinc-900 hover:bg-zinc-800 text-white text-[11px] font-extrabold transition cursor-pointer shrink-0"
        >
          <Play className="w-3 h-3 fill-white" /> Tes Dering
        </button>
      </div>

      <div className="space-y-3">
        {toggleItems.map((item) => {
          const Icon = item.icon;
          const enabled = prefs[item.key];

          return (
            <div
              key={item.key}
              className="p-3.5 rounded-2xl border border-zinc-100 bg-zinc-50/70 flex items-center justify-between gap-3"
            >
              <div className="flex items-start gap-3">
                <div
                  className={`w-9 h-9 rounded-2xl border flex items-center justify-center shrink-0 mt-0.5 ${item.accent}`}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <div>
                  <p className="text-xs sm:text-sm font-black text-zinc-900">{item.title}</p>
                  <p className="text-[11px] text-zinc-500 leading-relaxed">{item.desc}</p>
                </div>
              </div>

              <button
                type="button"
                role="switch"
                aria-checked={enabled}
                onClick={() => onTogglePref(item.key)}
                className={`relative inline-flex h-6 w-11 shrink-0 rounded-full border-2 border-transparent transition-colors duration-200 cursor-pointer ${
                  enabled ? 'bg-emerald-500' : 'bg-zinc-300'
                }`}
              >
                <span
                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow-sm transition duration-200 ${
                    enabled ? 'translate-x-5' : 'translate-x-0'
                  }`}
                />
              </button>
            </div>
          );
        })}
      </div>

      {/* Pilihan Aplikasi Peta Default */}
      <div className="pt-2 border-t border-zinc-100 space-y-2.5">
        <label className="text-xs font-extrabold text-zinc-800 flex items-center gap-1.5">
          <Compass className="w-4 h-4 text-red-600" />
          Aplikasi Navigasi Peta Default
        </label>

        <div className="grid grid-cols-2 gap-2.5">
          {[
            { id: 'google_maps' as const, label: 'Google Maps' },
            { id: 'waze' as const, label: 'Waze Navigation' },
          ].map((nav) => {
            const active = prefs.navigationApp === nav.id;
            return (
              <button
                key={nav.id}
                type="button"
                onClick={() => onChangeNavApp(nav.id)}
                className={`py-2.5 px-3.5 rounded-2xl text-xs font-extrabold border transition cursor-pointer ${
                  active
                    ? 'bg-zinc-900 text-white border-zinc-900 shadow-xs'
                    : 'bg-zinc-50 text-zinc-700 border-zinc-200 hover:bg-zinc-100'
                }`}
              >
                {nav.label}
              </button>
            );
          })}
        </div>
      </div>
    </div>
  );
}