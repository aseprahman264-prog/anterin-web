'use client';

import { Bike, CheckCircle2, Clock, FileCheck2, ShieldAlert } from 'lucide-react';

interface DocumentsStatusHeaderProps {
  verifiedCount: number;
  uploadedCount: number;
  totalRequired: number;
  vehiclePlate: string;
  vehicleModel: string;
}

export default function DocumentsStatusHeader({
  verifiedCount,
  uploadedCount,
  totalRequired,
  vehiclePlate,
  vehicleModel,
}: DocumentsStatusHeaderProps) {
  const isAllVerified = verifiedCount >= totalRequired;
  const isUnderReview = !isAllVerified && uploadedCount >= totalRequired;

  return (
    <div className="relative overflow-hidden bg-gradient-to-br from-[#0d0d0f] via-zinc-900 to-red-950 rounded-3xl p-5 sm:p-6 text-white shadow-xl space-y-5">
      <div className="pointer-events-none absolute -top-14 -right-14 w-44 h-44 rounded-full bg-emerald-500/15 blur-2xl" />

      <div className="relative z-10 flex flex-wrap items-center justify-between gap-3">
        {isAllVerified ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-emerald-500/15 border border-emerald-400/30 text-emerald-300">
            <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
            Berkas Lengkap & Terverifikasi
          </span>
        ) : isUnderReview ? (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-amber-500/15 border border-amber-400/30 text-amber-300">
            <Clock className="w-3.5 h-3.5 text-amber-400" />
            Sedang Diverifikasi Admin
          </span>
        ) : (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold bg-red-500/20 border border-red-400/30 text-red-200">
            <ShieldAlert className="w-3.5 h-3.5 text-red-400" />
            Lengkapi Berkas Kemitraan
          </span>
        )}

        <span className="text-xs font-extrabold text-zinc-300">
          {verifiedCount} / {totalRequired} Terverifikasi
        </span>
      </div>

      <div className="relative z-10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1">
          <p className="text-xs font-bold text-zinc-400 flex items-center gap-1.5">
            <FileCheck2 className="w-3.5 h-3.5 text-emerald-400" />
            Dokumen & Kendaraan Operasional
          </p>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-white">
            Kelengkapan Berkas Mitra
          </h1>
          <p className="text-xs text-zinc-400">
            Pastikan foto dokumen terang, tidak terpotong, dan masa berlaku masih aktif.
          </p>
        </div>

        <div className="bg-white/5 border border-white/10 rounded-2xl px-4 py-3 flex items-center gap-3 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-red-500/20 text-red-400 flex items-center justify-center">
            <Bike className="w-4 h-4" />
          </div>
          <div>
            <p className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
              Armada Aktif
            </p>
            <p className="text-xs font-black text-white">
              {vehiclePlate || 'Belum Diatur'}
            </p>
            {vehicleModel && (
              <p className="text-[10px] text-zinc-400 font-semibold">{vehicleModel}</p>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}