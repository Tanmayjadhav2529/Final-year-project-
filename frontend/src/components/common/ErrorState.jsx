import React from 'react';
import { AlertTriangle, RefreshCw } from 'lucide-react';

export default function ErrorState({
  title = 'Service Unavailable',
  message = 'Failed to communicate with service.',
  onRetry = null,
  className = ''
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-8 bg-rose-50/50 rounded-xl border border-rose-200 text-center ${className}`}>
      <div className="p-3 bg-rose-100 text-rose-600 rounded-full">
        <AlertTriangle className="w-6 h-6" />
      </div>
      <h3 className="mt-3 text-base font-semibold text-rose-900">{title}</h3>
      <p className="mt-1 text-sm text-rose-700 max-w-md">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-4 inline-flex items-center gap-1.5 px-3.5 py-1.5 bg-white border border-rose-300 text-xs font-semibold text-rose-700 rounded-lg shadow-sm hover:bg-rose-50 transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Retry Request</span>
        </button>
      )}
    </div>
  );
}
