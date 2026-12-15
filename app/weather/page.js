'use client';

import { useState } from 'react';
import Navbar from '@/components/Navbar';

const SCENES = [
  {
    id: 'sunny',
    emoji: '☀️',
    title: 'রোদ / Sunny & Clear',
    temp: '30°C',
    rainfall: '0.0 mm',
    humidity: '58%',
    condition: 'Bright Sunshine & Light Breeze',
    rainRisk: 'Low Rain Risk — Roads remain dry across NUB Kawla & Ashkona.',
    groundReality:
      'Verified Ground Status: No active rain-induced waterlogging reported; 1 prior waterlogged pocket near Ashkona link is drying.',
    skyBg: 'from-sky-400 via-sky-300 to-amber-100',
    textTone: 'text-slate-900',
  },
  {
    id: 'light_rain',
    emoji: '🌦️',
    title: 'হালকা বৃষ্টি / Light Rain',
    temp: '26°C',
    rainfall: '4.2 mm',
    humidity: '84%',
    condition: 'Passing Drizzle & Overcast Sky',
    rainRisk:
      'Moderate Potential Risk — Low-lying lanes in Kawla & Ashkona may become slippery or hold shallow water.',
    groundReality:
      'Verified Ground Status: 1 confirmed waterlogged stretch on Northern University → Ashkona Road; main highway remains passable.',
    skyBg: 'from-slate-600 via-sky-700 to-slate-800',
    textTone: 'text-white',
  },
  {
    id: 'heavy_rain',
    emoji: '⛈️',
    title: 'ভারী বৃষ্টি / Heavy Rain',
    temp: '24°C',
    rainfall: '18.5 mm',
    humidity: '93%',
    condition: 'Heavy Monsoon Downpour',
    rainRisk:
      'High Potential Risk — Strong chance of localized waterlogging on inner goli and low link roads.',
    groundReality:
      'Verified Ground Status: Weather alert only — actual road waterlogging updates appear once verified by commuters or moderators.',
    skyBg: 'from-slate-900 via-indigo-950 to-slate-800',
    textTone: 'text-white',
  },
];

export default function WeatherPage() {
  const [sceneId, setSceneId] = useState('sunny');
  const scene = SCENES.find((s) => s.id === sceneId) || SCENES[0];

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <style jsx global>{`
        @keyframes glideBird {
          0% {
            transform: translateX(-20px) translateY(0px);
          }
          50% {
            transform: translateX(45px) translateY(-10px);
          }
          100% {
            transform: translateX(110px) translateY(2px);
          }
        }
        @keyframes flutterButterfly {
          0%, 100% {
            transform: translateY(0px) rotate(-6deg) scale(1);
          }
          50% {
            transform: translateY(-12px) rotate(8deg) scale(1.08);
          }
        }
        @keyframes rainFall {
          0% {
            transform: translateY(-16px);
            opacity: 0;
          }
          50% {
            opacity: 0.9;
          }
          100% {
            transform: translateY(38px);
            opacity: 0;
          }
        }
        .bird-fly {
          animation: glideBird 6s ease-in-out infinite alternate;
        }
        .butterfly-fly {
          animation: flutterButterfly 2.8s ease-in-out infinite;
        }
        .rain-drop {
          animation: rainFall 1.1s linear infinite;
        }
      `}</style>

      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div
          className={`relative overflow-hidden rounded-3xl p-6 sm:p-8 bg-gradient-to-br ${scene.skyBg} ${scene.textTone} shadow-lg transition-all duration-500`}
        >
          {scene.id === 'sunny' ? (
            <div className="pointer-events-none select-none">
              <div className="absolute top-6 right-8 text-5xl sm:text-6xl animate-pulse">
                ☀️
              </div>
              <div className="bird-fly absolute top-10 right-36 text-2xl">
                🕊️ 🕊️
              </div>
              <div className="butterfly-fly absolute bottom-6 right-16 text-2xl sm:text-3xl">
                🦋
              </div>
              <div
                className="butterfly-fly absolute bottom-12 right-32 text-xl"
                style={{ animationDelay: '0.9s' }}
              >
                🦋
              </div>
            </div>
          ) : (
            <div className="pointer-events-none select-none">
              <div className="absolute top-6 right-8 text-5xl sm:text-6xl">
                {scene.id === 'light_rain' ? '🌦️' : '⛈️'}
              </div>
              <div className="absolute top-20 right-12 flex gap-4 text-lg text-sky-200">
                <span className="rain-drop">💧</span>
                <span className="rain-drop" style={{ animationDelay: '0.3s' }}>
                  💧
                </span>
                <span className="rain-drop" style={{ animationDelay: '0.6s' }}>
                  💧
                </span>
              </div>
            </div>
          )}

          <div className="relative z-10 max-w-2xl space-y-4">
            <span className="inline-block px-3 py-1 rounded-full text-xs font-extrabold bg-white/20 backdrop-blur-xs">
              04 · Weather & Road Risk Intelligence (Kawla & Ashkona)
            </span>
            <div className="flex items-end gap-4">
              <span className="text-5xl sm:text-6xl font-extrabold tracking-tight">
                {scene.temp}
              </span>
              <div className="pb-1">
                <p className="text-lg font-extrabold">
                  {scene.emoji} {scene.title}
                </p>
                <p className="text-xs opacity-90">{scene.condition}</p>
              </div>
            </div>

            <div className="flex flex-wrap gap-2 pt-2">
              {SCENES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSceneId(item.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-bold transition ${
                    sceneId === item.id
                      ? 'bg-white text-slate-900 shadow-sm'
                      : 'bg-black/20 hover:bg-black/30 text-white'
                  }`}
                >
                  {item.emoji} {item.title}
                </button>
              ))}
            </div>
          </div>
        </div>

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold">🌡️ Current Temperature</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{scene.temp}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold">🌧️ Rainfall</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{scene.rainfall}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold">💧 Humidity</span>
            <p className="text-2xl font-extrabold text-slate-900 mt-1">{scene.humidity}</p>
          </div>
          <div className="bg-white rounded-2xl p-5 border border-slate-200/80 shadow-xs">
            <span className="text-xs text-slate-500 font-semibold">⛅ Weather Condition</span>
            <p className="text-sm font-extrabold text-slate-900 mt-2">{scene.condition}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="bg-amber-50/80 rounded-3xl p-6 border border-amber-200 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-amber-800">
              ⚠️ Rain-Related Road Risk (Forecast / Potential)
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Weather-Based Risk Prediction
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{scene.rainRisk}</p>
          </div>

          <div className="bg-emerald-50/80 rounded-3xl p-6 border border-emerald-200 space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-800">
              🛣️ Actual Ground Road Waterlogging (Verified Data)
            </span>
            <h2 className="text-lg font-extrabold text-slate-900">
              Confirmed Street Condition
            </h2>
            <p className="text-sm text-slate-700 leading-relaxed">{scene.groundReality}</p>
          </div>
        </div>
      </main>
    </div>
  );
}
