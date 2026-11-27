import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { formatTimestamp } from '../../utils/formatters';
import { AlertCircle, AlertTriangle, Info, Check, Eye } from 'lucide-react';
import { Link } from 'react-router-dom';

const SEVERITY_ICONS = {
  critical: AlertCircle,
  warning: AlertTriangle,
  info: Info
};

export default function AlertItem({
  alert,
  onAcknowledge = () => {},
  onSelect = () => {}
}) {
  const Icon = SEVERITY_ICONS[alert.severity?.toLowerCase()] || Info;
  const isUnread = !alert.is_read;
  const isAcknowledged = alert.acknowledged;

  return (
    <div
      className={`p-4 rounded-xl border transition-all ${
        isUnread
          ? 'bg-white border-blue-200 shadow-sm ring-1 ring-blue-500/10'
          : 'bg-white/80 border-slate-200 opacity-90'
      }`}
    >
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        {/* Left: Icon & Title */}
        <div className="flex items-start gap-3">
          <div
            className={`p-2 rounded-xl flex-shrink-0 mt-0.5 ${
              alert.severity === 'critical'
                ? 'bg-rose-50 text-rose-600 border border-rose-200'
                : alert.severity === 'warning'
                ? 'bg-amber-50 text-amber-600 border border-amber-200'
                : 'bg-blue-50 text-blue-600 border border-blue-200'
            }`}
          >
            <Icon className="w-5 h-5" />
          </div>

          <div>
            <div className="flex items-center gap-2 flex-wrap">
              <span className="font-mono text-[11px] text-slate-400 font-medium">
                {alert.alert_id}
              </span>
              <StatusBadge status={alert.severity} size="sm" />
              <span className="px-2 py-0.5 rounded text-[10px] font-medium bg-slate-100 text-slate-600 border border-slate-200">
                {alert.category}
              </span>
              {isUnread && (
                <span className="w-2 h-2 rounded-full bg-blue-600 ring-2 ring-blue-100" title="Unread" />
              )}
            </div>

            <h4 className="text-sm font-bold text-slate-900 mt-1">
              {alert.title}
            </h4>

            <p className="text-xs text-slate-600 mt-1">
              {alert.description}
            </p>

            <div className="flex items-center gap-3 mt-2 text-[11px] text-slate-400">
              <span>{formatTimestamp(alert.timestamp)}</span>
              {alert.inspection_id && (
                <>
                  <span>•</span>
                  <span className="font-mono text-blue-600 font-medium">
                    Ref: {alert.inspection_id}
                  </span>
                </>
              )}
            </div>
          </div>
        </div>

        {/* Right: Actions */}
        <div className="flex items-center gap-2 self-end sm:self-center">
          <button
            onClick={() => onSelect(alert)}
            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-800 hover:bg-slate-100 border border-slate-200 text-xs font-medium inline-flex items-center gap-1 transition-colors"
            title="Inspect alert details"
          >
            <Eye className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">Details</span>
          </button>

          {!isAcknowledged ? (
            <button
              onClick={() => onAcknowledge(alert.alert_id)}
              className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold shadow-sm transition-colors"
            >
              <Check className="w-3.5 h-3.5" />
              <span>Acknowledge</span>
            </button>
          ) : (
            <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-700 border border-emerald-200 text-xs font-medium">
              <Check className="w-3.5 h-3.5" />
              <span>Acknowledged</span>
            </span>
          )}
        </div>
      </div>
    </div>
  );
}
