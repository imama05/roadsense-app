'use client';

import { useState } from 'react';
import Link from 'next/link';

const WEATHER_OPTIONS = [
  {
    id: 'clear',
    label: 'Clear / Dry',
    temp: '29°C',
    status: 'Dry & Normal',
    summary: 'Road surface is dry; main roads, link roads, and walking lanes are mostly clear.',
  },
  {
    id: 'drizzle',
    label: 'Light Rain',
    temp: '26°C',
    status: 'Wet & Slightly Slippery',
    summary: 'Light rain makes road surfaces damp and slows down peak movement around Kawla & Ashkona.',
  },
  {
    id: 'heavy_rain',
    label: 'Heavy Rain',
    temp: '24°C',
    status: 'Waterlogging Watch',
    summary: 'Heavy rain increases water accumulation risk on low walking lanes/goli and busy stretches.',
  },
];

const ROADS_DATA = [
  {
    id: 'nub-campus-kawla',
    name: 'NUB Permanent Campus & Kawla Jame Masjid',
    category: 'Campus & Main Stretch',
    area: 'Kawla, Dhaka',
    x: 54,
    y: 44,
    clearObostha: 'Clear / Normal Flow',
    rainObostha: 'Slow / Damp Stretch',
    heavyObostha: 'Heavy Slowdown / Watch',
    details: 'Opposite Kawla Jame Masjid in Kawla; core student and commuter point.',
  },
  {
    id: 'kawla-bazar-road',
    name: 'Kawla Bazar – Airport Approach Road',
    category: 'Main Road',
    area: 'Kawla',
    x: 41,
    y: 23,
    clearObostha: 'Busy / Steady Flow',
    rainObostha: 'Congested / Wet Road',
    heavyObostha: 'Traffic Jam / Runoff',
    details: 'Main road corridor in Kawla with heavy daily transport.',
  },
  {
    id: 'ashkona-kawla-link',
    name: 'Ashkona – Kawla Connector Link Road',
    category: 'Link Road',
    area: 'Ashkona – Kawla',
    x: 64,
    y: 62,
    clearObostha: 'Smooth Link Flow',
    rainObostha: 'Moderate / Wet',
    heavyObostha: 'Drainage Watch',
    details: 'Key link road connecting Ashkona and Kawla near NUB Campus.',
  },
  {
    id: 'ashkona-main-link',
    name: 'Ashkona Main Link Road',
    category: 'Link Road',
    area: 'Ashkona',
    x: 44,
    y: 80,
    clearObostha: 'Moderate Flow',
    rainObostha: 'Slower / Slippery',
    heavyObostha: 'Waterlogging Risk',
    details: 'Primary internal link road across Ashkona.',
  },
  {
    id: 'kawla-walking-goli',
    name: 'Kawla Walking Lane & Goli',
    category: 'Walking Road / Goli',
    area: 'Kawla Inner Zone',
    x: 74,
    y: 34,
    clearObostha: 'Walkable / Open',
    rainObostha: 'Damp / Narrow Path',
    heavyObostha: 'Slippery / Check Water',
    details: 'Pedestrian walking lane / goli used around Kawla and campus.',
  },
  {
    id: 'ashkona-walking-goli',
    name: 'Ashkona Walking Lane & Goli',
    category: 'Walking Road / Goli',
    area: 'Ashkona Inner Zone',
    x: 27,
    y: 66,
    clearObostha: 'Walkable / Normal',
    rainObostha: 'Patchy Dampness',
    heavyObostha: 'Waterlogged Goli Risk',
    details: 'Inner walking lane / goli in Ashkona; check before walking during rain.',
  },
];

