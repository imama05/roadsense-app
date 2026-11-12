'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

export default function Footer() {
  const [currentYear, setCurrentYear] = useState('2026');

  useEffect(() => {
    setCurrentYear(new Date().getFullYear().toString());
  }, []);

  return (
    <footer className="bg-slate-900 text-slate-300 mt-auto border-t border-slate-800">
      {/* Top Banner / Core Conditions Quick Bar */}
      <div className="border-b border-slate-800/80 bg-slate-950/60 py-4 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-3 text-xs">
          <div className="flex items-center gap-2 text-slate-400">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            <span className="font-semibold text-slate-200">Tracking Active Road Conditions:</span>
          </div>
          <div className="flex flex-wrap gap-2">
            <span className="px-2.5 py-1 rounded-full bg-sky-950/70 text-sky-300 border border-sky-800/60 font-medium">
              💧 Waterlogging
            </span>
            <span className="px-2.5 py-1 rounded-full bg-rose-950/70 text-rose-300 border border-rose-800/60 font-medium">
              🚧 Roadblock
            </span>
            <span className="px-2.5 py-1 rounded-full bg-amber-950/70 text-amber-300 border border-amber-800/60 font-medium">
              ⚠️ Construction
            </span>
            <span className="px-2.5 py-1 rounded-full bg-purple-950/70 text-purple-300 border border-purple-800/60 font-medium">
              🚗 Traffic
            </span>
            <span className="px-2.5 py-1 rounded-full bg-emerald-950/70 text-emerald-300 border border-emerald-800/60 font-medium">
              ✨ Clear
            </span>
          </div>
        </div>
      </div>

      {/* Main Footer Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
          
          {/* Brand & Mission */}
          <div className="md:col-span-2 space-y-4">
            <div className="flex items-center gap-2.5">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-tr from-sky-500 to-indigo-500 flex items-center justify-center text-white font-bold shadow-md shadow-sky-500/20">
                <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2.2">
                  <path strokeLinecap="round" strokeLinejoin="round" d="M9 20l-5.447-2.724A2 2 0 013 15.488V5.512a2 2 0 011.553-1.988L9 2m0 18l6-3m-6 3V2m6 18l5.447-2.724A2 2 0 0021 15.488V5.512a2 2 0 00-1.553-1.988L15 2m0 18V2" />
                </svg>
              </div>
              <div>
                <span className="font-extrabold text-xl tracking-tight text-white">
                  Road<span className="text-sky-400">Sense</span>
                </span>
                <p className="text-xs text-slate-400 font-medium">Real-Time Road Condition Intelligence Platform</p>
              </div>
            </div>

            <p className="text-sm text-slate-400 leading-relaxed max-w-md">
              Empowering commuters, city planners, and emergency responders with crowdsourced
              hazard reporting, live routing updates, and intelligent road condition detection.
            </p>

            {/* Team Nexora Forge Credit Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gradient-to-r from-indigo-950/80 to-purple-950/80 border border-indigo-700/50 text-indigo-300 text-xs font-semibold">
              <span className="flex h-2 w-2 rounded-full bg-indigo-400"></span>
              Architected & Built by <span className="text-white font-bold">Team Nexora Forge</span>
            </div>
          </div>

          {/* Platform Navigation */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
              Platform Navigation
            </h3>
            <ul className="space-y-2.5 text-sm">
              <li>
                <Link href="/" className="hover:text-sky-400 transition-colors">
                  Home Landing
                </Link>
              </li>
              <li>
                <Link href="/map" className="hover:text-sky-400 transition-colors">
                  Live Incident Map
                </Link>
              </li>
              <li>
                <Link href="/report" className="hover:text-sky-400 transition-colors">
                  Submit Condition Report
                </Link>
              </li>
              <li>
                <Link href="/dashboard" className="hover:text-sky-400 transition-colors">
                  Intelligence Analytics
                </Link>
              </li>
              <li>
                <Link href="/about" className="hover:text-sky-400 transition-colors">
                  About & Team Nexora Forge
                </Link>
              </li>
            </ul>
          </div>

          {/* System & Architecture */}
          <div>
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-200 mb-4">
              Intelligence Stack
            </h3>
            <ul className="space-y-2.5 text-xs text-slate-400">
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-sky-400"></span>
                Next.js App Router (React)
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-teal-400"></span>
                Tailwind CSS
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                PostgreSQL & Supabase Ready
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-purple-400"></span>
                Crowdsource Incident Verification
              </li>
              <li className="flex items-center gap-2">
                <span className="w-1.5 h-1.5 rounded-full bg-amber-400"></span>
                Geolocation & Hazard Alerts
              </li>
            </ul>
          </div>

        </div>

        {/* Bottom Credits */}
        <div className="mt-10 pt-6 border-t border-slate-800 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <p>
            © {currentYear} RoadSense. An initiative by{' '}
            <span className="font-semibold text-slate-300">Team Nexora Forge</span> (2 Members).
          </p>
          <p className="flex items-center gap-1.5">
            Crafted for real-time safety, efficiency, and smart mobility.
          </p>
        </div>
      </div>
    </footer>
  );
}
