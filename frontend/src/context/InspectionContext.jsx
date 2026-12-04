import React, {
  createContext,
  useContext,
  useState,
  useCallback,
  useEffect
} from 'react';

import { uploadInspection } from '../services/inspectionService';

const InspectionContext = createContext(null);

export function InspectionProvider({ children }) {
  const [currentInspection, setCurrentInspection] = useState(null);
  const [isLiveRunning, setIsLiveRunning] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const [confidenceThreshold, setConfidenceThreshold] = useState(0.5);
  const [showOverlay, setShowOverlay] = useState(true);
  const [streamUrl, setStreamUrl] = useState('');
  const [cameraStream, setCameraStream] = useState(null);

  // Start the browser's webcam
  const startInspection = useCallback(async () => {
    setIsLoading(true);
    setError(null);

    try {
      if (!navigator.mediaDevices?.getUserMedia) {
        throw new Error(
          'Camera access is unavailable. Open the application using localhost or HTTPS.'
        );
      }

      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }

      const stream = await navigator.mediaDevices.getUserMedia({
        video: {
          width: { ideal: 1280 },
          height: { ideal: 720 }
        },
        audio: false
      });

      setCameraStream(stream);
      setIsLiveRunning(true);

      return true;
    } catch (err) {
      setError(
        err.name === 'NotAllowedError'
          ? 'Camera permission denied. Please allow camera access in your browser.'
          : err.message || 'Failed to start camera.'
      );

      setIsLiveRunning(false);
      return false;
    } finally {
      setIsLoading(false);
    }
  }, [cameraStream]);

  // Stop webcam and release camera resources
  const stopInspection = useCallback(async () => {
    setIsLoading(true);

    try {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }

      setCameraStream(null);
      setIsLiveRunning(false);
    } catch (err) {
      setError(err.message || 'Failed to stop camera.');
    } finally {
      setIsLoading(false);
    }
  }, [cameraStream]);

  // Send captured image to the existing inspection API
  const captureFrame = useCallback(async (file) => {
    if (!file) return null;

    setIsLoading(true);
    setError(null);

    try {
      const result = await uploadInspection(file, confidenceThreshold);
      setCurrentInspection(result);
      return result;
    } catch (err) {
      setError(err.message || 'Failed to inspect captured image.');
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

  // Release webcam when the provider unmounts
  useEffect(() => {
    return () => {
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
      }
    };
  }, [cameraStream]);

  const filteredDetections = currentInspection?.detections
    ? currentInspection.detections.filter(
        detection => (detection.confidence ?? 1) >= confidenceThreshold
      )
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
        cameraStream,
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
    throw new Error(
      'useInspection must be used within an InspectionProvider'
    );
  }

  return context;
}
