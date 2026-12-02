import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import wsService from '../services/websocketService';
import { startInspection as apiStart, stopInspection as apiStop, uploadInspection } from '../services/inspectionService';
import { isMockMode } from '../services/apiClient';
import { MOCK_INSPECTIONS } from '../data/mockInspections';

const InspectionContext = createContext(null);

export function InspectionProvider({ children }) {
  // Current inspection loaded into the viewer
  const [currentInspection, setCurrentInspection] = useState(MOCK_INSPECTIONS[0]);
  const [isLiveRunning, setIsLiveRunning] = useState(false);
  const [isSimulating, setIsSimulating] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  // User inspection preferences
  const [confidenceThreshold, setConfidenceThreshold] = useState(0.40); // 40% default cutoff
  const [showOverlay, setShowOverlay] = useState(true);
  const [streamUrl, setStreamUrl] = useState(''); // Live camera stream URL when configured

  // Subscribe to real-time inspection events from WebSocket
  useEffect(() => {
    const unsub = wsService.subscribe('inspection_result', (inspectionData) => {
      setCurrentInspection(inspectionData);
    });

    return () => unsub();
  }, []);

  const startInspection = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      if (isMockMode) {
        wsService.startMockSimulation(3500);
        setIsSimulating(true);
        setIsLiveRunning(true);
      } else {
        throw new Error('Live camera streaming is not available; upload an image for inspection.');
      }
    } catch (err) {
      setError(err.message || 'Failed to start inspection stream.');
    } finally {
      setIsLoading(false);
    }
  }, [streamUrl]);

  const stopInspection = useCallback(async () => {
    setIsLoading(true);
    try {
      if (isMockMode) {
        wsService.stopMockSimulation();
        setIsSimulating(false);
        setIsLiveRunning(false);
      } else {
        setIsLiveRunning(false);
      }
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
      if (isMockMode) {
        // Pick a random sample from mock pool
        const randIndex = Math.floor(Math.random() * MOCK_INSPECTIONS.length);
        const sample = {
          ...MOCK_INSPECTIONS[randIndex],
          inspection_id: `CAPT-${Date.now().toString().slice(-6)}`,
          product_id: `STL-PLT-${Math.floor(1000 + Math.random() * 9000)}`,
          timestamp: new Date().toISOString(),
          isSimulated: true
        };
        setCurrentInspection(sample);
      } else {
        const result = await uploadInspection(file);
        setCurrentInspection(result);
      }
    } catch (err) {
      setError(err.message || 'Failed to capture frame.');
    } finally {
      setIsLoading(false);
    }
  }, []);

  const clearCurrentInspection = useCallback(() => {
    setCurrentInspection(null);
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
        isSimulating,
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
        selectInspection,
        isMockMode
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
