'use client';

import { useEffect, useRef, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  X,
  Check,
  GripVertical,
  UtensilsCrossed,
  Eye,
  EyeOff,
} from 'lucide-react';

export interface FoodCategoryRow {
  id: string;
  round_id: string;
  label: string;
  filter_value: string;
  image_url: string;
  sort_order: number;
  is_active: boolean;
}

async function fetchCategoriesFromDb(): Promise<FoodCategoryRow[]> {
  const { data } = await supabase
    .from('food_categories')
    .select('*')
    .order('sort_order', { ascending: true });
  return (data as FoodCategoryRow[]) || [];
}

function toSlug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export default function AdminFoodCategoriesManager() {
  const [items, setItems] = useState<FoodCategoryRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [savingOrder, setSavingOrder] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  // State Drag & Drop
  const [draggedIndex, setDraggedIndex] = useState<number | null>(null);
  const [dragOverIndex, setDragOverIndex] = useState<number | null>(null);
  const cardRefs = useRef<(HTMLDivElement | null)[]>([]);

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<FoodCategoryRow | null>(null);

  const [form, setForm] = useState({
    label: '',
    filter_value: '',
    image_url: '',
    sort_order: 1,
    is_active: true,
  });

  const refreshCategories = async () => {
    setLoading(true);
    const data = await fetchCategoriesFromDb();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;
    fetchCategoriesFromDb().then((data) => {
      if (!isMounted) return;
      setItems(data);
      setLoading(false);
    });
    return () => {
      isMounted = false;
    };
  }, []);

  const openAddModal = () => {
    setEditingItem(null);
    setForm({
      label: '',
      filter_value: '',
      image_url: '',
      sort_order: items.length + 1,
      is_active: true,
    });
    setShowModal(true);
  };

  const openEditModal = (item: FoodCategoryRow) => {
    setEditingItem(item);
    setForm({
      label: item.label,
      filter_value: item.filter_value,
      image_url: item.image_url,
      sort_order: item.sort_order,
      is_active: item.is_active,
    });
    setShowModal(true);
  };

  const handleUploadPhoto = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImg(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `food-cat-${Date.now()}.${fileExt}`;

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
          : 'Pastikan bucket Storage tersedia & publik.';
      alert(`Gagal mengunggah foto kategori: ${msg}`);
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.label.trim() || !form.image_url.trim()) return;

    setSaving(true);
    const cleanLabel = form.label.trim();
    const cleanFilter = form.filter_value.trim() || cleanLabel;
    const generatedRoundId = editingItem
      ? editingItem.round_id
      : `${toSlug(cleanLabel)}-${Date.now().toString().slice(-4)}`;

    const payload = {
      round_id: generatedRoundId,
      label: cleanLabel,
      filter_value: cleanFilter,
      image_url: form.image_url.trim(),
      sort_order: Number(form.sort_order) || 1,
      is_active: form.is_active,
    };

    if (editingItem) {
      await supabase
        .from('food_categories')
        .update(payload)
        .eq('id', editingItem.id);
    } else {
      await supabase.from('food_categories').insert(payload);
    }

    setSaving(false);
    setShowModal(false);
    await refreshCategories();
  };

  const handleToggleActive = async (item: FoodCategoryRow) => {
    const nextState = !item.is_active;
    setItems((prev) =>
      prev.map((row) =>
        row.id === item.id ? { ...row, is_active: nextState } : row
      )
    );
    await supabase
      .from('food_categories')
      .update({ is_active: nextState })
      .eq('id', item.id);
  };

  const handleDelete = async (id: string, label: string) => {
    if (!confirm(`Hapus kategori "${label}"?`)) return;
    await supabase.from('food_categories').delete().eq('id', id);
    await refreshCategories();
  };

  // Simpan urutan baru setelah Drag & Drop
  const commitReorder = async (fromIdx: number, toIdx: number) => {
    if (fromIdx === toIdx || fromIdx < 0 || toIdx < 0) return;

    const updated = [...items];
    const [movedItem] = updated.splice(fromIdx, 1);
    updated.splice(toIdx, 0, movedItem);

    const reindexed = updated.map((row, index) => ({
      ...row,
      sort_order: index + 1,
    }));

    setItems(reindexed);
    setSavingOrder(true);

    try {
      await Promise.all(
        reindexed.map((row) =>
          supabase
            .from('food_categories')
            .update({ sort_order: row.sort_order })
            .eq('id', row.id)
        )
      );
    } finally {
      setSavingOrder(false);
    }
  };

  // Handler Touch Drag untuk layar sentuh (HP / Tablet)
  const handleTouchMove = (e: React.TouchEvent) => {
    if (draggedIndex === null) return;
    const touch = e.touches[0];
    if (!touch) return;

    const hoveredIdx = cardRefs.current.findIndex((el) => {
      if (!el) return false;
      const rect = el.getBoundingClientRect();
      return (
        touch.clientX >= rect.left &&
        touch.clientX <= rect.right &&
        touch.clientY >= rect.top &&
        touch.clientY <= rect.bottom
      );
    });

    if (hoveredIdx !== -1 && hoveredIdx !== dragOverIndex) {
      setDragOverIndex(hoveredIdx);
    }
  };

  const handleTouchEnd = () => {
    if (
      draggedIndex !== null &&
      dragOverIndex !== null &&
      draggedIndex !== dragOverIndex
    ) {
      void commitReorder(draggedIndex, dragOverIndex);
    }
    setDraggedIndex(null);
    setDragOverIndex(null);
  };

  const activeCount = items.filter((i) => i.is_active).length;

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-2xs space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-[#FFF5F6] text-[#E60023] flex items-center justify-center shrink-0">
            <UtensilsCrossed className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <h1 className="text-base font-extrabold text-[#1F1F1F]">
                Kategori Kuliner Pelanggan
              </h1>
              <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold">
                {activeCount}/{items.length} Tampil
              </span>
              {savingOrder && (
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-amber-100 text-amber-800 text-[11px] font-bold">
                  <Loader2 className="w-3 h-3 animate-spin" />
                  Menyimpan urutan...
                </span>
              )}
            </div>
            <p className="text-xs text-zinc-500">
              Seret &amp; lepas (drag &amp; drop) kartu untuk mengatur urutan tampil di beranda
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold shadow-xs cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Kategori</span>
        </button>
      </div>

      {loading ? (
        <div className="py-10 flex justify-center">
          <Loader2 className="w-6 h-6 text-[#2ECC71] animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-zinc-200 text-center text-xs text-zinc-500">
          Belum ada kategori kuliner di database. Klik &ldquo;Tambah Kategori&rdquo; untuk memulai.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {items.map((item, idx) => {
            const isDragging = draggedIndex === idx;
            const isDropTarget =
              dragOverIndex === idx && draggedIndex !== null && draggedIndex !== idx;

            return (
              <div
                key={item.id}
                ref={(el) => {
                  cardRefs.current[idx] = el;
                }}
                draggable
                onDragStart={(e) => {
                  setDraggedIndex(idx);
                  e.dataTransfer.effectAllowed = 'move';
                  e.dataTransfer.setData('text/plain', String(idx));
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  e.dataTransfer.dropEffect = 'move';
                  if (dragOverIndex !== idx) {
                    setDragOverIndex(idx);
                  }
                }}
                onDragLeave={() => {
                  if (dragOverIndex === idx) {
                    setDragOverIndex(null);
                  }
                }}
                onDrop={(e) => {
                  e.preventDefault();
                  if (draggedIndex !== null && draggedIndex !== idx) {
                    void commitReorder(draggedIndex, idx);
                  }
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                }}
                onDragEnd={() => {
                  setDraggedIndex(null);
                  setDragOverIndex(null);
                }}
                className={`rounded-2xl border p-3.5 flex items-center justify-between gap-2.5 select-none cursor-grab active:cursor-grabbing transition-all duration-150 ${
                  isDragging
                    ? 'opacity-45 scale-[0.98] border-dashed border-[#2ECC71] bg-emerald-50/40'
                    : isDropTarget
                    ? 'border-2 border-[#2ECC71] bg-emerald-50/60 shadow-md scale-[1.02]'
                    : item.is_active
                    ? 'bg-white border-zinc-200 hover:border-zinc-300 hover:shadow-xs'
                    : 'bg-zinc-50 border-zinc-200/70 opacity-65'
                }`}
              >
                <div className="flex items-center gap-2.5 min-w-0">
                  {/* Handle Drag & Nomor Urut */}
                  <div
                    onTouchStart={() => setDraggedIndex(idx)}
                    onTouchMove={handleTouchMove}
                    onTouchEnd={handleTouchEnd}
                    title="Tahan & geser untuk ubah posisi"
                    className="flex flex-col items-center justify-center gap-0.5 text-zinc-400 hover:text-zinc-600 touch-none shrink-0 pr-0.5"
                  >
                    <GripVertical className="w-4 h-4" />
                    <span className="text-[10px] font-extrabold text-zinc-400">
                      #{idx + 1}
                    </span>
                  </div>

                  {/* Ikon Kategori */}
                  <div className="w-14 h-14 flex items-center justify-center shrink-0">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={item.image_url}
                      alt={item.label}
                      draggable={false}
                      className="w-full h-full object-contain mix-blend-multiply pointer-events-none"
                    />
                  </div>

                  <div className="min-w-0">
                    <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                      {item.label}
                    </p>
                    <p className="text-[11px] text-zinc-500 truncate mt-0.5">
                      Filter: <span className="font-bold text-zinc-700">{item.filter_value}</span>
                    </p>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(item)}
                      className={`mt-1.5 inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[10px] font-extrabold cursor-pointer transition ${
                        item.is_active
                          ? 'bg-emerald-100 text-emerald-800 hover:bg-emerald-200/70'
                          : 'bg-zinc-200 text-zinc-600 hover:bg-zinc-300/70'
                      }`}
                    >
                      {item.is_active ? (
                        <>
                          <Eye className="w-3 h-3" />
                          <span>Tampil</span>
                        </>
                      ) : (
                        <>
                          <EyeOff className="w-3 h-3" />
                          <span>Disembunyikan</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Tombol Edit & Hapus */}
                <div className="flex flex-col items-end gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => openEditModal(item)}
                    title="Edit"
                    className="p-1.5 rounded-lg bg-amber-50 hover:bg-amber-100 text-amber-700 cursor-pointer transition"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(item.id, item.label)}
                    title="Hapus"
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E60023] cursor-pointer transition"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            );
          })}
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
                {editingItem ? 'Edit Kategori Kuliner' : 'Tambah Kategori Kuliner'}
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
              {/* Preview & Upload Foto */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center p-1.5 overflow-hidden shrink-0">
                  {form.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.image_url}
                      alt="Preview"
                      className="w-full h-full object-contain mix-blend-multiply"
                    />
                  ) : (
                    <span className="text-[11px] text-zinc-400 font-semibold">Ikon</span>
                  )}
                </div>

                <div className="flex-1 space-y-1.5">
                  <label className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-xs font-extrabold text-[#1F1F1F] cursor-pointer transition">
                    {uploadingImg ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{uploadingImg ? 'Mengunggah...' : 'Upload Ikon Kategori'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadPhoto}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    required
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="Atau tempel URL ikon..."
                    className="w-full px-3 py-1.5 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                  Nama Kategori Tampil
                </label>
                <input
                  type="text"
                  required
                  value={form.label}
                  onChange={(e) => setForm({ ...form, label: e.target.value })}
                  placeholder="Contoh: Masakan Sunda & Rumahan"
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#2ECC71]"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Kata Kunci Filter Toko
                  </label>
                  <input
                    type="text"
                    required
                    value={form.filter_value}
                    onChange={(e) =>
                      setForm({ ...form, filter_value: e.target.value })
                    }
                    placeholder="Contoh: Masakan Sunda"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>

                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Urutan Tampil
                  </label>
                  <input
                    type="number"
                    value={form.sort_order}
                    onChange={(e) =>
                      setForm({ ...form, sort_order: Number(e.target.value) })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#2ECC71]"
                />
                <span className="text-xs font-bold text-[#1F1F1F]">
                  Tampilkan kategori ini di beranda pelanggan
                </span>
              </label>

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
    </div>
  );
}