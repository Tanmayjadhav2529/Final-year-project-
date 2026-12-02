import React, { useState } from 'react';
import InspectionViewer from '../components/inspection/InspectionViewer';
import InspectionResultPanel from '../components/inspection/InspectionResultPanel';
import DetectionList from '../components/inspection/DetectionList';
import InspectionControls from '../components/inspection/InspectionControls';
import MockIndicator from '../components/common/MockIndicator';
import { useInspection } from '../context/InspectionContext';
import { useSystem } from '../context/SystemContext';
import { Radio, ShieldAlert } from 'lucide-react';

export default function LiveInspectionPage() {
  const {
    currentInspection,
    filteredDetections,
    isLiveRunning,
    isLoading,
    error,
    confidenceThreshold,
    setConfidenceThreshold,
    showOverlay,
    setShowOverlay,
    streamUrl,
    startInspection,
    stopInspection,
    captureFrame,
    clearCurrentInspection,
    isMockMode
  } = useInspection();

  const [hoveredDetId, setHoveredDetId] = useState(null);

  return (
    <div className="space-y-6">
      {/* Top Banner Status Bar */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-blue-50 text-blue-600 border border-blue-200">
            <Radio className="w-5 h-5 animate-pulse" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Station 1 — Optical Surface Telemetry
            </h2>
            <p className="text-xs text-slate-500">
              Line 2 Finishing Mill • Basler ace 2 GigE Vision • YOLOv11x Pipeline
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2">
          <MockIndicator />
        </div>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inspection Viewer + Bottom Controls (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-4">
          <InspectionViewer
            imageUrl={currentInspection?.image_url}
            videoStreamUrl={streamUrl || null}
            detections={filteredDetections}
            hoveredDetectionId={hoveredDetId}
            onHoverDetection={setHoveredDetId}
            showOverlay={showOverlay}
            onToggleOverlay={() => setShowOverlay(!showOverlay)}
            isScanning={isLiveRunning}
          />

          {/* Action & Simulation Controls */}
          <InspectionControls
            isLiveRunning={isLiveRunning}
            isLoading={isLoading}
            onStart={startInspection}
            onStop={stopInspection}
            onCapture={captureFrame}
            onClear={clearCurrentInspection}
            onUpload={captureFrame}
            isMockMode={isMockMode}
            confidenceThreshold={confidenceThreshold}
            onChangeThreshold={setConfidenceThreshold}
          />
        </div>

        {/* Right Column: Classification Verdict + Detection Breakdown (4 cols on lg) */}
        <div className="lg:col-span-4 space-y-4">
          {/* GOOD / BAD Classification Verdict */}
          <InspectionResultPanel
            inspection={currentInspection}
            filteredDetections={filteredDetections}
          />

          {/* Defect Items Breakdown */}
          <DetectionList
            detections={filteredDetections}
            hoveredId={hoveredDetId}
            onHover={setHoveredDetId}
            confidenceThreshold={confidenceThreshold}
            onChangeThreshold={setConfidenceThreshold}
          />
        </div>
      </div>
    </div>
  );
}
