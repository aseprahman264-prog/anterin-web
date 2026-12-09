/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useEffect, useRef } from 'react';

interface RealLeafletMapProps {
  merchantName: string;
  merchantLat: number;
  merchantLng: number;
  customerLat: number;
  customerLng: number;
  driverLat?: number | null;
  driverLng?: number | null;
  status: string;
  onRouteLoaded?: (coords: [number, number][], distanceKm?: number, durationMin?: number) => void;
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
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);
  const driverMarkerRef = useRef<any>(null);
  const prevLngRef = useRef<number | null>(null);
  const routeKeyRef = useRef<string>('');
  const onRouteLoadedRef = useRef(onRouteLoaded);
  const latestDriverPosRef = useRef<{ lat?: number | null; lng?: number | null }>({
    lat: driverLat,
    lng: driverLng,
  });

  useEffect(() => {
    onRouteLoadedRef.current = onRouteLoaded;
  }, [onRouteLoaded]);

  useEffect(() => {
    latestDriverPosRef.current = { lat: driverLat, lng: driverLng };
  }, [driverLat, driverLng]);

  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || '';

  useEffect(() => {
    let cancelled = false;
    if (!containerRef.current) return;

    const currentRouteKey = `${status}-${merchantLat},${merchantLng}-${customerLat},${customerLng}`;
    if (routeKeyRef.current === currentRouteKey && mapRef.current) return;
    routeKeyRef.current = currentRouteKey;

    const isGoingToMerchant = status === 'driver_assigned';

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
      }).setView([merchantLat, merchantLng], 15);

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
      L.marker([merchantLat, merchantLng], { icon: merchantIcon })
        .addTo(map)
        .bindPopup(`<b>${merchantName}</b><br/><small>Titik Penjemputan Toko</small>`);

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
      L.marker([customerLat, customerLng], { icon: customerIcon })
        .addTo(map)
        .bindPopup('<b>Lokasi Pengantaran Kamu</b>');

      // 3. Pin Maskot Skuter Kurir ANTERiN Live
      const initLat = latestDriverPosRef.current.lat;
      const initLng = latestDriverPosRef.current.lng;
      const showDriver =
        Boolean(initLat && initLng) &&
        ['driver_assigned', 'picked_up', 'delivering', 'completed'].includes(status);

      if (showDriver && initLat && initLng) {
        prevLngRef.current = initLng;
        const initialFlip = customerLng > initLng ? -1 : 1;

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

        driverMarkerRef.current = L.marker([initLat, initLng], {
          icon: motorIcon,
          zIndexOffset: 1000,
        })
          .addTo(map)
          .bindPopup('<b>Kurir ANTERiN</b><br/><small>Sedang dalam perjalanan</small>');
      }

      // 4. Rute Jalan (Utama: Geoapify Motorcycle, Cadangan: OSRM)
      let routeCoords: [number, number][] = [];
      let distKm: number | undefined;
      let durMin: number | undefined;

      if (apiKey) {
        try {
          const controller = new AbortController();
          const t = setTimeout(() => controller.abort(), 5000);
          const res = await fetch(
            `https://api.geoapify.com/v1/routing?waypoints=${merchantLat},${merchantLng}|${customerLat},${customerLng}&mode=motorcycle&apiKey=${apiKey}`,
            { signal: controller.signal }
          );
          clearTimeout(t);

          if (res.ok) {
            const json = await res.json();
            const feature = json?.features?.[0];
            if (feature) {
              distKm = Number(((feature.properties?.distance || 0) / 1000).toFixed(1));
              durMin = Math.max(1, Math.round((feature.properties?.time || 0) / 60));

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
            `https://router.project-osrm.org/route/v1/driving/${merchantLng},${merchantLat};${customerLng},${customerLat}?overview=full&geometries=geojson`,
            { signal: controller.signal }
          );
          clearTimeout(t);

          if (osrmRes.ok) {
            const osrmJson = await osrmRes.json();
            const route = osrmJson?.routes?.[0];
            if (route?.geometry?.coordinates?.length) {
              distKm = Number(((route.distance || 0) / 1000).toFixed(1));
              durMin = Math.max(1, Math.round((route.duration || 0) / 60));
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
          [merchantLat, merchantLng],
          [customerLat, customerLng],
        ];
      }

      if (cancelled || !mapRef.current) return;

      onRouteLoadedRef.current?.(routeCoords, distKm, durMin);

      L.polyline(routeCoords, {
        color: '#ffffff',
        weight: 7,
        opacity: 0.9,
      }).addTo(map);

      const mainLine = L.polyline(routeCoords, {
        color: isGoingToMerchant ? '#dc2626' : '#16a34a',
        weight: 4.5,
        opacity: 0.95,
      }).addTo(map);

      const bounds = mainLine.getBounds();
      bounds.extend([merchantLat, merchantLng]);
      bounds.extend([customerLat, customerLng]);
      if (showDriver && initLat && initLng) {
        bounds.extend([initLat, initLng]);
      }
      map.fitBounds(bounds, { padding: [48, 48] });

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
  }, [apiKey, merchantName, merchantLat, merchantLng, customerLat, customerLng, status]);

  // Geser maskot skuter & balik arah hadap kiri/kanan secara live
  useEffect(() => {
    const showDriver =
      Boolean(driverLat && driverLng) &&
      ['driver_assigned', 'picked_up', 'delivering', 'completed'].includes(status);

    if (!mapRef.current || !showDriver || !driverLat || !driverLng) return;

    const updateMarker = async () => {
      const L = (await import('leaflet')).default;
      if (!mapRef.current) return;

      if (!driverMarkerRef.current) {
        const initialFlip = customerLng > driverLng ? -1 : 1;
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

        driverMarkerRef.current = L.marker([driverLat, driverLng], {
          icon: motorIcon,
          zIndexOffset: 1000,
        }).addTo(mapRef.current);
      } else {
        driverMarkerRef.current.setLatLng([driverLat, driverLng]);

        if (prevLngRef.current !== null && prevLngRef.current !== driverLng) {
          const markerEl = driverMarkerRef.current.getElement?.();
          const imgEl = markerEl?.querySelector?.('.anterin-scooter-img') as HTMLElement | null;
          if (imgEl) {
            const movingRight = driverLng > prevLngRef.current;
            imgEl.style.transform = `scaleX(${movingRight ? -1 : 1})`;
          }
        }
      }

      prevLngRef.current = driverLng;
    };

    void updateMarker();
  }, [driverLat, driverLng, status, customerLng]);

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

  return (
    <div className="relative w-full h-full z-0">
      <style>{`
        .anterin-motor-marker {
          transition: transform 0.6s linear !important;
        }
      `}</style>
      <div ref={containerRef} className="w-full h-full z-0" />
    </div>
  );
}