'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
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
    return <AnterinLoader transparent message="Memuat pengaturan menu penjual..." />;
  }

  const activeCount = features.filter((f) => resolveMode(f) === 'active').length;
  const lockedCount = features.filter((f) => resolveMode(f) === 'locked').length;
  const hiddenCount = features.filter((f) => resolveMode(f) === 'hidden').length;

  return (
    <div className="space-y-5">
      {/* Header Halaman */}
      <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4 relative overflow-hidden">
        <div className="absolute top-0 inset-x-0 h-1 bg-gradient-to-r from-[#E60023] to-[#2ECC71]" />

        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#E60023]/10 text-[#E60023] flex items-center justify-center shrink-0">
            <SlidersHorizontal className="w-6 h-6" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F]">
                Kontrol Menu Beranda Penjual
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                {activeCount} Aktif
              </span>
              {lockedCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-extrabold">
                  {lockedCount} Terkunci
                </span>
              )}
              {hiddenCount > 0 && (
                <span className="px-2.5 py-0.5 rounded-full bg-zinc-200 text-zinc-700 text-[11px] font-extrabold">
                  {hiddenCount} Disembunyikan
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Pilih untuk mengaktifkan, mengunci (segera hadir), atau menyembunyikan menu penjual
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {toastMsg && (
            <div className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-extrabold">
              <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
              <span>{toastMsg}</span>
            </div>
          )}

          {activeCount < features.length && (
            <button
              type="button"
              disabled={bulkLoading}
              onClick={handleActivateAll}
              className="px-3.5 py-2 rounded-2xl bg-[#2ECC71] hover:bg-emerald-600 text-white text-xs font-extrabold transition cursor-pointer disabled:opacity-50"
            >
              {bulkLoading ? 'Memproses...' : 'Aktifkan Semua Menu'}
            </button>
          )}
        </div>
      </div>

      {/* Filter Kategori & Pencarian */}
      <div className="bg-white p-3.5 rounded-3xl border border-zinc-200/80 shadow-2xs flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 flex-wrap">
          {categories.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-xl text-[11px] font-extrabold transition cursor-pointer ${
                selectedCategory === cat
                  ? 'bg-[#E60023] text-white shadow-2xs'
                  : 'bg-zinc-100 text-zinc-600 hover:bg-zinc-200/70'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="relative sm:w-56">
          <Search className="w-3.5 h-3.5 text-zinc-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="text"
            placeholder="Cari nama menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-8 pr-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
          />
        </div>
      </div>

      {/* Grid Kartu Menu 3 Mode */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFeatures.map((item) => {
          const mode = resolveMode(item);
          const isBusy = updatingKey === item.feature_key;
          const isSavingReason = savingReasonKey === item.feature_key;

          return (
            <div
              key={item.feature_key}
              className={`bg-white p-4 sm:p-5 rounded-3xl border shadow-2xs transition space-y-3.5 ${
                mode === 'active'
                  ? 'border-zinc-200/85'
                  : mode === 'locked'
                  ? 'border-amber-200/90 bg-amber-50/20'
                  : 'border-zinc-200/70 bg-zinc-50/90 opacity-80'
              }`}
            >
              <div className="flex items-start gap-3 min-w-0">
                <div
                  className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                    mode === 'active'
                      ? 'bg-emerald-50 text-[#2ECC71]'
                      : mode === 'locked'
                      ? 'bg-amber-100 text-amber-700'
                      : 'bg-zinc-200/70 text-zinc-500'
                  }`}
                >
                  <Store className="w-5 h-5" />
                </div>

                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                      {item.label}
                    </h2>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                        mode === 'active'
                          ? 'bg-emerald-100 text-emerald-800'
                          : mode === 'locked'
                          ? 'bg-amber-100 text-amber-800'
                          : 'bg-zinc-200 text-zinc-600'
                      }`}
                    >
                      {mode === 'active'
                        ? 'Aktif'
                        : mode === 'locked'
                        ? 'Tampil & Terkunci'
                        : 'Disembunyikan'}
                    </span>
                  </div>
                  <p className="text-[11px] font-bold text-zinc-400 mt-0.5">
                    {item.category}
                  </p>
                  <p className="text-xs text-zinc-500 mt-0.5">
                    {item.description || 'Menu fitur penjual'}
                  </p>
                </div>
              </div>

              {/* 3 Pilihan Mode: Aktif | Terkunci | Sembunyikan */}
              <div className="grid grid-cols-3 gap-1.5 p-1 rounded-2xl bg-zinc-100/90 border border-zinc-200/60">
                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleChangeMode(item, 'active')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'active'
                      ? 'bg-[#2ECC71] text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#1F1F1F]'
                  }`}
                >
                  <Eye className="w-3.5 h-3.5 shrink-0" />
                  <span>Aktif</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleChangeMode(item, 'locked')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'locked'
                      ? 'bg-amber-500 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#1F1F1F]'
                  }`}
                >
                  <Lock className="w-3.5 h-3.5 shrink-0" />
                  <span>Gembok</span>
                </button>

                <button
                  type="button"
                  disabled={isBusy}
                  onClick={() => handleChangeMode(item, 'hidden')}
                  className={`py-2 px-2 rounded-xl text-[11px] font-extrabold inline-flex items-center justify-center gap-1.5 transition cursor-pointer ${
                    mode === 'hidden'
                      ? 'bg-zinc-800 text-white shadow-2xs'
                      : 'text-zinc-600 hover:text-[#1F1F1F]'
                  }`}
                >
                  <EyeOff className="w-3.5 h-3.5 shrink-0" />
                  <span>Hide</span>
                </button>
              </div>

              {/* Input Pesan Khusus jika Mode = Gembok / Terkunci */}
              {mode === 'locked' && (
                <div className="pt-2.5 border-t border-amber-200/70 space-y-2">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-amber-800">
                    <MessageSquareWarning className="w-3.5 h-3.5 shrink-0" />
                    Pesan pop-up saat penjual klik menu terkunci ini:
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
                      className="flex-1 px-3 py-2 bg-white border border-amber-300/80 rounded-xl text-xs font-medium text-[#1F1F1F] focus:outline-none focus:border-amber-500"
                    />
                    <button
                      type="button"
                      disabled={isSavingReason}
                      onClick={() => handleSaveReason(item.feature_key)}
                      className="px-3 py-2 rounded-xl bg-amber-500 hover:bg-amber-600 text-white text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer shrink-0 disabled:opacity-50"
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
    </div>
  );
}