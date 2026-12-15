'use client';

import Navbar from '@/components/Navbar';

const TEAM_MEMBERS = [
  {
    name: 'Madiha Haider Imama',
    role: 'Team Lead & Full-Stack System Architect',
    photo: '/team/madiha.jpg',
    bio: 'CSE undergraduate at Northern University Bangladesh. Leads RoadSense system architecture, live Dhaka geospatial mapping, road history verification logic, and smart mobility workflows.',
  },
  {
    name: 'Umme Habiba',
    role: 'UI/UX Designer & Field Research Lead',
    photo: '/team/habiba.jpg',
    bio: 'CSE undergraduate at Northern University Bangladesh. Focuses on commuter-friendly interface design, Kawla & Ashkona field condition validation, and community reporting usability.',
  },
];

export default function AboutPage() {
  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <Navbar />

      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-10 space-y-10">
        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
            06 · About Us · Nexora Forge (CSE 3292)
          </span>
          <h1 className="text-2xl sm:text-4xl font-extrabold text-slate-900">
            Building Road Condition Intelligence for Dhaka
          </h1>
          <p className="text-sm sm:text-base text-slate-600 leading-relaxed max-w-3xl">
            <strong>RoadSense</strong> was created by <strong>Nexora Forge</strong> to help students, daily commuters, rickshaw passengers, and drivers know real road conditions before stepping out—combining 5-color live mapping, verified road history, and weather-aware risk alerts around Northern University Bangladesh (Kawla) and across Dhaka.
          </p>
        </section>

        <section className="space-y-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Nexora Forge Team
            </span>
            <h2 className="text-2xl font-extrabold text-slate-900 mt-1">
              Team Biography
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {TEAM_MEMBERS.map((member) => (
              <div
                key={member.name}
                className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row items-center sm:items-start gap-6"
              >
                <div className="w-32 h-32 sm:w-36 sm:h-36 rounded-full overflow-hidden border-2 border-slate-200 shrink-0 bg-slate-100">
                  <img
                    src={member.photo}
                    alt={member.name}
                    className="w-full h-full object-cover object-top"
                  />
                </div>

                <div className="space-y-1.5 text-center sm:text-left">
                  <h3 className="text-lg font-extrabold text-slate-900">
                    {member.name}
                  </h3>
                  <p className="text-xs font-bold text-indigo-600">
                    {member.role}
                  </p>
                  <p className="text-xs sm:text-sm text-slate-600 leading-relaxed pt-1">
                    {member.bio}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </section>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-600">
              Project Vision
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Verified, Guess-Free Street Intelligence
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Every road record prioritizes accuracy and transparency—displaying verified updates, photo evidence, and strict <strong>Unknown</strong> indicators whenever data is unconfirmed.
            </p>
          </div>

          <div className="space-y-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Future Goals
            </span>
            <h3 className="text-xl font-extrabold text-slate-900">
              Scaling Across Greater Dhaka
            </h3>
            <p className="text-sm text-slate-600 leading-relaxed">
              Expanding live corridor coverage beyond Kawla and Ashkona with community confirmation voting, automated road damage image screening, and Dhaka Road Health scoring.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
