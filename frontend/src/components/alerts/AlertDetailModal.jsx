import React from 'react';
import { X, Check, Bell, Clock, Hash, Tag, FileText } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import { formatTimestamp } from '../../utils/formatters';

export default function AlertDetailModal({ alert, onClose, onAcknowledge }) {
  if (!alert) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="relative w-full max-w-lg bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/70">
          <div className="flex items-center gap-2.5">
            <Bell className="w-4 h-4 text-slate-500" />
            <h3 className="text-sm font-bold text-slate-900">
              Alert Incident: <span className="font-mono text-blue-600">{alert.alert_id}</span>
            </h3>
          </div>

          <button
            onClick={onClose}
            className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="p-6 space-y-4 text-xs">
          <div className="flex items-center gap-2">
            <StatusBadge status={alert.severity} size="md" />
            <span className="font-semibold text-slate-700 px-2.5 py-1 rounded-md bg-slate-100 border border-slate-200">
              {alert.category}
            </span>
          </div>

          <div>
            <h4 className="text-base font-bold text-slate-900 leading-snug">
              {alert.title}
            </h4>
            <p className="mt-2 text-slate-600 text-xs leading-relaxed bg-slate-50 p-3.5 rounded-xl border border-slate-200">
              {alert.description}
            </p>
          </div>

          <div className="space-y-2 pt-2 border-t border-slate-100">
            <div className="flex items-center justify-between text-slate-500">
              <span className="flex items-center gap-1.5">
                <Clock className="w-3.5 h-3.5 text-slate-400" />
                Occurrence Time:
              </span>
              <span className="font-medium text-slate-700">{formatTimestamp(alert.timestamp)}</span>
            </div>

            {alert.inspection_id && (
              <div className="flex items-center justify-between text-slate-500">
                <span className="flex items-center gap-1.5">
                  <Hash className="w-3.5 h-3.5 text-slate-400" />
                  Correlated Inspection:
                </span>
                <span className="font-mono font-bold text-blue-600">{alert.inspection_id}</span>
              </div>
            )}

            <div className="flex items-center justify-between text-slate-500">
              <span>Status:</span>
              <span className={`font-semibold ${alert.acknowledged ? 'text-emerald-600' : 'text-amber-600'}`}>
                {alert.acknowledged ? 'Acknowledged' : 'Pending Acknowledgement'}
              </span>
            </div>
          </div>
        </div>

        {/* Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-between">
          <button
            onClick={onClose}
            className="px-3.5 py-1.5 bg-white border border-slate-300 text-slate-700 hover:bg-slate-50 rounded-lg text-xs font-semibold"
          >
            Close
          </button>

          {!alert.acknowledged && (
            <button
              onClick={() => {
                onAcknowledge(alert.alert_id);
                onClose();
              }}
              className="inline-flex items-center gap-1.5 px-4 py-1.5 bg-blue-600 hover:bg-blue-700 text-white rounded-lg text-xs font-semibold shadow-sm"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Acknowledge Incident</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
