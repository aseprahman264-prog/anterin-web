'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { supabase } from '@/lib/supabase';
import {
  ArrowLeft,
  MapPin,
  LocateFixed,
  Globe,
  Loader2,
  X,
  Home,
  MoreVertical,
  Store,
} from 'lucide-react';

const GEOAPIFY_KEY =
  process.env.NEXT_PUBLIC_GEOAPIFY_KEY || '10387861481d44babe26d409f08ca75c';

interface AnterinMapPickerModalProps {
  open: boolean;
  initialAddress?: string;
  initialLat?: number;
  initialLng?: number;
  onClose: () => void;
  onConfirmLocation: (fullAddress: string, lat: number, lng: number) => void;
}

interface SearchPlaceItem {
  id: string;
  lat: number;
  lon: number;
  label: string;
  display_name: string;
}

interface NearbyPoiItem {
  id: string;
  title: string;
  subtitle: string;
  lat: number;
  lng: number;
  distanceKm: number;
  isMerchant?: boolean;
}

interface MerchantPinRow {
  id: string;
  store_name: string;
  address: string | null;
  latitude: number | null;
  longitude: number | null;
}

function calculateDistanceKm(
  lat1: number,
  lon1: number,
  lat2: number,
  lon2: number
): number {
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

function formatDistanceLabel(km: number): string {
  if (km < 0.03) return '0km';
  if (km < 1) return `${km.toFixed(2)}km`;
  return `${km.toFixed(1)}km`;
}

function escapeHtml(text: string): string {
  return text
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export default function AnterinMapPickerModal({
  open,
  initialAddress = 'Cihamerang, Kabandungan, Sukabumi, Jawa Barat',
  initialLat = -6.7745,
  initialLng = 106.6472,
  onClose,
  onConfirmLocation,
}: AnterinMapPickerModalProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const mapInstanceRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userBlueDotRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const userAccuracyCircleRef = useRef<any>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const merchantLayerRef = useRef<any>(null);
  const watchIdRef = useRef<number | null>(null);

  const [lat, setLat] = useState<number>(initialLat);
  const [lng, setLng] = useState<number>(initialLng);
  const [isDraggingMap, setIsDraggingMap] = useState(false);
  const [userGpsCoords, setUserGpsCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);

  const [placeTitle, setPlaceTitle] = useState<string>(
    initialAddress.split(',')[0].trim() || 'Cihamerang'
  );
  const [fullAddress, setFullAddress] = useState<string>(initialAddress);
  const [nearbyPois, setNearbyPois] = useState<NearbyPoiItem[]>([]);
  const [merchantList, setMerchantList] = useState<MerchantPinRow[]>([]);
  const [landmarkNote, setLandmarkNote] = useState<string>('');
  const [showLandmarkInput, setShowLandmarkInput] = useState(false);
  const [loadingAddress, setLoadingAddress] = useState(false);
  const [locatingGps, setLocatingGps] = useState(false);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<SearchPlaceItem[]>([]);
  const [searching, setSearching] = useState(false);

  useEffect(() => {
    let raf1 = 0;
    let raf2 = 0;
    let timer: ReturnType<typeof setTimeout> | undefined;

    if (open) {
      raf1 = window.requestAnimationFrame(() => {
        setRendered(true);
        raf2 = window.requestAnimationFrame(() => {
          setVisible(true);
        });
      });
    } else {
      raf1 = window.requestAnimationFrame(() => {
        setVisible(false);
      });
      timer = setTimeout(() => {
        setRendered(false);
      }, 320);
    }

    return () => {
      window.cancelAnimationFrame(raf1);
      window.cancelAnimationFrame(raf2);
      if (timer) clearTimeout(timer);
    };
  }, [open]);

  useEffect(() => {
    if (!rendered) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [rendered]);

  // Ambil titik toko UMKM terdaftar dari Supabase sesuai koordinat GPS aslinya
  useEffect(() => {
    if (!rendered) return;
    let active = true;

    const loadMerchants = async () => {
      const { data } = await supabase
        .from('merchants')
        .select('id, store_name, address, latitude, longitude')
        .not('latitude', 'is', null)
        .not('longitude', 'is', null)
        .limit(150);

      if (active && Array.isArray(data)) {
        const validMerchants = (data as MerchantPinRow[]).filter(
          (m) =>
            typeof m.latitude === 'number' &&
            typeof m.longitude === 'number' &&
            !Number.isNaN(m.latitude) &&
            !Number.isNaN(m.longitude) &&
            m.latitude !== 0 &&
            m.longitude !== 0
        );
        setMerchantList(validMerchants);
      }
    };

    void loadMerchants();
    return () => {
      active = false;
    };
  }, [rendered]);

  const stopGpsWatch = () => {
    if (
      typeof navigator !== 'undefined' &&
      navigator.geolocation &&
      watchIdRef.current !== null
    ) {
      navigator.geolocation.clearWatch(watchIdRef.current);
      watchIdRef.current = null;
    }
  };

  useEffect(() => {
    return () => stopGpsWatch();
  }, []);

  // Reverse Geocoding + POI & Toko Terdekat di Bawah Pin
  const lookupAddressAndNearbyPois = async (
    targetLat: number,
    targetLng: number,
    refGps: { lat: number; lng: number } | null = userGpsCoords,
    knownMerchants: MerchantPinRow[] = merchantList
  ) => {
    setLoadingAddress(true);
    try {
      const [revRes, placesRes] = await Promise.all([
        fetch(
          `https://api.geoapify.com/v1/geocode/reverse?lat=${targetLat}&lon=${targetLng}&lang=id&format=json&apiKey=${GEOAPIFY_KEY}`
        ),
        fetch(
          `https://api.geoapify.com/v2/places?categories=commercial,catering,service,education,healthcare,religion,public_transport&filter=circle:${targetLng},${targetLat},600&bias=proximity:${targetLng},${targetLat}&lang=id&limit=4&apiKey=${GEOAPIFY_KEY}`
        ),
      ]);

      let resolvedTitle = placeTitle;
      let resolvedFull = fullAddress;

      if (revRes.ok) {
        const revData = await revRes.json();
        const first = revData?.results?.[0];
        if (first?.formatted) {
          resolvedTitle =
            first.name ||
            first.street ||
            first.village ||
            first.suburb ||
            first.formatted.split(',')[0].trim();
          resolvedFull = first.formatted;
          setPlaceTitle(resolvedTitle);
          setFullAddress(resolvedFull);
        }
      } else {
        const fallbackRes = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${targetLat}&lon=${targetLng}&zoom=18&accept-language=id`
        );
        const fallbackData = await fallbackRes.json();
        if (fallbackData?.display_name) {
          resolvedFull = fallbackData.display_name;
          resolvedTitle =
            fallbackData.name ||
            fallbackData.address?.village ||
            fallbackData.address?.suburb ||
            fallbackData.address?.road ||
            resolvedFull.split(',')[0].trim();
          setPlaceTitle(resolvedTitle);
          setFullAddress(resolvedFull);
        }
      }

      const originLat = refGps ? refGps.lat : targetLat;
      const originLng = refGps ? refGps.lng : targetLng;

      // Toko UMKM terdaftar di sekitar titik pin
      const nearbyMerchants: NearbyPoiItem[] = knownMerchants
        .filter((m) => m.latitude !== null && m.longitude !== null)
        .filter(
          (m) =>
            calculateDistanceKm(
              targetLat,
              targetLng,
              Number(m.latitude),
              Number(m.longitude)
            ) <= 1.5
        )
        .sort(
          (a, b) =>
            calculateDistanceKm(
              targetLat,
              targetLng,
              Number(a.latitude),
              Number(a.longitude)
            ) -
            calculateDistanceKm(
              targetLat,
              targetLng,
              Number(b.latitude),
              Number(b.longitude)
            )
        )
        .slice(0, 2)
        .map((m) => {
          const mLat = Number(m.latitude);
          const mLng = Number(m.longitude);
          return {
            id: `merch-${m.id}`,
            title: m.store_name,
            subtitle: m.address || resolvedFull,
            lat: mLat,
            lng: mLng,
            distanceKm: calculateDistanceKm(originLat, originLng, mLat, mLng),
            isMerchant: true,
          };
        });

      // POI umum dari Geoapify Places
      const geoPois: NearbyPoiItem[] = [];
      if (placesRes.ok) {
        const placesData = await placesRes.json();
        if (Array.isArray(placesData?.features)) {
          // eslint-disable-next-line @typescript-eslint/no-explicit-any
          placesData.features.forEach((feat: any, idx: number) => {
            const props = feat?.properties;
            const coords = feat?.geometry?.coordinates;
            if (!props?.name || !Array.isArray(coords)) return;
            const pLng = Number(coords[0]);
            const pLat = Number(coords[1]);
            geoPois.push({
              id: props.place_id || `poi-${idx}`,
              title: props.name,
              subtitle: props.formatted || resolvedFull,
              lat: pLat,
              lng: pLng,
              distanceKm: calculateDistanceKm(originLat, originLng, pLat, pLng),
            });
          });
        }
      }

      const mergedPois = [...nearbyMerchants, ...geoPois]
        .filter(
          (item, index, self) =>
            item.title.toLowerCase() !== resolvedTitle.toLowerCase() &&
            index === self.findIndex((t) => t.title.toLowerCase() === item.title.toLowerCase())
        )
        .slice(0, 2);

      setNearbyPois(mergedPois);
    } catch {
      // Abaikan jika jaringan lambat
    } finally {
      setLoadingAddress(false);
    }
  };

  // Render Titik Biru User + Lingkaran Radius Akurasi GPS
  const renderUserBlueDotWithHalo = async (
    targetLat: number,
    targetLng: number,
    accuracyMeters: number
  ) => {
    if (!mapInstanceRef.current) return;
    const L = (await import('leaflet')).default;
    if (!mapInstanceRef.current) return;

    const clampedRadius = Math.min(Math.max(accuracyMeters, 18), 85);

    if (userAccuracyCircleRef.current) {
      userAccuracyCircleRef.current.setLatLng([targetLat, targetLng]);
      userAccuracyCircleRef.current.setRadius(clampedRadius);
    } else {
      userAccuracyCircleRef.current = L.circle([targetLat, targetLng], {
        radius: clampedRadius,
        color: '#2563EB',
        weight: 1.5,
        opacity: 0.3,
        fillColor: '#3B82F6',
        fillOpacity: 0.14,
        interactive: false,
      }).addTo(mapInstanceRef.current);
    }

    if (userBlueDotRef.current) {
      userBlueDotRef.current.setLatLng([targetLat, targetLng]);
    } else {
      userBlueDotRef.current = L.circleMarker([targetLat, targetLng], {
        radius: 7.5,
        fillColor: '#2563EB',
        color: '#FFFFFF',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 1,
      }).addTo(mapInstanceRef.current);
    }
  };

  // Render Ikon Toko UMKM Rapi (Storefront SVG + Label Nama Toko) Sesuai Titik GPS
  useEffect(() => {
    if (!mapInstanceRef.current || merchantList.length === 0) return;
    let cancelled = false;

    const drawMerchantPins = async () => {
      const L = (await import('leaflet')).default;
      if (cancelled || !mapInstanceRef.current) return;

      if (merchantLayerRef.current) {
        merchantLayerRef.current.clearLayers();
      } else {
        merchantLayerRef.current = L.layerGroup().addTo(mapInstanceRef.current);
      }

      merchantList.forEach((m) => {
        if (m.latitude === null || m.longitude === null) return;
        const mLat = Number(m.latitude);
        const mLng = Number(m.longitude);
        const safeName = escapeHtml(m.store_name);

        const storeIcon = L.divIcon({
          className: '',
          html: `
            <div style="display:inline-flex;align-items:center;gap:5px;transform:translate(-13px,-13px);cursor:pointer;white-space:nowrap;">
              <div style="width:26px;height:26px;border-radius:9999px;background:#2ECC71;border:2.5px solid #FFFFFF;box-shadow:0 3px 8px rgba(22,163,74,0.38);display:flex;align-items:center;justify-content:center;flex-shrink:0;">
                <svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="#FFFFFF" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round">
                  <path d="m2 7 4.41-4.41A2 2 0 0 1 7.83 2h8.34a2 2 0 0 1 1.42.59L22 7"/>
                  <path d="M4 12v8a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-8"/>
                  <path d="M15 22v-4a2 2 0 0 0-2-2h-2a2 2 0 0 0-2 2v4"/>
                  <path d="M2 7h20"/>
                </svg>
              </div>
              <span style="padding:2px 7px;border-radius:9999px;background:rgba(255,255,255,0.95);border:1px solid rgba(46,204,113,0.4);box-shadow:0 2px 6px rgba(0,0,0,0.1);font-size:11px;font-weight:800;color:#15803D;line-height:1.2;">
                ${safeName}
              </span>
            </div>
          `,
          iconSize: [0, 0],
          iconAnchor: [0, 0],
        });

        const marker = L.marker([mLat, mLng], { icon: storeIcon });
        marker.on('click', () => {
          setLat(mLat);
          setLng(mLng);
          setPlaceTitle(m.store_name);
          setFullAddress(m.address || `${m.store_name}, Kabandungan, Sukabumi`);
          if (mapInstanceRef.current) {
            mapInstanceRef.current.flyTo([mLat, mLng], 18, { duration: 0.65 });
          }
        });
        marker.addTo(merchantLayerRef.current);
      });
    };

    void drawMerchantPins();
    return () => {
      cancelled = true;
    };
  }, [merchantList]);

  const lockHighAccuracyGps = (flyMap = true) => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) return;

    stopGpsWatch();
    setLocatingGps(true);

    let bestAccuracy = Infinity;
    let lockedLat = lat;
    let lockedLng = lng;

    const finalizeLock = () => {
      stopGpsWatch();
      setLocatingGps(false);
      if (bestAccuracy < Infinity) {
        const gpsSnapshot = {
          lat: lockedLat,
          lng: lockedLng,
          accuracy: Math.round(bestAccuracy),
        };
        void lookupAddressAndNearbyPois(lockedLat, lockedLng, gpsSnapshot);
      }
    };

    const safetyTimeout = setTimeout(finalizeLock, 6000);

    watchIdRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (accuracy <= bestAccuracy) {
          bestAccuracy = accuracy;
          lockedLat = latitude;
          lockedLng = longitude;

          setUserGpsCoords({
            lat: latitude,
            lng: longitude,
            accuracy: Math.round(accuracy),
          });
          setLat(latitude);
          setLng(longitude);
          void renderUserBlueDotWithHalo(latitude, longitude, accuracy);

          if (flyMap && mapInstanceRef.current) {
            mapInstanceRef.current.flyTo([latitude, longitude], 17, {
              duration: 0.75,
            });
          }
        }

        if (accuracy <= 18) {
          clearTimeout(safetyTimeout);
          finalizeLock();
        }
      },
      () => {
        clearTimeout(safetyTimeout);
        setLocatingGps(false);
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 6500,
      }
    );
  };

  useEffect(() => {
    if (!rendered) return;
    let isMounted = true;

    const initMap = async () => {
      if (!mapContainerRef.current || mapInstanceRef.current) return;

      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L = (await import('leaflet')).default;
      if (!isMounted || !mapContainerRef.current) return;

      const map = L.map(mapContainerRef.current, {
        zoomControl: false,
        attributionControl: false,
      }).setView([lat, lng], 17);

      const tileLayer = L.tileLayer(
        `https://maps.geoapify.com/v1/tile/osm-bright/{z}/{x}/{y}.png?apiKey=${GEOAPIFY_KEY}`,
        { maxZoom: 20 }
      );

      tileLayer.on('tileerror', () => {
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          maxZoom: 19,
        }).addTo(map);
      });

      tileLayer.addTo(map);

      map.on('movestart', () => {
        setIsDraggingMap(true);
      });

      map.on('moveend', () => {
        setIsDraggingMap(false);
        const center = map.getCenter();
        setLat(center.lat);
        setLng(center.lng);
        void lookupAddressAndNearbyPois(center.lat, center.lng);
      });

      mapInstanceRef.current = map;

      setTimeout(() => {
        map.invalidateSize();
        lockHighAccuracyGps(true);
      }, 220);
    };

    void initMap();

    return () => {
      isMounted = false;
      stopGpsWatch();
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
        userBlueDotRef.current = null;
        userAccuracyCircleRef.current = null;
        merchantLayerRef.current = null;
      }
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rendered]);

  // Autocomplete Pencarian Alamat di Atas Peta (Geoapify)
  useEffect(() => {
    const trimmed = searchQuery.trim();
    if (trimmed.length < 3) return;

    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setSearching(true);
      try {
        const res = await fetch(
          `https://api.geoapify.com/v1/geocode/autocomplete?text=${encodeURIComponent(
            trimmed
          )}&filter=countrycode:id&bias=proximity:${lng},${lat}&lang=id&limit=5&format=json&apiKey=${GEOAPIFY_KEY}`,
          { signal: controller.signal }
        );
        if (res.ok) {
          const data = await res.json();
          if (Array.isArray(data?.results)) {
            setSearchResults(
              // eslint-disable-next-line @typescript-eslint/no-explicit-any
              data.results.map((item: any, idx: number) => ({
                id: item.place_id || `geo-${idx}-${Date.now()}`,
                lat: Number(item.lat),
                lon: Number(item.lon),
                label:
                  item.name ||
                  item.street ||
                  item.village ||
                  String(item.formatted || '').split(',')[0].trim(),
                display_name: item.formatted || '',
              }))
            );
            setSearching(false);
            return;
          }
        }
      } catch {
        // Abaikan
      } finally {
        setSearching(false);
      }
    }, 320);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [searchQuery, lat, lng]);

  const handleSearchInput = (val: string) => {
    setSearchQuery(val);
    if (val.trim().length < 3) {
      setSearchResults([]);
      setSearching(false);
    }
  };

  const handleSmoothClose = () => {
    stopGpsWatch();
    setVisible(false);
    setTimeout(() => {
      onClose();
    }, 280);
  };

  if (!rendered || typeof document === 'undefined') return null;

  const distanceFromGps = userGpsCoords
    ? calculateDistanceKm(userGpsCoords.lat, userGpsCoords.lng, lat, lng)
    : 0;

  const formattedMainDistance = formatDistanceLabel(distanceFromGps);

  return createPortal(
    <div
      style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
      className={`fixed inset-0 z-[10000] bg-zinc-100 flex flex-col will-change-transform transition-all duration-300 ${
        visible
          ? 'translate-y-0 opacity-100'
          : 'translate-y-6 opacity-0 pointer-events-none'
      }`}
    >
      {/* TOP BAR MELAYANG DI ATAS PETA */}
      <div className="absolute top-3 inset-x-3.5 sm:top-4 sm:inset-x-6 z-[1001] pointer-events-none">
        <div className="max-w-3xl mx-auto flex items-center gap-2 pointer-events-auto">
          <button
            type="button"
            onClick={handleSmoothClose}
            aria-label="Kembali"
            className="w-10 h-10 rounded-full bg-white hover:bg-zinc-50 active:scale-90 text-[#1F1F1F] shadow-md border border-zinc-200/80 flex items-center justify-center shrink-0 cursor-pointer transition"
          >
            <ArrowLeft className="w-5 h-5" />
          </button>

          <div className="flex-1 flex items-center gap-2.5 px-3.5 py-2.5 rounded-full bg-white shadow-md border border-zinc-200/80 focus-within:border-[#2ECC71] transition">
            <MapPin className="w-4 h-4 text-[#E60023] fill-[#E60023]/20 shrink-0" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => handleSearchInput(e.target.value)}
              placeholder="ANTERiN ke..."
              className="w-full text-xs sm:text-sm font-semibold text-[#1F1F1F] placeholder:text-zinc-500 focus:outline-none bg-transparent"
            />
            {searching ? (
              <Loader2 className="w-4 h-4 text-[#2ECC71] animate-spin shrink-0" />
            ) : searchQuery ? (
              <button
                type="button"
                onClick={() => handleSearchInput('')}
                className="text-zinc-400 hover:text-[#E60023] cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            ) : (
              <button
                type="button"
                onClick={() => lockHighAccuracyGps(true)}
                title="Kunci ulang GPS akurat"
                className="text-zinc-600 hover:text-[#2ECC71] cursor-pointer shrink-0"
              >
                <Globe className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* DROPDOWN HASIL PENCARIAN DI ATAS PETA */}
        {searchResults.length > 0 && (
          <div className="max-w-3xl mx-auto mt-2 bg-white rounded-2xl shadow-lg border border-zinc-200/90 divide-y divide-zinc-100 overflow-hidden pointer-events-auto">
            {searchResults.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setLat(item.lat);
                  setLng(item.lon);
                  setPlaceTitle(item.label);
                  setFullAddress(item.display_name);
                  setSearchResults([]);
                  setSearchQuery('');
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.flyTo([item.lat, item.lon], 17, {
                      duration: 0.8,
                    });
                  }
                }}
                className="w-full px-4 py-3 flex items-start gap-2.5 text-left hover:bg-zinc-50 transition cursor-pointer"
              >
                <MapPin className="w-4 h-4 text-[#E60023] shrink-0 mt-0.5" />
                <div className="min-w-0 flex-1">
                  <p className="text-xs font-extrabold text-[#1F1F1F] truncate">{item.label}</p>
                  <p className="text-[11px] text-zinc-500 line-clamp-1">{item.display_name}</p>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>

      {/* KANVAS PETA INTERAKTIF LAYAR PENUH */}
      <div className="relative flex-1 w-full h-full">
        <div ref={mapContainerRef} className="w-full h-full z-0" />

        {/* PIN TUJUAN TEARDROP RAPI DI TENGAH PETA */}
        <div className="absolute inset-0 z-[500] pointer-events-none flex items-center justify-center">
          <div
            className={`-mt-11 flex flex-col items-center transition-transform duration-150 ${
              isDraggingMap ? '-translate-y-2.5 scale-105' : 'translate-y-0 scale-100'
            }`}
          >
            <svg
              width="42"
              height="50"
              viewBox="0 0 42 50"
              fill="none"
              xmlns="http://www.w3.org/2000/svg"
              className="drop-shadow-[0_6px_10px_rgba(230,0,35,0.35)]"
            >
              <path
                d="M21 2C10.5066 2 2 10.5066 2 21C2 33.75 21 47 21 47C21 47 40 33.75 40 21C40 10.5066 31.4934 2 21 2Z"
                fill="#E60023"
                stroke="#FFFFFF"
                strokeWidth="3"
              />
              <circle cx="21" cy="20" r="6.5" fill="#FFFFFF" />
            </svg>
            <div className="w-2 h-1 rounded-full bg-black/25 blur-[0.5px] -mt-0.5" />
          </div>
        </div>

        {/* TOMBOL BULAT GPS KANAN BAWAH */}
        <button
          type="button"
          onClick={() => lockHighAccuracyGps(true)}
          title="Kunci Lokasi GPS Saya"
          className="absolute bottom-4 right-3.5 sm:right-6 z-[500] w-11 h-11 rounded-full bg-white hover:bg-emerald-50 active:scale-90 text-[#1F1F1F] hover:text-[#2ECC71] shadow-md border border-zinc-200/90 flex items-center justify-center cursor-pointer transition"
        >
          {locatingGps ? (
            <Loader2 className="w-5 h-5 text-[#2ECC71] animate-spin" />
          ) : (
            <LocateFixed className="w-5 h-5" />
          )}
        </button>
      </div>

      {/* BOTTOM SHEET KONFIRMASI LOKASI & TOKO / POI TERDEKAT */}
      <div className="relative z-[1001] bg-white rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)] border-t border-zinc-200/80 px-4 sm:px-6 pt-2.5 pb-5">
        <div className="max-w-3xl mx-auto space-y-2.5">
          <div className="w-10 h-1 rounded-full bg-zinc-300 mx-auto" />

          <div className="divide-y divide-zinc-100">
            {/* Titik Utama Pin */}
            <div className="py-2 flex items-start justify-between gap-2.5">
              <div className="flex items-start gap-3 min-w-0 flex-1">
                <span className="w-8 h-8 rounded-full bg-[#FFF5F6] border border-[#E60023]/25 text-[#E60023] flex items-center justify-center shrink-0 mt-0.5">
                  <MapPin className="w-4 h-4 fill-[#E60023]/20" />
                </span>

                <div className="min-w-0 flex-1">
                  <p className="text-sm font-extrabold text-[#1F1F1F] truncate">
                    {loadingAddress ? 'Mencari titik lokasi...' : placeTitle}
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 line-clamp-1">
                    <strong className="text-[#1F1F1F]">{formattedMainDistance}</strong> •{' '}
                    {fullAddress}
                  </p>
                </div>
              </div>

              <button
                type="button"
                onClick={() => setShowLandmarkInput((prev) => !prev)}
                title="Tambah patokan rumah"
                className="w-7 h-7 rounded-full hover:bg-zinc-100 text-zinc-500 flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <MoreVertical className="w-4 h-4" />
              </button>
            </div>

            {/* Daftar Toko UMKM Terdaftar & POI Terdekat */}
            {nearbyPois.map((poi) => (
              <button
                key={poi.id}
                type="button"
                onClick={() => {
                  setLat(poi.lat);
                  setLng(poi.lng);
                  setPlaceTitle(poi.title);
                  setFullAddress(poi.subtitle);
                  if (mapInstanceRef.current) {
                    mapInstanceRef.current.flyTo([poi.lat, poi.lng], 18, {
                      duration: 0.65,
                    });
                  }
                }}
                className="w-full py-2.5 flex items-start justify-between gap-2.5 text-left hover:bg-zinc-50/80 transition cursor-pointer"
              >
                <div className="flex items-start gap-3 min-w-0 flex-1">
                  {poi.isMerchant ? (
                    <span className="w-8 h-8 rounded-full bg-emerald-50 border border-[#2ECC71]/30 text-[#2ECC71] flex items-center justify-center shrink-0 mt-0.5">
                      <Store className="w-4 h-4" />
                    </span>
                  ) : (
                    <span className="w-8 h-8 rounded-full bg-zinc-100 text-zinc-600 flex items-center justify-center shrink-0 mt-0.5">
                      <MapPin className="w-4 h-4" />
                    </span>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                        {poi.title}
                      </p>
                      {poi.isMerchant && (
                        <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[9px] font-extrabold shrink-0">
                          Toko ANTERiN
                        </span>
                      )}
                    </div>
                    <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-1">
                      <strong className="text-zinc-700">
                        {formatDistanceLabel(poi.distanceKm)}
                      </strong>{' '}
                      • {poi.subtitle}
                    </p>
                  </div>
                </div>
                <MoreVertical className="w-4 h-4 text-zinc-400 shrink-0 mt-1" />
              </button>
            ))}
          </div>

          {(showLandmarkInput || landmarkNote.trim().length > 0) && (
            <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80 focus-within:border-[#2ECC71] focus-within:bg-white transition">
              <Home className="w-4 h-4 text-zinc-400 shrink-0" />
              <input
                type="text"
                value={landmarkNote}
                onChange={(e) => setLandmarkNote(e.target.value)}
                placeholder="Tambah patokan rumah (misal: pagar hijau / depan musala)"
                className="w-full text-xs font-medium text-[#1F1F1F] placeholder:text-zinc-400 focus:outline-none bg-transparent"
              />
            </div>
          )}

          <button
            type="button"
            disabled={loadingAddress}
            onClick={() => {
              const baseLabel =
                placeTitle && !fullAddress.toLowerCase().startsWith(placeTitle.toLowerCase())
                  ? `${placeTitle}, ${fullAddress}`
                  : fullAddress;
              const finalAddress = landmarkNote.trim()
                ? `${baseLabel} (Patokan: ${landmarkNote.trim()})`
                : baseLabel;
              onConfirmLocation(finalAddress, lat, lng);
              handleSmoothClose();
            }}
            className="w-full py-3.5 rounded-full bg-[#2ECC71] hover:bg-[#27ae60] active:scale-[0.99] disabled:opacity-60 text-white font-extrabold text-sm shadow-md shadow-[#2ECC71]/25 transition cursor-pointer"
          >
            Pilih Lokasi Ini
          </button>
        </div>
      </div>
    </div>,
    document.body
  );
}