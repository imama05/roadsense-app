'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';

const NUB_KAWLA_CENTER = [23.8548, 90.4095];
const DHAKA_BOUNDS = [
  [23.70, 90.33],
  [23.90, 90.46],
];

const WEATHER_PROFILES = [
  {
    id: 'clear',
    label: 'Clear / Dry',
    temp: '29°C',
    condition: 'Sunny & Dry',
    prediction:
      'Prediction: Dry roads around NUB Kawla & Ashkona. Most main & link roads are good (green); only active construction/pothole spots need caution.',
  },
  {
    id: 'light_rain',
    label: 'Light Rain',
    temp: '26°C',
    condition: 'Light Shower',
    prediction:
      'Prediction: Light rain makes surfaces damp. Link roads & low goli stretches may shift from good to caution/wet slowdown.',
  },
  {
    id: 'heavy_rain',
    label: 'Heavy Rain',
    temp: '24°C',
    condition: 'Heavy Rain & Runoff',
    prediction:
      'Prediction: Heavy rain increases waterlogging/bad road risk on low link roads and walking lanes near Kawla & Ashkona.',
  },
];

const DEMO_ROADS = [
  {
    id: 'nub-kawla-stretch',
    name: 'NUB Permanent Campus & Kawla Jame Masjid Road',
    area: 'Kawla (Opposite Kawla Jame Masjid)',
    kind: 'Campus & Main Stretch',
    coords: [
      [23.8565, 90.4085],
      [23.8548, 90.4095],
      [23.8528, 90.4106],
    ],
    pin: [23.8548, 90.4095],
    clearState: { label: 'Valo / Good', tone: 'good', color: '#16a34a', desc: 'Smooth movement around NUB Campus & Kawla Jame Masjid.' },
    rainState: { label: 'Kharap / Slow & Wet', tone: 'bad', color: '#dc2626', desc: 'Wet surface & peak commuter slowdown near campus.' },
    heavyState: { label: 'Kharap / Water & Jam', tone: 'water', color: '#2563eb', desc: 'Water accumulation & heavy slowdown predicted in heavy rain.' },
  },
  {
    id: 'kawla-airport-main',
    name: 'Kawla Bazar – Ashkona Main Corridor',
    area: 'Kawla – Ashkona',
    kind: 'Main Road',
    coords: [
      [23.8595, 90.4062],
      [23.8548, 90.4095],
      [23.8485, 90.4112],
    ],
    pin: [23.8582, 90.4071],
    clearState: { label: 'Construction / Caution', tone: 'construction', color: '#ea580c', desc: 'Ongoing road/drainage work & lane narrowing on parts of the stretch.' },
    rainState: { label: 'Kharap / Congested', tone: 'bad', color: '#dc2626', desc: 'Slippery work zone + traffic slowdown during light rain.' },
    heavyState: { label: 'Kharap / Waterlogged', tone: 'water', color: '#2563eb', desc: 'High risk of water pooling & severe jam in heavy rain.' },
  },
  {
    id: 'ashkona-link-1',
    name: 'Ashkona – Kawla Link Road (Demo)',
    area: 'Ashkona – Kawla',
    kind: 'Link Road',
    coords: [
      [23.8528, 90.4106],
      [23.8505, 90.4138],
      [23.8476, 90.4122],
    ],
    pin: [23.8505, 90.4138],
    clearState: { label: 'Valo / Good', tone: 'good', color: '#16a34a', desc: 'Good connector link road between Ashkona and Kawla.' },
    rainState: { label: 'Construction / Watch', tone: 'construction', color: '#ea580c', desc: 'Damp surface with minor utility/repair watch.' },
    heavyState: { label: 'Kharap / Pani Jome', tone: 'water', color: '#2563eb', desc: 'Predicted waterlogging on low link pocket during heavy rain.' },
  },
  {
    id: 'ashkona-inner-link',
    name: 'Ashkona Inner Link & Walking Goli (Demo)',
    area: 'Ashkona',
    kind: 'Link / Walking Goli',
    coords: [
      [23.8485, 90.4112],
      [23.8468, 90.4078],
      [23.8452, 90.4045],
    ],
    pin: [23.8468, 90.4078],
    clearState: { label: 'Valo / Walkable', tone: 'good', color: '#16a34a', desc: 'Clear internal link & walking lane in dry weather.' },
    rainState: { label: 'Kharap / Slippery Goli', tone: 'bad', color: '#dc2626', desc: 'Narrow/slippery lane in light rain; walk carefully.' },
    heavyState: { label: 'Kharap / Waterlogged', tone: 'water', color: '#2563eb', desc: 'Low goli waterlogging predicted under heavy rain.' },
  },
];

