'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import {
  Plus,
  Pencil,
  Trash2,
  Upload,
  Loader2,
  X,
  Check,
  ArrowUp,
  ArrowDown,
  Sparkles,
} from 'lucide-react';

export interface QuickActionRow {
  id: string;
  action_key: string;
  top_label: string;
  bottom_label: string;
  badge: string | null;
  image_url: string | null;
  sort_order: number;
  is_active: boolean;
}

const FILTER_ACTION_OPTIONS = [
  { value: 'nearest', label: 'Resto Terdekat' },
  { value: 'cheap_delivery', label: 'Ongkir Murah (Urutkan Harga Termurah)' },
  { value: 'under_20k', label: 'Menu Hemat (Harga ≤ Rp 20.000)' },
  { value: 'top_rated', label: 'Serba Promo / Rating Tinggi (Bintang 4.0+)' },
  { value: 'open_now', label: 'Warung Buka Sekarang' },
];

async function fetchQuickActionsFromDb(): Promise<QuickActionRow[]> {
  const { data } = await supabase
    .from('quick_actions')
    .select('*')
    .order('sort_order', { ascending: true });
  return (data as QuickActionRow[]) || [];
}

export default function AdminQuickActionsManager() {
  const [items, setItems] = useState<QuickActionRow[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploadingImg, setUploadingImg] = useState(false);

  const [showModal, setShowModal] = useState(false);
  const [editingItem, setEditingItem] = useState<QuickActionRow | null>(null);

  const [form, setForm] = useState({
    action_key: 'nearest',
    top_label: '',
    bottom_label: '',
    badge: '',
    image_url: '',
    sort_order: 1,
    is_active: true,
  });

  const refreshQuickActions = async () => {
    setLoading(true);
    const data = await fetchQuickActionsFromDb();
    setItems(data);
    setLoading(false);
  };

  useEffect(() => {
    let isMounted = true;
    fetchQuickActionsFromDb().then((data) => {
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
      action_key: 'nearest',
      top_label: '',
      bottom_label: '',
      badge: '',
      image_url: '/icons/nearest.png',
      sort_order: items.length + 1,
      is_active: true,
    });
    setShowModal(true);
  };

  const openEditModal = (item: QuickActionRow) => {
    setEditingItem(item);
    setForm({
      action_key: item.action_key,
      top_label: item.top_label,
      bottom_label: item.bottom_label,
      badge: item.badge || '',
      image_url: item.image_url || '',
      sort_order: item.sort_order,
      is_active: item.is_active,
    });
    setShowModal(true);
  };

  const handleUploadIcon = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploadingImg(true);
    try {
      const fileExt = file.name.split('.').pop();
      const fileName = `quick-action-${Date.now()}.${fileExt}`;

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
      alert(`Gagal mengunggah ikon: ${msg}`);
    } finally {
      setUploadingImg(false);
      e.target.value = '';
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.top_label.trim() || !form.bottom_label.trim()) return;

    setSaving(true);
    const payload = {
      action_key: form.action_key,
      top_label: form.top_label.trim(),
      bottom_label: form.bottom_label.trim(),
      badge: form.badge.trim() || null,
      image_url: form.image_url.trim() || null,
      sort_order: Number(form.sort_order) || 1,
      is_active: form.is_active,
    };

    if (editingItem) {
      await supabase.from('quick_actions').update(payload).eq('id', editingItem.id);
    } else {
      await supabase.from('quick_actions').insert(payload);
    }

    setSaving(false);
    setShowModal(false);
    await refreshQuickActions();
  };

  const handleDelete = async (id: string, label: string) => {
    if (!confirm(`Hapus menu cepat "${label}"?`)) return;
    await supabase.from('quick_actions').delete().eq('id', id);
    await refreshQuickActions();
  };

  const handleMoveOrder = async (index: number, direction: -1 | 1) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;

    const current = items[index];
    const neighbor = items[targetIdx];

    await Promise.all([
      supabase
        .from('quick_actions')
        .update({ sort_order: neighbor.sort_order })
        .eq('id', current.id),
      supabase
        .from('quick_actions')
        .update({ sort_order: current.sort_order })
        .eq('id', neighbor.id),
    ]);

    await refreshQuickActions();
  };

  return (
    <div className="bg-white rounded-3xl border border-zinc-200/80 p-5 shadow-2xs space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="w-9 h-9 rounded-2xl bg-emerald-50 text-[#2ECC71] flex items-center justify-center">
            <Sparkles className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-base font-extrabold text-[#1F1F1F]">
              Menu Cepat Beranda (Quick Actions)
            </h2>
            <p className="text-xs text-zinc-500">
              Tambah, edit, hapus, atau ganti ikon 3D di bawah kolom pencarian pelanggan
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={openAddModal}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] text-white text-xs font-extrabold shadow-xs cursor-pointer transition"
        >
          <Plus className="w-4 h-4" />
          <span>Tambah Menu Cepat</span>
        </button>
      </div>

      {loading ? (
        <div className="py-8 flex justify-center">
          <Loader2 className="w-6 h-6 text-[#2ECC71] animate-spin" />
        </div>
      ) : items.length === 0 ? (
        <div className="p-8 rounded-2xl border-2 border-dashed border-zinc-200 text-center text-xs text-zinc-500">
          Belum ada menu cepat. Klik &ldquo;Tambah Menu Cepat&rdquo; untuk membuat.
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {items.map((item, idx) => (
            <div
              key={item.id}
              className={`relative rounded-2xl border p-3.5 flex items-center justify-between gap-3 transition ${
                item.is_active
                  ? 'bg-white border-zinc-200'
                  : 'bg-zinc-50 border-zinc-200/70 opacity-60'
              }`}
            >
              {item.badge && (
                <span className="top-0 left-0 absolute px-2 py-0.5 rounded-tl-2xl rounded-br-lg bg-[#1F1F1F] text-white text-[10px] font-extrabold">
                  {item.badge}
                </span>
              )}

              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-zinc-50 border border-zinc-100 flex items-center justify-center overflow-hidden shrink-0">
                  {item.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={item.image_url}
                      alt={item.bottom_label}
                      className="w-12 h-12 object-contain"
                    />
                  ) : (
                    <span className="text-[10px] font-bold text-zinc-400">No Icon</span>
                  )}
                </div>

                <div className="min-w-0">
                  <p className="text-[11px] font-medium text-zinc-500 truncate">
                    {item.top_label}
                  </p>
                  <p className="text-sm font-extrabold text-[#1F1F1F] truncate">
                    {item.bottom_label}
                  </p>
                  <span className="inline-block mt-1 px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[10px] font-bold">
                    Filter: {item.action_key}
                  </span>
                </div>
              </div>

              <div className="flex flex-col items-end gap-1 shrink-0">
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    disabled={idx === 0}
                    onClick={() => handleMoveOrder(idx, -1)}
                    title="Geser Naik"
                    className="p-1 rounded-lg hover:bg-zinc-100 disabled:opacity-30 text-zinc-600 cursor-pointer"
                  >
                    <ArrowUp className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    disabled={idx === items.length - 1}
                    onClick={() => handleMoveOrder(idx, 1)}
                    title="Geser Turun"
                    className="p-1 rounded-lg hover:bg-zinc-100 disabled:opacity-30 text-zinc-600 cursor-pointer"
                  >
                    <ArrowDown className="w-3.5 h-3.5" />
                  </button>
                </div>

                <div className="flex items-center gap-1">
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
                    onClick={() =>
                      handleDelete(item.id, `${item.top_label} ${item.bottom_label}`)
                    }
                    title="Hapus"
                    className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-[#E60023] cursor-pointer transition"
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
                {editingItem ? 'Edit Menu Cepat' : 'Tambah Menu Cepat'}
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
              {/* Preview & Upload Ikon */}
              <div className="flex items-center gap-4">
                <div className="w-20 h-20 rounded-2xl bg-zinc-50 border border-zinc-200 flex items-center justify-center overflow-hidden shrink-0">
                  {form.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={form.image_url}
                      alt="Preview"
                      className="w-16 h-16 object-contain"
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
                    <span>{uploadingImg ? 'Mengunggah...' : 'Upload Gambar Ikon'}</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleUploadIcon}
                      className="hidden"
                    />
                  </label>
                  <input
                    type="text"
                    value={form.image_url}
                    onChange={(e) => setForm({ ...form, image_url: e.target.value })}
                    placeholder="Atau tempel URL / path (/icons/nearest.png)"
                    className="w-full px-3 py-1.5 rounded-xl border border-zinc-200 text-xs focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Teks Atas
                  </label>
                  <input
                    type="text"
                    required
                    value={form.top_label}
                    onChange={(e) => setForm({ ...form, top_label: e.target.value })}
                    placeholder="Contoh: Resto"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Teks Bawah (Tebal)
                  </label>
                  <input
                    type="text"
                    required
                    value={form.bottom_label}
                    onChange={(e) => setForm({ ...form, bottom_label: e.target.value })}
                    placeholder="Contoh: Terdekat"
                    className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold focus:outline-none focus:border-[#2ECC71]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                    Badge Pojok (Opsional)
                  </label>
                  <input
                    type="text"
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    placeholder="Contoh: -50% atau BARU"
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

              <div>
                <label className="block text-xs font-extrabold text-[#1F1F1F] mb-1">
                  Fungsi Filter Saat Diklik
                </label>
                <select
                  value={form.action_key}
                  onChange={(e) => setForm({ ...form, action_key: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-zinc-200 text-xs font-semibold bg-white focus:outline-none focus:border-[#2ECC71]"
                >
                  {FILTER_ACTION_OPTIONS.map((opt) => (
                    <option key={opt.value} value={opt.value}>
                      {opt.label}
                    </option>
                  ))}
                </select>
              </div>

              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.is_active}
                  onChange={(e) => setForm({ ...form, is_active: e.target.checked })}
                  className="w-4 h-4 accent-[#2ECC71]"
                />
                <span className="text-xs font-bold text-[#1F1F1F]">
                  Tampilkan di halaman utama pelanggan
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