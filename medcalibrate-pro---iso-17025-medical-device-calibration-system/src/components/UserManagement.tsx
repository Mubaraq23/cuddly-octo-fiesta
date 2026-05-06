import React, { useState, useEffect } from 'react';
import { collection, getDocs, addDoc, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { UserPlus, Shield, User, Mail, Search, MoreVertical, X, Database } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { UserRole } from '../types';
import { seedDatabase } from '../lib/seedData';

export const UserManagement = () => {
  const [users, setUsers] = useState<any[]>([]);
  const [showAddModal, setShowAddModal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [isSeeding, setIsSeeding] = useState(false);

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSeed = async () => {
    setIsSeeding(true);
    try {
      await seedDatabase();
      alert('Data dummy berhasil ditambahkan!');
      fetchUsers();
    } catch (error) {
      console.error(error);
      alert('Gagal menambahkan data dummy.');
    } finally {
      setIsSeeding(false);
    }
  };

  const fetchUsers = async () => {
    try {
      const q = query(collection(db, 'users'), orderBy('displayName', 'asc'));
      const snapshot = await getDocs(q);
      setUsers(snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() })));
    } catch (error) {
      console.error("Error fetching users:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic text-white leading-none">Internal Access Control</h1>
          <p className="text-slate-500 mt-2 uppercase tracking-widest text-[10px] font-bold">Otorisasi & Manajemen Personel Laboratorium</p>
        </div>
        <div className="flex gap-3">
          <button 
            onClick={handleSeed}
            disabled={isSeeding}
            className="flex items-center gap-2 bg-slate-800 text-slate-400 px-5 py-2.5 rounded-lg font-bold hover:bg-slate-700 transition-all border border-slate-700 uppercase text-xs tracking-widest disabled:opacity-50"
          >
            <Database className="h-4 w-4" />
            {isSeeding ? 'Seeding...' : 'Seed Data'}
          </button>
          <button 
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 bg-emerald-600 text-white px-5 py-2.5 rounded-lg font-bold hover:bg-emerald-500 transition-all shadow-lg shadow-emerald-950/20 uppercase text-xs tracking-widest"
          >
            <UserPlus className="h-4 w-4" />
            Tambah Personel
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        <div className="lg:col-span-3 bg-card-bg rounded-xl border border-slate-800 shadow-2xl overflow-hidden">
          <div className="p-4 border-b border-slate-800 bg-slate-900/30 flex items-center gap-3">
            <Search className="h-4 w-4 text-slate-500" />
            <input 
              type="text" 
              placeholder="Cari berdasarkan nama atau email..." 
              className="bg-transparent border-none outline-none text-xs text-slate-300 w-full placeholder:text-slate-600"
            />
          </div>
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-900/50 border-b border-slate-800 text-[10px] font-black text-slate-500 uppercase tracking-widest">
              <tr>
                <th className="px-6 py-4">Nama Personel</th>
                <th className="px-6 py-4">Privilege Role</th>
                <th className="px-6 py-4">Status Akun</th>
                <th className="px-6 py-4 text-right">Aksi</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-6 py-8"><div className="h-4 bg-slate-800/50 rounded w-full"></div></td>
                  </tr>
                ))
              ) : users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-800/20 transition-colors group">
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-slate-800 flex items-center justify-center font-bold text-emerald-500 border border-slate-700">
                        {u.displayName?.[0] || 'U'}
                      </div>
                      <div>
                        <div className="font-semibold text-slate-200">{u.displayName}</div>
                        <div className="text-[10px] text-slate-500 font-mono">{u.email}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className={cn(
                      "inline-flex items-center gap-1.5 px-3 py-1 rounded border text-[10px] font-bold uppercase tracking-widest",
                      u.role === 'ADMIN' ? "bg-indigo-950/40 border-indigo-900/50 text-indigo-400" :
                      u.role === 'QUALITY_MANAGER' ? "bg-amber-950/40 border-amber-900/50 text-amber-500" :
                      "bg-emerald-950/40 border-emerald-900/50 text-emerald-500"
                    )}>
                      <Shield className="h-3 w-3" />
                      {u.role?.replace('_', ' ')}
                    </div>
                  </td>
                  <td className="px-6 py-6">
                    <div className="flex items-center gap-2">
                       <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                       <span className="text-[10px] text-slate-400 uppercase font-bold">Active Activity</span>
                    </div>
                  </td>
                  <td className="px-6 py-6 text-right">
                    <button className="p-2 text-slate-700 hover:text-white transition-colors">
                      <MoreVertical className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="space-y-6">
          <div className="bg-indigo-950/20 border border-indigo-900/30 rounded-xl p-6">
            <h3 className="text-indigo-400 text-[10px] font-black uppercase tracking-widest mb-4">Role Distribution</h3>
            <div className="space-y-3">
              {[
                { label: 'Technicians', count: 12, color: 'emerald' },
                { label: 'Quality Managers', count: 3, color: 'amber' },
                { label: 'System Admins', count: 2, color: 'indigo' },
              ].map(stat => (
                <div key={stat.label} className="flex justify-between items-end">
                  <span className="text-[10px] text-slate-500 font-bold uppercase tracking-tighter">{stat.label}</span>
                  <span className="text-xl font-serif text-white">{stat.count}</span>
                </div>
              ))}
            </div>
          </div>
          
          <div className="bg-slate-900 rounded-xl p-6 border border-slate-800">
             <h3 className="text-slate-500 text-[10px] font-black uppercase tracking-widest mb-4">Security Log</h3>
             <div className="space-y-4">
                {[1, 2, 3].map(i => (
                  <div key={i} className="text-[10px] leading-relaxed">
                    <span className="text-emerald-500 font-mono">14:22:10</span>
                    <p className="text-slate-400 mt-0.5">Admin authorized new certificate emission for S/N #AL809.</p>
                  </div>
                ))}
             </div>
          </div>
        </div>
      </div>

      <AnimatePresence>
        {showAddModal && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="absolute inset-0 bg-black/60 backdrop-blur-sm"
              onClick={() => setShowAddModal(false)}
            />
            <motion.div 
              initial={{ scale: 0.95, opacity: 0, y: 20 }}
              animate={{ scale: 1, opacity: 1, y: 0 }}
              exit={{ scale: 0.95, opacity: 0, y: 20 }}
              className="relative w-full max-w-lg bg-sidebar-bg border border-slate-800 rounded-2xl shadow-3xl p-8"
            >
              <div className="flex justify-between items-start mb-8">
                <div>
                  <h2 className="text-2xl font-serif italic text-white leading-none">Register New Staff</h2>
                  <p className="text-[10px] text-slate-500 mt-2 uppercase tracking-widest font-bold">Laboratorium Authorization Module</p>
                </div>
                <button onClick={() => setShowAddModal(false)} className="text-slate-500 hover:text-white border border-slate-800 p-2 rounded-lg">
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form className="space-y-6" onSubmit={(e) => { e.preventDefault(); setShowAddModal(false); }}>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Nama Lengkap</label>
                  <input type="text" required className="w-full bg-slate-900 border border-slate-700/50 rounded-lg p-2.5 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none" placeholder="e.g. Dani Ramadhani" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Alamat Email</label>
                  <input type="email" required className="w-full bg-slate-900 border border-slate-700/50 rounded-lg p-2.5 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none font-mono" placeholder="dani@medcalib.pro" />
                </div>
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest">Privilege Role</label>
                  <select className="w-full bg-slate-900 border border-slate-700/50 rounded-lg p-2.5 text-sm text-slate-200 focus:ring-1 focus:ring-emerald-500 outline-none appearance-none">
                    <option value="TECHNICIAN">TECHNICIAN</option>
                    <option value="QUALITY_MANAGER">QUALITY MANAGER</option>
                    <option value="ADMIN">ADMINISTRATOR</option>
                  </select>
                </div>

                <div className="pt-6 border-t border-slate-800/50">
                  <button type="submit" className="w-full py-3 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all shadow-xl shadow-emerald-950/20 uppercase tracking-widest">
                    Terbitkan Otorisasi Personel
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
};
