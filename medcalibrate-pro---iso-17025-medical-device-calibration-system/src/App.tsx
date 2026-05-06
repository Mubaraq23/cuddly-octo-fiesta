/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import { Layout } from './components/Layout';
import { Dashboard } from './components/Dashboard';
import { Inventory } from './components/Inventory';
import { CalibrationWizard } from './components/CalibrationWizard';
import { Certificates } from './components/Certificates';
import { Standards } from './components/Standards';
import { UserManagement } from './components/UserManagement';
import { LogIn, Activity } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';

function AppContent() {
  const { user, profile, loading, login } = useAuth();
  const [currentView, setCurrentView] = useState('dashboard');

  if (loading) {
    return (
      <div className="flex h-screen w-full items-center justify-center bg-brand-bg">
        <motion.div
          animate={{ rotate: 360 }}
          transition={{ repeat: Infinity, duration: 2, ease: "linear" }}
        >
          <Activity className="h-10 w-10 text-emerald-500" />
        </motion.div>
      </div>
    );
  }

  if (!user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-brand-bg p-4">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="w-full max-w-md space-y-8 rounded-2xl bg-card-bg p-8 shadow-2xl border border-slate-800"
        >
          <div className="text-center">
            <div className="mx-auto w-16 h-16 bg-emerald-600 rounded-2xl flex items-center justify-center mb-6 shadow-lg shadow-emerald-500/20">
              <Activity className="h-8 w-8 text-white" />
            </div>
            <h1 className="text-3xl font-serif italic text-white leading-tight">MedCalibrat Enterprise</h1>
            <p className="mt-2 text-slate-500 text-sm uppercase tracking-widest font-bold">Laboratorium ISO-17025 Portal</p>
          </div>
          <button
            onClick={login}
            className="group relative flex w-full justify-center items-center gap-3 rounded-xl bg-slate-900 border border-slate-800 px-4 py-4 text-sm font-semibold text-white shadow-sm hover:bg-slate-800 transition-all active:scale-95 uppercase tracking-widest"
          >
            <LogIn className="h-5 w-5" />
            Sign in via Laboratory Auth
          </button>
          <p className="text-center text-[10px] text-slate-600 uppercase tracking-widest font-bold italic">
            Secure Digital Metrology Environment
          </p>
        </motion.div>
      </div>
    );
  }

  return (
    <Layout currentView={currentView} setView={setCurrentView}>
      <AnimatePresence mode="wait">
        <motion.div
          key={currentView}
          initial={{ opacity: 0, x: 10 }}
          animate={{ opacity: 1, x: 0 }}
          exit={{ opacity: 0, x: -10 }}
          transition={{ duration: 0.2 }}
        >
          {currentView === 'dashboard' && <Dashboard />}
          {currentView === 'inventory' && <Inventory />}
          {currentView === 'calibration' && <CalibrationWizard setView={setCurrentView} />}
          {currentView === 'certificates' && <Certificates />}
          {currentView === 'standards' && <Standards />}
          {currentView === 'users' && <UserManagement />}
        </motion.div>
      </AnimatePresence>
    </Layout>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  );
}
