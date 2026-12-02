import React, { useEffect, useState } from 'react';
import InspectionViewer from '../components/inspection/InspectionViewer';
import InspectionResultPanel from '../components/inspection/InspectionResultPanel';
import DetectionList from '../components/inspection/DetectionList';
import InspectionControls from '../components/inspection/InspectionControls';
import ErrorState from '../components/common/ErrorState';
import { useInspection } from '../context/InspectionContext';
import { Radio } from 'lucide-react';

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
    captureFrame,
    clearCurrentInspection
  } = useInspection();

  const [hoveredDetId, setHoveredDetId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectImage = (file) => {
    setPreviewUrl(URL.createObjectURL(file));
    setSelectedFile(file);
    clearCurrentInspection();
  };

  const clearSelection = () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    clearCurrentInspection();
  };

  const submitSelectedImage = async () => {
    if (!selectedFile) return;
    const result = await captureFrame(selectedFile);
    if (result) setSelectedFile(null);
  };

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
              Image upload inspection • Real model inference not configured
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">
          Camera: Not configured
        </span>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Inspection Viewer + Bottom Controls (8 cols on lg) */}
        <div className="lg:col-span-8 space-y-4">
          <InspectionViewer
            imageUrl={previewUrl || currentInspection?.image_url}
            videoStreamUrl={streamUrl || null}
            detections={filteredDetections}
            hoveredDetectionId={hoveredDetId}
            onHoverDetection={setHoveredDetId}
            showOverlay={showOverlay}
            onToggleOverlay={() => setShowOverlay(!showOverlay)}
            isScanning={isLiveRunning}
          />

          {/* Image Upload and Inspection Controls */}
          <InspectionControls
            isLiveRunning={isLiveRunning}
            isLoading={isLoading}
            onClear={clearSelection}
            onSelectImage={selectImage}
            onSubmit={submitSelectedImage}
            selectedFile={selectedFile}
            confidenceThreshold={confidenceThreshold}
            onChangeThreshold={setConfidenceThreshold}
          />
          {selectedFile && (
            <p className="text-xs text-slate-500 truncate" title={selectedFile.name}>
              Selected image: {selectedFile.name}
            </p>
          )}
          {error && <ErrorState title="Inspection Failed" message={error} />}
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
            inspectionStatus={currentInspection?.status}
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
