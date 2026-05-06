import React from 'react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, LineChart, Line } from 'recharts';
import { Clock, CheckCircle2, AlertTriangle, PlayCircle, ShieldCheck, Settings } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';

const data = [
  { name: 'Jan', count: 45 },
  { name: 'Feb', count: 52 },
  { name: 'Mar', count: 48 },
  { name: 'Apr', count: 61 },
  { name: 'Mei', count: 55 },
];

export const Dashboard = () => {
  const { profile } = useAuth();
  const role = profile?.role || 'TECHNICIAN';

  const renderStats = () => {
    if (role === 'ADMIN') {
      return [
        { label: 'Total Revenue (Est)', val: '$42,800', icon: Clock, color: 'text-indigo-400' },
        { label: 'Active Personnel', val: '15', icon: AlertTriangle, color: 'text-white' },
        { label: 'System Uptime', val: '99.9%', icon: CheckCircle2, color: 'text-emerald-500' },
        { label: 'Storage Usage', val: '42GB', icon: PlayCircle, color: 'text-white' },
      ];
    }
    if (role === 'QUALITY_MANAGER') {
      return [
        { label: 'Compliance Index', val: '98.5%', icon: ShieldCheck, color: 'text-emerald-400' },
        { label: 'Pending Reviews', val: '12', icon: Clock, color: 'text-amber-500' },
        { label: 'Non-Conformities', val: '03', icon: AlertTriangle, color: 'text-rose-500' },
        { label: 'CMC Validation', val: 'ACTIVE', icon: CheckCircle2, color: 'text-white' },
      ];
    }
    return [
      { label: 'Your Active Orders', val: '05', icon: Clock, color: 'text-white' },
      { label: 'Certificates Signed', val: '142', icon: CheckCircle2, color: 'text-emerald-500' },
      { label: 'TAT Accuracy', val: '99.2%', icon: PlayCircle, color: 'text-white' },
      { label: 'MPE Alerts', val: '02', icon: AlertTriangle, color: 'text-amber-500' },
    ];
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-end">
        <div>
          <h1 className="text-3xl font-serif italic text-white leading-none">
            {role === 'ADMIN' ? 'Decision Support Panel' : role === 'QUALITY_MANAGER' ? 'Governance & Audit' : 'Metrology Workflow'}
          </h1>
          <p className="text-slate-500 mt-2 uppercase tracking-widest text-[10px] font-bold">
            {role === 'ADMIN' ? 'Enterprise Laboratory Management' : 'High-Precision ISO 17025 Compliance Environment'}
          </p>
        </div>
        <div className="text-right">
           <span className="text-[10px] text-slate-600 font-mono italic">Last Sync: {new Date().toLocaleTimeString()} JKT</span>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        {renderStats().map((stat) => (
          <div key={stat.label} className="bg-card-bg border border-slate-800 p-6 rounded-xl shadow-lg hover:border-slate-700 transition-all">
            <div className="text-[10px] text-slate-500 uppercase tracking-widest font-bold mb-2">{stat.label}</div>
            <div className="flex items-baseline gap-2">
              <span className={cn("text-3xl font-serif", stat.color)}>{stat.val}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card-bg border border-slate-800 rounded-xl overflow-hidden shadow-2xl flex flex-col">
          <div className="px-5 py-4 border-b border-slate-800 flex justify-between items-center bg-slate-900/30">
            <h3 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">
              {role === 'ADMIN' ? 'Platform Audit Logs' : role === 'QUALITY_MANAGER' ? 'Review Queue' : 'Live Work Order Tracking'}
            </h3>
            <button className="text-[10px] text-emerald-500 border border-emerald-500/30 px-2 py-1 rounded hover:bg-emerald-500/10 uppercase font-bold tracking-widest">Archives</button>
          </div>
          <div className="flex-1 text-[11px]">
            <table className="w-full">
              <thead>
                <tr className="text-slate-600 border-b border-slate-800/50 bg-slate-900/10 uppercase text-[9px] font-black tracking-widest">
                  <th className="px-6 py-4 text-left">Internal ID</th>
                  <th className="px-6 py-4 text-left">Target Device</th>
                  <th className="px-6 py-4 text-left">Operation</th>
                  <th className="px-6 py-4 text-right">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/30">
                {(role === 'ADMIN' ? [
                  { id: 'LOG-8821', name: 'User Authorization', op: 'NEW_USER', time: '2m ago' },
                  { id: 'LOG-8819', name: 'Database Integrity', op: 'SYNC_COMP', time: '1h ago' },
                  { id: 'LOG-8815', name: 'Security Policy', op: 'RULE_UPD', time: '3h ago' },
                ] : role === 'QUALITY_MANAGER' ? [
                  { id: 'CERT-901', name: 'Defibrillator - ICU', op: 'REVIEW', time: '12m ago' },
                  { id: 'CERT-899', name: 'Ventilator - V60', op: 'E-SIGN', time: '4h ago' },
                  { id: 'CERT-882', name: 'Infusion Pump', op: 'COMPLIANCE', time: '1d ago' },
                ] : [
                  { id: 'AL-9082', name: 'Patient Monitor', op: 'CALIBRATE', time: 'NOW' },
                  { id: 'VT-0045', name: 'Ventilator Draeger', op: 'REPORTING', time: '2h ago' },
                  { id: 'BP-1122', name: 'BP Meter', op: 'PRE-CHECK', time: '5h ago' },
                ]).map((row, i) => (
                  <tr key={i} className="hover:bg-slate-800/10 transition-colors">
                    <td className="px-6 py-4 font-mono text-emerald-400">{row.id}</td>
                    <td className="px-6 py-4 text-slate-300 font-medium">{row.name}</td>
                    <td className="px-6 py-4">
                      <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-slate-800 text-slate-400 uppercase tracking-tighter">
                        {row.op}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-right text-slate-500 font-mono italic">{row.time}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <div className="bg-emerald-950/20 border border-emerald-900/30 rounded-xl p-6">
            <h3 className="text-emerald-400 text-sm font-semibold mb-6 uppercase tracking-widest leading-none">Security Status</h3>
            <div className="space-y-6">
              <div className="flex justify-between items-end border-b border-emerald-900/20 pb-2">
                 <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Encyption</span>
                 <span className="text-sm font-black text-white uppercase font-mono">AES-256</span>
              </div>
              <div className="flex justify-between items-end border-b border-emerald-900/20 pb-2">
                 <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Audit Trail</span>
                 <span className="text-sm font-black text-emerald-500 uppercase font-mono">ACTIVE</span>
              </div>
              <div className="flex justify-between items-end">
                 <span className="text-[10px] text-slate-500 uppercase font-black tracking-widest">Auth Level</span>
                 <span className="text-sm font-black text-indigo-400 uppercase font-mono">L-{role === 'ADMIN' ? '3' : '1'}</span>
              </div>
            </div>
          </div>

          <div className="bg-card-bg border border-slate-800 rounded-xl flex-1 p-6 flex flex-col">
            <h3 className="text-white text-sm font-semibold mb-6 uppercase tracking-wider">Traceability Chain</h3>
            <div className="flex-1 space-y-6">
              {[
                { label: 'Standar Acuan Nasional', sub: 'Last Verified: Jan 2024', active: true },
                { label: 'Laboratorium Kalibrasi (SIMK)', sub: 'ISO 17025 Compliance Active', active: true, subColor: 'emerald' },
                { label: 'End-User Device (Customer)', sub: 'Metrology OK', active: false },
              ].map((item, i, arr) => (
                <div key={i} className="flex items-start gap-4 relative">
                  <div className={cn(
                    "w-2.5 h-2.5 rounded-full mt-1.5 z-10 shrink-0 outline outline-4 outline-brand-bg",
                    item.active ? "bg-emerald-500" : "bg-slate-700 shadow-none"
                  )}></div>
                  {i < arr.length - 1 && <div className="absolute left-[4px] top-6 w-[2px] h-10 bg-slate-800"></div>}
                  <div>
                    <div className={cn("text-xs font-semibold", item.active ? "text-white" : "text-slate-500")}>{item.label}</div>
                    <div className={cn(
                      "text-[10px] mt-0.5 font-medium",
                      item.subColor === 'emerald' ? "text-emerald-500 font-mono" : "text-slate-600 uppercase tracking-tighter italic"
                    )}>
                      {item.sub}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};