'use client';

export default function DashboardPage() {
  const stats = [
    { label: 'Total Incidents Logged', value: '148', change: '+12% today', color: 'text-slate-900', bg: 'bg-white' },
    { label: 'Active Waterlogging', value: '9', change: 'Seasonal spike', color: 'text-sky-600', bg: 'bg-sky-50/60 border-sky-100' },
    { label: 'Critical Roadblocks', value: '4', change: '2 pending clearing', color: 'text-rose-600', bg: 'bg-rose-50/60 border-rose-100' },
    { label: 'Community Resolves', value: '86%', change: 'High verification', color: 'text-emerald-600', bg: 'bg-emerald-50/60 border-emerald-100' },
  ];

  const conditionMetrics = [
    { name: 'Waterlogging', count: 32, percentage: 38, barClass: 'bg-sky-500' },
    { name: 'Heavy Traffic', count: 26, percentage: 31, barClass: 'bg-purple-500' },
    { name: 'Construction', count: 18, percentage: 21, barClass: 'bg-amber-500' },
    { name: 'Roadblocks', count: 8, percentage: 10, barClass: 'bg-rose-500' },
  ];

  const recentEvents = [
    { id: 'EV-102', condition: 'Waterlogging', spot: 'North Bypass Underpass', time: '8 mins ago', status: 'Active Alert' },
    { id: 'EV-101', condition: 'Construction', spot: 'Old Airport Road, Mile 4', time: '35 mins ago', status: 'Scheduled' },
    { id: 'EV-100', condition: 'Traffic', spot: 'Downtown Cross Plaza', time: '52 mins ago', status: 'Resolving' },
    { id: 'EV-099', condition: 'Clear', spot: 'Expressway Flyover Lane 1-3', time: '1 hr ago', status: 'Verified Clear' },
  ];

  return (
    <div className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 border-b border-slate-200 pb-5">
        <div>
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-100 text-indigo-800 border border-indigo-200 mb-2">
            <span>📊</span> Analytics & Incident Intelligence
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900 tracking-tight">
            RoadSense Intelligence Dashboard
          </h1>
          <p className="text-sm text-slate-600 mt-1">
            Aggregated traffic intelligence, hazard resolution stats, and real-time report telemetry.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-200">
            <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Telemetry Live
          </span>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map((s, idx) => (
          <div
            key={idx}
            className={`p-5 rounded-2xl border border-slate-200 shadow-xs flex flex-col justify-between ${s.bg}`}
          >
            <span className="text-xs font-medium text-slate-500">{s.label}</span>
            <div className="mt-3 flex items-baseline justify-between">
              <span className={`text-3xl font-extrabold tracking-tight ${s.color}`}>
                {s.value}
              </span>
              <span className="text-xs font-semibold text-slate-500 bg-white/80 px-2 py-0.5 rounded-md border border-slate-200/60">
                {s.change}
              </span>
            </div>
          </div>
        ))}
      </div>

      {/* Analytics Charts & Feed Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Condition Distribution Bar breakdown */}
        <div className="lg:col-span-1 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs flex flex-col justify-between">
          <div>
            <h2 className="text-base font-bold text-slate-900">Condition Distribution</h2>
            <p className="text-xs text-slate-500 mt-1">Breakdown of reported incident types</p>

            <div className="mt-6 space-y-4">
              {conditionMetrics.map((item) => (
                <div key={item.name} className="space-y-1.5">
                  <div className="flex justify-between text-xs font-semibold">
                    <span className="text-slate-700">{item.name}</span>
                    <span className="text-slate-500">{item.count} reports ({item.percentage}%)</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className={`h-full rounded-full ${item.barClass}`}
                      style={{ width: `${item.percentage}%` }}
                    ></div>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-100 text-xs text-slate-400">
            Syncing via upcoming Supabase Realtime Channels
          </div>
        </div>

        {/* Real-Time Event Log */}
        <div className="lg:col-span-2 bg-white p-6 rounded-3xl border border-slate-200/90 shadow-xs">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-slate-900">Recent Condition Logs</h2>
              <p className="text-xs text-slate-500">Live feed from driver submissions and verification nodes</p>
            </div>
            <button
              onClick={() => alert('Refreshing live telemetry stream...')}
              className="text-xs font-semibold text-sky-600 hover:text-sky-700"
            >
              Refresh
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-100 text-slate-400 uppercase tracking-wider">
                <tr>
                  <th className="py-2.5 font-semibold">ID</th>
                  <th className="py-2.5 font-semibold">Condition</th>
                  <th className="py-2.5 font-semibold">Location</th>
                  <th className="py-2.5 font-semibold">Time</th>
                  <th className="py-2.5 font-semibold text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {recentEvents.map((ev) => (
                  <tr key={ev.id} className="hover:bg-slate-50/70 transition-colors">
                    <td className="py-3 font-mono font-medium text-slate-500">{ev.id}</td>
                    <td className="py-3 font-semibold text-slate-900">{ev.condition}</td>
                    <td className="py-3 text-slate-600">{ev.spot}</td>
                    <td className="py-3 text-slate-400">{ev.time}</td>
                    <td className="py-3 text-right">
                      <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
                        {ev.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
