import React from 'react';
import { normalizeBoundingBox } from '../../utils/validators';
import { formatConfidence } from '../../utils/formatters';

// Palette mapping for distinct industrial defect classes
const DEFECT_COLOR_MAP = {
  'Scratches': {
    border: 'border-amber-400',
    bg: 'bg-amber-500/15',
    text: 'text-amber-300',
    tagBg: 'bg-amber-600',
    shadow: 'shadow-[0_0_12px_rgba(245,158,11,0.5)]'
  },
  'Rolled-in Scale': {
    border: 'border-rose-500',
    bg: 'bg-rose-500/15',
    text: 'text-rose-200',
    tagBg: 'bg-rose-600',
    shadow: 'shadow-[0_0_12px_rgba(239,68,68,0.5)]'
  },
  'Patches': {
    border: 'border-purple-400',
    bg: 'bg-purple-500/15',
    text: 'text-purple-200',
    tagBg: 'bg-purple-600',
    shadow: 'shadow-[0_0_12px_rgba(168,85,247,0.5)]'
  },
  'Crazing': {
    border: 'border-cyan-400',
    bg: 'bg-cyan-500/15',
    text: 'text-cyan-200',
    tagBg: 'bg-cyan-600',
    shadow: 'shadow-[0_0_12px_rgba(6,182,212,0.5)]'
  },
  'Pitted Surface': {
    border: 'border-emerald-400',
    bg: 'bg-emerald-500/15',
    text: 'text-emerald-200',
    tagBg: 'bg-emerald-600',
    shadow: 'shadow-[0_0_12px_rgba(16,185,129,0.5)]'
  },
  'Inclusion': {
    border: 'border-fuchsia-400',
    bg: 'bg-fuchsia-500/15',
    text: 'text-fuchsia-200',
    tagBg: 'bg-fuchsia-600',
    shadow: 'shadow-[0_0_12px_rgba(217,70,239,0.5)]'
  }
};

const DEFAULT_COLOR = {
  border: 'border-blue-400',
  bg: 'bg-blue-500/15',
  text: 'text-blue-200',
  tagBg: 'bg-blue-600',
  shadow: 'shadow-[0_0_12px_rgba(59,130,246,0.5)]'
};

/**
 * Reusable YOLOv11 Bounding Box Overlay Component
 * Renders normalized (0.0 to 1.0) detection boxes aligned over the metal plate image.
 */
export default function DetectionOverlay({
  detections = [],
  hoveredId = null,
  onHover = () => {},
  visible = true
}) {
  if (!visible || !detections || detections.length === 0) return null;

  return (
    <div className="absolute inset-0 pointer-events-none select-none overflow-hidden">
      {detections.map((detection, index) => {
        const norm = normalizeBoundingBox(detection.bbox);
        if (!norm) return null;

        const isHovered = hoveredId === (detection.id || `det-${index}`);
        const defectName = detection.defect_type || detection.class_name || 'Defect';
        const color = DEFECT_COLOR_MAP[defectName] || DEFAULT_COLOR;

        const leftPercent = `${(norm.x_min * 100).toFixed(2)}%`;
        const topPercent = `${(norm.y_min * 100).toFixed(2)}%`;
        const widthPercent = `${((norm.x_max - norm.x_min) * 100).toFixed(2)}%`;
        const heightPercent = `${((norm.y_max - norm.y_min) * 100).toFixed(2)}%`;

        return (
          <div
            key={detection.id || `box-${index}`}
            className={`absolute border-2 transition-all duration-150 pointer-events-auto cursor-crosshair rounded-[2px] ${
              color.border
            } ${color.bg} ${isHovered ? `scale-[1.01] z-20 ${color.shadow} border-[2.5px]` : 'z-10'}`}
            style={{
              left: leftPercent,
              top: topPercent,
              width: widthPercent,
              height: heightPercent
            }}
            onMouseEnter={() => onHover(detection.id || `det-${index}`)}
            onMouseLeave={() => onHover(null)}
          >
            {/* Defect Label Pill */}
            <div
              className={`absolute -top-6 left-0 px-1.5 py-0.5 rounded text-[10px] font-mono font-bold whitespace-nowrap shadow-md flex items-center gap-1.5 text-white ${
                color.tagBg
              }`}
            >
              <span>{defectName}</span>
              <span className="opacity-90 font-normal">
                {formatConfidence(detection.confidence)}
              </span>
            </div>

            {/* Corner crosshair reticles for industrial HUD aesthetic */}
            <div className="absolute top-0 left-0 w-1.5 h-1.5 border-t-2 border-l-2 border-white/80" />
            <div className="absolute top-0 right-0 w-1.5 h-1.5 border-t-2 border-r-2 border-white/80" />
            <div className="absolute bottom-0 left-0 w-1.5 h-1.5 border-b-2 border-l-2 border-white/80" />
            <div className="absolute bottom-0 right-0 w-1.5 h-1.5 border-b-2 border-r-2 border-white/80" />
          </div>
        );
      })}
    </div>
  );
}
