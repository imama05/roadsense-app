'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchRoads, createHazardReport } from '../../lib/supabase';

export default function ReportPage() {
  const [roads, setRoads] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('');
  const [selectedType, setSelectedType] = useState('damaged');
  const [severity, setSeverity] = useState('medium');
  const [reporterName, setReporterName] = useState('');
  const [description, setDescription] = useState('');
  const [loading, setLoading] = useState(false);
  const [successMsg, setSuccessMsg] = useState('');

  useEffect(() => {
    async function loadRoads() {
      const data = await fetchRoads();
      setRoads(data);
      if (data.length > 0) setSelectedRoadId(data[0].id);
    }
    loadRoads();
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMsg('');

    const result = await createHazardReport({
      road_id: selectedRoadId,
      reporter_name: reporterName || 'Anonymous Commuter',
      hazard_type: selectedType,
      severity: severity,
      description: description || 'User submitted hazard report.',
      source_type: 'manual_citizen',
      verification_status: 'pending'
    });

    setLoading(false);
    if (result) {
      setSuccessMsg('✅ Report successfully submitted to Supabase! Awaiting moderator audit.');
      setDescription('');
      setReporterName('');
    } else {
      setSuccessMsg('❌ Error submitting report. Please try again.');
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
        
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex items-center justify-between">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 border border-indigo-300">
              ● CITIZEN ROAD HAZARD REPORTING
            </span>
            <h1 className="text-2xl font-extrabold text-slate-900 mt-2">Submit Road Incident</h1>
            <p className="text-slate-600 text-sm">Help keep Dhaka commuters safe by reporting live road conditions.</p>
          </div>
          <Link href="/map" className="text-xs font-bold text-indigo-600 bg-indigo-50 px-4 py-2 rounded-xl border border-indigo-200 hover:bg-indigo-100 transition">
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
              <label className="block text-xs font-semibold text-slate-700 mb-2">Select Road Corridor</label>
              <select
                value={selectedRoadId}
                onChange={(e) => setSelectedRoadId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-slate-50 text-slate-900 font-medium"
              >
                {roads.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.road_code} — {r.name} ({r.area})
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Select Hazard Type</label>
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
                <label className="block text-xs font-semibold text-slate-700 mb-2">Your Name / Handle</label>
                <input
                  type="text"
                  placeholder="e.g. Madiha Imama"
                  value={reporterName}
                  onChange={(e) => setReporterName(e.target.value)}
                  className="w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm bg-slate-50 text-slate-900"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 mb-2">Description / Details</label>
              <textarea
                rows="3"
                placeholder="Provide details about the pothole, waterlogging depth, or obstruction..."
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-xl border border-slate-300 p-3 text-sm bg-slate-50 text-slate-900"
              />
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold py-3 rounded-xl text-sm transition shadow-sm"
            >
              {loading ? 'Submitting to Supabase...' : 'Submit Verified Hazard Report'}
            </button>
          </form>
        </div>

      </div>
    </div>
  );
}
