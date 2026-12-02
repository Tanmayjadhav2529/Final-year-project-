import React, { useState } from 'react';
import { Outlet } from 'react-router-dom';
import Sidebar from './Sidebar';
import Header from './Header';

export default function MainLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const version = import.meta.env.VITE_APP_VERSION || 'v1.0.0';

  return (
    <div className="min-h-screen bg-slate-50 flex flex-col text-slate-800">
      {/* Sidebar */}
      <Sidebar isOpen={sidebarOpen} onClose={() => setSidebarOpen(false)} />

      {/* Main Column */}
      <div className="lg:pl-64 flex flex-col min-h-screen">
        {/* Top Header */}
        <Header onMenuClick={() => setSidebarOpen(true)} />

        {/* Content Body */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          <Outlet />
        </main>

        {/* Footer */}
        <footer className="mt-auto border-t border-slate-200 bg-white/60 py-3.5 px-6 flex flex-col sm:flex-row items-center justify-between text-xs text-slate-500 gap-2">
          <div className="flex items-center gap-2">
            <span className="font-semibold text-slate-700">MetalInspect</span>
            <span>—</span>
            <span>Real-Time Metal Surface Inspection & Defect Detection System</span>
          </div>
          <div className="flex items-center gap-3">
            <span className="font-mono text-[11px] bg-slate-100 text-slate-600 px-2 py-0.5 rounded border border-slate-200">
              {version}
            </span>
            <span className="text-slate-400">|</span>
            <span>FastAPI • Inspection Storage • Camera: Not configured</span>
          </div>
        </footer>
      </div>
    </div>
  );
}
