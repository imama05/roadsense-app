'use client';

import { useEffect, useRef, useState } from 'react';
import Link from 'next/link';
import Navbar from '@/components/Navbar';
import {
  CONDITION_META,
  DHAKA_ROADS,
  FULL_DHAKA_CENTER,
  NUB_KAWLA_CENTER,
} from '@/lib/roadData';

const WEATHER_MODES = [
  {
    id: 'sunny',
    emoji: '☀️',
    label: 'রোদ / Clear Sky',
    temp: '30°C',
    rainfall: '0.0 mm',
    humidity: '58%',
    risk: 'Low Risk',
    note: '☀️ রোদেলা আবহাওয়া: NUB Kawla ও Ashkona-র প্রধান সড়কগুলো শুকনো রয়েছে; শুধু চলমান Construction জোনগুলোতে সতর্কতা প্রয়োজন।',
  },
  {
    id: 'light_rain',
    emoji: '🌦️',
    label: 'হালকা বৃষ্টি / Light Rain',
    temp: '26°C',
    rainfall: '4.2 mm',
    humidity: '84%',
    risk: 'Moderate Risk (Potential)',
    note: '🌦️ হালকা বৃষ্টি: নিচু গলি ও লিংক রোডে পানি জমার সম্ভাব্য ঝুঁকি বাড়ছে (এটি আবহাওয়াভিত্তিক ঝুঁকি, নিশ্চিত জলাবদ্ধতা নয়)।',
  },
  {
    id: 'heavy_rain',
    emoji: '⛈️',
    label: 'ভারী বৃষ্টি / Heavy Rain',
    temp: '24°C',
    rainfall: '18.5 mm',
    humidity: '93%',
    risk: 'High Risk (Potential)',
    note: '⛈️ ভারী বৃষ্টি সতর্কতা: Ashkona ও Kawla-র নিচু রাস্তায় জলাবদ্ধতার উচ্চ ঝুঁকি রয়েছে; বিকল্প উঁচু রুট ব্যবহারের পরামর্শ দেওয়া হচ্ছে।',
  },
];

