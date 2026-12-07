'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import {
  Headphones,
  AlertTriangle,
  Save,
  Loader2,
  CheckCircle2,
} from 'lucide-react';

interface Props {
  settings: AppSettingsData;
  onUpdated: (updated: Partial<AppSettingsData>) => void;
}

export default function SupportSystemTab({ settings, onUpdated }: Props) {
  const [supportWhatsapp, setSupportWhatsapp] = useState(settings.support_whatsapp);
  const [supportEmail, setSupportEmail] = useState(settings.support_email);
  const [isMaintenance, setIsMaintenance] = useState(settings.is_maintenance);

  const [saving, setSaving] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSavedNotice(false);

    try {
      const payload = {
        id: 1,
        support_whatsapp: supportWhatsapp,
        support_email: supportEmail,
        is_maintenance: isMaintenance,
        updated_at: new Date().toISOString(),
      };

      const { error } = await supabase.from('app_settings').upsert(payload);
      if (error) throw error;

      onUpdated({
        support_whatsapp: supportWhatsapp,
        support_email: supportEmail,
        is_maintenance: isMaintenance,
      });

      setSavedNotice(true);
      setTimeout(() => setSavedNotice(false), 3500);
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan layanan bantuan & status');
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
        <Headphones className="w-4 h-4 text-[#1F1F1F]" />
        <div>
          <h2 className="font-bold text-sm text-[#1F1F1F]">Layanan Bantuan &amp; Status Sistem</h2>
          <p className="text-xs text-zinc-400">
            Atur kontak bantuan pelanggan/mitra dan sakelar mode perawatan sistem
          </p>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            WhatsApp Customer Service
          </label>
          <input
            type="tel"
            value={supportWhatsapp}
            onChange={(e) => setSupportWhatsapp(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
            placeholder="08123456789"
          />
        </div>

        <div>
          <label className="block text-xs font-semibold text-[#1F1F1F] mb-1">
            Email Bantuan / Support
          </label>
          <input
            type="email"
            value={supportEmail}
            onChange={(e) => setSupportEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
            placeholder="support@anterin.id"
          />
        </div>
      </div>

      <div className="flex items-center justify-between p-4 rounded-xl bg-zinc-50 border border-zinc-200">
        <div className="flex items-start gap-2.5">
          <AlertTriangle className="w-4 h-4 text-[#E60023] shrink-0 mt-0.5" />
          <div>
            <p className="text-xs font-bold text-[#1F1F1F]">Mode Perawatan (Maintenance)</p>
            <p className="text-[11px] text-zinc-500">
              Jika aktif, pelanggan tidak bisa membuat pesanan baru sementara waktu.
            </p>
          </div>
        </div>
        <input
          type="checkbox"
          checked={isMaintenance}
          onChange={(e) => setIsMaintenance(e.target.checked)}
          className="w-5 h-5 accent-[#E60023] cursor-pointer"
        />
      </div>

      <div className="pt-2 border-t border-zinc-100 flex flex-col sm:flex-row items-center justify-between gap-3">
        {savedNotice ? (
          <div className="flex items-center gap-2 text-xs font-semibold text-[#1F1F1F] bg-[#2ECC71]/15 border border-[#2ECC71]/40 px-4 py-2 rounded-xl">
            <CheckCircle2 className="w-4 h-4 text-[#2ECC71]" />
            <span>Kontak bantuan &amp; status sistem disimpan!</span>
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
              <span>Simpan Bantuan &amp; Status</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
}