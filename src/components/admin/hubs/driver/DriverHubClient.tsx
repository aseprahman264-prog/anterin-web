'use client';

import RoleHubView from '../RoleHubView';
import { Truck, Bike, DollarSign } from 'lucide-react';

export default function DriverHubClient() {
  return (
    <RoleHubView
      roleBadge="Plot Mitra Kurir"
      title="Pengaturan Halaman Kurir"
      subtitle="Kelola pendaftaran armada kurir, verifikasi berkas pengemudi, serta tarif ongkos kirim dan bagi hasil."
      headerIcon={Truck}
      accentColor="dark"
      items={[
        {
          href: '/admin/drivers',
          title: 'Data & Verifikasi Kurir',
          description:
            'Setujui pendaftar mitra kurir baru, cek kelengkapan kendaraan, dan pantau status aktif armada.',
          badge: 'Armada Kurir',
          icon: Bike,
          accentBg: 'bg-[#F2FBF4]',
          accentText: 'text-[#008A15]',
          accentBorder: 'border-[#00B81D]/30',
        },
        {
          href: '/admin/delivery-rates',
          title: 'Tarif Ongkir & Bagi Hasil',
          description:
            'Atur ongkos kirim dasar, tarif tambahan per kilometer pengantaran kurir, dan persentase komisi platform.',
          badge: 'Tarif & Komisi',
          icon: DollarSign,
          accentBg: 'bg-[#FFF5F6]',
          accentText: 'text-[#E60023]',
          accentBorder: 'border-[#E60023]/25',
        },
      ]}
    />
  );
}