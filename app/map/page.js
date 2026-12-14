'use client';

import { useState } from 'react';
import Link from 'next/link';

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
    path: 'M 48 34 L 53 45 L 58 55',
    pinX: 53,
    pinY: 45,
    clearState: {
      label: 'Valo / Good',
      tone: 'good',
      color: '#16a34a',
      desc: 'Smooth movement around NUB Campus & Kawla Jame Masjid.',
    },
    rainState: {
      label: 'Kharap / Slow & Wet',
      tone: 'bad',
      color: '#dc2626',
      desc: 'Wet surface & peak commuter slowdown near campus.',
    },
    heavyState: {
      label: 'Kharap / Water & Jam',
      tone: 'water',
      color: '#2563eb',
      desc: 'Water accumulation & heavy slowdown predicted in heavy rain.',
    },
  },
  {
    id: 'kawla-airport-main',
    name: 'Kawla Bazar – Ashkona Main Corridor',
    area: 'Kawla – Ashkona',
    kind: 'Main Road',
    path: 'M 42 20 L 48 34 L 53 45 L 55 64',
    pinX: 44,
    pinY: 25,
    clearState: {
      label: 'Construction / Caution',
      tone: 'construction',
      color: '#ea580c',
      desc: 'Ongoing road/drainage work & lane narrowing on parts of the stretch.',
    },
    rainState: {
      label: 'Kharap / Congested',
      tone: 'bad',
      color: '#dc2626',
      desc: 'Slippery work zone + traffic slowdown during light rain.',
    },
    heavyState: {
      label: 'Kharap / Waterlogged',
      tone: 'water',
      color: '#2563eb',
      desc: 'High risk of water pooling & severe jam in heavy rain.',
    },
  },
  {
    id: 'ashkona-link-1',
    name: 'Ashkona – Kawla Link Road (Demo)',
    area: 'Ashkona – Kawla',
    kind: 'Link Road',
    path: 'M 58 55 L 67 59 L 73 65',
    pinX: 67,
    pinY: 59,
    clearState: {
      label: 'Valo / Good',
      tone: 'good',
      color: '#16a34a',
      desc: 'Good connector link road between Ashkona and Kawla.',
    },
    rainState: {
      label: 'Construction / Watch',
      tone: 'construction',
      color: '#ea580c',
      desc: 'Damp surface with minor utility/repair watch.',
    },
    heavyState: {
      label: 'Kharap / Pani Jome',
      tone: 'water',
      color: '#2563eb',
      desc: 'Predicted waterlogging on low link pocket during heavy rain.',
    },
  },
  {
    id: 'ashkona-inner-link',
    name: 'Ashkona Inner Link & Walking Goli (Demo)',
    area: 'Ashkona',
    kind: 'Link / Walking Goli',
    path: 'M 55 64 L 43 68 L 31 74',
    pinX: 43,
    pinY: 68,
    clearState: {
      label: 'Valo / Walkable',
      tone: 'good',
      color: '#16a34a',
      desc: 'Clear internal link & walking lane in dry weather.',
    },
    rainState: {
      label: 'Kharap / Slippery Goli',
      tone: 'bad',
      color: '#dc2626',
      desc: 'Narrow/slippery lane in light rain; walk carefully.',
    },
    heavyState: {
      label: 'Kharap / Waterlogged',
      tone: 'water',
      color: '#2563eb',
      desc: 'Low goli waterlogging predicted under heavy rain.',
    },
  },
];

