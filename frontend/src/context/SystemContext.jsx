import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSystemStatus, getSystemLogs } from '../services/systemService';

const SystemContext = createContext(null);

export function SystemProvider({ children }) {
  const [components, setComponents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [overallStatus, setOverallStatus] = useState('Unavailable');
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(15000); // 15 seconds

  const refreshStatus = useCallback(async () => {
    setIsLoading(true);
    try {
      const statusData = await getSystemStatus();
      const logsData = await getSystemLogs();

      if (statusData && statusData.components) {
        setComponents(statusData.components);
        setOverallStatus(statusData.overall_status || 'Healthy');
      }

      if (logsData && logsData.logs) {
        setLogs(logsData.logs);
      }

      setLastCheckTime(statusData.timestamp || new Date().toISOString());
      return statusData;
    } catch (err) {
      console.warn('System status check failed:', err);
      setComponents([]);
      setLogs([]);
      setOverallStatus('Error');
      return null;
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    refreshStatus();

    if (autoRefreshInterval > 0) {
      const timer = setInterval(refreshStatus, autoRefreshInterval);
      return () => clearInterval(timer);
    }
  }, [refreshStatus, autoRefreshInterval]);

  const handleReconnect = async (componentId) => {
    if (componentId !== 'fastapi_backend') {
      return { success: false, error: 'This component is not configured.' };
    }

    const refreshedStatus = await refreshStatus();
    const backend = refreshedStatus?.components?.find(component => component.id === componentId);
    return {
      success: backend?.status === 'Healthy',
      error: backend?.error || (backend?.status === 'Healthy' ? undefined : 'Backend is offline.')
    };
  };

  return (
    <SystemContext.Provider
      value={{
        components,
        logs,
        overallStatus,
        isLoading,
        lastCheckTime,
        autoRefreshInterval,
        setAutoRefreshInterval,
        refreshStatus,
        handleReconnect
      }}
    >
      {children}
    </SystemContext.Provider>
  );
}

export function useSystem() {
  const context = useContext(SystemContext);
  if (!context) {
    throw new Error('useSystem must be used within a SystemProvider');
  }
  return context;
}
