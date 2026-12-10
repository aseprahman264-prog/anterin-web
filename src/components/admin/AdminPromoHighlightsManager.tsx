'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  X,
  Check,
  BadgePercent,
  Eye,
  EyeOff,
  ArrowUp,
  ArrowDown,
  ImageIcon,
} from 'lucide-react';

interface PromoHighlightRow {
  id: string;
  slug: string;
  label: string;
  filter_tag: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

export default function AdminPromoHighlightsManager() {
  const [items, setItems] = useState<PromoHighlightRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<PromoHighlightRow | null>(null);

  const [form, setForm] = useState({
    label: '',
    filter_tag: '',
    image_url: '',
    sort_order: 1,
    is_active: true,
  });

  const refreshItems = async () => {
    const { data } = await supabase
      .from('promo_highlights')
      .select('*')
      .order('sort_order', { ascending: true });
    setItems((data as PromoHighlightRow[]) || []);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;

    const initFetch = async () => {
      const { data } = await supabase
        .from('promo_highlights')
        .select('*')
        .order('sort_order', { ascending: true });

      if (!isMounted) return;
      setItems((data as PromoHighlightRow[]) || []);
      setLoading(false);
    };

    void initFetch();

    return () => {
      isMounted = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      label: '',
      filter_tag: '',
      image_url: '',
      sort_order: items.length + 1,
      is_active: true,
    });
    setShowModal(true);
  };

  const openEditModal = (item: PromoHighlightRow) => {
    setEditingItem(item);
    setForm({
      label: item.label,
      filter_tag: item.filter_tag,
      image_url: item.image_url || '',
      sort_order: item.sort_order,
      is_active: item.is_active,
    });
    setShowModal(true);
  };

  const handleUploadPng = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImg(true);
    try {
      const ext = file.name.split('.').pop() || 'png';
      const cleanSlug = (form.label || 'promo-icon')
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, '-');
      const fileName = `promo-highlights/${cleanSlug}-${Date.now()}.${ext}`;

      const { error: uploadError } = await supabase.storage
        .from('banners')
        .upload(fileName, file, { upsert: true });

      if (uploadError) throw uploadError;

      const { data: publicUrlData } = supabase.storage
        .from('banners')
        .getPublicUrl(fileName);

