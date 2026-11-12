import Link from 'next/link';

export default function AboutPage() {
  const teamMembers = [
    {
      name: 'Team Member 1',
      role: 'Full-Stack & Systems Architecture',
      team: 'Nexora Forge',
      description:
        'Oversees Next.js app architecture, geospatial indexing, Supabase/PostgreSQL schema modeling, and real-time synchronization pipelines.',
    },
    {
      name: 'Team Member 2',
      role: 'Product Strategy & UI/UX Experience',
      team: 'Nexora Forge',
      description:
        'Designs the user experience, community crowdsource reporting loops, pastel visual aesthetics, and driver accessibility workflows.',
    },
  ];

  const milestones = [
    {
      step: 'Milestone 1',
      title: 'UI Foundation & Design System',
      status: 'Current Milestone',
      desc: 'Next.js App Router setup with Tailwind CSS, responsive pastel themes, and core route placeholders.',
    },
    {
      step: 'Milestone 2',
      title: 'Database & Supabase Integration',
      status: 'Up Next',
      desc: 'PostgreSQL schema with PostGIS extension for coordinates, hazard tables, user authentication, and storage.',
    },
    {
      step: 'Milestone 3',
      title: 'Interactive Geospatial Map Engine',
      status: 'Upcoming',
      desc: 'Live Map integration with clustering markers for Waterlogging, Roadblocks, Construction, and Traffic.',
    },
    {
      step: 'Milestone 4',
      title: 'Real-Time Community Crowdsourcing',
      status: 'Upcoming',
      desc: 'GPS autofill, incident verification voting, photo uploads, and dynamic alert push notifications.',
    },
  ];

  return (
    <div className="flex-1 max-w-5xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12">
      {/* Header */}
      <div className="text-center max-w-2xl mx-auto">
        <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 mb-4">
          <span>🚀</span> Founded by Team Nexora Forge
        </div>
        <h1 className="text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight">
          About RoadSense
        </h1>
        <p className="mt-3 text-base text-slate-600 leading-relaxed">
          A Real-Time Road Condition Intelligence Platform designed to eliminate transit blindspots,
          reduce vehicle breakdown risks, and optimize urban mobility.
        </p>
      </div>

      {/* Vision & Problem Statement */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-rose-100 text-rose-700 flex items-center justify-center font-bold mb-4">
              ⚠️
            </div>
            <h2 className="text-lg font-bold text-slate-900">The Problem</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              Every day, commuters encounter submerged streets due to sudden monsoon waterlogging, unexpected
              construction barricades, or sudden roadblocks without warning. Conventional navigation tools
              often miss localized micro-hazards until gridlock has already formed.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-rose-600">
            Micro-hazards cause vehicle damage & unnecessary transit hours.
          </div>
        </div>

        <div className="bg-white p-7 rounded-3xl border border-slate-200 shadow-xs flex flex-col justify-between">
          <div>
            <div className="w-10 h-10 rounded-xl bg-teal-100 text-teal-700 flex items-center justify-center font-bold mb-4">
              💡
            </div>
            <h2 className="text-lg font-bold text-slate-900">Our Solution</h2>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed">
              RoadSense delivers an intelligence platform tracking 5 specific condition classes:
              Waterlogging, Roadblock, Construction, Traffic, and Clear Roads. Driven by crowdsourced
              incident submissions and verified in real time, RoadSense keeps every commuter informed.
            </p>
          </div>
          <div className="mt-4 pt-4 border-t border-slate-100 text-xs font-medium text-teal-700">
            Real-time, actionable, and community-verified road intelligence.
          </div>
        </div>
      </div>

      {/* Team Nexora Forge Section */}
      <div className="bg-gradient-to-br from-slate-900 to-indigo-950 text-white p-8 sm:p-10 rounded-3xl shadow-sm">
        <div className="max-w-2xl">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-indigo-500/30 text-indigo-200 border border-indigo-400/30 text-xs font-semibold mb-3">
            Startup Team
          </div>
          <h2 className="text-2xl font-extrabold tracking-tight">
            Meet Team Nexora Forge
          </h2>
          <p className="mt-2 text-sm text-slate-300 leading-relaxed">
            Nexora Forge is a 2-member engineering startup team passionate about applying modern software
            architecture to urban infrastructure and daily mobility challenges.
          </p>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
          {teamMembers.map((member, i) => (
            <div
              key={i}
              className="bg-white/10 backdrop-blur-md p-6 rounded-2xl border border-white/10 flex flex-col justify-between"
            >
              <div>
                <div className="flex items-center justify-between">
                  <h3 className="font-bold text-base text-white">{member.name}</h3>
                  <span className="text-[11px] font-semibold px-2.5 py-0.5 rounded-full bg-sky-400/20 text-sky-300 border border-sky-400/30">
                    {member.team}
                  </span>
                </div>
                <p className="text-xs text-sky-400 font-medium mt-1">{member.role}</p>
                <p className="text-xs text-slate-300 mt-3 leading-relaxed">
                  {member.description}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Development Roadmap */}
      <div className="bg-white p-8 rounded-3xl border border-slate-200 shadow-xs">
        <div className="mb-6">
          <h2 className="text-lg font-bold text-slate-900">Project Architectural Roadmap</h2>
          <p className="text-xs text-slate-500 mt-1">Planned milestones for RoadSense rollout</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {milestones.map((m, idx) => (
            <div
              key={idx}
              className="p-4 rounded-2xl border border-slate-100 bg-slate-50/70 flex flex-col justify-between"
            >
              <div>
                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">{m.step}</span>
                <h3 className="text-sm font-bold text-slate-900 mt-1">{m.title}</h3>
                <p className="text-xs text-slate-600 mt-2 leading-relaxed">{m.desc}</p>
              </div>
              <div className="mt-4 pt-3 border-t border-slate-200/60">
                <span
                  className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                    m.status === 'Current Milestone'
                      ? 'bg-emerald-100 text-emerald-800'
                      : 'bg-slate-200 text-slate-600'
                  }`}
                >
                  {m.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Back to Live Actions */}
      <div className="text-center pt-2">
        <Link
          href="/"
          className="inline-flex items-center gap-2 text-sm font-semibold text-sky-600 hover:text-sky-700"
        >
          ← Return to Home Landing
        </Link>
      </div>
    </div>
  );
}
