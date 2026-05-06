import React from 'react';
import { 
  Activity, 
  LayoutDashboard, 
  Inbox, 
  PenTool, 
  FileText, 
  ShieldCheck, 
  LogOut,
  Settings
} from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { cn } from '../lib/utils';

export const Layout: React.FC<{
  children: React.ReactNode;
  currentView: string;
  setView: (v: string) => void;
}> = ({ children, currentView, setView }) => {
  const { logout, profile } = useAuth();
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard Metrologi', icon: LayoutDashboard, roles: ['ADMIN', 'TECHNICIAN', 'QUALITY_MANAGER'] },
    { id: 'certificates', label: 'Laporan & Autentikasi', icon: FileText, badge: '99+', roles: ['ADMIN', 'TECHNICIAN', 'QUALITY_MANAGER'] },
    { id: 'calibration', label: 'Proses Kalibrasi', icon: PenTool, roles: ['ADMIN', 'TECHNICIAN'] },
    { id: 'inventory', label: 'Manajemen Aset', icon: Inbox, roles: ['ADMIN', 'TECHNICIAN', 'QUALITY_MANAGER'] },
    { id: 'standards', label: 'Standar & Kepatuhan', icon: ShieldCheck, roles: ['ADMIN', 'QUALITY_MANAGER'] },
    { id: 'users', label: 'Kontrol Akses', icon: Settings, roles: ['ADMIN'] },
  ].filter(item => item.roles.includes(profile?.role || 'TECHNICIAN'));

  return (
    <div className="flex h-screen bg-brand-bg text-slate-300 overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-sidebar-bg border-r border-slate-800 flex flex-col pt-6">
        <div className="px-6 flex items-center gap-3 mb-8">
          <div className="w-8 h-8 bg-emerald-600 rounded flex items-center justify-center font-bold text-white">C</div>
          <span className="text-white font-semibold tracking-tight text-lg italic font-serif">SIMK - ISO 17025</span>
        </div>
        
        <nav className="flex-1 px-4 space-y-1">
          <div className="text-[10px] uppercase tracking-widest text-slate-500 font-bold mb-2 mt-4 px-3">Dashboard Utama</div>
          {menuItems.map((item) => (
            <button
              key={item.id}
              onClick={() => setView(item.id)}
              className={cn(
                "flex w-full items-center justify-between px-3 py-2 text-sm font-medium rounded-md transition-all group",
                currentView === item.id 
                  ? "bg-slate-800/50 text-emerald-400 border border-emerald-900/30" 
                  : "text-slate-400 hover:text-slate-200"
              )}
            >
              <div className="flex items-center gap-3">
                <item.icon className={cn("h-5 w-5", currentView === item.id ? "text-emerald-400" : "text-slate-500 group-hover:text-slate-300")} />
                {item.label}
              </div>
              {item.badge && (
                <span className="bg-emerald-950 text-emerald-400 text-[10px] px-1.5 py-0.5 rounded border border-emerald-800/50">{item.badge}</span>
              )}
            </button>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <div className="bg-slate-900 rounded-lg p-3 border border-emerald-900/30 mb-4">
            <div className="text-[10px] text-emerald-500 font-bold uppercase mb-1">Status Sistem</div>
            <div className="text-xs text-slate-400 flex items-center gap-2 italic">
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span> Terhubung Cloud-Sync
            </div>
          </div>
          <button 
            onClick={logout}
            className="flex w-full items-center gap-3 px-4 py-2 text-sm font-medium text-slate-400 hover:text-red-400 transition-colors"
          >
            <LogOut className="h-4 w-4" />
            Keluar Sistem
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-slate-800 flex items-center justify-between px-8 bg-sidebar-bg/80 backdrop-blur shrink-0">
          <div className="flex items-center gap-8">
            <h2 className="text-xl font-serif italic text-white">MedCalibrate Pro Overlay</h2>
            <div className="flex items-center gap-4 text-xs font-mono">
              <span className="text-slate-500">Role:</span>
              <span className="px-2 py-0.5 bg-indigo-950 text-indigo-400 border border-indigo-800 rounded uppercase tracking-tighter">
                {profile?.role || 'TECHNICIAN'}
              </span>
            </div>
          </div>
          <div className="flex items-center gap-6">
            <div className="flex flex-col text-right">
              <span className="text-xs font-bold text-white">{profile?.displayName}</span>
              <span className="text-[10px] text-slate-500">Auditor-Ready ID: #{profile?.uid?.slice(0, 5)}</span>
            </div>
            <div className="w-10 h-10 rounded-full bg-slate-800 border border-slate-700 flex items-center justify-center font-bold text-emerald-500">
               {profile?.displayName?.[0]}
            </div>
          </div>
        </header>

        <div className="flex-1 overflow-y-auto p-8 bg-brand-bg">
          <div className="max-w-7xl mx-auto space-y-6">
             {children}
          </div>
        </div>

        <footer className="flex justify-between items-center text-[10px] text-slate-600 bg-slate-900/50 p-3 px-8 border-t border-slate-800">
          <div className="flex gap-6 italic">
            <span>Audit Trail: <span className="text-slate-400 uppercase tracking-tighter">Enabled</span></span>
            <span>Server: <span className="text-slate-400 uppercase tracking-tighter">JKT-Central-01</span></span>
          </div>
          <div className="flex items-center gap-2">
            <div className="w-1.5 h-1.5 rounded-full bg-emerald-500"></div>
            <span className="font-mono">v2.8.5 ISO-17025 MODULE</span>
          </div>
        </footer>
      </main>
    </div>
  );
};
