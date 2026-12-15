'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
  CAMPUS_LANDMARKS,
  CONDITION_META,
  DHAKA_ROADS,
  FULL_DHAKA_CENTER,
  NUB_KAWLA_CENTER,
} from '@/lib/roadData';

const CONDITION_EMOJI = {
  good: '🟢',
  waterlogged: '🟡',
  damaged: '🔴',
  traffic: '🟣',
  construction: '🟠',
};

const DEMO_LOCATIONS = [
  { label: 'NUB Permanent Campus', query: 'NUB Permanent Campus', coords: [23.8548, 90.4095], roadId: 'nub-permanent-campus-road' },
  { label: 'Ashkona', query: 'Ashkona', coords: [23.8482, 90.4114], roadId: 'nub-ashkona-road' },
  { label: 'Kawla', query: 'Kawla', coords: [23.8576, 90.4074], roadId: 'kawla-bazar-stretch' },
];

function getRoadCenter(road) {
  if (Array.isArray(road.pin) && road.pin.length === 2) {
    return road.pin;
  }
  if (Array.isArray(road.coords) && road.coords.length > 0) {
    if (Array.isArray(road.coords[0])) {
      const mid = Math.floor(road.coords.length / 2);
      return road.coords[mid];
    }
    if (road.coords.length === 2 && typeof road.coords[0] === 'number') {
      return road.coords;
    }
  }
  return NUB_KAWLA_CENTER;
}

function getRoadPolyline(road) {
  if (!Array.isArray(road.coords) || road.coords.length === 0) return null;
  if (Array.isArray(road.coords[0])) {
    return road.coords;
  }
  return null;
}

function findMatchingLandmark(query) {
  if (!query) return null;
  return (
    CAMPUS_LANDMARKS.find(
      (lm) =>
        lm.name.toLowerCase().includes(query) ||
        lm.area.toLowerCase().includes(query) ||
        (Array.isArray(lm.aliases) &&
          lm.aliases.some((a) => a.toLowerCase().includes(query)))
    ) || null
  );
}

