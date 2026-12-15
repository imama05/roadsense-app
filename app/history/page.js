'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  fetchRoads,
  fetchReports,
  supabaseConfig,
} from '@/lib/supabase';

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

async function patchReportInSupabase(reportId, updates) {
  const { supabaseUrl, supabaseAnonKey } = supabaseConfig;
  const res = await fetch(`${supabaseUrl}/rest/v1/hazard_reports?id=eq.${reportId}`, {
    method: 'PATCH',
    headers: {
      apikey: supabaseAnonKey,
      Authorization: 'Bearer ' + supabaseAnonKey,
      'Content-Type': 'application/json',
      Prefer: 'return=representation',
    },
    body: JSON.stringify(updates),
  });
  if (!res.ok) {
    const errText = await res.text();
    throw new Error(errText || 'Failed to update report');
  }
  return await res.json();
}

export default function RoadHistoryPage() {
  const [roads, setRoads] = useState([]);
  const [reports, setReports] = useState([]);
  const [mode, setMode] = useState('Custom');
  const [customRoadName, setCustomRoadName] = useState('');
  const [customOverrides, setCustomOverrides] = useState({});
  const [loading, setLoading] = useState(true);

  const [editingPairKey, setEditingPairKey] = useState(null);
  const [editRoadTitle, setEditRoadTitle] = useState('');
  const [editBeforeHazard, setEditBeforeHazard] = useState('');
  const [editBeforeNote, setEditBeforeNote] = useState('');
  const [editAfterHazard, setEditAfterHazard] = useState('');
  const [editAfterNote, setEditAfterNote] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  async function loadAll() {
    setLoading(true);
    const [roadList, reportList] = await Promise.all([
      fetchRoads(),
      fetchReports(),
    ]);
    if (Array.isArray(roadList)) setRoads(roadList);
    if (Array.isArray(reportList)) setReports(reportList);
    setLoading(false);
  }

  useEffect(() => {
    loadAll();
  }, []);

  const enrichedReports = useMemo(() => {
    return reports.map((r) => {
      const ov = customOverrides[r.id] || {};
      return {
        ...r,
        _roadTitle: ov.roadTitle ?? r.roads?.name ?? 'Road Corridor',
        _hazardType: ov.hazardType ?? r.hazard_type ?? 'damaged',
        _description: ov.description ?? r.description ?? '',
      };
    });
  }, [reports, customOverrides]);

  const filteredReports = useMemo(() => {
    const q = customRoadName.trim().toLowerCase();

    const base = enrichedReports.filter((r) => {
      if (mode !== 'Custom' && String(r.road_id) !== String(mode)) {
        return false;
      }
      if (!q) return true;
      const title = (r._roadTitle || '').toLowerCase();
      const area = (r.roads?.area || '').toLowerCase();
      const desc = (r._description || '').toLowerCase();
      return title.includes(q) || area.includes(q) || desc.includes(q);
    });

    return [...base].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [enrichedReports, mode, customRoadName]);

  const beforeAfterList = useMemo(() => {
    const groups = new Map();

    for (const item of filteredReports) {
      const key = item.road_id || item._roadTitle || 'general';
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const pairs = [];
    for (const [key, list] of groups.entries()) {
      if (list.length < 2) continue;

      const latestAfter = list[0];
      const previousBefore = list[1];

      pairs.push({
        key: String(key),
        roadTitle: latestAfter._roadTitle || previousBefore._roadTitle || 'Road Corridor',
        before: previousBefore,
        after: latestAfter,
        beforeMedia: getReportMedia(previousBefore),
        afterMedia: getReportMedia(latestAfter),
      });
    }

    return pairs;
  }, [filteredReports]);

  function startEditing(pair) {
    setEditingPairKey(pair.key);
    setEditRoadTitle(pair.roadTitle);
    setEditBeforeHazard(pair.before._hazardType || '');
    setEditBeforeNote(pair.before._description || '');
    setEditAfterHazard(pair.after._hazardType || '');
    setEditAfterNote(pair.after._description || '');
  }

  async function saveEdit(pair) {
    setSavingEdit(true);
    try {
      const nextOverrides = { ...customOverrides };

      if (pair.before?.id) {
        nextOverrides[pair.before.id] = {
          ...(nextOverrides[pair.before.id] || {}),
          roadTitle: editRoadTitle,
          hazardType: editBeforeHazard,
          description: editBeforeNote,
        };
        await patchReportInSupabase(pair.before.id, {
          hazard_type: editBeforeHazard,
          description: editBeforeNote,
        });
      }

      if (pair.after?.id) {
        nextOverrides[pair.after.id] = {
          ...(nextOverrides[pair.after.id] || {}),
          roadTitle: editRoadTitle,
          hazardType: editAfterHazard,
          description: editAfterNote,
        };
        await patchReportInSupabase(pair.after.id, {
          hazard_type: editAfterHazard,
          description: editAfterNote,
        });
      }

      setCustomOverrides(nextOverrides);
      setEditingPairKey(null);
      await loadAll();
    } catch (e) {
      alert('Edit save failed: ' + (e.message || 'Unknown error'));
    } finally {
      setSavingEdit(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              Road History
            </h1>

            <Link
              href="/report"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-rose-600 hover:bg-rose-700 text-white transition"
            >
              + New Report
            </Link>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-bold text-slate-800"
            >
              <option value="Custom">Custom</option>
              {roads.map((r, idx) => (
                <option key={r.id || idx} value={r.id}>
                  {r.name}
                </option>
              ))}
            </select>

            <input
              type="text"
              value={customRoadName}
              onChange={(e) => setCustomRoadName(e.target.value)}
              placeholder="Custom"
              className="sm:col-span-2 rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-xs font-medium text-slate-900"
            />
          </div>
        </div>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Timeline Events ({filteredReports.length})
          </h2>

          {loading ? (
            <p className="text-sm text-slate-500">Loading...</p>
          ) : filteredReports.length === 0 ? (
            <p className="text-sm text-slate-500">No records found.</p>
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
                      {rep.created_at ? new Date(rep.created_at).toLocaleString() : ''}{' '}
                      · <span className="uppercase text-indigo-600">{rep._hazardType}</span>
                    </div>
                    <div className="text-sm font-extrabold text-slate-900">
                      {rep._roadTitle}
                    </div>
                    {rep._description && (
                      <p className="text-xs text-slate-600">{rep._description}</p>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Before & After Photos & Videos ({beforeAfterList.length})
          </h2>

          {beforeAfterList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No Before & After pair yet.
            </div>
          ) : (
            <div className="space-y-5">
              {beforeAfterList.map((pair) => {
                const isEditing = editingPairKey === pair.key;

                return (
                  <div
                    key={pair.key}
                    className="rounded-2xl border border-slate-200 p-4 space-y-4 bg-slate-50/40"
                  >
                    <div className="flex items-center justify-between gap-3">
                      {isEditing ? (
                        <input
                          type="text"
                          value={editRoadTitle}
                          onChange={(e) => setEditRoadTitle(e.target.value)}
                          className="w-full max-w-md rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-sm font-bold text-slate-900"
                        />
                      ) : (
                        <div className="text-sm font-extrabold text-slate-900">
                          {pair.roadTitle}
                        </div>
                      )}

                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => startEditing(pair)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          Edit
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => saveEdit(pair)}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                          >
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingPairKey(null)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-white border border-rose-200 p-4 space-y-2.5">
                        <div className="text-xs font-extrabold uppercase text-rose-700">
                          Before · {isEditing ? editBeforeHazard : pair.before._hazardType}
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
                                  alt="Before"
                                  className="w-full h-36 rounded-xl object-cover"
                                />
                              )
                            )}
                          </div>
                        )}

                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <input
                              type="text"
                              value={editBeforeHazard}
                              onChange={(e) => setEditBeforeHazard(e.target.value)}
                              placeholder="Before condition"
                              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                            />
                            <textarea
                              rows={2}
                              value={editBeforeNote}
                              onChange={(e) => setEditBeforeNote(e.target.value)}
                              placeholder="Before note"
                              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                            />
                          </div>
                        ) : (
                          <p className="text-xs text-slate-700">
                            {pair.before._description || ''}
                          </p>
                        )}
                      </div>

                      <div className="rounded-2xl bg-white border border-emerald-200 p-4 space-y-2.5">
                        <div className="text-xs font-extrabold uppercase text-emerald-700">
                          After · {isEditing ? editAfterHazard : pair.after._hazardType}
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
                                  alt="After"
                                  className="w-full h-36 rounded-xl object-cover"
                                />
                              )
                            )}
                          </div>
                        )}

                        {isEditing ? (
                          <div className="space-y-2 pt-1">
                            <input
                              type="text"
                              value={editAfterHazard}
                              onChange={(e) => setEditAfterHazard(e.target.value)}
                              placeholder="After condition"
                              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                            />
                            <textarea
                              rows={2}
                              value={editAfterNote}
                              onChange={(e) => setEditAfterNote(e.target.value)}
                              placeholder="After note"
                              className="w-full rounded-xl border border-slate-300 px-3 py-1.5 text-xs"
                            />
                          </div>
                        ) : (
                          <p className="text-xs text-slate-700">
                            {pair.after._description || ''}
                          </p>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
