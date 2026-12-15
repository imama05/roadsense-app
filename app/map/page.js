'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Navbar from '@/components/Navbar';
import { CONDITION_META, DHAKA_ROADS } from '@/lib/roadData';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/map?q=${encodeURIComponent(trimmed)}` : '/map');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF8F2] via-[#F7F5FF] to-[#F1FBF7] text-slate-900">
      <style jsx global>{`
        @keyframes roadDrive {
          0% {
            transform: translateX(-140px);
          }
          100% {
            transform: translateX(780px);
          }
        }
        @keyframes stripeMove {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: -96px 0;
          }
        }
        @keyframes gentleFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-6px);
          }
        }
        .car-drive-fast {
          animation: roadDrive 8.5s linear infinite;
        }
        .car-drive-slow {
          animation: roadDrive 13s linear infinite;
        }
        .road-stripes {
          background-image: repeating-linear-gradient(
            to right,
            rgba(255, 255, 255, 0.85) 0px,
            rgba(255, 255, 255, 0.85) 28px,
            transparent 28px,
            transparent 56px
          );
          animation: stripeMove 1.4s linear infinite;
        }
        .soft-float {
          animation: gentleFloat 4s ease-in-out infinite;
        }
      `}</style>

      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-center">
          <div className="lg:col-span-7 bg-white/90 rounded-[28px] p-6 sm:p-8 border border-amber-100 shadow-[0_14px_34px_rgba(124,92,255,0.08)] space-y-5">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-violet-100/80 text-violet-800 text-xs font-extrabold">
              <span>🚦</span>
              <span>Nexora Forge · RoadSense Platform</span>
            </div>

            <div className="space-y-2">
              <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.12]">
                Search Any Road. Know Its Condition.{' '}
                <span className="text-violet-600">Find a Better Way.</span>
              </h1>
              <p className="text-sm sm:text-base font-bold text-rose-500">
                “Know the Road. Choose the Better Way.”
              </p>
              <p className="text-sm text-slate-600 leading-relaxed pt-1">
                Check live street status around Northern University Bangladesh (Kawla) and Ashkona, inspect verified road history, check rain-related road risk, and pick safer travel modes before heading out.
              </p>
            </div>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search road or area (e.g., Kawla, Ashkona, Airport Road)..."
                className="flex-1 px-4 py-3 rounded-2xl bg-amber-50/70 border border-amber-200/80 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-gradient-to-r from-violet-600 to-indigo-600 hover:from-violet-700 hover:to-indigo-700 text-white text-sm font-extrabold shadow-sm transition cursor-pointer"
              >
                Explore Map →
              </button>
            </form>

            {/* RoadSense animated street scene */}
            <div className="relative overflow-hidden rounded-3xl bg-gradient-to-b from-sky-200 via-emerald-100 to-emerald-200/80 border border-emerald-200/70 pt-4 pb-2">
              <div className="flex items-center justify-between px-4 text-xs font-bold text-slate-700 mb-2">
                <span>🏙️ Kawla & Ashkona Corridor Preview</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/80 text-emerald-700 text-[11px] font-extrabold">
                  Live Street Flow
                </span>
              </div>

              <div className="relative h-24 w-full overflow-hidden">
                <div className="car-drive-slow absolute top-1 text-xl select-none">
                  🛺
                </div>
                <div className="car-drive-fast absolute top-6 text-2xl select-none">
                  🚗
                </div>

                {/* Road surface */}
                <div className="absolute bottom-0 inset-x-0 h-11 bg-slate-700 border-t-4 border-amber-300 flex items-center overflow-hidden">
                  <div className="road-stripes w-full h-1" />
                </div>

                <div
                  className="car-drive-fast absolute bottom-2 text-2xl select-none"
                  style={{ animationDelay: '-3.5s' }}
                >
                  🚕
                </div>
              </div>
            </div>
          </div>

          <div className="lg:col-span-5 bg-white/95 rounded-[28px] p-6 sm:p-7 border border-violet-100 shadow-[0_14px_34px_rgba(16,185,129,0.08)] soft-float space-y-4">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
                How RoadSense Helps
              </span>
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" />
            </div>

            <div className="space-y-3">
              <div className="p-4 rounded-2xl bg-[#FFF6EE] border border-orange-100">
                <p className="text-sm font-extrabold text-slate-900">1. Search & Inspect</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Check current street conditions and 5-color status around Kawla, Ashkona, and Dhaka.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#F4F2FF] border border-violet-100">
                <p className="text-sm font-extrabold text-slate-900">2. Past History & Weather</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Review verified duration, previous status, weather risk, and strict Unknown indicators.
                </p>
              </div>
              <div className="p-4 rounded-2xl bg-[#EEFCF6] border border-emerald-100">
                <p className="text-sm font-extrabold text-slate-900">3. Choose a Better Way</p>
                <p className="text-xs text-slate-600 mt-0.5">
                  Compare walking, rickshaw, and car suitability before stepping outside.
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 5-color condition legend */}
        <section className="bg-white/90 rounded-[28px] p-6 border border-slate-200/70 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Condition Color Guide
              </span>
              <h2 className="text-xl font-extrabold text-slate-900">
                5-Color Street Status Legend
              </h2>
            </div>
            <button
              type="button"
              onClick={() => router.push('/map')}
              className="text-xs font-extrabold text-violet-700 hover:underline w-fit cursor-pointer"
            >
              Open Full Live Map →
            </button>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
            {Object.entries(CONDITION_META).map(([key, item]) => (
              <div
                key={key}
                className="p-3.5 rounded-2xl bg-slate-50/90 border border-slate-200/70 flex items-center gap-2.5"
              >
                <span className="text-lg">{item.emoji}</span>
                <div>
                  <p className="text-xs font-extrabold text-slate-900">{item.label}</p>
                  <p className="text-[11px] text-slate-500">Live status</p>
                </div>
              </div>
            ))}
          </div>
        </section>

        {/* Quick road cards */}
        <section className="space-y-4">
          <h2 className="text-xl font-extrabold text-slate-900">
            Featured Corridors (Kawla & Ashkona)
          </h2>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {DHAKA_ROADS.slice(0, 3).map((road) => {
              const meta = CONDITION_META[road.condition] || CONDITION_META.good;
              return (
                <div
                  key={road.id}
                  onClick={() => router.push(`/map?road=${road.id}`)}
                  className="bg-white/95 rounded-3xl p-5 border border-slate-200/80 hover:border-violet-300 shadow-xs transition cursor-pointer space-y-2.5"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className={`px-2.5 py-1 rounded-full text-[11px] font-extrabold border ${meta.pillBg}`}>
                      {meta.emoji} {meta.label}
                    </span>
                    <span className="text-[11px] font-semibold text-slate-400">
                      {road.latestUpdate || 'Unknown'}
                    </span>
                  </div>
                  <h3 className="text-sm font-extrabold text-slate-900">{road.name}</h3>
                  <p className="text-xs text-slate-500">{road.area || 'Unknown'}</p>
                </div>
              );
            })}
          </div>
        </section>
      </main>
    </div>
  );
}
