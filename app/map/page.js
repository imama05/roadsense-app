'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const NUB_CAMPUS_CENTER = [23.8548, 90.4095];

const ZONE_BOUNDS = [
  [23.8435, 90.3995], // Ashkona / South-West
  [23.8655, 90.4195], // Kawla / North-East
];

const CORRIDORS = [
  {
    id: 'nub-kawla-masjid',
    name: 'NUB Permanent Campus & Kawla Jame Masjid',
    type: 'Campus & Main Stretch',
    area: 'Kawla, Dhaka',
    coords: [23.8548, 90.4095],
    status: 'Moderate Flow',
    color: '#4f46e5',
    note: 'Core campus road opposite Kawla Jame Masjid; busy during peak class arrival, departure, and prayer hours.',
  },
  {
    id: 'kawla-bazar-airport-road',
    name: 'Kawla Bazar – Airport Approach Road',
    type: 'Main Road',
    area: 'Kawla',
    coords: [23.8586, 90.4068],
    status: 'Busy / Watch',
    color: '#d97706',
    note: 'High commuter and local transport activity connecting upper Kawla toward the main highway approach.',
  },
  {
    id: 'ashkona-kawla-link-road',
    name: 'Ashkona – Kawla Connector Link Road',
    type: 'Link Road',
    area: 'Ashkona – Kawla',
    coords: [23.8514, 90.4115],
    status: 'Clear / Normal',
    color: '#059669',
    note: 'Key link road connecting Ashkona residential areas directly toward the Kawla & NUB campus zone.',
  },
  {
    id: 'ashkona-main-link',
    name: 'Ashkona Main Link Corridor',
    type: 'Link Road',
    area: 'Ashkona',
    coords: [23.8478, 90.4075],
    status: 'Moderate Flow',
    color: '#2563eb',
    note: 'Primary internal link road across Ashkona used by daily commuters, rickshaws, and local vans.',
  },
  {
    id: 'kawla-walking-lane',
    name: 'Kawla Inner Footpath & Walking Lane',
    type: 'Walking Road / Goli',
    area: 'Kawla Inner Zone',
    coords: [23.8559, 90.4126],
    status: 'Walkable / Narrow',
    color: '#7c3aed',
    note: 'Neighborhood walking lane and shortcut path used by students and local pedestrians.',
  },
  {
    id: 'ashkona-walking-path',
    name: 'Ashkona Goli & Pedestrian Path',
    type: 'Walking Road / Goli',
    area: 'Ashkona Inner Zone',
    coords: [23.8496, 90.4046],
    status: 'Check Water / Crowd',
    color: '#db2777',
    note: 'Inner walking lane and residential goli; helpful to check for crowding or waterlogging before walking.',
  },
];

