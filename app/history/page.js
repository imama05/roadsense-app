'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { fetchRoads, fetchReports } from '@/lib/supabase';

function isVideoUrl(url = '') {
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url);
}

function getReportMedia(report) {
  if (!report) return [];
  if (Array.isArray(report.media_urls) && report.media_urls.length > 0) {
    return report.media_urls;
  }
  if (report.photo_url) {
    return [report.photo_url];
  }
  return [];
}

function getRoadLabel(report) {
  return (
    report?.roads?.name ||
    report?.road_name ||
    report?.description ||
    'Road Update'
  );
}

export default function RoadHistoryPage() {
  const [roads, setRoads] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('all');
  const [customRoadQuery, setCustomRoadQuery] = useState('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function load() {
      setLoading(true);
      const [roadList, reportList] = await Promise.all([
        fetchRoads(),
        fetchReports(),
      ]);
      if (Array.isArray(roadList)) setRoads(roadList);
      if (Array.isArray(reportList)) setReports(reportList);
      setLoading(false);
    }
    load();
  }, []);

  const filteredReports = useMemo(() => {
    const query = customRoadQuery.trim().toLowerCase();

    const base = reports.filter((r) => {
      const matchesDropdown =
        selectedRoadId === 'all' || String(r.road_id) === String(selectedRoadId);

      if (!matchesDropdown) return false;
      if (!query) return true;

      const roadName = (r.roads?.name || '').toLowerCase();
      const roadArea = (r.roads?.area || '').toLowerCase();
      const roadCode = (r.roads?.road_code || '').toLowerCase();
      const desc = (r.description || '').toLowerCase();
      const hazard = (r.hazard_type || '').toLowerCase();

      return (
        roadName.includes(query) ||
        roadArea.includes(query) ||
        roadCode.includes(query) ||
        desc.includes(query) ||
        hazard.includes(query)
      );
    });

    return [...base].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [reports, selectedRoadId, customRoadQuery]);

  // Auto Before/After: latest update is AFTER, previous update is BEFORE
  const beforeAfterList = useMemo(() => {
    const groups = new Map();

    // filteredReports is already sorted newest first (desc)
    for (const item of filteredReports) {
      const key = item.road_id || item.roads?.name || 'general';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const comparisons = [];
    for (const [, list] of groups.entries()) {
      if (list.length < 2) continue;

      const latestAfter = list[0];
      const previousBefore = list[1];

      comparisons.push({
        roadName:
          latestAfter.roads?.name ||
          previousBefore.roads?.name ||
          customRoadQuery.trim() ||
          'Road Corridor',
        before: previousBefore,
        after: latestAfter,
        beforeMedia: getReportMedia(previousBefore),
        afterMedia: getReportMedia(latestAfter),
      });
    }

    return comparisons;
  }, [filteredReports, customRoadQuery]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Historical Timeline & Evidence
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Road History & Before / After
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                রিসেন্ট আপডেট থাকবে After-এ এবং তার আগের আপডেট থাকবে Before-এ। যেকোনো রোড সিলেক্ট বা কাস্টম নাম লিখে ফিল্টার করুন।
              </p>
            </div>

            <Link
              href="/report"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition"
            >
              + New Report
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={selectedRoadId}
              onChange={(e) => setSelectedRoadId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
            >
              <option value="all">All Roads</option>
              {roads.map((r, idx) => (
                <option key={r.id || idx} value={r.id}>
                  {r.road_code ? `${r.road_code} — ` : ''}
                  {r.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={customRoadQuery}
              onChange={(e) => setCustomRoadQuery(e.target.value)}
              placeholder="কাস্টম রোড বা এলাকার নাম লিখুন..."
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900"
            />
          </div>
        </div>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Timeline Events ({filteredReports.length})
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading road history...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-sm text-slate-500">
              {customRoadQuery.trim()
                ? `"${customRoadQuery.trim()}" এর জন্য কোনো রিপোর্ট পাওয়া যায়নি।`
                : 'No history records found.'}
            </p>
          ) : (
            <div className="space-y-3">
              {filteredReports.map((rep, idx) => (
                <div
                  key={rep.id || idx}
                  className="rounded-2xl border border-slate-200 p-4 flex items-start gap-4"
                >
                  <div className="w-7 h-7 rounded-full bg-indigo-600 text-white text-xs font-extrabold flex items-center justify-center shrink-0">
                    {idx + 1}
                  </div>
                  <div className="space-y-1">
                    <div className="text-xs font-bold text-slate-500">
                      {rep.created_at
                        ? new Date(rep.created_at).toLocaleString()
                        : 'Recorded Update'}{' '}
                      · <span className="uppercase text-indigo-600">{rep.hazard_type}</span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {getRoadLabel(rep)}
                    </div>
                    {rep.description && (
                      <p className="text-xs text-slate-600">{rep.description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
              Real Evidence Comparison
            </span>
            <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
              Before & After Photos & Videos ({beforeAfterList.length})
            </h2>
          </div>

          {beforeAfterList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              একই রোডের অন্তত দুটি আপডেট থাকলে রিসেন্টটা After আর আগেরটা Before হিসেবে এখানে দেখাবে।
            </div>
          ) : (
            <div className="space-y-5">
              {beforeAfterList.map((pair, idx) => (
                <div
                  key={idx}
                  className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
                >
                  <div className="text-sm font-extrabold text-slate-900">
                    {pair.roadName}
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="rounded-2xl bg-white border border-rose-200 p-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase text-rose-700">
                        Before (Previous) · {pair.before.hazard_type}
                      </div>

                      {pair.beforeMedia.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {pair.beforeMedia.map((url, mIdx) =>
                            isVideoUrl(url) ? (
                              <video
                                key={mIdx}
                                src={url}
                                controls
                                className="w-full h-36 rounded-xl object-cover"
                              />
                            ) : (
                              <img
                                key={mIdx}
                                src={url}
                                alt="Before evidence"
                                className="w-full h-36 rounded-xl object-cover"
                              />
                            )
                          )}
                        </div>
                      )}

                      <p className="text-xs text-slate-700">
                        {pair.before.description || 'Earlier road condition report.'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {pair.before.created_at
                          ? new Date(pair.before.created_at).toLocaleString()
                          : ''}
                      </p>
                    </div>

                    <div className="rounded-2xl bg-white border border-emerald-200 p-4 space-y-2.5">
                      <div className="text-xs font-extrabold uppercase text-emerald-700">
                        After (Recent) · {pair.after.hazard_type}
                      </div>

                      {pair.afterMedia.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {pair.afterMedia.map((url, mIdx) =>
                            isVideoUrl(url) ? (
                              <video
                                key={mIdx}
                                src={url}
                                controls
                                className="w-full h-36 rounded-xl object-cover"
                              />
                            ) : (
                              <img
                                key={mIdx}
                                src={url}
                                alt="After evidence"
                                className="w-full h-36 rounded-xl object-cover"
                              />
                            )
                          )}
                        </div>
                      )}

                      <p className="text-xs text-slate-700">
                        {pair.after.description || 'Latest road condition report.'}
                      </p>
                      <p className="text-[11px] text-slate-400">
                        {pair.after.created_at
                          ? new Date(pair.after.created_at).toLocaleString()
                          : ''}
                      </p>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
