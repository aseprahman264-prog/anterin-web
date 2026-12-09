'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Navigation, Clock, Play, RotateCcw, ExternalLink } from 'lucide-react';

const RealLeafletMap = dynamic(() => import('./RealLeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-60 bg-zinc-100 flex flex-col items-center justify-center gap-1.5 text-zinc-500">
      <span className="text-[11px] font-bold">Memuat peta rute jalan...</span>
    </div>
  ),
});

interface LiveDeliveryMapProps {
  merchantName: string;
  merchantLat?: number | null;
  merchantLng?: number | null;
  customerLat?: number | null;
  customerLng?: number | null;
  driverLat?: number | null;
  driverLng?: number | null;
  status: string;
}

function calculateDistanceKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const R = 6371;
  const dLat = ((lat2 - lat1) * Math.PI) / 180;
  const dLon = ((lon2 - lon1) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos((lat1 * Math.PI) / 180) *
      Math.cos((lat2 * Math.PI) / 180) *
      Math.sin(dLon / 2) *
      Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c * 1.25;
}

export default function LiveDeliveryMap({
  merchantName,
  merchantLat,
  merchantLng,
  customerLat,
  customerLng,
  driverLat,
  driverLng,
  status,
}: LiveDeliveryMapProps) {
  // Koordinat fallback disamakan dengan peta kurir (area Kabandungan / Cihamerang)
  const startLat = Number(merchantLat) || -6.789227;
  const startLng = Number(merchantLng) || 106.620178;
  const endLat = Number(customerLat) || -6.7485;
  const endLng = Number(customerLng) || 106.5412;

  const [roadCoords, setRoadCoords] = useState<[number, number][]>([
    [startLat, startLng],
    [endLat, endLng],
  ]);
  const [routeMeta, setRouteMeta] = useState<{ distanceKm: number; durationMin: number } | null>(
    null
  );
  const [simRunning, setSimRunning] = useState(false);
  const [simIndex, setSimIndex] = useState(0);

  const rawDriverDist =
    driverLat && driverLng
      ? calculateDistanceKm(Number(driverLat), Number(driverLng), endLat, endLng)
      : null;
  const isLocalRealGps = rawDriverDist !== null && rawDriverDist <= 35;

  useEffect(() => {
    if (!simRunning || roadCoords.length < 2) return;
    const timer = setInterval(() => {
      setSimIndex((prev) => {
        if (prev >= roadCoords.length - 1) {
          setSimRunning(false);
          return roadCoords.length - 1;
        }
        return prev + Math.max(1, Math.floor(roadCoords.length / 25));
      });
    }, 900);
    return () => clearInterval(timer);
  }, [simRunning, roadCoords]);

  let displayDriverLat: number | null = null;
  let displayDriverLng: number | null = null;

  if (simRunning || simIndex > 0) {
    const pt = roadCoords[Math.min(simIndex, roadCoords.length - 1)];
    if (pt) {
      displayDriverLat = pt[0];
      displayDriverLng = pt[1];
    }
  } else if (isLocalRealGps && driverLat && driverLng) {
    displayDriverLat = Number(driverLat);
    displayDriverLng = Number(driverLng);
  } else if (['driver_assigned', 'picked_up', 'delivering'].includes(status)) {
    const ratio = status === 'driver_assigned' ? 0.12 : 0.45;
    const idx = Math.min(
      roadCoords.length - 1,
      Math.max(0, Math.floor(roadCoords.length * ratio))
    );
    const pt = roadCoords[idx];
    if (pt) {
      displayDriverLat = pt[0];
      displayDriverLng = pt[1];
    }
  } else if (status === 'completed') {
    displayDriverLat = endLat;
    displayDriverLng = endLng;
  }

  const totalRouteKm =
    routeMeta?.distanceKm ?? Number(calculateDistanceKm(startLat, startLng, endLat, endLng).toFixed(1));
  const remainingKm =
    status === 'completed'
      ? 0
      : displayDriverLat && displayDriverLng
      ? calculateDistanceKm(displayDriverLat, displayDriverLng, endLat, endLng)
      : totalRouteKm;

  const estimatedMinutes =
    status === 'completed'
      ? 0
      : routeMeta?.durationMin ?? Math.max(1, Math.round((remainingKm / 30) * 60));

  const googleMapsUrl =
    displayDriverLat && displayDriverLng
      ? `https://www.google.com/maps?q=${displayDriverLat},${displayDriverLng}`
      : `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${endLat},${endLng}`;

  const isGoingToMerchant = status === 'driver_assigned';

  return (
    <div className="relative z-0 overflow-hidden border-b border-zinc-200/80 bg-zinc-100">
      {/* Header Bar Gelap (Sama persis dengan header bar peta di sisi Kurir) */}
      <div className="bg-zinc-950 text-white px-3.5 py-2 text-[11px] font-bold flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 truncate">
          <Navigation className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="truncate">
            {isGoingToMerchant ? 'Kurir Menuju Resto' : 'Rute Pengantaran'}:{' '}
            {status === 'completed' ? `${totalRouteKm} km` : `Sisa ${remainingKm.toFixed(1)} km`}
          </span>
        </span>

        <div className="flex items-center gap-2 shrink-0">
          <span className="flex items-center gap-1 text-emerald-400">
            <Clock className="w-3.5 h-3.5" />
            {status === 'completed' ? 'Tiba' : `~${estimatedMinutes} mnt`}
          </span>
          <a
            href={googleMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold transition"
          >
            <span>Maps</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {/* Kanvas Peta */}
      <div className="relative w-full h-60 sm:h-68">
        <RealLeafletMap
          merchantName={merchantName}
          merchantLat={startLat}
          merchantLng={startLng}
          customerLat={endLat}
          customerLng={endLng}
          driverLat={displayDriverLat}
          driverLng={displayDriverLng}
          status={status}
          onRouteLoaded={(coords, distanceKm, durationMin) => {
            setRoadCoords(coords);
            if (distanceKm !== undefined && durationMin !== undefined) {
              setRouteMeta({ distanceKm, durationMin });
            }
          }}
        />

        {/* Badge Status GPS Live */}
        <div className="absolute top-3 left-3 z-[400] pointer-events-none">
          <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-zinc-950/85 text-white text-[10px] font-extrabold shadow-sm">
            <span
              className={`w-2 h-2 rounded-full ${
                isLocalRealGps || simRunning ? 'bg-emerald-400 animate-ping' : 'bg-red-500'
              }`}
            />
            <span>
              {simRunning
                ? 'Simulasi Rute Jalan'
                : isLocalRealGps
                ? 'GPS Kurir Live'
                : 'Rute Motor ANTERiN'}
            </span>
          </div>
        </div>

        {/* Tombol Tes Simulasi Jalan Kurir */}
        {['driver_assigned', 'picked_up', 'delivering'].includes(status) && (
          <div className="absolute bottom-3 left-3 z-[400] flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => {
                if (simIndex >= roadCoords.length - 1) setSimIndex(0);
                setSimRunning(!simRunning);
              }}
              className="px-2.5 py-1.5 rounded-full bg-zinc-950/90 hover:bg-zinc-900 text-white border border-white/15 text-[10px] font-extrabold flex items-center gap-1 shadow-sm cursor-pointer transition"
            >
              <Play className="w-3 h-3 text-emerald-400 fill-emerald-400" />
              <span>{simRunning ? 'Jeda' : 'Tes Jalan Kurir'}</span>
            </button>

            {simIndex > 0 && (
              <button
                type="button"
                onClick={() => {
                  setSimRunning(false);
                  setSimIndex(0);
                }}
                className="p-1.5 rounded-full bg-white/95 hover:bg-zinc-100 text-zinc-700 border border-zinc-200 shadow-sm cursor-pointer"
                title="Reset Posisi Kurir"
              >
                <RotateCcw className="w-3 h-3" />
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}