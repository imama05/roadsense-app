'use client';

import { useState } from 'react';
import Link from 'next/link';

export default function MapPage() {
  const [selectedFilter, setSelectedFilter] = useState('all');

  const filters = [
    { id: 'all', label: 'All Incidents', count: 12 },
    { id: 'waterlogging', label: '💧 Waterlogging', count: 3, color: 'text-sky-700 bg-sky-100 border-sky-300' },
    { id: 'roadblock', label: '🚧 Roadblock', count: 2, color: 'text-rose-700 bg-rose-100 border-rose-300' },
    { id: 'construction', label: '⚠️ Construction', count: 4, color: 'text-amber-700 bg-amber-100 border-amber-300' },
    { id: 'traffic', label: '🚗 Traffic Jam', count: 2, color: 'text-purple-700 bg-purple-100 border-purple-300' },
    { id: 'clear', label: '✨ Clear Corridors', count: 1, color: 'text-emerald-700 bg-emerald-100 border-emerald-300' },
  ];

  const mockIncidents = [
    {
      id: 1,
      type: 'waterlogging',
      title: 'Deep Waterlogging on Main Expressway Underpass',
      location: 'South Avenue, Sector 4',
      reportedAt: '12 mins ago',
      severity: 'Critical',
      badgeClass: 'bg-sky-100 text-sky-800 border-sky-300',
    },
    {
      id: 2,
      type: 'roadblock',
      title: 'Fallen Tree Blocking Two Right Lanes',
      location: 'Grand Trunk Link Road',
      reportedAt: '24 mins ago',
      severity: 'High',
      badgeClass: 'bg-rose-100 text-rose-800 border-rose-300',
    },
    {
      id: 3,
      type: 'construction',
      title: 'Flyover Expansion & Lane Resurfacing',
      location: 'Metro Junction Exit 3',
      reportedAt: '1 hour ago',
      severity: 'Moderate',
      badgeClass: 'bg-amber-100 text-amber-800 border-amber-300',
    },
    {
      id: 4,
      type: 'traffic',
      title: 'Heavy Congestion due to Stalled Truck',
      location: 'River Bridge Toll Plaza',
      reportedAt: '45 mins ago',
      severity: 'High',
      badgeClass: 'bg-purple-100 text-purple-800 border-purple-300',
    },
  ];

  const filteredIncidents =
    selectedFilter === 'all'
      ? mockIncidents
      : mockIncidents.filter((item) => item.type === selectedFilter);

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-6">
      {/* Page Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-sky-100 text-sky-800 border border-sky-200 mb-2">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-pulse"></span>
            Live Spatial Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            Live Road Condition Map
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Real-time geospatial visualization of road hazards, lane closures, and safe corridors.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <Link
            href="/report"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition-colors"
          >
            <span className="w-2 h-2 rounded-full bg-white animate-ping"></span>
            Report Incident
          </Link>
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2">
        {filters.map((f) => (
          <button
            key={f.id}
            onClick={() => setSelectedFilter(f.id)}
            className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all border ${
              selectedFilter === f.id
                ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
            }`}
          >
            {f.label} ({f.count})
          </button>
        ))}
      </div>

      {/* Map Canvas and Side Feed Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 flex-1 min-h-[500px]">
        {/* Mock Map Canvas */}
        <div className="lg:col-span-2 relative bg-slate-900 rounded-3xl border border-slate-800 overflow-hidden shadow-sm flex flex-col items-center justify-center p-8 text-center min-h-[420px]">
          {/* Subtle Grid / Radar Lines Pattern */}
          <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:24px_24px] opacity-40"></div>
          
          {/* Radar Ping Animation */}
          <div className="relative z-10 w-32 h-32 rounded-full border border-sky-500/40 flex items-center justify-center animate-pulse">
            <div className="w-20 h-20 rounded-full border border-teal-400/50 flex items-center justify-center">
              <div className="w-6 h-6 rounded-full bg-sky-400 shadow-lg shadow-sky-400/50"></div>
            </div>
          </div>

          <div className="relative z-10 mt-6 max-w-md">
            <h3 className="text-lg font-bold text-white">Interactive Map Engine View</h3>
            <p className="text-xs text-slate-400 mt-2 leading-relaxed">
              Leaflet / Mapbox / Google Maps SDK view will render here with real-time GPS coordinates,
              heatmaps of waterlogged roads, roadblock markers, and automated detour pathfinding.
            </p>
            <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-slate-800/90 border border-slate-700 text-slate-300 text-xs">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span>
              GPS Simulation Active: Ready for Supabase PostGIS feeds
            </div>
          </div>
        </div>

        {/* Live Feed Sidebar */}
        <div className="bg-white rounded-3xl border border-slate-200 p-5 shadow-xs flex flex-col">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h2 className="font-bold text-slate-900 text-sm">Nearby Reported Incidents</h2>
            <span className="text-[11px] font-medium text-slate-500">
              {filteredIncidents.length} active
            </span>
          </div>

          <div className="mt-4 space-y-3 flex-1 overflow-y-auto">
            {filteredIncidents.map((incident) => (
              <div
                key={incident.id}
                className="p-3.5 rounded-2xl border border-slate-100 bg-slate-50/60 hover:bg-slate-100/80 transition-colors flex flex-col gap-1.5"
              >
                <div className="flex items-center justify-between">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase ${incident.badgeClass}`}>
                    {incident.type}
                  </span>
                  <span className="text-[10px] text-slate-400">{incident.reportedAt}</span>
                </div>
                <h3 className="text-xs font-semibold text-slate-900 leading-snug">
                  {incident.title}
                </h3>
                <div className="flex items-center justify-between text-[11px] text-slate-500 mt-1">
                  <span>📍 {incident.location}</span>
                  <span className="font-medium text-rose-600">{incident.severity}</span>
                </div>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-center">
            <Link
              href="/report"
              className="text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              + Submit an incident in your area
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}
