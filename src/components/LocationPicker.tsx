'use client';

import { useEffect, useRef, useState } from 'react';
import { MapPin, Navigation, Search, Loader2, ExternalLink } from 'lucide-react';

interface LocationPickerProps {
  address: string;
  onAddressChange: (addr: string) => void;
  onCoordinatesChange: (lat: number, lng: number) => void;
  initialLat?: number;
  initialLng?: number;
}

export default function LocationPicker({
  address,
  onAddressChange,
  onCoordinatesChange,
  initialLat = -6.1754,
  initialLng = 106.8272,
}: LocationPickerProps) {
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);

  const [lat, setLat] = useState<number>(initialLat);
  const [lng, setLng] = useState<number>(initialLng);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<any[]>([]);
  const [searching, setSearching] = useState(false);
  const [locating, setLocating] = useState(false);

  const fetchAddressFromCoords = async (latitude: number, longitude: number) => {
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}&zoom=18&addressdetails=1`
      );
      const data = await res.json();
      if (data?.display_name) {
        onAddressChange(data.display_name);
      }
    } catch {
      // Abaikan jika gagal mengambil nama jalan otomatis
    }
  };

  const updatePinPosition = (newLat: number, newLng: number, autoFillAddress = true) => {
    setLat(newLat);
    setLng(newLng);
    onCoordinatesChange(newLat, newLng);

    if (markerRef.current && mapInstanceRef.current) {
      markerRef.current.setLatLng([newLat, newLng]);
      mapInstanceRef.current.setView([newLat, newLng], 16);
    }

    if (autoFillAddress) {
      fetchAddressFromCoords(newLat, newLng);
    }
  };

  useEffect(() => {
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

      const customIcon = L.icon({
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
        iconSize: [25, 41],
        iconAnchor: [12, 41],
      });

      const map = L.map(mapContainerRef.current).setView([lat, lng], 15);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap',
      }).addTo(map);

      const marker = L.marker([lat, lng], {
        draggable: true,
        icon: customIcon,
      }).addTo(map);

      marker.on('dragend', () => {
        const pos = marker.getLatLng();
        updatePinPosition(pos.lat, pos.lng, true);
      });

      map.on('click', (e: any) => {
        updatePinPosition(e.latlng.lat, e.latlng.lng, true);
      });

      mapInstanceRef.current = map;
      markerRef.current = marker;
    };

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const handleUseCurrentGPS = () => {
    if (!navigator.geolocation) {
      alert('Browser kamu tidak mendukung GPS.');
      return;
    }
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updatePinPosition(pos.coords.latitude, pos.coords.longitude, true);
        setLocating(false);
      },
      () => {
        alert('Gagal mendeteksi lokasi GPS. Pastikan izin lokasi browser aktif.');
        setLocating(false);
      },
      { enableHighAccuracy: true }
    );
  };

  const handleSearchLocation = async () => {
    if (!searchQuery.trim()) return;
    setSearching(true);
    try {
      const res = await fetch(
        `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(
          searchQuery
        )}&countrycodes=id&limit=5`
      );
      const data = await res.json();
      setSearchResults(data || []);
    } catch {
      setSearchResults([]);
    } finally {
      setSearching(false);
    }
  };

  const handleAddressInputChange = (val: string) => {
    onAddressChange(val);
    const match = val.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
    if (match) {
      const parsedLat = parseFloat(match[1]);
      const parsedLng = parseFloat(match[2]);
      updatePinPosition(parsedLat, parsedLng, false);
    }
  };

  return (
    <div className="space-y-3 bg-white p-3 sm:p-3.5 rounded-xl border border-orange-200">
      {/* Header & Tombol Aksi GPS / Google Maps */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
        <span className="text-xs font-semibold text-slate-700 flex items-center gap-1.5">
          <MapPin className="w-3.5 h-3.5 text-orange-600 shrink-0" />
          <span>Titik Lokasi Toko di Peta</span>
        </span>
        <div className="grid grid-cols-2 sm:flex items-center gap-2">
          <button
            type="button"
            onClick={handleUseCurrentGPS}
            disabled={locating}
            className="text-[11px] font-semibold bg-emerald-50 text-emerald-700 hover:bg-emerald-100 border border-emerald-200 px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1 transition"
          >
            {locating ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : (
              <Navigation className="w-3 h-3 shrink-0" />
            )}
            <span>GPS Saya</span>
          </button>
          <a
            href={`https://www.google.com/maps/search/?api=1&query=${lat},${lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-[11px] font-semibold bg-blue-50 text-blue-700 hover:bg-blue-100 border border-blue-200 px-2.5 py-1.5 rounded-lg flex items-center justify-center gap-1 transition"
          >
            <span>Google Maps</span>
            <ExternalLink className="w-3 h-3 shrink-0" />
          </a>
        </div>
      </div>

      {/* Bar Pencarian Patokan / Desa / Jalan */}
      <div className="relative">
        <div className="flex gap-1.5">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                handleSearchLocation();
              }
            }}
            placeholder="Cari desa, jalan, atau patokan..."
            className="w-full min-w-0 px-3 py-2 border border-slate-200 rounded-lg text-xs text-slate-800"
          />
          <button
            type="button"
            onClick={handleSearchLocation}
            disabled={searching}
            className="px-3 py-2 bg-slate-800 text-white rounded-lg text-xs font-medium flex items-center gap-1 hover:bg-slate-700 shrink-0"
          >
            {searching ? (
              <Loader2 className="w-3.5 h-3.5 animate-spin" />
            ) : (
              <Search className="w-3.5 h-3.5" />
            )}
            <span className="hidden sm:inline">Cari</span>
          </button>
        </div>

        {searchResults.length > 0 && (
          <div className="mt-1 bg-white border border-slate-200 rounded-lg shadow-lg max-h-40 overflow-y-auto divide-y divide-slate-100 z-20 relative">
            {searchResults.map((item, idx) => (
              <button
                key={idx}
                type="button"
                onClick={() => {
                  const sLat = parseFloat(item.lat);
                  const sLng = parseFloat(item.lon);
                  updatePinPosition(sLat, sLng, false);
                  onAddressChange(item.display_name);
                  setSearchResults([]);
                  setSearchQuery('');
                }}
                className="w-full text-left px-3 py-2 text-[11px] text-slate-700 hover:bg-orange-50 transition leading-snug"
              >
                {item.display_name}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Peta Interaktif Responsif */}
      <div
        ref={mapContainerRef}
        className="w-full h-36 sm:h-44 rounded-lg overflow-hidden border border-slate-200 z-0"
      />
      <p className="text-[10px] text-slate-400 leading-relaxed">
        Tap peta atau geser pin biru ke lokasi toko. Koordinat:{' '}
        <span className="font-mono text-slate-600">
          {lat.toFixed(5)}, {lng.toFixed(5)}
        </span>
      </p>

      {/* Input Teks Detail Alamat / Patokan */}
      <div>
        <label className="block text-xs font-medium text-slate-700 mb-1">
          Detail Alamat / Link Google Maps <span className="text-red-500">*</span>
        </label>
        <textarea
          rows={2}
          required
          value={address}
          onChange={(e) => handleAddressInputChange(e.target.value)}
          className="w-full px-3 py-2 border border-orange-200 rounded-xl text-xs bg-white text-slate-800"
          placeholder="Contoh: Kp. Cihamerang RT 003/004 (Sebelah Masjid) atau tempel link Google Maps"
        />
      </div>
    </div>
  );
}