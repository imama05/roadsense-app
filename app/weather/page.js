'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  fetchRoads,
  fetchDhakaWeather,
  triggerWeatherFloodAlert,
} from '@/lib/supabase';

function evaluateStreetByWeather(road, mode, rainMm, windKmh) {
  const rain = Number(rainMm || 0);
  const wind = Number(windKmh || 0);
  const status = (road?.current_status || '').toLowerCase();
  const isFloodProne = Boolean(road?.is_flood_prone);

  if (
    mode === 'heavy_rain' ||
    rain >= 25 ||
    status === 'waterlogged' ||
    (isFloodProne && rain >= 8)
  ) {
    return {
      verdict: 'Bad / High Risk',
      detail:
        rain > 0
          ? `Rain (${rain} mm) and road profile indicate high waterlogging or slick risk.`
          : 'High rain/flood alert active for this street.',
    };
  }

  if (
    mode === 'light_rain' ||
    rain > 0 ||
    wind >= 35 ||
    ['damaged', 'construction', 'congested'].includes(status)
  ) {
    return {
      verdict: 'Moderate / Caution',
      detail:
        rain > 0
          ? `Light rain (${rain} mm) may cause dampness or slower movement.`
          : status
          ? `Existing ${status} condition requires caution in current weather.`
          : 'Moderate weather conditions; drive or walk carefully.',
    };
  }

  return {
    verdict: 'Good / Clear',
    detail: `Clear weather (${rain} mm rain) with no active weather hazard.`,
  };
}

