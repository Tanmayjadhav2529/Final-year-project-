
import React, { useRef } from 'react';
import DetectionOverlay from './DetectionOverlay';
import { Camera, Radio, Maximize2, Layers } from 'lucide-react';

export default function InspectionViewer({
  imageUrl = null,
  videoStreamUrl = null,
  cameraStream = null,
  videoRef = null,
  detections = [],
  hoveredDetectionId = null,
  onHoverDetection = () => {},
  showOverlay = true,
  onToggleOverlay = () => {},
  isScanning = false,
  status = 'Active'
}) {
  const containerRef = useRef(null);

  const toggleFullscreen = () => {
    if (!containerRef.current) return;

    if (!document.fullscreenElement) {
      containerRef.current.requestFullscreen().catch(err => console.warn(err));
    } else {
      document.exitFullscreen().catch(err => console.warn(err));
    }
  };

  return (
    <div
      ref={containerRef}
      className="relative w-full aspect-[4/3] sm:aspect-[16/10] bg-slate-950 rounded-xl overflow-hidden border border-slate-800 shadow-2xl flex items-center justify-center group"
    >
      {/* Background Reticle / Grid Lines */}
      <div className="absolute inset-0 pointer-events-none opacity-20">
        <div
          className="w-full h-full"
          style={{
            backgroundImage:
              'linear-gradient(to right, #38bdf8 1px, transparent 1px), linear-gradient(to bottom, #38bdf8 1px, transparent 1px)',
            backgroundSize: '40px 40px'
          }}
        />
      </div>

      {/* Browser Webcam Preview */}
      {cameraStream ? (
        <div className="relative w-full h-full flex items-center justify-center bg-slate-900">
          <video
            ref={videoRef}
            autoPlay
            playsInline
            muted
            className="w-full h-full object-contain"
          />

          {isScanning && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_15px_#38bdf8] animate-radar pointer-events-none z-30" />
          )}
        </div>
      ) : videoStreamUrl ? (
        <video
          src={videoStreamUrl}
          autoPlay
          playsInline
          muted
          className="w-full h-full object-contain"
        />
      ) : imageUrl ? (
        <div className="relative w-full h-full flex items-center justify-center bg-slate-900">
          <img
            src={imageUrl}
            alt="Inspected Metal Plate Surface"
            className="w-full h-full object-contain"
          />

          <DetectionOverlay
            detections={detections}
            hoveredId={hoveredDetectionId}
            onHover={onHoverDetection}
            visible={showOverlay}
          />

          {isScanning && (
            <div className="absolute inset-x-0 h-1 bg-gradient-to-r from-transparent via-blue-400 to-transparent shadow-[0_0_15px_#38bdf8] animate-radar pointer-events-none z-30" />
          )}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center p-8 text-center text-slate-500">
          <div className="w-16 h-16 rounded-2xl bg-slate-900 border border-slate-800 flex items-center justify-center text-slate-600 mb-4 shadow-inner">
            <Camera className="w-8 h-8" />
          </div>

          <h4 className="text-sm font-semibold text-slate-300">
            Optical Sensor Stream Standby
          </h4>

          <p className="mt-1 text-xs text-slate-500 max-w-sm">
            No live video feed or inspection frame captured. Press "Start Camera" or upload an image to begin.
          </p>
        </div>
      )}

      {/* HUD Industrial Corner Brackets */}
      <div className="absolute top-3 left-3 w-4 h-4 border-t-2 border-l-2 border-blue-500/70 pointer-events-none" />
      <div className="absolute top-3 right-3 w-4 h-4 border-t-2 border-r-2 border-blue-500/70 pointer-events-none" />
      <div className="absolute bottom-3 left-3 w-4 h-4 border-b-2 border-l-2 border-blue-500/70 pointer-events-none" />
      <div className="absolute bottom-3 right-3 w-4 h-4 border-b-2 border-r-2 border-blue-500/70 pointer-events-none" />

      {/* HUD Top Bar Status */}
      <div className="absolute top-3 left-8 right-8 flex items-center justify-between pointer-events-none">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-sm border border-slate-700/80 text-[10px] font-mono text-slate-300 flex items-center gap-1.5 shadow-sm">
            <Radio className={`w-3 h-3 ${cameraStream ? 'text-emerald-400 animate-pulse' : 'text-slate-500'}`} />
            <span>{cameraStream ? 'CAMERA: CONNECTED' : 'SENSOR: STANDBY'}</span>
          </span>

          {cameraStream && (
            <span className="hidden sm:inline-block px-2 py-0.5 rounded bg-slate-900/80 backdrop-blur-sm border border-slate-700/80 text-[10px] font-mono text-slate-400">
              LIVE PREVIEW
            </span>
          )}
        </div>

        <div className="flex items-center gap-2 pointer-events-auto">
          {/* Overlay Toggle */}
          <button
            onClick={onToggleOverlay}
            className={`px-2 py-0.5 rounded text-[10px] font-mono font-medium flex items-center gap-1 transition-colors ${
              showOverlay
                ? 'bg-blue-600/90 text-white border border-blue-500'
                : 'bg-slate-900/80 text-slate-400 border border-slate-700 hover:text-white'
            }`}
            title="Toggle Bounding Boxes"
          >
            <Layers className="w-3 h-3" />
            <span>BOXES: {showOverlay ? 'ON' : 'OFF'}</span>
          </button>

          {/* Fullscreen Button */}
          <button
            onClick={toggleFullscreen}
            className="p-1 rounded bg-slate-900/80 backdrop-blur-sm border border-slate-700 text-slate-300 hover:text-white transition-colors"
            title="Fullscreen View"
          >
            <Maximize2 className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      {/* HUD Bottom Center Crosshair Target */}
      <div className="absolute bottom-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded bg-slate-900/80 backdrop-blur-sm border border-slate-800 text-[10px] font-mono text-slate-400 pointer-events-none">
        INSPECTION FIELD: ROI 100%
      </div>
    </div>
  );
}