export default function LiveMapPage() {
  const mapRef = useRef(null);
  const mapInstance = useRef(null);
  const layerRef = useRef(null);

  const [selectedRoad, setSelectedRoad] = useState(DHAKA_ROADS[0]);
  const [filterCond, setFilterCond] = useState('all');
  const [weatherMode, setWeatherMode] = useState('light_rain');
  const [mapLoaded, setMapLoaded] = useState(false);

  const weather =
    WEATHER_MODES.find((w) => w.id === weatherMode) || WEATHER_MODES[1];

  const visibleRoads = DHAKA_ROADS.filter((r) =>
    filterCond === 'all' ? true : r.condition === filterCond
  );

  useEffect(() => {
    let active = true;

    async function initMap() {
      try {
        const leaflet = await import('leaflet');
        const L = leaflet.default || leaflet;
        if (!active || !mapRef.current) return;

        if (!mapInstance.current) {
          const map = L.map(mapRef.current, {
            center: NUB_KAWLA_CENTER,
            zoom: 15,
            minZoom: 11,
            maxZoom: 18,
          });

          L.tileLayer(
            'https://{s}.basemaps.cartocdn.com/rastertiles/voyager/{z}/{x}/{y}{r}.png',
            {
              attribution: '&copy; OpenStreetMap &copy; CARTO',
              subdomains: 'abcd',
              maxZoom: 19,
            }
          ).addTo(map);

          layerRef.current = L.layerGroup().addTo(map);
          mapInstance.current = map;
          setTimeout(() => mapInstance.current?.invalidateSize(), 150);
        }

        const group = layerRef.current;
        if (!group) return;
        group.clearLayers();

        L.circle(NUB_KAWLA_CENTER, {
          radius: 420,
          color: '#4f46e5',
          weight: 2,
          fillColor: '#6366f1',
          fillOpacity: 0.09,
        }).addTo(group);

        const nubMarker = L.circleMarker(NUB_KAWLA_CENTER, {
          radius: 10,
          color: '#1e1b4b',
          weight: 3,
          fillColor: '#4f46e5',
          fillOpacity: 1,
        }).addTo(group);

        nubMarker.bindPopup(
          '<strong>Northern University Bangladesh (NUB)</strong><br/>Permanent Campus, Kawla (Opposite Kawla Jame Masjid)'
        );

        visibleRoads.forEach((road) => {
          const meta = CONDITION_META[road.condition] || CONDITION_META.good;
          const isSelected = selectedRoad.id === road.id;

          const poly = L.polyline(road.coords, {
            color: meta.color,
            weight: isSelected ? 9 : 6,
            opacity: 0.92,
          }).addTo(group);

          poly.bindPopup(
            `<strong>${road.name}</strong><br/>${meta.badge}<br/>Latest Update: ${road.latestUpdate || 'Unknown'}`
          );
          poly.on('click', () => setSelectedRoad(road));

          const dot = L.circleMarker(road.pin, {
            radius: isSelected ? 8 : 6,
            color: '#ffffff',
            weight: 2,
            fillColor: meta.color,
            fillOpacity: 1,
          }).addTo(group);

          dot.on('click', () => setSelectedRoad(road));
        });

        if (active) setMapLoaded(true);
      } catch {
        if (active) setMapLoaded(false);
      }
    }

    initMap();
    return () => {
      active = false;
    };
  }, [filterCond, selectedRoad]);

  useEffect(() => {
    return () => {
      if (mapInstance.current) {
        mapInstance.current.remove();
        mapInstance.current = null;
      }
    };
  }, []);

  const selectedMeta =
    CONDITION_META[selectedRoad.condition] || CONDITION_META.good;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 space-y-5">
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-xs space-y-3">
          <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3">
            <div className="flex flex-wrap items-center gap-3">
              <span className="text-2xl">{weather.emoji}</span>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-extrabold text-slate-900">
                    {weather.temp} · {weather.label}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-800">
                    Rainfall: {weather.rainfall}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-700">
                    Humidity: {weather.humidity}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800">
                    {weather.risk}
                  </span>
                </div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {WEATHER_MODES.map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => setWeatherMode(m.id)}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                    weatherMode === m.id
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                  }`}
                >
                  {m.emoji} {m.label}
                </button>
              ))}
            </div>
          </div>

          <p className="text-xs sm:text-sm text-slate-700 bg-sky-50/80 border border-sky-100 rounded-2xl px-4 py-2.5">
            {weather.note}
          </p>
        </div>

        <div className="flex flex-col lg:flex-row lg:items-center lg:justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200/80">
          <div className="flex flex-wrap items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterCond('all')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                filterCond === 'all'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              All Roads
            </button>
            {Object.entries(CONDITION_META).map(([key, meta]) => (
              <button
                key={key}
                type="button"
                onClick={() => setFilterCond(key)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                  filterCond === key ? 'ring-2 ring-indigo-400' : ''
                } ${meta.pillBg}`}
              >
                {meta.badge}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              type="button"
              onClick={() =>
                mapInstance.current?.setView(NUB_KAWLA_CENTER, 15, { animate: true })
              }
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-indigo-50 text-indigo-700 border border-indigo-200"
            >
              Focus NUB Kawla
            </button>
            <button
              type="button"
              onClick={() =>
                mapInstance.current?.setView(FULL_DHAKA_CENTER, 12, { animate: true })
              }
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-emerald-50 text-emerald-700 border border-emerald-200"
            >
              Full Dhaka View
            </button>
            <a
              href="https://www.google.com/maps/@23.8548,90.4095,15z"
              target="_blank"
              rel="noreferrer"
              className="px-3 py-1.5 rounded-xl text-xs font-bold bg-amber-50 text-amber-900 border border-amber-200"
            >
              Google Maps ↗
            </a>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-7 bg-white rounded-3xl p-4 border border-slate-200/80 shadow-xs space-y-3">
            <div
              ref={mapRef}
              className="h-[460px] w-full rounded-2xl overflow-hidden border border-slate-200 bg-slate-100 z-0"
            />
            <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-500 px-1">
              <span>
                {mapLoaded
                  ? 'Full Dhaka street map active · Highlighted: NUB Permanent Campus (Kawla) & Ashkona'
                  : 'Loading Dhaka street map tiles...'}
              </span>
              <span className="font-semibold text-slate-700">
                Click any colored road to inspect history
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1">
              {visibleRoads.map((road) => {
                const m = CONDITION_META[road.condition] || CONDITION_META.good;
                return (
                  <button
                    key={road.id}
                    type="button"
                    onClick={() => {
                      setSelectedRoad(road);
                      mapInstance.current?.setView(road.pin, 16, { animate: true });
                    }}
                    className={`text-left p-3 rounded-2xl border transition ${
                      selectedRoad.id === road.id
                        ? 'bg-indigo-50/70 border-indigo-400'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200/80'
                    }`}
                  >
                    <p className="text-xs font-extrabold text-slate-900 truncate">
                      {road.name}
                    </p>
                    <p className="text-[11px] font-bold mt-0.5" style={{ color: m.color }}>
                      {m.badge}
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="lg:col-span-5 bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-4">
            <div className="flex items-start justify-between gap-2">
              <div>
                <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                  Road History & Condition Details
                </span>
                <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                  {selectedRoad.name || 'Unknown'}
                </h2>
                <p className="text-xs text-slate-500">{selectedRoad.area || 'Unknown'}</p>
              </div>
              <span className={`px-2.5 py-1 rounded-full text-xs font-bold border shrink-0 ${selectedMeta.pillBg}`}>
                {selectedMeta.label}
              </span>
            </div>

            <div className="flex flex-wrap gap-2 text-[11px]">
              <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 font-semibold">
                ⏱️ {selectedRoad.freshness || 'Unknown'}
              </span>
              <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 font-semibold">
                🛡️ Confidence: {selectedRoad.confidence || 'Unknown'}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2.5 text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Current Condition</span>
                <span className="font-extrabold text-slate-900">
                  {selectedMeta.label || 'Unknown'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">First Reported</span>
                <span className="font-extrabold text-slate-900">
                  {selectedRoad.firstReported || 'Unknown'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Duration</span>
                <span className="font-extrabold text-slate-900">
                  {selectedRoad.duration || 'Unknown'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Latest Update</span>
                <span className="font-extrabold text-slate-900">
                  {selectedRoad.latestUpdate || 'Unknown'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Previous Condition</span>
                <span className="font-extrabold text-slate-900">
                  {selectedRoad.previousCondition || 'Unknown'}
                </span>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-100">
                <span className="text-slate-500 block">Repair Tracking</span>
                <span className="font-extrabold text-slate-900">
                  {selectedRoad.repairStatus || 'Unknown'}
                </span>
              </div>
            </div>

            <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-100 space-y-1.5 text-xs">
              <p className="font-extrabold text-indigo-900">
                🚶 Transport Accessibility & Alternative Route
              </p>
              <p className="text-slate-700">
                <strong>Walking:</strong> {selectedRoad.accessibility?.walking || 'Unknown'} ·{' '}
                <strong>Rickshaw:</strong> {selectedRoad.accessibility?.rickshaw || 'Unknown'} ·{' '}
                <strong>Car:</strong> {selectedRoad.accessibility?.car || 'Unknown'}
              </p>
              <p className="text-emerald-800 font-bold">
                ↪ Alternative Route: {selectedRoad.alternativeRoute || 'Unknown'}
              </p>
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-slate-800">📸 Recent Photos</p>
              {selectedRoad.recentPhotos && selectedRoad.recentPhotos.length > 0 ? (
                <div className="grid grid-cols-1 gap-2">
                  {selectedRoad.recentPhotos.map((p, idx) => (
                    <div
                      key={idx}
                      className="p-3 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-700 font-medium"
                    >
                      {p.caption}
                    </div>
                  ))}
                </div>
              ) : (
                <div className="p-3 rounded-2xl bg-slate-50 border border-dashed border-slate-200 text-xs font-bold text-slate-500">
                  Unknown (No verified road photo uploaded yet)
                </div>
              )}
            </div>

            <div className="space-y-1.5">
              <p className="text-xs font-extrabold text-slate-800">🗂️ Report History</p>
              {selectedRoad.reportHistory && selectedRoad.reportHistory.length > 0 ? (
                <div className="space-y-1.5">
                  {selectedRoad.reportHistory.map((item, i) => (
                    <div
                      key={i}
                      className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 text-xs flex items-start justify-between gap-2"
                    >
                      <span className="text-slate-700">
                        <strong>{item.status}:</strong> {item.note}
                      </span>
                      <span className="text-[11px] text-slate-400 shrink-0">{item.date}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="text-xs font-bold text-slate-500">Unknown</p>
              )}
            </div>

            <div className="pt-2 flex items-center justify-between text-xs border-t border-slate-100">
              <Link href="/history" className="font-bold text-indigo-600 hover:underline">
                Open Full Road History →
              </Link>
              <Link href="/report" className="font-bold text-rose-600 hover:underline">
                + Submit Update
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
