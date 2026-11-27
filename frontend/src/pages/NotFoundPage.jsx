import React from 'react';
import { Link } from 'react-router-dom';
import { Home, AlertCircle } from 'lucide-react';

export default function NotFoundPage() {
  return (
    <div className="min-h-[60vh] flex flex-col items-center justify-center text-center p-6">
      <div className="w-16 h-16 rounded-2xl bg-slate-100 border border-slate-200 flex items-center justify-center text-slate-500 mb-4 shadow-sm">
        <AlertCircle className="w-8 h-8 text-rose-500" />
      </div>

      <h1 className="text-2xl font-bold text-slate-900 tracking-tight">404 — Station Route Not Found</h1>
      <p className="mt-2 text-xs text-slate-500 max-w-sm">
        The requested inspection view or telemetry route does not exist in the MetalInspect station matrix.
      </p>

      <Link
        to="/"
        className="mt-6 inline-flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm transition-colors"
      >
        <Home className="w-4 h-4" />
        <span>Return to Dashboard</span>
      </Link>
    </div>
  );
}
