
'use client';

import { useState } from 'react';
import { useRouter } from 'next/navigation';

export default function HomePage() {
  const router = useRouter();
  const [query, setQuery] = useState('');

  const handleSearch = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    router.push(
      trimmed ? `/map?q=${encodeURIComponent(trimmed)}` : '/map'
    );
  };

  const features = [
    {
      icon: '🗺️',
      title: 'Explore Map',
      description: 'Discover road conditions across Dhaka.',
      color: 'bg-[#E7F1E5]',
      href: '/map',
    },
    {
      icon: '🚧',
      title: 'Road History',
      description: 'Explore previous road conditions and updates.',
      color: 'bg-[#FCEBDD]',
      href: '/map',
    },
    {
      icon: '🌦️',
      title: 'Weather',
      description: 'Stay informed about weather and road risks.',
      color: 'bg-[#EAE5F8]',
      href: '/map',
    },
    {
      icon: '📍',
      title: 'Report an Issue',
      description: 'Help others by sharing road problems.',
      color: 'bg-[#F8E7E7]',
      href: '/report',
    },
  ];

  return (
    <main className="min-h-screen overflow-hidden bg-[#FAF6EE] text-[#35443B]">

      <style jsx global>{`
        @keyframes carDrive {
          from { left: -75px; }
          to { left: calc(100% + 75px); }
        }

        @keyframes roadMove {
          from { background-position: 0 0; }
          to { background-position: -80px 0; }
        }

        @keyframes cloudFloat {
          0%, 100% { transform: translateX(0); }
          50% { transform: translateX(22px); }
        }

        @keyframes treeSway {
          0%, 100% { transform: rotate(-3deg); }
          50% { transform: rotate(3deg); }
        }

        @keyframes stickerFloat {
          0%, 100% { transform: translateY(0) rotate(-5deg); }
          50% { transform: translateY(-13px) rotate(5deg); }
        }

        @keyframes gentleBounce {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-7px); }
        }

        @keyframes fadeUp {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .car-drive {
          position: absolute;
          animation: carDrive 10s linear infinite;
          white-space: nowrap;
        }

        .road-lines {
          background-image: repeating-linear-gradient(
            to right,
            #fff9e9 0px,
            #fff9e9 28px,
            transparent 28px,
            transparent 55px
          );
          animation: roadMove 1.3s linear infinite;
        }

        .cloud-float { animation: cloudFloat 7s ease-in-out infinite; }
        .tree-sway {
          display: inline-block;
          transform-origin: bottom center;
          animation: treeSway 3s ease-in-out infinite;
        }

        .sticker-float { animation: stickerFloat 5s ease-in-out infinite; }
        .gentle-bounce { animation: gentleBounce 4s ease-in-out infinite; }
        .fade-up { animation: fadeUp .8s ease-out both; }

        @media (prefers-reduced-motion: reduce) {
          .car-drive, .road-lines, .cloud-float,
          .tree-sway, .sticker-float, .gentle-bounce,
          .fade-up {
            animation: none !important;
          }
        }
      `}</style>

      {/* NAVIGATION */}
      <nav className="relative z-20 mx-auto flex max-w-7xl items-center justify-between px-5 py-5 sm:px-8">

        <button
          onClick={() => router.push('/')}
          className="flex items-center gap-3"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E8DDF8] shadow-sm">
            <svg viewBox="0 0 48 48" className="h-9 w-9" fill="none">
              <path
                d="M17 43 C17 32 31 28 31 19 C31 12 25 7 25 3"
                stroke="#8165C8"
                strokeWidth="7"
                strokeLinecap="round"
              />
              <path
                d="M17 43 C17 32 31 28 31 19 C31 12 25 7 25 3"
                stroke="#FFFFFF"
                strokeWidth="2"
                strokeDasharray="5 5"
              />
              <circle cx="31" cy="19" r="4" fill="#A7D4B5"/>
            </svg>
          </div>

          <div className="text-left">
            <div className="text-xl font-black tracking-tight text-[#35443B]">
              RoadSense
            </div>
            <div className="text-[9px] font-bold tracking-[2px] text-[#8B78B9]">
              SMART ROAD INTELLIGENCE
            </div>
          </div>
        </button>

        <div className="hidden items-center gap-7 text-sm font-semibold text-[#68756B] md:flex">
          <a href="#" className="text-[#8165C8]">Home</a>
          <a href="/map" className="hover:text-[#8165C8]">Explore Map</a>
          <a href="/map" className="hover:text-[#8165C8]">Road History</a>
          <a href="/report" className="hover:text-[#8165C8]">Report Issue</a>
          <a href="#about" className="hover:text-[#8165C8]">About Us</a>
        </div>

        <button
          onClick={() => router.push('/map')}
          className="rounded-full bg-[#856CC9] px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-1 hover:bg-[#7055B5]"
        >
          Explore →
        </button>
      </nav>

      {/* HERO SECTION */}
      <section className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-12 sm:px-8 lg:grid-cols-2 lg:pb-20 lg:pt-16">

        {/* Floating stickers */}
        <div className="pointer-events-none absolute left-[45%] top-5 hidden text-3xl opacity-80 sm:block sticker-float">
          ☁️
        </div>
        <div className="pointer-events-none absolute left-[48%] top-[65%] hidden text-3xl sm:block sticker-float">
          🚦
        </div>
        <div className="pointer-events-none absolute right-8 top-4 hidden text-3xl sm:block gentle-bounce">
          📍
        </div>

        <div className="relative z-10 fade-up">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E7DDF5] bg-white/80 px-4 py-2 text-xs font-extrabold text-[#8067BF] shadow-sm">
            <span>🌿</span>
            NEXORA FORGE PRESENTS
          </div>

          <h1 className="max-w-xl text-4xl font-black leading-[1.16] tracking-tight text-[#35443B] sm:text-6xl">
            Every Road Has a Story.
            <span className="mt-2 block text-[#856BCB]">
              Let's Find a Better Way!
            </span>
          </h1>

          <p className="mt-6 max-w-lg text-base leading-8 text-[#748077] sm:text-lg">
            Welcome to RoadSense — your friendly companion for exploring road
            conditions, discovering road updates, and making smarter travel
            decisions.
          </p>

          <p className="mt-3 text-sm font-semibold text-[#9B8A72]">
            Know the Road. Choose the Better Way. 💚
          </p>

          <form onSubmit={handleSearch} className="mt-8 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-2 shadow-[0_12px_35px_rgba(85,75,60,0.08)] sm:flex-row">

            <div className="flex min-w-0 flex-1 items-center gap-3 px-3">
              <span className="text-xl">📍</span>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Where would you like to go?"
                className="w-full bg-transparent py-3 text-sm font-medium text-[#35443B] outline-none placeholder:text-[#A8ADA6]"
              />
            </div>

            <button
              type="submit"
              className="rounded-xl bg-[#856CC9] px-7 py-3 font-bold text-white transition hover:bg-[#7055B5] hover:shadow-lg"
            >
              Explore Map →
            </button>
          </form>

          <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold text-[#78867A]">
            <span className="rounded-full bg-[#E8F1E5] px-3 py-2">🌳 Kawla</span>
            <span className="rounded-full bg-[#F5EBDD] px-3 py-2">🛺 Ashkona</span>
            <span className="rounded-full bg-[#EAE5F8] px-3 py-2">🚗 Dhaka</span>
          </div>
        </div>

        {/* CARTOON ROAD SCENE */}
        <div className="relative fade-up">
          <div className="absolute -left-5 top-12 z-10 text-4xl sticker-float">
            🌳
          </div>
          <div className="absolute -right-2 top-20 z-10 text-3xl sticker-float">
            🚧
          </div>
          <div className="absolute -right-4 bottom-12 z-10 text-3xl gentle-bounce">
            💧
          </div>

          <div className="relative overflow-hidden rounded-[32px] border border-white bg-gradient-to-b from-[#BFE2F0] via-[#D9EDDC] to-[#C5DFB9] p-4 shadow-[0_22px_55px_rgba(85,100,80,0.13)] sm:p-6">

            <div className="mb-4 flex items-center justify-between">
              <div>
                <div className="text-sm font-black text-[#405B4C]">
                  RoadSense Street World
                </div>
                <div className="mt-1 text-xs text-[#718879]">
                  A little journey through Dhaka 🌿
                </div>
              </div>
              <span className="rounded-full bg-white/80 px-3 py-1.5 text-[10px] font-extrabold text-[#638A69]">
                🟢 ROAD VIEW
              </span>
            </div>

            <div className="relative h-[285px] overflow-hidden rounded-2xl bg-gradient-to-b from-[#B6DEEF] via-[#D9EEDB] to-[#B6D7A8]">

              {/* Clouds */}
              <div className="absolute left-[12%] top-6 text-4xl cloud-float">☁️</div>
              <div className="absolute right-[15%] top-12 text-3xl cloud-float" style={{ animationDelay: '-3s' }}>☁️</div>

              {/* Sun */}
              <div className="absolute right-8 top-5 h-12 w-12 rounded-full bg-[#FFE3A3] shadow-[0_0_30px_rgba(255,224,160,.5)]" />

              {/* Hills */}
              <div className="absolute -bottom-2 -left-12 h-28 w-64 rounded-[50%] bg-[#A7D0A5]" />
              <div className="absolute -bottom-3 -right-16 h-32 w-72 rounded-[50%] bg-[#96C495]" />

              {/* Trees */}
              <div className="absolute bottom-[92px] left-5 z-10 text-5xl tree-sway">🌳</div>
              <div className="absolute bottom-[90px] right-5 z-10 text-5xl tree-sway" style={{ animationDelay: '-1.5s' }}>🌴</div>
              <div className="absolute bottom-[94px] left-[32%] z-10 text-3xl tree-sway">🌲</div>

              {/* Small house */}
              <div className="absolute bottom-[96px] right-[30%] text-4xl">🏡</div>

              {/* Road */}
              <div className="absolute bottom-0 left-[-10%] right-[-10%] z-10 h-[105px] -rotate-2 rounded-t-[35%] border-t-[6px] border-[#E9C77C] bg-[#59665F]">
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 road-lines" />
                
                {/* Cars */}
                <div className="car-drive top-3 text-3xl">🚗</div>
                <div
                  className="car-drive bottom-3 text-3xl"
                  style={{ animationDuration: '13s', animationDelay: '-6s' }}
                >
                  🛺
                </div>
                <div
                  className="car-drive top-3 text-2xl"
                  style={{ animationDuration: '15s', animationDelay: '-9s' }}
                >
                  🚙
                </div>
              </div>

              {/* Roadside flowers */}
              <div className="absolute bottom-[95px] left-[48%] z-10 text-xl">🌼</div>
              <div className="absolute bottom-[95px] left-[55%] z-10 text-xl">🌷</div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#55725F]">
              <span>🚗 Smooth journeys start here</span>
              <span>Made with 💚</span>
            </div>
          </div>
        </div>
      </section>

      {/* FEATURE SECTION */}
      <section className="relative bg-white/60 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">

          <div className="mb-10 text-center">
            <span className="rounded-full bg-[#EEE8FA] px-4 py-2 text-xs font-extrabold text-[#856CC9]">
              DISCOVER ROADSense
            </span>
            <h2 className="mt-5 text-3xl font-black text-[#35443B] sm:text-4xl">
              Explore Your Road World
            </h2>
            <p className="mx-auto mt-3 max-w-xl text-sm leading-7 text-[#78847B]">
              Everything you need to understand road conditions and make
              better travel decisions, all in one place.
            </p>
          </div>

          <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {features.map((feature, index) => (
              <button
                key={feature.title}
                onClick={() => router.push(feature.href)}
                className="group rounded-[25px] border border-[#EEEAE2] bg-white p-6 text-left shadow-[0_8px_25px_rgba(70,75,60,0.04)] transition duration-300 hover:-translate-y-2 hover:shadow-[0_16px_35px_rgba(85,75,100,0.11)]"
              >
                <div className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${feature.color} transition group-hover:scale-110`}>
                  {feature.icon}
                </div>
                <h3 className="text-lg font-extrabold text-[#35443B]">
                  {feature.title}
                </h3>
                <p className="mt-2 text-sm leading-6 text-[#849087]">
                  {feature.description}
                </p>
                <div className="mt-5 text-sm font-bold text-[#856CC9]">
                  Explore more →
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="pointer-events-none absolute right-8 top-8 hidden text-3xl sticker-float lg:block">
          🚦
        </div>
      </section>

      {/* HOW IT WORKS */}
      <section className="px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl">
          <div className="text-center">
            <span className="rounded-full bg-[#E8F1E5] px-4 py-2 text-xs font-extrabold text-[#62876B]">
              SIMPLE & SMART
            </span>
            <h2 className="mt-5 text-3xl font-black text-[#35443B]">
              How RoadSense Works
            </h2>
            <p className="mt-3 text-sm text-[#78847B]">
              A smarter way to understand the roads around you.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[
              { icon: '🔎', title: 'Search a Road', desc: 'Find a road or location you want to explore.' },
              { icon: '🛣️', title: 'Check Conditions', desc: 'Discover reported road conditions and updates.' },
              { icon: '💚', title: 'Travel Smarter', desc: 'Use available road information to make better decisions.' },
            ].map((item, index) => (
              <div key={item.title} className="relative rounded-3xl bg-white p-7 text-center shadow-sm">
                <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-[#F0EAF9] text-4xl gentle-bounce">
                  {item.icon}
                </div>
                <div className="mt-5 text-xs font-extrabold tracking-widest text-[#A38DCC]">
                  STEP 0{index + 1}
                </div>
                <h3 className="mt-2 text-xl font-black">{item.title}</h3>
                <p className="mt-2 text-sm leading-7 text-[#829087]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ABOUT SECTION */}
      <section id="about" className="relative overflow-hidden bg-[#EAE5F5] px-5 py-16 sm:px-8">
        <div className="pointer-events-none absolute right-8 top-4 text-5xl sticker-float">
          🌳
        </div>
        <div className="mx-auto max-w-4xl text-center">
          <div className="text-4xl">🌿 🛣️ 🚗</div>
          <span className="mt-5 inline-block rounded-full bg-white/80 px-4 py-2 text-xs font-extrabold text-[#856CC9]">
            OUR STORY
          </span>
          <h2 className="mt-5 text-3xl font-black text-[#35443B] sm:text-4xl">
            A Better Journey Begins with Better Information.
          </h2>
          <p className="mx-auto mt-5 max-w-2xl text-sm leading-8 text-[#718077] sm:text-base">
            RoadSense is designed to help people understand road conditions
            through community reports, road information and interactive
            technology. Our goal is to make everyday journeys more informed,
            convenient and smarter.
          </p>
          <div className="mt-7 inline-flex items-center gap-2 rounded-full bg-white px-6 py-3 text-sm font-extrabold text-[#8067BF] shadow-sm">
            Built by Nexora Forge ✨
          </div>
        </div>
      </section>

      {/* FOOTER */}
      <footer className="bg-[#35443B] px-5 py-10 text-white sm:px-8">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-6 sm:flex-row">
          <div className="text-center sm:text-left">
            <div className="text-2xl font-black">RoadSense 🌿</div>
            <p className="mt-2 text-sm text-[#C7D2C8]">
              Know the Road. Choose the Better Way.
            </p>
          </div>

          <div className="flex flex-wrap justify-center gap-5 text-sm font-semibold text-[#D6DED7]">
            <a href="/map" className="hover:text-white">Explore Map</a>
            <a href="/report" className="hover:text-white">Report Issue</a>
            <a href="#about" className="hover:text-white">About Us</a>
          </div>
        </div>

        <div className="mx-auto mt-8 max-w-7xl border-t border-white/15 pt-5 text-center text-xs text-[#BCC8BD]">
          © {new Date().getFullYear()} RoadSense · Nexora Forge. All rights reserved.
        </div>
      </footer>
    </main>
  );
}