export default function MapPage() {
  const [selectedRoad, setSelectedRoad] = useState(ROADS_DATA[0]);
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [weatherId, setWeatherId] = useState('clear');
  const [priority, setPriority] = useState('fastest');

  const currentWeather =
    WEATHER_OPTIONS.find((item) => item.id === weatherId) || WEATHER_OPTIONS[0];

  const getObostha = (road) => {
    if (weatherId === 'heavy_rain') return road.heavyObostha;
    if (weatherId === 'drizzle') return road.rainObostha;
    return road.clearObostha;
  };

  const visibleRoads =
    selectedCategory === 'All'
      ? ROADS_DATA
      : ROADS_DATA.filter((r) => r.category === selectedCategory);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              1. Map · 2. Weather · 3. Rastar Obostha
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Ashkona & Kawla Corridor Map
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              NUB Permanent Campus (opposite Kawla Jame Masjid), Ashkona & Kawla main roads, link roads, and walking lanes/goli.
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

        {/* Weather Section */}
        <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-xs font-extrabold uppercase tracking-wider text-sky-700">
                Weather (Kawla & Ashkona)
              </span>
              <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-sky-100 text-sky-900">
                {currentWeather.temp} · {currentWeather.status}
              </span>
            </div>
            <p className="text-xs sm:text-sm text-slate-600">
              {currentWeather.summary}
            </p>
          </div>

          <div className="flex flex-wrap gap-2 shrink-0">
            {WEATHER_OPTIONS.map((w) => (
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

        {/* Filter & Priority Bar */}
        <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
          <div className="flex flex-wrap gap-2">
            {['All', 'Campus & Main Stretch', 'Main Road', 'Link Road', 'Walking Road / Goli'].map(
              (cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
                    selectedCategory === cat
                      ? 'bg-indigo-600 text-white border-indigo-600'
                      : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
                  }`}
                >
                  {cat}
                </button>
              )
            )}
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-500">Priority:</span>
            <button
              type="button"
              onClick={() => setPriority('fastest')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                priority === 'fastest'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Fastest
            </button>
            <button
              type="button"
              onClick={() => setPriority('walkable')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition ${
                priority === 'walkable'
                  ? 'bg-slate-900 text-white border-slate-900'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              Safer / Walkable
            </button>
          </div>
        </div>

        {/* Map + Rastar Obostha */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Google-Map Style Street Surface */}
          <div className="lg:col-span-2 bg-white rounded-3xl p-4 border border-slate-200/80 shadow-sm">
            <div className="relative h-[440px] w-full rounded-2xl bg-[#f3efe6] border border-slate-300 overflow-hidden select-none">
              <svg
                className="absolute inset-0 w-full h-full pointer-events-none"
                viewBox="0 0 100 100"
                preserveAspectRatio="none"
              >
                {/* City Blocks & Park Surface */}
                <rect x="0" y="0" width="100" height="100" fill="#f3efe6" />
                <polygon points="8,12 36,10 34,36 10,34" fill="#e6edd8" />
                <polygon points="62,14 92,16 90,42 64,38" fill="#dcead5" />
                <polygon points="14,52 38,54 36,88 12,86" fill="#e8e2d5" />
                <polygon points="60,54 88,56 86,88 58,86" fill="#e4e9d8" />

                {/* Minor Goli / Local Streets (White with grey border) */}
                <path
                  d="M 12 28 L 88 30 M 22 10 L 24 90 M 76 12 L 74 90 M 15 72 L 85 70"
                  stroke="#cbd5e1"
                  strokeWidth="2.4"
                  fill="none"
                />
                <path
                  d="M 12 28 L 88 30 M 22 10 L 24 90 M 76 12 L 74 90 M 15 72 L 85 70"
                  stroke="#ffffff"
                  strokeWidth="1.5"
                  fill="none"
                />

                {/* Main Corridor Road (Warm amber/yellow arterial road like Google Maps) */}
                <path
                  d="M 41 23 L 54 44 L 64 62 L 44 80"
                  stroke="#d97706"
                  strokeWidth="3.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />
                <path
                  d="M 41 23 L 54 44 L 64 62 L 44 80"
                  stroke={weatherId === 'heavy_rain' ? '#38bdf8' : '#fde047'}
                  strokeWidth="2.5"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  fill="none"
                />

                {/* Walking Lanes / Goli Connector */}
                <path
                  d="M 74 34 L 54 44 L 27 66"
                  stroke="#7c3aed"
                  strokeWidth="1.5"
                  strokeDasharray="2.2,1.6"
                  fill="none"
                />
              </svg>

              {/* Street Surface Labels */}
              <span className="absolute top-3 left-3 px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-600 border border-slate-200">
                Ashkona Sector
              </span>
              <span className="absolute top-3 right-3 px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-600 border border-slate-200">
                Kawla · Opposite Kawla Jame Masjid
              </span>

              {/* Clickable Corridor Pins */}
              {visibleRoads.map((road) => {
                const active = selectedRoad.id === road.id;
                return (
                  <button
                    key={road.id}
                    type="button"
                    onClick={() => setSelectedRoad(road)}
                    style={{ left: `${road.x}%`, top: `${road.y}%` }}
                    className={`-translate-x-1/2 -translate-y-1/2 absolute px-2.5 py-1 rounded-full text-[11px] font-bold shadow-md border transition cursor-pointer ${
                      active
                        ? 'bg-indigo-700 text-white border-white scale-105 z-20'
                        : 'bg-white text-slate-900 border-slate-300 hover:border-indigo-600 z-10'
                    }`}
                  >
                    {road.category === 'Campus & Main Stretch'
                      ? 'NUB Campus · Kawla'
                      : `${road.name.split(' ')[0]} · ${road.category.split(' ')[0]}`}
                  </button>
                );
              })}

              {/* Bottom Status Strip */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 rounded-xl px-3.5 py-2 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700">
                <span>
                  <strong>Selected:</strong> {selectedRoad.name}
                </span>
                <span className="font-bold text-indigo-700">
                  Weather: {currentWeather.label} · {getObostha(selectedRoad)}
                </span>
              </div>
            </div>
          </div>

          {/* Rastar Obostha List + Details */}
          <div className="space-y-4">
            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-3">
              <h2 className="text-sm font-extrabold uppercase tracking-wider text-slate-700">
                Rastar Obostha
              </h2>
              <div className="max-h-[250px] overflow-y-auto pr-1 space-y-2">
                {visibleRoads.map((road) => {
                  const active = selectedRoad.id === road.id;
                  return (
                    <button
                      key={road.id}
                      type="button"
                      onClick={() => setSelectedRoad(road)}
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
                        <span className="text-[11px] text-slate-500">
                          {road.category} · {road.area}
                        </span>
                        <span className="text-[11px] font-bold text-indigo-700 shrink-0">
                          {getObostha(road)}
                        </span>
                      </div>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="bg-white rounded-3xl p-5 border border-slate-200/80 shadow-sm space-y-2">
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-indigo-600">
                {selectedRoad.category} · {currentWeather.label} ·{' '}
                {priority === 'fastest' ? 'Fastest' : 'Safer / Walkable'}
              </span>
              <h3 className="text-base font-extrabold text-slate-900">
                {selectedRoad.name}
              </h3>
              <p className="text-xs font-bold text-slate-800">
                Rastar Obostha:{' '}
                <span className="text-indigo-700">{getObostha(selectedRoad)}</span>
              </p>
              <p className="text-xs text-slate-600 leading-relaxed">
                {selectedRoad.details}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
