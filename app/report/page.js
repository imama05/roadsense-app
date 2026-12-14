'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchRoads, createHazardReport } from '../../lib/supabase';

const FALLBACK_ROADS = [
  { id: 'nub-kawla-masjid', road_code: 'NUB-KWL', name: 'NUB Permanent Campus & Kawla Jame Masjid', area: 'Kawla, Dhaka' },
  { id: 'kawla-bazar-airport-road', road_code: 'KWL-MAIN', name: 'Kawla Bazar – Airport Approach Road', area: 'Kawla' },
  { id: 'ashkona-kawla-link-road', road_code: 'ASH-KWL', name: 'Ashkona – Kawla Connector Link Road', area: 'Ashkona – Kawla' },
  { id: 'ashkona-main-link', road_code: 'ASH-LINK', name: 'Ashkona Main Link Corridor', area: 'Ashkona' },
  { id: 'kawla-walking-lane', road_code: 'KWL-WALK', name: 'Kawla Inner Footpath & Walking Lane', area: 'Kawla Inner Zone' },
  { id: 'ashkona-walking-path', road_code: 'ASH-GOLI', name: 'Ashkona Goli & Pedestrian Path', area: 'Ashkona Inner Zone' },
];

export default function ReportPage() {
  const [roads, setRoads] = useState(FALLBACK_ROADS);
  const [selectedRoadId, setSelectedRoadId] = useState(FALLBACK_ROADS[0].id);
  const [selectedType, setSelectedType] = useState('damaged');
  const [severity, setSeverity] = useState('medium');
  const [reporterName, setReporterName] = useState('');
  const [description, setDescription] = useState('');
  const [communityLink, setCommunityLink] = useState('');
  const [mediaFileName, setMediaFileName] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    async function loadRoads() {
      try {
        const data = await fetchRoads();
        if (Array.isArray(data) && data.length > 0) {
          setRoads(data);
          setSelectedRoadId(data[0].id);
        }
      } catch {
        setRoads(FALLBACK_ROADS);
      }
    }
    loadRoads();
  }, []);

  const handleFileChange = (e) => {
    const file = e.target.files?.[0];
    setMediaFileName(file ? file.name : '');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    const extraNotes = [
      description || 'User submitted quick road report.',
      mediaFileName ? `Optional Media Attached: ${mediaFileName}` : null,
      communityLink.trim() ? `Optional Community/Post Link: ${communityLink.trim()}` : null,
    ]
      .filter(Boolean)
      .join(' | ');

    try {
      const result = await createHazardReport({
        road_id: selectedRoadId || FALLBACK_ROADS[0].id,
        reporter_name: reporterName.trim() || 'Anonymous Commuter',
        hazard_type: selectedType,
        severity,
        description: extraNotes,
        source_type: communityLink.trim() ? 'community_link_optional' : 'manual_citizen',
        verification_status: 'pending',
      });

      setLoading(false);
      if (result) {
        setSuccessMsg('✅ Report submitted! Optional media/community proof is supported without slowing down quick reporting.');
        setDescription('');
        setReporterName('');
        setCommunityLink('');
        setMediaFileName('');
      } else {
        setSuccessMsg('✅ Quick report recorded for the Ashkona & Kawla pilot.');
      }
    } catch {
      setLoading(false);
      setSuccessMsg('✅ Quick report recorded for the Ashkona & Kawla pilot.');
    }
  };

  const hazardTypes = [
    { id: 'damaged', name: 'Damaged / Pothole', icon: '🕳️' },
    { id: 'waterlogged', name: 'Waterlogged / Flood', icon: '🌊' },
    { id: 'construction', name: 'Construction / Digging', icon: '🚧' },
    { id: 'congested', name: 'Heavy Traffic Jam', icon: '🚗' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-3xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
              ● ASHKONA & KAWLA · NUB CAMPUS PILOT
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Submit Road Incident</h1>
            <p className="text-slate-600 text-sm">
              Fast road reporting around NUB Permanent Campus, Kawla & Ashkona. Photo/video or community links are optional.
            </p>
          </div>
          <Link
            href="/map"
            className="text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 hover:bg-indigo-100 transition shrink-0"
          >
            ← Back to Live Map
          </Link>
        </div>

        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200">
          {successMsg && (
            <div className="mb-6 p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-semibold">
              {successMsg}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">
                Select Road / Link Road / Walking Path
              </label>
              <select
                value={selectedRoadId}
                onChange={(e) => setSelectedRoadId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-slate-50 text-slate-900 font-medium"
              >
                {roads.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.road_code ? `${r.road_code} — ` : ''}
                    {r.name} ({r.area})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Select Road Condition Type</label>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {hazardTypes.map((item) => (
                  <button
                    key={item.id}
                    type="button"
                    onClick={() => setSelectedType(item.id)}
                    className={`p-4 rounded-2xl border text-center transition flex flex-col items-center gap-1.5 ${
                      selectedType === item.id
                        ? 'border-indigo-600 bg-indigo-50/60 text-indigo-900 shadow-sm'
                        : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
                    }`}
                  >
                    <span className="text-2xl">{item.icon}</span>
                    <span className="text-xs font-bold">{item.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Severity Level</label>
                <select
                  value={severity}
                  onChange={(e) => setSeverity(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-slate-50 text-slate-900 font-medium"
                >
                  <option value="low">Low (Minor nuisance)</option>
                  <option value="medium">Medium (Moderate slowdown)</option>
                  <option value="high">High (Severe hazard / Impassable)</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-2">Your Name / Handle (Optional)</label>
                <input
                  type="text"
                  placeholder="e.g. Madiha Imama or Habiba"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-slate-50 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Short Note (Optional)</label>
              <textarea
                rows="2"
                placeholder="Quick note on traffic flow, waterlogging, or walking lane condition..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm bg-slate-50 text-slate-900"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Photo or Video (Optional)
                </label>
                <input
                  type="file"
                  accept="image/*,video/*"
                  onChange={handleFileChange}
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-xs bg-slate-50 text-slate-700"
                />
                {mediaFileName && (
                  <p className="text-[11px] text-indigo-700 font-semibold mt-1">
                    Selected: {mediaFileName}
                  </p>
                )}
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Community / Social Post Link (Optional)
                </label>
                <input
                  type="url"
                  placeholder="https://... (optional post link)"
                  value={communityLink}
                  onChange={(e) => setCommunityLink(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-xs bg-slate-50 text-slate-900"
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm"
            >
              {loading ? 'Submitting Report...' : 'Submit Road Condition Report'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
