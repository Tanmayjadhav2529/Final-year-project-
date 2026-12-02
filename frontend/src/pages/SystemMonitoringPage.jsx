import React from 'react';
import ServiceCard from '../components/monitoring/ServiceCard';
import EventLogTable from '../components/monitoring/EventLogTable';
import StatusBadge from '../components/common/StatusBadge';
import LoadingState from '../components/common/LoadingState';
import { useSystem } from '../context/SystemContext';
import { RefreshCw, Activity, ShieldCheck, Clock } from 'lucide-react';
import { formatTimestamp } from '../utils/formatters';

export default function SystemMonitoringPage() {
  const {
    components,
    logs,
    overallStatus,
    isLoading,
    lastCheckTime,
    autoRefreshInterval,
    setAutoRefreshInterval,
    refreshStatus,
    handleReconnect
  } = useSystem();

  return (
    <div className="space-y-6">
      {/* Overview Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <h2 className="text-base font-bold text-slate-900">
              Industrial System Health & Diagnostic Hub
            </h2>
            <StatusBadge status={overallStatus} size="md" />
          </div>
          <p className="text-xs text-slate-500 mt-1 flex items-center gap-2">
            <span>Core Subsystems Telemetry</span>
            <span>•</span>
            <span className="flex items-center gap-1 font-mono text-[11px]">
              <Clock className="w-3 h-3 text-slate-400" />
              Last audit: {formatTimestamp(lastCheckTime)}
            </span>
          </p>
        </div>

        <div className="flex items-center gap-3 self-stretch md:self-auto justify-between md:justify-end">
          <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">Unavailable</span>

          {/* Polling interval selector */}
          <div className="flex items-center gap-2 text-xs">
            <span className="text-slate-500 font-medium">Poll:</span>
            <select
              value={autoRefreshInterval}
              onChange={(e) => setAutoRefreshInterval(Number(e.target.value))}
              className="bg-slate-50 border border-slate-200 rounded px-2 py-1 text-xs text-slate-700 font-medium"
            >
              <option value={5000}>5s</option>
              <option value={15000}>15s</option>
              <option value={30000}>30s</option>
              <option value={0}>Manual</option>
            </select>
          </div>

          <button
            onClick={() => refreshStatus()}
            className="p-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-xs font-semibold transition-colors"
            title="Trigger Manual Audit"
          >
            <RefreshCw className={`w-4 h-4 ${isLoading ? 'animate-spin text-blue-600' : ''}`} />
          </button>
        </div>
      </div>

      {/* Grid of 6 Component Health Cards */}
      {isLoading && components.length === 0 ? (
        <LoadingState message="Auditing pipeline sub-services..." />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {components.map((comp) => (
            <ServiceCard
              key={comp.id}
              component={comp}
              onReconnect={handleReconnect}
            />
          ))}
        </div>
      )}

      {/* Chronological Event Audit Log */}
      <EventLogTable logs={logs} />
    </div>
  );
}
