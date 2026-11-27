import React from 'react';
import { Inbox } from 'lucide-react';

export default function EmptyState({
  title = 'No Records Found',
  message = 'There are no items matching the selected criteria.',
  icon: Icon = Inbox,
  actionText = null,
  onAction = null,
  className = ''
}) {
  return (
    <div className={`flex flex-col items-center justify-center p-10 bg-slate-50/50 rounded-xl border border-dashed border-slate-300 text-center ${className}`}>
      <div className="p-3 bg-white text-slate-400 rounded-full shadow-sm border border-slate-200">
        <Icon className="w-6 h-6" />
      </div>
      <h3 className="mt-3 text-sm font-semibold text-slate-800">{title}</h3>
      <p className="mt-1 text-xs text-slate-500 max-w-sm">{message}</p>
      {actionText && onAction && (
        <button
          onClick={onAction}
          className="mt-4 px-3 py-1.5 bg-blue-600 text-white text-xs font-medium rounded-lg hover:bg-blue-700 shadow-sm transition-colors"
        >
          {actionText}
        </button>
      )}
    </div>
  );
}
