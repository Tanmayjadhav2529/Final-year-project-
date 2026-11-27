import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getSystemStatus, getSystemLogs, reconnectComponent } from '../services/systemService';
import { isMockMode } from '../services/apiClient';

const SystemContext = createContext(null);

export function SystemProvider({ children }) {
  const [components, setComponents] = useState([]);
  const [logs, setLogs] = useState([]);
  const [overallStatus, setOverallStatus] = useState('Healthy');
  const [isLoading, setIsLoading] = useState(true);
  const [lastCheckTime, setLastCheckTime] = useState(null);
  const [autoRefreshInterval, setAutoRefreshInterval] = useState(15000); // 15 seconds

  const refreshStatus = useCallback(async () => {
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

      setLastCheckTime(new Date().toISOString());
    } catch (err) {
      console.warn('System status check failed:', err);
      // In real mode when backend is down
      if (!isMockMode) {
        setOverallStatus('Error');
      }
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
    try {
      await reconnectComponent(componentId);
      await refreshStatus();
      return { success: true };
    } catch (err) {
      return { success: false, error: err.message };
    }
  };

  return (
    <SystemContext.Provider
      value={{
        components,
        logs,
        overallStatus,
        isLoading,
        lastCheckTime,
        isMockMode,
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
