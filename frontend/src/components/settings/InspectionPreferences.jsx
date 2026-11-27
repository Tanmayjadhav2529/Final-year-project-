import React from 'react';
import { Sliders, Eye, AlertTriangle } from 'lucide-react';

export default function InspectionPreferences({
  confidenceThreshold,
  onChangeConfidenceThreshold,
  showOverlay,
  onToggleOverlay,
  autoScroll,
  onToggleAutoScroll
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-5">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <Sliders className="w-4 h-4 text-blue-600" />
        <div>
          <h3 className="text-sm font-bold text-slate-800">Inspection & Model Preferences</h3>
          <p className="text-xs text-slate-400">YOLOv11 Inference Display & Filtering</p>
        </div>
      </div>

      {/* Threshold */}
      <div className="space-y-2">
        <div className="flex items-center justify-between text-xs">
          <label className="font-semibold text-slate-700">
            Client-Side Defect Confidence Threshold
          </label>
          <span className="font-mono font-bold text-blue-600 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
            {(confidenceThreshold * 100).toFixed(0)}%
          </span>
        </div>

        <input
          type="range"
          min="0.10"
          max="0.95"
          step="0.05"
          value={confidenceThreshold}
          onChange={(e) => onChangeConfidenceThreshold(parseFloat(e.target.value))}
          className="w-full accent-blue-600 cursor-pointer"
        />

        <div className="flex justify-between text-[10px] text-slate-400 font-mono">
          <span>10% (High Recall)</span>
          <span>50% (Balanced)</span>
          <span>95% (High Precision)</span>
        </div>

        <p className="text-[11px] text-slate-500 flex items-center gap-1.5 pt-1">
          <AlertTriangle className="w-3.5 h-3.5 text-amber-500 flex-shrink-0" />
          <span>
            Note: This adjusts client visualization filtering. Model-level NMS/confidence threshold is determined by backend inference weights.
          </span>
        </p>
      </div>

      {/* Toggles */}
      <div className="space-y-3 pt-3 border-t border-slate-100 text-xs">
        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <span className="font-semibold text-slate-800 block">Show YOLOv11 Bounding Boxes by Default</span>
            <span className="text-slate-400 text-[11px]">Render colored overlay rectangles and defect tags over metal plate</span>
          </div>
          <input
            type="checkbox"
            checked={showOverlay}
            onChange={(e) => onToggleOverlay(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
          />
        </label>

        <label className="flex items-center justify-between cursor-pointer">
          <div>
            <span className="font-semibold text-slate-800 block">Auto-Follow Newest Frame</span>
            <span className="text-slate-400 text-[11px]">Automatically load incoming live inspection stream frames</span>
          </div>
          <input
            type="checkbox"
            checked={autoScroll}
            onChange={(e) => onToggleAutoScroll(e.target.checked)}
            className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
          />
        </label>
      </div>
    </div>
  );
}