export default function WeatherPage() {
  const [weather, setWeather] = useState(null);
  const [roads, setRoads] = useState([]);
  const [weatherVisual, setWeatherVisual] = useState('sunny'); // 'sunny' | 'light_rain' | 'heavy_rain'
  const [selectedRoadId, setSelectedRoadId] = useState('Custom');
  const [customStreet, setCustomStreet] = useState('');
  const [loading, setLoading] = useState(true);

  async function loadData() {
    setLoading(true);
    const [w, rList] = await Promise.all([
      fetchDhakaWeather(),
      fetchRoads(),
    ]);
    setWeather(w);
    if (Array.isArray(rList)) setRoads(rList);

    const liveRain = Number(w?.rain ?? w?.precipitation ?? 0);
    if (liveRain >= 20) setWeatherVisual('heavy_rain');
    else if (liveRain > 0) setWeatherVisual('light_rain');
    else setWeatherVisual('sunny');

    setLoading(false);
  }

  useEffect(() => {
    loadData();
  }, []);

  const rainMm =
    weatherVisual === 'heavy_rain'
      ? Math.max(Number(weather?.rain ?? weather?.precipitation ?? 0), 32)
      : weatherVisual === 'light_rain'
      ? Math.max(Number(weather?.rain ?? weather?.precipitation ?? 0), 3.5)
      : Number(weather?.rain ?? weather?.precipitation ?? 0);

  const tempC = weather?.temperature_2m ?? 30;
  const windKmh = weather?.wind_speed_10m ?? 12;
  const humidity = weather?.relative_humidity_2m ?? 58;

  const matchedRoad = useMemo(() => {
    if (selectedRoadId !== 'Custom') {
      return roads.find((r) => String(r.id) === String(selectedRoadId)) || null;
    }
    const q = customStreet.trim().toLowerCase();
    if (!q) return null;
    return (
      roads.find(
        (r) =>
          (r.name || '').toLowerCase().includes(q) ||
          (r.area || '').toLowerCase().includes(q) ||
          (r.road_code || '').toLowerCase().includes(q)
      ) || null
    );
  }, [selectedRoadId, customStreet, roads]);

  const activeStreetName = useMemo(() => {
    if (selectedRoadId !== 'Custom') {
      return matchedRoad?.name || 'Selected Road';
    }
    return customStreet.trim() || 'Custom Street';
  }, [selectedRoadId, customStreet, matchedRoad]);

  const streetEvaluation = useMemo(() => {
    return evaluateStreetByWeather(matchedRoad, weatherVisual, rainMm, windKmh);
  }, [matchedRoad, weatherVisual, rainMm, windKmh]);

  async function handleVisualSwitch(nextMode) {
    setWeatherVisual(nextMode);
    if (nextMode === 'heavy_rain') {
      await triggerWeatherFloodAlert(true);
    } else if (nextMode === 'sunny') {
      await triggerWeatherFloodAlert(false);
    }
  }

  const bannerGradient =
    weatherVisual === 'heavy_rain'
      ? 'from-slate-700 via-sky-800 to-indigo-900'
      : weatherVisual === 'light_rain'
      ? 'from-sky-500 via-cyan-600 to-blue-700'
      : 'from-sky-400 via-cyan-400 to-amber-200';

  const conditionTitle =
    weatherVisual === 'heavy_rain'
      ? 'ভারী বৃষ্টি / Heavy Rain'
      : weatherVisual === 'light_rain'
      ? 'হালকা বৃষ্টি / Light Rain'
      : 'রোদ / Sunny & Clear';

  const conditionSub =
    weatherVisual === 'heavy_rain'
      ? 'Heavy Downpour & Flood Alert'
      : weatherVisual === 'light_rain'
      ? 'Light Showers & Damp Breeze'
      : 'Bright Sunshine & Light Breeze';

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <style>{`
        @keyframes floatSlow {
          0%, 100% { transform: translateY(0px) translateX(0px); }
          50% { transform: translateY(-7px) translateX(5px); }
        }
        @keyframes flutterWing {
          0%, 100% { transform: rotate(-6deg) scale(1); }
          50% { transform: rotate(8deg) scale(1.06); }
        }
        @keyframes rainFall {
          0% { transform: translateY(-16px); opacity: 0.2; }
          50% { opacity: 0.9; }
          100% { transform: translateY(85px); opacity: 0.1; }
        }
        @keyframes bloomPulse {
          0%, 100% { transform: scale(1); }
          50% { transform: scale(1.12); }
        }
      `}</style>

      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div
          className={`relative overflow-hidden rounded-3xl bg-gradient-to-r ${bannerGradient} p-6 sm:p-8 text-white shadow-sm`}
        >
          <div className="relative z-10 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-white/90">
                Weather & Road Risk Intelligence
              </span>
              <Link
                href="/map"
                className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white/20 hover:bg-white/30 text-white transition"
              >
                ← Back to Live Map
              </Link>
            </div>

            <div className="flex flex-wrap items-baseline gap-4">
              <div className="text-4xl sm:text-5xl font-extrabold">{tempC}°C</div>
              <div>
                <div className="text-base sm:text-lg font-extrabold">{conditionTitle}</div>
                <div className="text-xs text-white/90">{conditionSub}</div>
              </div>
            </div>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => handleVisualSwitch('sunny')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  weatherVisual === 'sunny'
                    ? 'bg-white text-slate-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                ☀️ রোদ / Sunny & Clear
              </button>
              <button
                type="button"
                onClick={() => handleVisualSwitch('light_rain')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  weatherVisual === 'light_rain'
                    ? 'bg-white text-slate-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                🌦️ হালকা বৃষ্টি / Light Rain
              </button>
              <button
                type="button"
                onClick={() => handleVisualSwitch('heavy_rain')}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold transition cursor-pointer ${
                  weatherVisual === 'heavy_rain'
                    ? 'bg-white text-slate-900'
                    : 'bg-white/20 text-white hover:bg-white/30'
                }`}
              >
                🌧️ ভারী বৃষ্টি / Heavy Rain
              </button>
            </div>
          </div>

          {weatherVisual === 'sunny' ? (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              <div
                style={{ animation: 'floatSlow 6s ease-in-out infinite' }}
                className="absolute right-8 top-5 w-14 h-14 rounded-full bg-amber-300 shadow-lg shadow-amber-400/50"
              />
              <div
                style={{ animation: 'flutterWing 2.2s ease-in-out infinite' }}
                className="absolute right-28 top-14 text-2xl"
              >
                🦋
              </div>
              <div
                style={{ animation: 'flutterWing 2.8s ease-in-out infinite' }}
                className="absolute right-14 top-24 text-xl"
              >
                🦋
              </div>
              <div
                style={{ animation: 'bloomPulse 3s ease-in-out infinite' }}
                className="absolute right-24 bottom-3 text-2xl"
              >
                🌸
              </div>
              <div
                style={{ animation: 'bloomPulse 3.6s ease-in-out infinite' }}
                className="absolute right-8 bottom-3 text-xl"
              >
                🌼
              </div>
            </div>
          ) : (
            <div className="pointer-events-none absolute inset-0 overflow-hidden">
              {Array.from({ length: weatherVisual === 'heavy_rain' ? 18 : 9 }).map(
                (_, idx) => (
                  <span
                    key={idx}
                    style={{
                      left: `${(idx * 9 + 6) % 94}%`,
                      top: `${(idx * 13) % 45}%`,
                      animation: `rainFall ${
                        weatherVisual === 'heavy_rain' ? '0.75s' : '1.3s'
                      } linear ${idx * 0.12}s infinite`,
                    }}
                    className="absolute w-0.5 h-4 rounded-full bg-white/80"
                  />
                )
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="text-xs font-bold text-slate-500">Current Temperature</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {loading ? '...' : `${tempC}°C`}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="text-xs font-bold text-slate-500">Rainfall</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {loading ? '...' : `${rainMm} mm`}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="text-xs font-bold text-slate-500">Humidity</div>
            <div className="text-2xl font-extrabold text-slate-900 mt-1">
              {loading ? '...' : `${humidity}%`}
            </div>
          </div>

          <div className="bg-white rounded-2xl p-4 border border-slate-200/80">
            <div className="text-xs font-bold text-slate-500">Weather Condition</div>
            <div className="text-sm font-extrabold text-slate-900 mt-1.5">
              {conditionSub}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={selectedRoadId}
              onChange={(e) => setSelectedRoadId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
            >
              <option value="Custom">Custom</option>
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
              placeholder="Custom"
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900"
            />
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-1">
              <div className="text-[11px] font-extrabold uppercase text-amber-700">
                Weather-Based Risk Prediction
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                {activeStreetName} — {streetEvaluation.verdict}
              </div>
              <p className="text-xs text-slate-600">{streetEvaluation.detail}</p>
            </div>

            <div className="rounded-2xl border border-slate-200 p-4 bg-slate-50/50 space-y-1">
              <div className="text-[11px] font-extrabold uppercase text-indigo-700">
                Confirmed Street Condition
              </div>
              <div className="text-sm font-extrabold text-slate-900">
                {activeStreetName}
              </div>
              <p className="text-xs text-slate-600">
                {matchedRoad?.current_status
                  ? `Status: ${matchedRoad.current_status}`
                  : `Weather mode: ${conditionTitle}`}
              </p>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
