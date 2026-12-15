'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(trimmed ? `/map?q=${encodeURIComponent(trimmed)}` : '/map');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F4] via-[#F7F5FF] to-[#F2FBF7] text-slate-900">
      <style jsx global>{`
        @keyframes driveRight {
          0% {
            transform: translateX(-80px);
          }
          100% {
            transform: translateX(520px);
          }
        }
        @keyframes roadDashMove {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: -64px 0;
          }
        }
        .car-right {
          display: inline-block;
          transform: scaleX(-1);
          animation: driveRight 7s linear infinite;
        }
        .car-right-slow {
          display: inline-block;
          transform: scaleX(-1);
          animation: driveRight 11s linear infinite;
        }
        .road-dash {
          background-image: repeating-linear-gradient(
            to right,
            rgba(255, 255, 255, 0.9) 0px,
            rgba(255, 255, 255, 0.9) 24px,
            transparent 24px,
            transparent 48px
          );
          animation: roadDashMove 1.1s linear infinite;
        }
      `}</style>

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
          {/* Clean Left Heading & Search */}
          <div className="lg:col-span-6 space-y-5">
            <span className="inline-block px-3.5 py-1 rounded-full bg-violet-100 text-violet-800 text-xs font-extrabold">
              Nexora Forge · RoadSense
            </span>

            <h1 className="text-3xl sm:text-5xl font-black tracking-tight text-slate-900 leading-[1.12]">
              Search Any Road. Know Its Condition.{' '}
              <span className="text-violet-600">Find a Better Way.</span>
            </h1>

            <p className="text-sm sm:text-base font-bold text-rose-500">
              “Know the Road. Choose the Better Way.”
            </p>

            <p className="text-sm text-slate-600 leading-relaxed">
              Check live road conditions around Northern University Bangladesh Permanent Campus (Kawla), Ashkona, and Dhaka before you travel.
            </p>

            <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2.5 pt-1">
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search road or area (e.g., Kawla, Ashkona)..."
                className="flex-1 px-4 py-3 rounded-2xl bg-white border border-slate-200 text-sm font-medium text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
              />
              <button
                type="submit"
                className="px-6 py-3 rounded-2xl bg-violet-600 hover:bg-violet-700 text-white text-sm font-extrabold transition cursor-pointer"
              >
                Explore Map →
              </button>
            </form>
          </div>

          {/* Clean Right RoadSense Animation */}
          <div className="lg:col-span-6">
            <div className="relative overflow-hidden rounded-[28px] bg-gradient-to-b from-sky-200 via-sky-100 to-emerald-100 border border-slate-200/80 shadow-[0_14px_34px_rgba(124,92,255,0.08)] p-5">
              <div className="flex items-center justify-between text-xs font-extrabold text-slate-700 mb-3">
                <span>RoadSense Street Flow</span>
                <span className="px-2.5 py-0.5 rounded-full bg-white/85 text-emerald-700 text-[11px]">
                  Kawla · Dhaka
                </span>
              </div>

              <div className="relative h-44 w-full overflow-hidden rounded-2xl bg-gradient-to-b from-sky-200/70 to-emerald-100/70">
                <div className="car-right-slow absolute top-4 text-2xl select-none">
                  🛺
                </div>

                <div className="car-right absolute top-11 text-3xl select-none">
                  🚗
                </div>

                {/* Road */}
                <div className="absolute bottom-0 inset-x-0 h-16 bg-slate-700 border-t-4 border-amber-300 flex items-center overflow-hidden">
                  <div className="road-dash w-full h-1" />
                </div>

                <div
                  className="car-right absolute bottom-3 text-3xl select-none"
                  style={{ animationDelay: '-3.2s' }}
                >
                  🚕
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
