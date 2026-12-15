'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import Navbar from '@/components/Navbar';

export default function HomePage() {
  const router = useRouter();
  const [searchText, setSearchText] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const q = searchText.trim();
    router.push(q ? `/map?q=${encodeURIComponent(q)}` : '/map');
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-indigo-50/25 to-white text-slate-900 flex flex-col">
      <style jsx global>{`
        @keyframes fadeSlideUp {
          0% {
            opacity: 0;
            transform: translateY(18px);
          }
          100% {
            opacity: 1;
            transform: translateY(0);
          }
        }
        @keyframes gentleFloat {
          0%, 100% {
            transform: translateY(0px);
          }
          50% {
            transform: translateY(-8px);
          }
        }
        .animate-fade-up {
          animation: fadeSlideUp 0.7s ease-out forwards;
        }
        .animate-fade-up-delay {
          opacity: 0;
          animation: fadeSlideUp 0.75s ease-out 0.16s forwards;
        }
        .animate-float-card {
          animation: gentleFloat 4.8s ease-in-out infinite;
        }
      `}</style>

      <Navbar />

      <main className="flex-1 max-w-6xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-14 lg:py-24 flex flex-col justify-between gap-14">
        {/* Clean Smart Hero Surface */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-7 space-y-6 animate-fade-up">
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-white border border-indigo-100 shadow-xs text-xs font-bold text-indigo-700">
              <span className="w-2 h-2 rounded-full bg-indigo-600 animate-pulse" />
              <span>Nexora Forge · RoadSense Platform</span>
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-950 leading-[1.15]">
                Search Any Road. Know Its Condition.{' '}
                <span className="text-transparent bg-clip-text bg-gradient-to-r from-indigo-600 to-blue-600">
                  Find a Better Way.
                </span>
              </h1>
              <p className="text-base sm:text-lg font-semibold text-indigo-700">
                “Know the Road. Choose the Better Way.”
              </p>
              <p className="text-sm sm:text-base text-slate-600 max-w-2xl leading-relaxed">
                RoadSense helps you check road conditions across Dhaka, view verified past and current records, understand weather-related risks, and choose smarter routes before you travel.
              </p>
            </div>

            {/* Search Bar + Explore Map */}
            <form
              onSubmit={handleSearch}
              className="bg-white p-2 rounded-2xl border border-slate-200/90 shadow-md flex flex-col sm:flex-row gap-2 max-w-2xl"
            >
              <input
                type="text"
                value={searchText}
                onChange={(e) => setSearchText(e.target.value)}
                placeholder="Search any road or area in Dhaka..."
                className="flex-1 px-4 py-3 text-sm text-slate-800 placeholder-slate-400 focus:outline-none rounded-xl"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold shadow-sm transition shrink-0"
              >
                Explore Map →
              </button>
            </form>
          </div>

          {/* Right Clean Smart Motion Visual */}
          <div className="lg:col-span-5 animate-fade-up-delay">
            <div className="animate-float-card bg-white rounded-3xl p-6 sm:p-7 border border-slate-200/90 shadow-xl space-y-5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                  How RoadSense Helps
                </span>
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-500 animate-pulse" />
              </div>

              <div className="space-y-3.5 text-sm">
                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="font-extrabold text-slate-900">1. Search & Inspect</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Check current street conditions and color-coded road status across Dhaka.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="font-extrabold text-slate-900">2. Past History & Weather</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Review verified history, photos, or strict Unknown status alongside weather risk.
                  </p>
                </div>

                <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="font-extrabold text-slate-900">3. Choose a Better Way</p>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Compare travel modes and alternative routes before heading out.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Clean Navigation Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 animate-fade-up-delay">
          <Link
            href="/map"
            className="bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-indigo-300 shadow-xs hover:shadow-md transition"
          >
            <span className="text-[11px] font-extrabold text-indigo-600">02 · LIVE MAP</span>
            <h2 className="text-base font-extrabold text-slate-900 mt-1">
              Dhaka Road Map
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Interactive map with 5-color road condition indicators.
            </p>
          </Link>

          <Link
            href="/history"
            className="bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-indigo-300 shadow-xs hover:shadow-md transition"
          >
            <span className="text-[11px] font-extrabold text-indigo-600">03 · ROAD HISTORY</span>
            <h2 className="text-base font-extrabold text-slate-900 mt-1">
              Past & Current Records
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Verified road logs, duration, and Unknown fallback for missing data.
            </p>
          </Link>

          <Link
            href="/weather"
            className="bg-white rounded-2xl p-5 border border-slate-200/80 hover:border-indigo-300 shadow-xs hover:shadow-md transition"
          >
            <span className="text-[11px] font-extrabold text-indigo-600">04 · WEATHER</span>
            <h2 className="text-base font-extrabold text-slate-900 mt-1">
              Weather & Rain Risk
            </h2>
            <p className="text-xs text-slate-600 mt-1">
              Forecast risk alerts separated from ground road reports.
            </p>
          </Link>
        </div>
      </main>
    </div>
  );
}
