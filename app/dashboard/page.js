'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { fetchRoads, fetchReports, moderateReport } from '../../lib/supabase';

export default function DashboardPage() {
  const [role, setRole] = useState('moderator');
  const [roads, setRoads] = useState([]);
  const [reports, setReports] = useState([]);
  const [loading, setLoading] = useState(true);
  const [actionMsg, setActionMsg] = useState('');

  const loadData = async () => {
    setLoading(true);
    const [rData, repData] = await Promise.all([fetchRoads(), fetchReports()]);
    setRoads(rData);
    setReports(repData);
    setLoading(false);
  };

  useEffect(() => {
    loadData();
  }, []);

  const handleModeration = async (report, decision) => {
    if (role !== 'moderator') {
      setActionMsg('⛔ Access Denied: Only Moderator role can verify or reject reports!');
      return;
    }
    setActionMsg('⏳ Updating Supabase relational tables & audit logs...');
    await moderateReport(report.id, report.road_id, report.hazard_type, decision, 'Madiha Haider Imama');
    await loadData();
    setActionMsg('✅ Report ! Live Map & Audit Trail updated.');
  };

  return (
    <div className="min-h-screen bg-slate-50 py-8 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white rounded-2xl p-6 shadow-sm border border-slate-200 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
          <div>
            <span className="inline-block px-3 py-1 rounded-full text-xs font-bold bg-purple-100 text-purple-800 border border-purple-300">
              ROLE-BASED ACCESS CONTROL (RBAC) & NORMALIZED DB CONSOLE
            </span>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 mt-2">
              Command & Moderation Dashboard
            </h1>
            <p className="text-sm text-slate-600">
              Verify crowd & sensor reports to immediately update live corridor statuses on the map.
            </p>
          </div>

          <div className="bg-slate-100 p-2.5 rounded-xl border border-slate-300 flex items-center gap-2">
            <span className="text-xs font-bold text-slate-700 px-2">Role:</span>
            <button
              onClick={() => setRole('moderator')}
              className={px-3 py-1.5 rounded-lg text-xs font-bold transition }
            >
              🛡️ Moderator (Imama)
            </button>
            <button
              onClick={() => setRole('commuter')}
              className={px-3 py-1.5 rounded-lg text-xs font-bold transition }
            >
              🚶 Commuter (Read-Only)
            </button>
          </div>
        </div>

        {actionMsg && (
          <div className="p-4 rounded-xl bg-indigo-50 border border-indigo-200 text-indigo-950 text-sm font-bold flex justify-between items-center">
            <span>{actionMsg}</span>
            <Link href="/map" className="text-xs underline text-indigo-700">Open Live Map →</Link>
          </div>
        )}

        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase">Monitored Corridors</div>
            <div className="text-3xl font-extrabold text-slate-900 mt-1">{roads.length}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase">Total Reports (DB)</div>
            <div className="text-3xl font-extrabold text-indigo-600 mt-1">{reports.length}</div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase">Pending Queue</div>
            <div className="text-3xl font-extrabold text-amber-600 mt-1">
              {reports.filter(r => r.verification_status === 'pending').length}
            </div>
          </div>
          <div className="bg-white p-5 rounded-2xl border border-slate-200 shadow-sm">
            <div className="text-xs font-bold text-slate-500 uppercase">Verified Hazards</div>
            <div className="text-3xl font-extrabold text-emerald-600 mt-1">
              {reports.filter(r => r.verification_status === 'verified').length}
            </div>
          </div>
        </div>

        <div className="bg-white rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
          <div className="p-5 border-b border-slate-200 flex justify-between items-center">
            <h2 className="font-bold text-slate-900 text-lg">📋 Incoming Hazard Reports Queue (Supabase)</h2>
            <Link href="/report" className="px-4 py-2 rounded-lg bg-indigo-600 text-white text-xs font-bold hover:bg-indigo-700">
              + Add New Report
            </Link>
          </div>

          {loading ? (
            <div className="p-8 text-center text-sm text-slate-500">Loading relational data from Supabase...</div>
          ) : (
            <div className="divide-y divide-slate-200">
              {reports.map((rep) => (
                <div key={rep.id} className="p-5 flex flex-col lg:flex-row justify-between items-start lg:items-center gap-4 hover:bg-slate-50">
                  <div className="space-y-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold uppercase bg-slate-900 text-white">
                        {rep.hazard_type}
                      </span>
                      <span className="text-xs font-bold text-indigo-700">
                        {rep.roads?.road_code} — {rep.roads?.name || 'Corridor'}
                      </span>
                      <span className={px-2 py-0.5 rounded text-[11px] font-bold uppercase }>
                        {rep.verification_status}
                      </span>
                    </div>
                    <p className="text-sm text-slate-800 font-medium">{rep.description}</p>
                    <div className="text-xs text-slate-500">
                      Reporter: <b>{rep.reporter_name}</b> • Source: <b>{rep.source_type}</b> • Speed: <b>{rep.gps_speed_kmh || 0} km/h</b> • Vibration: <b>{rep.vibration_index || 0} m/s²</b>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
                    {role === 'moderator' ? (
                      <>
                        <button
                          onClick={() => handleModeration(rep, 'verified')}
                          className="px-3.5 py-2 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition"
                        >
                          ✓ Verify & Update Map
                        </button>
                        <button
                          onClick={() => handleModeration(rep, 'rejected')}
                          className="px-3.5 py-2 rounded-lg bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition"
                        >
                          ✕ Reject
                        </button>
                      </>
                    ) : (
                      <span className="text-xs text-slate-400 italic border border-slate-200 px-3 py-1.5 rounded-lg">
                        🔒 Moderator Role Required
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
