'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  TicketPercent,
  Plus,
  Trash2,
  Loader2,
  Upload,
  Eye,
  EyeOff,
  Save,
  CheckCircle2,
  ShoppingBag,
  BadgePercent,
  ArrowUp,
  ArrowDown,
} from 'lucide-react';

interface AdminPromoTemplate {
  id: string;
  title: string;
  suggested_code: string;
  description: string | null;
  discount_type: 'percent' | 'fixed';
  discount_value: number;
  min_order: number;
  banner_url: string | null;
  badge_label: string | null;
  is_active: boolean;
  sort_order: number;
}

function createUniqueFileSuffix(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID();
  }
  return 'upload';
}

export default function PromoTemplatesManager() {
  const [templates, setTemplates] = useState<AdminPromoTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [creating, setCreating] = useState(false);
  const [savingId, setSavingId] = useState<string | null>(null);
  const [savedId, setSavedId] = useState<string | null>(null);
  const [uploadingId, setUploadingId] = useState<string | null>(null);

  // State form tambah template baru
  const [newTitle, setNewTitle] = useState('');
  const [newCode, setNewCode] = useState('');
  const [newDescription, setNewDescription] = useState('');
  const [newDiscountType, setNewDiscountType] = useState<'percent' | 'fixed'>('percent');
  const [newDiscountValue, setNewDiscountValue] = useState('15');
  const [newMinOrder, setNewMinOrder] = useState('20000');
  const [newBadgeLabel, setNewBadgeLabel] = useState('Rekomendasi');
  const [bannerFile, setBannerFile] = useState<File | null>(null);
  const [bannerPreview, setBannerPreview] = useState<string | null>(null);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
    detailBadge?: string;
    confirmText: string;
    cancelText?: string;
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

  const refreshTemplates = async () => {
    const { data, error } = await supabase
      .from('promo_templates')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Memuat Template',
        message: `Gagal memuat template voucher: ${error.message}`,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    }
    setTemplates((data as AdminPromoTemplate[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    const init = async () => {
      const { data } = await supabase
        .from('promo_templates')
        .select('*')
        .order('sort_order', { ascending: true })
        .order('created_at', { ascending: false });

      if (!isMounted) return;
      setTemplates((data as AdminPromoTemplate[]) || []);
      setLoading(false);
    };

    init();
    return () => {
      isMounted = false;
    };
  }, []);

  const uploadTemplateBanner = async (file: File, prefix: string): Promise<string> => {
    const ext = file.name.split('.').pop();
    const path = `promo-templates/${prefix}-${createUniqueFileSuffix()}.${ext}`;

    const { error: upErr } = await supabase.storage
      .from('products')
      .upload(path, file, { upsert: true });

    if (upErr) {
      const { error: fallbackErr } = await supabase.storage
        .from('avatars')
        .upload(path, file, { upsert: true });
      if (fallbackErr) throw fallbackErr;

      const { data: pubAv } = supabase.storage.from('avatars').getPublicUrl(path);
      return pubAv.publicUrl;
    }

    const { data: pubProd } = supabase.storage.from('products').getPublicUrl(path);
    return pubProd.publicUrl;
  };

  const handleAddTemplate = async (e: React.FormEvent) => {
    e.preventDefault();
    const val = Number(newDiscountValue);
    if (!newTitle.trim() || !newCode.trim() || isNaN(val) || val <= 0) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Template Belum Lengkap',
        message: 'Lengkapi judul template, prefix kode voucher, dan nominal diskon yang valid terlebih dahulu.',
        confirmText: 'Periksa Ulang',
        onConfirm: closeModal,
      });
      return;
    }

    setCreating(true);
    try {
      let uploadedUrl: string | null = null;
      if (bannerFile) {
        uploadedUrl = await uploadTemplateBanner(bannerFile, 'tpl');
      }

      const cleanCode = newCode.trim().toUpperCase().replace(/\s+/g, '');
      const createdTitle = newTitle.trim();

      const { error } = await supabase.from('promo_templates').insert({
        title: createdTitle,
        suggested_code: cleanCode,
        description: newDescription.trim() || null,
        discount_type: newDiscountType,
        discount_value: val,
        min_order: Number(newMinOrder) || 0,
        banner_url: uploadedUrl,
        badge_label: newBadgeLabel.trim() || null,
        is_active: true,
        sort_order: templates.length + 1,
      });

      if (error) throw error;

      setNewTitle('');
      setNewCode('');
      setNewDescription('');
      setNewDiscountValue('15');
      setNewMinOrder('20000');
      setNewBadgeLabel('Rekomendasi');
      setBannerFile(null);
      setBannerPreview(null);
      await refreshTemplates();

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Template Voucher Ditambahkan!',
        message: `Template resmi "${createdTitle}" kini tersedia dan siap dipakai oleh mitra penjual.`,
        detailBadge: `Kode: ${cleanCode}`,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menambah Template',
        message: err instanceof Error ? err.message : 'Terjadi kesalahan saat menyimpan template voucher.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setCreating(false);
    }
  };

  const handleFieldChange = (
    id: string,
    field: keyof AdminPromoTemplate,
    value: string | number | boolean | null
  ) => {
    setTemplates((prev) =>
      prev.map((t) => (t.id === id ? { ...t, [field]: value } : t))
    );
  };

  const handleReplaceBanner = async (templateId: string, file: File | null) => {
    if (!file) return;
    setUploadingId(templateId);

    try {
      const publicUrl = await uploadTemplateBanner(file, templateId);
      const { error } = await supabase
        .from('promo_templates')
        .update({ banner_url: publicUrl })
        .eq('id', templateId);

      if (error) throw error;

      handleFieldChange(templateId, 'banner_url', publicUrl);
      setSavedId(templateId);
      setTimeout(() => setSavedId(null), 2500);
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Mengganti Banner',
        message: err instanceof Error ? err.message : 'Gagal mengunggah gambar banner template.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveTemplate = async (tpl: AdminPromoTemplate) => {
    setSavingId(tpl.id);
    try {
      const cleanCode = tpl.suggested_code.trim().toUpperCase().replace(/\s+/g, '');

      const { error } = await supabase
        .from('promo_templates')
        .update({
          title: tpl.title.trim(),
          suggested_code: cleanCode,
          description: tpl.description?.trim() || null,
          discount_type: tpl.discount_type,
          discount_value: Number(tpl.discount_value) || 0,
          min_order: Number(tpl.min_order) || 0,
          badge_label: tpl.badge_label?.trim() || null,
          is_active: tpl.is_active,
        })
        .eq('id', tpl.id);

      if (error) throw error;

      setSavedId(tpl.id);
      setTimeout(() => setSavedId(null), 2500);

      setModal({
        isOpen: true,
        variant: 'success',
        title: 'Perubahan Template Disimpan!',
        message: `Aturan diskon dan detail template "${tpl.title.trim()}" berhasil diperbarui.`,
        detailBadge: `Kode: ${cleanCode}`,
        confirmText: 'Mantap, Terima Kasih!',
        onConfirm: closeModal,
      });
    } catch (err: unknown) {
      setModal({
        isOpen: true,
        variant: 'danger',
        title: 'Gagal Menyimpan Template',
        message: err instanceof Error ? err.message : 'Gagal menyimpan perubahan template.',
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
    } finally {
      setSavingId(null);
    }
  };

  const toggleActive = async (id: string, currentVal: boolean) => {
    await supabase
      .from('promo_templates')
      .update({ is_active: !currentVal })
      .eq('id', id);
    await refreshTemplates();
  };

  const moveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= templates.length) return;

    const current = templates[index];
    const target = templates[targetIdx];

    await Promise.all([
      supabase.from('promo_templates').update({ sort_order: targetIdx + 1 }).eq('id', current.id),
      supabase.from('promo_templates').update({ sort_order: index + 1 }).eq('id', target.id),
    ]);
    await refreshTemplates();
  };

  const handleDelete = (id: string, title: string) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Template Voucher?',
      message: `Template resmi "${title}" akan dihapus secara permanen dari katalog voucher mitra penjual.`,
      confirmText: 'Ya, Hapus Template',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase.from('promo_templates').delete().eq('id', id);
        await refreshTemplates();
      },
    });
  };

  if (loading) {
    return null;
  }

  return (
    <>
      <div className="bg-white p-5 sm:p-6 rounded-2xl border border-slate-200/90 shadow-2xs space-y-5">
        {/* Header Form */}
        <div className="border-b border-slate-100 pb-3.5 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <span className="w-8 h-8 rounded-xl bg-[#009E19] text-white shadow-2xs flex items-center justify-center shrink-0">
              <TicketPercent className="w-4 h-4" />
            </span>
            <div>
              <h2 className="font-extrabold text-sm text-slate-800">
                Template Voucher Resmi Mitra Penjual
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Sediakan desain banner &amp; aturan diskon siap pakai agar mitra penjual cukup 1-klik untuk menayangkan promo.
              </p>
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[10px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-full bg-emerald-50 text-[#008A15] border border-emerald-200 shrink-0">
            <span className="w-1.5 h-1.5 rounded-full bg-[#009E19]" />
            <span>{templates.length} Template</span>
          </span>
        </div>

        {/* Form Tambah Template Baru */}
        <form
          onSubmit={handleAddTemplate}
          className="p-4 sm:p-5 rounded-2xl bg-slate-50/80 border border-slate-200/80 space-y-4"
        >
          <div className="flex items-center justify-between">
            <p className="text-xs font-extrabold text-slate-800">Buat Template Voucher Baru</p>
            <span className="text-[10px] font-bold text-slate-400">Rasio Banner 21:8</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-start">
            {/* Kolom Kiri: Upload Gambar Banner Template (Proporsional 21:8) */}
            <div className="lg:col-span-5 space-y-2.5">
              <div
                className={`relative w-full aspect-[21/8] rounded-2xl overflow-hidden flex items-center justify-center transition shadow-2xs ${
                  bannerPreview
                    ? 'border border-slate-200/90 bg-white'
                    : 'border-2 border-dashed border-slate-300 bg-white'
                }`}
              >
                {bannerPreview ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={bannerPreview}
                    alt="Preview Template Banner"
                    className="w-full h-full object-contain block"
                  />
                ) : (
                  <div className="text-center px-3 py-2">
                    <div className="w-8 h-8 rounded-xl bg-emerald-50 text-[#009E19] flex items-center justify-center mx-auto mb-1">
                      <TicketPercent className="w-4 h-4" />
                    </div>
                    <p className="text-[11px] font-extrabold text-slate-800">
                      Opsional: Upload Banner Resmi
                    </p>
                    <p className="text-[10px] text-slate-400">
                      Jika kosong, otomatis pakai kartu voucher hijau ANTERiN
                    </p>
                  </div>
                )}
              </div>

              <label className="cursor-pointer block w-full border-2 border-dashed border-slate-300 hover:border-[#009E19] bg-white hover:bg-emerald-50/40 rounded-xl p-2.5 text-center transition">
                <Upload className="w-3.5 h-3.5 text-[#009E19] mx-auto mb-0.5" />
                <span className="block text-[11px] font-extrabold text-slate-800 truncate">
                  {bannerFile ? bannerFile.name : 'Pilih Gambar Banner (Rasio 21:8)'}
                </span>
                <input
                  type="file"
                  accept="image/*"
                  className="hidden"
                  onChange={(e) => {
                    const f = e.target.files?.[0] || null;
                    setBannerFile(f);
                    setBannerPreview(f ? URL.createObjectURL(f) : null);
                  }}
                />
              </label>
            </div>

            {/* Kolom Kanan: Rincian Template */}
            <div className="lg:col-span-7 space-y-3">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Judul Template <span className="text-[#CC001F]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newTitle}
                    onChange={(e) => setNewTitle(e.target.value)}
                    placeholder="Mis: Promo Jum'at Berkah"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-bold bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Prefix Kode Voucher <span className="text-[#CC001F]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={newCode}
                    onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                    placeholder="Mis: JUMATBERKAH"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-mono font-extrabold uppercase bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Jenis Diskon
                  </label>
                  <select
                    value={newDiscountType}
                    onChange={(e) => setNewDiscountType(e.target.value as 'percent' | 'fixed')}
                    className="w-full px-2.5 py-2 border border-slate-200 rounded-xl text-xs font-extrabold bg-white text-slate-800 focus:outline-none focus:border-[#009E19]"
                  >
                    <option value="percent">Persen (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Nominal <span className="text-[#CC001F]">*</span>
                  </label>
                  <input
                    type="number"
                    min={1}
                    required
                    value={newDiscountValue}
                    onChange={(e) => setNewDiscountValue(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-extrabold bg-white text-slate-800 focus:outline-none focus:border-[#009E19]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Min. Belanja (Rp)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={newMinOrder}
                    onChange={(e) => setNewMinOrder(e.target.value)}
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs font-semibold bg-white text-slate-800 focus:outline-none focus:border-[#009E19]"
                  />
                </div>

                <div>
                  <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                    Label Badge
                  </label>
                  <input
                    type="text"
                    value={newBadgeLabel}
                    onChange={(e) => setNewBadgeLabel(e.target.value)}
                    placeholder="Terlaris"
                    className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[11px] font-extrabold text-slate-700 mb-1">
                  Deskripsi Singkat untuk Penjual
                </label>
                <input
                  type="text"
                  value={newDescription}
                  onChange={(e) => setNewDescription(e.target.value)}
                  placeholder="Mis: Tingkatkan pesanan makan siang di hari Jum'at dengan diskon spesial."
                  className="w-full px-3 py-2 border border-slate-200 rounded-xl text-xs bg-white text-slate-800 placeholder:text-slate-400 focus:outline-none focus:border-[#009E19]"
                />
              </div>

              <div className="pt-1 flex justify-end">
                <button
                  type="submit"
                  disabled={creating}
                  className="w-full sm:w-auto px-5 py-2.5 bg-[#009E19] hover:bg-[#008A15] disabled:opacity-50 text-white font-extrabold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-[#009E19]/25 transition cursor-pointer"
                >
                  {creating ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      <span>Menyimpan Template...</span>
                    </>
                  ) : (
                    <>
                      <Plus className="w-3.5 h-3.5" />
                      <span>Tambah Template Resmi</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </form>

        {/* Daftar Template Voucher yang Tersedia */}
        {templates.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-slate-300 bg-slate-50/70 p-8 text-center space-y-1.5">
            <p className="text-xs font-extrabold text-slate-700">
              Belum ada template voucher resmi
            </p>
            <p className="text-[11px] text-slate-500">
              Tambahkan melalui formulir di atas agar muncul di dasbor mitra penjual.
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {templates.map((tpl, idx) => (
              <div
                key={tpl.id}
                className={`rounded-2xl border p-4 space-y-3.5 transition shadow-2xs ${
                  tpl.is_active
                    ? 'border-slate-200/90 bg-white'
                    : 'border-slate-200/60 bg-slate-50/80 opacity-70'
                }`}
              >
                {/* Header & Upload Gambar Proporsional 21:8 */}
                <div className="space-y-2.5">
                  <label className="relative block w-full aspect-[21/8] rounded-xl overflow-hidden border border-dashed border-slate-300 hover:border-[#009E19] bg-slate-50 cursor-pointer group flex items-center justify-center">
                    {tpl.banner_url ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={tpl.banner_url}
                        alt={tpl.title}
                        className="w-full h-full object-contain"
                      />
                    ) : (
                      <div className="w-full h-full bg-gradient-to-r from-[#009E19] to-[#0277BD] text-white flex flex-col items-center justify-center text-center p-2">
                        <span className="text-[9px] uppercase tracking-wider text-emerald-100 font-extrabold">
                          VOUCHER DISKON RESMI
                        </span>
                        <span className="text-base font-black mt-0.5">
                          {tpl.discount_type === 'percent'
                            ? `DISKON ${tpl.discount_value}%`
                            : `POTONGAN Rp ${tpl.discount_value.toLocaleString('id-ID')}`}
                        </span>
                      </div>
                    )}

                    <div className="absolute inset-0 bg-slate-800/75 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-xs font-extrabold gap-1.5">
                      {uploadingId === tpl.id ? (
                        <Loader2 className="w-4 h-4 animate-spin text-emerald-300" />
                      ) : (
                        <>
                          <Upload className="w-3.5 h-3.5 text-emerald-300" />
                          <span>Ganti Banner (21:8)</span>
                        </>
                      )}
                    </div>

                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => handleReplaceBanner(tpl.id, e.target.files?.[0] || null)}
                    />
                  </label>

                  <div className="space-y-1.5">
                    <input
                      type="text"
                      value={tpl.title}
                      onChange={(e) => handleFieldChange(tpl.id, 'title', e.target.value)}
                      className="w-full px-3 py-1.5 border border-slate-200 rounded-xl text-xs font-extrabold text-slate-800 focus:outline-none focus:border-[#009E19]"
                    />

                    <div className="flex items-center gap-2">
                      <input
                        type="text"
                        value={tpl.suggested_code}
                        onChange={(e) =>
                          handleFieldChange(tpl.id, 'suggested_code', e.target.value.toUpperCase())
                        }
                        className="w-1/2 px-3 py-1.5 border border-slate-200 rounded-xl text-[11px] font-mono font-extrabold uppercase text-slate-800 focus:outline-none focus:border-[#009E19]"
                      />
                      <input
                        type="text"
                        value={tpl.badge_label || ''}
                        placeholder="Badge"
                        onChange={(e) => handleFieldChange(tpl.id, 'badge_label', e.target.value)}
                        className="w-1/2 px-3 py-1.5 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-700 focus:outline-none focus:border-[#009E19]"
                      />
                    </div>
                  </div>
                </div>

                {/* Nominal & Min Order */}
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-extrabold text-slate-500 block mb-1">
                      Jenis
                    </span>
                    <select
                      value={tpl.discount_type}
                      onChange={(e) =>
                        handleFieldChange(
                          tpl.id,
                          'discount_type',
                          e.target.value as 'percent' | 'fixed'
                        )
                      }
                      className="w-full px-2 py-1.5 border border-slate-200 rounded-xl text-[11px] font-extrabold bg-white text-slate-800 focus:outline-none focus:border-[#009E19]"
                    >
                      <option value="percent">Persen (%)</option>
                      <option value="fixed">Nominal (Rp)</option>
                    </select>
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold text-slate-500 flex items-center gap-0.5 mb-1">
                      <BadgePercent className="w-3 h-3 text-[#009E19]" /> Diskon
                    </span>
                    <input
                      type="number"
                      min={1}
                      value={tpl.discount_value}
                      onChange={(e) =>
                        handleFieldChange(tpl.id, 'discount_value', Number(e.target.value))
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[11px] font-extrabold text-slate-800 focus:outline-none focus:border-[#009E19]"
                    />
                  </div>

                  <div>
                    <span className="text-[10px] font-extrabold text-slate-500 flex items-center gap-0.5 mb-1">
                      <ShoppingBag className="w-3 h-3 text-[#0277BD]" /> Min. Order
                    </span>
                    <input
                      type="number"
                      min={0}
                      value={tpl.min_order}
                      onChange={(e) =>
                        handleFieldChange(tpl.id, 'min_order', Number(e.target.value))
                      }
                      className="w-full px-2.5 py-1.5 border border-slate-200 rounded-xl text-[11px] font-semibold text-slate-800 focus:outline-none focus:border-[#009E19]"
                    />
                  </div>
                </div>

                {/* Footer Aksi */}
                <div className="pt-2.5 border-t border-slate-100 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() => toggleActive(tpl.id, tpl.is_active)}
                      title={tpl.is_active ? 'Sembunyikan dari penjual' : 'Tampilkan ke penjual'}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-emerald-50 text-slate-700 border border-slate-200/80 cursor-pointer transition"
                    >
                      {tpl.is_active ? (
                        <Eye className="w-3.5 h-3.5 text-[#009E19]" />
                      ) : (
                        <EyeOff className="w-3.5 h-3.5 text-slate-400" />
                      )}
                    </button>

                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveOrder(idx, -1)}
                      title="Naikkan urutan"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-35 text-slate-700 cursor-pointer transition"
                    >
                      <ArrowUp className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={idx === templates.length - 1}
                      onClick={() => moveOrder(idx, 1)}
                      title="Turunkan urutan"
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 disabled:opacity-35 text-slate-700 cursor-pointer transition"
                    >
                      <ArrowDown className="w-3.5 h-3.5" />
                    </button>

                    <button
                      type="button"
                      onClick={() => handleDelete(tpl.id, tpl.title)}
                      title="Hapus template"
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-[#CC001F] text-[#CC001F] hover:text-white border border-rose-200 hover:border-[#CC001F] cursor-pointer transition"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <button
                    type="button"
                    disabled={savingId === tpl.id}
                    onClick={() => handleSaveTemplate(tpl)}
                    className={`px-3.5 py-1.5 rounded-xl text-white text-[11px] font-extrabold flex items-center gap-1.5 shadow-2xs transition cursor-pointer ${
                      savedId === tpl.id
                        ? 'bg-[#009E19]'
                        : 'bg-[#009E19] hover:bg-[#008A15]'
                    }`}
                  >
                    {savingId === tpl.id ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : savedId === tpl.id ? (
                      <CheckCircle2 className="w-3 h-3" />
                    ) : (
                      <Save className="w-3 h-3" />
                    )}
                    <span>{savedId === tpl.id ? 'Tersimpan!' : 'Simpan'}</span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Modal Konfirmasi & Notifikasi */}
      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        detailBadge={modal.detailBadge}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </>
  );
}