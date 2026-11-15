'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchReports, moderateReport } from '../../lib/supabase';

export default function DashboardPage() {
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');
  const [role, setRole] = useState('moderator'); // 'commuter' or 'moderator'

  const loadData = async () => {
    setLoading(true);
    const data = await fetchReports();
    setReports(data);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleAudit = async (report, decision) => {
    await moderateReport(report.id, report.road_id, report.hazard_type, decision, 'Madiha Imama (Lead Moderator)');
    await loadData();
    setActionMsg('✅ Report! Live Map & Audit Trail updated.');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        
        {/* Header & Role Switcher */}
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 border border-amber-300">
              ● MODERATOR AUDIT & CONTROL CONSOLE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              RoadSense Command Center
            </h1>
            <p className="text-slate-600 text-sm">
              Audit citizen reports, verify road telemetry & manage hazard status.
            </p>
          </div>

          <div className="flex items-center gap-3 bg-slate-100 p-1.5 rounded-xl border border-slate-200">
            <button
              onClick={() => setRole('commuter')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition bg-white text-slate-700 shadow-sm"
            >
              Commuter View
            </button>
            <button
              onClick={() => setRole('moderator')}
              className="px-3 py-1.5 rounded-lg text-xs font-bold transition bg-slate-900 text-white shadow-sm"
            >
              🛡️ Moderator (Imama)
            </button>
            <Link href="/map" className="text-xs font-bold text-indigo-600 px-3 py-1.5 hover:underline">
              Live Map →
            </Link>
          </div>
        </div>

        {/* Metrics Overview */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <div className="text-xs font-bold text-slate-500 uppercase">Total Reports Logged</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{reports.length}</div>
            <div className="text-xs text-emerald-600 mt-1 font-semibold">● Real-time Supabase sync active</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <div className="text-xs font-bold text-slate-500 uppercase">Pending Audits</div>
            <div className="text-3xl font-extrabold text-amber-600 mt-1">
              {reports.filter((r) => r.verification_status === 'pending').length}
            </div>
            <div className="text-xs text-slate-500 mt-1">Requires moderator review</div>
          </div>
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-slate-200">
            <div className="text-xs font-bold text-slate-500 uppercase">Verified Incidents</div>
            <div className="text-3xl font-extrabold text-emerald-600 mt-1">
              {reports.filter((r) => r.verification_status === 'verified').length}
            </div>
            <div className="text-xs text-slate-500 mt-1">Published to live road network</div>
          </div>
        </div>

        {actionMsg && (
          <div className="p-4 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-sm font-bold shadow-sm">
            {actionMsg}
          </div>
        )}

        {/* Reports Table / Cards */}
        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-6 border-b border-slate-200 flex justify-between items-center">
            <h2 className="font-bold text-slate-900 text-base">Incoming Citizen Reports & Telemetry Feed</h2>
            <span className="text-xs text-slate-500">Showing all records from Supabase</span>
          </div>

          {loading ? (
            <div className="p-12 text-center text-slate-500 text-sm">Loading audit records...</div>
          ) : reports.length === 0 ? (
            <div className="p-12 text-center text-slate-500 text-sm">No reports found. Submit a report from the report page!</div>
          ) : (
            <div className="divide-y divide-slate-200">
              {reports.map((report) => (
                <div key={report.id} className="p-6 flex flex-col md:flex-row justify-between items-start md:items-center gap-4 hover:bg-slate-50/60 transition">
                  <div className="space-y-1.5">
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-slate-100 text-slate-800 uppercase">
                        {report.hazard_type}
                      </span>
                      <span className="text-xs text-slate-500">• Severity: <strong className="text-slate-800 uppercase">{report.severity}</strong></span>
                      <span className={`px-2 py-0.5 rounded-full text-[11px] font-bold ${
                        report.verification_status === 'verified' ? 'bg-emerald-100 text-emerald-800' :
                        report.verification_status === 'rejected' ? 'bg-rose-100 text-rose-800' : 'bg-amber-100 text-amber-800'
                      }`}>
                        {report.verification_status.toUpperCase()}
                      </span>
                    </div>
                    <div className="text-slate-900 font-bold text-sm">
                      {report.description}
                    </div>
                    <div className="text-xs text-slate-500">
                      Reported by <b>{report.reporter_name}</b> via <span className="font-mono text-indigo-600">{report.source_type}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-2 w-full md:w-auto justify-end">
                    {report.verification_status === 'pending' ? (
                      <>
                        <button
                          onClick={() => handleAudit(report, 'verified')}
                          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold transition shadow-sm"
                        >
                          Verify & Publish
                        </button>
                        <button
                          onClick={() => handleAudit(report, 'rejected')}
                          className="px-4 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-xl text-xs font-bold transition"
                        >
                          Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 font-medium italic">
                        Audited by {report.moderator_name || 'Madiha Imama'}
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

      </div>
    </div>
  );
}
