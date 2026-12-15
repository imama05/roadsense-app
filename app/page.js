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
      href: '/history',
    },
    {
      icon: '🌦️',
      title: 'Weather',
      description: 'Stay informed about weather and road risks.',
      color: 'bg-[#EAE5F8]',
      href: '/weather',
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
        .car-drive {
          position: absolute;
          animation: carDrive 10s linear infinite;
          white-space: nowrap;
        }
        .car-face-right {
          display: inline-block;
          transform: scaleX(-1);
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
      `}</style>

      <section className="relative mx-auto grid max-w-7xl items-center gap-8 px-5 pb-12 pt-10 sm:px-8 lg:grid-cols-2 lg:pb-20 lg:pt-14">
        <div className="relative z-10">
          <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#E7DDF5] bg-white/80 px-4 py-2 text-xs font-extrabold text-[#8067BF] shadow-sm">
            <span>🌿</span>
            NEXORA FORGE PRESENTS
          </div>

          <h1 className="max-w-xl text-4xl font-black leading-[1.16] tracking-tight text-[#35443B] sm:text-6xl">
            Every Road Has a Story.
            <span className="mt-2 block text-[#856BCB]">
              Let&apos;s Find a Better Way!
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

          <form
            onSubmit={handleSearch}
            className="mt-8 flex max-w-xl flex-col gap-3 rounded-2xl border border-[#EAE3D9] bg-white p-2 shadow-[0_12px_35px_rgba(85,75,60,0.08)] sm:flex-row"
          >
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
              className="cursor-pointer rounded-xl bg-[#856CC9] px-7 py-3 font-bold text-white transition hover:bg-[#7055B5] hover:shadow-lg"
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

        <div className="relative">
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
              <div className="absolute left-[12%] top-6 text-4xl cloud-float">☁️</div>
              <div className="absolute right-8 top-5 h-12 w-12 rounded-full bg-[#FFE3A3]" />
              <div className="absolute bottom-[92px] left-5 z-10 text-5xl tree-sway">🌳</div>
              <div className="absolute bottom-[90px] right-5 z-10 text-5xl tree-sway">🌴</div>

              <div className="absolute bottom-0 left-[-10%] right-[-10%] z-10 h-[105px] -rotate-2 rounded-t-[35%] border-t-[6px] border-[#E9C77C] bg-[#59665F]">
                <div className="absolute inset-x-0 top-1/2 h-1 -translate-y-1/2 road-lines" />
                <div className="car-drive top-3 text-3xl">
                  <span className="car-face-right">🚗</span>
                </div>
                <div
                  className="car-drive bottom-3 text-3xl"
                  style={{ animationDuration: '13s', animationDelay: '-6s' }}
                >
                  <span className="car-face-right">🛺</span>
                </div>
              </div>
            </div>

            <div className="mt-4 flex items-center justify-between text-xs font-bold text-[#55725F]">
              <span>🚗 Smooth journeys start here</span>
              <span>Made with 💚</span>
            </div>
          </div>
        </div>
      </section>

      <section className="relative bg-white/60 px-5 py-16 sm:px-8">
        <div className="mx-auto max-w-7xl grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {features.map((feature) => (
            <button
              key={feature.title}
              type="button"
              onClick={() => router.push(feature.href)}
              className="group cursor-pointer rounded-[25px] border border-[#EEEAE2] bg-white p-6 text-left shadow-sm transition hover:-translate-y-2"
            >
              <div className={`mb-5 flex h-16 w-16 items-center justify-center rounded-2xl text-3xl ${feature.color}`}>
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
      </section>

      <section id="about" className="bg-[#EAE5F5] px-5 py-14 text-center sm:px-8">
        <div className="mx-auto max-w-3xl">
          <h2 className="text-3xl font-black text-[#35443B]">
            Built by Nexora Forge ✨
          </h2>
          <p className="mt-3 text-sm leading-7 text-[#718077]">
            Know the Road. Choose the Better Way.
          </p>
        </div>
      </section>

      <footer className="bg-[#35443B] px-5 py-8 text-center text-xs text-[#BCC8BD] sm:px-8">
        RoadSense &middot; Nexora Forge. All rights reserved.
      </footer>
    </main>
  );
}

