import Link from 'next/link';

export default function HomePage() {
  const roadConditions = [
    {
      id: 'waterlogging',
      title: 'Waterlogging',
      badge: 'High Flood Risk',
      description:
        'Submerged streets, flash flooding, and water-filled potholes that risk engine stall and vehicle damage.',
      icon: (
        <svg className="w-6 h-6 text-sky-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M19.428 15.428a2 2 0 00-1.022-.547l-2.387-.477a6 6 0 00-3.86.517l-.318.158a6 6 0 01-3.86.517L6.05 15.21a2 2 0 00-1.806.547M8 4h8l-1 1v5.172a2 2 0 00.586 1.414l5 5c1.26 1.26.367 3.414-1.415 3.414H4.828c-1.782 0-2.674-2.154-1.414-3.414l5-5A2 2 0 009 10.172V5L8 4z" />
        </svg>
      ),
      bgPastel: 'bg-sky-50/90 hover:bg-sky-100/90 border-sky-200',
      badgeColor: 'bg-sky-200 text-sky-800',
      accentColor: 'text-sky-700',
      indicator: 'bg-sky-500',
    },
    {
      id: 'roadblock',
      title: 'Roadblock',
      badge: 'Critical Closure',
      description:
        'Complete blockages from fallen trees, fallen electrical wires, police checkpoints, or public protests.',
      icon: (
        <svg className="w-6 h-6 text-rose-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M18.364 18.364A9 9 0 005.636 5.636m12.728 12.728A9 9 0 015.636 5.636m12.728 12.728L5.636 5.636" />
        </svg>
      ),
      bgPastel: 'bg-rose-50/90 hover:bg-rose-100/90 border-rose-200',
      badgeColor: 'bg-rose-200 text-rose-800',
      accentColor: 'text-rose-700',
      indicator: 'bg-rose-500',
    },
    {
      id: 'construction',
      title: 'Construction',
      badge: 'Active Workzone',
      description:
        'Ongoing lane repairs, fresh asphalt paving, open trenches, and active heavy construction equipment.',
      icon: (
        <svg className="w-6 h-6 text-amber-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
        </svg>
      ),
      bgPastel: 'bg-amber-50/90 hover:bg-amber-100/90 border-amber-200',
      badgeColor: 'bg-amber-200 text-amber-800',
      accentColor: 'text-amber-700',
      indicator: 'bg-amber-500',
    },
    {
      id: 'traffic',
      title: 'Heavy Traffic',
      badge: 'Congestion Jam',
      description:
        'High-density bottlenecks, stalled vehicle build-ups, and slow crawling speeds during peak transit hours.',
      icon: (
        <svg className="w-6 h-6 text-purple-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M13 7h8m0 0v8m0-8l-8 8-4-4-6 6" />
        </svg>
      ),
      bgPastel: 'bg-purple-50/90 hover:bg-purple-100/90 border-purple-200',
      badgeColor: 'bg-purple-200 text-purple-800',
      accentColor: 'text-purple-700',
      indicator: 'bg-purple-500',
    },
    {
      id: 'clear',
      title: 'Clear Road',
      badge: 'Smooth Travel',
      description:
        'Unobstructed, verified smooth corridors with open lanes and optimal travel conditions for all vehicles.',
      icon: (
        <svg className="w-6 h-6 text-emerald-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
          <path strokeLinecap="round" strokeLinejoin="round" d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z" />
        </svg>
      ),
      bgPastel: 'bg-emerald-50/90 hover:bg-emerald-100/90 border-emerald-200',
      badgeColor: 'bg-emerald-200 text-emerald-800',
      accentColor: 'text-emerald-700',
      indicator: 'bg-emerald-500',
    },
  ];

  return (
    <div className="flex-1 flex flex-col">
      {/* Hero Section with Vibrant Pastel Ambient Backing */}
      <section className="relative overflow-hidden pt-12 pb-20 lg:pt-20 lg:pb-28">
        {/* Soft Pastel Background Ambient Blobs */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-full max-w-7xl h-full pointer-events-none -z-10">
          <div className="absolute -top-16 left-12 w-80 h-80 rounded-full bg-sky-200/50 blur-3xl" />
          <div className="absolute top-20 right-10 w-96 h-96 rounded-full bg-indigo-200/40 blur-3xl" />
          <div className="absolute bottom-4 left-1/3 w-88 h-88 rounded-full bg-teal-100/60 blur-3xl" />
        </div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          {/* Team / Category Tag */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-sky-100/80 border border-sky-200/70 text-sky-800 text-xs sm:text-sm font-semibold mb-6 shadow-xs">
            <span className="w-2 h-2 rounded-full bg-sky-500 animate-ping" />
            Nexora Forge presents <span className="font-bold">RoadSense</span>
          </div>

          {/* Main Headline */}
          <h1 className="text-4xl sm:text-5xl lg:text-6xl font-extrabold text-slate-900 tracking-tight max-w-4xl mx-auto leading-[1.15]">
            Real-Time Road Condition{' '}
            <span className="bg-gradient-to-r from-sky-600 via-indigo-600 to-teal-500 bg-clip-text text-transparent">
              Intelligence Platform
            </span>
          </h1>

          {/* Subheading */}
          <p className="mt-6 text-base sm:text-lg lg:text-xl text-slate-600 max-w-2xl mx-auto font-normal leading-relaxed">
            Navigate with confidence. Detect unexpected roadblocks, waterlogged streets, ongoing construction,
            and traffic delays before you set off — powered by crowd insights and real-time updates.
          </p>

          {/* Quick Action Buttons */}
          <div className="mt-8 flex flex-col sm:flex-row items-center justify-center gap-4">
            <Link
              href="/map"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2.5 px-7 py-3.5 rounded-full text-base font-semibold text-white bg-gradient-to-r from-sky-500 via-sky-600 to-indigo-600 hover:from-sky-600 hover:to-indigo-700 shadow-md shadow-sky-500/25 transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A2 2 0 013 15.488V5.512a2 2 0 011.553-1.988L9 2m0 18l6-3m-6 3V2m6 18l5.447-2.724A2 2 0 0021 15.488V5.512a2 2 0 00-1.553-1.988L15 2m0 18V2" />
              </svg>
              View Live Map
            </Link>

            <Link
              href="/report"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-7 py-3.5 rounded-full text-base font-semibold text-rose-700 bg-rose-50 hover:bg-rose-100 border border-rose-200 shadow-xs transition-all hover:scale-[1.02] active:scale-[0.98]"
            >
              <span className="w-2.5 h-2.5 rounded-full bg-rose-500 animate-pulse" />
              Report Road Condition
            </Link>

            <Link
              href="/dashboard"
              className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-full text-base font-semibold text-slate-700 bg-white hover:bg-slate-50 border border-slate-200 shadow-xs transition-all hover:scale-[1.02]"
            >
              Analytics Dashboard
            </Link>
          </div>

          {/* Quick Metrics Bar */}
          <div className="mt-14 max-w-4xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="text-2xl font-bold text-sky-600">5</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">Core Road Conditions</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="text-2xl font-bold text-teal-600">Live</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">GPS Incident Tracking</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="text-2xl font-bold text-indigo-600">Crowdsourced</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">Community Alerts</div>
            </div>
            <div className="bg-white/80 backdrop-blur-xs p-4 rounded-2xl border border-slate-100 shadow-xs">
              <div className="text-2xl font-bold text-rose-600">Instant</div>
              <div className="text-xs font-medium text-slate-500 mt-0.5">Hazard Reporting</div>
            </div>
          </div>
        </div>
      </section>

      {/* 5 Core Road Conditions Section */}
      <section className="py-16 bg-white border-y border-slate-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs uppercase font-bold tracking-widest text-sky-600 mb-2">
              Comprehensive Road Intelligence
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              5 Core Road Conditions We Track
            </h3>
            <p className="mt-3 text-sm sm:text-base text-slate-600">
              Each condition is classified with distinct visual markers, severity metrics, and rerouting suggestions.
            </p>
          </div>

          {/* Condition Cards Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {roadConditions.map((condition) => (
              <div
                key={condition.id}
                className={`relative p-6 rounded-2xl border transition-all duration-200 shadow-xs hover:shadow-md flex flex-col justify-between ${condition.bgPastel}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-4">
                    <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center">
                      {condition.icon}
                    </div>
                    <span className={`text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider ${condition.badgeColor}`}>
                      {condition.badge}
                    </span>
                  </div>

                  <h4 className="text-lg font-bold text-slate-900 flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${condition.indicator}`} />
                    {condition.title}
                  </h4>

                  <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                    {condition.description}
                  </p>
                </div>

                <div className="mt-6 pt-4 border-t border-slate-200/60 flex items-center justify-between text-xs font-semibold">
                  <Link
                    href={`/map?condition=${condition.id}`}
                    className={`inline-flex items-center gap-1 ${condition.accentColor} hover:underline`}
                  >
                    View on Map →
                  </Link>
                  <Link
                    href={`/report?type=${condition.id}`}
                    className="text-slate-500 hover:text-slate-800"
                  >
                    + Report
                  </Link>
                </div>
              </div>
            ))}

            {/* Extra Card: Real-Time Intelligence Summary */}
            <div className="p-6 rounded-2xl border border-indigo-200 bg-gradient-to-br from-indigo-50/90 to-purple-50/90 shadow-xs flex flex-col justify-between">
              <div>
                <div className="w-12 h-12 rounded-xl bg-white shadow-xs flex items-center justify-center mb-4">
                  <svg className="w-6 h-6 text-indigo-600" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
                    <path strokeLinecap="round" strokeLinejoin="round" d="M13 10V3L4 14h7v7l9-11h-7z" />
                  </svg>
                </div>
                <span className="text-[11px] font-bold px-2.5 py-1 rounded-full uppercase tracking-wider bg-indigo-200 text-indigo-800">
                  Data Pipeline
                </span>
                <h4 className="text-lg font-bold text-slate-900 mt-3">
                  Integrated Intelligence
                </h4>
                <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                  Ready for PostgreSQL and Supabase integration to store geo-coordinates, timestamps, and community upvotes.
                </p>
              </div>

              <div className="mt-6 pt-4 border-t border-indigo-200/60">
                <Link
                  href="/about"
                  className="text-xs font-semibold text-indigo-700 hover:underline inline-flex items-center gap-1"
                >
                  Explore Team Nexora Forge Roadmap →
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How RoadSense Works Section */}
      <section className="py-16 bg-slate-50/70">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-xs uppercase font-bold tracking-widest text-indigo-600 mb-2">
              Crowdsourced & Reliable
            </h2>
            <h3 className="text-3xl font-extrabold text-slate-900 tracking-tight">
              How RoadSense Works
            </h3>
            <p className="mt-2 text-sm sm:text-base text-slate-600">
              A 3-step continuous feedback loop connecting daily commuters with road safety intelligence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="w-10 h-10 rounded-full bg-sky-100 text-sky-700 flex items-center justify-center font-bold text-sm mb-4">
                01
              </div>
              <h4 className="text-base font-bold text-slate-900">Encounter & Report</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                A driver or pedestrian spots a pothole, deep waterlogging, or blocked lane and submits a quick 10-second report.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="w-10 h-10 rounded-full bg-teal-100 text-teal-700 flex items-center justify-center font-bold text-sm mb-4">
                02
              </div>
              <h4 className="text-base font-bold text-slate-900">Live Verification</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                Nearby users confirm or vote on the report validity. Severity scores update in real time on the platform.
              </p>
            </div>

            <div className="bg-white p-6 rounded-2xl border border-slate-200/80 shadow-xs relative">
              <div className="w-10 h-10 rounded-full bg-indigo-100 text-indigo-700 flex items-center justify-center font-bold text-sm mb-4">
                03
              </div>
              <h4 className="text-base font-bold text-slate-900">Smarter Routing</h4>
              <p className="mt-2 text-sm text-slate-600 leading-relaxed">
                The map marks verified hazards, allowing travelers to steer clear of bottlenecks, avoid damage, and reach safely.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Call to Action Banner */}
      <section className="py-14 bg-gradient-to-r from-sky-500 via-indigo-600 to-teal-500 text-white">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-6">
          <h2 className="text-2xl sm:text-3xl font-extrabold tracking-tight">
            Ready to experience proactive road awareness?
          </h2>
          <p className="text-sky-100 text-sm sm:text-base max-w-xl mx-auto">
            Explore the live map to check current road conditions or help fellow drivers by reporting an issue today.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-4 pt-2">
            <Link
              href="/map"
              className="px-6 py-3 rounded-full text-sm font-semibold bg-white text-indigo-900 hover:bg-slate-100 shadow-md transition-all hover:scale-105"
            >
              Open Live Incident Map
            </Link>
            <Link
              href="/report"
              className="px-6 py-3 rounded-full text-sm font-semibold bg-indigo-800/80 text-white hover:bg-indigo-900 border border-indigo-400/30 transition-all"
            >
              Report a Road Incident
            </Link>
          </div>
        </div>
      </section>
    </div>
  );
}
