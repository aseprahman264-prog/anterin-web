/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef, useState } from 'react';
import { Navigation, Clock, ExternalLink, AlertCircle } from 'lucide-react';

interface DriverRouteMapProps {
  merchantName: string;
  merchantLat?: number | null;
  merchantLng?: number | null;
  customerLat?: number | null;
  customerLng?: number | null;
  driverLat?: number | null;
  driverLng?: number | null;
  status: string;
}

export default function DriverRouteMap({
  merchantName,
  merchantLat,
  merchantLng,
  customerLat,
  customerLng,
  driverLat,
  driverLng,
  status,
}: DriverRouteMapProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);
  const prevLngRef = useRef<number | null>(null);
  const routeKeyRef = useRef<string>('');

  const [routeInfo, setRouteInfo] = useState<{ distanceKm: string; durationMin: number } | null>(
    null
  );

  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || '';

  // Cek apakah koordinat toko & pembeli tersedia lengkap di database
  const hasExactCoords = Boolean(
    merchantLat &&
      merchantLng &&
      customerLat &&
      customerLng &&
      Number(merchantLat) !== 0 &&
      Number(customerLat) !== 0
  );

  // Fallback koordinat area Cihamerang / Kabandungan agar peta tidak pernah return null
  const safeMerchantLat = Number(merchantLat) || -6.7536;
  const safeMerchantLng = Number(merchantLng) || 106.5356;
  const safeCustomerLat = Number(customerLat) || -6.7485;
  const safeCustomerLng = Number(customerLng) || 106.5412;

  const isGoingToMerchant = status === 'driver_assigned';
  const startLat =
    isGoingToMerchant && driverLat && Number(driverLat) !== 0
      ? Number(driverLat)
      : safeMerchantLat;
  const startLng =
    isGoingToMerchant && driverLng && Number(driverLng) !== 0
      ? Number(driverLng)
      : safeMerchantLng;
  const endLat = isGoingToMerchant ? safeMerchantLat : safeCustomerLat;
  const endLng = isGoingToMerchant ? safeMerchantLng : safeCustomerLng;

  useEffect(() => {
    let cancelled = false;
    if (!containerRef.current) return;

    const currentRouteKey = `${status}-${safeMerchantLat},${safeMerchantLng}-${safeCustomerLat},${safeCustomerLng}`;
    if (routeKeyRef.current === currentRouteKey && mapRef.current) return;
    routeKeyRef.current = currentRouteKey;

    const initMap = async () => {
      const L = (await import('leaflet')).default;

      if (!document.getElementById('leaflet-css-cdn')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css-cdn';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      if (cancelled || !containerRef.current) return;

      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // Aman
        }
        mapRef.current = null;
        driverMarkerRef.current = null;
      }

      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([startLat, startLng], 15);

      mapRef.current = map;

      // Tile peta Geoapify (fallback ke OSM jika key kosong)
      const tileUrl = apiKey
        ? `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${apiKey}`
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);

      // 1. Pin Toko
      const merchantIcon = L.divIcon({
        className: '',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
            <div style="position:relative;width:36px;height:36px;border-radius:9999px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:3px solid #ffffff;box-shadow:0 6px 14px rgba(220,38,38,0.45);display:flex;align-items:center;justify-content:center;">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 9l2.4-4.8A2 2 0 0 1 7.2 3h9.6a2 2 0 0 1 1.8 1.2L21 9"/>
                <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>
                <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>
              </svg>
            </div>
            <span style="margin-top:3px;background:#09090b;color:#ffffff;font-size:9px;font-weight:800;letter-spacing:0.03em;padding:2px 7px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.3);white-space:nowrap;">
              TOKO
            </span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([safeMerchantLat, safeMerchantLng], { icon: merchantIcon })
        .addTo(map)
        .bindPopup(`<b>${merchantName}</b>`);

      // 2. Pin Pembeli
      const customerIcon = L.divIcon({
        className: '',
        html: `
          <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
            <div style="position:relative;width:36px;height:36px;border-radius:9999px;background:linear-gradient(135deg,#22c55e,#15803d);border:3px solid #ffffff;box-shadow:0 6px 14px rgba(22,163,74,0.45);display:flex;align-items:center;justify-content:center;">
              <svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                <path d="M3 10.5L12 3l9 7.5"/>
                <path d="M5 9.5V19a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V9.5"/>
                <path d="M9 21v-6a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v6"/>
              </svg>
            </div>
            <span style="margin-top:3px;background:#ffffff;color:#15803d;border:1px solid #bbf7d0;font-size:9px;font-weight:800;letter-spacing:0.03em;padding:2px 7px;border-radius:9999px;box-shadow:0 2px 6px rgba(0,0,0,0.18);white-space:nowrap;">
              PEMBELI
            </span>
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });
      L.marker([safeCustomerLat, safeCustomerLng], { icon: customerIcon }).addTo(map);

      // 3. Pin Maskot Skuter Kurir ANTERiN Live
      const initialMotorLat = driverLat && Number(driverLat) !== 0 ? Number(driverLat) : startLat;
      const initialMotorLng = driverLng && Number(driverLng) !== 0 ? Number(driverLng) : startLng;
      prevLngRef.current = initialMotorLng;

      const initialFlip = endLng > initialMotorLng ? -1 : 1;

      const motorIcon = L.divIcon({
        className: 'anterin-motor-marker',
        html: `
          <div style="position:relative;width:54px;height:54px;transform:translate(-27px,-44px);display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;bottom:2px;width:34px;height:14px;border-radius:9999px;background:rgba(220,38,38,0.35);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
            <img
              src="/images/kurir-skuter.png"
              alt="Kurir ANTERiN"
              class="anterin-scooter-img"
              style="width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.38));transform:scaleX(${initialFlip});transition:transform 0.3s ease;"
            />
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      driverMarkerRef.current = L.marker([initialMotorLat, initialMotorLng], {
        icon: motorIcon,
        zIndexOffset: 1000,
      }).addTo(map);

      // 4. Rute Jalan (Utama: Geoapify Motorcycle, Cadangan: OSRM)
      let routeCoords: [number, number][] = [];

      if (apiKey) {
        try {
          const controller = new AbortController();
          const t = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(
            `https://api.geoapify.com/v1/routing?waypoints=${startLat},${startLng}|${endLat},${endLng}&mode=motorcycle&apiKey=${apiKey}`,
            { signal: controller.signal }
          );
          clearTimeout(t);

          if (res.ok) {
            const json = await res.json();
            const feature = json?.features?.[0];
            if (feature) {
              const distMeters = feature.properties?.distance || 0;
              const timeSec = feature.properties?.time || 0;
              setRouteInfo({
                distanceKm: (distMeters / 1000).toFixed(1),
                durationMin: Math.max(1, Math.round(timeSec / 60)),
              });

              const geom = feature.geometry;
              if (geom?.type === 'MultiLineString' && Array.isArray(geom.coordinates)) {
                routeCoords = geom.coordinates
                  .flat()
                  .map((c: [number, number]) => [c[1], c[0]]);
              } else if (geom?.type === 'LineString' && Array.isArray(geom.coordinates)) {
                routeCoords = geom.coordinates.map((c: [number, number]) => [c[1], c[0]]);
              }
            }
          }
        } catch {
          // Lanjut ke OSRM
        }
      }

      if (routeCoords.length === 0) {
        try {
          const controller = new AbortController();
          const t = setTimeout(() => controller.abort(), 5000);
          const osrmRes = await fetch(
            `https://router.project-osrm.org/route/v1/driving/${startLng},${startLat};${endLng},${endLat}?overview=full&geometries=geojson`,
            { signal: controller.signal }
          );
          clearTimeout(t);

          if (osrmRes.ok) {
            const osrmJson = await osrmRes.json();
            const route = osrmJson?.routes?.[0];
            if (route?.geometry?.coordinates?.length) {
              setRouteInfo({
                distanceKm: ((route.distance || 0) / 1000).toFixed(1),
                durationMin: Math.max(1, Math.round((route.duration || 0) / 60)),
              });
              routeCoords = route.geometry.coordinates.map((c: [number, number]) => [
                c[1],
                c[0],
              ]);
            }
          }
        } catch {
          // Fallback garis lurus
        }
      }

      if (routeCoords.length === 0) {
        routeCoords = [
          [startLat, startLng],
          [endLat, endLng],
        ];
      }

      if (cancelled || !mapRef.current) return;

      L.polyline(routeCoords, {
        color: '#ffffff',
        weight: 7,
        opacity: 0.85,
      }).addTo(map);

      const mainLine = L.polyline(routeCoords, {
        color: isGoingToMerchant ? '#dc2626' : '#16a34a',
        weight: 4.5,
        opacity: 0.95,
      }).addTo(map);

      const bounds = mainLine.getBounds();
      bounds.extend([safeMerchantLat, safeMerchantLng]);
      bounds.extend([safeCustomerLat, safeCustomerLng]);
      map.fitBounds(bounds, { padding: [45, 45] });

      setTimeout(() => {
        if (mapRef.current) {
          mapRef.current.invalidateSize();
        }
      }, 250);
    };

    void initMap();

    return () => {
      cancelled = true;
    };
}, [
    apiKey,
    merchantName,
    safeMerchantLat,
    safeMerchantLng,
    safeCustomerLat,
    safeCustomerLng,
    status,
    driverLat,
    driverLng,
  ]);

  // Geser maskot skuter & balik arah hadap kiri/kanan secara otomatis saat bergerak
  useEffect(() => {
    if (driverMarkerRef.current && driverLat && driverLng && Number(driverLat) !== 0) {
      const latNum = Number(driverLat);
      const lngNum = Number(driverLng);
      driverMarkerRef.current.setLatLng([latNum, lngNum]);

      if (prevLngRef.current !== null && prevLngRef.current !== lngNum) {
        const markerEl = driverMarkerRef.current.getElement?.();
        const imgEl = markerEl?.querySelector?.('.anterin-scooter-img') as HTMLElement | null;
        if (imgEl) {
          const movingRight = lngNum > prevLngRef.current;
          imgEl.style.transform = `scaleX(${movingRight ? -1 : 1})`;
        }
      }
      prevLngRef.current = lngNum;
    }
  }, [driverLat, driverLng]);

  useEffect(() => {
    return () => {
      if (mapRef.current) {
        try {
          mapRef.current.remove();
        } catch {
          // Aman
        }
        mapRef.current = null;
      }
    };
  }, []);

  const navMapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${endLat},${endLng}`;

  return (
    <div className="relative z-0 rounded-2xl overflow-hidden border border-zinc-200 bg-zinc-100">
      <style>{`
        .anterin-motor-marker {
          transition: transform 0.6s linear !important;
        }
      `}</style>

      <div className="bg-zinc-950 text-white px-3.5 py-2 text-[11px] font-bold flex items-center justify-between gap-2">
        <span className="flex items-center gap-1.5 truncate">
          <Navigation className="w-3.5 h-3.5 text-red-500 shrink-0" />
          <span className="truncate">
            {isGoingToMerchant ? 'Rute ke Resto' : 'Rute ke Pembeli'}
            {routeInfo ? `: ${routeInfo.distanceKm} km` : ''}
          </span>
        </span>

        <div className="flex items-center gap-2 shrink-0">
          {routeInfo && (
            <span className="flex items-center gap-1 text-emerald-400">
              <Clock className="w-3.5 h-3.5" /> ~{routeInfo.durationMin} mnt
            </span>
          )}
          <a
            href={navMapsUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-red-600 hover:bg-red-700 text-white text-[10px] font-extrabold transition"
          >
            <span>Maps</span>
            <ExternalLink className="w-2.5 h-2.5" />
          </a>
        </div>
      </div>

      {!hasExactCoords && (
        <div className="bg-amber-50 border-b border-amber-200 px-3 py-1.5 text-[10px] font-bold text-amber-800 flex items-center gap-1.5">
          <AlertCircle className="w-3.5 h-3.5 text-amber-600 shrink-0" />
          <span>Titik koordinat resto/pembeli belum disetel di database (menampilkan area sekitar).</span>
        </div>
      )}

      <div ref={containerRef} className="w-full h-56 z-0" />
    </div>
  );
}