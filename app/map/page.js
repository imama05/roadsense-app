'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const NUB_CAMPUS_CENTER = [23.8548, 90.4095];

const ZONE_BOUNDS = [
  [23.8435, 90.3995],
  [23.8655, 90.4195],
];

const WEATHER_MODES = [
  {
    id: 'clear',
    label: 'Clear / Dry',
    temp: '29°C',
    condition: 'Dry & Clear Sky',
    impact: 'Normal road grip; walking lanes and link roads mostly dry.',
  },
  {
    id: 'drizzle',
    label: 'Light Drizzle',
    temp: '26°C',
    condition: 'Light Rain & Damp Surface',
    impact: 'Slightly slippery main/link roads; check low goli spots for dampness.',
  },
  {
    id: 'heavy_rain',
    label: 'Heavy Rain',
    temp: '24°C',
    condition: 'Heavy Shower & Runoff Watch',
    impact: 'Higher waterlogging risk on low walking lanes and congested stretches; prefer safer/walkable checks.',
  },
];

const CORRIDORS = [
  {
    id: 'nub-kawla-masjid',
    name: 'NUB Permanent Campus & Kawla Jame Masjid',
    type: 'Campus & Main Stretch',
    area: 'Kawla, Dhaka',
    coords: [23.8548, 90.4095],
    pos: { x: 54, y: 42 },
    baseStatus: 'Moderate Flow',
    rainStatus: 'Busy & Damp',
    heavyStatus: 'Slow / Water Watch',
    color: '#4f46e5',
    note: 'Opposite Kawla Jame Masjid in Kawla; busy during class and prayer timings.',
  },
  {
    id: 'kawla-bazar-airport-road',
    name: 'Kawla Bazar – Airport Approach Road',
    type: 'Main Road',
    area: 'Kawla',
    coords: [23.8586, 90.4068],
    pos: { x: 42, y: 24 },
    baseStatus: 'Busy / Watch',
    rainStatus: 'Slow / Slippery',
    heavyStatus: 'Congested / Runoff',
    color: '#d97706',
    note: 'Main road corridor in Kawla with heavy commuter movement.',
  },
  {
    id: 'ashkona-kawla-link-road',
    name: 'Ashkona – Kawla Connector Link Road',
    type: 'Link Road',
    area: 'Ashkona – Kawla',
    coords: [23.8514, 90.4115],
    pos: { x: 64, y: 60 },
    baseStatus: 'Clear / Normal',
    rainStatus: 'Moderate Flow',
    heavyStatus: 'Check Drainage',
    color: '#059669',
    note: 'Link road connecting Ashkona and Kawla around the NUB campus area.',
  },
  {
    id: 'ashkona-main-link',
    name: 'Ashkona Main Link Corridor',
    type: 'Link Road',
    area: 'Ashkona',
    coords: [23.8478, 90.4075],
    pos: { x: 45, y: 78 },
    baseStatus: 'Moderate Flow',
    rainStatus: 'Slower Flow',
    heavyStatus: 'Waterlogging Risk',
    color: '#2563eb',
    note: 'Main link road inside Ashkona used by local commuters.',
  },
  {
    id: 'kawla-walking-lane',
    name: 'Kawla Inner Footpath & Walking Lane',
    type: 'Walking Road / Goli',
    area: 'Kawla Inner Zone',
    coords: [23.8559, 90.4126],
    pos: { x: 72, y: 36 },
    baseStatus: 'Walkable / Narrow',
    rainStatus: 'Damp / Narrow',
    heavyStatus: 'Avoid / Slippery',
    color: '#7c3aed',
    note: 'Walking lane / goli in Kawla used by students and pedestrians.',
  },
  {
    id: 'ashkona-walking-path',
    name: 'Ashkona Goli & Pedestrian Path',
    type: 'Walking Road / Goli',
    area: 'Ashkona Inner Zone',
    coords: [23.8496, 90.4046],
    pos: { x: 30, y: 68 },
    baseStatus: 'Clear Footpath',
    rainStatus: 'Patchy Water',
    heavyStatus: 'Waterlogged Goli',
    color: '#db2777',
    note: 'Walking lane / goli in Ashkona; useful to check before walking in rain.',
  },
];

