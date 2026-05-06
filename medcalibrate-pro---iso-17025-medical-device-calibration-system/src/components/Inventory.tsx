import React, { useState, useEffect } from 'react';
import { collection, getDocs, query, orderBy, where } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Search, Inbox, Filter, MoreVertical, Plus, Tag, MapPin } from 'lucide-react';
import { cn } from '../lib/utils';

export const Inventory = () => {
  const [devices, setDevices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');

  useEffect(() => {
    const fetchDevices = async () => {
      try {
        const q = query(collection(db, 'devices'), orderBy('name', 'asc'));
        const snap = await getDocs(q);
        setDevices(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchDevices();
  }, []);

  const filtered = devices.filter(d => 
    d.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
    d.serialNumber.toLowerCase().includes(searchTerm.toLowerCase())
  );

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic text-white leading-none">Master Data Alat</h1>
          <p className="text-slate-500 mt-2 uppercase tracking-widest text-[10px] font-bold">Database Inventaris Alat Medis Terkalibrasi</p>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-950/20 uppercase text-xs tracking-widest">
          <Plus className="h-4 w-4" />
          Registrasi Alat Baru
        </button>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-1 space-y-6">
          <div className="bg-card-bg border border-slate-800 rounded-xl p-5">
            <h3 className="text-[10px] font-black text-slate-500 uppercase tracking-widest mb-4">Filter Kategori</h3>
            <div className="space-y-2">
              {['Life Support', 'Diagnostic', 'Therapeutic', 'Laboratory'].map(cat => (
                <button key={cat} className="w-full flex items-center justify-between p-3 rounded-lg bg-slate-900 border border-slate-800 text-xs text-slate-400 hover:border-emerald-500/50 transition-all">
                  {cat}
                  <span className="text-[10px] bg-slate-800 px-2 py-0.5 rounded text-slate-500">24</span>
                </button>
              ))}
            </div>
          </div>
          
          <div className="bg-emerald-950/10 border border-emerald-900/20 rounded-xl p-5">
             <h3 className="text-emerald-500 text-[10px] font-black uppercase tracking-widest mb-4 flex items-center gap-2">
                <Tag className="h-3 w-3" /> Quick Stats
             </h3>
             <div className="space-y-4">
                <div className="flex justify-between items-end border-b border-emerald-900/10 pb-2">
                   <span className="text-[10px] text-slate-500 font-bold uppercase">Total Alat</span>
                   <span className="text-xl font-serif text-white">{devices.length}</span>
                </div>
                <div className="flex justify-between items-end">
                   <span className="text-[10px] text-slate-500 font-bold uppercase">Due for Cal</span>
                   <span className="text-xl font-serif text-amber-500">08</span>
                </div>
             </div>
          </div>
        </div>

        <div className="lg:col-span-3 bg-card-bg rounded-xl border border-slate-800 shadow-3xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-800 bg-slate-900/50 flex items-center gap-4">
            <Search className="h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari S/N, Merk, atau ID Alat..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="bg-transparent border-none outline-none text-xs text-slate-300 w-full placeholder:text-slate-600"
            />
            <button className="p-2 border border-slate-800 rounded-lg text-slate-500 hover:text-white transition-colors">
              <Filter className="h-4 w-4" />
            </button>
          </div>
          
          <div className="flex-1 overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-900/30 border-b border-slate-800 text-[10px] font-black text-slate-600 uppercase tracking-widest">
                <tr>
                  <th className="px-6 py-4">Informasi Alat</th>
                  <th className="px-6 py-4">Kategori</th>
                  <th className="px-6 py-4">Kepemilikan (RS/Klinik)</th>
                  <th className="px-6 py-4 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/50">
                {loading ? (
                   [1, 2, 3, 4].map(i => (
                    <tr key={i} className="animate-pulse">
                      <td colSpan={4} className="px-6 py-8"><div className="h-4 bg-slate-800/20 rounded w-full"></div></td>
                    </tr>
                  ))
                ) : filtered.map(d => (
                  <tr key={d.id} className="hover:bg-slate-800/20 transition-colors group">
                    <td className="px-6 py-6">
                      <div className="flex items-center gap-4">
                        <div className="w-10 h-10 rounded-lg bg-slate-900 border border-slate-800 flex items-center justify-center text-emerald-500">
                          <Inbox className="h-5 w-5" />
                        </div>
                        <div>
                          <div className="font-bold text-slate-200">{d.name}</div>
                          <div className="text-[10px] text-slate-500 font-mono italic uppercase">
                            {d.manufacturer} {d.model} • <span className="text-emerald-500/70">S/N: {d.serialNumber}</span>
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="px-6 py-6">
                       <span className="px-2 py-1 bg-slate-900 border border-slate-800 rounded text-[9px] font-black text-slate-500 uppercase tracking-widest">
                        {d.deviceType?.replace('_', ' ')}
                       </span>
                    </td>
                    <td className="px-6 py-6">
                       <div className="flex items-center gap-2 text-slate-400">
                          <MapPin className="h-3 w-3 text-slate-600" />
                          <span className="text-xs">RSUD Jakarta Pusat</span>
                       </div>
                    </td>
                    <td className="px-6 py-6 text-right">
                       <span className="px-3 py-1 bg-emerald-500/10 border border-emerald-900/30 text-emerald-500 text-[9px] font-black uppercase tracking-[0.2em] rounded-full">
                        CALIBRATED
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
};
