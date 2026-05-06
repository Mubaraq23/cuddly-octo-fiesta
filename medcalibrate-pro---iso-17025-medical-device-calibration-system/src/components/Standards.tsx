import React, { useState, useEffect } from 'react';
import { ShieldCheck, Calendar, Hash, ArrowUpRight, Plus } from 'lucide-react';
import { formatDate } from '../lib/utils';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const Standards = () => {
  const [standards, setStandards] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchStandards = async () => {
      try {
        const q = query(collection(db, 'standards'), orderBy('name', 'asc'));
        const snap = await getDocs(q);
        setStandards(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchStandards();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic text-white leading-none">Traceability & Compliance</h1>
          <p className="text-slate-500 mt-2 uppercase tracking-widest text-[10px] font-bold">Rantai Ketertelusuran Metrologi Internasional</p>
        </div>
        <button className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-950/20 uppercase text-xs tracking-widest">
          <Plus className="h-4 w-4" />
          Registrasi Standar
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          [1, 2, 3].map(i => (
            <div key={i} className="h-64 bg-slate-900 border border-slate-800 rounded-xl animate-pulse" />
          ))
        ) : standards.map((std) => (
          <div key={std.id} className="bg-card-bg p-6 rounded-xl border border-slate-800 shadow-2xl hover:border-slate-700 transition-all group overflow-hidden">
            <div className="flex justify-between items-start mb-6">
              <div className="p-3 bg-emerald-500/10 rounded-xl text-emerald-500 border border-emerald-900/30">
                <ShieldCheck className="h-6 w-6" />
               </div>
              <button className="text-slate-700 hover:text-emerald-400 transition-colors">
                <ArrowUpRight className="h-5 w-5" />
              </button>
            </div>
            
            <h3 className="font-serif italic text-white text-xl mb-1">{std.name}</h3>
            <p className="text-xs text-slate-500 uppercase tracking-widest font-bold font-mono">Model: {std.model} • SN: {std.serialNumber || std.sn}</p>

            <div className="space-y-4 mt-8 pt-6 border-t border-slate-800/50">
              <div className="flex items-center gap-3 text-[10px]">
                <Hash className="h-3 w-3 text-slate-600" />
                <span className="text-slate-500 uppercase font-bold tracking-tighter">Cert No:</span>
                <span className="font-mono text-emerald-500 font-bold ml-auto">{std.certNumber || std.cert}</span>
              </div>
              <div className="flex items-center gap-3 text-[10px]">
                <Calendar className="h-3 w-3 text-slate-600" />
                <span className="text-slate-500 uppercase font-bold tracking-tighter">Next Calibration:</span>
                <span className="font-mono text-rose-500 font-bold ml-auto">{formatDate(std.nextCalibration || std.nextCal)}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="p-12 border border-dashed border-slate-800 rounded-3xl flex flex-col items-center justify-center text-center bg-slate-900/30 group cursor-pointer hover:bg-slate-900/50 transition-all">
        <div className="w-16 h-16 bg-slate-800 rounded-full flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
             <ShieldCheck className="h-8 w-8 text-slate-600" />
        </div>
        <p className="text-slate-500 text-xs font-bold uppercase tracking-widest max-w-[220px] leading-relaxed">
            Traceability Chain Expansion <br/> Tambah unit standar acuan baru.
        </p>
      </div>
    </div>
  );
};
