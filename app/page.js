'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchRoads, createHazardReport } from '../../lib/supabase';

const FALLBACK_ROADS = [
  { id: 'nub-kawla-masjid', name: 'NUB Permanent Campus & Kawla Jame Masjid (Kawla)' },
  { id: 'kawla-bazar-airport-road', name: 'Kawla Bazar – Airport Approach Road (Kawla)' },
  { id: 'ashkona-kawla-link-road', name: 'Ashkona – Kawla Connector Link Road (Ashkona–Kawla)' },
  { id: 'ashkona-main-link', name: 'Ashkona Main Link Corridor (Ashkona)' },
  { id: 'kawla-walking-lane', name: 'Kawla Inner Footpath & Walking Lane (Kawla)' },
  { id: 'ashkona-walking-path', name: 'Ashkona Goli & Pedestrian Path (Ashkona)' },
];

export default function ReportPage() {
  const [roads, setRoads] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('');
  const [selectedType, setSelectedType] = useState('damaged');
  const [severity, setSeverity] = useState('medium');
  const [reporterName, setReporterName] = useState('');
  const [description, setDescription] = useState('');

  // Optional community/visual proof fields (never required for instant reporting)
  const [mediaFile, setMediaFile] = useState(null);
  const [communityLink, setCommunityLink] = useState('');
  const [sourceNote, setSourceNote] = useState('instant_commuter');

  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');
  const [errorMsg, setErrorMsg] = useState('');

  useEffect(() => {
    let active = true;
    async function loadRoads() {
      try {
        const data = await fetchRoads();
        if (!active) return;
        if (Array.isArray(data) && data.length > 0) {
          setRoads(data);
          setSelectedRoadId(data[0].id);
        } else {
          setRoads(FALLBACK_ROADS);
          setSelectedRoadId(FALLBACK_ROADS[0].id);
        }
      } catch {
        if (!active) return;
        setRoads(FALLBACK_ROADS);
        setSelectedRoadId(FALLBACK_ROADS[0].id);
      }
    }
    loadRoads();
    return () => {
      active = false;
    };
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0] || null;
    setMediaFile(file);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccessMsg('');
    setErrorMsg('');
    setLoading(true);

    try {
      const roadObj = roads.find((r) => String(r.id) === String(selectedRoadId));
      const roadLabel = roadObj?.name || selectedRoadId || 'Kawla / Ashkona Corridor';

      const extraDetails = [];
      if (sourceNote === 'community_media') {
        extraDetails.push('Source: Community / Social Post');
      } else if (sourceNote === 'field_pilot') {
        extraDetails.push('Source: Local Pilot / Transport');
      } else {
        extraDetails.push('Source: Instant Road Check');
      }

      if (communityLink.trim()) {
        extraDetails.push(`Community Link: ${communityLink.trim()}`);
      }
      if (mediaFile) {
        extraDetails.push(`Optional Media Attached: ${mediaFile.name}`);
      }

      const finalDescription = [
        `[${roadLabel}]`,
        description.trim() || 'Quick instant road status update.',
        extraDetails.length > 0 ? `(${extraDetails.join(' | ')})` : '',
      ]
        .filter(Boolean)
        .join(' ');

      await createHazardReport({
        road_id: selectedRoadId,
        hazard_type: selectedType,
        severity,
        reporter_name: reporterName.trim() || 'NUB Commuter',
        description: finalDescription,
      });

      setSuccessMsg('Road status report submitted successfully!');
      setDescription('');
      setCommunityLink('');
      setMediaFile(null);
    } catch (err) {
      setErrorMsg(err?.message || 'Could not submit report right now. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900">
      <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header */}
        <div className="bg-white rounded-3xl p-6 border border-slate-200/80 shadow-sm flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-wider text-indigo-600">
              Ashkona & Kawla · NUB Campus Pilot
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-1">
              Instant Road Condition Report
            </h1>
            <p className="text-xs sm:text-sm text-slate-600 mt-1">
              Share right-now road status quickly. Photo, video, or community links are completely optional.
            </p>
          </div>
          <div className="flex gap-2 shrink-0">
            <Link
              href="/map"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              ← Map
            </Link>
            <Link
              href="/"
              className="px-4 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold transition"
            >
              Home
            </Link>
          </div>
        </div>

        {/* Form Card */}
        <form
          onSubmit={handleSubmit}
          className="bg-white rounded-3xl p-6 sm:p-8 border border-slate-200/80 shadow-sm space-y-5"
        >
          {successMsg && (
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-sm font-semibold">
              {successMsg}
            </div>
          )}

          {errorMsg && (
            <div className="p-4 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-sm font-semibold">
              {errorMsg}
            </div>
          )}

          {/* Road / Corridor */}
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Road, Link Road, or Walking Path (Ashkona & Kawla)
            </label>
            <select
              value={selectedRoadId}
              onChange={(e) => setSelectedRoadId(e.target.value)}
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {roads.map((road) => (
                <option key={road.id} value={road.id}>
                  {road.name || road.id}
                </option>
              ))}
            </select>
          </div>

          {/* Condition Type & Severity */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Road Condition Type
              </label>
              <select
                value={selectedType}
                onChange={(e) => setSelectedType(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="damaged">Damaged / Potholes</option>
                <option value="congestion">Traffic / Jam</option>
                <option value="waterlogged">Waterlogging / Rain</option>
                <option value="construction">Roadwork / Obstruction</option>
                <option value="clear">Clear / Smooth</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
                Severity Level
              </label>
              <select
                value={severity}
                onChange={(e) => setSeverity(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
              >
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>

          {/* Reporter Name */}
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
              Your Name (Optional)
            </label>
            <input
              type="text"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              placeholder="e.g., NUB Student or Commuter"
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Quick Note */}
          <div className="space-y-1.5">
            <label className="block text-xs font-extrabold uppercase tracking-wider text-slate-700">
              What is happening right now?
            </label>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Example: Slow movement opposite Kawla Jame Masjid or standing water near Ashkona link road..."
              className="w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          {/* Optional Visual / Community Proof Box */}
          <div className="rounded-2xl border border-indigo-100 bg-indigo-50/50 p-4 space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div>
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-indigo-800">
                  Optional Photo, Video or Community Post Reference
                </h2>
                <p className="text-[11px] text-slate-600 mt-0.5">
                  Not required for instant updates—attach a photo/video or community post link only when helpful.
                </p>
              </div>
              <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-white text-indigo-700 border border-indigo-200 shrink-0">
                Optional
              </span>
            </div>

            <div className="space-y-1">
              <label className="block text-xs font-bold text-slate-700">
                Input Type
              </label>
              <select
                value={sourceNote}
                onChange={(e) => setSourceNote(e.target.value)}
                className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
              >
                <option value="instant_commuter">Instant Road Status (No Media Needed)</option>
                <option value="community_media">Community / Social Group Media</option>
                <option value="field_pilot">Local Corridor / Transport Pilot Note</option>
              </select>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Photo or Video File (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-700 file:mr-2 file:rounded-lg file:border-0 file:bg-indigo-100 file:px-2.5 file:py-1 file:text-xs file:font-bold file:text-indigo-800"
                />
                {mediaFile && (
                  <p className="text-[11px] text-indigo-700 font-medium">
                    Selected: {mediaFile.name}
                  </p>
                )}
              </div>

              <div className="space-y-1">
                <label className="block text-xs font-bold text-slate-700">
                  Community / Facebook Post Link (Optional)
                </label>
                <input
                  type="url"
                  value={communityLink}
                  onChange={(e) => setCommunityLink(e.target.value)}
                  placeholder="https://..."
                  className="w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-xs text-slate-900"
                />
              </div>
            </div>
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-3.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 disabled:opacity-60 text-white text-sm font-extrabold transition shadow-sm"
          >
            {loading ? 'Submitting Report...' : 'Submit Instant Road Report'}
          </button>
        </form>
      </div>
    </div>
  );
}
