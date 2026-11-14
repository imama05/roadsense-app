'use client';

import { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { fetchRoads, createHazardReport } from '../../lib/supabase';

export default function ReportPage() {
  const router = useRouter();
  const [roads, setRoads] = useState([]);
  const [selectedRoadId, setSelectedRoadId] = useState('');
  const [selectedType, setSelectedType] = useState('waterlogged');
  const [severity, setSeverity] = useState('high');
  const [reporterName, setReporterName] = useState('');
  const [description, setDescription] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const conditionOptions = [
    { id: 'waterlogged', name: 'Waterlogging', icon: '💧', color: 'border-sky-400 bg-sky-50 text-sky-900 ring-2 ring-sky-200' },
    { id: 'damaged', name: 'Roadblock / Potholes', icon: '🚧', color: 'border-rose-400 bg-rose-50 text-rose-900 ring-2 ring-rose-200' },
    { id: 'construction', name: 'Construction', icon: '⚠️', color: 'border-amber-400 bg-amber-50 text-amber-900 ring-2 ring-amber-200' },
    { id: 'congested', name: 'Heavy Traffic', icon: '🚗', color: 'border-purple-400 bg-purple-50 text-purple-900 ring-2 ring-purple-200' },
    { id: 'clear', name: 'Clear Road', icon: '✨', color: 'border-emerald-400 bg-emerald-50 text-emerald-900 ring-2 ring-emerald-200' },
  ];

  useEffect(() => {
    fetchRoads().then((data) => {
      setRoads(data);
      if (data.length > 0) setSelectedRoadId(data[0].id);
    });
  }, []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!selectedRoadId) return;
    setSubmitting(true);

    await createHazardReport({
      road_id: selectedRoadId,
      reporter_name: reporterName.trim() || 'Anonymous Commuter',
      hazard_type: selectedType,
      severity: severity.toLowerCase(),
      description: description.trim() || 'Live commuter field report submitted via RoadSense Community Alert System.',
      source_type: 'user_report',
      gps_speed_kmh: 19.4,
      vibration_index: selectedType === 'damaged' ? 7.8 : 1.6,
      verification_status: 'pending'
    });

    setSubmitting(false);
    setSubmitted(true);
    setTimeout(() => {
      router.push('/dashboard');
    }, 1800);
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 mb-3">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          Community Alert System (Connected to Supabase)
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Report a Road Condition
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Spotted an obstruction or hazard? Help keep other drivers safe by submitting an instant live report.
        </p>
      </div>

      {submitted ? (
        <div className="p-8 rounded-2xl bg-gradient-to-r from-emerald-50 to-teal-50 border border-emerald-300 text-center space-y-3 shadow-sm">
          <div className="text-4xl">🎉</div>
          <h2 className="text-xl font-extrabold text-emerald-950">Report Saved to Supabase Cloud!</h2>
          <p className="text-sm text-emerald-800">
            Redirecting you to the Moderator Command Center to verify and update the live map...
          </p>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="bg-white rounded-3xl shadow-sm border border-slate-200 p-6 sm:p-8 space-y-6">
          {/* Colorful Condition Picker Cards */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              1. Select Hazard Condition Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-5 gap-3">
              {conditionOptions.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedType(item.id)}
                  className={p-4 rounded-2xl border text-center transition flex flex-col items-center gap-2 }
                >
                  <span className="text-2xl">{item.icon}</span>
                  <span className="text-xs">{item.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Select Road Corridor from Supabase */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                2. Target Road Corridor (Dhaka)
              </label>
              <select
                value={selectedRoadId}
                onChange={(e) => setSelectedRoadId(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm bg-slate-50 text-slate-900 font-semibold"
                required
              >
                {roads.map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.road_code} — {r.name} ({r.area})
                  </option>
                ))}
              </select>
            </div>

            {/* Severity Pills */}
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                3. Severity Level
              </label>
              <div className="grid grid-cols-4 gap-2">
                {['Low', 'Medium', 'High', 'Critical'].map((lvl) => (
                  <button
                    key={lvl}
                    type="button"
                    onClick={() => setSeverity(lvl.toLowerCase())}
                    className={py-3 rounded-xl text-xs font-bold border transition }
                  >
                    {lvl}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              4. Reporter Name (Optional)
            </label>
            <input
              type="text"
              placeholder="e.g., Madiha Haider Imama / Commuter"
              value={reporterName}
              onChange={(e) => setReporterName(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm bg-slate-50 text-slate-900"
            />
          </div>

          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              5. Incident Details & Landmark
            </label>
            <textarea
              rows={3}
              placeholder="Describe exact lane blockage, water depth, or nearby landmark..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="w-full rounded-xl border border-slate-300 px-4 py-3 text-sm bg-slate-50 text-slate-900"
              required
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-4 rounded-2xl bg-gradient-to-r from-indigo-600 via-purple-600 to-rose-600 hover:opacity-95 text-white font-extrabold text-sm shadow-md transition"
          >
            {submitting ? 'Saving to Supabase PostgreSQL...' : '🚀 Submit Live Hazard Report'}
          </button>
        </form>
      )}
    </div>
  );
}