export default function MapPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);

  const [selectedCorridor, setSelectedCorridor] = useState(CORRIDORS[0]);
  const [filterType, setFilterType] = useState('All');
  const [weatherId, setWeatherId] = useState('clear');
  const [routeMode, setRouteMode] = useState('fastest');
  const [liveLeafletActive, setLiveLeafletActive] = useState(false);

  const activeWeather =
    WEATHER_MODES.find((w) => w.id === weatherId) || WEATHER_MODES[0];

  const getRoadStatus = (corridor) => {
    if (weatherId === 'heavy_rain') return corridor.heavyStatus;
    if (weatherId === 'drizzle') return corridor.rainStatus;
    return corridor.baseStatus;
  };

  const filteredCorridors =
    filterType === 'All'
      ? CORRIDORS
      : CORRIDORS.filter((item) => item.type === filterType);

  useEffect(() => {
    let isMounted = true;

    async function initLeaflet() {
      try {
        const leafletModule = await import('leaflet');
        const L = leafletModule.default || leafletModule;

        if (!isMounted || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = L.map(mapContainerRef.current, {
          center: NUB_CAMPUS_CENTER,
          zoom: 15,
          minZoom: 13,
          maxZoom: 19,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        L.rectangle(ZONE_BOUNDS, {
          color: '#4f46e5',
          weight: 2,
          dashArray: '5, 6',
          fillColor: '#6366f1',
          fillOpacity: 0.05,
        }).addTo(map);

        CORRIDORS.forEach((corridor) => {
          const marker = L.circleMarker(corridor.coords, {
            radius: corridor.type.includes('Walking') ? 7 : 9,
            color: '#1e293b',
            weight: 2,
            fillColor: corridor.color,
            fillOpacity: 0.92,
          }).addTo(map);

          marker.bindPopup(
            `<strong>${corridor.name}</strong><br/>${corridor.type} · ${getRoadStatus(corridor)}`
          );

          marker.on('click', () => {
            setSelectedCorridor(corridor);
          });
        });

        setTimeout(() => {
          if (mapInstanceRef.current) {
            mapInstanceRef.current.invalidateSize();
          }
        }, 200);

        mapInstanceRef.current = map;
        if (isMounted) setLiveLeafletActive(true);
      } catch {
        if (isMounted) setLiveLeafletActive(false);
      }
    }

    initLeaflet();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [weatherId]);

  const handleSelectCorridor = (corridor) => {
    setSelectedCorridor(corridor);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(corridor.coords, 17, { animate: true });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Map · Weather · Rastar Obostha (Ashkona & Kawla)
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Ashkona & Kawla Corridor Map & Road Status
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Centered on NUB Permanent Campus (opposite Kawla Jame Masjid), covering main roads, link roads, and walking lanes/goli.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              ← Home
            </Link>
            <Link
              href="/report"
              className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
            >
              + Report
            </Link>
          </div>
        </div>

        {/* Step 2: Weather Status Bar */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                Weather Status · Kawla & Ashkona
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900">
                {activeWeather.temp} · {activeWeather.condition}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              {activeWeather.impact}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {WEATHER_MODES.map((w) => (
              <button
                key={w.id}
                type="button"
                onClick={() => setWeatherId(w.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                  weatherId === w.id
                    ? 'bg-sky-600 text-white border-sky-600'
                    : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-200'
                }`}
              >
                {w.label}
              </button>
            ))}
          </div>
        </div>

        {/* Filter & Route Priority */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'Campus & Main Stretch', 'Main Road', 'Link Road', 'Walking Road / Goli'].map(
              (category) => (
                <button
                  key={category}
                  type="button"
                  onClick={() => setFilterType(category)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    filterType === category
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {category}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Route Priority:</span>
            {[
              { id: 'fastest', label: 'Fastest' },
              { id: 'safer_walk', label: 'Safer / Walkable' },
            ].map((mode) => (
              <button
                key={mode.id}
                type="button"
                onClick={() => setRouteMode(mode.id)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  routeMode === mode.id
                    ? 'bg-slate-900 text-white border-slate-900'
                    : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {mode.label}
              </button>
            ))}
          </div>
        </div>

        {/* Step 1 & Step 3: Map + Rastar Obostha */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm space-y-3">
            {/* Always-visible Interactive Corridor Canvas */}
            <div className="relative h-[380px] w-full rounded-2xl bg-gradient-to-br from-emerald-50 via-sky-50 to-indigo-50 border border-slate-200 overflow-hidden">
              {/* Grid lines */}
              <div
                className="absolute inset-0 opacity-35"
                style={{
                  backgroundImage:
                    'linear-gradient(to right, #cbd5e1 1px, transparent 1px), linear-gradient(to bottom, #cbd5e1 1px, transparent 1px)',
                  backgroundSize: '36px 36px',
                }}
              />

              {/* Main & Link Road lines */}
              <svg className="absolute inset-0 w-full h-full pointer-events-none" viewBox="0 0 100 100" preserveAspectRatio="none">
                <polyline
                  points="42,24 54,42 64,60 45,78"
                  fill="none"
                  stroke={weatherId === 'heavy_rain' ? '#0284c7' : '#4f46e5'}
                  strokeWidth="1.2"
                  strokeDasharray="2,1.5"
                />
                <polyline
                  points="72,36 54,42 30,68"
                  fill="none"
                  stroke="#7c3aed"
                  strokeWidth="0.9"
                  strokeDasharray="1.5,1.5"
                />
              </svg>

              {/* Clickable Corridor Nodes */}
              {filteredCorridors.map((c) => {
                const isSelected = selectedCorridor.id === c.id;
                return (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => handleSelectCorridor(c)}
                    style={{ left: `${c.pos.x}%`, top: `${c.pos.y}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-full text-[11px] font-bold shadow-sm border transition cursor-pointer ${
                      isSelected
                        ? 'bg-indigo-700 text-white border-white scale-105 z-20'
                        : 'bg-white text-slate-900 border-slate-300 hover:border-indigo-500 z-10'
                    }`}
                  >
                    {c.type === 'Campus & Main Stretch'
                      ? 'NUB Campus · Kawla'
                      : c.name.split(' ')[0] + ' (' + c.type.split(' ')[0] + ')'}
                  </button>
                );
              })}

              <div className="absolute bottom-3 left-3 right-3 bg-white/95 backdrop-blur-xs rounded-xl px-3.5 py-2 border border-slate-200 flex items-center justify-between text-[11px] text-slate-700">
                <span>
                  <strong>Zone:</strong> Ashkona & Kawla (Opposite Kawla Jame Masjid)
                </span>
                <span className="font-semibold text-indigo-700">
                  Weather: {activeWeather.label}
                </span>
              </div>
            </div>

            {/* Optional Leaflet container when tiles load */}
            <div
              ref={mapContainerRef}
              className={`w-full rounded-2xl overflow-hidden border border-slate-200 transition-all ${
                liveLeafletActive ? 'h-48 opacity-100' : 'h-0 opacity-0 pointer-events-none border-0'
              }`}
            />
          </div>

          {/* Right Column: Rastar Obostha List + Selected Road Details */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                Rastar Obostha (Road Condition)
              </h2>
              <div className="max-h-[250px] overflow-y-auto pr-1 space-y-2">
                {filteredCorridors.map((corridor) => {
                  const active = selectedCorridor.id === corridor.id;
                  const currentObostha = getRoadStatus(corridor);
                  return (
                    <button
                      key={corridor.id}
                      type="button"
                      onClick={() => handleSelectCorridor(corridor)}
                      className={`w-full text-left p-3 rounded-2xl border transition ${
                        active
                          ? 'bg-indigo-50 border-indigo-300'
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900">
                        {corridor.name}
                      </div>
                      <div className="flex items-center justify-between mt-1 gap-2">
                        <span className="text-[11px] text-slate-500">
                          {corridor.type} · {corridor.area}
                        </span>
                        <span className="text-[11px] font-bold text-indigo-700 shrink-0">
                          {currentObostha}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                {selectedCorridor.type} · {activeWeather.label} ·{' '}
                {routeMode === 'fastest' ? 'Fastest' : 'Safer / Walkable'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {selectedCorridor.name}
              </h3>
              <p className="text-xs font-bold text-slate-800">
                Rastar Obostha: <span className="text-indigo-700">{getRoadStatus(selectedCorridor)}</span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedCorridor.note}
              </p>
              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 leading-relaxed">
                Focused on Ashkona & Kawla around NUB Permanent Campus, with optional photo/video or community links when reporting.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
