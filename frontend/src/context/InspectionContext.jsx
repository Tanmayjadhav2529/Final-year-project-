import React, { createContext, useContext, useState, useCallback } from 'react';
import { uploadInspection } from '../services/inspectionService';

const InspectionContext = createContext(null);

export function InspectionProvider({ children }) {
  // Current inspection loaded into the viewer
  const [currentInspection, setCurrentInspection] = useState(null);
  const [isLiveRunning, setIsLiveRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // User inspection preferences
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [showOverlay, setShowOverlay] = useState(true);
  const [streamUrl, setStreamUrl] = useState(''); // Live camera stream URL when configured

  const startInspection = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      throw new Error('Live camera streaming is unavailable. Upload an image for inspection.');
    } catch (err) {
      setError(err.message || 'Failed to start inspection stream.');
    } finally {
      setIsLoading(false);
    }
  }, [streamUrl]);

  const stopInspection = useCallback(async () => {
    setIsLoading(true);
    try {
      setIsLiveRunning(false);
    } catch (err) {
      setError(err.message || 'Failed to stop inspection stream.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const captureFrame = useCallback(async (file) => {
    setIsLoading(true);
    setError(null);
    try {
      const result = await uploadInspection(file, confidenceThreshold);
      setCurrentInspection(result);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to capture frame.');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [confidenceThreshold]);

  const clearCurrentInspection = useCallback(() => {
    setCurrentInspection(null);
    setError(null);
  }, []);

  const selectInspection = useCallback((inspection) => {
    setCurrentInspection(inspection);
  }, []);

  // Filter current detections by active confidence threshold
  const filteredDetections = currentInspection?.detections
    ? currentInspection.detections.filter(d => (d.confidence ?? 1) >= confidenceThreshold)
    : [];

  return (
    <InspectionContext.Provider
      value={{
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
        setStreamUrl,
        startInspection,
        stopInspection,
        captureFrame,
        clearCurrentInspection,
        selectInspection
      }}
    >
      {children}
    </InspectionContext.Provider>
  );
}

export function useInspection() {
  const context = useContext(InspectionContext);
  if (!context) {
    throw new Error('useInspection must be used within an InspectionProvider');
  }
  return context;
}
