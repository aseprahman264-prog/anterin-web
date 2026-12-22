'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import {
  DollarSign,
  Save,
  Loader2,
  Bike,
  Route,
  Percent,
} from 'lucide-react';

interface Props {
  settings: AppSettingsData;
  onUpdated: (updated: Partial<AppSettingsData>) => void;
}

export default function RatesSettingsTab({ settings, onUpdated }: Props) {
  const [baseDeliveryFee, setBaseDeliveryFee] = useState<number>(settings.base_delivery_fee);
  const [perKmFee, setPerKmFee] = useState<number>(settings.per_km_fee);
  const [commissionPercent, setCommissionPercent] = useState<number>(settings.commission_percent);

  const [saving, setSaving] = useState(false);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
    confirmText: string;
    onConfirm: () => void;
  }>({
    isOpen: false,
    variant: 'info',
    title: '',
    message: '',
    confirmText: 'Mengerti',
    onConfirm: () => {},
  });

  const closeModal = () => setModal((prev) => ({ ...prev, isOpen: false }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);

    try {
      const cleanBaseFee = Number(baseDeliveryFee);
      const cleanPerKmFee = Number(perKmFee);
      const cleanCommission = Number(commissionPercent);

      const payload = {
        id: 1,
        base_delivery_fee: cleanBaseFee,
        per_km_fee: cleanPerKmFee,
        commission_percent: cleanCommission,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('app_settings').upsert(payload);
      if (error) throw error;

      onUpdated({
        base_delivery_fee: cleanBaseFee,
        per_km_fee: cleanPerKmFee,
        commission_percent: cleanCommission,
      });

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Tarif & Komisi Disimpan!',
        message:
          'Ongkir dasar, tarif tambahan per kilometer, dan persentase komisi aplikasi berhasil diperbarui.',
        detailBadge: `Dasar Rp ${cleanBaseFee.toLocaleString('id-ID')} • Komisi ${cleanCommission}%`,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menyimpan Tarif',
        message: err instanceof Error ? err.message : 'Gagal menyimpan tarif & bagi hasil komisi.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <>
      <form
        onSubmit={handleSave}
        className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5"
      >
        {/* Header Form */}
        <div className="border-b border-slate-100 pb-3.5 flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#0D8A7E] text-white shadow-2xs flex items-center justify-center shrink-0">
              <DollarSign className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-extrabold text-sm text-slate-800">
                Tarif Pengantaran &amp; Bagi Hasil
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur ongkir dasar, tambahan per kilometer, dan persentase komisi aplikasi.
              </p>
            </div>
          </div>

          <span className="hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-teal-50 text-[#0B7369] border border-teal-200 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#0D8A7E]" />
            <span>Skema Tarif</span>
          </span>
        </div>

        {/* Input 3 Parameter Tarif */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Bike className="w-3.5 h-3.5 text-[#009E19]" />
              <span>Ongkir Dasar (Rp)</span>
            </label>
            <input
              type="number"
              min={0}
              required
              value={baseDeliveryFee}
              onChange={(e) => setBaseDeliveryFee(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-sm font-extrabold text-slate-800 focus:outline-none focus:border-[#0D8A7E]"
            />
            <p className="text-[10px] text-slate-400">
              Tarif awal pengiriman sebelum hitungan jarak.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Route className="w-3.5 h-3.5 text-[#0277BD]" />
              <span>Tarif Tambahan / Km (Rp)</span>
            </label>
            <input
              type="number"
              min={0}
              required
              value={perKmFee}
              onChange={(e) => setPerKmFee(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-sm font-extrabold text-slate-800 focus:outline-none focus:border-[#0D8A7E]"
            />
            <p className="text-[10px] text-slate-400">
              Biaya tambahan otomatis per kilometer rute.
            </p>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-2">
            <label className="flex items-center gap-1.5 text-xs font-extrabold text-slate-700">
              <Percent className="w-3.5 h-3.5 text-[#CC001F]" />
              <span>Komisi Aplikasi (%)</span>
            </label>
            <input
              type="number"
              min={0}
              max={100}
              required
              value={commissionPercent}
              onChange={(e) => setCommissionPercent(Number(e.target.value))}
              className="w-full px-3.5 py-2.5 border border-slate-200 bg-white rounded-xl text-sm font-extrabold text-slate-800 focus:outline-none focus:border-[#0D8A7E]"
            />
            <p className="text-[10px] text-slate-400">
              Potongan bagi hasil platform tiap pesanan selesai.
            </p>
          </div>
        </div>

        {/* Tombol Simpan */}
        <div className="pt-3 border-t border-slate-100 flex items-center justify-end">
          <button
            type="submit"
            disabled={saving}
            className="w-full sm:w-auto px-5 py-2.5 bg-[#009E19] hover:bg-[#008A15] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm shadow-[#009E19]/25 transition cursor-pointer"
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

      {/* Modal Konfirmasi & Notifikasi */}
      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </>
  );
}