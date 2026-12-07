'use client';

import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import AnterinMapPickerModal from '@/components/customer/home/AnterinMapPickerModal';
import {
  ArrowLeft,
  MapPin,
  LocateFixed,
  Globe,
  ChevronRight,
  Bookmark,
  Clock,
  Check,
  Loader2,
  X,
  HelpCircle,
} from 'lucide-react';

export interface SavedAddressItem {
  id: string;
  label: string;
  fullAddress: string;
  lat?: number;
  lng?: number;
}

interface AddressPickerModalProps {
  open: boolean;
  currentAddress: string;
  savedAddresses?: SavedAddressItem[];
  onClose: () => void;
  onSelectAddress: (fullAddress: string, coords?: { lat: number; lng: number }) => void;
}

interface NominatimResult {
  place_id: number;
  lat: string;
  lon: string;
  name?: string;
  display_name: string;
}

function getInitialRecentAddresses(): SavedAddressItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem('anterin_recent_addresses');
    if (raw) {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) return parsed;
    }
  } catch {
    // Abaikan jika localStorage tidak tersedia
  }
  return [];
}

export default function AddressPickerModal({
  open,
  currentAddress,
  savedAddresses = [],
  onClose,
  onSelectAddress,
}: AddressPickerModalProps) {
  const [rendered, setRendered] = useState(open);
  const [visible, setVisible] = useState(false);
  const [showMapPicker, setShowMapPicker] = useState(false);
  const gpsWatchRef = useRef<number | null>(null);

  const [query, setQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'recent' | 'suggested' | 'saved'>('recent');
  const [detectingGps, setDetectingGps] = useState(false);
  const [gpsAddress, setGpsAddress] = useState<string | null>(null);
  const [gpsCoords, setGpsCoords] = useState<{ lat: number; lng: number } | undefined>(
    undefined
  );
  const [recentList, setRecentList] = useState<SavedAddressItem[]>(getInitialRecentAddresses);

  const [searchResults, setSearchResults] = useState<SavedAddressItem[]>([]);
  const [searchingPlaces, setSearchingPlaces] = useState(false);
  const [nearbyPlaces, setNearbyPlaces] = useState<SavedAddressItem[]>([]);
  const [loadingNearby, setLoadingNearby] = useState(false);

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

  useEffect(() => {
    return () => {
      if (
        typeof navigator !== 'undefined' &&
        navigator.geolocation &&
        gpsWatchRef.current !== null
      ) {
        navigator.geolocation.clearWatch(gpsWatchRef.current);
      }
    };
  }, []);

  useEffect(() => {
    if (!open || activeTab !== 'suggested' || nearbyPlaces.length > 0) return;

    const controller = new AbortController();
    const areaHint =
      (gpsAddress || currentAddress || 'Kabandungan Sukabumi')
        .split(',')
        .slice(0, 2)
        .join(' ')
        .trim() || 'Kabandungan Sukabumi';

    const fetchNearby = async () => {
      setLoadingNearby(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            areaHint
          )}&countrycodes=id&limit=6&accept-language=id`,
          { signal: controller.signal }
        );
        const data: NominatimResult[] = await res.json();
        if (Array.isArray(data)) {
          setNearbyPlaces(
            data.map((item) => ({
              id: `osm-near-${item.place_id}`,
              label: item.name || item.display_name.split(',')[0].trim(),
              fullAddress: item.display_name,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
            }))
          );
        }
      } catch {
        // Abaikan
      } finally {
        setLoadingNearby(false);
      }
    };

    void fetchNearby();
    return () => controller.abort();
  }, [open, activeTab, currentAddress, gpsAddress, nearbyPlaces.length]);

  useEffect(() => {
    const trimmed = query.trim();
    if (trimmed.length < 3) return;

    const controller = new AbortController();
    const debounce = setTimeout(async () => {
      setSearchingPlaces(true);
      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/search?format=jsonv2&q=${encodeURIComponent(
            trimmed
          )}&countrycodes=id&limit=7&accept-language=id`,
          { signal: controller.signal }
        );
        const data: NominatimResult[] = await res.json();
        if (Array.isArray(data)) {
          setSearchResults(
            data.map((item) => ({
              id: `osm-search-${item.place_id}`,
              label: item.name || item.display_name.split(',')[0].trim(),
              fullAddress: item.display_name,
              lat: parseFloat(item.lat),
              lng: parseFloat(item.lon),
            }))
          );
        }
      } catch {
        // Abaikan
      } finally {
        setSearchingPlaces(false);
      }
    }, 400);

    return () => {
      clearTimeout(debounce);
      controller.abort();
    };
  }, [query]);

  const handleQueryChange = (value: string) => {
    setQuery(value);
    if (value.trim().length < 3) {
      setSearchResults([]);
      setSearchingPlaces(false);
    }
  };

  const handleSmoothClose = () => {
    setVisible(false);
    setTimeout(() => {
      onClose();
    }, 280);
  };

  const handleChoose = (
    fullAddress: string,
    customLabel?: string,
    coords?: { lat: number; lng: number }
  ) => {
    const cleanAddr = fullAddress.trim();
    if (!cleanAddr) return;

    const shortLabel = customLabel || cleanAddr.split(',')[0].trim();
    const updatedRecent: SavedAddressItem[] = [
      {
        id: `rec-${Date.now()}`,
        label: shortLabel,
        fullAddress: cleanAddr,
        lat: coords?.lat,
        lng: coords?.lng,
      },
      ...recentList.filter((item) => item.fullAddress !== cleanAddr),
    ].slice(0, 5);

    setRecentList(updatedRecent);
    try {
      window.localStorage.setItem('anterin_recent_addresses', JSON.stringify(updatedRecent));
    } catch {
      // Abaikan
    }

    onSelectAddress(cleanAddr, coords);
    handleSmoothClose();
  };

  // Deteksi lokasi saat ini menggunakan watchPosition presisi tinggi
  const handleDetectCurrentLocation = () => {
    if (typeof navigator === 'undefined' || !navigator.geolocation) {
      handleChoose(
        gpsAddress ||
          currentAddress ||
          'Cihamerang, Kabandungan, Kabupaten Sukabumi, Jawa Barat'
      );
      return;
    }

    if (gpsWatchRef.current !== null) {
      navigator.geolocation.clearWatch(gpsWatchRef.current);
      gpsWatchRef.current = null;
    }

    setDetectingGps(true);
    let bestAccuracy = Infinity;
    let bestLat = -6.7745;
    let bestLng = 106.6472;

    const finishDetection = async () => {
      if (gpsWatchRef.current !== null) {
        navigator.geolocation.clearWatch(gpsWatchRef.current);
        gpsWatchRef.current = null;
      }

      if (bestAccuracy === Infinity) {
        setDetectingGps(false);
        handleChoose(
          currentAddress || 'Cihamerang, Kabandungan, Kabupaten Sukabumi, Jawa Barat'
        );
        return;
      }

      try {
        const res = await fetch(
          `https://nominatim.openstreetmap.org/reverse?format=jsonv2&lat=${bestLat}&lon=${bestLng}&zoom=18&accept-language=id`
        );
        const data = await res.json();
        const detected =
          data?.display_name ||
          `Koordinat (${bestLat.toFixed(5)}, ${bestLng.toFixed(5)})`;
        const resolvedCoords = { lat: bestLat, lng: bestLng };
        setGpsAddress(detected);
        setGpsCoords(resolvedCoords);
        handleChoose(detected, detected.split(',')[0], resolvedCoords);
      } catch {
        handleChoose(
          currentAddress || 'Cihamerang, Kabandungan, Kabupaten Sukabumi, Jawa Barat',
          undefined,
          { lat: bestLat, lng: bestLng }
        );
      } finally {
        setDetectingGps(false);
      }
    };

    const lockTimer = setTimeout(() => {
      void finishDetection();
    }, 4500);

    gpsWatchRef.current = navigator.geolocation.watchPosition(
      (pos) => {
        const { latitude, longitude, accuracy } = pos.coords;
        if (accuracy <= bestAccuracy) {
          bestAccuracy = accuracy;
          bestLat = latitude;
          bestLng = longitude;
        }
        if (accuracy <= 18) {
          clearTimeout(lockTimer);
          void finishDetection();
        }
      },
      () => {
        clearTimeout(lockTimer);
        void finishDetection();
      },
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 5500,
      }
    );
  };

  if (!rendered || typeof document === 'undefined') return null;

  const displayedGpsText =
    gpsAddress ||
    currentAddress ||
    'Cihamerang, Kabandungan, Sukabumi, Jawa Barat';

  const isSearching = query.trim().length >= 3;
  const activeList = isSearching
    ? searchResults
    : activeTab === 'recent'
    ? recentList
    : activeTab === 'suggested'
    ? nearbyPlaces
    : savedAddresses;

  return (
    <>
      {createPortal(
        <div
          style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
          className={`fixed inset-0 z-[9999] bg-white flex flex-col will-change-transform transition-all duration-300 ${
            visible
              ? 'translate-y-0 opacity-100'
              : 'translate-y-7 opacity-0 pointer-events-none'
          }`}
        >
          {/* HEADER "← 📍 [ ANTERiN ke ... ]" */}
          <div className="sticky top-0 z-10 bg-white pt-3 pb-2.5 px-3.5 sm:px-6 border-b border-zinc-100">
            <div className="max-w-3xl mx-auto flex items-center gap-2">
              <button
                type="button"
                onClick={handleSmoothClose}
                aria-label="Kembali"
                className="w-9 h-9 rounded-full hover:bg-zinc-100 active:scale-90 text-[#1F1F1F] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <ArrowLeft className="w-5 h-5" />
              </button>

              <MapPin className="w-5 h-5 text-[#E60023] fill-[#E60023]/15 shrink-0" />

              <div className="flex-1 flex items-center gap-2 px-3.5 py-2 rounded-xl border-2 border-[#2ECC71] bg-white focus-within:ring-2 focus-within:ring-[#2ECC71]/20 transition">
                <input
                  type="text"
                  value={query}
                  onChange={(e) => handleQueryChange(e.target.value)}
                  placeholder="ANTERiN ke..."
                  className="w-full text-xs sm:text-sm font-semibold text-[#1F1F1F] placeholder:text-zinc-400 focus:outline-none bg-transparent"
                />
                {searchingPlaces ? (
                  <Loader2 className="w-4 h-4 text-[#2ECC71] animate-spin shrink-0" />
                ) : query ? (
                  <button
                    type="button"
                    onClick={() => handleQueryChange('')}
                    className="text-zinc-400 hover:text-[#E60023] cursor-pointer transition"
                  >
                    <X className="w-4 h-4" />
                  </button>
                ) : null}
              </div>

              <button
                type="button"
                onClick={handleDetectCurrentLocation}
                title="Deteksi lokasi GPS akurat"
                className="w-9 h-9 rounded-full hover:bg-emerald-50 active:scale-90 text-[#1F1F1F] hover:text-[#2ECC71] flex items-center justify-center shrink-0 cursor-pointer transition"
              >
                <Globe className="w-5 h-5" />
              </button>
            </div>

            {/* 3 TAB PILL */}
            <div className="max-w-3xl mx-auto flex items-center gap-2 mt-3 px-1">
              {[
                { id: 'recent' as const, label: 'Terakhir', Icon: Clock },
                { id: 'suggested' as const, label: 'Disarankan', Icon: MapPin },
                { id: 'saved' as const, label: 'Tersimpan', Icon: Bookmark },
              ].map((tab) => {
                const active = activeTab === tab.id;
                const TabIcon = tab.Icon;
                return (
                  <button
                    key={tab.id}
                    type="button"
                    onClick={() => {
                      handleQueryChange('');
                      setActiveTab(tab.id);
                    }}
                    className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-extrabold transition-all duration-200 cursor-pointer ${
                      active
                        ? 'bg-emerald-50 text-emerald-700 border border-[#2ECC71]/35 shadow-2xs scale-[1.02]'
                        : 'bg-transparent text-zinc-500 border border-transparent hover:bg-zinc-100 hover:text-[#1F1F1F]'
                    }`}
                  >
                    <TabIcon
                      className={`w-3.5 h-3.5 ${
                        active
                          ? tab.id === 'saved'
                            ? 'text-[#E60023]'
                            : 'text-[#2ECC71]'
                          : 'text-zinc-400'
                      }`}
                    />
                    <span>{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* KONTEN DAFTAR ALAMAT */}
          <div className="no-scrollbar flex-1 overflow-y-auto pb-24">
            <div className="max-w-3xl mx-auto px-4 sm:px-6 divide-y divide-zinc-100">
              <button
                type="button"
                onClick={handleDetectCurrentLocation}
                disabled={detectingGps}
                className="w-full py-4 flex items-start gap-3 text-left hover:bg-zinc-50/80 active:bg-zinc-100/70 transition cursor-pointer"
              >
                <span className="w-7 h-7 rounded-full bg-emerald-50 text-[#2ECC71] flex items-center justify-center shrink-0 mt-0.5">
                  {detectingGps ? (
                    <Loader2 className="w-4 h-4 animate-spin" />
                  ) : (
                    <LocateFixed className="w-4 h-4" />
                  )}
                </span>

                <div className="flex-1 min-w-0">
                  <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F]">
                    {detectingGps ? 'Mengunci titik GPS akurat...' : 'Lokasi saat ini'}
                  </p>
                  <p className="text-[11px] sm:text-xs text-zinc-500 mt-0.5 leading-relaxed line-clamp-2">
                    {displayedGpsText}
                  </p>
                </div>
              </button>

              {!isSearching && activeTab === 'suggested' && loadingNearby && (
                <div className="py-5 flex items-center gap-2.5 text-xs text-zinc-500">
                  <Loader2 className="w-4 h-4 text-[#2ECC71] animate-spin" />
                  <span>Memuat titik lokasi sekitar dari peta...</span>
                </div>
              )}

              {activeList.length > 0 && (
                <div
                  key={isSearching ? 'search' : activeTab}
                  className="py-1 divide-y divide-zinc-100 transition-opacity duration-200"
                >
                  {activeList.map((item) => (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        handleChoose(
                          item.fullAddress,
                          item.label,
                          item.lat !== undefined && item.lng !== undefined
                            ? { lat: item.lat, lng: item.lng }
                            : undefined
                        )
                      }
                      className="w-full py-3.5 flex items-start gap-3 text-left hover:bg-zinc-50/80 active:bg-zinc-100/70 transition cursor-pointer"
                    >
                      <span
                        className={`w-7 h-7 rounded-full flex items-center justify-center shrink-0 mt-0.5 ${
                          activeTab === 'saved' && !isSearching
                            ? 'bg-[#FFF5F6] text-[#E60023]'
                            : activeTab === 'recent' && !isSearching
                            ? 'bg-zinc-100 text-zinc-600'
                            : 'bg-[#FFF5F6] text-[#E60023]'
                        }`}
                      >
                        {activeTab === 'saved' && !isSearching ? (
                          <Bookmark className="w-3.5 h-3.5" />
                        ) : activeTab === 'recent' && !isSearching ? (
                          <Clock className="w-3.5 h-3.5" />
                        ) : (
                          <MapPin className="w-3.5 h-3.5 fill-[#E60023]/20" />
                        )}
                      </span>
                      <div className="min-w-0 flex-1">
                        <p className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] truncate">
                          {item.label}
                        </p>
                        <p className="text-[11px] text-zinc-500 mt-0.5 line-clamp-2">
                          {item.fullAddress}
                        </p>
                      </div>
                    </button>
                  ))}
                </div>
              )}

              {query.trim().length > 2 && (
                <button
                  type="button"
                  onClick={() => handleChoose(query)}
                  className="w-full py-3.5 flex items-center gap-3 text-left hover:bg-emerald-50/50 transition cursor-pointer"
                >
                  <span className="w-7 h-7 rounded-full bg-[#2ECC71]/15 text-[#2ECC71] flex items-center justify-center shrink-0">
                    <Check className="w-4 h-4" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <p className="text-xs font-extrabold text-emerald-700">
                      ANTERiN ke &ldquo;{query.trim()}&rdquo;
                    </p>
                    <p className="text-[11px] text-zinc-500">
                      Gunakan tulisan alamat ini sebagai titik tujuan ANTERiN
                    </p>
                  </div>
                </button>
              )}

              {/* Bagian "Butuh bantuan?" */}
              <div className="pt-5 pb-4 space-y-2">
                <h3 className="text-xs sm:text-sm font-extrabold text-[#1F1F1F] px-0.5 flex items-center gap-1.5">
                  <HelpCircle className="w-4 h-4 text-[#E60023] shrink-0" />
                  <span>Butuh bantuan?</span>
                </h3>

                <div className="divide-y divide-zinc-100">
                  <button
                    type="button"
                    onClick={handleDetectCurrentLocation}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-zinc-50/80 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-emerald-50 text-[#2ECC71] flex items-center justify-center shrink-0">
                        <LocateFixed className="w-4 h-4" />
                      </span>
                      <p className="text-xs text-zinc-700 font-medium leading-snug">
                        Salin Kode Plus tempat itu dari Google Maps dan telusuri di sini.
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('suggested')}
                    className="w-full py-3.5 flex items-center justify-between gap-3 text-left hover:bg-zinc-50/80 transition cursor-pointer"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <span className="w-7 h-7 rounded-full bg-emerald-50 text-[#2ECC71] flex items-center justify-center shrink-0">
                        <Globe className="w-4 h-4" />
                      </span>
                      <p className="text-xs text-zinc-700 font-medium leading-snug">
                        Jika tempat tersebut berlokasi di wilayah lain, pilih desa atau kecamatannya terlebih dulu.
                      </p>
                    </div>
                    <ChevronRight className="w-4 h-4 text-zinc-400 shrink-0" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* TOMBOL MELAYANG BAWAH: "Pilih di Peta ANTERiN" */}
          <div
            style={{ transitionTimingFunction: 'cubic-bezier(0.22, 1, 0.36, 1)' }}
            className={`fixed bottom-6 inset-x-0 z-20 flex justify-center px-4 pointer-events-none transition-all duration-300 delay-75 ${
              visible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
            }`}
          >
            <button
              type="button"
              onClick={() => setShowMapPicker(true)}
              className="pointer-events-auto inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-emerald-50 hover:bg-[#2ECC71] active:scale-95 text-[#1F1F1F] hover:text-white border border-[#2ECC71]/35 shadow-md text-xs sm:text-sm font-extrabold transition cursor-pointer group"
            >
              <MapPin className="w-4 h-4 text-[#E60023] group-hover:text-white transition" />
              <span>Pilih di Peta ANTERiN</span>
            </button>
          </div>
        </div>,
        document.body
      )}

      {/* MODAL PETA INTERAKTIF LAYAR PENUH */}
      <AnterinMapPickerModal
        open={showMapPicker}
        initialAddress={displayedGpsText}
        initialLat={gpsCoords?.lat}
        initialLng={gpsCoords?.lng}
        onClose={() => setShowMapPicker(false)}
        onConfirmLocation={(chosenAddress, chosenLat, chosenLng) => {
          setShowMapPicker(false);
          handleChoose(chosenAddress, chosenAddress.split(',')[0], {
            lat: chosenLat,
            lng: chosenLng,
          });
        }}
      />
    </>
  );
}