import React from 'react';
import { isMockMode } from '../../services/apiClient';
import { Database, Wifi, ShieldAlert } from 'lucide-react';

export default function MockIndicator({ className = '' }) {
  if (!isMockMode) {
    return (
      <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium bg-emerald-50 text-emerald-700 border border-emerald-200 ${className}`}>
        <Wifi className="w-3.5 h-3.5 text-emerald-600 animate-pulse" />
        <span>LIVE BACKEND CONNECTED</span>
      </div>
    );
  }

  return (
    <div
      className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-semibold bg-amber-50 text-amber-800 border border-amber-300 shadow-sm ${className}`}
      title="Running in simulation mode with realistic industrial mock data. FastAPI backend not connected."
    >
      <ShieldAlert className="w-3.5 h-3.5 text-amber-600" />
      <span>SIMULATION MODE (Mock Data)</span>
    </div>
  );
}
