'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import {
  ArrowLeft,
  MapPin,
  LocateFixed,
  Globe,
  Loader2,
  X,
  Home,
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

export default function AnterinMapPickerModal({
  open,
  initialAddress = 'Kp. Cihamerang, Desa Cihamerang, Kec. Kabandungan, Kabupaten Sukabumi, Jawa Barat',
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
  const watchIdRef = useRef<number | null>(null);

  const [lat, setLat] = useState<number>(initialLat);
  const [lng, setLng] = useState<number>(initialLng);
  const [userGpsCoords, setUserGpsCoords] = useState<{
    lat: number;
    lng: number;
    accuracy: number;
  } | null>(null);

  const [placeTitle, setPlaceTitle] = useState<string>(
    initialAddress.split(',')[0].trim() || 'Cihamerang'
  );
  const [fullAddress, setFullAddress] = useState<string>(initialAddress);
  const [landmarkNote, setLandmarkNote] = useState<string>('');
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

  // Reverse Geocoding cepat via Geoapify (dengan fallback ke Nominatim)
  const lookupAddress = async (targetLat: number, targetLng: number) => {
    setLoadingAddress(true);
    try {
      const res = await fetch(
        `https://api.geoapify.com/v1/geocode/reverse?lat=${targetLat}&lon=${targetLng}&lang=id&format=json&apiKey=${GEOAPIFY_KEY}`
      );
      if (res.ok) {
        const data = await res.json();
        const first = data?.results?.[0];
        if (first?.formatted) {
          const shortName: string =
            first.name ||
            first.street ||
            first.village ||
            first.suburb ||
            first.formatted.split(',')[0].trim();
          setPlaceTitle(shortName);
          setFullAddress(first.formatted);
          setLoadingAddress(false);
          return;
        }
      }

      // Fallback otomatis ke Nominatim jika kuota Geoapify penuh
      const fallbackRes = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${targetLat}&lon=${targetLng}&zoom=18&accept-language=id`
      );
      const fallbackData = await fallbackRes.json();
      if (fallbackData?.display_name) {
        const display: string = fallbackData.display_name;
        const shortName: string =
          fallbackData.name ||
          fallbackData.address?.village ||
          fallbackData.address?.suburb ||
          fallbackData.address?.road ||
          display.split(',')[0].trim();
        setPlaceTitle(shortName);
        setFullAddress(display);
      }
    } catch {
      // Tetap gunakan alamat terakhir jika jaringan lambat
    } finally {
      setLoadingAddress(false);
    }
  };

  const renderUserBlueDot = async (targetLat: number, targetLng: number) => {
    if (!mapInstanceRef.current) return;
    const L = (await import('leaflet')).default;
    if (!mapInstanceRef.current) return;

    if (userBlueDotRef.current) {
      userBlueDotRef.current.setLatLng([targetLat, targetLng]);
    } else {
      userBlueDotRef.current = L.circleMarker([targetLat, targetLng], {
        radius: 7,
        fillColor: '#2563EB',
        color: '#FFFFFF',
        weight: 2.5,
        opacity: 1,
        fillOpacity: 1,
      }).addTo(mapInstanceRef.current);
    }
  };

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
        void lookupAddress(lockedLat, lockedLng);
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
          void renderUserBlueDot(latitude, longitude);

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
      }).setView([lat, lng], 16);

      // Ubin Peta Geoapify OSM Bright (Bersih & Modern)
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

      map.on('moveend', () => {
        const center = map.getCenter();
        setLat(center.lat);
        setLng(center.lng);
        void lookupAddress(center.lat, center.lng);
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
        // Abaikan jika dibatalkan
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
    : null;

  const formattedDistance =
    distanceFromGps !== null
      ? distanceFromGps < 1
        ? `${distanceFromGps.toFixed(2)}km`
        : `${distanceFromGps.toFixed(1)}km`
      : null;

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
              className="w-full text-xs sm:text-sm font-semibold text-[#1F1F1F] placeholder:text-zinc-400 focus:outline-none bg-transparent"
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
                className="text-zinc-500 hover:text-[#2ECC71] cursor-pointer shrink-0"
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

        {/* PIN MERAH DI TENGAH PETA */}
        <div className="absolute inset-0 z-[500] pointer-events-none flex items-center justify-center">
          <div className="-mt-10 flex flex-col items-center">
            <div className="relative flex items-center justify-center">
              <div className="w-11 h-11 rounded-full bg-[#E60023] border-4 border-white shadow-lg flex items-center justify-center">
                <div className="w-3 h-3 rounded-full bg-white" />
              </div>
              <div className="w-3 h-3 bg-[#E60023] rotate-45 -mt-2 border-r-2 border-b-2 border-white" />
            </div>
            <div className="w-3 h-1.5 rounded-full bg-black/25 blur-[1px] mt-1" />
          </div>
        </div>

        {/* BADGE AKURASI GPS REAL-TIME KIRI BAWAH */}
        <div className="absolute bottom-4 left-3.5 sm:left-6 z-[500] pointer-events-none flex items-center gap-1.5">
          <span className="px-2.5 py-1 rounded-full bg-white/95 backdrop-blur-xs border border-zinc-200/80 text-[10px] font-extrabold text-[#1F1F1F] shadow-2xs flex items-center gap-1.5">
            <span
              className={`w-2 h-2 rounded-full ${
                locatingGps
                  ? 'bg-amber-400 animate-ping'
                  : userGpsCoords
                  ? 'bg-[#2ECC71]'
                  : 'bg-zinc-400'
              }`}
            />
            <span>
              {locatingGps
                ? 'Mengunci satelit GPS...'
                : userGpsCoords
                ? `GPS Akurat ±${userGpsCoords.accuracy}m`
                : 'Peta ANTERiN'}
            </span>
          </span>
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

      {/* BOTTOM SHEET KONFIRMASI LOKASI & PATOKAN */}
      <div className="relative z-[1001] bg-white rounded-t-3xl shadow-[0_-8px_30px_rgba(0,0,0,0.08)] border-t border-zinc-200/80 px-4 sm:px-6 pt-3 pb-5">
        <div className="max-w-3xl mx-auto space-y-3.5">
          <div className="w-10 h-1 rounded-full bg-zinc-300 mx-auto" />

          <div className="flex items-start gap-3">
            <span className="w-8 h-8 rounded-full bg-emerald-50 border border-[#2ECC71]/30 text-[#2ECC71] flex items-center justify-center shrink-0 mt-0.5">
              <MapPin className="w-4 h-4 fill-[#2ECC71]/20" />
            </span>

            <div className="flex-1 min-w-0">
              <p className="text-sm sm:text-base font-extrabold text-[#1F1F1F] truncate">
                {loadingAddress ? 'Mencari titik lokasi...' : placeTitle}
              </p>
              <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 leading-relaxed line-clamp-2">
                {formattedDistance ? (
                  <>
                    <strong className="text-[#1F1F1F]">{formattedDistance}</strong> •{' '}
                  </>
                ) : null}
                {fullAddress}
              </p>
            </div>
          </div>

          {/* CATATAN PATOKAN RUMAH OPSIONAL */}
          <div className="flex items-center gap-2 px-3.5 py-2 rounded-xl bg-zinc-50 border border-zinc-200/80 focus-within:border-[#2ECC71] focus-within:bg-white transition">
            <Home className="w-4 h-4 text-zinc-400 shrink-0" />
            <input
              type="text"
              value={landmarkNote}
              onChange={(e) => setLandmarkNote(e.target.value)}
              placeholder="Tambah patokan rumah (opsional, misal: pagar hijau)"
              className="w-full text-xs font-medium text-[#1F1F1F] placeholder:text-zinc-400 focus:outline-none bg-transparent"
            />
          </div>

          <button
            type="button"
            disabled={loadingAddress}
            onClick={() => {
              const finalAddress = landmarkNote.trim()
                ? `${fullAddress} (Patokan: ${landmarkNote.trim()})`
                : fullAddress;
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