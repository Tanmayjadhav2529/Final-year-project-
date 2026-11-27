import React from 'react';
import { Loader2 } from 'lucide-react';

export default function LoadingState({ message = 'Loading inspection telemetry...', className = '' }) {
  return (
    <div className={`flex flex-col items-center justify-center py-12 px-4 ${className}`}>
      <Loader2 className="w-8 h-8 text-blue-600 animate-spin" />
      <p className="mt-3 text-sm font-medium text-slate-500">{message}</p>
    </div>
  );
}
