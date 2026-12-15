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

export default function RoadHistoryPage() {
  const [roads, setRoads] = useState([]);
  const [reports, setReports] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('all');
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
    const base =
      selectedRoadId === 'all'
        ? reports
        : reports.filter((r) => String(r.road_id) === String(selectedRoadId));

    return [...base].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [reports, selectedRoadId]);

  const beforeAfterList = useMemo(() => {
    const groups = new Map();

    const sortedAsc = [...filteredReports].sort(
      (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
    );

    for (const item of sortedAsc) {
      const key = item.road_id || item.roads?.name || 'general';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const comparisons = [];
    for (const [, list] of groups.entries()) {
      if (list.length < 2) continue;

      const earliest = list[0];
      const latest = list[list.length - 1];
      const beforeMedia = getReportMedia(earliest);
      const afterMedia = getReportMedia(latest);

      const hasStatusChange = earliest.hazard_type !== latest.hazard_type;
      const hasEnoughData = list.length >= 2 && (hasStatusChange || list.length >= 3);

      if (hasEnoughData) {
        comparisons.push({
          roadName: latest.roads?.name || earliest.roads?.name || 'Road Corridor',
          before: earliest,
          after: latest,
          beforeMedia,
          afterMedia,
        });
      }
    }

    return comparisons;
  }, [filteredReports]);

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs flex flex-wrap items-center justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Historical Timeline & Evidence
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Road History & Before / After
            </h1>
            <p className="text-sm text-slate-600 mt-1">
              যথেষ্ট রিপোর্ট ও ছবি/ভিডিও থাকলে প্রতিটি রাস্তার Before ও After তুলনা এখানে দেখাবে।
            </p>
          </div>

          <div className="flex items-center gap-3">
            <select
              value={selectedRoadId}
              onChange={(e) => setSelectedRoadId(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2 text-xs font-bold text-slate-800"
            >
              <option value="all">All Roads</option>
              {roads.map((r, idx) => (
                <option key={r.id || idx} value={r.id}>
                  {r.road_code ? `${r.road_code} — ` : ''}
                  {r.name}
                </option>
              ))}
            </select>

            <Link
              href="/report"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition"
            >
              + New Report
            </Link>
          </div>
        </div>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Timeline Events ({filteredReports.length})
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading road history...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-sm text-slate-500">No history records found for this filter.</p>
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
                      {rep.roads?.name || 'Road Corridor'}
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
              একই রাস্তার জন্য পর্যাপ্ত Before ও After রিপোর্ট জমা পড়লে তুলনা কার্ড এখানে দেখাবে।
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
                        Before · {pair.before.hazard_type}
                      </div>

                      {pair.beforeMedia.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {pair.beforeMedia.slice(0, 2).map((url, mIdx) =>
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
                        After · {pair.after.hazard_type}
                      </div>

                      {pair.afterMedia.length > 0 && (
                        <div className="grid grid-cols-2 gap-2">
                          {pair.afterMedia.slice(0, 2).map((url, mIdx) =>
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
