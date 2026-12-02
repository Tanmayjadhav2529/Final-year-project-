import React from 'react';
import { Layers, Crosshair, AlertOctagon } from 'lucide-react';
import { formatConfidence } from '../../utils/formatters';
import { normalizeBoundingBox } from '../../utils/validators';

export default function DetectionList({
  detections = [],
  inspectionStatus = null,
  hoveredId = null,
  onHover = () => {},
  confidenceThreshold = 0.5,
  onChangeThreshold = null
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 shadow-sm overflow-hidden flex flex-col h-full">
      {/* Header */}
      <div className="p-4 border-b border-slate-200 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Layers className="w-4 h-4 text-slate-500" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-800">
            Detected Surface Defects
          </h3>
          <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700">
            {detections.length}
          </span>
        </div>

        {/* Confidence Threshold control */}
        {onChangeThreshold && (
          <div className="flex items-center gap-2 text-xs">
            <span className="text-[11px] text-slate-500 font-medium">Cutoff:</span>
            <span className="font-mono font-bold text-blue-600 text-xs">
              {(confidenceThreshold * 100).toFixed(0)}%
            </span>
          </div>
        )}
      </div>

      {/* Defect items list */}
      <div className="p-3 space-y-2 flex-1 overflow-y-auto max-h-[360px]">
        {detections.length === 0 ? (
          <div className="p-8 text-center text-slate-400">
            <AlertOctagon className="w-8 h-8 mx-auto mb-2 text-slate-300" />
            <p className="text-xs font-medium">
              {inspectionStatus === 'NOT_PROCESSED' ? 'Inspection not processed.' : 'No defects detected on this sample.'}
            </p>
            <p className="text-[11px] text-slate-400 mt-1">
              {inspectionStatus === 'NOT_PROCESSED'
                ? 'A trained YOLO model must be configured before this image can be inspected.'
                : 'Either the plate is defect-free or confidence is below cutoff threshold.'}
            </p>
          </div>
        ) : (
          detections.map((item, idx) => {
            const itemId = item.id || `det-${idx}`;
            const isHovered = hoveredId === itemId;
            const norm = normalizeBoundingBox(item.bbox);
            const confPct = item.confidence > 1 ? item.confidence : (item.confidence * 100);

            return (
              <div
                key={itemId}
                onMouseEnter={() => onHover(itemId)}
                onMouseLeave={() => onHover(null)}
                className={`p-3 rounded-lg border transition-all cursor-pointer ${
                  isHovered
                    ? 'border-blue-500 bg-blue-50/60 shadow-sm'
                    : 'border-slate-200 bg-slate-50/60 hover:bg-slate-100/80 hover:border-slate-300'
                }`}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex items-center gap-2">
                    <span className="w-2 h-2 rounded-full bg-amber-500 flex-shrink-0" />
                    <span className="text-xs font-bold text-slate-800">
                      {item.defect_type || 'Defect'}
                    </span>
                  </div>

                  <span className="font-mono text-xs font-bold text-blue-700">
                    {formatConfidence(item.confidence)}
                  </span>
                </div>

                {/* Confidence Bar */}
                <div className="mt-2 w-full bg-slate-200 rounded-full h-1.5 overflow-hidden">
                  <div
                    className="bg-blue-600 h-1.5 rounded-full transition-all duration-300"
                    style={{ width: `${Math.min(100, Math.max(0, confPct))}%` }}
                  />
                </div>

                {/* Normalized BBox Coordinates */}
                {norm && (
                  <div className="mt-2 pt-1.5 border-t border-slate-200/60 flex items-center justify-between text-[10px] font-mono text-slate-500">
                    <span className="flex items-center gap-1">
                      <Crosshair className="w-3 h-3 text-slate-400" />
                      Box: [{norm.x_min.toFixed(2)}, {norm.y_min.toFixed(2)}, {norm.x_max.toFixed(2)}, {norm.y_max.toFixed(2)}]
                    </span>
                    <span className="text-slate-400">Norm (0-1)</span>
                  </div>
                )}
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
