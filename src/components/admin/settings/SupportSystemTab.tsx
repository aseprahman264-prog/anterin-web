'use client';

import { useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import type { AppSettingsData } from '@/components/admin/settings/AdminSettingsClient';
import {
  Headphones,
  AlertTriangle,
  Save,
  Loader2,
  Phone,
  Mail,
  ShieldCheck,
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

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Layanan & Sistem Disimpan!',
        message: isMaintenance
          ? 'Kontak bantuan diperbarui dan Mode Perawatan (Maintenance) saat ini sedang AKTIF.'
          : 'Kontak WhatsApp, email bantuan, dan status operasional sistem berhasil diperbarui.',
        detailBadge: isMaintenance ? 'Status: Maintenance Aktif' : 'Status: Sistem Online Normal',
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menyimpan Pengaturan',
        message:
          err instanceof Error ? err.message : 'Gagal menyimpan layanan bantuan & status sistem.',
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
            <span className="w-8 h-8 rounded-xl bg-[#0277BD] text-white shadow-2xs flex items-center justify-center shrink-0">
              <Headphones className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-extrabold text-sm text-slate-800">
                Layanan Bantuan &amp; Status Sistem
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Atur kontak bantuan pelanggan/mitra dan sakelar mode perawatan sistem.
              </p>
            </div>
          </div>

          <span
            className={`hidden sm:inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full border shrink-0 ${
              isMaintenance
                ? 'bg-rose-50 text-[#CC001F] border-rose-200'
                : 'bg-emerald-50 text-[#008A15] border-emerald-200'
            }`}
          >
            <span
              className={`w-1.5 h-1.5 rounded-full ${
                isMaintenance ? 'bg-[#CC001F]' : 'bg-[#009E19]'
              }`}
            />
            <span>{isMaintenance ? 'Maintenance' : 'Sistem Normal'}</span>
          </span>
        </div>

        {/* Kontak Bantuan */}
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              WhatsApp Customer Service
            </label>
            <div className="relative">
              <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="tel"
                value={supportWhatsapp}
                onChange={(e) => setSupportWhatsapp(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0277BD]"
                placeholder="08123456789"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-extrabold text-slate-700 mb-1.5">
              Email Bantuan / Support
            </label>
            <div className="relative">
              <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="email"
                value={supportEmail}
                onChange={(e) => setSupportEmail(e.target.value)}
                className="w-full pl-10 pr-3.5 py-2.5 border border-slate-200 rounded-xl text-sm font-semibold text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#0277BD]"
                placeholder="support@anterin.id"
              />
            </div>
          </div>
        </div>

        {/* Sakelar Mode Perawatan (Maintenance) */}
        <label
          className={`flex items-center justify-between gap-4 p-4 rounded-2xl border transition cursor-pointer ${
            isMaintenance
              ? 'bg-rose-50/70 border-rose-200'
              : 'bg-slate-50/80 border-slate-200/80 hover:border-slate-300'
          }`}
        >
          <div className="flex items-start gap-3">
            <span
              className={`w-8 h-8 rounded-xl flex items-center justify-center shrink-0 mt-0.5 transition ${
                isMaintenance
                  ? 'bg-[#CC001F] text-white shadow-2xs'
                  : 'bg-white text-[#CC001F] border border-slate-200/90'
              }`}
            >
              {isMaintenance ? (
                <AlertTriangle className="w-4 h-4" />
              ) : (
                <ShieldCheck className="w-4 h-4 text-[#009E19]" />
              )}
            </span>
            <div>
              <p className="text-xs font-extrabold text-slate-800">
                Mode Perawatan (Maintenance)
              </p>
              <p className="text-[11px] text-slate-500 mt-0.5 leading-relaxed">
                Jika aktif, pelanggan tidak bisa membuat pesanan baru sementara waktu hingga pemeliharaan selesai.
              </p>
            </div>
          </div>

          <div className="relative inline-flex items-center shrink-0">
            <input
              type="checkbox"
              checked={isMaintenance}
              onChange={(e) => setIsMaintenance(e.target.checked)}
              className="sr-only peer"
            />
            <div className="w-11 h-6 bg-slate-300 peer-focus:outline-none rounded-full peer peer-checked:bg-[#CC001F] transition-colors after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:rounded-full after:h-5 after:w-5 after:shadow-xs after:transition-all peer-checked:after:translate-x-5" />
          </div>
        </label>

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
                <span>Simpan Bantuan &amp; Status</span>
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