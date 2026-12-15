'use client';

import { useState } from 'react';
import { CONDITION_META, DHAKA_ROADS } from '@/lib/roadData';

function CartoonRoadScene({ condition }) {
  if (condition === 'waterlogged') {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 via-sky-100 to-amber-100 border-2 border-amber-300 p-5 h-48 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-amber-400/90 text-slate-900 text-xs font-black">
            🟡 Cartoon Road Scene · Waterlogged Street
          </span>
          <span className="text-2xl">🌦️ ☁️</span>
        </div>
        <div className="relative h-24 rounded-2xl bg-slate-600 border-t-4 border-amber-400 overflow-hidden flex items-end">
          <div className="absolute inset-x-0 bottom-0 h-12 bg-sky-400/75 animate-pulse flex items-center justify-around text-xl">
            <span>〰️</span>
            <span>💧</span>
            <span>〰️</span>
            <span>💦</span>
            <span>〰️</span>
          </div>
          <div className="relative z-10 w-full flex items-center justify-between px-6 pb-3 text-3xl">
            <span>🛺</span>
            <span className="text-base bg-white/90 text-amber-900 font-extrabold px-3 py-1 rounded-full shadow-xs">
              Shallow Water Logging
            </span>
            <span>☂️🚶</span>
          </div>
        </div>
      </div>
    );
  }

  if (condition === 'damaged') {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-rose-100 via-orange-50 to-amber-50 border-2 border-rose-300 p-5 h-48 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-rose-500 text-white text-xs font-black">
            🔴 Cartoon Road Scene · Damaged / Potholes
          </span>
          <span className="text-2xl">⚠️ 🪨</span>
        </div>
        <div className="relative h-24 rounded-2xl bg-slate-700 border-t-4 border-rose-400 overflow-hidden flex items-center justify-around px-4">
          <div className="w-16 h-6 rounded-full bg-slate-900 border-2 border-rose-400/80 flex items-center justify-center text-[10px] text-rose-200 font-bold">
            Pothole
          </div>
          <div className="text-center">
            <span className="text-3xl block">🚗💨</span>
            <span className="text-[11px] font-extrabold text-amber-200">Slow Down!</span>
          </div>
          <div className="w-20 h-7 rounded-full bg-slate-900 border-2 border-rose-400/80 flex items-center justify-center text-[10px] text-rose-200 font-bold">
            Broken Edge
          </div>
        </div>
      </div>
    );
  }

  if (condition === 'traffic') {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-purple-100 via-indigo-50 to-slate-100 border-2 border-purple-300 p-5 h-48 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-purple-600 text-white text-xs font-black">
            🟣 Cartoon Road Scene · Heavy Traffic Jam
          </span>
          <span className="text-2xl">🚦 📢</span>
        </div>
        <div className="relative h-24 rounded-2xl bg-slate-700 border-t-4 border-purple-400 overflow-hidden flex items-center justify-around px-3 text-3xl">
          <span>🚌</span>
          <span>🚗</span>
          <span>🛺</span>
          <span>🚕</span>
          <span>🏍️</span>
        </div>
      </div>
    );
  }

  if (condition === 'construction') {
    return (
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-orange-100 via-amber-50 to-yellow-50 border-2 border-orange-300 p-5 h-48 flex flex-col justify-between">
        <div className="flex items-center justify-between">
          <span className="px-3 py-1 rounded-full bg-orange-500 text-white text-xs font-black">
            🟠 Cartoon Road Scene · Road Construction
          </span>
          <span className="text-2xl">🏗️ 👷</span>
        </div>
        <div className="relative h-24 rounded-2xl bg-slate-700 border-t-4 border-orange-400 overflow-hidden flex items-center justify-around px-4">
          <span className="text-3xl">🚧</span>
          <span className="text-3xl">🚜</span>
          <span className="px-3 py-1 rounded-full bg-orange-400 text-slate-950 text-xs font-black">
            Diversion / Work Active
          </span>
          <span className="text-3xl">🚧</span>
        </div>
      </div>
    );
  }

  return (
    <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-emerald-100 via-teal-50 to-sky-50 border-2 border-emerald-300 p-5 h-48 flex flex-col justify-between">
      <div className="flex items-center justify-between">
        <span className="px-3 py-1 rounded-full bg-emerald-500 text-white text-xs font-black">
          🟢 Cartoon Road Scene · Smooth & Clear Road
        </span>
        <span className="text-2xl">🌳 ☀️ 🌳</span>
      </div>
      <div className="relative h-24 rounded-2xl bg-slate-700 border-t-4 border-emerald-400 overflow-hidden flex items-center justify-around px-6 text-3xl">
        <span>🚗</span>
        <span className="text-xs font-extrabold text-emerald-200 tracking-widest">
          — — — CLEAR LANE — — —
        </span>
        <span>🛺</span>
      </div>
    </div>
  );
}