export default function MapPage() {
  const [weatherId, setWeatherId] = useState('clear');
  const [selectedRoad, setSelectedRoad] = useState(DEMO_ROADS[0]);
  const [filterTone, setFilterTone] = useState('all');
  const [zoomLevel, setZoomLevel] = useState(1); // 1 = Full Dhaka, 1.35 = NUB Kawla & Ashkona Focus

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

  const activeCondition = getRoadCondition(selectedRoad);

  const transformOrigin =
    zoomLevel > 1
      ? `${selectedRoad.pinX}% ${selectedRoad.pinY}%`
      : '50% 50%';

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
              onClick={() => {
                setSelectedRoad(DEMO_ROADS[0]);
                setZoomLevel(1.4);
              }}
              className="px-3.5 py-2.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-800 border border-indigo-200 text-xs font-bold transition"
            >
              NUB Kawla & Ashkona
            </button>
            <button
              type="button"
              onClick={() => setZoomLevel(1)}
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
            <div className="relative h-[460px] w-full rounded-2xl overflow-hidden border border-slate-300 bg-[#f2efe9] select-none">
              {/* Zoomable Google-Style Dhaka Street Map Surface */}
              <div
                className="w-full h-full transition-transform duration-300 ease-out"
                style={{
                  transform: `scale(${zoomLevel})`,
                  transformOrigin,
                }}
              >
                <svg
                  className="w-full h-full"
                  viewBox="0 0 100 100"
                  preserveAspectRatio="none"
                >
                  {/* Base Dhaka Urban Land */}
                  <rect x="0" y="0" width="100" height="100" fill="#f2efe9" />

                  {/* Green Parks / Cantonment / River-edge Zones */}
                  <polygon points="4,8 28,6 30,32 6,34" fill="#d8ecd0" />
                  <polygon points="74,8 96,10 95,38 72,36" fill="#d8ecd0" />
                  <polygon points="8,62 32,64 30,94 6,92" fill="#e2ebd8" />
                  <polygon points="70,66 96,68 95,95 68,94" fill="#d8ecd0" />

                  {/* Subtle Water / Lake / Canal Accent */}
                  <path
                    d="M 86 2 Q 82 48 89 98"
                    stroke="#a8d5f7"
                    strokeWidth="2.8"
                    fill="none"
                  />

                  {/* Background Dhaka City Streets (Uttara, Airport, Nikunja, Kuril, Khilkhet, Dhaka South) */}
                  <g stroke="#ffffff" strokeWidth="1.2" fill="none" opacity="0.95">
                    <path d="M 10 18 L 85 20 M 12 36 L 85 38 M 10 54 L 85 56 M 12 76 L 85 78 M 12 88 L 85 90" />
                    <path d="M 20 8 L 22 92 M 36 8 L 38 92 M 66 8 L 68 92 M 78 8 L 80 92" />
                  </g>

                  {/* Main Arterial Highways across Dhaka (Google yellow/amber style) */}
                  <path
                    d="M 48 4 L 48 34 L 54 56 L 52 96"
                    stroke="#f9ab00"
                    strokeWidth="2.2"
                    fill="none"
                    opacity="0.7"
                  />
                  <path
                    d="M 18 52 L 88 54"
                    stroke="#f9ab00"
                    strokeWidth="1.8"
                    fill="none"
                    opacity="0.55"
                  />

                  {/* Colored Demo Road Condition Segments (Valo vs Kharap) */}
                  {visibleRoads.map((road) => {
                    const cond = getRoadCondition(road);
                    const isSelected = selectedRoad.id === road.id;
                    return (
                      <path
                        key={road.id}
                        d={road.path}
                        stroke={cond.color}
                        strokeWidth={isSelected ? '3.4' : '2.4'}
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        fill="none"
                        className="cursor-pointer"
                        onClick={() => setSelectedRoad(road)}
                      />
                    );
                  })}
                </svg>

                {/* Dhaka Area Labels */}
                <span className="absolute top-[11%] left-[14%] px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-600 border border-slate-200">
                  Uttara · Dhaka North
                </span>
                <span className="absolute top-[11%] right-[16%] px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-600 border border-slate-200">
                  Kuril · Purbachal Side
                </span>
                <span className="absolute top-[41%] left-[56%] px-2 py-0.5 rounded bg-indigo-900/90 text-[10px] font-bold text-white shadow-xs">
                  NUB Campus · Kawla Jame Masjid
                </span>
                <span className="absolute top-[63%] left-[20%] px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-700 border border-slate-200">
                  Ashkona
                </span>
                <span className="absolute bottom-[14%] left-[44%] px-2 py-0.5 rounded bg-white/85 text-[10px] font-bold text-slate-600 border border-slate-200">
                  Khilkhet · Nikunja · Central Dhaka
                </span>

                {/* Interactive Road Condition Pins */}
                {visibleRoads.map((road) => {
                  const cond = getRoadCondition(road);
                  const active = selectedRoad.id === road.id;
                  return (
                    <button
                      key={road.id}
                      type="button"
                      onClick={() => setSelectedRoad(road)}
                      style={{ left: `${road.pinX}%`, top: `${road.pinY}%` }}
                      className={`-translate-x-1/2 -translate-y-1/2 absolute px-2 py-0.5 rounded-full text-[10px] font-extrabold shadow-sm border transition cursor-pointer ${
                        active
                          ? 'bg-slate-900 text-white border-white scale-110 z-20'
                          : 'bg-white text-slate-900 border-slate-300 z-10'
                      }`}
                    >
                      <span
                        className="inline-block w-2 h-2 rounded-full mr-1"
                        style={{ backgroundColor: cond.color }}
                      />
                      {road.id === 'nub-kawla-stretch'
                        ? 'NUB Kawla'
                        : road.name.split(' ')[0]}
                    </button>
                  );
                })}
              </div>

              {/* Top-Right Zoom Controls */}
              <div className="absolute top-3 right-3 flex flex-col gap-1.5 z-30">
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.min(1.8, Number((z + 0.2).toFixed(2))))}
                  className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm shadow border border-slate-300"
                  title="Zoom In"
                >
                  +
                </button>
                <button
                  type="button"
                  onClick={() => setZoomLevel((z) => Math.max(1, Number((z - 0.2).toFixed(2))))}
                  className="w-8 h-8 rounded-lg bg-white hover:bg-slate-100 text-slate-800 font-bold text-sm shadow border border-slate-300"
                  title="Zoom Out"
                >
                  −
                </button>
              </div>

              {/* Bottom Info Strip */}
              <div className="absolute bottom-3 left-3 right-3 bg-white/95 rounded-xl px-3.5 py-2 border border-slate-200 shadow-xs flex flex-wrap items-center justify-between gap-2 text-[11px] text-slate-700 z-30">
                <span>
                  <strong>Full Dhaka Map:</strong> Focus on NUB Permanent Campus (Kawla) & Ashkona
                </span>
                <span className="font-bold" style={{ color: activeCondition.color }}>
                  {weather.label} · {activeCondition.label}
                </span>
              </div>
            </div>
          </div>

          {/* Right Column: Demo Roads List + Details */}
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
                        setZoomLevel(1.4);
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
