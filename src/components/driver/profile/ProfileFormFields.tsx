'use client';

import { Bike, Hash, Phone, User } from 'lucide-react';

interface ProfileFormFieldsProps {
  fullName: string;
  setFullName: (val: string) => void;
  phone: string;
  setPhone: (val: string) => void;
  vehicleType: string;
  setVehicleType: (val: string) => void;
  plateNumber: string;
  setPlateNumber: (val: string) => void;
}

export default function ProfileFormFields({
  fullName,
  setFullName,
  phone,
  setPhone,
  vehicleType,
  setVehicleType,
  plateNumber,
  setPlateNumber,
}: ProfileFormFieldsProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      <div>
        <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
          <User className="w-3.5 h-3.5 text-red-600" /> Nama Lengkap
        </label>
        <input
          type="text"
          required
          value={fullName}
          onChange={(e) => setFullName(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
          <Phone className="w-3.5 h-3.5 text-emerald-600" /> Nomor WhatsApp Aktif
        </label>
        <input
          type="tel"
          required
          value={phone}
          onChange={(e) => setPhone(e.target.value)}
          placeholder="0812xxxxxxxx"
          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
        />
      </div>

      <div>
        <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
          <Bike className="w-3.5 h-3.5 text-red-600" /> Jenis Kendaraan
        </label>
        <select
          value={vehicleType}
          onChange={(e) => setVehicleType(e.target.value)}
          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-bold text-zinc-900 focus:outline-none focus:border-red-600 bg-white"
        >
          <option value="Motor">Motor</option>
          <option value="Mobil">Mobil</option>
          <option value="Sepeda Listrik">Sepeda Listrik</option>
        </select>
      </div>

      <div>
        <label className="text-xs font-bold text-zinc-700 flex items-center gap-1.5 mb-1.5">
          <Hash className="w-3.5 h-3.5 text-zinc-500" /> Nomor Plat Kendaraan
        </label>
        <input
          type="text"
          required
          value={plateNumber}
          onChange={(e) => setPlateNumber(e.target.value.toUpperCase())}
          placeholder="F 1234 AB"
          className="w-full px-3.5 py-2.5 border border-zinc-200 rounded-xl text-sm font-mono font-extrabold text-zinc-900 uppercase focus:outline-none focus:border-red-600 focus:ring-1 focus:ring-red-600/20"
        />
      </div>
    </div>
  );
}