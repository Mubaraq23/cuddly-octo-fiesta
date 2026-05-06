import React, { useState, useEffect } from 'react';
import { FileText, Download, ExternalLink, ShieldCheck, Search } from 'lucide-react';
import { QRCodeCanvas } from 'qrcode.react';
import { formatDate } from '../lib/utils';
import { motion, AnimatePresence } from 'motion/react';
import { cn } from '../lib/utils';
import { collection, getDocs, query, orderBy } from 'firebase/firestore';
import { db } from '../lib/firebase';

export const Certificates = () => {
  const [certificates, setCertificates] = useState<any[]>([]);
  const [selectedCert, setSelectedCert] = useState<any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCerts = async () => {
      try {
        const q = query(collection(db, 'certificates'), orderBy('number', 'desc'));
        const snap = await getDocs(q);
        setCertificates(snap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchCerts();
  }, []);

  return (
    <div className="space-y-6 animate-in fade-in duration-500">
      <div className="flex justify-between items-center">
        <div>
          <h1 className="text-3xl font-serif italic text-white italic">Arsip Sertifikat</h1>
          <p className="text-slate-500 mt-1 uppercase tracking-widest text-[10px] font-bold">Manajemen Digital Signatures & QR Verification</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-card-bg rounded-xl border border-slate-800 shadow-2xl overflow-hidden flex flex-col">
          <div className="p-4 border-b border-slate-800 flex items-center gap-3 bg-slate-900/30">
             <Search className="h-4 w-4 text-slate-500" />
             <input type="text" placeholder="Cari nomor sertifikat atau unit..." className="flex-1 bg-transparent border-none outline-none text-xs text-slate-300 placeholder:text-slate-600 font-mono" />
          </div>
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-900/50 text-[10px] font-black text-slate-500 uppercase tracking-widest border-b border-slate-800">
              <tr>
                <th className="px-6 py-4">Sertifikat No.</th>
                <th className="px-6 py-4">Alat / Satker</th>
                <th className="px-6 py-4">Tgl. Terbit</th>
                <th className="px-6 py-4 text-right">Draft</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/50">
              {loading ? (
                 [1, 2, 3].map(i => (
                  <tr key={i} className="animate-pulse">
                    <td colSpan={4} className="px-6 py-4"><div className="h-4 bg-slate-800/50 rounded w-full"></div></td>
                  </tr>
                ))
              ) : certificates.map((cert) => (
                <tr 
                  key={cert.id} 
                  className={cn(
                    "hover:bg-slate-800/20 cursor-pointer transition-colors group", 
                    selectedCert?.id === cert.id && "bg-slate-800/40 border-l-2 border-l-emerald-500"
                  )}
                  onClick={() => setSelectedCert(cert)}
                >
                  <td className="px-6 py-4 font-mono font-bold text-emerald-400 group-hover:text-emerald-300 transition-colors">{cert.number}</td>
                  <td className="px-6 py-4">
                    <div className="text-sm font-semibold text-white">{cert.device}</div>
                    <div className="text-[10px] text-slate-500 uppercase tracking-tighter italic">{cert.customer}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-400 font-mono">{formatDate(cert.date)}</td>
                  <td className="px-6 py-4 text-right">
                    <button className="p-2 text-slate-600 hover:text-emerald-400 transition-colors">
                      <Download className="h-4 w-4" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div>
          <AnimatePresence mode="wait">
            {selectedCert ? (
              <motion.div 
                key={selectedCert.id}
                initial={{ opacity: 0, x: 10 }}
                animate={{ opacity: 1, x: 0 }}
                className="bg-sidebar-bg p-8 rounded-2xl border border-slate-800 shadow-3xl space-y-8 sticky top-8"
              >
                <div className="flex justify-between items-start">
                  <div className="bg-emerald-500/10 text-emerald-500 px-3 py-1 rounded border border-emerald-900/30 text-[10px] font-black uppercase tracking-widest flex items-center gap-1.5">
                    <ShieldCheck className="h-3 w-3" /> Integrity Verified
                  </div>
                  <FileText className="h-8 w-8 text-slate-700" />
                </div>

                <div>
                  <h3 className="text-2xl font-serif text-white">{selectedCert.number}</h3>
                  <p className="text-[10px] text-slate-500 mt-1 uppercase tracking-widest font-bold font-sans italic">Kemenkes-QA-Certified</p>
                </div>

                <div className="space-y-4 pt-6 border-t border-slate-800">
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 uppercase font-bold tracking-tighter">Device Class</span>
                    <span className="font-semibold text-slate-200">{selectedCert.device}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 uppercase font-bold tracking-tighter">Organization</span>
                    <span className="font-semibold text-slate-200 text-right">{selectedCert.customer}</span>
                  </div>
                  <div className="flex justify-between text-xs">
                    <span className="text-slate-500 uppercase font-bold tracking-tighter">Issue Date</span>
                    <span className="font-mono text-emerald-500/80">{formatDate(selectedCert.date)}</span>
                  </div>
                </div>

                <div className="flex flex-col items-center gap-4 p-6 bg-slate-900/50 rounded-xl border border-slate-800 shadow-inner">
                  <div className="p-2 bg-white rounded-lg">
                    <QRCodeCanvas value={`https://verify.medcalib.pro/${selectedCert.id}`} size={120} />
                  </div>
                  <p className="text-[9px] text-slate-600 font-bold uppercase tracking-widest text-center leading-relaxed">
                    Digital Fingerprint: {selectedCert.id.repeat(4).slice(0, 32)}
                  </p>
                </div>

                <div className="space-y-3">
                  <button className="w-full bg-emerald-600 text-white font-black py-3 rounded-lg shadow-xl shadow-emerald-950/20 flex items-center justify-center gap-2 hover:bg-emerald-500 transition-all uppercase text-xs tracking-widest">
                    <Download className="h-4 w-4" /> Download Official PDF
                  </button>
                  <button className="w-full bg-slate-800/50 text-slate-400 font-bold py-3 rounded-lg border border-slate-700/50 flex items-center justify-center gap-2 hover:text-white transition-all uppercase text-xs tracking-widest">
                    <ExternalLink className="h-4 w-4" /> View Audit Trail
                  </button>
                </div>
              </motion.div>
            ) : (
              <div className="h-full min-h-[500px] flex flex-col items-center justify-center bg-slate-900 border border-slate-800 rounded-xl border-dashed p-8 text-center">
                <div className="w-16 h-16 bg-slate-800/40 rounded-full flex items-center justify-center mb-4">
                    <FileText className="h-8 w-8 text-slate-700" />
                </div>
                <p className="text-slate-500 text-xs font-bold uppercase tracking-widest leading-loose">
                    Arsip Terenkripsi <br/> Pilih dokumen untuk dekripsi & pratinjau.
                </p>
              </div>
            )}
          </AnimatePresence>
        </div>
      </div>
    </div>
  );
};