export default function LiveMapPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysLayerRef = useRef(null);
  const searchedPinLayerRef = useRef(null);

  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedRoadId, setSelectedRoadId] = useState('nub-permanent-campus-road');
  const [searchQuery, setSearchQuery] = useState('');
  const [focusArea, setFocusArea] = useState('nub');
  const [mapStatus, setMapStatus] = useState('loading');
  const [searchedPlace, setSearchedPlace] = useState(null);
  const [isSearchingPlace, setIsSearchingPlace] = useState(false);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      const q = params.get('q');
      const roadParam = params.get('road');
      if (q) setSearchQuery(q);
      if (roadParam && DHAKA_ROADS.some((r) => r.id === roadParam)) {
        setSelectedRoadId(roadParam);
      }
    }
  }, []);

  const trimmedQuery = searchQuery.trim().toLowerCase();
  const matchedLandmark = useMemo(
    () => findMatchingLandmark(trimmedQuery),
    [trimmedQuery]
  );

  const conditionMatchedIds = useMemo(() => {
    const ids = new Set();
    DHAKA_ROADS.forEach((road) => {
      const matchesCond =
        selectedFilter === 'all' || road.condition === selectedFilter;
      const matchesSearch =
        !trimmedQuery ||
        road.name.toLowerCase().includes(trimmedQuery) ||
        road.area.toLowerCase().includes(trimmedQuery) ||
        (matchedLandmark &&
          road.area.toLowerCase().includes(matchedLandmark.name.toLowerCase().split(' ')[0]));
      if (matchesCond && matchesSearch) {
        ids.add(road.id);
      }
    });
    return ids;
  }, [selectedFilter, trimmedQuery, matchedLandmark]);

  const searchMatchedRoads = useMemo(() => {
    if (!trimmedQuery) return [];
    const direct = DHAKA_ROADS.filter(
      (road) =>
        road.name.toLowerCase().includes(trimmedQuery) ||
        road.area.toLowerCase().includes(trimmedQuery)
    );
    if (direct.length > 0) return direct;
    if (matchedLandmark) {
      return DHAKA_ROADS.filter((road) =>
        road.area.toLowerCase().includes(matchedLandmark.name.toLowerCase().split(' ')[0])
      );
    }
    return [];
  }, [trimmedQuery, matchedLandmark]);

  const activeRoad = useMemo(() => {
    if (searchMatchedRoads.length > 0) {
      const currentInSearch = searchMatchedRoads.find(
        (r) => r.id === selectedRoadId
      );
      return currentInSearch || searchMatchedRoads[0];
    }
    const foundSelected = DHAKA_ROADS.find((r) => r.id === selectedRoadId);
    if (foundSelected && conditionMatchedIds.has(foundSelected.id)) {
      return foundSelected;
    }
    const firstMatched = DHAKA_ROADS.find((r) => conditionMatchedIds.has(r.id));
    return firstMatched || foundSelected || DHAKA_ROADS[0];
  }, [selectedRoadId, conditionMatchedIds, searchMatchedRoads]);

  const activeMeta =
    CONDITION_META[activeRoad.condition] || CONDITION_META.good;
  const activeEmoji = CONDITION_EMOJI[activeRoad.condition] || '🟢';

  // Initialize Leaflet
  useEffect(() => {
    let cancelled = false;

    async function initMap() {
      if (!mapContainerRef.current) return;

      if (!document.getElementById('leaflet-css-cdn')) {
        const link = document.createElement('link');
        link.id = 'leaflet-css-cdn';
        link.rel = 'stylesheet';
        link.href = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.css';
        document.head.appendChild(link);
      }

      if (!window.L) {
        await new Promise((resolve) => {
          const existing = document.getElementById('leaflet-js-cdn');
          if (existing) {
            existing.addEventListener('load', resolve, { once: true });
            setTimeout(resolve, 2500);
            return;
          }
          const script = document.createElement('script');
          script.id = 'leaflet-js-cdn';
          script.src = 'https://unpkg.com/leaflet@1.9.4/dist/leaflet.js';
          script.async = true;
          script.onload = resolve;
          script.onerror = resolve;
          document.head.appendChild(script);
        });
      }

      if (cancelled || !mapContainerRef.current) return;

      if (!window.L) {
        setMapStatus('fallback');
        return;
      }

      try {
        if (!mapInstanceRef.current) {
          const map = window.L.map(mapContainerRef.current, {
            center: NUB_KAWLA_CENTER,
            zoom: 16,
            scrollWheelZoom: true,
          });

          window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          overlaysLayerRef.current = window.L.layerGroup().addTo(map);
          searchedPinLayerRef.current = window.L.layerGroup().addTo(map);
          mapInstanceRef.current = map;
        }

        setMapStatus('ready');
      } catch {
        setMapStatus('fallback');
      }
    }

    initMap();

    return () => {
      cancelled = true;
    };
  }, []);

  // Draw polylines, road markers, and NUB Permanent Campus / Ashkona pins
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = overlaysLayerRef.current;
    if (!map || !layerGroup || !window.L) return;

    layerGroup.clearLayers();

    const isConditionFilterActive = selectedFilter !== 'all';

    CAMPUS_LANDMARKS.forEach((lm) => {
      const isTarget =
        matchedLandmark?.id === lm.id ||
        (lm.id === 'nub-permanent-campus' &&
          activeRoad.id === 'nub-permanent-campus-road');

      const pin = window.L.circleMarker(lm.coords, {
        radius: isTarget ? 13 : 9,
        fillColor: lm.id === 'nub-permanent-campus' ? '#4f46e5' : '#0284c7',
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.95,
      });

      pin.bindTooltip(lm.name, {
        permanent: lm.id === 'nub-permanent-campus',
        direction: 'top',
        offset: [0, -8],
      });

      pin.bindPopup(
        `<div style="font-family:sans-serif;">
          <div style="font-weight:800;font-size:13px;color:#0f172a;">🎓 ${lm.name}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${lm.area}</div>
        </div>`
      );

      pin.on('click', () => {
        setSearchedPlace(null);
        map.setView(lm.coords, 17, { animate: true });
        if (lm.id === 'nub-permanent-campus') {
          setSelectedRoadId('nub-permanent-campus-road');
        } else if (lm.id === 'ashkona-hub') {
          setSelectedRoadId('nub-ashkona-road');
        }
      });

      pin.addTo(layerGroup);
    });

    DHAKA_ROADS.forEach((road) => {
      const meta = CONDITION_META[road.condition] || CONDITION_META.good;
      const emoji = CONDITION_EMOJI[road.condition] || '🟢';
      const baseColor = meta.color || '#16a34a';

      const isMatched = conditionMatchedIds.has(road.id);
      const isSelected = road.id === activeRoad.id;

      const lineOpacity = isConditionFilterActive
        ? isMatched
          ? 0.96
          : 0.2
        : isMatched
          ? 0.88
          : 0.25;

      const lineWeight = isSelected
        ? 8
        : isConditionFilterActive && isMatched
          ? 7
          : 5;

      const markerOpacity = isConditionFilterActive
        ? isMatched
          ? 0.96
          : 0.25
        : isMatched
          ? 0.92
          : 0.3;

      const popupHtml = `
        <div style="min-width:180px;font-family:sans-serif;">
          <div style="font-weight:800;font-size:13px;color:#0f172a;">${emoji} ${road.name}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${road.area || ''}</div>
          <div style="margin-top:6px;font-size:11px;font-weight:700;color:${baseColor};">
            Status: ${meta.label}
          </div>
          <div style="font-size:11px;color:#64748b;margin-top:2px;">
            ${road.freshness || ''}
          </div>
        </div>
      `;

      const polylineCoords = getRoadPolyline(road);
      if (polylineCoords) {
        const line = window.L.polyline(polylineCoords, {
          color: baseColor,
          weight: lineWeight,
          opacity: lineOpacity,
          lineCap: 'round',
          lineJoin: 'round',
        });
        line.bindPopup(popupHtml);
        line.on('click', () => {
          setSelectedRoadId(road.id);
        });
        line.addTo(layerGroup);
      }

      const centerPoint = getRoadCenter(road);
      const marker = window.L.circleMarker(centerPoint, {
        radius: isSelected ? 11 : isConditionFilterActive && isMatched ? 9 : 7,
        fillColor: baseColor,
        color: '#ffffff',
        weight: isSelected ? 3 : 2,
        opacity: markerOpacity,
        fillOpacity: markerOpacity,
      });

      marker.bindPopup(popupHtml);
      marker.on('click', () => {
        setSelectedRoadId(road.id);
      });
      marker.addTo(layerGroup);
    });
  }, [conditionMatchedIds, activeRoad, selectedFilter, matchedLandmark]);

  // Draw pin for any custom searched location
  useEffect(() => {
    const map = mapInstanceRef.current;
    const pinLayer = searchedPinLayerRef.current;
    if (!map || !pinLayer || !window.L) return;

    pinLayer.clearLayers();

    if (searchedPlace && Array.isArray(searchedPlace.coords)) {
      const marker = window.L.circleMarker(searchedPlace.coords, {
        radius: 13,
        fillColor: '#e11d48',
        color: '#ffffff',
        weight: 3,
        opacity: 1,
        fillOpacity: 0.95,
      });

      marker.bindTooltip(searchedPlace.title, {
        permanent: true,
        direction: 'top',
        offset: [0, -8],
      });

      marker.bindPopup(
        `<div style="font-family:sans-serif;">
          <div style="font-weight:800;font-size:13px;color:#0f172a;">📍 ${searchedPlace.title}</div>
          <div style="font-size:11px;color:#475569;margin-top:2px;">${searchedPlace.subtitle || 'Searched Location'}</div>
        </div>`
      );

      marker.addTo(pinLayer);
      map.setView(searchedPlace.coords, 16, { animate: true });
    }
  }, [searchedPlace]);

  // Zoom to local matched demo/road query
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (matchedLandmark) {
      setSearchedPlace(null);
      map.setView(matchedLandmark.coords, 17, { animate: true });
      return;
    }

    if (trimmedQuery && searchMatchedRoads.length > 0) {
      setSearchedPlace(null);
      const pt = getRoadCenter(searchMatchedRoads[0]);
      map.setView(pt, 16, { animate: true });
    }
  }, [trimmedQuery, matchedLandmark, searchMatchedRoads]);

  const geocodeExternalLocation = async (rawQuery) => {
    const clean = rawQuery.trim();
    if (!clean) return;

    setIsSearchingPlace(true);
    try {
      const url = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(
        clean.toLowerCase().includes('dhaka') || clean.toLowerCase().includes('bangladesh')
          ? clean
          : `${clean}, Dhaka, Bangladesh`
      )}`;
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
      });
      const data = await res.json();

      if (Array.isArray(data) && data.length > 0) {
        const lat = parseFloat(data[0].lat);
        const lon = parseFloat(data[0].lon);
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          setSearchedPlace({
            title: clean,
            subtitle: data[0].display_name,
            coords: [lat, lon],
          });
          return;
        }
      }

      // Fallback broader search if Dhaka qualifier narrowed it too much
      const fallbackUrl = `https://nominatim.openstreetmap.org/search?format=json&limit=1&q=${encodeURIComponent(clean)}`;
      const fallbackRes = await fetch(fallbackUrl, {
        headers: { Accept: 'application/json' },
      });
      const fallbackData = await fallbackRes.json();

      if (Array.isArray(fallbackData) && fallbackData.length > 0) {
        const lat = parseFloat(fallbackData[0].lat);
        const lon = parseFloat(fallbackData[0].lon);
        if (!Number.isNaN(lat) && !Number.isNaN(lon)) {
          setSearchedPlace({
            title: clean,
            subtitle: fallbackData[0].display_name,
            coords: [lat, lon],
          });
        }
      }
    } catch {
      // Keep current map view on network error
    } finally {
      setIsSearchingPlace(false);
    }
  };

  const handleDemoSelect = (demo) => {
    setSearchQuery(demo.query);
    setSearchedPlace(null);
    if (demo.roadId) {
      setSelectedRoadId(demo.roadId);
    }
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(demo.coords, 17, { animate: true });
    }
  };

  const handleFocusArea = (mode) => {
    setFocusArea(mode);
    setSearchQuery('');
    setSearchedPlace(null);
    const map = mapInstanceRef.current;
    if (!map) return;
    if (mode === 'nub') {
      setSelectedRoadId('nub-permanent-campus-road');
      map.setView(NUB_KAWLA_CENTER, 17, { animate: true });
    } else {
      map.setView(FULL_DHAKA_CENTER, 12, { animate: true });
    }
  };

  const handleSearchSubmit = async (e) => {
    e.preventDefault();
    const map = mapInstanceRef.current;
    const clean = searchQuery.trim();
    if (!clean) return;

    if (matchedLandmark) {
      setSearchedPlace(null);
      if (matchedLandmark.id === 'nub-permanent-campus') {
        setSelectedRoadId('nub-permanent-campus-road');
      } else if (matchedLandmark.id === 'ashkona-hub') {
        setSelectedRoadId('nub-ashkona-road');
      }
      map?.setView(matchedLandmark.coords, 17, { animate: true });
      return;
    }

    if (searchMatchedRoads.length > 0) {
      setSearchedPlace(null);
      const firstMatch = searchMatchedRoads[0];
      setSelectedRoadId(firstMatch.id);
      map?.setView(getRoadCenter(firstMatch), 16, { animate: true });
      return;
    }

    await geocodeExternalLocation(clean);
  };

  const matchedRoadsList = DHAKA_ROADS.filter((r) =>
    conditionMatchedIds.has(r.id)
  );

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F2] via-[#F7F5FF] to-[#F1FBF7] text-slate-900">
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header & Filter Bar */}
        <section className="bg-white/95 rounded-3xl p-5 sm:p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                02 · Live Map · NUB Permanent Campus & Ashkona
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-0.5">
                Interactive Dhaka Road Condition Map
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => handleFocusArea('nub')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  focusArea === 'nub' && !trimmedQuery && !searchedPlace
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                NUB Permanent Campus
              </button>
              <button
                type="button"
                onClick={() => handleFocusArea('dhaka')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  focusArea === 'dhaka' && !trimmedQuery && !searchedPlace
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Full Dhaka View
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  (searchedPlace
                    ? searchedPlace.title
                    : matchedLandmark
                      ? matchedLandmark.name
                      : activeRoad.name) + ' Dhaka'
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-200 hover:bg-amber-200/70 transition"
              >
                Google Maps ↗
              </a>
            </div>
          </div>

          <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 pt-1">
            {/* Condition Filters */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedFilter('all')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                  selectedFilter === 'all'
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                All Roads ({DHAKA_ROADS.length})
              </button>

              {Object.entries(CONDITION_META).map(([key, item]) => {
                const emoji = CONDITION_EMOJI[key] || '📍';
                const isActive = selectedFilter === key;
                return (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setSelectedFilter(key)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                      isActive
                        ? 'text-white border-transparent shadow-xs scale-[1.02]'
                        : `${item.pillBg} hover:opacity-90`
                    }`}
                    style={isActive ? { backgroundColor: item.color } : undefined}
                  >
                    {emoji} {item.label}
                  </button>
                );
              })}
            </div>

            {/* Search Input + Demo Chips */}
            <div className="flex flex-col sm:items-end gap-2">
              <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search any location (NUB, Ashkona, Kawla...)"
                  className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
                />
                <button
                  type="submit"
                  disabled={isSearchingPlace}
                  className="px-3.5 py-2 rounded-xl text-xs font-extrabold bg-indigo-600 text-white hover:bg-indigo-700 transition cursor-pointer disabled:opacity-60"
                >
                  {isSearchingPlace ? '...' : 'Go'}
                </button>
                {(searchQuery || searchedPlace) && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery('');
                      setSearchedPlace(null);
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView(NUB_KAWLA_CENTER, 17, {
                          animate: true,
                        });
                      }
                    }}
                    className="px-2.5 py-2 rounded-xl text-xs font-bold bg-slate-100 text-slate-600 hover:bg-slate-200 cursor-pointer"
                  >
                    Clear
                  </button>
                )}
              </form>

              {/* Demo quick pills */}
              <div className="flex flex-wrap items-center gap-1.5 text-[11px]">
                <span className="text-slate-400 font-semibold">Demo:</span>
                {DEMO_LOCATIONS.map((demo) => (
                  <button
                    key={demo.label}
                    type="button"
                    onClick={() => handleDemoSelect(demo)}
                    className="px-2.5 py-1 rounded-full bg-slate-100 hover:bg-indigo-100 text-slate-700 hover:text-indigo-800 font-bold transition cursor-pointer"
                  >
                    {demo.label}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Active Highlight / Zoom Status Banner */}
          {(selectedFilter !== 'all' || trimmedQuery || searchedPlace) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50/80 border border-indigo-100 px-4 py-2.5 text-xs">
              <div className="font-bold text-indigo-950">
                {searchedPlace && (
                  <span>
                    📍 Moved map to <strong>{searchedPlace.title}</strong> ·{' '}
                  </span>
                )}
                {!searchedPlace && matchedLandmark && (
                  <span>
                    📍 Focused on <strong>{matchedLandmark.name}</strong> ({matchedLandmark.area}) ·{' '}
                  </span>
                )}
                {!searchedPlace && !matchedLandmark && trimmedQuery && searchMatchedRoads.length > 0 && (
                  <span>
                    🔍 Zoomed into <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> ·{' '}
                  </span>
                )}
                {!searchedPlace && !matchedLandmark && trimmedQuery && searchMatchedRoads.length === 0 && !isSearchingPlace && (
                  <span>
                    Press <strong>Go</strong> to jump to <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> on the map. ·{' '}
                  </span>
                )}
                {selectedFilter !== 'all' && (
                  <span>
                    Highlighting <strong>{CONDITION_META[selectedFilter]?.label}</strong> roads ({matchedRoadsList.length} highlighted; others dimmed)
                  </span>
                )}
              </div>
            </div>
          )}
        </section>

        {/* Map + Selected Road Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white/95 rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div className="relative h-[430px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-sky-50">
              <div ref={mapContainerRef} className="h-full w-full z-0" />

              {mapStatus !== 'ready' && (
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-xs font-extrabold text-slate-800 border border-slate-200">
                      NUB Permanent Campus & Ashkona Corridor
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Click any road below
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-auto">
                    {DHAKA_ROADS.map((road) => {
                      const meta =
                        CONDITION_META[road.condition] || CONDITION_META.good;
                      const emoji = CONDITION_EMOJI[road.condition] || '🟢';
                      const isMatched = conditionMatchedIds.has(road.id);
                      const isSelected = road.id === activeRoad.id;
                      return (
                        <button
                          key={road.id}
                          type="button"
                          onClick={() => setSelectedRoadId(road.id)}
                          className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                            isSelected
                              ? 'bg-white border-indigo-500 shadow-sm ring-2 ring-indigo-200'
                              : isMatched
                                ? 'bg-white/90 border-slate-200 hover:bg-white'
                                : 'bg-white/40 border-slate-200/60 opacity-45'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-900 line-clamp-1">
                              {emoji} {road.name}
                            </span>
                          </div>
                          <p className="text-[11px] text-slate-500 mt-0.5">
                            {road.area || 'Unknown'} · {meta.label}
                          </p>
                        </button>
                      );
                    })}
                  </div>
                </div>
              )}
            </div>

            {/* Quick road selector strip */}
            <div className="flex flex-wrap gap-2 pt-1">
              {DHAKA_ROADS.map((road) => {
                const emoji = CONDITION_EMOJI[road.condition] || '🟢';
                const isMatched = conditionMatchedIds.has(road.id);
                const active = road.id === activeRoad.id;
                return (
                  <button
                    key={road.id}
                    type="button"
                    onClick={() => {
                      setSearchedPlace(null);
                      setSelectedRoadId(road.id);
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView(getRoadCenter(road), 17, {
                          animate: true,
                        });
                      }
                    }}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : isMatched
                          ? 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          : 'bg-slate-50/60 text-slate-400 border-slate-100 opacity-50'
                    }`}
                  >
                    {emoji} {road.name}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Road Details Card */}
          <div className="lg:col-span-5 bg-white/95 rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-5">
            <div className="flex items-start justify-between gap-3 border-b border-slate-100 pb-4">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                  Road History & Condition Details
                </span>
                <h2 className="text-xl font-extrabold text-slate-900 mt-1">
                  {activeRoad.name || 'Unknown'}
                </h2>
                <p className="text-xs text-slate-500 mt-0.5">
                  {activeRoad.area || 'Unknown'} ·{' '}
                  <span className="font-semibold text-emerald-700">
                    {activeRoad.freshness || ''}
                  </span>
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold border shrink-0 ${activeMeta.pillBg}`}
              >
                {activeEmoji} {activeMeta.label || 'Unknown'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">Current Condition</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeMeta.label || 'Unknown'}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">First Reported</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeRoad.firstReported || 'Unknown'}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">Duration</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeRoad.duration || 'Unknown'}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">Latest Update</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeRoad.latestUpdate || 'Unknown'}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">Previous Condition</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeRoad.previousCondition || 'Unknown'}
                </p>
              </div>
              <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                <p className="text-slate-500">Recent Photos</p>
                <p className="font-extrabold text-slate-900 mt-1">
                  {activeRoad.recentPhotos && activeRoad.recentPhotos.length > 0
                    ? `${activeRoad.recentPhotos.length} Verified`
                    : 'Unknown'}
                </p>
              </div>
            </div>

            {/* Travel Mode Advice */}
            <div className="space-y-2 pt-1">
              <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Travel Mode Suitability
              </h3>
              <div className="space-y-2 text-xs">
                <div className="p-3 rounded-2xl bg-emerald-50/70 border border-emerald-100">
                  <span className="font-extrabold text-emerald-900">🚶 Walking: </span>
                  <span className="text-slate-700">
                    {activeRoad.accessibility?.walking || 'Unknown'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <span className="font-extrabold text-amber-900">🛺 Rickshaw: </span>
                  <span className="text-slate-700">
                    {activeRoad.accessibility?.rickshaw || 'Unknown'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                  <span className="font-extrabold text-indigo-900">🚗 Car / CNG: </span>
                  <span className="text-slate-700">
                    {activeRoad.accessibility?.car || 'Unknown'}
                  </span>
                </div>
              </div>
            </div>

            {activeRoad.alternativeRoute && (
              <div className="p-3.5 rounded-2xl bg-violet-50/70 border border-violet-100 text-xs">
                <span className="font-extrabold text-violet-950">
                  🔀 Better Alternative:{' '}
                </span>
                <span className="text-slate-700">
                  {activeRoad.alternativeRoute}
                </span>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