export default function MapPage() {
  const mapContainerRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const [selectedCorridor, setSelectedCorridor] = useState(CORRIDORS[0]);
  const [filterType, setFilterType] = useState('All');
  const [rainSimActive, setRainSimActive] = useState(false);
  const [routeMode, setRouteMode] = useState('fastest');
  const [mapError, setMapError] = useState('');

  const filteredCorridors =
    filterType === 'All'
      ? CORRIDORS
      : CORRIDORS.filter((item) => item.type === filterType);

  useEffect(() => {
    let isMounted = true;

    async function initMap() {
      try {
        const L = (await import('leaflet')).default;
        await import('leaflet/dist/leaflet.css');

        if (!isMounted || !mapContainerRef.current) return;

        if (mapInstanceRef.current) {
          mapInstanceRef.current.remove();
          mapInstanceRef.current = null;
        }

        const map = L.map(mapContainerRef.current, {
          center: NUB_CAMPUS_CENTER,
          zoom: 15,
          minZoom: 14,
          maxZoom: 19,
        });

        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
          attribution: '&copy; OpenStreetMap contributors',
          maxZoom: 19,
        }).addTo(map);

        // Full Ashkona & Kawla Pilot Zone Box
        L.rectangle(ZONE_BOUNDS, {
          color: '#4f46e5',
          weight: 2,
          dashArray: '5, 6',
          fillColor: '#6366f1',
          fillOpacity: 0.05,
        })
          .addTo(map)
          .bindPopup('<strong>Pilot Zone</strong><br/>Ashkona & Kawla Coverage Area');

        // NUB Permanent Campus Marker
        const campusMarker = L.circleMarker(NUB_CAMPUS_CENTER, {
          radius: 11,
          color: '#312e81',
          weight: 3,
          fillColor: '#4f46e5',
          fillOpacity: 0.95,
        }).addTo(map);

        campusMarker.bindPopup(
          '<strong>NUB Permanent Campus</strong><br/>Kawla (Opposite Kawla Jame Masjid)'
        );

        // Main & Link Roads Line
        const mainAndLinkCoords = CORRIDORS.slice(0, 4).map((c) => c.coords);
        L.polyline(mainAndLinkCoords, {
          color: rainSimActive ? '#0284c7' : '#4f46e5',
          weight: 4,
          opacity: 0.75,
        }).addTo(map);

        // Walking Paths / Goli Line
        const walkingCoords = CORRIDORS.slice(4).map((c) => c.coords);
        L.polyline(walkingCoords, {
          color: rainSimActive ? '#0d9488' : '#7c3aed',
          weight: 2.5,
          dashArray: '4, 6',
          opacity: 0.8,
        }).addTo(map);

        // Corridor Markers
        CORRIDORS.forEach((corridor) => {
          const marker = L.circleMarker(corridor.coords, {
            radius: corridor.type.includes('Walking') ? 7 : 9,
            color: '#1e293b',
            weight: 2,
            fillColor: corridor.color,
            fillOpacity: 0.92,
          }).addTo(map);

          marker.bindPopup(
            `<strong>${corridor.name}</strong><br/>${corridor.type} · ${corridor.area}<br/>Status: ${
              rainSimActive ? 'Rain / Water Watch' : corridor.status
            }`
          );

          marker.on('click', () => {
            setSelectedCorridor(corridor);
          });
        });

        mapInstanceRef.current = map;
      } catch (err) {
        if (isMounted) {
          setMapError('Map could not load right now. Please check your connection or Leaflet package.');
        }
      }
    }

    initMap();

    return () => {
      isMounted = false;
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, [rainSimActive]);

  const focusCorridor = (corridor) => {
    setSelectedCorridor(corridor);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(corridor.coords, 17, { animate: true });
    }
  };

  const resetFullZone = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(ZONE_BOUNDS, { padding: [20, 20] });
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Full Ashkona & Kawla Coverage · NUB Campus
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Ashkona & Kawla Road, Link & Walking Map
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Centered on NUB Permanent Campus (opposite Kawla Jame Masjid), covering Ashkona & Kawla main roads, link roads, and walking lanes.
            </p>
          </div>
          <div className="flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => setRainSimActive((prev) => !prev)}
              className={`px-4 py-2.5 rounded-xl text-xs font-bold border transition ${
                rainSimActive
                  ? 'bg-sky-600 text-white border-sky-600'
                  : 'bg-sky-50 hover:bg-sky-100 text-sky-800 border-sky-200'
              }`}
            >
              {rainSimActive ? 'Rain Sim: ON' : 'Rain Sim: OFF'}
            </button>
            <button
              type="button"
              onClick={resetFullZone}
              className="px-4 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition"
            >
              Full Zone View
            </button>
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

        {/* Filter & Routing Mode Bar */}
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

        {/* Map + Corridor List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
            {mapError ? (
              <div className="h-[460px] rounded-2xl bg-slate-100 flex items-center justify-center p-6 text-center text-sm text-slate-600">
                {mapError}
              </div>
            ) : (
              <div
                ref={mapContainerRef}
                className="h-[460px] w-full rounded-2xl overflow-hidden z-0"
              />
            )}
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                Roads, Link Roads & Walking Paths
              </h2>
              <div className="max-h-[270px] overflow-y-auto pr-1 space-y-2">
                {filteredCorridors.map((corridor) => {
                  const active = selectedCorridor.id === corridor.id;
                  const displayStatus = rainSimActive ? 'Rain / Water Watch' : corridor.status;
                  return (
                    <button
                      key={corridor.id}
                      type="button"
                      onClick={() => focusCorridor(corridor)}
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
                          {displayStatus}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                {selectedCorridor.type} · {selectedCorridor.area} ·{' '}
                {routeMode === 'fastest' ? 'Fastest Priority' : 'Safer / Walkable Priority'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {selectedCorridor.name}
              </h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedCorridor.note}
              </p>
              <p className="text-[11px] text-slate-500 pt-2 border-t border-slate-100 leading-relaxed">
                Focused on Ashkona & Kawla around NUB Permanent Campus, with optional photo/video proof or community pilot inputs when needed.
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
