'use client';

import { useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { Navigation, Route, Loader2, Play, RotateCcw } from 'lucide-react';

const RealLeafletMap = dynamic(() => import('./RealLeafletMap'), {
  ssr: false,
  loading: () => (
    <div className="w-full h-full bg-zinc-100 flex flex-col items-center justify-center gap-1.5 text-zinc-500">
      <Loader2 className="w-5 h-5 text-[#E60023] animate-spin" />
      <span className="text-[11px] font-bold">Memuat peta jalan real-time...</span>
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
  const startLat = merchantLat || -6.9215;
  const startLng = merchantLng || 106.9267;
  const endLat = customerLat || -6.9145;
  const endLng = customerLng || 106.9355;

  const [roadCoords, setRoadCoords] = useState<[number, number][]>([
    [startLat, startLng],
    [endLat, endLng],
  ]);
  const [simRunning, setSimRunning] = useState(false);
  const [simIndex, setSimIndex] = useState(0);

  const rawDriverDist =
    driverLat && driverLng ? calculateDistanceKm(driverLat, driverLng, endLat, endLng) : null;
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
    displayDriverLat = driverLat;
    displayDriverLng = driverLng;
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

  const totalRouteKm = calculateDistanceKm(startLat, startLng, endLat, endLng);
  const remainingKm =
    status === 'completed'
      ? 0
      : displayDriverLat && displayDriverLng
      ? calculateDistanceKm(displayDriverLat, displayDriverLng, endLat, endLng)
      : totalRouteKm;

  const estimatedMinutes = Math.max(1, Math.round((remainingKm / 30) * 60));

  const googleMapsUrl =
    displayDriverLat && displayDriverLng
      ? `https://www.google.com/maps?q=${displayDriverLat},${displayDriverLng}`
      : `https://www.google.com/maps/dir/?api=1&origin=${startLat},${startLng}&destination=${endLat},${endLng}`;

  return (
    <div className="relative w-full h-60 sm:h-72 bg-zinc-100 overflow-hidden border-b border-zinc-200/80">
      <RealLeafletMap
        merchantName={merchantName}
        merchantLat={startLat}
        merchantLng={startLng}
        customerLat={endLat}
        customerLng={endLng}
        driverLat={displayDriverLat}
        driverLng={displayDriverLng}
        status={status}
        onRouteLoaded={(coords) => setRoadCoords(coords)}
      />

      {/* Badge Status GPS & Jarak Real-Time */}
      <div className="absolute top-3 left-3 flex flex-wrap items-center gap-1.5 z-[400] pointer-events-none">
        <div className="flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 border border-zinc-200/80 text-[#1F1F1F] text-[10px] font-extrabold shadow-sm">
          <span
            className={`w-2 h-2 rounded-full ${
              isLocalRealGps || simRunning ? 'bg-[#2ECC71] animate-ping' : 'bg-[#E60023]'
            }`}
          />
          <span>
            {simRunning
              ? 'Simulasi Rute Jalan'
              : isLocalRealGps
              ? 'GPS Kurir Live'
              : 'Rute Pengantaran'}
          </span>
        </div>

        <div className="flex items-center gap-1 px-2.5 py-1 rounded-full bg-white/95 border border-zinc-200/80 text-[#1F1F1F] text-[10px] font-extrabold shadow-sm">
          <Route className="w-3 h-3 text-[#E60023]" />
          <span>
            {status === 'completed'
              ? `Tiba (${totalRouteKm.toFixed(1)} km)`
              : `Sisa ${remainingKm.toFixed(1)} km (~${estimatedMinutes} mnt)`}
          </span>
        </div>
      </div>

      {/* Tombol Tes Simulasi Jalan Kurir di Pojok Kiri Bawah */}
      {['driver_assigned', 'picked_up', 'delivering'].includes(status) && (
        <div className="absolute bottom-3 left-3 z-[400] flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => {
              if (simIndex >= roadCoords.length - 1) setSimIndex(0);
              setSimRunning(!simRunning);
            }}
            className="px-2.5 py-1.5 rounded-full bg-white/95 hover:bg-[#FFF5F6] text-[#1F1F1F] border border-zinc-200 text-[10px] font-extrabold flex items-center gap-1 shadow-sm cursor-pointer transition"
          >
            <Play className="w-3 h-3 text-[#E60023] fill-[#E60023]" />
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

      {/* Tombol Buka Google Maps */}
      <a
        href={googleMapsUrl}
        target="_blank"
        rel="noopener noreferrer"
        className="absolute bottom-3 right-3 z-[400] px-3 py-1.5 rounded-full bg-[#E60023] hover:bg-[#C4001D] text-white text-[10px] font-extrabold flex items-center gap-1 shadow-md transition"
      >
        <Navigation className="w-3 h-3 text-white" />
        <span>Buka Maps</span>
      </a>
    </div>
  );
}