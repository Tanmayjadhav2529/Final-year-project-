import React, { useState } from 'react';
import StatusBadge from '../common/StatusBadge';
import { formatTimestamp } from '../../utils/formatters';
import { Terminal, Filter } from 'lucide-react';

export default function EventLogTable({ logs = [] }) {
  const [filterSeverity, setFilterSeverity] = useState('ALL');

  const filteredLogs = filterSeverity === 'ALL'
    ? logs
    : logs.filter(l => l.severity.toLowerCase() === filterSeverity.toLowerCase());

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Header */}
      <div className="p-4 sm:p-5 border-b border-slate-200 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <div className="p-2 rounded-lg bg-slate-900 text-slate-100">
            <Terminal className="w-4 h-4 text-emerald-400" />
          </div>
          <div>
            <h3 className="text-sm font-bold text-slate-800">System Telemetry & Event Audit Log</h3>
            <p className="text-xs text-slate-400">Chronological System Events & Health Heartbeats</p>
          </div>
        </div>

        {/* Severity filter */}
        <div className="flex items-center gap-2">
          <Filter className="w-3.5 h-3.5 text-slate-400" />
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100 text-xs">
            {['ALL', 'INFO', 'WARNING', 'CRITICAL'].map((sev) => (
              <button
                key={sev}
                onClick={() => setFilterSeverity(sev)}
                className={`px-2.5 py-1 rounded-md font-medium text-[11px] transition-colors ${
                  filterSeverity === sev
                    ? 'bg-white text-slate-900 shadow-sm font-bold'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {sev}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="overflow-x-auto">
        <table className="w-full text-left text-xs font-mono">
          <thead className="bg-slate-50/80 text-slate-500 font-sans font-semibold uppercase tracking-wider border-b border-slate-200 text-[11px]">
            <tr>
              <th className="py-3 px-4">Severity</th>
              <th className="py-3 px-4">Event Type</th>
              <th className="py-3 px-4">Target Subsystem</th>
              <th className="py-3 px-4">Timestamp</th>
              <th className="py-3 px-4">Diagnostic Payload</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100 text-slate-700">
            {filteredLogs.length === 0 ? (
              <tr>
                <td colSpan="5" className="py-8 text-center text-slate-400 font-sans">
                  No telemetry logs matching severity filter.
                </td>
              </tr>
            ) : (
              filteredLogs.map((log) => (
                <tr key={log.id} className="hover:bg-slate-50/70 transition-colors">
                  <td className="py-2.5 px-4">
                    <StatusBadge status={log.severity} size="sm" />
                  </td>
                  <td className="py-2.5 px-4 font-bold text-slate-800">
                    {log.event_type}
                  </td>
                  <td className="py-2.5 px-4 text-slate-600 font-sans text-xs">
                    {log.component}
                  </td>
                  <td className="py-2.5 px-4 text-slate-400 text-[11px] whitespace-nowrap">
                    {formatTimestamp(log.timestamp)}
                  </td>
                  <td className="py-2.5 px-4 text-slate-700 font-sans text-xs">
                    {log.message}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
