/* eslint-disable @next/next/no-img-element */
'use client';

import { Camera, User } from 'lucide-react';

interface ProfilePhotoUploadProps {
  fullName: string;
  previewImg: string | null;
  onFileChange: (file: File | null) => void;
}

export default function ProfilePhotoUpload({
  fullName,
  previewImg,
  onFileChange,
}: ProfilePhotoUploadProps) {
  return (
    <div className="flex flex-col sm:flex-row items-center gap-4 p-4 bg-zinc-50 rounded-2xl border border-zinc-100">
      <div className="relative shrink-0">
        {previewImg ? (
          <img
            src={previewImg}
            alt={fullName}
            className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl object-cover border-2 border-red-600 shadow-sm"
          />
        ) : (
          <div className="w-20 h-20 sm:w-24 sm:h-24 rounded-3xl bg-gradient-to-br from-red-600 to-amber-500 text-white flex items-center justify-center text-3xl font-extrabold shadow-sm">
            {fullName?.charAt(0)?.toUpperCase() || <User className="w-10 h-10" />}
          </div>
        )}
        <label className="absolute -bottom-1 -right-1 w-8 h-8 rounded-full bg-[#0d0d0f] hover:bg-red-600 text-white flex items-center justify-center shadow-md cursor-pointer transition">
          <Camera className="w-4 h-4" />
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={(e) => onFileChange(e.target.files?.[0] || null)}
          />
        </label>
      </div>
      <div className="text-center sm:text-left space-y-1">
        <p className="text-sm font-extrabold text-zinc-900">Foto Wajah Mitra Kurir</p>
        <p className="text-xs text-zinc-500 max-w-sm leading-relaxed">
          Gunakan foto wajah formal yang jelas dan terang agar pelanggan & mitra toko mudah mengenalimu.
        </p>
      </div>
    </div>
  );
}