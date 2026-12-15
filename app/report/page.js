'use client';

import { useEffect, useState } from 'react';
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
  const [customRoadName, setCustomRoadName] = useState('');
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
    } else {
      setSelectedRoadId((prev) => prev || 'custom');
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

  async function handleSubmit(e) {
    e.preventDefault();
    setErrorMsg('');
    setStatusMsg('');
    setSubmitting(true);

    try {
      const uploadedUrls = await uploadRoadMediaFiles(mediaFiles);
      const isCustom = selectedRoadId === 'custom' || !selectedRoadId;
      const trimmedCustomRoad = customRoadName.trim();
      const finalDescription =
        isCustom && trimmedCustomRoad
          ? `[${trimmedCustomRoad}] ${note.trim()}`.trim()
          : note.trim();

      const payload = {
        ...(!isCustom ? { road_id: selectedRoadId } : {}),
        hazard_type: hazardType,
        severity,
        reporter_name: reporterName.trim() || 'Anonymous Commuter',
        description: finalDescription,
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

      setStatusMsg('Submitted successfully.');
      setReporterName('');
      setNote('');
      if (isCustom) setCustomRoadName('');
      setMediaFiles([]);
      setMediaPreviews([]);
      await loadData();
    } catch (err) {
      setErrorMsg(err.message || 'Failed to submit report.');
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
              <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                Submit Road Incident
              </h1>
            </div>

            <Link
              href="/map"
              className="px-4 py-2 rounded-xl text-xs font-bold bg-slate-100 hover:bg-slate-200 text-slate-800 transition"
            >
              ← Back to Live Map
            </Link>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div className="space-y-3">
              <label className="block text-xs font-bold text-slate-700">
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
                <option value="custom">Custom</option>
              </select>

              {selectedRoadId === 'custom' && (
                <input
                  type="text"
                  value={customRoadName}
                  onChange={(e) => setCustomRoadName(e.target.value)}
                  placeholder="Custom road / link road / walking path"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                />
              )}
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
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="critical">Critical</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-700 mb-1.5">
                  Your Name / Handle
                </label>
                <input
                  type="text"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  placeholder="Optional"
                  className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-bold text-slate-700 mb-1.5">
                Photos & Videos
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
                Note
              </label>
              <textarea
                rows={3}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Optional"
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
              {submitting ? 'Submitting...' : 'Submit Report'}
            </button>
          </form>
        </div>

        <section className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-xs space-y-4">
          <h2 className="text-lg font-extrabold text-slate-900">
            Live Saved Hazard Reports ({reports.length})
          </h2>

          {reports.length === 0 ? (
            <p className="text-sm text-slate-500">No reports yet.</p>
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
                        {item.roads?.name || 'Custom Road'}
                      </h3>
                      {item.description && (
                        <p className="text-xs text-slate-600">{item.description}</p>
                      )}
                      <p className="text-[11px] text-slate-400">
                        By {item.reporter_name || 'Anonymous'} ·{' '}
                        {item.created_at ? new Date(item.created_at).toLocaleString() : ''}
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
                              alt="Evidence"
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
