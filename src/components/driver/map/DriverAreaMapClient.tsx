/* eslint-disable @typescript-eslint/no-explicit-any */
'use client';

import { useCallback, useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import { supabase } from '@/lib/supabase';
import AnterinLoader from '@/components/ui/AnterinLoader';
import {
  ArrowLeft,
  Navigation,
  MapPin,
  Store,
  RefreshCw,
  ExternalLink,
  Bike,
} from 'lucide-react';

export default function DriverAreaMapClient() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<any>(null);

  const [loading, setLoading] = useState(true);
  const [driverPos, setDriverPos] = useState<{ lat: number; lng: number }>({
    lat: -6.7885,
    lng: 106.6198,
  });
  const [merchants, setMerchants] = useState<any[]>([]);
  const [activeOrderCount, setActiveOrderCount] = useState(0);

  const apiKey = process.env.NEXT_PUBLIC_GEOAPIFY_API_KEY || '';

  const fetchMapData = useCallback(async () => {
    const {
      data: { user },
    } = await supabase.auth.getUser();

    const [merchantsRes, driverRes, activeOrdersRes] = await Promise.all([
      supabase
        .from('merchants')
        .select('id, store_name, address, latitude, longitude')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null),
      user
        ? supabase
            .from('drivers')
            .select('current_lat, current_lng')
            .eq('id', user.id)
            .maybeSingle()
        : Promise.resolve({ data: null }),
      user
        ? supabase
            .from('orders')
            .select('id', { count: 'exact', head: true })
            .eq('driver_id', user.id)
            .in('status', ['driver_assigned', 'picked_up', 'delivering'])
        : Promise.resolve({ count: 0 }),
    ]);

    if (driverRes.data?.current_lat && driverRes.data?.current_lng) {
      setDriverPos({
        lat: Number(driverRes.data.current_lat),
        lng: Number(driverRes.data.current_lng),
      });
    } else if (typeof navigator !== 'undefined' && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setDriverPos({
            lat: pos.coords.latitude,
            lng: pos.coords.longitude,
          });
        },
        () => {
          // Tetap pakai koordinat default area
        }
      );
    }

    setMerchants(merchantsRes.data || []);
    setActiveOrderCount(activeOrdersRes.count || 0);
    setLoading(false);
  }, []);

  useEffect(() => {
    let active = true;

    (async () => {
      if (active) {
        await fetchMapData();
      }
    })();

    return () => {
      active = false;
    };
  }, [fetchMapData]);

  const handleRefreshGps = () => {
    setLoading(true);
    void fetchMapData();
  };

  useEffect(() => {
    let cancelled = false;
    if (loading || !containerRef.current) return;

    const renderMap = async () => {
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
      }

      const map = L.map(containerRef.current, {
        zoomControl: true,
        attributionControl: false,
      }).setView([driverPos.lat, driverPos.lng], 15);

      mapRef.current = map;

      const tileUrl = apiKey
        ? `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${apiKey}`
        : 'https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png';

      L.tileLayer(tileUrl, { maxZoom: 19 }).addTo(map);

      // Pin Posisi Kurir
      const driverIcon = L.divIcon({
        className: '',
        html: `
          <div style="position:relative;width:54px;height:54px;transform:translate(-27px,-44px);display:flex;align-items:center;justify-content:center;">
            <span style="position:absolute;bottom:2px;width:34px;height:14px;border-radius:9999px;background:rgba(220,38,38,0.35);animation:ping 1.8s cubic-bezier(0,0,0.2,1) infinite;"></span>
            <img
              src="/images/kurir-skuter.png"
              alt="Posisi Kamu"
              style="width:52px;height:52px;object-fit:contain;filter:drop-shadow(0 4px 6px rgba(0,0,0,0.38));"
            />
          </div>
        `,
        iconSize: [0, 0],
        iconAnchor: [0, 0],
      });

      L.marker([driverPos.lat, driverPos.lng], {
        icon: driverIcon,
        zIndexOffset: 1000,
      })
        .addTo(map)
        .bindPopup('<b>Posisi Kamu Saat Ini</b>');

      // Pin Resto Mitra di Sekitar
      merchants.forEach((m) => {
        if (!m.latitude || !m.longitude) return;
        const storeIcon = L.divIcon({
          className: '',
          html: `
            <div style="display:flex;flex-direction:column;align-items:center;transform:translate(-50%,-50%);">
              <div style="width:32px;height:32px;border-radius:9999px;background:linear-gradient(135deg,#ef4444,#b91c1c);border:2.5px solid #ffffff;box-shadow:0 4px 10px rgba(220,38,38,0.4);display:flex;align-items:center;justify-content:center;">
                <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="#ffffff" stroke-width="2.3" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M3 9l2.4-4.8A2 2 0 0 1 7.2 3h9.6a2 2 0 0 1 1.8 1.2L21 9"/>
                  <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0"/>
                  <path d="M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"/>
                </svg>
              </div>
              <span style="margin-top:2px;background:#09090b;color:#ffffff;font-size:9px;font-weight:800;padding:1.5px 6px;border-radius:9999px;white-space:nowrap;">
                ${m.store_name}
              </span>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        L.marker([Number(m.latitude), Number(m.longitude)], { icon: storeIcon })
          .addTo(map)
          .bindPopup(`<b>${m.store_name}</b><br/><small>${m.address || ''}</small>`);
      });

      setTimeout(() => {
        if (mapRef.current) mapRef.current.invalidateSize();
      }, 200);
    };

    void renderMap();

    return () => {
      cancelled = true;
    };
  }, [loading, driverPos, merchants, apiKey]);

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
    <div className="min-h-screen bg-zinc-50 pb-24">
      <div className="max-w-2xl mx-auto px-4 pt-4 space-y-4">
        {/* Header Navigasi */}
        <div className="bg-white rounded-2xl px-4 py-3 shadow-2xs border border-zinc-200/85 flex items-center justify-between">
          <Link
            href="/driver"
            className="inline-flex items-center gap-1.5 text-xs font-extrabold text-zinc-800 hover:text-red-600 transition"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>

          <button
            type="button"
            onClick={handleRefreshGps}
            className="inline-flex items-center gap-1 px-2.5 py-1 rounded-xl bg-zinc-100 hover:bg-zinc-200 text-zinc-700 text-[11px] font-extrabold transition cursor-pointer"
          >
            <RefreshCw className="w-3 h-3" />
            <span>Perbarui GPS</span>
          </button>
        </div>

        {/* Kartu Peta Area */}
        <div className="bg-white rounded-3xl border border-zinc-200/85 shadow-2xs overflow-hidden">
          <div className="p-4 border-b border-zinc-100 flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <span className="w-8 h-8 rounded-xl bg-red-50 border border-red-200/80 text-red-600 flex items-center justify-center">
                <Navigation className="w-4 h-4" />
              </span>
              <div>
                <h1 className="text-sm font-extrabold text-zinc-950">Peta Area &amp; Resto Mitra</h1>
                <p className="text-[11px] text-zinc-500">
                  {merchants.length} resto aktif di sekitar titik operasionalmu
                </p>
              </div>
            </div>

            {activeOrderCount > 0 && (
              <Link
                href="/driver/active"
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-[11px] font-extrabold transition"
              >
                <Bike className="w-3.5 h-3.5" />
                <span>{activeOrderCount} Order Aktif</span>
              </Link>
            )}
          </div>

          {loading ? (
            <div className="py-16">
              <AnterinLoader transparent message="Memuat peta area kurir..." />
            </div>
          ) : (
            <div ref={containerRef} className="w-full h-80 z-0" />
          )}

          <div className="p-3.5 bg-zinc-50 border-t border-zinc-100 flex items-center justify-between text-[11px]">
            <span className="text-zinc-600 font-semibold flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-red-600" />
              Titik GPS: {driverPos.lat.toFixed(5)}, {driverPos.lng.toFixed(5)}
            </span>
            <a
              href={`https://www.google.com/maps?q=${driverPos.lat},${driverPos.lng}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1 text-red-600 font-extrabold hover:underline"
            >
              <span>Buka Google Maps</span>
              <ExternalLink className="w-3 h-3" />
            </a>
          </div>
        </div>

        {/* Daftar Resto Mitra Terdekat */}
        {merchants.length > 0 && (
          <div className="bg-white rounded-3xl p-4 border border-zinc-200/85 shadow-2xs space-y-2.5">
            <h2 className="text-xs font-extrabold uppercase tracking-wider text-zinc-500 flex items-center gap-1.5">
              <Store className="w-3.5 h-3.5 text-red-600" />
              <span>Titik Penjemputan Resto Mitra</span>
            </h2>
            <div className="space-y-2">
              {merchants.map((m) => (
                <div
                  key={m.id}
                  className="p-3 rounded-2xl bg-zinc-50 border border-zinc-200/70 flex items-center justify-between gap-2"
                >
                  <div className="min-w-0">
                    <p className="text-xs font-extrabold text-zinc-900 truncate">{m.store_name}</p>
                    <p className="text-[11px] text-zinc-500 truncate">{m.address}</p>
                  </div>
                  <a
                    href={`https://www.google.com/maps/dir/?api=1&destination=${m.latitude},${m.longitude}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-2.5 py-1.5 rounded-xl bg-white border border-zinc-200 hover:border-red-300 text-[11px] font-extrabold text-red-600 shrink-0 transition"
                  >
                    Rute
                  </a>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}