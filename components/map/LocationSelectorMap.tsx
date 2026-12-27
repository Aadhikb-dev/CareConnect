'use client';

import React, { useState, useEffect, useRef } from 'react';
import { MapPin, Navigation, Search, CheckCircle2, Loader2, Compass } from 'lucide-react';

interface LocationSelectorProps {
  initialLat?: number;
  initialLng?: number;
  initialAddress?: string;
  onLocationSelect: (loc: { latitude: number; longitude: number; address: string }) => void;
}

interface GeoSearchResult {
  name: string;
  display_name: string;
  lat: number;
  lng: number;
  source?: string;
}

export default function LocationSelectorMap({
  initialLat = 12.9299,
  initialLng = 77.585,
  initialAddress = '4th Block, Jayanagar, Bangalore',
  onLocationSelect,
}: LocationSelectorProps) {
  const [lat, setLat] = useState<number>(initialLat);
  const [lng, setLng] = useState<number>(initialLng);
  const [address, setAddress] = useState<string>(initialAddress);
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<GeoSearchResult[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [isLocating, setIsLocating] = useState(false);
  const [isConfirmed, setIsConfirmed] = useState(true);
  const [leafletLoaded, setLeafletLoaded] = useState(false);

  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapInstanceRef = useRef<any>(null);
  const markerRef = useRef<any>(null);
  const searchTimeoutRef = useRef<any>(null);

  // Popular quick location presets for instant selection across all Bengaluru zones
  const presets = [
    { name: 'Jayanagar', lat: 12.9299, lng: 77.585, addr: '4th Block, Jayanagar, Bengaluru' },
    { name: 'Koramangala', lat: 12.9352, lng: 77.6186, addr: '5th Block, Koramangala, Bengaluru' },
    { name: 'Indiranagar', lat: 12.9784, lng: 77.6408, addr: '100ft Road, Indiranagar, Bengaluru' },
    { name: 'BTM Layout', lat: 12.9166, lng: 77.6101, addr: '2nd Stage, BTM Layout, Bengaluru' },
    { name: 'HSR Layout', lat: 12.911, lng: 77.638, addr: 'Sector 2, HSR Layout, Bengaluru' },
    { name: 'Whitefield', lat: 12.9698, lng: 77.75, addr: 'Whitefield, Bengaluru' },
    { name: 'Electronic City', lat: 12.8399, lng: 77.677, addr: 'Electronic City Phase 1, Bengaluru' },
    { name: 'Malleshwaram', lat: 13.0031, lng: 77.5702, addr: '8th Cross, Malleshwaram, Bengaluru' },
    { name: 'Rajajinagar', lat: 12.9982, lng: 77.553, addr: '1st Block, Rajajinagar, Bengaluru' },
    { name: 'Hebbal', lat: 13.0358, lng: 77.597, addr: 'Hebbal Flyover, Bengaluru' },
    { name: 'RR Nagar', lat: 12.9245, lng: 77.5185, addr: 'Rajarajeshwari Nagar, Bengaluru' },
    { name: 'Yelahanka', lat: 13.0998, lng: 77.5963, addr: 'Yelahanka New Town, Bengaluru' },
  ];

  // Auto-sync initial position to parent
  useEffect(() => {
    onLocationSelect({
      latitude: initialLat,
      longitude: initialLng,
      address: initialAddress,
    });
  }, []);

  // Dynamically load Leaflet on client side to avoid SSR issues
  useEffect(() => {
    let isMounted = true;

    async function loadLeaflet() {
      if (typeof window === 'undefined') return;

      // Add Leaflet CSS if not already present
      if (!document.getElementById('leaflet-css')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      const L = await import('leaflet');

      // Fix Leaflet's default icon paths
      delete (L.Icon.Default.prototype as any)._getIconUrl;
      L.Icon.Default.mergeOptions({
        iconRetinaUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon-2x.png',
        iconUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-icon.png',
        shadowUrl: 'https://unpkg.com/leaflet@1.9.4/dist/images/marker-shadow.png',
      });

      if (!isMounted || !mapContainerRef.current) return;

      // Clean up previous map if exists
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
      }

      const map = L.map(mapContainerRef.current).setView([lat, lng], 14);

      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      const marker = L.marker([lat, lng], { draggable: true }).addTo(map);
      markerRef.current = marker;

      marker.on('dragend', async () => {
        const position = marker.getLatLng();
        setLat(position.lat);
        setLng(position.lng);
        setIsConfirmed(true);
        await reverseGeocode(position.lat, position.lng);
      });

      map.on('click', async (e: any) => {
        const { lat: clickLat, lng: clickLng } = e.latlng;
        setLat(clickLat);
        setLng(clickLng);
        marker.setLatLng([clickLat, clickLng]);
        setIsConfirmed(true);
        await reverseGeocode(clickLat, clickLng);
      });

      mapInstanceRef.current = map;
      setLeafletLoaded(true);
    }

    loadLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  // Update map view when coordinates change and automatically notify parent form
  const updateMapPosition = (newLat: number, newLng: number, newAddress?: string) => {
    setLat(newLat);
    setLng(newLng);
    const finalAddress = newAddress || address;
    if (newAddress) setAddress(newAddress);
    setIsConfirmed(true);

    if (mapInstanceRef.current && markerRef.current) {
      mapInstanceRef.current.setView([newLat, newLng], 14);
      markerRef.current.setLatLng([newLat, newLng]);
    }

    // Automatically synchronize with parent component
    onLocationSelect({
      latitude: newLat,
      longitude: newLng,
      address: finalAddress,
    });
  };

  // Reverse geocoding via server-safe proxy with nearest-locality fallback
  const reverseGeocode = async (latitude: number, longitude: number) => {
    try {
      const res = await fetch(`/api/geo/reverse?lat=${latitude}&lng=${longitude}`);
      const data = await res.json();
      if (data && data.address) {
        setAddress(data.address);
        onLocationSelect({ latitude, longitude, address: data.address });
      } else {
        const fallback = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
        setAddress(fallback);
        onLocationSelect({ latitude, longitude, address: fallback });
      }
    } catch {
      const fallback = `Lat: ${latitude.toFixed(4)}, Lng: ${longitude.toFixed(4)}`;
      setAddress(fallback);
      onLocationSelect({ latitude, longitude, address: fallback });
    }
  };

  // Live Debounced Autocomplete Search as user types
  const handleQueryChange = (text: string) => {
    setSearchQuery(text);

    if (searchTimeoutRef.current) {
      clearTimeout(searchTimeoutRef.current);
    }

    if (!text.trim()) {
      setSearchResults([]);
      setShowDropdown(false);
      return;
    }

    searchTimeoutRef.current = setTimeout(async () => {
      setIsSearching(true);
      try {
        const res = await fetch(`/api/geo/search?q=${encodeURIComponent(text.trim())}`);
        const data = await res.json();
        if (data.success && Array.isArray(data.results) && data.results.length > 0) {
          setSearchResults(data.results);
          setShowDropdown(true);
        } else {
          setSearchResults([]);
        }
      } catch (err) {
        console.error('Geo search error:', err);
      } finally {
        setIsSearching(false);
      }
    }, 200);
  };

  // Select a location from search results or presets
  const handleSelectLocationResult = (result: GeoSearchResult) => {
    const cleanTyped = searchQuery.trim();
    const finalAddr = cleanTyped.length > 15 ? cleanTyped : result.display_name;
    setSearchQuery(result.name || result.display_name);
    setShowDropdown(false);
    updateMapPosition(result.lat, result.lng, finalAddr);
  };

  // Address search submission (Enter or button click)
  const handleSearchSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!searchQuery.trim()) return;

    setIsSearching(true);
    setShowDropdown(false);

    try {
      const res = await fetch(`/api/geo/search?q=${encodeURIComponent(searchQuery.trim())}`);
      const data = await res.json();

      if (data.success && data.results && data.results.length > 0) {
        const topResult = data.results[0];
        handleSelectLocationResult(topResult);
      } else {
        // Fallback to central Bangalore coords with user-provided text address
        updateMapPosition(12.9716, 77.5946, `${searchQuery.trim()}, Bengaluru, Karnataka`);
      }
    } catch (err) {
      updateMapPosition(12.9716, 77.5946, `${searchQuery.trim()}, Bengaluru, Karnataka`);
    } finally {
      setIsSearching(false);
    }
  };

  // HTML5 Current Geolocation
  const handleUseCurrentLocation = () => {
    if (!navigator.geolocation) {
      alert('Geolocation is not supported by your browser.');
      return;
    }

    setIsLocating(true);
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const curLat = pos.coords.latitude;
        const curLng = pos.coords.longitude;
        updateMapPosition(curLat, curLng);
        await reverseGeocode(curLat, curLng);
        setIsLocating(false);
      },
      (err) => {
        console.warn('Geolocation error:', err.message);
        // Fallback to central demo Bangalore coords
        updateMapPosition(12.9299, 77.585, '4th Block, Jayanagar, Bangalore');
        setIsLocating(false);
      },
      { timeout: 7000 }
    );
  };

  const handleManualAddressChange = (newVal: string) => {
    setAddress(newVal);
    onLocationSelect({
      latitude: lat,
      longitude: lng,
      address: newVal,
    });
  };

  return (
    <div className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden p-5 sm:p-6 space-y-4">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h4 className="text-base font-bold text-slate-900 flex items-center gap-2">
            <MapPin className="w-5 h-5 text-teal-600" />
            Assistance Location
          </h4>
          <p className="text-xs text-slate-500 mt-0.5">
            Type your neighborhood in the search box, click on the map, or use current location.
          </p>
        </div>

        <button
          type="button"
          onClick={handleUseCurrentLocation}
          disabled={isLocating}
          className="inline-flex items-center gap-2 px-3.5 py-2 text-xs font-semibold rounded-xl bg-teal-50 text-teal-700 hover:bg-teal-100 border border-teal-200 transition-colors shadow-sm whitespace-nowrap"
        >
          {isLocating ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            <Navigation className="w-4 h-4 text-teal-600" />
          )}
          Use Current Location
        </button>
      </div>

      {/* Search Bar with Live Typeahead Suggestions */}
      <div className="relative">
        <form onSubmit={handleSearchSubmit} className="flex gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3.5 text-slate-400" />
            <input
              type="text"
              placeholder="Type neighborhood, area, hospital, or landmark (e.g. Koramangala, Indiranagar, Jayanagar)..."
              value={searchQuery}
              onChange={(e) => handleQueryChange(e.target.value)}
              onFocus={() => {
                if (searchResults.length > 0) setShowDropdown(true);
              }}
              className="w-full pl-10 pr-4 py-2.5 text-sm bg-slate-50 border border-slate-300 rounded-xl focus:outline-none focus:ring-2 focus:ring-teal-500 focus:bg-white text-slate-900 placeholder:text-slate-400"
            />
          </div>

          <button
            type="submit"
            disabled={isSearching}
            className="px-5 py-2.5 bg-teal-600 hover:bg-teal-700 text-white rounded-xl text-xs font-bold transition-colors shadow-sm flex items-center gap-1.5"
          >
            {isSearching ? <Loader2 className="w-4 h-4 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
            Detect Location
          </button>
        </form>

        {/* Live Autocomplete Suggestions Dropdown */}
        {showDropdown && searchResults.length > 0 && (
          <>
            <div className="fixed inset-0 z-30" onClick={() => setShowDropdown(false)} />
            <div className="absolute top-full left-0 right-0 mt-1 bg-white border border-slate-200 rounded-2xl shadow-xl z-40 overflow-hidden divide-y divide-slate-100 max-h-60 overflow-y-auto animate-in fade-in slide-in-from-top-2">
              {searchResults.map((item, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => handleSelectLocationResult(item)}
                  className="w-full text-left p-3 hover:bg-teal-50/70 transition flex items-start gap-2.5 group"
                >
                  <MapPin className="w-4 h-4 text-teal-600 shrink-0 mt-0.5 group-hover:scale-110 transition-transform" />
                  <div>
                    <div className="font-semibold text-xs text-slate-900 group-hover:text-teal-900">
                      {item.name}
                    </div>
                    <div className="text-[11px] text-slate-500 line-clamp-1">{item.display_name}</div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>

      {/* Preset landmarks */}
      <div className="flex flex-wrap items-center gap-1.5 text-xs text-slate-600">
        <span className="font-semibold text-slate-400 flex items-center gap-1">
          <Compass className="w-3.5 h-3.5 text-teal-600" />
          Quick areas:
        </span>
        {presets.map((p) => (
          <button
            key={p.name}
            type="button"
            onClick={() => updateMapPosition(p.lat, p.lng, p.addr)}
            className="px-2.5 py-1 bg-slate-100 hover:bg-teal-50 hover:text-teal-800 rounded-lg border border-slate-200 text-xs font-medium transition"
          >
            {p.name}
          </button>
        ))}
      </div>

      {/* Leaflet Map Canvas */}
      <div className="relative w-full h-64 sm:h-72 rounded-2xl overflow-hidden border border-slate-200 z-0 bg-slate-100">
        <div ref={mapContainerRef} className="w-full h-full" />
        {!leafletLoaded && (
          <div className="absolute inset-0 flex items-center justify-center bg-slate-50 text-slate-400 text-sm">
            <Loader2 className="w-5 h-5 animate-spin mr-2 text-teal-600" /> Loading interactive map...
          </div>
        )}
      </div>

      {/* Formatted Address Display & Auto-Sync Status */}
      <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 space-y-3">
        <div>
          <div className="flex items-center justify-between mb-1.5">
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700">
              Selected Formatted Address
            </label>
            <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200">
              <CheckCircle2 className="w-3.5 h-3.5" />
              Location Detected & Selected
            </span>
          </div>
          <input
            type="text"
            value={address}
            onChange={(e) => handleManualAddressChange(e.target.value)}
            placeholder="Detailed address, landmark, apartment / house #"
            className="w-full px-3.5 py-2.5 text-sm bg-white border border-slate-300 rounded-xl text-slate-800 font-medium focus:ring-2 focus:ring-teal-500 focus:outline-none shadow-xs"
          />
          <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1.5">
            <span>Coordinates: {lat.toFixed(4)}° N, {lng.toFixed(4)}° E (Auto-detected)</span>
            <span className="text-teal-700 font-semibold">Ready for volunteer matching</span>
          </div>
        </div>
      </div>
    </div>
  );
}
