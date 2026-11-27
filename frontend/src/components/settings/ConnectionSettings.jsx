import React from 'react';
import { Server, Radio, Network, ShieldCheck, Lock } from 'lucide-react';

export default function ConnectionSettings({
  apiBaseUrl,
  wsUrl,
  mqttStatus = 'Degraded'
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <Server className="w-4 h-4 text-blue-600" />
        <div>
          <h3 className="text-sm font-bold text-slate-800">Integration Gateway & Endpoints</h3>
          <p className="text-xs text-slate-400">FastAPI, WebSocket & Industrial Fieldbus</p>
        </div>
      </div>

      <div className="space-y-3 text-xs">
        {/* FastAPI Base */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span>FastAPI REST Base URL</span>
            <span className="font-normal text-slate-400 text-[10px]">Configured via VITE_API_BASE_URL</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={apiBaseUrl}
              className="w-full font-mono bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 cursor-not-allowed"
            />
            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[11px] font-mono whitespace-nowrap">
              HTTP/1.1
            </span>
          </div>
        </div>

        {/* WebSocket */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1 flex items-center justify-between">
            <span>WebSocket Live Stream URL</span>
            <span className="font-normal text-slate-400 text-[10px]">Configured via VITE_WS_URL</span>
          </label>
          <div className="flex items-center gap-2">
            <input
              type="text"
              readOnly
              value={wsUrl}
              className="w-full font-mono bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 cursor-not-allowed"
            />
            <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-[11px] font-mono whitespace-nowrap">
              RFC 6455
            </span>
          </div>
        </div>

        {/* MQTT Status info */}
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            MQTT Industrial Device Broker Bridge
          </label>
          <div className="p-3 bg-slate-50 border border-slate-200 rounded-lg space-y-1.5">
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">Architecture Pattern:</span>
              <span className="font-semibold text-slate-800">React ↔ FastAPI ↔ Python MQTT Client</span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-slate-600 font-medium">Fieldbus Connection:</span>
              <span className="text-amber-700 font-semibold">{mqttStatus} (Factory Floor PLC)</span>
            </div>
          </div>
        </div>

        {/* Security Notice */}
        <div className="p-3 bg-slate-900 rounded-lg text-slate-300 text-[11px] flex items-start gap-2.5">
          <Lock className="w-4 h-4 text-emerald-400 flex-shrink-0 mt-0.5" />
          <p className="leading-relaxed">
            <strong className="text-white">Industrial Security Protocol:</strong> Database credentials, MQTT authentication tokens, and model server root keys are kept isolated on the FastAPI backend and never transmitted to the browser client.
          </p>
        </div>
      </div>
    </div>
  );
}
