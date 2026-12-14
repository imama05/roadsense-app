'use client';

import Link from 'next/link';

export default function HomePage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-indigo-50/70 via-white to-slate-50 text-slate-900">
      <style jsx>{`
        @keyframes driveCar {
          0% {
            transform: translateX(-20px);
          }
          50% {
            transform: translateX(135px);
          }
          100% {
            transform: translateX(-20px);
          }
        }
        @keyframes moveDash {
          0% {
            background-position: 0 0;
          }
          100% {
            background-position: -48px 0;
          }
        }
        .animate-car {
          animation: driveCar 5.5s ease-in-out infinite;
        }
        .road-stripes {
          background-image: repeating-linear-gradient(
            90deg,
            #facc15 0px,
            #facc15 20px,
            transparent 20px,
            transparent 36px
          );
          background-size: 36px 4px;
          animation: moveDash 1.2s linear infinite;
        }
      `}</style>

      {/* Hero + Animated Road & Car */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pt-10 pb-12">
        <div className="bg-white rounded-3xl p-8 md:p-10 shadow-sm border border-slate-200/80 flex flex-col lg:flex-row items-center justify-between gap-8">
          <div className="space-y-4 max-w-2xl">
            <span className="inline-flex items-center gap-2 px-3.5 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-200">
              ● ASHKONA & KAWLA · NUB PERMANENT CAMPUS
            </span>
            <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              RoadSense — Smart Road Condition Intelligence
            </h1>
            <p className="text-slate-600 text-base leading-relaxed">
              Instant road condition awareness across Ashkona and Kawla around Northern University Bangladesh Permanent Campus (opposite Kawla Jame Masjid).
            </p>
            <div className="flex flex-wrap gap-3 pt-2">
              <Link
                href="/map"
                className="px-5 py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-bold transition shadow-sm"
              >
                Open Live Corridor Map →
              </Link>
              <Link
                href="/report"
                className="px-5 py-3 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-sm font-bold transition"
              >
                Submit Road Report
              </Link>
              <Link
                href="/dashboard"
                className="px-5 py-3 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-200 text-sm font-bold transition"
              >
                Moderator Console
              </Link>
            </div>
          </div>

          {/* Road & Moving Car Animation */}
          <div className="w-full max-w-xs shrink-0 space-y-2">
            <div className="flex items-center justify-between text-[11px] font-bold text-slate-500 px-1">
              <span>Ashkona</span>
              <span className="text-indigo-700">NUB Kawla Corridor</span>
            </div>

            <div className="rounded-3xl bg-gradient-to-b from-sky-100 via-indigo-50 to-emerald-50 border border-slate-200 p-4 overflow-hidden shadow-xs">
              <div className="text-[11px] font-bold text-indigo-800 mb-3 text-center">
                Live Corridor Status Tracking
              </div>

              {/* Road Track */}
              <div className="relative h-20 rounded-2xl bg-slate-800 border-y-4 border-slate-600 flex items-center px-3 overflow-hidden">
                {/* Center dashed line */}
                <div className="w-full h-1 road-stripes opacity-90" />

                {/* Moving Car */}
                <div className="animate-car absolute left-2 top-3 flex flex-col items-center">
                  <div className="w-14 h-7 rounded-t-xl bg-indigo-500 border border-indigo-300 flex items-center justify-center gap-1">
                    <span className="w-3 h-2.5 rounded-xs bg-sky-200" />
                    <span className="w-3 h-2.5 rounded-xs bg-sky-200" />
                  </div>
                  <div className="w-20 h-4 -mt-0.5 rounded-xl bg-indigo-600 border border-indigo-400 flex items-center justify-between px-2">
                    <span className="w-3 h-3 rounded-full bg-slate-950 border-2 border-slate-300" />
                    <span className="text-[8px] font-extrabold text-white tracking-tight">
                      ROAD
                    </span>
                    <span className="w-3 h-3 rounded-full bg-slate-950 border-2 border-slate-300" />
                  </div>
                </div>
              </div>

              <p className="text-[11px] text-slate-600 text-center mt-2.5">
                Main roads, link roads & walking lanes
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Why We Built RoadSense */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Why We Built This App
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Instant Road Status Around Ashkona, Kawla & NUB Campus
            </h2>
          </div>

          <p className="text-slate-600 text-sm sm:text-base leading-relaxed">
            Commuters and students moving around Northern University Bangladesh Permanent Campus in Kawla (opposite Kawla Jame Masjid) and across Ashkona face sudden slowdowns, waterlogging, and route changes. Our goal is to provide fast, practical road condition awareness without forcing heavy photo or video uploads—while still allowing optional visual or community proof whenever available.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-1">
            <div className="rounded-2xl bg-indigo-50/60 border border-indigo-100 p-4">
              <h3 className="font-bold text-slate-900 text-sm">1. Instant Decision Support</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Helps commuters check current road conditions quickly before heading out through Kawla or Ashkona.
              </p>
            </div>
            <div className="rounded-2xl bg-emerald-50/60 border border-emerald-100 p-4">
              <h3 className="font-bold text-slate-900 text-sm">2. Local Corridor Pilot</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Focused specifically on NUB Permanent Campus, Kawla, Ashkona, link roads, and walking paths.
              </p>
            </div>
            <div className="rounded-2xl bg-amber-50/60 border border-amber-100 p-4">
              <h3 className="font-bold text-slate-900 text-sm">3. Optional Media & Community Input</h3>
              <p className="text-xs text-slate-600 mt-1 leading-relaxed">
                Keeps photo, video, and community post links optional so quick reporting stays effortless.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Meet the Creators / Biography Section */}
      <section className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 pb-16">
        <div className="bg-white rounded-3xl p-8 border border-slate-200/80 shadow-sm space-y-6">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Meet the Creators · Team Nexora Forge
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Madiha Haider Imama & Umme Habiba
            </h2>
            <p className="text-slate-600 text-sm mt-1">
              Computer Science & Engineering (CSE) students at Northern University Bangladesh (NUB).
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Creator 1: Madiha Haider Imama */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-indigo-500 bg-indigo-100 flex items-center justify-center shrink-0">
                  <img
                    src="/madiha.jpg"
                    alt="Madiha Haider Imama"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="text-indigo-700 font-extrabold text-lg">MI</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Madiha Haider Imama
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-indigo-100 text-indigo-800">
                      CSE · NUB
                    </span>
                  </div>
                  <p className="text-xs font-bold text-indigo-700 mt-0.5">
                    Full-Stack Web & Data Systems Lead
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                CSE student interested in web development, data management, SQL databases, Python-based project tasks, computer networking, and building practical software projects.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {['Web Development', 'Data & SQL', 'Python', 'Networking & Projects'].map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Creator 2: Umme Habiba */}
            <div className="rounded-2xl border border-slate-200 bg-slate-50/60 p-6 space-y-4">
              <div className="flex items-center gap-4">
                <div className="w-16 h-16 rounded-full overflow-hidden border-2 border-violet-500 bg-violet-100 flex items-center justify-center shrink-0">
                  <img
                    src="/habiba.jpg"
                    alt="Umme Habiba"
                    className="w-full h-full object-cover"
                    onError={(e) => {
                      e.currentTarget.style.display = 'none';
                    }}
                  />
                  <span className="text-violet-700 font-extrabold text-lg">UH</span>
                </div>
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-lg font-extrabold text-slate-900">
                      Umme Habiba
                    </h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-violet-100 text-violet-800">
                      CSE · NUB
                    </span>
                  </div>
                  <p className="text-xs font-bold text-violet-700 mt-0.5">
                    UI/UX Design, Field Research & QA Lead
                  </p>
                </div>
              </div>

              <p className="text-sm text-slate-600 leading-relaxed">
                CSE student focused on interface usability, system analysis, local field research across Ashkona and Kawla, database documentation, and software testing.
              </p>

              <div className="flex flex-wrap gap-2 pt-1">
                {['UI/UX & Design', 'System Analysis', 'Field Research', 'QA & Testing'].map((skill) => (
                  <span
                    key={skill}
                    className="px-2.5 py-1 rounded-lg text-xs font-semibold bg-white border border-slate-200 text-slate-700"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
