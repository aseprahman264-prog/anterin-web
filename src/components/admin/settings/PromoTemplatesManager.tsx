'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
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

  const refreshTemplates = async () => {
    const { data, error } = await supabase
      .from('promo_templates')
      .select('*')
      .order('sort_order', { ascending: true })
      .order('created_at', { ascending: false });

    if (error) {
      alert('Gagal memuat template voucher: ' + error.message);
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
      alert('Lengkapi judul template, kode saran, dan nominal diskon!');
      return;
    }

    setCreating(true);
    try {
      let uploadedUrl: string | null = null;
      if (bannerFile) {
        uploadedUrl = await uploadTemplateBanner(bannerFile, 'tpl');
      }

      const { error } = await supabase.from('promo_templates').insert({
        title: newTitle.trim(),
        suggested_code: newCode.trim().toUpperCase().replace(/\s+/g, ''),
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
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menambah template voucher');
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
      alert(err instanceof Error ? err.message : 'Gagal mengganti gambar template');
    } finally {
      setUploadingId(null);
    }
  };

  const handleSaveTemplate = async (tpl: AdminPromoTemplate) => {
    setSavingId(tpl.id);
    try {
      const { error } = await supabase
        .from('promo_templates')
        .update({
          title: tpl.title.trim(),
          suggested_code: tpl.suggested_code.trim().toUpperCase().replace(/\s+/g, ''),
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
    } catch (err: unknown) {
      alert(err instanceof Error ? err.message : 'Gagal menyimpan perubahan template');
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

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Hapus template "${title}" dari daftar resmi?`)) return;
    await supabase.from('promo_templates').delete().eq('id', id);
    await refreshTemplates();
  };

  return (
    <div className="bg-white p-5 sm:p-6 rounded-2xl border border-zinc-200 shadow-xs space-y-5">
      <div className="border-b border-zinc-100 pb-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <TicketPercent className="w-4 h-4 text-[#2ECC71]" />
          <div>
            <h2 className="font-bold text-sm text-[#1F1F1F]">
              Template Voucher Resmi Mitra Penjual ({templates.length})
            </h2>
            <p className="text-xs text-zinc-400">
              Sediakan desain banner &amp; aturan diskon siap pakai agar mitra penjual cukup 1-klik untuk menayangkan promo.
            </p>
          </div>
        </div>
      </div>

      {/* Form Tambah Template Baru */}
      <form
        onSubmit={handleAddTemplate}
        className="p-4 rounded-2xl bg-zinc-50 border border-zinc-200/80 space-y-4"
      >
        <p className="text-xs font-bold text-[#1F1F1F]">Buat Template Voucher Baru</p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
          {/* Kolom Kiri: Upload Gambar Banner Template */}
          <div className="md:col-span-5 space-y-2">
            <div
              className={`relative w-full aspect-[21/8] rounded-xl overflow-hidden flex items-center justify-center transition ${
                bannerPreview
                  ? 'border border-zinc-200 bg-white'
                  : 'border-2 border-dashed border-zinc-300 bg-white'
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
                <div className="text-center p-3">
                  <div className="w-8 h-8 rounded-xl bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center mx-auto mb-1">
                    <TicketPercent className="w-4 h-4" />
                  </div>
                  <p className="text-[11px] font-bold text-[#1F1F1F]">
                    Opsional: Upload Banner Resmi
                  </p>
                  <p className="text-[10px] text-zinc-400">
                    Jika kosong, otomatis pakai kartu voucher hijau ANTERiN
                  </p>
                </div>
              )}
            </div>

            <label className="cursor-pointer block w-full border-2 border-dashed border-zinc-300 hover:border-[#2ECC71] bg-white rounded-xl p-2.5 text-center transition">
              <Upload className="w-3.5 h-3.5 text-[#2ECC71] mx-auto mb-0.5" />
              <span className="block text-[11px] font-bold text-[#1F1F1F] truncate">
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
          <div className="md:col-span-7 space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Judul Template *
                </label>
                <input
                  type="text"
                  required
                  value={newTitle}
                  onChange={(e) => setNewTitle(e.target.value)}
                  placeholder="Mis: Promo Jum'at Berkah"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Prefix Kode Voucher *
                </label>
                <input
                  type="text"
                  required
                  value={newCode}
                  onChange={(e) => setNewCode(e.target.value.toUpperCase())}
                  placeholder="Mis: JUMATBERKAH"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-mono font-bold uppercase bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Jenis Diskon
                </label>
                <select
                  value={newDiscountType}
                  onChange={(e) => setNewDiscountType(e.target.value as 'percent' | 'fixed')}
                  className="w-full px-2.5 py-2 border border-zinc-200 rounded-xl text-xs font-bold bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                >
                  <option value="percent">Persen (%)</option>
                  <option value="fixed">Nominal (Rp)</option>
                </select>
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Nominal *
                </label>
                <input
                  type="number"
                  min={1}
                  required
                  value={newDiscountValue}
                  onChange={(e) => setNewDiscountValue(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs font-bold bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Min. Belanja (Rp)
                </label>
                <input
                  type="number"
                  min={0}
                  value={newMinOrder}
                  onChange={(e) => setNewMinOrder(e.target.value)}
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div>
                <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                  Label Badge
                </label>
                <input
                  type="text"
                  value={newBadgeLabel}
                  onChange={(e) => setNewBadgeLabel(e.target.value)}
                  placeholder="Terlaris"
                  className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Deskripsi Singkat untuk Penjual
              </label>
              <input
                type="text"
                value={newDescription}
                onChange={(e) => setNewDescription(e.target.value)}
                placeholder="Mis: Tingkatkan pesanan makan siang di hari Jum'at dengan diskon spesial."
                className="w-full px-3 py-2 border border-zinc-200 rounded-xl text-xs bg-white text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
              />
            </div>

            <button
              type="submit"
              disabled={creating}
              className="w-full sm:w-auto px-5 py-2.5 bg-[#2ECC71] hover:opacity-95 disabled:opacity-50 text-white font-bold rounded-xl text-xs flex items-center justify-center gap-1.5 shadow-sm shadow-[#2ECC71]/25 transition cursor-pointer"
            >
              {creating ? (
                <>
                  <Loader2 className="w-3.5 h-3.5 animate-spin" /> Menyimpan Template...
                </>
              ) : (
                <>
                  <Plus className="w-3.5 h-3.5" /> Tambah Template Resmi
                </>
              )}
            </button>
          </div>
        </div>
      </form>

      {/* Daftar Template Voucher yang Tersedia */}
      {loading ? (
        <p className="text-xs text-zinc-400">Memuat daftar template...</p>
      ) : templates.length === 0 ? (
        <p className="text-xs text-zinc-400 text-center py-6">
          Belum ada template voucher resmi. Tambahkan di form atas agar muncul di dasbor mitra penjual.
        </p>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {templates.map((tpl, idx) => (
            <div
              key={tpl.id}
              className={`rounded-2xl border p-4 space-y-3 transition ${
                tpl.is_active ? 'border-zinc-200 bg-white' : 'border-zinc-200 bg-zinc-50 opacity-65'
              }`}
            >
              {/* Header & Upload Gambar */}
              <div className="flex items-center gap-3">
                <label className="relative w-28 h-16 rounded-xl overflow-hidden border border-dashed border-zinc-300 hover:border-[#2ECC71] bg-zinc-100 shrink-0 cursor-pointer group flex items-center justify-center">
                  {tpl.banner_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={tpl.banner_url}
                      alt={tpl.title}
                      className="w-full h-full object-contain"
                    />
                  ) : (
                    <div className="w-full h-full bg-[#1F1F1F] text-white flex flex-col items-center justify-center text-center p-1">
                      <span className="text-[8px] uppercase text-[#2ECC71] font-bold">DISKON</span>
                      <span className="text-xs font-black">
                        {tpl.discount_type === 'percent'
                          ? `${tpl.discount_value}%`
                          : `Rp ${tpl.discount_value.toLocaleString('id-ID')}`}
                      </span>
                    </div>
                  )}

                  <div className="absolute inset-0 bg-[#1F1F1F]/75 opacity-0 group-hover:opacity-100 transition flex items-center justify-center text-white text-[10px] font-bold gap-1">
                    {uploadingId === tpl.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin text-[#2ECC71]" />
                    ) : (
                      <>
                        <Upload className="w-3 h-3 text-[#2ECC71]" /> Ganti Foto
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

                <div className="flex-1 min-w-0 space-y-1.5">
                  <input
                    type="text"
                    value={tpl.title}
                    onChange={(e) => handleFieldChange(tpl.id, 'title', e.target.value)}
                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-xs font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                  />

                  <div className="flex items-center gap-1.5">
                    <input
                      type="text"
                      value={tpl.suggested_code}
                      onChange={(e) =>
                        handleFieldChange(tpl.id, 'suggested_code', e.target.value.toUpperCase())
                      }
                      className="w-1/2 px-2.5 py-1 border border-zinc-200 rounded-lg text-[11px] font-mono font-bold uppercase text-[#1F1F1F] focus:outline-none focus:border-[#2ECC71]"
                    />
                    <input
                      type="text"
                      value={tpl.badge_label || ''}
                      placeholder="Badge"
                      onChange={(e) => handleFieldChange(tpl.id, 'badge_label', e.target.value)}
                      className="w-1/2 px-2.5 py-1 border border-zinc-200 rounded-lg text-[11px] text-zinc-700 focus:outline-none focus:border-[#2ECC71]"
                    />
                  </div>
                </div>
              </div>

              {/* Nominal & Min Order */}
              <div className="grid grid-cols-3 gap-2 text-xs">
                <div>
                  <span className="text-[10px] font-bold text-zinc-400 block mb-0.5">Jenis</span>
                  <select
                    value={tpl.discount_type}
                    onChange={(e) =>
                      handleFieldChange(
                        tpl.id,
                        'discount_type',
                        e.target.value as 'percent' | 'fixed'
                      )
                    }
                    className="w-full px-2 py-1.5 border border-zinc-200 rounded-lg text-[11px] font-bold bg-white text-[#1F1F1F]"
                  >
                    <option value="percent">Persen (%)</option>
                    <option value="fixed">Nominal (Rp)</option>
                  </select>
                </div>

                <div>
                  <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-0.5 mb-0.5">
                    <BadgePercent className="w-3 h-3 text-[#2ECC71]" /> Diskon
                  </span>
                  <input
                    type="number"
                    min={1}
                    value={tpl.discount_value}
                    onChange={(e) =>
                      handleFieldChange(tpl.id, 'discount_value', Number(e.target.value))
                    }
                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-[11px] font-bold text-[#1F1F1F]"
                  />
                </div>

                <div>
                  <span className="text-[10px] font-bold text-zinc-400 flex items-center gap-0.5 mb-0.5">
                    <ShoppingBag className="w-3 h-3 text-sky-600" /> Min. Order
                  </span>
                  <input
                    type="number"
                    min={0}
                    value={tpl.min_order}
                    onChange={(e) =>
                      handleFieldChange(tpl.id, 'min_order', Number(e.target.value))
                    }
                    className="w-full px-2.5 py-1.5 border border-zinc-200 rounded-lg text-[11px] text-[#1F1F1F]"
                  />
                </div>
              </div>

              {/* Footer Aksi */}
              <div className="pt-2.5 border-t border-zinc-100 flex items-center justify-between gap-2">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => toggleActive(tpl.id, tpl.is_active)}
                    title={tpl.is_active ? 'Sembunyikan dari penjual' : 'Tampilkan ke penjual'}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-[#1F1F1F] cursor-pointer"
                  >
                    {tpl.is_active ? (
                      <Eye className="w-3.5 h-3.5 text-[#2ECC71]" />
                    ) : (
                      <EyeOff className="w-3.5 h-3.5 text-zinc-400" />
                    )}
                  </button>

                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => moveOrder(idx, -1)}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-30 text-[#1F1F1F] cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    disabled={idx === templates.length - 1}
                    onClick={() => moveOrder(idx, 1)}
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 disabled:opacity-30 text-[#1F1F1F] cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>

                  <button
                    type="button"
                    onClick={() => handleDelete(tpl.id, tpl.title)}
                    className="p-1.5 rounded-lg bg-[#E60023]/10 hover:bg-[#E60023]/20 text-[#E60023] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>

                <button
                  type="button"
                  disabled={savingId === tpl.id}
                  onClick={() => handleSaveTemplate(tpl)}
                  className={`px-3 py-1.5 rounded-xl text-white text-[11px] font-extrabold flex items-center gap-1 transition cursor-pointer ${
                    savedId === tpl.id
                      ? 'bg-[#2ECC71]'
                      : 'bg-[#1F1F1F] hover:bg-[#E60023]'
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
  );
}