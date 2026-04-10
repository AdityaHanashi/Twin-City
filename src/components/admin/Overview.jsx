import React from 'react';
import { ShieldCheck, AlertCircle, CheckCircle, Flame } from 'lucide-react';

const Overview = ({ issues, alerts }) => {
  
  const activeIssues = issues.filter(i => i.status === 'active').length;
  const resolvedIssues = issues.filter(i => i.status === 'resolved').length;
  const activeAlerts = alerts.filter(a => a.status === 'active').length;

  const stats = [
    { label: 'Total Logs', value: issues.length + alerts.length, icon: Flame, color: 'text-white' },
    { label: 'Active Anomalies', value: activeIssues, icon: AlertCircle, color: 'text-orange-400' },
    { label: 'Resolved Tickets', value: resolvedIssues, icon: CheckCircle, color: 'text-green-400' },
    { label: 'SOS Triggers', value: activeAlerts, icon: ShieldCheck, color: 'text-red-500' },
  ];

  const recentList = [...issues, ...alerts].sort().slice(0, 5);

  return (
    <div className="flex flex-col space-y-8">
      <div>
        <h1 className="text-3xl font-bold mb-2">Network Overview</h1>
        <p className="text-gray-400 font-light text-sm">Real-time metrics for the smart city grid.</p>
      </div>

      <div className="grid grid-cols-4 gap-6">
        {stats.map((stat, i) => (
          <div key={i} className="bg-white/5 border border-white/10 rounded-2xl p-6 flex items-center justify-between shadow-[0_0_15px_rgba(255,255,255,0.02)] transition-hover hover:border-white/20">
            <div>
              <p className="text-xs font-semibold text-gray-500 uppercase tracking-widest mb-1">{stat.label}</p>
              <h3 className="text-4xl font-black">{stat.value}</h3>
            </div>
            <div className={`p-4 rounded-xl bg-white/5 border border-white/10 ${stat.color}`}>
              <stat.icon size={28} />
            </div>
          </div>
        ))}
      </div>

      <div className="bg-black/40 border border-white/10 rounded-2xl p-6 mt-4">
        <h2 className="text-xl font-bold mb-4">Recent Network Activity</h2>
        <div className="space-y-3">
          {recentList.map((item, idx) => (
            <div key={idx} className="flex flex-col lg:flex-row items-center justify-between p-4 bg-white/5 rounded-xl border border-white/5">
              <div className="flex items-center gap-4">
                <span className="font-mono text-xs text-brand-accent px-2 py-1 bg-brand-accent/10 rounded">{item.id}</span>
                <div>
                  <p className="font-semibold text-sm">{item.desc || item.user}</p>
                  <p className="text-xs text-gray-500 mt-1">{item.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-4 mt-2 lg:mt-0">
                <span className="text-xs text-gray-500 font-mono">{item.time}</span>
                <span className={`text-[10px] font-bold uppercase tracking-widest px-3 py-1 rounded-full border ${item.status === 'active' ? 'text-yellow-400 border-yellow-500/30 bg-yellow-500/10' : 'text-green-400 border-green-500/30 bg-green-500/10'}`}>
                  {item.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default Overview;
