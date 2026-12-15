'use client';

import { useMemo, useState } from 'react';
import { CONDITION_META, DHAKA_ROADS } from '@/lib/roadData';

const STORY_CARDS = [
  {
    key: 'waterlogged',
    number: '01.',
    title: 'Waterlogged Road',
    badge: 'Waterlogged',
    badgeClass: 'bg-amber-100 text-amber-800 border-amber-200',
    cardClass: 'from-sky-50 to-amber-50/70 border-amber-200',
    description:
      'রাস্তার ওপর পানি জমেছে। কতদিন ধরে এমন অবস্থা, সর্বশেষ রিপোর্ট ও ছবি দেখা যাবে।',
    art: (
      <div className="relative h-32 rounded-2xl bg-gradient-to-b from-sky-200 via-sky-100 to-amber-100 border border-amber-200/80 overflow-hidden flex flex-col justify-between p-3">
        <div className="flex justify-between items-center text-lg">
          <span>☁️</span>
          <span>🌧️</span>
        </div>
        <div className="relative h-12 rounded-xl bg-slate-700 overflow-hidden flex items-end">
          <div className="w-full h-7 bg-sky-400/75 flex items-center justify-around text-sm">
            <span>〰️</span>
            <span>💧</span>
            <span>🛺</span>
            <span>💦</span>
          </div>
        </div>
      </div>
    ),
  },
  {
    key: 'damaged',
    number: '02.',
    title: 'Damaged Road',
    badge: 'Damaged',
    badgeClass: 'bg-rose-100 text-rose-800 border-rose-200',
    cardClass: 'from-rose-50/80 to-orange-50/60 border-rose-200',
    description:
      'রাস্তার গর্ত, ভাঙা অংশ, সমস্যার সময়কাল এবং মেরামতের আপডেট।',
    art: (
      <div className="relative h-32 rounded-2xl bg-gradient-to-b from-orange-100 to-rose-100 border border-rose-200/80 overflow-hidden flex flex-col justify-between p-3">
        <div className="flex justify-between items-center text-lg">
          <span>⚠️</span>
          <span>🪨</span>
        </div>
        <div className="h-12 rounded-xl bg-slate-700 flex items-center justify-around px-3">
          <span className="px-2 py-0.5 rounded-full bg-slate-900 text-[10px] font-bold text-rose-200 border border-rose-400">
            Pothole
          </span>
          <span className="text-xl">🚗💨</span>
          <span className="px-2 py-0.5 rounded-full bg-slate-900 text-[10px] font-bold text-rose-200 border border-rose-400">
            Crack
          </span>
        </div>
      </div>
    ),
  },
  {
    key: 'construction',
    number: '03.',
    title: 'Under Construction',
    badge: 'In Progress',
    badgeClass: 'bg-orange-100 text-orange-800 border-orange-200',
    cardClass: 'from-amber-50 to-orange-100/70 border-orange-200',
    description:
      'কাজ কখন শুরু হয়েছে, বর্তমানে কতটুকু কাজ হয়েছে এবং সর্বশেষ আপডেট।',
    art: (
      <div className="relative h-32 rounded-2xl bg-gradient-to-b from-amber-100 to-yellow-50 border border-orange-200/80 overflow-hidden flex flex-col justify-between p-3">
        <div className="flex justify-between items-center text-lg">
          <span>🏗️</span>
          <span>👷</span>
        </div>
        <div className="h-12 rounded-xl bg-slate-700 flex items-center justify-around px-3 text-xl">
          <span>🚧</span>
          <span>🚜</span>
          <span>🚧</span>
        </div>
      </div>
    ),
  },
  {
    key: 'good',
    number: '04.',
    title: 'Recovered Road',
    badge: 'Good Condition',
    badgeClass: 'bg-emerald-100 text-emerald-800 border-emerald-200',
    cardClass: 'from-emerald-50 to-teal-50/70 border-emerald-200',
    description:
      'আগের সমস্যা সমাধান হয়েছে, এখন রাস্তা ভালো অবস্থায় আছে।',
    art: (
      <div className="relative h-32 rounded-2xl bg-gradient-to-b from-sky-100 to-emerald-100 border border-emerald-200/80 overflow-hidden flex flex-col justify-between p-3">
        <div className="flex justify-between items-center text-lg">
          <span>🌳</span>
          <span>☀️</span>
          <span>🌳</span>
        </div>
        <div className="h-12 rounded-xl bg-slate-700 flex items-center justify-around px-4 text-xl">
          <span>🚗</span>
          <span className="text-[11px] font-extrabold text-emerald-200">
            SMOOTH LANE
          </span>
          <span>🛺</span>
        </div>
      </div>
    ),
  },
];

