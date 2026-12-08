'use client';

import { MapPin, Lock } from 'lucide-react';

interface AvailableOrdersRadarProps {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  orders: any[];
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  driver: any;
  isBalanceSufficient: boolean;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  onTakeOrder: (order: any) => void;
}

function calculateDistanceKm(
  lat1?: number | null,
  lon1?: number | null,
  lat2?: number | null,
  lon2?: number | null
): number | null {
  if (
    lat1 === null ||
    lat1 === undefined ||
    lon1 === null ||
    lon1 === undefined ||
    lat2 === null ||
    lat2 === undefined ||
    lon2 === null ||
    lon2 === undefined
  ) {
    return null;
  }
  const toRad = (deg: number) => (deg * Math.PI) / 180;
  const R = 6371;
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) *
      Math.cos(toRad(lat2)) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function formatKm(km: number | null): string {
  if (km === null) return '-';
  if (km < 0.1) return `${Math.round(km * 1000)} m`;
  return `${km.toFixed(1)} km`;
}

export default function AvailableOrdersRadar({
  orders,
  driver,
  isBalanceSufficient,
  onTakeOrder,
}: AvailableOrdersRadarProps) {
  return (
    <div
      id="radar-order"
      className="bg-white p-4 sm:p-5 rounded-3xl border border-zinc-200/80 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between">
        <h2 className="font-extrabold text-zinc-950 text-sm sm:text-base flex items-center gap-2">
          <MapPin className="w-4 h-4 text-red-600" /> Orderan Siap Antar ({orders.length})
        </h2>
        <span className="text-[10px] font-extrabold px-2.5 py-0.5 rounded-full bg-green-50 text-green-700 border border-green-200">
          Radar Live
        </span>
      </div>

      {!driver?.is_verified ? (
        <p className="text-xs text-red-700 bg-red-50 p-3.5 rounded-xl border border-red-200 font-semibold">
          Akun kurir kamu masih menunggu persetujuan Admin.
        </p>
      ) : orders.length === 0 ? (
        <p className="text-xs text-zinc-400 py-6 text-center">
          Belum ada orderan baru masuk saat ini.
        </p>
      ) : (
        <div className="space-y-3">
          {orders.map((o) => {
            const commission = o.app_commission || 0;
            const payToMerchant = o.subtotal_amount || o.subtotal || 0;
            const isCod = o.payment_method?.toLowerCase() === 'cod';
            const distToMerchant = calculateDistanceKm(
              driver?.current_lat,
              driver?.current_lng,
              o.merchants?.latitude,
              o.merchants?.longitude
            );
            const distToCustomer = calculateDistanceKm(
              o.merchants?.latitude,
              o.merchants?.longitude,
              o.delivery_lat,
              o.delivery_lng
            );

            return (
              <div
                key={o.id}
                className="p-4 border border-zinc-200/80 hover:border-red-400 rounded-2xl flex flex-col sm:flex-row sm:items-center justify-between gap-4 transition"
              >
                <div className="space-y-1.5">
                  <div className="flex flex-wrap items-center gap-2">
                    <p className="font-extrabold text-sm text-zinc-950">
                      {o.merchants?.store_name}
                    </p>
                    <span className="text-[10px] font-extrabold uppercase px-2 py-0.5 rounded-md bg-zinc-950 text-white">
                      {!isCod ? 'Transfer' : 'COD Tunai'}
                    </span>
                    {distToMerchant !== null && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-red-50 text-red-700 border border-red-200">
                        Jemput: {formatKm(distToMerchant)}
                      </span>
                    )}
                    {distToCustomer !== null && (
                      <span className="text-[10px] font-extrabold px-2 py-0.5 rounded-md bg-green-50 text-green-700 border border-green-200">
                        Antar: {formatKm(distToCustomer)}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-zinc-500">Tujuan: {o.delivery_address}</p>
                  <div className="flex flex-wrap gap-3 pt-0.5 text-xs">
                    <span className="font-extrabold text-green-600">
                      Ongkir: Rp {o.delivery_fee.toLocaleString('id-ID')}
                    </span>
                    {isCod && (
                      <span className="text-zinc-500">
                        Bayar Toko: <b>Rp {payToMerchant.toLocaleString('id-ID')}</b> • Potong Saldo:{' '}
                        <b>Rp {commission.toLocaleString('id-ID')}</b>
                      </span>
                    )}
                  </div>
                </div>

                <button
                  type="button"
                  onClick={() => onTakeOrder(o)}
                  disabled={!isBalanceSufficient}
                  className={`px-5 py-2.5 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 shrink-0 transition cursor-pointer ${
                    isBalanceSufficient
                      ? 'bg-red-600 hover:bg-red-700 text-white shadow-md shadow-red-600/20'
                      : 'bg-zinc-200 text-zinc-500 cursor-not-allowed'
                  }`}
                >
                  {!isBalanceSufficient && <Lock className="w-3.5 h-3.5" />}
                  <span>Ambil Order</span>
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}