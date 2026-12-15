'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';

const NAV_ITEMS = [
  { num: '01', label: 'Home', href: '/' },
  { num: '02', label: 'Live Map', href: '/map' },
  { num: '03', label: 'Road History', href: '/history' },
  { num: '04', label: 'Weather', href: '/weather' },
  { num: '05', label: 'Report', href: '/report' },
  { num: '06', label: 'About Us', href: '/about' },
];

export default function Navbar() {
  const pathname = usePathname();

  return (
    <header className="sticky top-0 z-50 bg-white/85 backdrop-blur-md border-b border-slate-200/80">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4">
        <Link href="/" className="flex items-center gap-2.5 shrink-0">
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-600 to-blue-600 text-white flex items-center justify-center font-extrabold shadow-sm">
            RS
          </div>
          <div>
            <span className="font-extrabold text-slate-900 tracking-tight text-base block leading-none">
              RoadSense
            </span>
            <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600">
              Smart Road Intel
            </span>
          </div>
        </Link>

        <nav className="hidden lg:flex items-center gap-1">
          {NAV_ITEMS.map((item) => {
            const active = pathname === item.href;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`px-3 py-1.5 rounded-xl transition flex flex-col items-center ${
                  active
                    ? 'bg-indigo-50 text-indigo-700 font-bold'
                    : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
                }`}
              >
                <span className="text-[9px] font-extrabold tracking-widest opacity-70">
                  {item.num}
                </span>
                <span className="text-xs font-semibold">{item.label}</span>
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <Link
            href="/dashboard"
            className="hidden sm:inline-flex px-3 py-2 rounded-xl text-xs font-bold text-slate-700 bg-slate-100 hover:bg-slate-200 transition"
          >
            Dashboard
          </Link>
          <Link
            href="/report"
            className="px-3.5 py-2 rounded-xl text-xs font-bold text-white bg-rose-600 hover:bg-rose-700 shadow-sm transition"
          >
            + Report Hazard
          </Link>
        </div>
      </div>

      <div className="lg:hidden flex items-center gap-1.5 overflow-x-auto px-4 py-2 border-t border-slate-100 bg-white">
        {NAV_ITEMS.map((item) => {
          const active = pathname === item.href;
          return (
            <Link
              key={item.href}
              href={item.href}
              className={`px-2.5 py-1 rounded-lg text-xs whitespace-nowrap font-semibold ${
                active
                  ? 'bg-indigo-600 text-white'
                  : 'bg-slate-100 text-slate-700'
              }`}
            >
              {item.num} {item.label}
            </Link>
          );
        })}
      </div>
    </header>
  );
}
