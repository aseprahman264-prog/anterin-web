/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import CustomModal, { ModalVariant } from '@/components/ui/CustomModal';
import {
  ArrowLeft,
  UserCog,
  Plus,
  ShieldCheck,
  Trash2,
  Save,
  X,
  Eye,
  EyeOff,
} from 'lucide-react';

interface StaffMember {
  id: string;
  name: string;
  role: 'Kasir' | 'Admin Dapur' | 'Manajer';
  pin: string;
  phone: string;
  is_active: boolean;
}

export default function MerchantStaffClient() {
  const [loading, setLoading] = useState(true);
  const [merchantId, setMerchantId] = useState('');
  const [staffList, setStaffList] = useState<StaffMember[]>([]);
  const [showForm, setShowForm] = useState(false);

  const [name, setName] = useState('');
  const [role, setRole] = useState<StaffMember['role']>('Kasir');
  const [pin, setPin] = useState('');
  const [phone, setPhone] = useState('');
  const [visiblePins, setVisiblePins] = useState<Record<string, boolean>>({});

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

  const storageKey = (mId: string) => `anterin_merchant_staff_${mId}`;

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
        const { data: dbRows, error } = await supabase
          .from('merchant_staff')
          .select('*')
          .eq('merchant_id', mData.id)
          .order('created_at', { ascending: false });

        if (!error && Array.isArray(dbRows)) {
          setStaffList(
            dbRows.map((r: any) => ({
              id: String(r.id),
              name: r.name || 'Staf',
              role: r.role || 'Kasir',
              pin: String(r.pin || '1234'),
              phone: r.phone || '',
              is_active: r.is_active !== false,
            }))
          );
        } else {
          try {
            const raw = localStorage.getItem(storageKey(mData.id));
            if (raw) setStaffList(JSON.parse(raw));
          } catch {
            // abaikan jika storage kosong
          }
        }
      }
      if (active) setLoading(false);
    })();
    return () => {
      active = false;
    };
  }, []);

  const persistLocal = (mId: string, next: StaffMember[]) => {
    try {
      localStorage.setItem(storageKey(mId), JSON.stringify(next));
    } catch {
      // abaikan
    }
  };

  const handleAddStaff = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!merchantId || !name.trim() || pin.trim().length < 4) {
      setModal({
        isOpen: true,
        variant: 'warning',
        title: 'Data Staf Belum Lengkap',
        message: 'Isi nama staf dan PIN akses minimal 4 angka.',
        confirmText: 'Mengerti',
        onConfirm: closeModal,
      });
      return;
    }

    const newItem: StaffMember = {
      id: `staff-${Date.now()}`,
      name: name.trim(),
      role,
      pin: pin.trim(),
      phone: phone.trim(),
      is_active: true,
    };

    const { data: inserted } = await supabase
      .from('merchant_staff')
      .insert({
        merchant_id: merchantId,
        name: newItem.name,
        role: newItem.role,
        pin: newItem.pin,
        phone: newItem.phone,
        is_active: true,
      })
      .select('id')
      .maybeSingle();

    if (inserted?.id) newItem.id = String(inserted.id);

    const updated = [newItem, ...staffList];
    setStaffList(updated);
    persistLocal(merchantId, updated);

    setName('');
    setPin('');
    setPhone('');
    setShowForm(false);
  };

  const handleToggleActive = async (member: StaffMember) => {
    const nextState = !member.is_active;
    const updated = staffList.map((s) =>
      s.id === member.id ? { ...s, is_active: nextState } : s
    );
    setStaffList(updated);
    if (merchantId) persistLocal(merchantId, updated);
    await supabase
      .from('merchant_staff')
      .update({ is_active: nextState })
      .eq('id', member.id);
  };

  const confirmRemoveStaff = (member: StaffMember) => {
    setModal({
      isOpen: true,
      variant: 'warning',
      title: 'Hapus Akses Staf?',
      message: `PIN akses milik "${member.name}" (${member.role}) akan dicabut dari toko.`,
      confirmText: 'Ya, Cabut Akses',
      cancelText: 'Batal',
      onConfirm: async () => {
        closeModal();
        const updated = staffList.filter((s) => s.id !== member.id);
        setStaffList(updated);
        if (merchantId) persistLocal(merchantId, updated);
        await supabase.from('merchant_staff').delete().eq('id', member.id);
      },
    });
  };

  if (loading) return <AnterinLoader fullScreen message="Memuat akses staf & kasir..." />;

  return (
    <div className="space-y-4 pb-8">
      {/* Header Halaman */}
      <div className="relative bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-wrap items-center justify-between gap-3 overflow-hidden">
        <UserCog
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
            <UserCog className="w-5 h-5" />
          </span>

          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className="text-base sm:text-lg font-black text-[#1F1F1F] truncate">
                Karyawan &amp; Akses Kasir
              </h1>
              <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-[#00AA13] text-white text-[10px] font-extrabold shrink-0 tabular-nums">
                {staffList.length} Staf
              </span>
            </div>
            <p className="text-xs text-zinc-500 font-medium truncate mt-0.5">
              Atur PIN kasir &amp; staf dapur agar tetap aman tanpa akses tarik saldo
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="relative z-10 px-4 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold flex items-center gap-1.5 shadow-sm shadow-[#00AA13]/20 transition cursor-pointer"
        >
          {showForm ? <X className="w-4 h-4" /> : <Plus className="w-4 h-4" />}
          <span>{showForm ? 'Tutup Form' : 'Tambah Staf'}</span>
        </button>
      </div>

      {/* Info Keamanan Owner */}
      <div className="p-3.5 rounded-2xl bg-[#E6F7E8]/75 border border-[#00AA13]/25 flex items-center gap-2.5">
        <ShieldCheck className="w-5 h-5 text-[#00AA13] shrink-0" />
        <p className="text-xs font-semibold text-[#1F1F1F]">
          Akun <strong>Kasir &amp; Admin Dapur</strong> hanya dapat memproses pesanan &amp; stok
          menu. Menu <strong>Tarik Saldo</strong> &amp; <strong>Ubah Rekening</strong> tetap
          terkunci khusus Pemilik Toko.
        </p>
      </div>

      {/* Form Tambah Staf */}
      {showForm && (
        <form
          onSubmit={handleAddStaff}
          className="bg-white p-5 rounded-3xl border border-[#00AA13]/30 shadow-xs space-y-4"
        >
          <h2 className="text-sm font-extrabold text-[#1F1F1F]">Daftarkan Staf / Kasir Baru</h2>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                Nama Karyawan
              </label>
              <input
                type="text"
                required
                placeholder="Contoh: Rina Kasir"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">Peran Tugas</label>
              <select
                value={role}
                onChange={(e) => setRole(e.target.value as StaffMember['role'])}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#00AA13]"
              >
                <option value="Kasir">Kasir (Terima &amp; Cetak Nota)</option>
                <option value="Admin Dapur">Admin Dapur (Stok &amp; Masak)</option>
                <option value="Manajer">Manajer Operasional</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                PIN Akses (4–6 Digit)
              </label>
              <input
                type="text"
                required
                inputMode="numeric"
                maxLength={6}
                placeholder="Contoh: 2580"
                value={pin}
                onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-mono font-extrabold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#1F1F1F] mb-1">
                No. HP / WA (Opsional)
              </label>
              <input
                type="tel"
                placeholder="08xxxxxxxxxx"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full px-3 py-2.5 border border-zinc-200 rounded-xl text-xs font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
              />
            </div>
          </div>

          <div className="flex justify-end">
            <button
              type="submit"
              className="px-5 py-2.5 rounded-2xl bg-[#00AA13] hover:bg-[#009410] text-white text-xs font-extrabold inline-flex items-center gap-1.5 shadow-sm transition cursor-pointer"
            >
              <Save className="w-4 h-4" />
              <span>Simpan Akses Staf</span>
            </button>
          </div>
        </form>
      )}

      {/* Daftar Staf */}
      {staffList.length === 0 ? (
        <div className="bg-white p-10 rounded-3xl border border-zinc-200/80 text-center space-y-2.5">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="/icons/merchant/empty/staff-empty.png"
            alt="Belum Ada Staf Terdaftar"
            className="w-28 h-28 object-contain mx-auto drop-shadow-xs"
          />
          <p className="text-sm font-extrabold text-[#1F1F1F]">Belum Ada Staf Terdaftar</p>
          <p className="text-xs text-zinc-500 max-w-sm mx-auto">
            Klik &ldquo;Tambah Staf&rdquo; untuk membuat PIN akses khusus kasir atau bagian dapur.
          </p>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3.5">
          {staffList.map((s) => {
            const showPin = Boolean(visiblePins[s.id]);
            return (
              <div
                key={s.id}
                className={`bg-white p-4 rounded-3xl border shadow-2xs flex items-center justify-between gap-3 transition ${
                  s.is_active ? 'border-zinc-200/80' : 'border-zinc-200/60 opacity-65'
                }`}
              >
                <div className="min-w-0 space-y-1">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    <span className="px-2 py-0.5 rounded-md bg-[#E6F7E8] text-[#00AA13] text-[10px] font-extrabold">
                      {s.role}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleToggleActive(s)}
                      className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold cursor-pointer ${
                        s.is_active
                          ? 'bg-emerald-50 text-[#00880F]'
                          : 'bg-zinc-100 text-zinc-500'
                      }`}
                    >
                      {s.is_active ? 'Aktif' : 'Nonaktif'}
                    </button>
                  </div>

                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                    {s.name}
                  </p>

                  <div className="flex items-center gap-2 text-[11px] text-zinc-500">
                    <span className="font-mono font-bold text-[#1F1F1F]">
                      PIN: {showPin ? s.pin : '••••'}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        setVisiblePins((prev) => ({ ...prev, [s.id]: !prev[s.id] }))
                      }
                      className="text-[#00AA13] hover:underline inline-flex items-center gap-0.5 font-bold cursor-pointer"
                    >
                      {showPin ? <EyeOff className="w-3 h-3" /> : <Eye className="w-3 h-3" />}
                      <span>{showPin ? 'Sembunyikan' : 'Lihat'}</span>
                    </button>
                    {s.phone && <span>• {s.phone}</span>}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => confirmRemoveStaff(s)}
                  title="Hapus Staf"
                  className="w-9 h-9 rounded-xl bg-rose-50 hover:bg-[#E60023] text-[#E60023] hover:text-white flex items-center justify-center transition cursor-pointer shrink-0"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            );
          })}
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