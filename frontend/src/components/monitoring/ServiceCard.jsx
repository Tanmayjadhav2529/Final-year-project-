import React, { useState } from 'react';
import StatusBadge from '../common/StatusBadge';
import { Camera, Cpu, Server, Database, Radio, Network, RefreshCw, Clock, Activity, Check } from 'lucide-react';
import { formatTimestamp } from '../../utils/formatters';

const ICONS = {
  camera: Camera,
  yolo_inference: Cpu,
  fastapi_backend: Server,
  mongodb: Database,
  websocket: Radio,
  mqtt: Network
};

export default function ServiceCard({ component, onReconnect = () => {} }) {
  const [isReconnecting, setIsReconnecting] = useState(false);
  const [reconnectDone, setReconnectDone] = useState(false);
  const [actionError, setActionError] = useState(null);

  const Icon = ICONS[component.id] || Server;

  const handleAction = async () => {
    setIsReconnecting(true);
    setReconnectDone(false);
    setActionError(null);
    try {
      const result = await onReconnect(component.id);
      if (result?.success) {
        setReconnectDone(true);
        setTimeout(() => setReconnectDone(false), 2500);
      } else {
        setActionError(result?.error || 'Unavailable');
      }
    } finally {
      setIsReconnecting(false);
    }
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col justify-between hover:shadow-md transition-shadow">
      <div>
        {/* Header */}
        <div className="flex items-start justify-between gap-3 mb-3">
          <div className="flex items-center gap-3">
            <div className="p-2.5 rounded-xl bg-slate-100 text-slate-700 border border-slate-200">
              <Icon className="w-5 h-5" />
            </div>
            <div>
              <h4 className="text-sm font-bold text-slate-800 leading-tight">
                {component.name}
              </h4>
              <span className="text-[11px] font-medium text-slate-400">
                {component.type}
              </span>
            </div>
          </div>

          <StatusBadge status={component.status} size="sm" />
        </div>

        {/* Description / Details */}
        <p className="text-xs text-slate-500 mb-4 line-clamp-2">
          {component.details}
        </p>

        {/* Metrics Grid */}
        <div className="space-y-2 py-3 border-y border-slate-100 text-xs font-mono">
          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-sans flex items-center gap-1.5">
              <Activity className="w-3.5 h-3.5 text-blue-500" />
              Latency / Ping:
            </span>
            <span className="font-semibold text-slate-800">
              {component.latency_ms ? `${component.latency_ms} ms` : '—'}
            </span>
          </div>

          {component.endpoint && (
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-[11px] font-sans">Endpoint:</span>
              <span className="font-semibold text-slate-700 truncate max-w-[170px]" title={component.endpoint}>
                {component.endpoint}
              </span>
            </div>
          )}

          <div className="flex items-center justify-between text-slate-500">
            <span className="text-[11px] font-sans flex items-center gap-1.5">
              <Clock className="w-3.5 h-3.5 text-slate-400" />
              Last Heartbeat:
            </span>
            <span className="text-[11px] text-slate-600">
              {formatTimestamp(component.last_communication)}
            </span>
          </div>
        </div>
      </div>

      {/* Action Footer */}
      <div className="mt-4 pt-2 flex items-center justify-between">
        <span className="text-[11px] text-slate-400 font-medium" title={actionError || undefined}>
          {actionError || 'Diagnostic link'}
        </span>
        <button
          onClick={handleAction}
          disabled={isReconnecting}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-lg border transition-all ${
            reconnectDone
              ? 'bg-emerald-50 text-emerald-700 border-emerald-300'
              : 'bg-white text-slate-700 border-slate-300 hover:bg-slate-50 disabled:opacity-50'
          }`}
        >
          {reconnectDone ? (
            <>
              <Check className="w-3.5 h-3.5 text-emerald-600" />
              <span>Ping OK</span>
            </>
          ) : (
            <>
              <RefreshCw className={`w-3.5 h-3.5 text-slate-500 ${isReconnecting ? 'animate-spin text-blue-600' : ''}`} />
              <span>{isReconnecting ? 'Testing...' : 'Test Connection'}</span>
            </>
          )}
        </button>
      </div>
    </div>
  );
}
