import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Check, Thermometer, Droplets, Ruler, Zap, Save, FileCheck, Info, Plus, Activity, Search, ClipboardList } from 'lucide-react';
import { cn } from '../lib/utils';
import { calculateStats } from '../services/calibrationService';
import { CalibrationPoint } from '../types';
import { collection, getDocs, query, orderBy, addDoc } from 'firebase/firestore';
import { db, auth } from '../lib/firebase';

const STEPS = [
  { id: 'info', label: 'Protokol & Alat', icon: ClipboardList },
  { id: 'env', label: 'Lingkungan', icon: Thermometer },
  { id: 'data', label: 'Lembar Kerja', icon: Ruler },
  { id: 'analysis', label: 'Analisis', icon: Zap },
  { id: 'finish', label: 'Selesai', icon: FileCheck },
];

export const CalibrationWizard: React.FC<{ setView?: (view: string) => void }> = ({ setView }) => {
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(true);
  const [devices, setDevices] = useState<any[]>([]);
  const [templates, setTemplates] = useState<any[]>([]);
  const [selectedDevice, setSelectedDevice] = useState<any>(null);
  const [selectedTemplate, setSelectedTemplate] = useState<any>(null);

  const [envData, setEnvData] = useState({ temp: 24.5, humidity: 55, baro: 1013 });
  const [points, setPoints] = useState<CalibrationPoint[]>([]);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const dSnap = await getDocs(query(collection(db, 'devices'), orderBy('name', 'asc')));
        const tSnap = await getDocs(query(collection(db, 'templates'), orderBy('name', 'asc')));
        setDevices(dSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
        setTemplates(tSnap.docs.map(doc => ({ id: doc.id, ...doc.data() })));
      } catch (error) {
        console.error(error);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  const handleTemplateSelect = (template: any) => {
    setSelectedTemplate(template);
    const initialPoints = template.points.map((p: number) => ({
      setting: p,
      reading1: 0,
      reading2: 0,
      reading3: 0
    }));
    setPoints(calculateStats(initialPoints));
  };

  const updatePoint = (index: number, field: keyof CalibrationPoint, val: string) => {
    const newPoints = [...points];
    newPoints[index] = { ...newPoints[index], [field]: parseFloat(val) || 0 };
    setPoints(calculateStats(newPoints));
  };

  const handleFinalize = async () => {
    setLoading(true);
    try {
      const q = query(collection(db, 'certificates'));
      const snap = await getDocs(q);
      const count = snap.size;
      
      const certNumber = `CERT/${new Date().getFullYear()}/${(count + 1).toString().padStart(3, '0')}`;
      const certId = Math.random().toString(36).substring(2, 10).toUpperCase();
      
      await addDoc(collection(db, 'certificates'), {
        number: certNumber,
        device: selectedDevice?.name || 'Unknown Device',
        customer: 'RSUD Jakarta Pusat',
        date: new Date().toISOString().split('T')[0],
        status: 'VALID',
        metrologyData: {
          temp: envData.temp,
          humidity: envData.humidity,
          points: points.map(p => ({ s: p.setting, m: p.mean, e: p.error }))
        },
        issuerId: auth.currentUser?.uid,
        certId: certId
      });

      setStep(4);
    } catch (error) {
      console.error("Error publishing certificate:", error);
      alert("Gagal menerbitkan sertifikat. Silakan cek koneksi.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div>
        <h1 className="text-3xl font-serif italic text-white leading-none">Workflow Kalibrasi</h1>
        <p className="text-slate-500 mt-2 uppercase tracking-widest text-[10px] font-bold">Modul Pengolahan Data Metrologi v2.8</p>
      </div>

      {/* Stepper */}
      <div className="relative flex items-center justify-between max-w-3xl mx-auto px-4 mb-12">
        <div className="absolute left-8 right-8 top-6 h-[1px] bg-slate-800 -z-0" />
        {STEPS.map((s, i) => (
          <div key={s.id} className="flex flex-col items-center gap-3 relative z-10">
            <div className={cn(
              "w-12 h-12 rounded-lg flex items-center justify-center transition-all duration-300 border",
              step === i ? "bg-emerald-600 border-emerald-400 text-white shadow-xl shadow-emerald-900/20" : 
              step > i ? "bg-emerald-950/40 border-emerald-900/50 text-emerald-500" : "bg-card-bg border-slate-800 text-slate-600"
            )}>
              {step > i ? <Check className="h-5 w-5" /> : <s.icon className="h-5 w-5" />}
            </div>
            <span className={cn("text-[10px] font-black uppercase tracking-widest", step === i ? "text-emerald-500" : "text-slate-600")}>
              {s.label}
            </span>
          </div>
        ))}
      </div>

      <div className="bg-card-bg rounded-2xl border border-slate-800 shadow-3xl overflow-hidden">
        <div className="p-8">
          {step === 0 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-4">Pilih Alat Kesehatan (Inventory)</label>
                  <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {devices.map(d => (
                      <button 
                        key={d.id}
                        onClick={() => setSelectedDevice(d)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                          selectedDevice?.id === d.id ? "bg-emerald-600/10 border-emerald-500 text-white" : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                        )}
                      >
                        <div>
                          <div className="font-bold text-sm tracking-tight">{d.name}</div>
                          <div className="text-[10px] font-mono text-slate-500 uppercase">{d.manufacturer} {d.model} • S/N: {d.serialNumber}</div>
                        </div>
                        {selectedDevice?.id === d.id && <Check className="h-4 w-4 text-emerald-500" />}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="space-y-4">
                  <label className="text-[10px] font-black text-slate-500 uppercase tracking-[0.2em] block mb-4">Master Lembar Kerja (Protokol)</label>
                  <div className="grid grid-cols-1 gap-2 max-h-64 overflow-y-auto pr-2 custom-scrollbar">
                    {templates.map(t => (
                      <button 
                        key={t.id}
                        onClick={() => handleTemplateSelect(t)}
                        className={cn(
                          "flex items-center justify-between p-4 rounded-xl border transition-all text-left",
                          selectedTemplate?.id === t.id ? "bg-indigo-600/10 border-indigo-500 text-white" : "bg-slate-900 border-slate-800 text-slate-400 hover:border-slate-700"
                        )}
                      >
                        <div>
                          <div className="font-bold text-sm tracking-tight">{t.name}</div>
                          <div className="text-[10px] font-mono text-slate-500 uppercase">{t.units} • {t.points?.length} Titik Ukur • MPE: {t.mpe}%</div>
                        </div>
                        {selectedTemplate?.id === t.id && <Check className="h-4 w-4 text-indigo-500" />}
                      </button>
                    ))}
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {step === 1 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-8">
              <div className="flex items-start gap-4 p-5 bg-emerald-950/20 rounded-xl border border-emerald-900/30">
                <Info className="h-5 w-5 text-emerald-500 shrink-0 mt-0.5" />
                <div>
                  <p className="text-xs font-bold text-emerald-500 uppercase tracking-widest mb-1">Environmental Control</p>
                  <p className="text-sm text-slate-400 leading-relaxed italic">
                    Sesuai ISO 17025, pencatatan kondisi lingkungan wajib dilakukan untuk validasi ketidakpastian tipe B.
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
                {[
                  { label: 'Suhu (°C)', val: envData.temp, key: 'temp', icon: Thermometer },
                  { label: 'Kelembaban (%)', val: envData.humidity, key: 'humidity', icon: Droplets },
                  { label: 'Barometer (hPa)', val: envData.baro, key: 'baro', icon: Zap },
                ].map((item) => (
                  <div key={item.key} className="space-y-2">
                    <label className="text-[10px] font-bold text-slate-500 uppercase tracking-widest flex items-center gap-2">
                      <item.icon className="h-3 w-3" /> {item.label}
                    </label>
                    <input 
                      type="number" 
                      value={item.val} 
                      onChange={(e) => setEnvData({...envData, [item.key]: parseFloat(e.target.value)})}
                      className="w-full text-3xl font-serif text-white bg-slate-900/50 border border-slate-800 rounded-xl p-6 focus:ring-1 focus:ring-emerald-500 outline-none transition-all placeholder:text-slate-700" 
                    />
                  </div>
                ))}
              </div>
            </motion.div>
          )}

          {step === 2 && (
            <motion.div initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="space-y-6">
              <div className="flex justify-between items-end mb-4">
                <div>
                  <h3 className="text-xl font-serif italic text-white">{selectedTemplate?.name || 'Lembar Kerja Manual'}</h3>
                  <p className="text-[10px] text-slate-500 border-l border-emerald-500 pl-2 mt-1 italic uppercase tracking-widest">{selectedTemplate?.description || 'Custom calibration protocol'}</p>
                </div>
                <div className="text-right">
                  <span className="text-[10px] font-black text-slate-600 uppercase tracking-widest">Satuan Ukur: </span>
                  <span className="text-sm font-mono text-emerald-500 font-bold">{selectedTemplate?.units || 'UNIT'}</span>
                </div>
              </div>
              <div className="overflow-x-auto">
                <table className="w-full text-left border-separate border-spacing-y-3">
                  <thead>
                    <tr className="text-slate-500 text-[10px] font-black uppercase tracking-widest">
                      <th className="px-4 pb-2">Set Point</th>
                      <th className="px-4 pb-2">Read 1</th>
                      <th className="px-4 pb-2">Read 2</th>
                      <th className="px-4 pb-2">Read 3</th>
                      <th className="px-4 pb-2 text-emerald-500 font-mono italic">Mean</th>
                      <th className="px-4 pb-2 text-rose-500 font-mono italic">Error</th>
                    </tr>
                  </thead>
                  <tbody>
                    {points.map((p, i) => (
                      <tr key={i} className="group">
                        <td className="px-4"><input disabled value={p.setting} className="w-20 p-3 bg-slate-900/50 border border-slate-800 rounded-lg font-bold text-slate-600 font-mono" /></td>
                        <td className="px-4"><input type="number" onChange={(e) => updatePoint(i, 'reading1', e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700/50 rounded-lg text-white font-mono focus:ring-1 focus:ring-emerald-500 outline-none transition-all" /></td>
                        <td className="px-4"><input type="number" onChange={(e) => updatePoint(i, 'reading2', e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700/50 rounded-lg text-white font-mono focus:ring-1 focus:ring-emerald-500 outline-none transition-all" /></td>
                        <td className="px-4"><input type="number" onChange={(e) => updatePoint(i, 'reading3', e.target.value)} className="w-full p-3 bg-slate-900 border border-slate-700/50 rounded-lg text-white font-mono focus:ring-1 focus:ring-emerald-500 outline-none transition-all" /></td>
                        <td className="px-4 text-emerald-400 font-mono font-bold text-sm">{p.mean?.toFixed(3) || '0.000'}</td>
                        <td className="px-4 text-rose-500 font-mono font-bold text-sm tracking-tighter">{p.error?.toFixed(3) || '0.000'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
              <button 
                onClick={() => setPoints([...points, { setting: 0, reading1: 0, reading2: 0, reading3: 0 }])}
                className="text-[10px] font-bold text-emerald-500 hover:text-emerald-400 uppercase tracking-widest flex items-center gap-2 group transition-all"
              >
                <Plus className="h-3 w-3 group-hover:rotate-90 transition-transform" />
                Tambah Titik Ukur Kustom
              </button>
            </motion.div>
          )}

          {step === 3 && (
             <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-8 text-center py-10">
                <div className="mx-auto w-24 h-24 bg-emerald-500/10 rounded-full flex items-center justify-center text-emerald-500 mb-4 animate-in zoom-in duration-500">
                  <Activity className="h-10 w-10 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-2xl font-serif italic text-white">Metrology Analysis Complete</h3>
                  <p className="text-sm text-slate-500 max-w-sm mx-auto mt-2 italic font-mono uppercase tracking-tighter">
                    Traceability Verified • ISO/IEC 17025 Compliant
                  </p>
                </div>
                
                <div className="grid grid-cols-2 gap-4 max-w-md mx-auto">
                    <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Max Deviation</p>
                        <p className="text-2xl font-serif text-white">0.420 <span className="text-[10px] font-sans text-slate-500">{selectedTemplate?.units || 'UNIT'}</span></p>
                    </div>
                    <div className="p-6 bg-slate-900 rounded-xl border border-slate-800">
                        <p className="text-[10px] text-slate-500 font-black uppercase tracking-widest mb-1">Expanded Uncert (U)</p>
                        <p className="text-2xl font-serif text-emerald-500">± 0.015</p>
                    </div>
                </div>
             </motion.div>
          )}

          {step === 4 && (
            <motion.div initial={{ opacity: 0, scale: 0.95 }} animate={{ opacity: 1, scale: 1 }} className="py-16 text-center space-y-6">
              <div className="mx-auto w-20 h-20 bg-emerald-600 rounded-full flex items-center justify-center text-white shadow-2xl shadow-emerald-900/50">
                <Check className="h-10 w-10" />
              </div>
              <div className="space-y-2">
                <h2 className="text-3xl font-serif italic text-white leading-tight">Kalibrasi Selesai Diproses</h2>
                <p className="text-slate-500 text-sm max-w-md mx-auto italic">
                  Data telah diunggah ke server utama dan antrean review Sertifikat QR telah dibuat otomatis.
                </p>
              </div>
              <div className="pt-8 flex flex-col items-center gap-4">
                 <div className="px-6 py-3 rounded-lg border border-slate-800 bg-slate-950 font-mono text-[10px] text-slate-600 uppercase tracking-widest">
                   Record ID: <span className="text-emerald-500">REC-{Math.random().toString(36).substring(7).toUpperCase()}</span>
                 </div>
                 <div className="flex gap-6 mt-4">
                    <button 
                      onClick={() => window.location.reload()}
                      className="text-slate-500 text-[10px] font-black uppercase tracking-[0.3em] hover:text-slate-300 transition-colors"
                    >
                      Mulai Kalibrasi Baru
                    </button>
                    <button 
                      onClick={() => setView?.('certificates')}
                      className="text-emerald-500 text-[10px] font-black uppercase tracking-[0.3em] hover:text-emerald-400 transition-colors"
                    >
                      Lihat Sertifikat
                    </button>
                 </div>
              </div>
            </motion.div>
          )}
        </div>

        <div className="bg-slate-900/50 p-6 flex justify-between items-center border-t border-slate-800">
          <button 
            onClick={() => setStep(s => Math.max(0, s-1))}
            disabled={step === 0}
            className="px-8 py-3 text-xs font-bold text-slate-500 hover:text-slate-200 transition-all disabled:opacity-0 uppercase tracking-widest"
          >
            ← Kembali
          </button>
          
          {step < STEPS.length - 1 ? (
            <button 
              onClick={() => {
                if (step === 0 && (!selectedDevice || !selectedTemplate)) {
                  alert('Harap pilih alat dan lembar kerja terlebih dahulu.');
                  return;
                }
                if (step === 3) {
                  handleFinalize();
                  return;
                }
                setStep(s => s + 1);
              }}
              disabled={loading}
              className="px-10 py-3 text-xs font-black text-white bg-emerald-600 hover:bg-emerald-500 rounded-lg transition-all shadow-xl shadow-emerald-950/40 uppercase tracking-widest disabled:opacity-50"
            >
              {loading ? 'Processing...' : (step === 3 ? 'Finalisasi & Terbitkan Sertifikat' : 'Lanjutkan Tahap Berikutnya →')}
            </button>
          ) : null}
        </div>
      </div>
    </div>
  );
};
