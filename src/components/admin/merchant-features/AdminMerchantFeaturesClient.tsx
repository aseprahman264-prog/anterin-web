'use client';

import { useEffect, useMemo, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  SlidersHorizontal,
  Store,
  CheckCircle2,
  Power,
  MessageSquareWarning,
  Save,
  Loader2,
  Search,
} from 'lucide-react';

interface FeatureFlagRow {
  feature_key: string;
  label: string;
  category: string;
  description: string | null;
  route_path: string;
  sort_order: number;
  is_enabled: boolean;
  disabled_reason: string | null;
  updated_at: string;
}

export default function AdminMerchantFeaturesClient() {
  const [loading, setLoading] = useState(true);
  const [features, setFeatures] = useState<FeatureFlagRow[]>([]);
  const [reasons, setReasons] = useState<Record<string, string>>({});
  const [togglingKey, setTogglingKey] = useState<string | null>(null);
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
        setFeatures(data as FeatureFlagRow[]);
        const reasonMap: Record<string, string> = {};
        data.forEach((f: FeatureFlagRow) => {
          reasonMap[f.feature_key] =
            f.disabled_reason || 'Menu ini sedang dinonaktifkan sementara oleh Admin.';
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

  const handleToggleFeature = async (item: FeatureFlagRow) => {
    if (togglingKey) return;
    setTogglingKey(item.feature_key);
    const nextState = !item.is_enabled;

    setFeatures((prev) =>
      prev.map((f) =>
        f.feature_key === item.feature_key ? { ...f, is_enabled: nextState } : f
      )
    );

    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        is_enabled: nextState,
        updated_at: new Date().toISOString(),
      })
      .eq('feature_key', item.feature_key);

    setTogglingKey(null);
    if (!error) {
      showToast(`Menu "${item.label}" ${nextState ? 'diaktifkan' : 'dinonaktifkan'}`);
    }
  };

  const handleEnableAll = async () => {
    setBulkLoading(true);
    setFeatures((prev) => prev.map((f) => ({ ...f, is_enabled: true })));

    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        is_enabled: true,
        updated_at: new Date().toISOString(),
      })
      .neq('feature_key', '');

    setBulkLoading(false);
    if (!error) {
      showToast('Semua 20 menu penjual berhasil diaktifkan');
    }
  };

  const handleSaveReason = async (featureKey: string) => {
    setSavingReasonKey(featureKey);
    const text = (reasons[featureKey] || '').trim();
    const { error } = await supabase
      .from('merchant_feature_flags')
      .update({
        disabled_reason: text || 'Menu ini sedang dinonaktifkan sementara oleh Admin.',
        updated_at: new Date().toISOString(),
      })
      .eq('feature_key', featureKey);

    setSavingReasonKey(null);
    if (!error) {
      showToast('Pesan keterangan nonaktif disimpan');
    }
  };

  if (loading) {
    return <AnterinLoader transparent message="Memuat pengaturan menu penjual..." />;
  }

  const activeCount = features.filter((f) => f.is_enabled).length;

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
                {activeCount}/{features.length} Menu Aktif
              </span>
            </div>
            <p className="text-xs text-zinc-500 mt-0.5">
              Atur menu mana saja yang tampil atau terkunci di dashboard mitra penjual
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
              onClick={handleEnableAll}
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

      {/* Grid Saklar 20 Menu */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {filteredFeatures.map((item) => {
          const isToggling = togglingKey === item.feature_key;
          const isSavingReason = savingReasonKey === item.feature_key;

          return (
            <div
              key={item.feature_key}
              className={`bg-white p-4 sm:p-5 rounded-3xl border shadow-2xs transition space-y-3 ${
                item.is_enabled
                  ? 'border-zinc-200/85'
                  : 'border-rose-200/80 bg-rose-50/25'
              }`}
            >
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-start gap-3 min-w-0">
                  <div
                    className={`w-10 h-10 rounded-2xl flex items-center justify-center shrink-0 ${
                      item.is_enabled
                        ? 'bg-emerald-50 text-[#2ECC71]'
                        : 'bg-rose-100 text-[#E60023]'
                    }`}
                  >
                    <Store className="w-5 h-5" />
                  </div>

                  <div className="min-w-0">
                    <div className="flex items-center gap-1.5 flex-wrap">
                      <h2 className="text-sm font-extrabold text-[#1F1F1F]">
                        {item.label}
                      </h2>
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                          item.is_enabled
                            ? 'bg-emerald-100 text-emerald-800'
                            : 'bg-rose-100 text-[#E60023]'
                        }`}
                      >
                        {item.is_enabled ? 'Aktif' : 'Nonaktif'}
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

                {/* Tombol Toggle Saklar */}
                <button
                  type="button"
                  role="switch"
                  aria-checked={item.is_enabled}
                  disabled={isToggling}
                  onClick={() => handleToggleFeature(item)}
                  className={`relative inline-flex h-7 w-13 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 focus:outline-none disabled:opacity-50 ${
                    item.is_enabled ? 'bg-[#2ECC71]' : 'bg-zinc-300'
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-flex h-6 w-6 transform items-center justify-center rounded-full bg-white shadow-sm transition duration-200 ${
                      item.is_enabled ? 'translate-x-6' : 'translate-x-0'
                    }`}
                  >
                    <Power
                      className={`w-3.5 h-3.5 ${
                        item.is_enabled ? 'text-[#2ECC71]' : 'text-zinc-400'
                      }`}
                    />
                  </span>
                </button>
              </div>

              {/* Pesan Keterangan jika Menu Dinonaktifkan */}
              {!item.is_enabled && (
                <div className="pt-2.5 border-t border-rose-100 space-y-2">
                  <label className="flex items-center gap-1.5 text-[11px] font-bold text-[#E60023]">
                    <MessageSquareWarning className="w-3.5 h-3.5" />
                    Pesan pemberitahuan saat penjual klik menu ini:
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
                      placeholder="Contoh: Menu sedang dalam pemeliharaan..."
                      className="flex-1 px-3 py-2 bg-white border border-rose-200 rounded-xl text-xs font-medium text-[#1F1F1F] focus:outline-none focus:border-[#E60023]"
                    />
                    <button
                      type="button"
                      disabled={isSavingReason}
                      onClick={() => handleSaveReason(item.feature_key)}
                      className="px-3 py-2 rounded-xl bg-[#E60023] hover:bg-rose-700 text-white text-xs font-extrabold inline-flex items-center gap-1 transition cursor-pointer shrink-0 disabled:opacity-50"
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