export default function MapPage() {
  const mapRef = useRef(null);
  const mapInstanceRef = useRef(null);
  const layerGroupRef = useRef(null);

  const [weatherId, setWeatherId] = useState('clear');
  const [selectedRoad, setSelectedRoad] = useState(DEMO_ROADS[0]);
  const [filterTone, setFilterTone] = useState('all');

  const weather =
    WEATHER_PROFILES.find((w) => w.id === weatherId) || WEATHER_PROFILES[0];

  const getRoadCondition = (road) => {
    if (weatherId === 'heavy_rain') return road.heavyState;
    if (weatherId === 'light_rain') return road.rainState;
    return road.clearState;
  };

  const visibleRoads = DEMO_ROADS.filter((road) => {
    if (filterTone === 'all') return true;
    return getRoadCondition(road).tone === filterTone;
  });

  useEffect(() => {
    let active = true;

    async function setupMap() {
      try {
        const leafletMod = await import('leaflet');
        const L = leafletMod.default || leafletMod;

        if (!active || !mapRef.current) return;

        if (!mapInstanceRef.current) {
          const map = L.map(mapRef.current, {
            center: NUB_KAWLA_CENTER,
            zoom: 15,
            minZoom: 11,
            maxZoom: 18,
          });

          // Google-like clean street tiles (Carto Voyager / OSM) covering all of Dhaka
          L.tileLayer('https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png', {
            attribution: '&copy; OpenStreetMap &copy; CARTO',
            subdomains: 'abcd',
            maxZoom: 19,
          }).addTo(map);

          layerGroupRef.current = L.layerGroup().addTo(map);
          mapInstanceRef.current = map;

          setTimeout(() => {
            if (mapInstanceRef.current) {
              mapInstanceRef.current.invalidateSize();
            }
          }, 150);
        }

        const group = layerGroupRef.current;
        if (!group) return;
        group.clearLayers();

        // NUB Permanent Campus marker (opposite Kawla Jame Masjid)
        const nubMarker = L.circleMarker(NUB_KAWLA_CENTER, {
          radius: 10,
          color: '#1e1b4b',
          weight: 3,
          fillColor: '#4f46e5',
          fillOpacity: 0.95,
        }).addTo(group);

        nubMarker.bindPopup(
          '<strong>NUB Permanent Campus</strong><br/>Kawla (Opposite Kawla Jame Masjid)'
        );

        // Colored demo road polylines (Good = Green, Construction = Orange, Bad = Red, Water = Blue)
        visibleRoads.forEach((road) => {
          const cond = getRoadCondition(road);
          const isSelected = selectedRoad.id === road.id;

          const line = L.polyline(road.coords, {
            color: cond.color,
            weight: isSelected ? 8 : 6,
            opacity: 0.92,
          }).addTo(group);

          line.bindPopup(
            `<strong>${road.name}</strong><br/>Status: <b>${cond.label}</b><br/>${cond.desc}`
          );

          line.on('click', () => {
            setSelectedRoad(road);
          });

          const marker = L.circleMarker(road.pin, {
            radius: isSelected ? 8 : 6,
            color: '#ffffff',
            weight: 2,
            fillColor: cond.color,
            fillOpacity: 1,
          }).addTo(group);

          marker.bindPopup(
            `<strong>${road.name}</strong><br/>${cond.label}`
          );

          marker.on('click', () => {
            setSelectedRoad(road);
          });
        });
      } catch {
        // Fallback UI remains usable if tile/leaflet script is blocked
      }
    }

    setupMap();

    return () => {
      active = false;
    };
  }, [weatherId, filterTone, selectedRoad]);

  useEffect(() => {
    return () => {
      if (mapInstanceRef.current) {
        mapInstanceRef.current.remove();
        mapInstanceRef.current = null;
      }
    };
  }, []);

  const focusNubKawla = () => {
    setSelectedRoad(DEMO_ROADS[0]);
    if (mapInstanceRef.current) {
      mapInstanceRef.current.setView(NUB_KAWLA_CENTER, 15, { animate: true });
    }
  };

  const focusFullDhaka = () => {
    if (mapInstanceRef.current) {
      mapInstanceRef.current.fitBounds(DHAKA_BOUNDS, { padding: [15, 15] });
    }
  };

  const activeCondition = getRoadCondition(selectedRoad);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Full Dhaka Map · NUB Kawla & Ashkona Focus
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              RoadSense Live Map, Weather & Road Condition
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              Full Dhaka street map centered on NUB Permanent Campus (opposite Kawla Jame Masjid) & Ashkona, with demo road condition colors and weather prediction.
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={focusNubKawla}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition"
            >
              NUB Kawla & Ashkona
            </button>
            <button
              type="button"
              onClick={focusFullDhaka}
              className="px-3.5 py-2.5 rounded-xl bg-emerald-50 hover:bg-emerald-100 text-emerald-800 border border-emerald-200 text-xs font-bold transition"
            >
              Full Dhaka View
            </button>
            <Link
              href="/"
              className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              ← Home
            </Link>
            <Link
              href="/report"
              className="px-3.5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition"
            >
              + Report
            </Link>
          </div>
        </div>

        {/* Weather + Prediction Card */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
          <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
            <div className="flex items-center gap-2.5 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                Weather & Prediction
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900">
                {weather.temp} · {weather.condition}
              </span>
            </div>

            <div className="flex flex-wrap gap-2">
              {WEATHER_PROFILES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setWeatherId(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    weatherId === item.id
                      ? 'bg-sky-600 text-white border-sky-600'
                      : 'bg-sky-50 hover:bg-sky-100 text-sky-900 border-sky-200'
                  }`}
                >
                  {item.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 bg-sky-50/70 border border-sky-100 rounded-2xl p-3.5 leading-relaxed">
            {weather.prediction}
          </p>
        </div>

        {/* Road Condition Color Filter Legend */}
        <div className="flex flex-wrap items-center gap-2">
          <span className="text-xs font-bold text-slate-500 mr-1">Road Condition:</span>
          {[
            { id: 'all', label: 'All Roads' },
            { id: 'good', label: '🟢 Valo / Good' },
            { id: 'construction', label: '🟠 Construction / Watch' },
            { id: 'bad', label: '🔴 Kharap / Slow' },
            { id: 'water', label: '🔵 Water / Rain Risk' },
          ].map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setFilterTone(f.id)}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                filterTone === f.id
                  ? 'bg-indigo-600 text-white border-indigo-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        {/* Map + Road List */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
            <div
              ref={mapRef}
              className="h-[450px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 z-0"
            />
            <p className="text-[11px] text-slate-500 mt-2.5 px-1">
              Full Dhaka street map is active — zoom out for all of Dhaka or click colored road lines/pins around NUB Permanent Campus (Kawla) & Ashkona.
            </p>
          </div>

          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                Demo Roads (Valo vs Kharap)
              </h2>
              <div className="max-h-[250px] overflow-y-auto pr-1 space-y-2">
                {visibleRoads.map((road) => {
                  const cond = getRoadCondition(road);
                  const active = selectedRoad.id === road.id;
                  return (
                    <button
                      key={road.id}
                      type="button"
                      onClick={() => {
                        setSelectedRoad(road);
                        if (mapInstanceRef.current) {
                          mapInstanceRef.current.setView(road.pin, 16, { animate: true });
                        }
                      }}
                      className={`w-full text-left p-3 rounded-2xl border transition ${
                        active
                          ? 'bg-indigo-50 border-indigo-300'
                          : 'bg-slate-50/70 border-slate-200 hover:bg-slate-100/70'
                      }`}
                    >
                      <div className="text-xs font-extrabold text-slate-900">
                        {road.name}
                      </div>
                      <div className="flex items-center justify-between mt-1 gap-2">
                        <span className="text-[11px] text-slate-500">{road.area}</span>
                        <span
                          className="text-[11px] font-bold shrink-0"
                          style={{ color: cond.color }}
                        >
                          {cond.label}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                {selectedRoad.kind} · {weather.label}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {selectedRoad.name}
              </h3>
              <p className="text-xs font-bold" style={{ color: activeCondition.color }}>
                Condition: {activeCondition.label}
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {activeCondition.desc}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
