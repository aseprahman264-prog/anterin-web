'use client';

import { useRef } from 'react';
import Image from 'next/image';
import {
  AlertCircle,
  CheckCircle2,
  Clock,
  ExternalLink,
  FileImage,
  Loader2,
  UploadCloud,
} from 'lucide-react';

export type DocTypeKey = 'ktp' | 'sim' | 'stnk' | 'vehicle_photo';

export interface DriverDocumentRecord {
  id?: string;
  doc_type: DocTypeKey;
  doc_number: string | null;
  expiry_date: string | null;
  file_url: string;
  status: 'pending' | 'verified' | 'rejected';
  admin_note: string | null;
  updated_at?: string;
}

export interface DocumentSlotConfig {
  type: DocTypeKey;
  title: string;
  subtitle: string;
  hasExpiry?: boolean;
  numberPlaceholder: string;
}

interface DocumentSlotCardProps {
  config: DocumentSlotConfig;
  record?: DriverDocumentRecord;
  uploading: boolean;
  onUploadFile: (docType: DocTypeKey, file: File) => void;
}

export default function DocumentSlotCard({
  config,
  record,
  uploading,
  onUploadFile,
}: DocumentSlotCardProps) {
  const fileInputRef = useRef<HTMLInputElement | null>(null);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    onUploadFile(config.type, file);
    e.target.value = '';
  };

  return (
    <div className="bg-white p-5 rounded-3xl border border-zinc-200/85 shadow-xs flex flex-col justify-between gap-4">
      <div className="space-y-3">
        {/* Header Kartu & Badge Status */}
        <div className="flex items-start justify-between gap-2">
          <div>
            <h3 className="text-sm font-black text-zinc-900">{config.title}</h3>
            <p className="text-xs text-zinc-500">{config.subtitle}</p>
          </div>

          {!record ? (
            <span className="px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-zinc-100 text-zinc-600 border border-zinc-200 shrink-0">
              Belum Diunggah
            </span>
          ) : record.status === 'verified' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-emerald-50 text-emerald-700 border border-emerald-200 shrink-0">
              <CheckCircle2 className="w-3 h-3 text-emerald-600" /> Terverifikasi
            </span>
          ) : record.status === 'rejected' ? (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-rose-50 text-rose-700 border border-rose-200 shrink-0">
              <AlertCircle className="w-3 h-3 text-rose-600" /> Ditolak
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-[10px] font-extrabold bg-amber-50 text-amber-700 border border-amber-200 shrink-0">
              <Clock className="w-3 h-3 text-amber-600" /> Menunggu Review
            </span>
          )}
        </div>

        {/* Pratinjau Gambar Dokumen */}
        {record?.file_url ? (
          <div className="relative w-full h-40 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100 group">
            <Image
              src={record.file_url}
              alt={config.title}
              fill
              unoptimized
              sizes="(max-width: 640px) 100vw, 50vw"
              className="object-cover"
            />
            <a
              href={record.file_url}
              target="_blank"
              rel="noopener noreferrer"
              className="absolute bottom-2.5 right-2.5 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-zinc-950/80 hover:bg-zinc-950 text-white text-[11px] font-bold backdrop-blur-xs transition"
            >
              Lihat Penuh <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        ) : (
          <div
            onClick={() => !uploading && fileInputRef.current?.click()}
            className="w-full h-36 rounded-2xl border-2 border-dashed border-zinc-200 hover:border-red-400 bg-zinc-50/70 hover:bg-red-50/30 flex flex-col items-center justify-center text-center p-4 transition cursor-pointer"
          >
            <div className="w-10 h-10 rounded-2xl bg-white border border-zinc-200 flex items-center justify-center text-zinc-500 mb-2 shadow-2xs">
              <FileImage className="w-5 h-5 text-red-600" />
            </div>
            <p className="text-xs font-extrabold text-zinc-800">Klik untuk pilih foto berkas</p>
            <p className="text-[11px] text-zinc-400 mt-0.5">JPG, PNG, atau WEBP (Maks. 5MB)</p>
          </div>
        )}

        {/* Catatan Admin jika Ditolak */}
        {record?.status === 'rejected' && record.admin_note && (
          <div className="p-3 rounded-2xl bg-rose-50 border border-rose-200 text-xs text-rose-700 font-semibold">
            Alasan penolakan: {record.admin_note}
          </div>
        )}
      </div>

      {/* Tombol Upload / Ganti Foto */}
      <div>
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          onChange={handleFileSelect}
          className="hidden"
        />

        <button
          type="button"
          disabled={uploading || record?.status === 'verified'}
          onClick={() => fileInputRef.current?.click()}
          className={`w-full py-2.5 px-4 rounded-2xl text-xs font-extrabold flex items-center justify-center gap-2 transition cursor-pointer disabled:cursor-not-allowed ${
            record?.status === 'verified'
              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
              : record
              ? 'bg-zinc-900 hover:bg-zinc-800 text-white'
              : 'bg-[#E12020] hover:bg-red-700 text-white shadow-sm shadow-red-600/15'
          }`}
        >
          {uploading ? (
            <>
              <Loader2 className="w-4 h-4 animate-spin" /> Mengunggah Berkas...
            </>
          ) : record?.status === 'verified' ? (
            <>
              <CheckCircle2 className="w-4 h-4" /> Dokumen Sudah Disetujui
            </>
          ) : (
            <>
              <UploadCloud className="w-4 h-4" />
              {record ? 'Unggah Ulang Foto' : 'Unggah Dokumen'}
            </>
          )}
        </button>
      </div>
    </div>
  );
}