import React from 'react';
import { Filter, CheckCheck } from 'lucide-react';

const CATEGORIES = [
  'Defect detected',
  'High defect-rate warning',
  'Camera',
  'Camera disconnected',
  'Backend unavailable',
  'WebSocket disconnected',
  'MQTT disconnected',
  'Inspection processing error'
];

export default function AlertFilters({
  filters,
  onChangeFilters,
  onAcknowledgeAll,
  unacknowledgedCount = 0
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
      {/* Filters */}
      <div className="flex flex-wrap items-center gap-3">
        {/* Severity */}
        <div>
          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Severity
          </label>
          <select
            value={filters.severity}
            onChange={(e) => onChangeFilters({ severity: e.target.value })}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Severities</option>
            <option value="CRITICAL">Critical</option>
            <option value="WARNING">Warning</option>
            <option value="INFO">Information</option>
          </select>
        </div>

        {/* Category */}
        <div>
          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Category
          </label>
          <select
            value={filters.category}
            onChange={(e) => onChangeFilters({ category: e.target.value })}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Categories</option>
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        {/* Status */}
        <div>
          <label className="block text-[10px] font-semibold text-slate-400 uppercase tracking-wider mb-1">
            Status
          </label>
          <select
            value={filters.status}
            onChange={(e) => onChangeFilters({ status: e.target.value })}
            className="bg-slate-50 border border-slate-200 rounded-lg px-2.5 py-1.5 text-xs text-slate-700 focus:outline-none focus:border-blue-500"
          >
            <option value="ALL">All Statuses</option>
            <option value="UNACKNOWLEDGED">Unacknowledged</option>
            <option value="UNREAD">Unread</option>
          </select>
        </div>
      </div>

      {/* Acknowledge All */}
      <div className="self-end md:self-center">
        <button
          onClick={onAcknowledgeAll}
          disabled={unacknowledgedCount === 0}
          className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 disabled:opacity-50 text-slate-700 font-semibold text-xs rounded-lg transition-colors border border-slate-200"
        >
          <CheckCheck className="w-4 h-4 text-slate-600" />
          <span>Acknowledge All ({unacknowledgedCount})</span>
        </button>
      </div>
    </div>
  );
}
