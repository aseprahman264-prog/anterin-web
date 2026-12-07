'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import { DollarSign, Save, Loader2, CheckCircle2 } from 'lucide-react';

interface Props {
  settings: AppSettingsData;
  onUpdated: (updated: Partial<AppSettingsData>) => void;
}

export default function RatesSettingsTab({ settings, onUpdated }: Props) {
  const [baseDeliveryFee, setBaseDeliveryFee] = useState<number>(settings.base_delivery_fee);
  const [perKmFee, setPerKmFee] = useState<number>(settings.per_km_fee);
  const [commissionPercent, setCommissionPercent] = useState<number>(settings.commission_percent);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);

    try {
      const payload = {
        id: 1,
        base_delivery_fee: Number(baseDeliveryFee),
        per_km_fee: Number(perKmFee),
        commission_percent: Number(commissionPercent),
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('app_settings').upsert(payload);
      if (error) throw error;

      onUpdated({
        base_delivery_fee: Number(baseDeliveryFee),
        per_km_fee: Number(perKmFee),
        commission_percent: Number(commissionPercent),
      });

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan tarif & komisi');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form
      onSubmit={handleSave}
      className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5"
    >
      <div className="border-b border-zinc-100 pb-3 flex items-center gap-2">
        <DollarSign className="w-4 h-4 text-[#2ECC71]" />
        <div>
          <h2 className="font-bold text-sm text-[#1F1F1F]">Tarif Pengantaran &amp; Bagi Hasil</h2>
          <p className="text-xs text-zinc-400">
            Atur ongkir dasar, tambahan per kilometer, dan persentase komisi aplikasi
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Ongkir Dasar (Rp)
          </label>
          <input
            type="number"
            min={0}
            required
            value={baseDeliveryFee}
            onChange={(e) => setBaseDeliveryFee(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Tarif Tambahan / Km (Rp)
          </label>
          <input
            type="number"
            min={0}
            required
            value={perKmFee}
            onChange={(e) => setPerKmFee(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Komisi Aplikasi (%)
          </label>
          <input
            type="number"
            min={0}
            max={100}
            required
            value={commissionPercent}
            onChange={(e) => setCommissionPercent(Number(e.target.value))}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
          />
        </div>
      </div>

      <div className="pt-2 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        {savedNotice ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F] bg-[#2ECC71]/15 border border-[#2ECC71]/40 px-4 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
            <span>Tarif &amp; komisi berhasil diperbarui!</span>
          </div>
        ) : (
          <div />
        )}

        <button
          type="submit"
          disabled={saving}
          className="w-full sm:w-auto px-5 py-2.5 bg-[#2ECC71] hover:opacity-95 text-white font-bold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md shadow-[#2ECC71]/25 transition cursor-pointer"
        >
          {saving ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Menyimpan...</span>
            </>
          ) : (
            <>
              <Save className="w-4 h-4" />
              <span>Simpan Tarif &amp; Komisi</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}