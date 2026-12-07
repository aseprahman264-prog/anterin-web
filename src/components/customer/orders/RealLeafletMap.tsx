'use client';

import { useEffect, useState } from 'react';
import { MapContainer, TileLayer, Marker, Popup, Polyline, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

interface RealLeafletMapProps {
  merchantName: string;
  merchantLat: number;
  merchantLng: number;
  customerLat: number;
  customerLng: number;
  driverLat?: number | null;
  driverLng?: number | null;
  status: string;
  onRouteLoaded?: (coords: [number, number][]) => void;
}

// Pin Ikon Vektor Toko (Penjual) - Merah ANTERiN
const storeIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-6px);">
    <div style="background:#E60023;color:#ffffff;width:36px;height:36px;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(230,0,35,0.35);">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/>
        <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
        <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/>
        <path d="M2 7h20"/>
        <path d="M22 7v3a2 2 0 0 1-2 2a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 16 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 12 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 8 12a2.7 2.7 0 0 1-1.59-.63.7.7 0 0 0-.82 0A2.7 2.7 0 0 1 4 12a2 2 0 0 1-2-2V7"/>
      </svg>
    </div>
    <span style="margin-top:2px;background:#E60023;color:#ffffff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2);">Toko</span>
  </div>`,
  iconSize: [44, 52],
  iconAnchor: [22, 24],
});

// Pin Ikon Vektor Rumah (Pembeli) - Hijau ANTERiN
const customerIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-6px);">
    <div style="background:#2ECC71;color:#ffffff;width:36px;height:36px;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:3px solid #ffffff;box-shadow:0 4px 12px rgba(46,204,113,0.35);">
      <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
        <path d="M15 21v-8a1 1 0 0 0-1-1h-4a1 1 0 0 0-1 1v8"/>
        <path d="M3 10a2 2 0 0 1 .709-1.528l7-5.999a2 2 0 0 1 2.582 0l7 5.999A2 2 0 0 1 21 10v9a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z"/>
      </svg>
    </div>
    <span style="margin-top:2px;background:#15803d;color:#ffffff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.2);">Rumah</span>
  </div>`,
  iconSize: [48, 52],
  iconAnchor: [24, 24],
});

// Pin Ikon Vektor Motor (Kurir)
const driverIcon = L.divIcon({
  className: 'custom-map-pin',
  html: `<div style="display:flex;flex-direction:column;align-items:center;transform:translateY(-8px);">
    <div style="position:relative;width:42px;height:42px;display:flex;align-items:center;justify-content:center;">
      <span style="position:absolute;inset:0;border-radius:9999px;background:rgba(230,0,35,0.35);animation:ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></span>
      <div style="position:relative;background:#ffffff;color:#E60023;width:38px;height:38px;border-radius:9999px;display:flex;align-items:center;justify-content:center;border:2.5px solid #E60023;box-shadow:0 6px 14px rgba(0,0,0,0.25);">
        <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
          <circle cx="18.5" cy="17.5" r="3.5"/>
          <circle cx="5.5" cy="17.5" r="3.5"/>
          <circle cx="15" cy="5" r="1"/>
          <path d="M12 17.5V14l-3-3 4-3 2 3h2"/>
        </svg>
      </div>
    </div>
    <span style="margin-top:1px;background:#1F1F1F;color:#ffffff;font-size:9px;font-weight:800;padding:1px 6px;border-radius:6px;white-space:nowrap;box-shadow:0 2px 6px rgba(0,0,0,0.25);">Kurir</span>
  </div>`,
  iconSize: [48, 58],
  iconAnchor: [24, 26],
});

function FitBoundsController({ points }: { points: [number, number][] }) {
  const map = useMap();
  const pointsKey = JSON.stringify(points);

  useEffect(() => {
    const parsedPoints: [number, number][] = JSON.parse(pointsKey);
    if (parsedPoints.length === 0) return;
    const bounds = L.latLngBounds(parsedPoints);
    map.fitBounds(bounds, { padding: [48, 48], maxZoom: 16 });
  }, [map, pointsKey]);

  return null;
}

export default function RealLeafletMap({
  merchantName,
  merchantLat,
  merchantLng,
  customerLat,
  customerLng,
  driverLat,
  driverLng,
  status,
  onRouteLoaded,
}: RealLeafletMapProps) {
  const [routeCoords, setRouteCoords] = useState<[number, number][]>([
    [merchantLat, merchantLng],
    [customerLat, customerLng],
  ]);

  useEffect(() => {
    const controller = new AbortController();
    const fetchRoadRoute = async () => {
      try {
        const res = await fetch(
          `https://router.project-osrm.org/route/v1/driving/${merchantLng},${merchantLat};${customerLng},${customerLat}?overview=full&geometries=geojson`,
          { signal: controller.signal }
        );
        const data = await res.json();
        if (data?.routes?.[0]?.geometry?.coordinates) {
          const latLngs: [number, number][] = data.routes[0].geometry.coordinates.map(
            (coord: [number, number]) => [coord[1], coord[0]]
          );
          setRouteCoords(latLngs);
          onRouteLoaded?.(latLngs);
        }
      } catch {
        const fallback: [number, number][] = [
          [merchantLat, merchantLng],
          [customerLat, customerLng],
        ];
        setRouteCoords(fallback);
        onRouteLoaded?.(fallback);
      }
    };

    void fetchRoadRoute();
    return () => controller.abort();
  }, [merchantLat, merchantLng, customerLat, customerLng, onRouteLoaded]);

  const hasDriverCoords = Boolean(driverLat && driverLng);
  const showDriver =
    hasDriverCoords && ['driver_assigned', 'picked_up', 'delivering', 'completed'].includes(status);

  const boundPoints: [number, number][] = [
    [merchantLat, merchantLng],
    [customerLat, customerLng],
  ];
  if (showDriver && driverLat && driverLng) {
    boundPoints.push([driverLat, driverLng]);
  }

  return (
    <MapContainer
      center={[merchantLat, merchantLng]}
      zoom={15}
      scrollWheelZoom={false}
      className="w-full h-full z-0"
    >
      <TileLayer
        attribution='&copy; OpenStreetMap'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
      />

      <FitBoundsController points={boundPoints} />

      <Polyline
        positions={routeCoords}
        pathOptions={{ color: '#E60023', weight: 5, opacity: 0.85 }}
      />

      <Marker position={[merchantLat, merchantLng]} icon={storeIcon}>
        <Popup>
          <strong>{merchantName}</strong>
          <br />
          Titik Penjemputan Toko
        </Popup>
      </Marker>

      <Marker position={[customerLat, customerLng]} icon={customerIcon}>
        <Popup>
          <strong>Lokasi Pengantaran Kamu</strong>
        </Popup>
      </Marker>

      {showDriver && driverLat && driverLng && (
        <Marker position={[driverLat, driverLng]} icon={driverIcon}>
          <Popup>
            <strong>Kurir Pengantar</strong>
            <br />
            Sedang bergerak di rute pengantaran
          </Popup>
        </Marker>
      )}
    </MapContainer>
  );
}