const ROAD_STORIES = [
  {
    id: 'ashkona-road',
    roadName: 'Ashkona Road — History',
    area: 'Ashkona & Hajj Camp Link, Dhaka',
    category: 'waterlogged',
    statusLabel: 'Waterlogged',
    firstReported: '12 December',
    lastUpdated: '15 December',
    timeline: [
      { date: '12 December', note: 'Waterlogging reported' },
      { date: '13 December', note: 'Additional photo submitted' },
      { date: '15 December', note: 'Latest condition verified' },
    ],
    realPhoto: null,
    beforeNote: 'Heavy rainwater & drainage overflow on low stretch',
    afterNote: 'Drainage cleared & water receding on elevated lane',
    transformation: {
      previous: { stage: 'Waterlogged', detail: 'Standing water after rain' },
      during: { stage: 'Repairing', detail: 'Drainage & silt clearing active' },
      current: { stage: 'Clear', detail: 'Passable with minor caution' },
    },
  },
  {
    id: 'nub-kawla-corridor',
    roadName: 'NUB Permanent Campus & Kawla Corridor',
    area: 'Kawla, Opposite Kawla Jame Masjid, Dhaka',
    category: 'good',
    statusLabel: 'Good Condition',
    firstReported: '05 December',
    lastUpdated: '15 December',
    timeline: [
      { date: '05 December', note: 'Surface patch & lane marking reviewed' },
      { date: '10 December', note: 'Commuter movement verified smooth' },
      { date: '15 December', note: 'Latest condition verified' },
    ],
    realPhoto: null,
    beforeNote: 'Minor edge wear near campus approach',
    afterNote: 'Smooth surface for walking, rickshaw & car',
    transformation: {
      previous: { stage: 'Damaged', detail: 'Worn asphalt edge' },
      during: { stage: 'Repairing', detail: 'Resurfacing & edge leveling' },
      current: { stage: 'Clear', detail: 'Smooth & active corridor' },
    },
  },
  {
    id: 'kawla-bazar-approach',
    roadName: 'Kawla Bazar – Railway Crossing Approach',
    area: 'Kawla Bazar, Dhaka',
    category: 'construction',
    statusLabel: 'In Progress',
    firstReported: '08 December',
    lastUpdated: '14 December',
    timeline: [
      { date: '08 December', note: 'Road widening & drain work started' },
      { date: '11 December', note: 'Barricades & diversion signage placed' },
      { date: '14 December', note: 'Latest work progress verified' },
    ],
    realPhoto: null,
    beforeNote: 'Broken edges & narrow bottleneck near crossing',
    afterNote: 'Wider lane & side drain under active construction',
    transformation: {
      previous: { stage: 'Damaged', detail: 'Broken road edge & potholes' },
      during: { stage: 'Repairing', detail: 'Construction & lane diversion' },
      current: { stage: 'Clear', detail: 'Marked diversion lane open' },
    },
  },
];

