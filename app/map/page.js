'use client';

import { useEffect, useMemo, useRef, useState } from 'react';
import {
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

export default function LiveMapPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const overlaysLayerRef = useRef(null);

  const [selectedFilter, setSelectedFilter] = useState('all');
  const [selectedRoadId, setSelectedRoadId] = useState(DHAKA_ROADS[0].id);
  const [searchQuery, setSearchQuery] = useState('');
  const [focusArea, setFocusArea] = useState('nub');
  const [mapStatus, setMapStatus] = useState('loading');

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

  // Which roads match the active condition filter (for highlighting)
  const conditionMatchedIds = useMemo(() => {
    const ids = new Set();
    DHAKA_ROADS.forEach((road) => {
      const matchesCond =
        selectedFilter === 'all' || road.condition === selectedFilter;
      const matchesSearch =
        !trimmedQuery ||
        road.name.toLowerCase().includes(trimmedQuery) ||
        (road.area && road.area.toLowerCase().includes(trimmedQuery));
      if (matchesCond && matchesSearch) {
        ids.add(road.id);
      }
    });
    return ids;
  }, [selectedFilter, trimmedQuery]);

  // Roads that match search (used for zooming to searched area like Ashkona)
  const searchMatchedRoads = useMemo(() => {
    if (!trimmedQuery) return [];
    return DHAKA_ROADS.filter(
      (road) =>
        road.name.toLowerCase().includes(trimmedQuery) ||
        (road.area && road.area.toLowerCase().includes(trimmedQuery))
    );
  }, [trimmedQuery]);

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
            zoom: 15,
            scrollWheelZoom: true,
          });

          window.L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
            attribution: '&copy; OpenStreetMap contributors',
            maxZoom: 19,
          }).addTo(map);

          overlaysLayerRef.current = window.L.layerGroup().addTo(map);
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

  // Draw polylines & pins with condition highlighting
  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = overlaysLayerRef.current;
    if (!map || !layerGroup || !window.L) return;

    layerGroup.clearLayers();

    const isConditionFilterActive = selectedFilter !== 'all';

    DHAKA_ROADS.forEach((road) => {
      const meta = CONDITION_META[road.condition] || CONDITION_META.good;
      const emoji = CONDITION_EMOJI[road.condition] || '🟢';
      const baseColor = meta.color || '#16a34a';

      const isMatched = conditionMatchedIds.has(road.id);
      const isSelected = road.id === activeRoad.id;

      // When a condition filter (like "Good") is active:
      // matched roads glow bright & thick; non-matched roads are dimmed.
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
        radius: isSelected ? 12 : isConditionFilterActive && isMatched ? 10 : 8,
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
  }, [conditionMatchedIds, activeRoad, selectedFilter]);

  // Zoom to searched area (e.g., "Ashkona") or selected road
  useEffect(() => {
    const map = mapInstanceRef.current;
    if (!map) return;

    if (trimmedQuery && searchMatchedRoads.length > 0) {
      const points = searchMatchedRoads.map((r) => getRoadCenter(r));
      if (points.length === 1) {
        map.setView(points[0], 16, { animate: true });
      } else if (window.L) {
        const bounds = window.L.latLngBounds(points);
        map.fitBounds(bounds, { padding: [45, 45], maxZoom: 16, animate: true });
      }
      return;
    }

    if (activeRoad) {
      const pt = getRoadCenter(activeRoad);
      map.panTo(pt, { animate: true });
    }
  }, [trimmedQuery, searchMatchedRoads, activeRoad]);

  const handleFocusArea = (mode) => {
    setFocusArea(mode);
    setSearchQuery('');
    const map = mapInstanceRef.current;
    if (!map) return;
    if (mode === 'nub') {
      map.setView(NUB_KAWLA_CENTER, 15, { animate: true });
    } else {
      map.setView(FULL_DHAKA_CENTER, 12, { animate: true });
    }
  };

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    const map = mapInstanceRef.current;
    if (!map || searchMatchedRoads.length === 0) return;

    const firstMatch = searchMatchedRoads[0];
    setSelectedRoadId(firstMatch.id);
    const pt = getRoadCenter(firstMatch);
    map.setView(pt, 16, { animate: true });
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
                02 · Live Map · Dhaka & NUB Kawla Corridor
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
                  focusArea === 'nub' && !trimmedQuery
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-indigo-50 text-indigo-700 border-indigo-200 hover:bg-indigo-100'
                }`}
              >
                Focus NUB Kawla & Ashkona
              </button>
              <button
                type="button"
                onClick={() => handleFocusArea('dhaka')}
                className={`px-3.5 py-2 rounded-xl text-xs font-extrabold border transition cursor-pointer ${
                  focusArea === 'dhaka' && !trimmedQuery
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-50'
                }`}
              >
                Full Dhaka View
              </button>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(
                  activeRoad.name + ' Dhaka'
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

            {/* Search Input (Zooms to searched location like Ashkona) */}
            <form onSubmit={handleSearchSubmit} className="flex items-center gap-2">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search Ashkona, Kawla..."
                className="w-full md:w-64 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => {
                    setSearchQuery('');
                    if (mapInstanceRef.current) {
                      mapInstanceRef.current.setView(NUB_KAWLA_CENTER, 15, {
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
          </div>

          {/* Active Highlight / Zoom Status Banner */}
          {(selectedFilter !== 'all' || trimmedQuery) && (
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl bg-indigo-50/80 border border-indigo-100 px-4 py-2.5 text-xs">
              <div className="font-bold text-indigo-950">
                {trimmedQuery && searchMatchedRoads.length > 0 && (
                  <span>
                    🔍 Zoomed into <strong>&ldquo;{searchQuery.trim()}&rdquo;</strong> ({searchMatchedRoads.length} matching road{searchMatchedRoads.length > 1 ? 's' : ''}) ·{' '}
                  </span>
                )}
                {trimmedQuery && searchMatchedRoads.length === 0 && (
                  <span className="text-rose-700">
                    No road found for &ldquo;{searchQuery.trim()}&rdquo; — try Ashkona or Kawla. ·{' '}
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
                      Dhaka Street Corridor Grid (NUB Kawla & Ashkona)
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
                      setSelectedRoadId(road.id);
                      if (mapInstanceRef.current) {
                        mapInstanceRef.current.setView(getRoadCenter(road), 16, {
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
