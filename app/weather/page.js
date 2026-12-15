'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  fetchRoads,
  fetchDhakaWeather,
  triggerWeatherFloodAlert,
  supabaseConfig,
} from '@/lib/supabase';

const ROAD_CONDITION_CHOICES = [
  { id: 'clear', label: 'Clear / Normal' },
  { id: 'waterlogged', label: 'Waterlogged Risk' },
  { id: 'damaged', label: 'Slippery / Damaged' },
  { id: 'congested', label: 'Rain Slowdown / Jam' },
  { id: 'construction', label: 'Drainage / Work Alert' },
];

async function updateRoadStatusDirect(roadId, newStatus, rainMm) {
  if (!roadId) return;
  const { supabaseUrl, supabaseAnonKey } = supabaseConfig;
  await fetch(`${supabaseUrl}/rest/v1/roads?id=eq.${roadId}`, {
    method: 'PATCH',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: 'Bearer ' + supabaseAnonKey,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify({
      current_status: newStatus,
      data_source: `Weather Selection (Rain: ${rainMm ?? 0} mm)`,
      last_updated: new Date().toISOString(),
    }),
  });
}

export default function WeatherPage() {
  const [weather, setWeather] = useState(null);
  const [roads, setRoads] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('custom');
  const [customStreet, setCustomStreet] = useState('');
  const [selectedCondition, setSelectedCondition] = useState('waterlogged');
  const [customRoadConditions, setCustomRoadConditions] = useState({});
  const [savedNotice, setSavedNotice] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadWeatherAndRoads() {
    setLoading(true);
    const [w, rList] = await Promise.all([
      fetchDhakaWeather(),
      fetchRoads(),
    ]);
    setWeather(w);
    if (Array.isArray(rList)) {
      setRoads(rList);
    }
    setLoading(false);
  }

  useEffect(() => {
    loadWeatherAndRoads();
  }, []);

  const filteredRoads = useMemo(() => {
    const q = customStreet.trim().toLowerCase();
    if (!q) return roads;
    return roads.filter((r) => {
      const name = (r.name || '').toLowerCase();
      const area = (r.area || '').toLowerCase();
      const code = (r.road_code || '').toLowerCase();
      return name.includes(q) || area.includes(q) || code.includes(q);
    });
  }, [roads, customStreet]);

  const activeRoadLabel = useMemo(() => {
    if (selectedRoadId === 'custom') {
      return customStreet.trim() || 'Custom Street';
    }
    const found = roads.find((r) => String(r.id) === String(selectedRoadId));
    return found?.name || customStreet.trim() || 'Selected Road';
  }, [selectedRoadId, customStreet, roads]);

  const activeCondition = useMemo(() => {
    const key =
      selectedRoadId === 'custom'
        ? (customStreet.trim() || 'Custom Street').toLowerCase()
        : String(selectedRoadId);
    return customRoadConditions[key] || selectedCondition;
  }, [selectedRoadId, customStreet, customRoadConditions, selectedCondition]);

  async function handleApplyRoadCondition(e) {
    e.preventDefault();
    setSavedNotice('');

    const key =
      selectedRoadId === 'custom'
        ? (customStreet.trim() || 'Custom Street').toLowerCase()
        : String(selectedRoadId);

    setCustomRoadConditions((prev) => ({
      ...prev,
      [key]: selectedCondition,
    }));

    if (selectedRoadId !== 'custom') {
      await updateRoadStatusDirect(
        selectedRoadId,
        selectedCondition,
        weather?.rain ?? weather?.precipitation ?? 0
      );
      await loadWeatherAndRoads();
    }

    setSavedNotice(`${activeRoadLabel} → ${selectedCondition}`);
  }

  async function handleAlertToggle(isHeavy) {
    await triggerWeatherFloodAlert(isHeavy);
    await loadWeatherAndRoads();
  }

  const rainAmount = weather?.rain ?? weather?.precipitation ?? 0;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Weather & Road Status
            </h1>

            <Link
              href="/map"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
            >
              ← Back to Live Map
            </Link>
          </div>

          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60">
                <div className="text-xs font-bold text-slate-500">Temperature</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {weather?.temperature_2m ?? '--'}°C
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60">
                <div className="text-xs font-bold text-slate-500">Rain / Precipitation</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {rainAmount} mm
                </div>
              </div>

              <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/60">
                <div className="text-xs font-bold text-slate-500">Wind Speed</div>
                <div className="text-2xl font-extrabold text-slate-900 mt-1">
                  {weather?.wind_speed_10m ?? '--'} km/h
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => handleAlertToggle(true)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-sky-600 hover:bg-sky-700 text-white cursor-pointer"
            >
              Heavy Rain Alert
            </button>
            <button
              type="button"
              onClick={() => handleAlertToggle(false)}
              className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
            >
              Normal Weather
            </button>
          </div>
        </div>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Select Street / Road & Weather Condition
          </h2>

          <form onSubmit={handleApplyRoadCondition} className="space-y-4">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <select
                value={selectedRoadId}
                onChange={(e) => setSelectedRoadId(e.target.value)}
                className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
              >
                <option value="custom">Custom</option>
                {roads.map((r, idx) => (
                  <option key={r.id || idx} value={r.id}>
                    {r.name}
                  </option>
                ))}
              </select>

              <input
                type="text"
                value={customStreet}
                onChange={(e) => setCustomStreet(e.target.value)}
                placeholder="Search or enter any street / road..."
                className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Road Condition Under Current Weather
                </label>
                <select
                  value={selectedCondition}
                  onChange={(e) => setSelectedCondition(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-900"
                >
                  {ROAD_CONDITION_CHOICES.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="flex items-end">
                <button
                  type="submit"
                  className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-extrabold cursor-pointer"
                >
                  Set Road Weather Status
                </button>
              </div>
            </div>

            {savedNotice && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-2.5 text-xs font-bold text-emerald-700">
                {savedNotice}
              </div>
            )}
          </form>

          <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 flex flex-wrap items-center justify-between gap-2">
            <div>
              <div className="text-xs font-bold text-slate-500">Active Street</div>
              <div className="text-sm font-extrabold text-slate-900">{activeRoadLabel}</div>
            </div>
            <div className="text-right">
              <div className="text-xs font-bold text-slate-500">Weather Status</div>
              <div className="text-xs font-extrabold uppercase text-indigo-600">
                {activeCondition} · {rainAmount} mm
              </div>
            </div>
          </div>

          {filteredRoads.length > 0 && (
            <div className="space-y-2 pt-2">
              <div className="text-xs font-bold text-slate-500">
                Matching Roads ({filteredRoads.length})
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                {filteredRoads.map((r, idx) => {
                  const statusNow =
                    customRoadConditions[String(r.id)] || r.current_status || 'clear';
                  return (
                    <div
                      key={r.id || idx}
                      className="rounded-xl border border-slate-200 px-3.5 py-2.5 flex items-center justify-between gap-2 bg-white"
                    >
                      <span className="text-xs font-bold text-slate-800">{r.name}</span>
                      <span className="text-[11px] font-extrabold uppercase text-indigo-600">
                        {statusNow}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
