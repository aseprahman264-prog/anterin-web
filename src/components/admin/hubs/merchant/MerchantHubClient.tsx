'use client';

import RoleHubView from '../RoleHubView';
import { Store, StoreIcon, SlidersHorizontal, TicketPercent } from 'lucide-react';

export default function MerchantHubClient() {
  return (
    <RoleHubView
      roleBadge="Plot Mitra Penjual"
      title="Pengaturan Halaman Penjual"
      subtitle="Pilih modul pengelolaan toko, verifikasi pendaftaran mitra UMKM, fitur dashboard, dan template voucher penjual."
      headerIcon={StoreIcon}
      accentColor="green"
      items={[
        {
          href: '/admin/merchants',
          title: 'Data & Verifikasi Penjual',
          description:
            'Kelola daftar toko mitra, setujui pendaftar baru, pantau status buka/tutup, dan atur verifikasi toko.',
          badge: 'Database Toko',
          icon: Store,
          accentBg: 'bg-[#F2FBF4]',
          accentText: 'text-[#008A15]',
          accentBorder: 'border-[#00B81D]/30',
        },
        {
          href: '/admin/merchant-features',
          title: 'Fitur Mitra Penjual',
          description:
            'Atur hak akses fitur, modul promo toko, serta pengaturan operasional untuk halaman dashboard penjual.',
          badge: 'Konfigurasi Fitur',
          icon: SlidersHorizontal,
          accentBg: 'bg-[#FFF5F6]',
          accentText: 'text-[#E60023]',
          accentBorder: 'border-[#E60023]/25',
        },
        {
          href: '/admin/promo-templates',
          title: 'Template Voucher Resmi',
          description:
            'Sediakan desain banner & aturan diskon voucher siap pakai agar mitra penjual bisa menayangkan promo dalam 1 klik.',
          badge: 'Promo Penjual',
          icon: TicketPercent,
          accentBg: 'bg-[#F2FBF4]',
          accentText: 'text-[#008A15]',
          accentBorder: 'border-[#00B81D]/30',
        },
      ]}
    />
  );
}