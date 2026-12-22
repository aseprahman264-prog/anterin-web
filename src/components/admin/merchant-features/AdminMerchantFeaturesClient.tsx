'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  SlidersHorizontal,
  Store,
  CheckCircle2,
  Eye,
  EyeOff,
  Lock,
  MessageSquareWarning,
  Save,
  Loader2,
  Search,
  SearchX,
} from 'lucide-react';

export type FeatureVisibilityMode = 'active' | 'locked' | 'hidden';

interface FeatureFlagRow {
  feature_key: string;
  label: string;
  category: string;
  description: string | null;
  route_path: string;
  sort_order: number;
  is_enabled: boolean;
  visibility_mode?: FeatureVisibilityMode | null;
  disabled_reason: string | null;
  updated_at: string;
}

function resolveMode(row: FeatureFlagRow): FeatureVisibilityMode {
  if (
    row.visibility_mode === 'active' ||
    row.visibility_mode === 'locked' ||
    row.visibility_mode === 'hidden'
  ) {
    return row.visibility_mode;
  }
  return row.is_enabled ? 'active' : 'hidden';
}

export default function AdminMerchantFeaturesClient() {
  const [loading, setLoading] = useState(true);
  const [features, setFeatures] = useState<FeatureFlagRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [updatingKey, setUpdatingKey] = useState<string | null>(null);
  const [savingReasonKey, setSavingReasonKey] = useState<string | null>(null);
  const [bulkLoading, setBulkLoading] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState<string>('Semua');
  const [searchQuery, setSearchQuery] = useState('');
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const showToast = (msg: string) => {
    setToastMsg(msg);
    setTimeout(() => setToastMsg(null), 2500);
  };

  useEffect(() => {
    let active = true;
    (async () => {
      const { data } = await supabase
        .from('merchant_feature_flags')
        .select('*')
        .order('sort_order', { ascending: true });

      if (active && Array.isArray(data)) {
        const normalized = (data as FeatureFlagRow[]).map((item) => ({
          ...item,
          visibility_mode: resolveMode(item),
        }));
        setFeatures(normalized);

        const reasonMap: Record<string, string> = {};
        normalized.forEach((f) => {
          reasonMap[f.feature_key] =
            f.disabled_reason || 'Fitur baru ini akan segera hadir untuk mitra toko!';
        });
        setReasons(reasonMap);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(features.map((f) => f.category || 'Umum')));
    return ['Semua', ...unique];
  }, [features]);

  const filteredFeatures = useMemo(() => {
    return features.filter((item) => {
      const matchCat = selectedCategory === 'Semua' || item.category === selectedCategory;
      const matchSearch =
        !searchQuery.trim() ||
        item.label.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.description || '').toLowerCase().includes(searchQuery.toLowerCase());
      return matchCat && matchSearch;
    });
  }, [features, selectedCategory, searchQuery]);

  const handleChangeMode = async (
    item: FeatureFlagRow,
    nextMode: FeatureVisibilityMode
  ) => {
    if (updatingKey || resolveMode(item) === nextMode) return;
    setUpdatingKey(item.feature_key);

    const isEnabledBool = nextMode === 'active';

    setFeatures((prev) =>
      prev.map((f) =>
        f.feature_key === item.feature_key
          ? { ...f, is_enabled: isEnabledBool, visibility_mode: nextMode }
          : f
      )
    );

    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        is_enabled: isEnabledBool,
        visibility_mode: nextMode,
        updated_at: new Date().toISOString(),
      })
      .eq('feature_key', item.feature_key);

    setUpdatingKey(null);

    if (!error) {
      const labelStatus =
        nextMode === 'active'
          ? 'diaktifkan'
          : nextMode === 'locked'
          ? 'ditampilkan dengan mode terkunci'
          : 'disembunyikan dari penjual';
      showToast(`Menu "${item.label}" ${labelStatus}`);
    }
  };

  const handleActivateAll = async () => {
    setBulkLoading(true);
    setFeatures((prev) =>
      prev.map((f) => ({ ...f, is_enabled: true, visibility_mode: 'active' }))
    );

    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        is_enabled: true,
        visibility_mode: 'active',
        updated_at: new Date().toISOString(),
      })
      .neq('feature_key', '');

    setBulkLoading(false);
    if (!error) {
      showToast('Semua menu penjual berhasil diaktifkan');
    }
  };

  const handleSaveReason = async (featureKey: string) => {
    setSavingReasonKey(featureKey);
    const text = (reasons[featureKey] || '').trim();
    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        disabled_reason:
          text || 'Fitur baru ini akan segera hadir untuk mitra toko!',
        updated_at: new Date().toISOString(),
      })
      .eq('feature_key', featureKey);

    setSavingReasonKey(null);
    if (!error) {
      showToast('Pesan info menu terkunci disimpan');
    }
  };

  if (loading) {
    return null;
  }

  const activeCount = features.filter((f) => resolveMode(f) === 'active').length;
  const lockedCount = features.filter((f) => resolveMode(f) === 'locked').length;
  const hiddenCount = features.filter((f) => resolveMode(f) === 'hidden').length;

  return (
    <div className="space-y-4">
      {/* Header Banner Putih Bersih */}
      <div className="relative overflow-hidden rounded-2xl border border-slate-200/90 bg-white px-5 py-4 shadow-2xs">
        <SlidersHorizontal
          strokeWidth={1.3}
          className="pointer-events-none absolute -right-4 -bottom-6 w-28 h-28 -rotate-12 text-rose-100"
        />

        <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-3.5">
          <div className="flex items-center gap-3.5">
            <div className="w-11 h-11 rounded-2xl bg-[#CC001F] text-white shadow-sm shadow-[#CC001F]/25 flex items-center justify-center shrink-0">
              <SlidersHorizontal className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full border bg-rose-50 text-[#CC001F] border-rose-200 text-[9px] font-extrabold uppercase tracking-wider">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#CC001F]" />
                  ANTERiN • Kontrol Menu
                </span>
                <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#008A15] border border-emerald-200 text-[9px] font-extrabold uppercase tracking-wider">
                  {activeCount} Aktif
                </span>
                {lockedCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200 text-[9px] font-extrabold uppercase tracking-wider">
                    {lockedCount} Terkunci
                  </span>
                )}
                {hiddenCount > 0 && (
                  <span className="px-2 py-0.5 rounded-full bg-sky-50 text-[#0277BD] border border-sky-200 text-[9px] font-extrabold uppercase tracking-wider">
                    {hiddenCount} Disembunyikan
                  </span>
                )}
              </div>
              <h1 className="text-base sm:text-lg font-extrabold text-slate-800 tracking-tight">
                Kontrol Menu Beranda Penjual
              </h1>
              <p className="text-[11px] sm:text-xs text-slate-500 line-clamp-1">
                Pilih untuk mengaktifkan, mengunci (segera hadir), atau menyembunyikan menu penjual.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 flex-wrap self-start lg:self-center shrink-0">
            {toastMsg && (
              <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-200 text-[#008A15] text-[11px] font-extrabold">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#009E19]" />
                <span>{toastMsg}</span>
              </div>
            )}

            {activeCount < features.length && (
              <button
                type="button"
                disabled={bulkLoading}
                onClick={handleActivateAll}
                className="px-3.5 py-2 rounded-xl bg-[#009E19] hover:bg-[#008A15] text-white text-xs font-extrabold shadow-2xs transition cursor-pointer disabled:opacity-50"
              >
                {bulkLoading ? 'Memproses...' : 'Aktifkan Semua Menu'}
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Filter Kategori & Pencarian */}
      <div className="bg-white p-3 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-2.5">
        <div className="flex items-center gap-1.5 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#CC001F] text-white shadow-2xs'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200/80'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-60">
          <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-1.5 border border-slate-200 rounded-xl text-xs font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#CC001F]"
          />
        </div>
      </div>

      {/* Empty State dengan Ikon jika tidak ada menu cocok */}
      {filteredFeatures.length === 0 ? (
        <div className="bg-white p-10 rounded-2xl border border-slate-200/90 shadow-2xs flex flex-col items-center justify-center text-center space-y-2.5">
          <div className="w-12 h-12 rounded-2xl bg-rose-50 border border-rose-200 text-[#CC001F] flex items-center justify-center">
            <SearchX className="w-6 h-6" />
          </div>
          <div className="space-y-1 max-w-sm">
            <p className="text-sm font-extrabold text-slate-800">
              Tidak ada menu yang sesuai pencarian
            </p>
            <p className="text-xs text-slate-500">
              Coba ubah kata kunci pencarian atau pilih kategori menu lainnya.
            </p>
          </div>
        </div>
      ) : (
        /* Grid Kartu Menu 3 Mode */
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {filteredFeatures.map((item) => {
            const mode = resolveMode(item);
            const isBusy = updatingKey === item.feature_key;
            const isSavingReason = savingReasonKey === item.feature_key;

            return (
              <div
                key={item.feature_key}
                className={`bg-white p-4 rounded-2xl border shadow-2xs transition space-y-3 ${
                  mode === 'active'
                    ? 'border-slate-200/90'
                    : mode === 'locked'
                    ? 'border-amber-200 bg-amber-50/25'
                    : 'border-sky-200/80 bg-sky-50/20'
                }`}
              >
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-xl flex items-center justify-center shrink-0 shadow-2xs ${
                      mode === 'active'
                        ? 'bg-[#009E19] text-white'
                        : mode === 'locked'
                        ? 'bg-[#D97706] text-white'
                        : 'bg-[#0277BD] text-white'
                    }`}
                  >
                    <Store className="w-4 h-4" />
                  </div>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-xs sm:text-sm font-extrabold text-slate-800">
                        {item.label}
                      </h2>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[9px] font-extrabold uppercase tracking-wider border ${
                          mode === 'active'
                            ? 'bg-emerald-50 text-[#008A15] border-emerald-200'
                            : mode === 'locked'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-sky-50 text-[#0277BD] border-sky-200'
                        }`}
                      >
                        {mode === 'active'
                          ? 'Aktif'
                          : mode === 'locked'
                          ? 'Tampil & Terkunci'
                          : 'Disembunyikan'}
                      </span>
                    </div>
                    <p className="text-[10px] font-extrabold text-slate-400 mt-0.5">
                      {item.category}
                    </p>
                    <p className="text-xs text-slate-500 mt-0.5 line-clamp-2">
                      {item.description || 'Menu fitur penjual'}
                    </p>
                  </div>
                </div>

                {/* 3 Pilihan Mode: Aktif (Hijau) | Gembok (Amber) | Hide (Biru Langit) */}
                <div className="grid grid-cols-3 gap-1.5 p-1 rounded-xl bg-slate-100 border border-slate-200/80">
                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleChangeMode(item, 'active')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      mode === 'active'
                        ? 'bg-[#009E19] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5 shrink-0" />
                    <span>Aktif</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleChangeMode(item, 'locked')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      mode === 'locked'
                        ? 'bg-[#D97706] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <Lock className="w-3.5 h-3.5 shrink-0" />
                    <span>Gembok</span>
                  </button>

                  <button
                    type="button"
                    disabled={isBusy}
                    onClick={() => handleChangeMode(item, 'hidden')}
                    className={`py-1.5 px-2 rounded-lg text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                      mode === 'hidden'
                        ? 'bg-[#0277BD] text-white shadow-2xs'
                        : 'text-slate-600 hover:text-slate-800'
                    }`}
                  >
                    <EyeOff className="w-3.5 h-3.5 shrink-0" />
                    <span>Hide</span>
                  </button>
                </div>

                {/* Input Pesan Khusus jika Mode = Gembok / Terkunci */}
                {mode === 'locked' && (
                  <div className="pt-2.5 border-t border-amber-200/80 space-y-2">
                    <label className="flex items-center gap-1.5 text-[11px] font-extrabold text-amber-800">
                      <MessageSquareWarning className="w-3.5 h-3.5 shrink-0 text-[#D97706]" />
                      <span>Pesan pop-up saat penjual klik menu terkunci ini:</span>
                    </label>
                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={reasons[item.feature_key] || ''}
                        onChange={(e) =>
                          setReasons((prev) => ({
                            ...prev,
                            [item.feature_key]: e.target.value,
                          }))
                        }
                        placeholder="Contoh: Fitur baru segera hadir untuk mitra toko!"
                        className="flex-1 px-3 py-1.5 bg-white border border-amber-300 rounded-xl text-xs font-medium text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#D97706]"
                      />
                      <button
                        type="button"
                        disabled={isSavingReason}
                        onClick={() => handleSaveReason(item.feature_key)}
                        className="px-3 py-1.5 rounded-xl bg-[#D97706] hover:bg-amber-700 text-white text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer shrink-0 disabled:opacity-50"
                      >
                        {isSavingReason ? (
                          <Loader2 className="w-3.5 h-3.5 animate-spin" />
                        ) : (
                          <Save className="w-3.5 h-3.5" />
                        )}
                        <span>Simpan</span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}