/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  PackagePlus,
  Plus,
  Trash2,
  Utensils,
  Check,
  Save,
  Loader2,
  X,
  Percent,
} from 'lucide-react';

interface MenuItemOption {
  id: string;
  name: string;
  price: number;
  image_url: string | null;
  category: string;
}

interface BundleProduct {
  id: string;
  name: string;
  description: string;
  price: number;
  image_url: string | null;
  is_available: boolean;
}

export default function MerchantBundlesClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState('');
  const [menus, setMenus] = useState<MenuItemOption[]>([]);
  const [bundles, setBundles] = useState<BundleProduct[]>([]);

  const [showForm, setShowForm] = useState(false);
  const [bundleName, setBundleName] = useState('');
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [bundlePrice, setBundlePrice] = useState('');
  const [saving, setSaving] = useState(false);
  const [togglingId, setTogglingId] = useState<string | null>(null);

  const [modal, setModal] = useState<{
    isOpen: boolean;
    variant: ModalVariant;
    title: string;
    message: string;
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

  const closeModal = () => setModal((p) => ({ ...p, isOpen: false }));

  const fetchAll = useCallback(async (mId: string) => {
    const { data } = await supabase
      .from('products')
      .select('id, name, description, price, image_url, category, is_available')
      .eq('merchant_id', mId)
      .order('created_at', { ascending: false });

    const rows = Array.isArray(data) ? data : [];
    setBundles(
      rows
        .filter((r: any) => String(r.category || '').toLowerCase() === 'paket hemat')
        .map((r: any) => ({
          id: String(r.id),
          name: r.name || 'Paket Hemat',
          description: r.description || '',
          price: Number(r.price || 0),
          image_url: r.image_url || null,
          is_available: r.is_available !== false,
        }))
    );

    setMenus(
      rows
        .filter((r: any) => String(r.category || '').toLowerCase() !== 'paket hemat')
        .map((r: any) => ({
          id: String(r.id),
          name: r.name || 'Menu',
          price: Number(r.price || 0),
          image_url: r.image_url || null,
          category: r.category || 'Umum',
        }))
    );
  }, []);

  useEffect(() => {
    let active = true;
    (async () => {
      const {
        data: { user },
      } = await supabase.auth.getUser();
      if (!user || !active) {
        if (active) setLoading(false);
        return;
      }

      const { data: mData } = await supabase
        .from('merchants')
        .select('id')
        .eq('owner_id', user.id)
        .maybeSingle();

      if (mData && active) {
        setMerchantId(mData.id);
        await fetchAll(mData.id);
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, [fetchAll]);

  const toggleSelectMenu = (id: string) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const normalTotal = selectedIds.reduce((acc, id) => {
    const found = menus.find((m) => m.id === id);
    return acc + (found ? Number(found.price) : 0);
  }, 0);

  const numericBundlePrice = Number(bundlePrice) || 0;
  const discountPercent =
    normalTotal > 0 && numericBundlePrice > 0 && numericBundlePrice < normalTotal
      ? Math.round(((normalTotal - numericBundlePrice) / normalTotal) * 100)
      : 0;

  const handleCreateBundle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId || !bundleName.trim() || selectedIds.length < 2) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Pilih Minimal 2 Menu',
        message: 'Gabungkan minimal 2 menu satuan untuk membuat Paket Hemat.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    setSaving(true);
    const chosenMenus = menus.filter((m) => selectedIds.includes(m.id));
    const finalPrice = Math.max(1000, numericBundlePrice || normalTotal);
    const autoDesc = `Paket Hemat berisi: ${chosenMenus
      .map((m) => m.name)
      .join(' + ')} (Harga satuan Rp ${normalTotal.toLocaleString('id-ID')})`;
    const coverImg = chosenMenus.find((m) => m.image_url)?.image_url || null;

    const { error } = await supabase.from('products').insert({
      merchant_id: merchantId,
      name: bundleName.trim(),
      description: autoDesc,
      price: finalPrice,
      category: 'Paket Hemat',
      image_url: coverImg,
      is_available: true,
    });

    setSaving(false);
    if (error) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Gagal Menyimpan Paket',
        message: error.message,
        confirmText: 'Tutup',
        onConfirm: closeModal,
      });
      return;
    }

    setBundleName('');
    setSelectedIds([]);
    setBundlePrice('');
    setShowForm(false);
    await fetchAll(merchantId);
    setModal({
      isOpen: true,
      variant: 'success',
      title: 'Paket Hemat Tayang!',
      message: 'Menu paket berhasil ditambahkan ke kategori Paket Hemat di etalase toko.',
      confirmText: 'Mantap',
      onConfirm: closeModal,
    });
  };

  const handleToggleAvailable = async (bundle: BundleProduct) => {
    if (togglingId) return;
    setTogglingId(bundle.id);
    const nextState = !bundle.is_available;

    setBundles((prev) =>
      prev.map((b) => (b.id === bundle.id ? { ...b, is_available: nextState } : b))
    );

    await supabase
      .from('products')
      .update({ is_available: nextState })
      .eq('id', bundle.id);
    setTogglingId(null);
  };

  const confirmDeleteBundle = (bundle: BundleProduct) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Paket Hemat?',
      message: `Paket "${bundle.name}" akan dihapus permanen dari katalog toko.`,
      confirmText: 'Ya, Hapus',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        await supabase.from('products').delete().eq('id', bundle.id);
        if (merchantId) await fetchAll(merchantId);
      },
    });
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat menu paket..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <PackagePlus
          aria-hidden="true"
          className="pointer-events-none absolute -right-4 -bottom-5 w-28 h-28 text-[#00AA13]/[0.055] -rotate-12"
        />

        <div className="relative z-10 flex items-center gap-3 min-w-0">
          <Link
            href="/merchant"
            aria-label="Kembali ke Beranda Mitra"
            className="w-10 h-10 rounded-2xl bg-zinc-100 hover:bg-[#E6F7E8] text-[#1F1F1F] hover:text-[#00AA13] flex items-center justify-center shrink-0 transition"
          >
            <ArrowLeft className="w-4 h-4" />
          </Link>

          <span className="w-11 h-11 rounded-2xl bg-[#E6F7E8] border border-[#00AA13]/25 text-[#00AA13] flex items-center justify-center shrink-0">
            <PackagePlus className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Menu Paket &amp; Bundling
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                <span className="w-1.5 h-1.5 rounded-full bg-white" />
                {bundles.length} Paket
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Gabungkan makanan &amp; minuman jadi 1 harga spesial untuk naikkan nilai order
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="relative z-10 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Tutup Form' : 'Buat Paket Hemat'}</span>
        </button>
      </div>

      {/* Form Buat Paket Baru */}
      {showForm && (
        <form
          onSubmit={handleCreateBundle}
          className="bg-white p-5 rounded-3xl border border-[#00AA13]/30 shadow-xs space-y-4"
        >
          <div className="flex items-center justify-between gap-2">
            <h2 className="text-sm font-extrabold text-[#1F1F1F]">Racik Paket Hemat Baru</h2>
            {discountPercent > 0 && (
              <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-[#E6F7E8] text-[#00AA13] text-[11px] font-extrabold">
                <Percent className="w-3 h-3" />
                Hemat {discountPercent}%
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1">Nama Paket</label>
              <input
                type="text"
                required
                placeholder="Contoh: Paket Kenyang Geprek + Es Teh"
                value={bundleName}
                onChange={(e) => setBundleName(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-xs font-bold text-[#1F1F1F] mb-1">
                Harga Paket (Rp)
              </label>
              <input
                type="number"
                required
                min={1000}
                step={500}
                placeholder={normalTotal > 0 ? `Normal: ${normalTotal}` : 'Contoh: 22000'}
                value={bundlePrice}
                onChange={(e) => setBundlePrice(e.target.value)}
                className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-xs sm:text-sm font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>
          </div>

          <div className="space-y-2">
            <div className="flex flex-wrap items-center justify-between gap-1">
              <span className="text-xs font-bold text-[#1F1F1F]">
                Pilih Menu Isi Paket ({selectedIds.length} dipilih)
              </span>
              {normalTotal > 0 && (
                <span className="text-xs font-extrabold text-[#00AA13]">
                  Total Harga Satuan: Rp {normalTotal.toLocaleString('id-ID')}
                </span>
              )}
            </div>

            {menus.length === 0 ? (
              <p className="text-xs text-zinc-500 p-4 rounded-2xl bg-zinc-50 border border-dashed border-zinc-200">
                Belum ada menu satuan di toko. Tambahkan menu terlebih dahulu di menu Tambah Menu.
              </p>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-2">
                {menus.map((m) => {
                  const picked = selectedIds.includes(m.id);
                  return (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => toggleSelectMenu(m.id)}
                      className={`p-2.5 rounded-2xl border flex items-center justify-between gap-2 text-left transition cursor-pointer ${
                        picked
                          ? 'bg-[#E6F7E8] border-[#00AA13] text-[#1F1F1F]'
                          : 'bg-zinc-50/70 border-zinc-200 hover:bg-white'
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-extrabold truncate">{m.name}</p>
                        <p className="text-[11px] text-zinc-500 font-semibold">
                          Rp {Number(m.price).toLocaleString('id-ID')}
                        </p>
                      </div>
                      <span
                        className={`w-6 h-6 rounded-lg flex items-center justify-center shrink-0 ${
                          picked
                            ? 'bg-[#00AA13] text-white'
                            : 'bg-white border border-zinc-200 text-transparent'
                        }`}
                      >
                        <Check className="w-3.5 h-3.5" />
                      </span>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              disabled={saving}
              className="px-5 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm transition cursor-pointer disabled:opacity-50"
            >
              {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              <span>Tayangkan Paket Hemat</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Paket Aktif */}
      {bundles.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 text-center space-y-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/merchant/empty/menu-paket-empty.png"
            alt="Belum Ada Menu Paket Hemat"
            className="w-28 h-28 object-contain mx-auto drop-shadow-xs"
          />
          <p className="text-sm font-extrabold text-[#1F1F1F]">Belum Ada Menu Paket Hemat</p>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Klik &ldquo;Buat Paket Hemat&rdquo; di atas untuk menggabungkan beberapa menu jadi satu
            paket bundling menarik.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {bundles.map((b) => (
            <div
              key={b.id}
              className={`bg-white p-4 rounded-3xl border shadow-2xs flex items-center justify-between gap-3 transition ${
                b.is_available ? 'border-zinc-200/80' : 'border-zinc-200/60 opacity-70'
              }`}
            >
              <div className="flex items-center gap-3 min-w-0">
                <div className="w-14 h-14 rounded-2xl bg-[#E6F7E8] overflow-hidden flex items-center justify-center shrink-0 border border-[#00AA13]/20">
                  {b.image_url ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img src={b.image_url} alt={b.name} className="w-full h-full object-cover" />
                  ) : (
                    <Utensils className="w-6 h-6 text-[#00AA13]" />
                  )}
                </div>
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5 mb-1">
                    <span className="inline-block px-2 py-0.5 rounded-md bg-[#E6F7E8] text-[#00AA13] text-[10px] font-extrabold">
                      Paket Hemat
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleAvailable(b)}
                      disabled={togglingId === b.id}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer transition ${
                        b.is_available
                          ? 'bg-emerald-50 text-[#00880F] hover:bg-emerald-100'
                          : 'bg-zinc-100 text-zinc-500 hover:bg-zinc-200'
                      }`}
                    >
                      {b.is_available ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                    {b.name}
                  </h3>
                  <p className="text-[11px] text-zinc-500 line-clamp-1">{b.description}</p>
                  <p className="text-xs font-black text-[#00AA13] mt-1">
                    Rp {Number(b.price).toLocaleString('id-ID')}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => confirmDeleteBundle(b)}
                title="Hapus Paket"
                className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      )}

      <CustomModal
        isOpen={modal.isOpen}
        variant={modal.variant}
        title={modal.title}
        message={modal.message}
        confirmText={modal.confirmText}
        cancelText={modal.cancelText}
        onConfirm={modal.onConfirm}
        onClose={closeModal}
      />
    </div>
  );
}