'use client';

import { useEffect, useRef, useState } from 'react';
import { CONDITION_META, DHAKA_ROADS } from '@/lib/roadData';

const NUB_KAWLA_CENTER = [23.8548, 90.4152];
const DHAKA_CENTER = [23.8103, 90.4125];

const PIN_COLORS = {
  good: '#10b981',
  waterlogged: '#eab308',
  damaged: '#ef4444',
  traffic: '#8b5cf6',
  construction: '#f97316',
};

export default function LiveMapPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const markersLayerRef = useRef(null);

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

  const filteredRoads = DHAKA_ROADS.filter((road) => {
    const matchesCondition =
      selectedFilter === 'all' || road.condition === selectedFilter;
    const q = searchQuery.trim().toLowerCase();
    const matchesSearch =
      !q ||
      road.name.toLowerCase().includes(q) ||
      (road.area && road.area.toLowerCase().includes(q)) ||
      (road.landmark && road.landmark.toLowerCase().includes(q));
    return matchesCondition && matchesSearch;
  });

  const activeRoad =
    filteredRoads.find((r) => r.id === selectedRoadId) ||
    filteredRoads[0] ||
    DHAKA_ROADS[0];

  const activeMeta =
    CONDITION_META[activeRoad.condition] || CONDITION_META.good;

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

          markersLayerRef.current = window.L.layerGroup().addTo(map);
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

  useEffect(() => {
    const map = mapInstanceRef.current;
    const layerGroup = markersLayerRef.current;
    if (!map || !layerGroup || !window.L) return;

    layerGroup.clearLayers();

    filteredRoads.forEach((road) => {
      if (!Array.isArray(road.coords) || road.coords.length !== 2) return;
      const color = PIN_COLORS[road.condition] || '#10b981';
      const meta = CONDITION_META[road.condition] || CONDITION_META.good;
      const isSelected = road.id === activeRoad.id;

      const marker = window.L.circleMarker(road.coords, {
        radius: isSelected ? 12 : 9,
        fillColor: color,
        color: '#ffffff',
        weight: isSelected ? 3 : 2,
        opacity: 1,
        fillOpacity: 0.92,
      });

      marker.bindPopup(
        `<strong>${road.name}</strong><br/>Status: <b>${meta.label}</b><br/>Area: ${road.area || 'Unknown'}`
      );

      marker.on('click', () => {
        setSelectedRoadId(road.id);
      });

      marker.addTo(layerGroup);
    });

    if (Array.isArray(activeRoad.coords) && activeRoad.coords.length === 2) {
      map.panTo(activeRoad.coords, { animate: true });
    }
  }, [filteredRoads, activeRoad]);

  const handleFocusArea = (mode) => {
    setFocusArea(mode);
    const map = mapInstanceRef.current;
    if (!map) return;
    if (mode === 'nub') {
      map.setView(NUB_KAWLA_CENTER, 15, { animate: true });
    } else {
      map.setView(DHAKA_CENTER, 12, { animate: true });
    }
  };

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
                  focusArea === 'nub'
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
                  focusArea === 'dhaka'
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

              {Object.entries(CONDITION_META).map(([key, item]) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => setSelectedFilter(key)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-extrabold border transition cursor-pointer ${
                    selectedFilter === key
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : `${item.pillBg} hover:opacity-90`
                  }`}
                >
                  {item.emoji} {item.label}
                </button>
              ))}
            </div>

            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Filter road, Kawla, Ashkona..."
              className="w-full md:w-64 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-400"
            />
          </div>
        </section>

        {/* Map + Selected Road Details */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
          <div className="lg:col-span-7 bg-white/95 rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div className="relative h-[420px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-sky-50">
              <div ref={mapContainerRef} className="h-full w-full z-0" />

              {mapStatus !== 'ready' && (
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-50 via-sky-50 to-amber-50 p-5 flex flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="px-3 py-1 rounded-full bg-white/90 text-xs font-extrabold text-slate-800 border border-slate-200">
                      Dhaka Street Corridor Grid (NUB Kawla & Ashkona)
                    </span>
                    <span className="text-xs font-bold text-slate-500">
                      Click any road pin below
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 my-auto">
                    {filteredRoads.map((road) => {
                      const meta =
                        CONDITION_META[road.condition] || CONDITION_META.good;
                      const isSelected = road.id === activeRoad.id;
                      return (
                        <button
                          key={road.id}
                          type="button"
                          onClick={() => setSelectedRoadId(road.id)}
                          className={`text-left p-3 rounded-2xl border transition cursor-pointer ${
                            isSelected
                              ? 'bg-white border-indigo-500 shadow-sm ring-2 ring-indigo-200'
                              : 'bg-white/80 border-slate-200 hover:bg-white'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-extrabold text-slate-900 line-clamp-1">
                              {meta.emoji} {road.name}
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
              {filteredRoads.map((road) => {
                const meta =
                  CONDITION_META[road.condition] || CONDITION_META.good;
                const active = road.id === activeRoad.id;
                return (
                  <button
                    key={road.id}
                    type="button"
                    onClick={() => setSelectedRoadId(road.id)}
                    className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                      active
                        ? 'bg-slate-900 text-white border-slate-900'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {meta.emoji} {road.name}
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
                  {activeRoad.area || 'Unknown'}
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-extrabold border shrink-0 ${activeMeta.pillBg}`}
              >
                {activeMeta.emoji} {activeMeta.label || 'Unknown'}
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
                    {activeRoad.modeAdvice?.walk || 'Unknown'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-amber-50/70 border border-amber-100">
                  <span className="font-extrabold text-amber-900">🛺 Rickshaw: </span>
                  <span className="text-slate-700">
                    {activeRoad.modeAdvice?.rickshaw || 'Unknown'}
                  </span>
                </div>
                <div className="p-3 rounded-2xl bg-indigo-50/70 border border-indigo-100">
                  <span className="font-extrabold text-indigo-900">🚗 Car / CNG: </span>
                  <span className="text-slate-700">
                    {activeRoad.modeAdvice?.car || 'Unknown'}
                  </span>
                </div>
              </div>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