      setForm((prev) => ({ ...prev, image_url: publicUrlData.publicUrl }));
    } catch (err: unknown) {
      const msg =
        err && typeof err === 'object' && 'message' in err
          ? String((err as { message: string }).message)
          : 'Gagal mengunggah gambar ikon.';
      alert(msg);
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim()) return;

    setSaving(true);
    const cleanLabel = form.label.trim();
    const generatedSlug = editingItem
      ? editingItem.slug
      : `${cleanLabel
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')}-${Date.now().toString().slice(-4)}`;

    const payload = {
      slug: generatedSlug,
      label: cleanLabel,
      filter_tag: form.filter_tag.trim() || cleanLabel,
      image_url: form.image_url.trim(),
      sort_order: Number(form.sort_order) || 1,
      is_active: form.is_active,
    };

    if (editingItem) {
      await supabase
        .from('promo_highlights')
        .update(payload)
        .eq('id', editingItem.id);
    } else {
      await supabase.from('promo_highlights').insert(payload);
    }

    setSaving(false);
    setShowModal(false);
    await refreshItems();
  };

  const handleToggleActive = async (item: PromoHighlightRow) => {
    const next = !item.is_active;
    setItems((prev) =>
      prev.map((row) => (row.id === item.id ? { ...row, is_active: next } : row))
    );
    await supabase
      .from('promo_highlights')
      .update({ is_active: next })
      .eq('id', item.id);
  };

  const handleMoveOrder = async (index: number, direction: 'up' | 'down') => {
    const targetIdx = direction === 'up' ? index - 1 : index + 1;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const current = items[index];
    const target = items[targetIdx];

    await Promise.all([
      supabase
        .from('promo_highlights')
        .update({ sort_order: target.sort_order })
        .eq('id', current.id),
      supabase
        .from('promo_highlights')
        .update({ sort_order: current.sort_order })
        .eq('id', target.id),
    ]);

    await refreshItems();
  };

  const handleDelete = async (item: PromoHighlightRow) => {
    if (!confirm(`Hapus ikon sorotan "${item.label}"?`)) return;
    await supabase.from('promo_highlights').delete().eq('id', item.id);
    await refreshItems();
  };

  return (
    <>
      {/* HEADER CARD */}
      <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 sm:p-6 shadow-2xs flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-center gap-3.5">
          <div className="w-12 h-12 rounded-2xl bg-[#FFF5F6] border border-[#E60023]/20 text-[#E60023] flex items-center justify-center shrink-0">
            <BadgePercent className="w-6 h-6" />
          </div>
          <div>
            <h1 className="text-lg sm:text-xl font-extrabold text-[#1F1F1F]">
              Sorotan Promo Beranda
            </h1>
            <p className="text-xs text-zinc-500 mt-0.5">
              Kelola ikon 3D di bawah Search Bar pelanggan (Menu Murah, Promo hemat, Terlaris, dll.)
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-[#E60023] hover:bg-[#c8001e] text-white text-xs font-extrabold shadow-sm shadow-[#E60023]/20 cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Ikon Sorotan</span>
        </button>
      </div>

      {/* LIST GRID */}
      {loading ? (
        <div className="py-12">
          <AnterinLoader transparent message="Memuat daftar sorotan promo..." />
        </div>
      ) : items.length === 0 ? (
        <div className="bg-white rounded-3xl border-2 border-dashed border-zinc-200 p-10 text-center space-y-2">
          <ImageIcon className="w-8 h-8 text-zinc-400 mx-auto" />
          <p className="text-sm font-extrabold text-[#1F1F1F]">
            Belum ada data sorotan promo di database
          </p>
          <p className="text-xs text-zinc-500">
            Klik tombol &ldquo;Tambah Ikon Sorotan&rdquo; untuk memasukkan ikon PNG satu per satu.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`bg-white rounded-3xl border p-4 flex items-center justify-between gap-3 transition ${
                item.is_active
                  ? 'border-zinc-200/90 shadow-2xs'
                  : 'border-zinc-200/60 opacity-60 bg-zinc-50'
              }`}
            >
              <div className="flex items-center gap-3.5 min-w-0">
                <div className="w-20 h-16 rounded-2xl bg-zinc-50 border border-zinc-200/80 flex items-center justify-center p-1.5 shrink-0">
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.label}
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-zinc-400 text-center leading-tight">
                      Belum ada PNG
                    </span>
                  )}
                </div>

                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="px-1.5 py-0.5 rounded-md bg-zinc-100 text-zinc-600 text-[10px] font-extrabold">
                      #{item.sort_order}
                    </span>
                    <p className="text-sm font-extrabold text-[#1F1F1F] truncate">
                      {item.label}
                    </p>
                  </div>

                  <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                    Tag filter:{' '}
                    <span className="font-bold text-zinc-700">{item.filter_tag}</span>
                  </p>

                  <button
                    type="button"
                    onClick={() => handleToggleActive(item)}
                    className={`mt-2 inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer transition ${
                      item.is_active
                        ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        : 'bg-zinc-200 text-zinc-600'
                    }`}
                  >
                    {item.is_active ? (
                      <>
                        <Eye className="w-3 h-3" />
                        <span>Aktif</span>
                      </>
                    ) : (
                      <>
                        <EyeOff className="w-3 h-3" />
                        <span>Nonaktif</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* AKSI */}
              <div className="flex flex-col gap-1 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveOrder(idx, 'up')}
                    title="Geser Naik"
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-600 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowUp className="w-3 h-3" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => handleMoveOrder(idx, 'down')}
                    title="Geser Turun"
                    className="p-1.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-600 disabled:opacity-30 cursor-pointer"
                  >
                    <ArrowDown className="w-3 h-3" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit"
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item)}
                    title="Hapus"
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E60023] cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* MODAL TAMBAH / EDIT */}
      {showModal && (
        <div
          onClick={() => setShowModal(false)}
          className="fixed inset-0 z-50 bg-black/50 backdrop-blur-2xs flex items-center justify-center p-4"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="w-full max-w-md bg-white rounded-3xl border border-zinc-200 shadow-2xl overflow-hidden"
          >
            <div className="px-5 py-4 border-b border-zinc-100 flex items-center justify-between">
              <h3 className="text-base font-extrabold text-[#1F1F1F]">
                {editingItem ? `Edit "${editingItem.label}"` : 'Tambah Ikon Sorotan'}
              </h3>
              <button
                type="button"
                onClick={() => setShowModal(false)}
                className="w-8 h-8 rounded-full hover:bg-zinc-100 flex items-center justify-center cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="p-5 space-y-4">
              {/* Upload / Preview PNG */}
              <div className="flex items-center gap-4">
                <div className="w-24 h-20 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center p-2 shrink-0">
                  {form.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.image_url}
                      alt="Preview"
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-[11px] font-bold text-zinc-400 text-center">
                      Preview PNG
                    </span>
                  )}
                </div>

                <div className="flex-1 space-y-2">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-extrabold cursor-pointer transition">
                    {uploadingImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingImg ? 'Mengunggah...' : 'Upload Ikon PNG'}</span>
                    <input
                      type="file"
                      accept="image/png,image/webp,image/*"
                      onChange={handleUploadPng}
                      className="hidden"
                    />
                  </label>

                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="/icons/menu-murah.png atau URL..."
                    className="w-full px-3 py-1.5 rounded-xl border border-zinc-200 text-xs font-medium focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                  Nama Label Sorotan
                </label>
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => {
                    const val = e.target.value;
                    setForm((prev) => ({
                      ...prev,
                      label: val,
                      filter_tag: editingItem ? prev.filter_tag : val,
                    }));
                  }}
                  placeholder="Contoh: Menu Murah"
                  className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#E60023]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Tag Filter Produk
                  </label>
                  <input
                    type="text"
                    required
                    value={form.filter_tag}
                    onChange={(e) => setForm({ ...form, filter_tag: e.target.value })}
                    placeholder="Contoh: Menu Murah"
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#E60023]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Number(e.target.value) })
                    }
                    className="w-full px-3.5 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#E60023]"
                  />
                </div>
              </div>

              <div className="pt-2 flex items-center justify-end gap-2">
                <button
                  type="button"
                  onClick={() => setShowModal(false)}
                  className="px-4 py-2 rounded-full border border-zinc-200 text-xs font-extrabold text-zinc-600 cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-1.5 px-5 py-2 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold cursor-pointer disabled:opacity-60"
                >
                  {saving ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Check className="w-3.5 h-3.5" />
                  )}
                  <span>Simpan</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}