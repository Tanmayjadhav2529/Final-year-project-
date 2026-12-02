import React, { useState } from 'react';
import { X, Layers, Clock, Cpu, Hash, Crosshair, ExternalLink, Download } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';
import DetectionOverlay from '../inspection/DetectionOverlay';
import { formatTimestamp, formatDuration, formatConfidence } from '../../utils/formatters';
import { normalizeBoundingBox } from '../../utils/validators';
import { getInspectionReport, downloadInspectionPdf } from '../../services/reportService';

export default function InspectionDetailsModal({ inspection, onClose }) {
  const [hoveredDetId, setHoveredDetId] = useState(null);
  const [showBoxes, setShowBoxes] = useState(true);

  if (!inspection) return null;

  const isGood = inspection.result === 'GOOD';
  const isPending = inspection.status === 'NOT_PROCESSED';
  const detections = inspection.detections || [];

  const openReport = async () => {
    try {
      await getInspectionReport(inspection.inspection_id);
      await downloadInspectionPdf(inspection.inspection_id);
    } catch (error) {
      window.alert(error.message || 'Unable to download report.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6">
      <div className="relative w-full max-w-4xl bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh]">
        {/* Modal Header */}
        <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between bg-slate-50/50">
          <div className="flex items-center gap-3">
            <h3 className="text-base font-bold text-slate-900">
              Inspection Dossier: <span className="font-mono text-blue-600">{inspection.inspection_id}</span>
            </h3>
            <StatusBadge status={isPending ? 'NOT_PROCESSED' : inspection.result} size="md" />
          </div>

          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-200/60 transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Body */}
        <div className="p-6 overflow-y-auto space-y-6">
          {/* Top metadata grid */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs">
            <div>
              <span className="text-slate-400 font-medium block">Product Code</span>
              <span className="font-mono font-bold text-slate-800 text-sm mt-0.5 block">
                {inspection.product_id}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Timestamp</span>
              <span className="text-slate-800 font-medium mt-0.5 block">
                {formatTimestamp(inspection.timestamp)}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Inference Duration</span>
              <span className="font-mono font-bold text-slate-800 mt-0.5 block flex items-center gap-1">
                <Cpu className="w-3.5 h-3.5 text-blue-500" />
                {formatDuration(inspection.processing_time_ms)}
              </span>
            </div>

            <div>
              <span className="text-slate-400 font-medium block">Inspection Line</span>
              <span className="text-slate-800 font-medium mt-0.5 block">
                {inspection.line_id || 'Line 2 - Finishing Mill'}
              </span>
            </div>
          </div>

          {/* Image & Bounding Box Viewer */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-700">
                Surface Optical Inspection Frame
              </span>
              <button
                onClick={() => setShowBoxes(!showBoxes)}
                className="text-xs font-medium text-blue-600 hover:text-blue-700"
              >
                {showBoxes ? 'Hide Bounding Boxes' : 'Show Bounding Boxes'}
              </button>
            </div>

            <div className="relative aspect-[16/10] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-inner flex items-center justify-center">
              {inspection.image_url ? (
                <div className="relative w-full h-full flex items-center justify-center">
                  <img
                    src={inspection.image_url}
                    alt="Inspected Metal Surface"
                    className="w-full h-full object-contain"
                  />
                  <DetectionOverlay
                    detections={detections}
                    hoveredId={hoveredDetId}
                    onHover={setHoveredDetId}
                    visible={showBoxes}
                  />
                </div>
              ) : (
                <p className="text-xs text-slate-500">Image artifact not retained.</p>
              )}
            </div>
          </div>

          {/* Detections Breakdown List */}
          <div>
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-700 mb-3 flex items-center gap-2">
              <Layers className="w-4 h-4 text-slate-500" />
              <span>Identified Anomaly Details ({detections.length})</span>
            </h4>

            {detections.length === 0 ? (
              <div className="p-4 rounded-lg bg-emerald-50 border border-emerald-200 text-xs text-emerald-800 font-medium">
                {isPending
                  ? 'This image has not been inspected because a trained YOLO model is not configured.'
                  : 'Surface was classified as GOOD with zero detected defects within specified tolerance thresholds.'}
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {detections.map((det, index) => {
                  const itemId = det.id || `det-${index}`;
                  const norm = normalizeBoundingBox(det.bbox);

                  return (
                    <div
                      key={itemId}
                      onMouseEnter={() => setHoveredDetId(itemId)}
                      onMouseLeave={() => setHoveredDetId(null)}
                      className={`p-3 rounded-lg border text-xs transition-all ${
                        hoveredDetId === itemId
                          ? 'border-blue-500 bg-blue-50/70 shadow-sm'
                          : 'border-slate-200 bg-slate-50 hover:bg-slate-100'
                      }`}
                    >
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="font-bold text-slate-800">
                          {det.defect_type}
                        </span>
                        <span className="font-mono font-bold text-blue-700">
                          {formatConfidence(det.confidence)}
                        </span>
                      </div>

                      {norm && (
                        <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] font-mono text-slate-500">
                          <span className="flex items-center gap-1">
                            <Crosshair className="w-3 h-3 text-slate-400" />
                            [{norm.x_min.toFixed(2)}, {norm.y_min.toFixed(2)}, {norm.x_max.toFixed(2)}, {norm.y_max.toFixed(2)}]
                          </span>
                          <span className="text-slate-400">Normalized (0-1)</span>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>

          {/* Notes */}
          {inspection.notes && (
            <div className="p-3 bg-slate-50 rounded-lg border border-slate-200 text-xs text-slate-600">
              <strong className="text-slate-700">Classification Notes: </strong>
              {inspection.notes}
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="px-6 py-3 border-t border-slate-200 bg-slate-50 flex items-center justify-end gap-2">
          <button
            onClick={openReport}
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg transition-colors"
          >
            <Download className="w-3.5 h-3.5" />
            Download PDF
          </button>
          <button
            onClick={onClose}
            className="px-4 py-2 bg-slate-800 hover:bg-slate-900 text-white font-semibold text-xs rounded-lg transition-colors"
          >
            Close Dossier
          </button>
        </div>
      </div>
    </div>
  );
}
