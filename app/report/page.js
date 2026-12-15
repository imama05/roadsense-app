'use client';

import { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import {
  fetchRoads,
  fetchReports,
  createHazardReport,
  uploadRoadMediaFiles,
} from '@/lib/supabase';

const CONDITION_OPTIONS = [
  { id: 'damaged', label: 'Damaged / Pothole', icon: '🕳️' },
  { id: 'waterlogged', label: 'Waterlogged / Flood', icon: '🌊' },
  { id: 'construction', label: 'Construction / Digging', icon: '🚧' },
  { id: 'congested', label: 'Heavy Traffic Jam', icon: '🚦' },
  { id: 'clear', label: 'Clear / Normal', icon: '✅' },
];

function isVideoUrl(url = '') {
  return /\.(mp4|webm|ogg|mov|m4v)(\?|$)/i.test(url);
}

export default function ReportPage() {
  const [roads, setRoads] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('');
  const [hazardType, setHazardType] = useState('damaged');
  const [severity, setSeverity] = useState('medium');
  const [reporterName, setReporterName] = useState('');
  const [note, setNote] = useState('');

  const [mediaFiles, setMediaFiles] = useState([]);
  const [mediaPreviews, setMediaPreviews] = useState([]);

  const [reports, setReports] = useState([]);
  const [submitting, setSubmitting] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  async function loadData() {
    const [roadList, reportList] = await Promise.all([
      fetchRoads(),
      fetchReports(),
    ]);

    if (Array.isArray(roadList) && roadList.length > 0) {
      setRoads(roadList);
      setSelectedRoadId((prev) => prev || roadList[0].id);
    }
    if (Array.isArray(reportList)) {
      setReports(reportList);
    }
  }

  useEffect(() => {
    loadData();
  }, []);

  function handleMediaChange(e) {
    const files = Array.from(e.target.files || []);
    setMediaFiles(files);

    const previews = files.map((file) => ({
      url: URL.createObjectURL(file),
      isVideo: file.type.startsWith('video/') || isVideoUrl(file.name),
      name: file.name,
    }));
    setMediaPreviews(previews);
  }

  // Auto Before/After pairs when enough data exists for the same road
  const beforeAfterPairs = useMemo(() => {
    if (!Array.isArray(reports) || reports.length < 2) return [];

    const byRoad = new Map();
    const sortedAsc = [...reports].sort(
      (a, b) => new Date(a.created_at || 0) - new Date(b.created_at || 0)
    );

    for (const rep of sortedAsc) {
      const key = rep.road_id || rep.roads?.name || 'general';
      if (!byRoad.has(key)) byRoad.set(key, []);
      byRoad.get(key).push(rep);
    }

    const pairs = [];
    for (const [, roadReports] of byRoad.entries()) {
      if (roadReports.length < 2) continue;

      const earliest = roadReports[0];
      const latest = roadReports[roadReports.length - 1];

      const hasChangedStatus = earliest.hazard_type !== latest.hazard_type;
      const hasEnoughEvidence = roadReports.length >= 2;

      if (hasEnoughEvidence && (hasChangedStatus || roadReports.length >= 3)) {
        pairs.push({
          roadName: latest.roads?.name || earliest.roads?.name || 'Road Corridor',
          before: earliest,
          after: latest,
        });
      }
    }

    return pairs;
  }, [reports]);

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setSubmitting(true);

    try {
      const uploadedUrls = await uploadRoadMediaFiles(mediaFiles);

      const payload = {
        ...(selectedRoadId ? { road_id: selectedRoadId } : {}),
        hazard_type: hazardType,
        severity,
        reporter_name: reporterName.trim() || 'Anonymous Commuter',
        description: note.trim(),
        source_type: 'user_report',
        ...(uploadedUrls.length > 0
          ? {
              photo_url: uploadedUrls[0],
              media_urls: uploadedUrls,
            }
          : {}),
      };

      const result = await createHazardReport(payload);

      if (result && result.message && !Array.isArray(result)) {
        throw new Error(result.message);
      }

      setStatusMsg(
        uploadedUrls.length > 0
          ? `রিপোর্ট এবং ${uploadedUrls.length}টি মিডিয়া ফাইল সফলভাবে সেভ হয়েছে!`
          : 'রিপোর্ট সফলভাবে ডাটাবেসে সেভ হয়েছে!'
      );
      setReporterName('');
      setNote('');
      setMediaFiles([]);
      setMediaPreviews([]);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'সাবমিট করতে সমস্যা হয়েছে।');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <main className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        <div className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-rose-600">
                Ashkona & Kawla · NUB Campus Pilot
              </span>
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
                Submit Road Incident
              </h1>
              <p className="text-sm text-slate-600 mt-1">
                একাধিক ছবি বা ভিডিওসহ রিপোর্ট সাবমিট করুন; পর্যাপ্ত ডেটা থাকলে অটো Before vs After তৈরি হবে।
              </p>
            </div>

            <Link
              href="/map"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
            >
              ← Back to Live Map
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Select Road / Link Road / Walking Path
              </label>
              <select
                value={selectedRoadId}
                onChange={(e) => setSelectedRoadId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
              >
                {roads.map((r, idx) => (
                  <option key={r.id || idx} value={r.id}>
                    {r.road_code ? `${r.road_code} — ` : ''}
                    {r.name} {r.area ? `(${r.area})` : ''}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-2">
                Select Road Condition Type
              </label>
              <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
                {CONDITION_OPTIONS.map((opt) => (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setHazardType(opt.id)}
                    className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                      hazardType === opt.id
                        ? 'border-indigo-600 bg-indigo-50/70 ring-2 ring-indigo-200'
                        : 'border-slate-200 bg-white hover:bg-slate-50'
                    }`}
                  >
                    <div className="text-lg">{opt.icon}</div>
                    <div className="text-xs font-extrabold text-slate-900 mt-1">
                      {opt.label}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Severity Level
                </label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm font-medium text-slate-900"
                >
                  <option value="low">Low (Minor inconvenience)</option>
                  <option value="medium">Medium (Moderate slowdown)</option>
                  <option value="high">High (Severe blockage / hazard)</option>
                  <option value="critical">Critical (Impassable / emergency)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Your Name / Handle (Optional)
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="e.g. Madiha Imama or Habiba"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Road Photos & Videos (Multiple allowed)
              </label>
              <input
                type="file"
                multiple
                accept="image/*,video/*"
                onChange={handleMediaChange}
                className="block w-full text-xs text-slate-600 file:mr-4 file:py-2 file:px-4 file:rounded-xl file:border-0 file:text-xs file:font-bold file:bg-indigo-50 file:text-indigo-700 hover:file:bg-indigo-100"
              />

              {mediaPreviews.length > 0 && (
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-3">
                  {mediaPreviews.map((item, idx) => (
                    <div
                      key={idx}
                      className="rounded-2xl border border-slate-200 overflow-hidden bg-slate-100"
                    >
                      {item.isVideo ? (
                        <video
                          src={item.url}
                          controls
                          className="w-full h-32 object-cover"
                        />
                      ) : (
                        <img
                          src={item.url}
                          alt={item.name}
                          className="w-full h-32 object-cover"
                        />
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Short Note (Optional)
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Quick note on traffic flow, waterlogging, or walking lane condition..."
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
              />
            </div>

            {errorMsg && (
              <div className="rounded-xl bg-rose-50 border border-rose-200 px-4 py-3 text-xs font-bold text-rose-700">
                {errorMsg}
              </div>
            )}

            {statusMsg && (
              <div className="rounded-xl bg-emerald-50 border border-emerald-200 px-4 py-3 text-xs font-bold text-emerald-700">
                {statusMsg}
              </div>
            )}

            <button
              type="submit"
              disabled={submitting}
              className="px-6 py-3 rounded-xl bg-rose-600 hover:bg-rose-700 disabled:opacity-60 text-white text-sm font-extrabold transition cursor-pointer"
            >
              {submitting ? 'Uploading & Saving...' : 'Submit Report'}
            </button>
          </form>
        </div>

        {beforeAfterPairs.length > 0 && (
          <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-5">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
                Auto Timeline Comparison
              </span>
              <h2 className="text-lg font-extrabold text-slate-900 mt-0.5">
                Before & After Road Comparisons ({beforeAfterPairs.length})
              </h2>
            </div>

            <div className="space-y-5">
              {beforeAfterPairs.map((pair, idx) => {
                const beforeMedia =
                  Array.isArray(pair.before.media_urls) && pair.before.media_urls.length > 0
                    ? pair.before.media_urls[0]
                    : pair.before.photo_url;

                const afterMedia =
                  Array.isArray(pair.after.media_urls) && pair.after.media_urls.length > 0
                    ? pair.after.media_urls[0]
                    : pair.after.photo_url;

                return (
                  <div
                    key={idx}
                    className="rounded-2xl border border-slate-200 p-4 space-y-3 bg-slate-50/50"
                  >
                    <div className="text-sm font-extrabold text-slate-900">
                      {pair.roadName}
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                      <div className="rounded-2xl bg-white border border-rose-200 p-3.5 space-y-2">
                        <div className="text-[11px] font-extrabold uppercase text-rose-700">
                          Before · {pair.before.hazard_type}
                        </div>
                        {beforeMedia &&
                          (isVideoUrl(beforeMedia) ? (
                            <video
                              src={beforeMedia}
                              controls
                              className="w-full h-36 rounded-xl object-cover"
                            />
                          ) : (
                            <img
                              src={beforeMedia}
                              alt="Before"
                              className="w-full h-36 rounded-xl object-cover"
                            />
                          ))}
                        <p className="text-xs text-slate-700">
                          {pair.before.description || 'Earlier recorded road status.'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {pair.before.created_at
                            ? new Date(pair.before.created_at).toLocaleString()
                            : ''}
                        </p>
                      </div>

                      <div className="rounded-2xl bg-white border border-emerald-200 p-3.5 space-y-2">
                        <div className="text-[11px] font-extrabold uppercase text-emerald-700">
                          After · {pair.after.hazard_type}
                        </div>
                        {afterMedia &&
                          (isVideoUrl(afterMedia) ? (
                            <video
                              src={afterMedia}
                              controls
                              className="w-full h-36 rounded-xl object-cover"
                            />
                          ) : (
                            <img
                              src={afterMedia}
                              alt="After"
                              className="w-full h-36 rounded-xl object-cover"
                            />
                          ))}
                        <p className="text-xs text-slate-700">
                          {pair.after.description || 'Latest recorded road status.'}
                        </p>
                        <p className="text-[11px] text-slate-400">
                          {pair.after.created_at
                            ? new Date(pair.after.created_at).toLocaleString()
                            : ''}
                        </p>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          </section>
        )}

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Live Saved Hazard Reports ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <p className="text-sm text-slate-500">
              এখনো কোনো রিপোর্ট পাওয়া যায়নি। প্রথম রিপোর্ট সাবমিট করে দেখো!
            </p>
          ) : (
            <div className="space-y-4">
              {reports.map((item) => {
                const allMedia =
                  Array.isArray(item.media_urls) && item.media_urls.length > 0
                    ? item.media_urls
                    : item.photo_url
                    ? [item.photo_url]
                    : [];

                return (
                  <div
                    key={item.id}
                    className="rounded-2xl border border-slate-200 p-4 space-y-3"
                  >
                    <div className="space-y-1">
                      <div className="text-xs font-extrabold uppercase text-indigo-600">
                        {item.hazard_type} · {item.severity} · {item.verification_status || 'pending'}
                      </div>
                      <h3 className="text-sm font-extrabold text-slate-900">
                        {item.roads?.name || 'Road Corridor'}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-slate-600">{item.description}</p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        By {item.reporter_name || 'Anonymous'} ·{' '}
                        {item.created_at ? new Date(item.created_at).toLocaleString() : 'Just now'}
                      </p>
                    </div>

                    {allMedia.length > 0 && (
                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                        {allMedia.map((url, mIdx) =>
                          isVideoUrl(url) ? (
                            <video
                              key={mIdx}
                              src={url}
                              controls
                              className="w-full h-32 rounded-xl object-cover border border-slate-200"
                            />
                          ) : (
                            <img
                              key={mIdx}
                              src={url}
                              alt="Road evidence"
                              className="w-full h-32 rounded-xl object-cover border border-slate-200"
                            />
                          )
                        )}
                      </div>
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
