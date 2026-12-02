import React from 'react';
import { CheckCircle2, XCircle, Clock, Hash, Cpu, Layers } from 'lucide-react';
import { formatTimestamp, formatDuration } from '../../utils/formatters';

export default function InspectionResultPanel({ inspection, filteredDetections = [] }) {
  if (!inspection) {
    return (
      <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm text-center">
        <p className="text-xs text-slate-400 font-medium">No inspection record currently loaded.</p>
      </div>
    );
  }

  if (inspection.status === 'NOT_PROCESSED') {
    return (
      <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="p-5 bg-amber-50/70 border-b border-amber-200">
          <span className="text-lg font-bold text-amber-800">NOT PROCESSED</span>
          <p className="text-xs text-amber-800 mt-1">
            Image saved. Configure the trained YOLO model to run a real inspection.
          </p>
        </div>
        <div className="p-4 grid grid-cols-2 gap-3 bg-slate-50/50 text-xs">
          <div>
            <span className="text-slate-400 block text-[11px]">Inspection ID</span>
            <span className="font-mono text-slate-800">{inspection.inspection_id}</span>
          </div>
          <div>
            <span className="text-slate-400 block text-[11px]">Status</span>
            <span className="text-amber-800 font-semibold">Pending model configuration</span>
          </div>
        </div>
      </div>
    );
  }

  const isGood = inspection.result === 'GOOD';
  const defectCount = filteredDetections.length;

  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden">
      {/* Classification Banner */}
      <div
        className={`p-5 flex items-center justify-between border-b ${
          isGood
            ? 'bg-emerald-50/70 border-emerald-200'
            : 'bg-rose-50/70 border-rose-200'
        }`}
      >
        <div className="flex items-center gap-3.5">
          {isGood ? (
            <div className="w-12 h-12 rounded-xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/25">
              <CheckCircle2 className="w-7 h-7" />
            </div>
          ) : (
            <div className="w-12 h-12 rounded-xl bg-rose-500 text-white flex items-center justify-center shadow-lg shadow-rose-500/25">
              <XCircle className="w-7 h-7" />
            </div>
          )}

          <div>
            <div className="flex items-center gap-2">
              <span
                className={`text-2xl font-black tracking-tight ${
                  isGood ? 'text-emerald-700' : 'text-rose-700'
                }`}
              >
                {isGood ? 'GOOD' : 'BAD'}
              </span>
              <span
                className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                  isGood
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-300'
                    : 'bg-rose-100 text-rose-800 border-rose-300'
                }`}
              >
                {isGood ? 'Pass Quality' : 'Reject Required'}
              </span>
            </div>
            <p className="text-xs text-slate-500 mt-0.5">
              {isGood
                ? 'Surface integrity conforms to quality specification.'
                : `${defectCount} surface anomaly(s) detected above threshold.`}
            </p>
          </div>
        </div>

        {/* Processing duration badge */}
        <div className="text-right hidden sm:block">
          <span className="text-[10px] uppercase font-semibold text-slate-400 block">Inference Time</span>
          <span className="font-mono text-xs font-bold text-slate-700 flex items-center justify-end gap-1 mt-0.5">
            <Cpu className="w-3.5 h-3.5 text-blue-500" />
            {formatDuration(inspection.processing_time_ms)}
          </span>
        </div>
      </div>

      {/* Inspection Metadata Grid */}
      <div className="p-4 grid grid-cols-2 sm:grid-cols-4 gap-3 bg-slate-50/50 border-b border-slate-100 text-xs">
        <div>
          <span className="text-slate-400 font-medium block text-[11px] flex items-center gap-1">
            <Hash className="w-3 h-3" /> Inspection ID
          </span>
          <span className="font-mono font-semibold text-slate-800 text-[11px] mt-0.5 block truncate" title={inspection.inspection_id}>
            {inspection.inspection_id}
          </span>
        </div>

        <div>
          <span className="text-slate-400 font-medium block text-[11px]">Product / Plate ID</span>
          <span className="font-mono font-semibold text-slate-800 text-[11px] mt-0.5 block truncate">
            {inspection.product_id}
          </span>
        </div>

        <div>
          <span className="text-slate-400 font-medium block text-[11px] flex items-center gap-1">
            <Clock className="w-3 h-3" /> Timestamp
          </span>
          <span className="text-slate-700 text-[11px] mt-0.5 block truncate">
            {formatTimestamp(inspection.timestamp)}
          </span>
        </div>

        <div>
          <span className="text-slate-400 font-medium block text-[11px] flex items-center gap-1">
            <Layers className="w-3 h-3" /> Detected Defects
          </span>
          <span className={`font-semibold text-[11px] mt-0.5 block ${defectCount > 0 ? 'text-rose-600' : 'text-emerald-600'}`}>
            {defectCount} detected
          </span>
        </div>
      </div>

      {/* Production Notes / Classification Policy note */}
      {inspection.notes && (
        <div className="px-4 py-2.5 bg-white text-xs text-slate-600 border-t border-slate-100 flex items-start gap-2">
          <span className="font-semibold text-slate-700 flex-shrink-0">Notes:</span>
          <span>{inspection.notes}</span>
        </div>
      )}
    </div>
  );
}
