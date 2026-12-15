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

function parseBracketedStreet(description = '') {
  const match = String(description || '').match(/^\s*\[([^\]]+)\]\s*(.*)$/s);
  if (!match) {
    return { bracketStreet: '', cleanNote: String(description || '').trim() };
  }
  return {
    bracketStreet: match[1].trim(),
    cleanNote: match[2].trim(),
  };
}

function formatBracketedDescription(streetName, note) {
  const cleanStreet = String(streetName || '').trim();
  const cleanNote = String(note || '').trim();
  if (cleanStreet && cleanNote) return `[${cleanStreet}] ${cleanNote}`;
  if (cleanStreet) return `[${cleanStreet}]`;
  return cleanNote;
}

function getStreetKey(report) {
  const title = String(report?._roadTitle || '').trim().toLowerCase();
  if (title && title !== 'road corridor') {
    return `street:${title}`;
  }
  if (report?.road_id) {
    return `road:${String(report.road_id).trim().toLowerCase()}`;
  }
  return `single:${report?.id || Math.random()}`;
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
  const [roadQuery, setRoadQuery] = useState('Custom');
  const [customOverrides, setCustomOverrides] = useState({});
  const [loading, setLoading] = useState(true);

  const [editingId, setEditingId] = useState(null);
  const [editRoadTitle, setEditRoadTitle] = useState('');
  const [editBeforeHazard, setEditBeforeHazard] = useState('');
  const [editBeforeNote, setEditBeforeNote] = useState('');
  const [editAfterHazard, setEditAfterHazard] = useState('');
  const [editAfterNote, setEditAfterNote] = useState('');
  const [editSingleHazard, setEditSingleHazard] = useState('');
  const [editSingleNote, setEditSingleNote] = useState('');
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

  const roadSuggestions = useMemo(() => {
    const names = roads.map((r) => r.name).filter(Boolean);
    return ['Custom', ...Array.from(new Set(names))];
  }, [roads]);

  const enrichedReports = useMemo(() => {
    return reports.map((r) => {
      const ov = customOverrides[r.id] || {};
      const parsed = parseBracketedStreet(r.description || '');
      const derivedTitle =
        ov.roadTitle ||
        parsed.bracketStreet ||
        r.roads?.name ||
        'Road Corridor';

      const derivedNote =
        ov.description !== undefined
          ? ov.description
          : parsed.bracketStreet
          ? parsed.cleanNote
          : r.description || '';

      return {
        ...r,
        _roadTitle: derivedTitle,
        _hazardType: ov.hazardType ?? r.hazard_type ?? 'damaged',
        _description: derivedNote,
      };
    });
  }, [reports, customOverrides]);

  const filteredReports = useMemo(() => {
    const raw = roadQuery.trim();
    const q = raw.toLowerCase();

    const base = enrichedReports.filter((r) => {
      if (!q || q === 'custom') return true;
      const title = (r._roadTitle || '').toLowerCase();
      const area = (r.roads?.area || '').toLowerCase();
      const desc = (r._description || '').toLowerCase();
      return title.includes(q) || area.includes(q) || desc.includes(q);
    });

    return [...base].sort(
      (a, b) => new Date(b.created_at || 0) - new Date(a.created_at || 0)
    );
  }, [enrichedReports, roadQuery]);

  const { sameStreetPairs, otherStreetsList } = useMemo(() => {
    const groups = new Map();

    for (const item of filteredReports) {
      const key = getStreetKey(item);
      if (!groups.has(key)) groups.set(key, []);
      groups.get(key).push(item);
    }

    const pairs = [];
    const others = [];

    for (const [key, list] of groups.entries()) {
      if (list.length >= 2) {
        const latestAfter = list[0];
        const previousBefore = list[1];
        pairs.push({
          key: `pair:${key}`,
          roadTitle: latestAfter._roadTitle || previousBefore._roadTitle || 'Road Corridor',
          before: previousBefore,
          after: latestAfter,
          beforeMedia: getReportMedia(previousBefore),
          afterMedia: getReportMedia(latestAfter),
        });
      } else {
        const single = list[0];
        others.push({
          key: `other:${single.id || key}`,
          roadTitle: single._roadTitle || 'Road Corridor',
          report: single,
          media: getReportMedia(single),
        });
      }
    }

    return { sameStreetPairs: pairs, otherStreetsList: others };
  }, [filteredReports]);

  function startEditingPair(pair) {
    setEditingId(pair.key);
    setEditRoadTitle(pair.roadTitle);
    setEditBeforeHazard(pair.before._hazardType || '');
    setEditBeforeNote(pair.before._description || '');
    setEditAfterHazard(pair.after._hazardType || '');
    setEditAfterNote(pair.after._description || '');
  }

  function startEditingSingle(item) {
    setEditingId(item.key);
    setEditRoadTitle(item.roadTitle);
    setEditSingleHazard(item.report._hazardType || '');
    setEditSingleNote(item.report._description || '');
  }

  async function savePairEdit(pair) {
    setSavingEdit(true);
    try {
      const nextOverrides = { ...customOverrides };
      const nextReports = [...reports];

      if (pair.before?.id) {
        const beforeDbDesc = formatBracketedDescription(editRoadTitle, editBeforeNote);
        nextOverrides[pair.before.id] = {
          roadTitle: editRoadTitle,
          hazardType: editBeforeHazard,
          description: editBeforeNote,
        };
        await patchReportInSupabase(pair.before.id, {
          hazard_type: editBeforeHazard,
          description: beforeDbDesc,
        });
        const idx = nextReports.findIndex((r) => r.id === pair.before.id);
        if (idx !== -1) {
          nextReports[idx] = {
            ...nextReports[idx],
            hazard_type: editBeforeHazard,
            description: beforeDbDesc,
          };
        }
      }

      if (pair.after?.id) {
        const afterDbDesc = formatBracketedDescription(editRoadTitle, editAfterNote);
        nextOverrides[pair.after.id] = {
          roadTitle: editRoadTitle,
          hazardType: editAfterHazard,
          description: editAfterNote,
        };
        await patchReportInSupabase(pair.after.id, {
          hazard_type: editAfterHazard,
          description: afterDbDesc,
        });
        const idx = nextReports.findIndex((r) => r.id === pair.after.id);
        if (idx !== -1) {
          nextReports[idx] = {
            ...nextReports[idx],
            hazard_type: editAfterHazard,
            description: afterDbDesc,
          };
        }
      }

      setCustomOverrides(nextOverrides);
      setReports(nextReports);
      setEditingId(null);
    } catch (e) {
      alert('Edit save failed: ' + (e.message || 'Unknown error'));
    } finally {
      setSavingEdit(false);
    }
  }

  async function saveSingleEdit(item) {
    setSavingEdit(true);
    try {
      const nextOverrides = { ...customOverrides };
      const nextReports = [...reports];

      if (item.report?.id) {
        const singleDbDesc = formatBracketedDescription(editRoadTitle, editSingleNote);
        nextOverrides[item.report.id] = {
          roadTitle: editRoadTitle,
          hazardType: editSingleHazard,
          description: editSingleNote,
        };
        await patchReportInSupabase(item.report.id, {
          hazard_type: editSingleHazard,
          description: singleDbDesc,
        });
        const idx = nextReports.findIndex((r) => r.id === item.report.id);
        if (idx !== -1) {
          nextReports[idx] = {
            ...nextReports[idx],
            hazard_type: editSingleHazard,
            description: singleDbDesc,
          };
        }
      }

      setCustomOverrides(nextOverrides);
      setReports(nextReports);
      setEditingId(null);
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

          <div>
            <input
              type="text"
              list="road-history-options"
              value={roadQuery}
              onChange={(e) => setRoadQuery(e.target.value)}
              placeholder="Custom"
              className="w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm font-medium text-slate-900"
            />
            <datalist id="road-history-options">
              {roadSuggestions.map((name, idx) => (
                <option key={idx} value={name} />
              ))}
            </datalist>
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
            Before & After Photos & Videos ({sameStreetPairs.length})
          </h2>

          {sameStreetPairs.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No same-street Before & After pair yet.
            </div>
          ) : (
            <div className="space-y-5">
              {sameStreetPairs.map((pair) => {
                const isEditing = editingId === pair.key;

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
                          onClick={() => startEditingPair(pair)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          Edit
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => savePairEdit(pair)}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                          >
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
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

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
          <h2 className="text-lg font-extrabold text-slate-900">
            Other Streets Updates ({otherStreetsList.length})
          </h2>

          {otherStreetsList.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 p-6 text-center text-sm text-slate-500">
              No single-street updates.
            </div>
          ) : (
            <div className="space-y-4">
              {otherStreetsList.map((item) => {
                const isEditing = editingId === item.key;

                return (
                  <div
                    key={item.key}
                    className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/40"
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
                          {item.roadTitle}
                        </div>
                      )}

                      {!isEditing ? (
                        <button
                          type="button"
                          onClick={() => startEditingSingle(item)}
                          className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-indigo-600 hover:bg-indigo-700 text-white cursor-pointer"
                        >
                          Edit
                        </button>
                      ) : (
                        <div className="flex items-center gap-2">
                          <button
                            type="button"
                            disabled={savingEdit}
                            onClick={() => saveSingleEdit(item)}
                            className="px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-600 hover:bg-emerald-700 text-white cursor-pointer"
                          >
                            {savingEdit ? 'Saving...' : 'Save'}
                          </button>
                          <button
                            type="button"
                            onClick={() => setEditingId(null)}
                            className="px-3 py-1.5 rounded-xl text-xs font-bold bg-slate-200 hover:bg-slate-300 text-slate-800 cursor-pointer"
                          >
                            Cancel
                          </button>
                        </div>
                      )}
                    </div>

                    <div className="text-xs font-extrabold uppercase text-indigo-600">
                      {isEditing ? editSingleHazard : item.report._hazardType}
                    </div>

                    {item.media.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {item.media.map((url, mIdx) =>
                          isVideoUrl(url) ? (
                            <video
                              key={mIdx}
                              src={url}
                              controls
                              className="w-full h-32 rounded-xl object-cover"
                            />
                          ) : (
                            <img
                              key={mIdx}
                              src={url}
                              alt="Street evidence"
                              className="w-full h-32 rounded-xl object-cover"
                            />
                          )
                        )}
                      </div>
                    )}

                    {isEditing ? (
                      <div className="space-y-2">
                        <input
                          type="text"
                          value={editSingleHazard}
                          onChange={(e) => setEditSingleHazard(e.target.value)}
                          placeholder="Condition"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                        <textarea
                          rows={2}
                          value={editSingleNote}
                          onChange={(e) => setEditSingleNote(e.target.value)}
                          placeholder="Note"
                          className="w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 text-xs"
                        />
                      </div>
                    ) : (
                      item.report._description && (
                        <p className="text-xs text-slate-700">
                          {item.report._description}
                        </p>
                      )
                    )}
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