export default function RoadHistoryPage() {
  const [activeId, setActiveId] = useState(DHAKA_ROADS[0].id);
  const road = DHAKA_ROADS.find((r) => r.id === activeId) || DHAKA_ROADS[0];
  const meta = CONDITION_META[road.condition] || CONDITION_META.good;

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F2] via-[#F7F5FF] to-[#F1FBF7] text-slate-900">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white/95 rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            03 · Past & Current Records
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Road History & Condition Timeline
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect verified condition records, cartoon road visuals, duration, and previous status. Any unverified or missing field strictly displays <strong>Unknown</strong> without guesswork.
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {DHAKA_ROADS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  activeId === r.id
                    ? 'bg-indigo-600 text-white border-indigo-600'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-700 border-slate-200'
                }`}
              >
                {r.name}
              </button>
            ))}
          </div>
        </div>

        <div className="bg-white/95 rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <h2 className="text-xl font-extrabold text-slate-900">
                Road: {road.name || 'Unknown'}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{road.area || 'Unknown'}</p>
            </div>
            <span className={`px-3 py-1 rounded-full text-xs font-extrabold border w-fit ${meta.pillBg}`}>
              Current Condition: {meta.label || 'Unknown'}
            </span>
          </div>

          {/* Cartoon road condition illustration */}
          <CartoonRoadScene condition={road.condition} />

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 text-sm">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Current Condition</p>
              <p className="font-extrabold text-slate-900 mt-1">{meta.label || 'Unknown'}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">First Reported</p>
              <p className="font-extrabold text-slate-900 mt-1">{road.firstReported || 'Unknown'}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Duration</p>
              <p className="font-extrabold text-slate-900 mt-1">{road.duration || 'Unknown'}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Latest Update</p>
              <p className="font-extrabold text-slate-900 mt-1">{road.latestUpdate || 'Unknown'}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Previous Condition</p>
              <p className="font-extrabold text-slate-900 mt-1">{road.previousCondition || 'Unknown'}</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
              <p className="text-xs text-slate-500">Recent Photos</p>
              <p className="font-extrabold text-slate-900 mt-1">
                {road.recentPhotos && road.recentPhotos.length > 0
                  ? `${road.recentPhotos.length} Verified Photo(s)`
                  : 'Unknown'}
              </p>
            </div>
          </div>

          <div className="space-y-2">
            <h3 className="text-sm font-extrabold text-slate-900">Report History</h3>
            {road.reportHistory && road.reportHistory.length > 0 ? (
              <div className="space-y-2">
                {road.reportHistory.map((entry, idx) => (
                  <div
                    key={idx}
                    className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2 text-xs"
                  >
                    <div>
                      <span className="font-extrabold text-indigo-700">{entry.status}</span>
                      <span className="text-slate-700"> — {entry.note}</span>
                    </div>
                    <span className="font-semibold text-slate-500">{entry.date}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs font-bold text-slate-500">Unknown</p>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