export default function RoadHistoryPage() {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeStoryId, setActiveStoryId] = useState(ROAD_STORIES[0].id);
  const [expandedStory, setExpandedStory] = useState(true);

  const visibleStories = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return ROAD_STORIES.filter((story) => {
      const matchesCat =
        selectedCategory === 'all' || story.category === selectedCategory;
      const matchesQuery =
        !q ||
        story.roadName.toLowerCase().includes(q) ||
        story.area.toLowerCase().includes(q) ||
        story.statusLabel.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [selectedCategory, searchQuery]);

  const activeStory =
    visibleStories.find((s) => s.id === activeStoryId) ||
    visibleStories[0] ||
    ROAD_STORIES[0];

  const handleCardSelect = (catKey) => {
    setSelectedCategory((prev) => (prev === catKey ? 'all' : catKey));
    const match = ROAD_STORIES.find((s) => s.category === catKey);
    if (match) {
      setActiveStoryId(match.id);
      setExpandedStory(true);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-[#FFF9F4] via-[#F7F5FF] to-[#F2FBF7] text-slate-900">
      <main className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Title & Intro */}
        <section className="bg-white/95 rounded-[28px] p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-2">
          <span className="text-xs font-extrabold uppercase tracking-wider text-violet-600">
            03 · Interactive Road Storybook
          </span>
          <h1 className="text-3xl sm:text-4xl font-black text-slate-900">
            Road Stories &amp; History
          </h1>
          <p className="text-sm sm:text-base font-medium text-slate-600">
            Every road has a past. Discover how it changes over time.
          </p>
        </section>

        {/* 4 Large Cartoon-Style Condition Cards */}
        <section className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {STORY_CARDS.map((card) => {
            const isSelected = selectedCategory === card.key;
            return (
              <button
                key={card.key}
                type="button"
                onClick={() => handleCardSelect(card.key)}
                className={`text-left rounded-3xl p-4 bg-gradient-to-b ${card.cardClass} border transition cursor-pointer flex flex-col justify-between gap-3 ${
                  isSelected
                    ? 'ring-2 ring-violet-500 shadow-md'
                    : 'hover:shadow-sm'
                }`}
              >
                <div className="space-y-3">
                  {card.art}
                  <div className="flex items-center justify-between gap-2">
                    <h2 className="text-base font-extrabold text-slate-900">
                      {card.number} {card.title}
                    </h2>
                  </div>
                  <span
                    className={`inline-block px-2.5 py-0.5 rounded-full text-[11px] font-extrabold border ${card.badgeClass}`}
                  >
                    {card.badge}
                  </span>
                </div>
                <p className="text-xs text-slate-700 leading-relaxed">
                  {card.description}
                </p>
              </button>
            );
          })}
        </section>

        {/* Search Road History */}
        <section className="bg-white/95 rounded-3xl p-5 border border-slate-200/80 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500 mr-1">
              Search Road History:
            </span>
            {visibleStories.map((story) => (
              <button
                key={story.id}
                type="button"
                onClick={() => {
                  setActiveStoryId(story.id);
                  setExpandedStory(true);
                }}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition cursor-pointer ${
                  activeStory.id === story.id
                    ? 'bg-violet-600 text-white border-violet-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                }`}
              >
                {story.roadName.replace(' — History', '')}
              </button>
            ))}
          </div>

          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search road or area (e.g., Ashkona, Kawla)..."
            className="w-full sm:w-72 px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-semibold text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-violet-400"
          />
        </section>

        {/* Recent Road History Timeline (Expandable on Click) */}
        <section className="bg-white/95 rounded-[28px] p-6 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-100 pb-4">
            <div>
              <span className="text-[11px] font-extrabold uppercase tracking-wider text-violet-600">
                Recent Road History Timeline
              </span>
              <h2 className="text-2xl font-black text-slate-900 mt-0.5">
                {activeStory.roadName}
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">{activeStory.area}</p>
            </div>

            <div className="flex items-center gap-2">
              <span className="px-3 py-1 rounded-full text-xs font-extrabold bg-amber-100 text-amber-900 border border-amber-200">
                {activeStory.statusLabel}
              </span>
              <button
                type="button"
                onClick={() => setExpandedStory((prev) => !prev)}
                className="px-3 py-1 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition cursor-pointer"
              >
                {expandedStory ? 'Collapse' : 'Expand'}
              </button>
            </div>
          </div>

          {expandedStory && (
            <div className="space-y-5">
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-sm">
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">First Reported</p>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {activeStory.firstReported || 'Unknown'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Last Updated</p>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {activeStory.lastUpdated || 'Unknown'}
                  </p>
                </div>
                <div className="p-4 rounded-2xl bg-slate-50 border border-slate-100">
                  <p className="text-xs text-slate-500">Verified Real Photo</p>
                  <p className="font-extrabold text-slate-900 mt-1">
                    {activeStory.realPhoto || 'Unknown'}
                  </p>
                </div>
              </div>

              <div className="space-y-2.5">
                <h3 className="text-sm font-extrabold text-slate-900">
                  Condition Timeline
                </h3>
                <div className="space-y-2">
                  {activeStory.timeline.map((item, idx) => (
                    <div
                      key={item.date + idx}
                      className="flex items-start gap-3 p-3.5 rounded-2xl bg-slate-50/90 border border-slate-100"
                    >
                      <span className="w-6 h-6 rounded-full bg-violet-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                        {idx + 1}
                      </span>
                      <div>
                        <p className="text-xs font-extrabold text-slate-900">
                          {item.date}
                        </p>
                        <p className="text-xs text-slate-600 mt-0.5">
                          {item.note}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          )}
        </section>

        {/* Before & After Photos */}
        <section className="bg-white/95 rounded-[28px] p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
              Real Evidence Comparison
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">
              Before &amp; After Photos
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="rounded-2xl border border-rose-200 bg-rose-50/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-rose-500 text-white">
                  Before
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Photo: {activeStory.realPhoto || 'Unknown'}
                </span>
              </div>
              <div className="h-36 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-4">
                <p className="text-xs font-extrabold text-slate-700">
                  {activeStory.realPhoto || 'Unknown'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {activeStory.beforeNote}
                </p>
              </div>
            </div>

            <div className="rounded-2xl border border-emerald-200 bg-emerald-50/50 p-4 space-y-2">
              <div className="flex items-center justify-between">
                <span className="px-2.5 py-0.5 rounded-full text-xs font-extrabold bg-emerald-600 text-white">
                  After
                </span>
                <span className="text-xs font-bold text-slate-500">
                  Photo: {activeStory.realPhoto || 'Unknown'}
                </span>
              </div>
              <div className="h-36 rounded-xl bg-slate-100 border border-dashed border-slate-300 flex flex-col items-center justify-center text-center p-4">
                <p className="text-xs font-extrabold text-slate-700">
                  {activeStory.realPhoto || 'Unknown'}
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  {activeStory.afterNote}
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* Road Transformation Section */}
        <section className="bg-white/95 rounded-[28px] p-6 border border-slate-200/80 shadow-xs space-y-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Evolution Over Time
            </span>
            <h2 className="text-xl font-black text-slate-900 mt-0.5">
              Road Transformation
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1">
              <span className="text-[11px] font-extrabold uppercase text-amber-800">
                Previous
              </span>
              <p className="text-base font-black text-slate-900">
                {activeStory.transformation.previous.stage}
              </p>
              <p className="text-xs text-slate-600">
                {activeStory.transformation.previous.detail}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-orange-50/80 border border-orange-200 space-y-1">
              <span className="text-[11px] font-extrabold uppercase text-orange-800">
                During
              </span>
              <p className="text-base font-black text-slate-900">
                {activeStory.transformation.during.stage}
              </p>
              <p className="text-xs text-slate-600">
                {activeStory.transformation.during.detail}
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
              <span className="text-[11px] font-extrabold uppercase text-emerald-800">
                Current
              </span>
              <p className="text-base font-black text-slate-900">
                {activeStory.transformation.current.stage}
              </p>
              <p className="text-xs text-slate-600">
                {activeStory.transformation.current.detail}
              </p>
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}
