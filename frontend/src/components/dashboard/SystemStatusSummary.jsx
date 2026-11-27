import React from 'react';
import StatusBadge from '../common/StatusBadge';
import { Camera, Cpu, Server, Database, Radio, Network, ArrowRight } from 'lucide-react';
import { Link } from 'react-router-dom';

const COMPONENT_ICONS = {
  camera: Camera,
  yolo_inference: Cpu,
  fastapi_backend: Server,
  mongodb: Database,
  websocket: Radio,
  mqtt: Network
};

export default function SystemStatusSummary({ components = [] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">System & Pipeline Health</h3>
          <p className="text-xs text-slate-400">Component Connectivity Status</p>
        </div>
        <Link
          to="/monitoring"
          className="inline-flex items-center gap-1 text-xs font-semibold text-blue-600 hover:text-blue-700"
        >
          <span>Full Diagnostics</span>
          <ArrowRight className="w-3.5 h-3.5" />
        </Link>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
        {components.map((comp) => {
          const Icon = COMPONENT_ICONS[comp.id] || Server;
          return (
            <div
              key={comp.id}
              className="p-3 rounded-lg border border-slate-200 bg-slate-50/50 flex flex-col justify-between hover:bg-slate-50 transition-colors"
            >
              <div className="flex items-center justify-between mb-2">
                <div className="p-1.5 rounded-md bg-white border border-slate-200 text-slate-600">
                  <Icon className="w-4 h-4" />
                </div>
                <StatusBadge status={comp.status} size="sm" />
              </div>
              <div>
                <p className="text-xs font-semibold text-slate-800 truncate" title={comp.name}>
                  {comp.name}
                </p>
                <p className="text-[10px] text-slate-400 mt-0.5 truncate font-mono">
                  {comp.latency_ms ? `${comp.latency_ms}ms ping` : comp.type}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
