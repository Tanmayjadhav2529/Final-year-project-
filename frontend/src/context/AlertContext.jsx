import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { getAlerts, acknowledgeAlert, markAlertAsRead, acknowledgeAllAlerts } from '../services/alertService';
import wsService from '../services/websocketService';

const AlertContext = createContext(null);

export function AlertProvider({ children }) {
  const [alerts, setAlerts] = useState([]);
  const [unreadCount, setUnreadCount] = useState(0);
  const [unacknowledgedCount, setUnacknowledgedCount] = useState(0);
  const [isLoading, setIsLoading] = useState(true);

  const fetchAlerts = useCallback(async (filters = {}) => {
    try {
      const data = await getAlerts(filters);
      if (data && data.alerts) {
        setAlerts(data.alerts);
        setUnreadCount(data.unreadCount ?? 0);
        setUnacknowledgedCount(data.unacknowledgedCount ?? 0);
      }
    } catch (err) {
      console.warn('Failed to load alerts:', err);
    } finally {
      setIsLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchAlerts();

    // Listen to real-time alert pushes via WebSocket
    const unsub = wsService.subscribe('alert', (newAlert) => {
      setAlerts(prev => [newAlert, ...prev]);
      setUnreadCount(prev => prev + 1);
      setUnacknowledgedCount(prev => prev + 1);
    });

    return () => unsub();
  }, [fetchAlerts]);

  const handleAcknowledge = async (alertId) => {
    try {
      await acknowledgeAlert(alertId);
      setAlerts(prev =>
        prev.map(a => a.alert_id === alertId ? { ...a, acknowledged: true, is_read: true } : a)
      );
      setUnacknowledgedCount(prev => Math.max(0, prev - 1));
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to acknowledge alert:', err);
    }
  };

  const handleMarkRead = async (alertId) => {
    try {
      await markAlertAsRead(alertId);
      setAlerts(prev =>
        prev.map(a => a.alert_id === alertId ? { ...a, is_read: true } : a)
      );
      setUnreadCount(prev => Math.max(0, prev - 1));
    } catch (err) {
      console.error('Failed to mark alert as read:', err);
    }
  };

  const handleAcknowledgeAll = async () => {
    try {
      await acknowledgeAllAlerts();
      setAlerts(prev => prev.map(a => ({ ...a, acknowledged: true, is_read: true })));
      setUnacknowledgedCount(0);
      setUnreadCount(0);
    } catch (err) {
      console.error('Failed to acknowledge all alerts:', err);
    }
  };

  return (
    <AlertContext.Provider
      value={{
        alerts,
        unreadCount,
        unacknowledgedCount,
        isLoading,
        fetchAlerts,
        handleAcknowledge,
        handleMarkRead,
        handleAcknowledgeAll
      }}
    >
      {children}
    </AlertContext.Provider>
  );
}

export function useAlerts() {
  const context = useContext(AlertContext);
  if (!context) {
    throw new Error('useAlerts must be used within an AlertProvider');
  }
  return context;
}
