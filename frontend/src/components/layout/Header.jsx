import React from 'react';
import { useLocation } from 'react-router-dom';
import { Menu, User, Activity, RefreshCw } from 'lucide-react';
import { useSystem } from '../../context/SystemContext';
import { useInspection } from '../../context/InspectionContext';

const PAGE_TITLES = {
  '/': { title: 'Operational Dashboard', breadcrumb: 'Overview' },
  '/inspection': { title: 'Live Metal Surface Inspection', breadcrumb: 'Quality Control' },
  '/history': { title: 'Inspection Records & History', breadcrumb: 'Data Records' },
  '/analytics': { title: 'Quality Analytics & Reports', breadcrumb: 'Statistical Process Control' },
  '/monitoring': { title: 'System Health & Telemetry', breadcrumb: 'Diagnostics' },
  '/settings': { title: 'Inspection System Settings', breadcrumb: 'Configuration' },
};

export default function Header({ onMenuClick }) {
  const location = useLocation();
  const { refreshStatus, isLoading } = useSystem();
  const { isLiveRunning } = useInspection();

  const currentMeta = PAGE_TITLES[location.pathname] || {
    title: 'Inspection Station',
    breadcrumb: 'MetalInspect'
  };

  return (
    <header className="sticky top-0 z-30 h-16 bg-white/95 backdrop-blur-md border-b border-slate-200 px-4 sm:px-6 flex items-center justify-between">
      {/* Left: Mobile Toggle & Page Title */}
      <div className="flex items-center gap-3">
        <button
          onClick={onMenuClick}
          className="p-2 text-slate-600 hover:text-slate-900 rounded-lg lg:hidden hover:bg-slate-100"
          aria-label="Open navigation menu"
        >
          <Menu className="w-5 h-5" />
        </button>

        <div>
          <div className="flex items-center gap-2 text-[11px] font-medium text-slate-500">
            <span>MetalInspect</span>
            <span>/</span>
            <span className="text-blue-600 font-semibold">{currentMeta.breadcrumb}</span>
          </div>
          <h1 className="text-base sm:text-lg font-bold text-slate-900 tracking-tight leading-tight">
            {currentMeta.title}
          </h1>
        </div>
      </div>

      {/* Right: Status Indicators & Actions */}
      <div className="flex items-center gap-2 sm:gap-3">
        {/* Live Inspection Active Beacon */}
        {isLiveRunning && (
          <div className="hidden sm:inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-blue-50 text-blue-700 border border-blue-200 animate-pulse">
            <Activity className="w-3.5 h-3.5 text-blue-600" />
            <span>INSPECTION RUNNING</span>
          </div>
        )}

        <span className="hidden md:inline-flex px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          FastAPI Backend
        </span>

        {/* Quick Refresh Status Button */}
        <button
          onClick={() => refreshStatus()}
          title="Refresh system status"
          className="p-2 text-slate-500 hover:text-slate-800 rounded-lg hover:bg-slate-100 transition-colors"
        >
          <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
        </button>

        {/* Operator Profile Badge */}
        <div className="hidden sm:flex items-center gap-2.5 pl-2 border-l border-slate-200">
          <div className="w-8 h-8 rounded-full bg-slate-900 text-white flex items-center justify-center font-bold text-xs ring-2 ring-slate-100">
            QC
          </div>
          <div className="text-left">
            <p className="text-xs font-semibold text-slate-800 leading-none">Station 1</p>
            <p className="text-[10px] text-slate-500 font-medium leading-none mt-1">Lead Inspector</p>
          </div>
        </div>
      </div>
    </header>
  );
}
