'use client';

import { useState } from 'react';

export default function ReportPage() {
  const [selectedType, setSelectedType] = useState('waterlogging');
  const [severity, setSeverity] = useState('High');
  const [submitted, setSubmitted] = useState(false);

  const conditionOptions = [
    { id: 'waterlogging', name: 'Waterlogging', icon: '💧', color: 'border-sky-300 bg-sky-50 text-sky-800' },
    { id: 'roadblock', name: 'Roadblock', icon: '🚧', color: 'border-rose-300 bg-rose-50 text-rose-800' },
    { id: 'construction', name: 'Construction', icon: '⚠️', color: 'border-amber-300 bg-amber-50 text-amber-800' },
    { id: 'traffic', name: 'Heavy Traffic', icon: '🚗', color: 'border-purple-300 bg-purple-50 text-purple-800' },
    { id: 'clear', name: 'Clear Road', icon: '✨', color: 'border-emerald-300 bg-emerald-50 text-emerald-800' },
  ];

  const handleSubmit = (e) => {
    e.preventDefault();
    setSubmitted(true);
    setTimeout(() => {
      setSubmitted(false);
    }, 4000);
  };

  return (
    <div className="flex-1 max-w-4xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-10">
      {/* Header */}
      <div className="text-center max-w-xl mx-auto mb-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-rose-100 text-rose-800 border border-rose-200 mb-3">
          <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          Community Alert System
        </div>
        <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">
          Report a Road Condition
        </h1>
        <p className="mt-2 text-sm text-slate-600">
          Spotted an obstruction or hazard? Help keep other drivers safe by submitting an instant report.
        </p>
      </div>

      {/* Success Notification */}
      {submitted && (
        <div className="mb-6 p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 flex items-center justify-between animate-fade-in">
          <div className="flex items-center gap-3">
            <span className="text-xl">✅</span>
            <div>
              <p className="text-sm font-bold">Report successfully submitted!</p>
              <p className="text-xs text-emerald-700">
                It will be logged into the database and broadcasted to the live map.
              </p>
            </div>
          </div>
          <button
            onClick={() => setSubmitted(false)}
            className="text-xs font-semibold text-emerald-700 hover:text-emerald-900"
          >
            Dismiss
          </button>
        </div>
      )}

      {/* Form Card */}
      <div className="bg-white rounded-3xl border border-slate-200/80 shadow-xs p-6 sm:p-8">
        <form onSubmit={handleSubmit} className="space-y-6">
          
          {/* Step 1: Condition Type */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-3">
              1. Select Condition Type
            </label>
            <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-5 gap-3">
              {conditionOptions.map((opt) => (
                <button
                  type="button"
                  key={opt.id}
                  onClick={() => setSelectedType(opt.id)}
                  className={`p-3 rounded-2xl border text-center transition-all flex flex-col items-center gap-1.5 ${
                    selectedType === opt.id
                      ? `${opt.color} ring-2 ring-slate-900 font-bold shadow-xs scale-102`
                      : 'border-slate-200 hover:border-slate-300 text-slate-700 bg-slate-50/50'
                  }`}
                >
                  <span className="text-2xl">{opt.icon}</span>
                  <span className="text-xs">{opt.name}</span>
                </button>
              ))}
            </div>
          </div>

          {/* Step 2: Location Information */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                2. Location / Street Address
              </label>
              <input
                type="text"
                required
                placeholder="e.g. Ring Road, Sector 5 near Central Mall"
                className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
              />
            </div>
            <div>
              <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
                GPS Geolocation
              </label>
              <button
                type="button"
                onClick={() => alert('GPS sensor integration will link here via browser Geolocation API!')}
                className="w-full px-4 py-2.5 rounded-xl border border-dashed border-sky-300 bg-sky-50/60 hover:bg-sky-100/70 text-sky-800 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <span>📍</span> Auto-Detect Current GPS Coordinates
              </button>
            </div>
          </div>

          {/* Step 3: Severity Rating */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              3. Hazard Severity
            </label>
            <div className="flex flex-wrap gap-2">
              {['Low (Minor inconvenience)', 'Medium (Caution needed)', 'High (Significant delays)', 'Critical (Impassable)'].map((lvl) => {
                const levelName = lvl.split(' ')[0];
                return (
                  <button
                    type="button"
                    key={lvl}
                    onClick={() => setSeverity(levelName)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold border transition-all ${
                      severity === levelName
                        ? 'bg-slate-900 text-white border-slate-900 shadow-xs'
                        : 'bg-white text-slate-600 border-slate-200 hover:bg-slate-100'
                    }`}
                  >
                    {lvl}
                  </button>
                );
              })}
            </div>
          </div>

          {/* Step 4: Description */}
          <div>
            <label className="block text-xs font-bold uppercase tracking-wider text-slate-700 mb-2">
              4. Additional Details & Road Landmarks
            </label>
            <textarea
              rows="3"
              placeholder="Describe the hazard (e.g. water depth ~1.5 ft, right lane completely closed, ongoing pipe repair, etc.)"
              className="w-full px-4 py-2.5 rounded-xl border border-slate-200 text-sm focus:outline-hidden focus:ring-2 focus:ring-sky-500 focus:border-sky-500 bg-white"
            ></textarea>
          </div>

          {/* Architecture info callout */}
          <div className="p-3.5 rounded-xl bg-slate-50 border border-slate-100 text-xs text-slate-500 flex items-center gap-2">
            <span>🛡️</span>
            <span>
              Ready for Supabase authentication & PostgreSQL table insert via server actions or Next.js Route Handlers.
            </span>
          </div>

          {/* Submit Action */}
          <div className="flex items-center justify-end gap-3 pt-2">
            <button
              type="reset"
              className="px-5 py-2.5 rounded-full text-xs font-semibold text-slate-600 hover:bg-slate-100 border border-transparent"
            >
              Clear Form
            </button>
            <button
              type="submit"
              className="px-6 py-2.5 rounded-full text-xs sm:text-sm font-semibold text-white bg-slate-900 hover:bg-slate-800 shadow-sm transition-all"
            >
              Submit Road Condition Report
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
