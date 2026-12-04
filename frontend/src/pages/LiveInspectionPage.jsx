
import React, { useEffect, useRef, useState } from 'react';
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
    cameraStream,
    startInspection,
    stopInspection,
    captureFrame,
    clearCurrentInspection
  } = useInspection();

  const [hoveredDetId, setHoveredDetId] = useState(null);
  const [selectedFile, setSelectedFile] = useState(null);
  const [previewUrl, setPreviewUrl] = useState(null);

  const cameraVideoRef = useRef(null);

  // Connect the webcam stream to the video element
  useEffect(() => {
    const video = cameraVideoRef.current;

    if (video && cameraStream) {
      video.srcObject = cameraStream;
      video.play().catch(err => console.warn('Camera playback:', err));
    }

    return () => {
      if (video) {
        video.srcObject = null;
      }
    };
  }, [cameraStream]);

  useEffect(() => {
    if (!previewUrl) return undefined;
    return () => URL.revokeObjectURL(previewUrl);
  }, [previewUrl]);

  const selectImage = async (file) => {
    if (isLiveRunning) {
      await stopInspection();
    }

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

    if (result) {
      setSelectedFile(null);
    }
  };

  // Start webcam
  const handleStartCamera = async () => {
    setPreviewUrl(null);
    setSelectedFile(null);
    clearCurrentInspection();

    await startInspection();
  };

  // Stop webcam
  const handleStopCamera = async () => {
    await stopInspection();
  };

  // Capture a frame from the webcam and inspect it
  const handleCaptureCameraFrame = async () => {
    const video = cameraVideoRef.current;

    if (!video || !video.videoWidth || !video.videoHeight) {
      return;
    }

    const canvas = document.createElement('canvas');
    canvas.width = video.videoWidth;
    canvas.height = video.videoHeight;

    const context = canvas.getContext('2d');

    if (!context) return;

    context.drawImage(video, 0, 0, canvas.width, canvas.height);

    canvas.toBlob(async (blob) => {
      if (!blob) return;

      const file = new File(
        [blob],
        `camera-capture-${Date.now()}.jpg`,
        { type: 'image/jpeg' }
      );

      await captureFrame(file);
    }, 'image/jpeg', 0.92);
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
              Webcam and image inspection • YOLO + EfficientNet
            </p>
          </div>
        </div>

        <span className={`px-2.5 py-1 rounded-md text-[11px] font-semibold border ${
          isLiveRunning
            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
            : 'bg-slate-100 text-slate-600 border-slate-200'
        }`}>
          Camera: {isLiveRunning ? 'Connected' : 'Off'}
        </span>
      </div>

      {/* Main Workspace Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className="lg:col-span-8 space-y-4">
          <InspectionViewer
            imageUrl={previewUrl || currentInspection?.image_url}
            videoStreamUrl={streamUrl || null}
            cameraStream={cameraStream}
            videoRef={cameraVideoRef}
            detections={filteredDetections}
            hoveredDetectionId={hoveredDetId}
            onHoverDetection={setHoveredDetId}
            showOverlay={showOverlay}
            onToggleOverlay={() => setShowOverlay(!showOverlay)}
            isScanning={isLiveRunning}
          />

          <InspectionControls
            isLiveRunning={isLiveRunning}
            isLoading={isLoading}
            onClear={clearSelection}
            onSelectImage={selectImage}
            onSubmit={submitSelectedImage}
            onStartCamera={handleStartCamera}
            onStopCamera={handleStopCamera}
            onCaptureCameraFrame={handleCaptureCameraFrame}
            selectedFile={selectedFile}
            confidenceThreshold={confidenceThreshold}
            onChangeThreshold={setConfidenceThreshold}
          />

          {selectedFile && (
            <p className="text-xs text-slate-500 truncate" title={selectedFile.name}>
              Selected image: {selectedFile.name}
            </p>
          )}

          {error && (
            <ErrorState title="Inspection Failed" message={error} />
          )}
        </div>

        <div className="lg:col-span-4 space-y-4">
          <InspectionResultPanel
            inspection={currentInspection}
            filteredDetections={filteredDetections}
          />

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
