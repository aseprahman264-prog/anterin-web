'use client';

import { Store, Tag, Phone, FileText } from 'lucide-react';

interface ProfileStoreInfoCardProps {
  storeName: string;
  category: string;
  phone: string;
  description: string;
  onChangeStoreName: (val: string) => void;
  onChangeCategory: (val: string) => void;
  onChangePhone: (val: string) => void;
  onChangeDescription: (val: string) => void;
}

export default function ProfileStoreInfoCard({
  storeName,
  category,
  phone,
  description,
  onChangeStoreName,
  onChangeCategory,
  onChangePhone,
  onChangeDescription,
}: ProfileStoreInfoCardProps) {
  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/80 shadow-2xs space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-zinc-100">
        <span className="w-8 h-8 rounded-xl bg-[#E6F7E8] text-[#00AA13] flex items-center justify-center shrink-0">
          <Store className="w-4 h-4" />
        </span>
        <div>
          <h2 className="text-sm font-extrabold text-[#1F1F1F]">Identitas &amp; Kontak Usaha</h2>
          <p className="text-[11px] text-zinc-500">Informasi yang dilihat pelanggan di katalog</p>
        </div>
      </div>

      <div className="space-y-3.5">
        <div>
          <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
            <Store className="w-3.5 h-3.5 text-[#00AA13]" />
            <span>Nama Toko / Usaha</span>
          </label>
          <input
            type="text"
            required
            value={storeName}
            onChange={(e) => onChangeStoreName(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <Tag className="w-3.5 h-3.5 text-orange-500" />
              <span>Kategori Usaha</span>
            </label>
            <select
              value={category}
              onChange={(e) => onChangeCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-semibold text-[#1F1F1F] bg-white focus:outline-none focus:border-[#00AA13]"
            >
              <option value="Makanan & Minuman">Makanan &amp; Minuman</option>
              <option value="Kopi & Jajanan">Kopi &amp; Jajanan</option>
              <option value="Sembako & Kelontong">Sembako &amp; Kelontong</option>
              <option value="Apotek & Kesehatan">Apotek &amp; Kesehatan</option>
              <option value="Lainnya">Lainnya</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
              <Phone className="w-3.5 h-3.5 text-[#00AA13]" />
              <span>WhatsApp Toko / Kasir</span>
            </label>
            <input
              type="tel"
              placeholder="Contoh: 081234567890"
              value={phone}
              onChange={(e) => onChangePhone(e.target.value)}
              className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-bold text-[#1F1F1F] mb-1 flex items-center gap-1">
            <FileText className="w-3.5 h-3.5 text-sky-500" />
            <span>Slogan / Deskripsi Singkat</span>
          </label>
          <input
            type="text"
            placeholder="Contoh: Spesialis ayam geprek sambal bawang & es teh jumbo..."
            value={description}
            onChange={(e) => onChangeDescription(e.target.value)}
            className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm text-[#1F1F1F] focus:outline-none focus:border-[#00AA13]"
          />
        </div>
      </div>
    </div>
  );
}