'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';
import { CONDITION_META, DHAKA_ROADS } from '@/lib/roadData';

export default function RoadHistoryPage() {
  const [activeId, setActiveId] = useState(DHAKA_ROADS[0].id);
  const road = DHAKA_ROADS.find((r) => r.id === activeId) || DHAKA_ROADS[0];
  const meta = CONDITION_META[road.condition] || CONDITION_META.good;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            03 · Past & Current Records
          </span>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
            Road History & Condition Timeline
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Inspect verified condition records, duration, and previous status. Any unverified or missing field strictly displays <strong>Unknown</strong> without guesswork.
          </p>

          <div className="flex flex-wrap gap-2 mt-4">
            {DHAKA_ROADS.map((r) => (
              <button
                key={r.id}
                type="button"
                onClick={() => setActiveId(r.id)}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold border transition ${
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

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs space-y-6">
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
