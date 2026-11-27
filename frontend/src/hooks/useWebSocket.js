import { useState, useEffect, useCallback } from 'react';
import wsService from '../services/websocketService';

/**
 * React Hook for WebSocket connection state and event subscriptions
 */
export function useWebSocket(eventType = null, onMessage = null) {
  const [status, setStatus] = useState(wsService.status);

  useEffect(() => {
    // Subscribe to status changes
    const unsubStatus = wsService.subscribe('status_change', (data) => {
      setStatus(data.status);
    });

    // Subscribe to specific business event if requested
    let unsubEvent = null;
    if (eventType && onMessage) {
      unsubEvent = wsService.subscribe(eventType, onMessage);
    }

    return () => {
      unsubStatus();
      if (unsubEvent) unsubEvent();
    };
  }, [eventType, onMessage]);

  const connect = useCallback(() => wsService.connect(), []);
  const disconnect = useCallback(() => wsService.disconnect(), []);
  const startSimulation = useCallback((interval) => wsService.startMockSimulation(interval), []);
  const stopSimulation = useCallback(() => wsService.stopMockSimulation(), []);

  return {
    status,
    isConnected: status === 'Connected' || status === 'Connected (Simulated)',
    isConnecting: status === 'Connecting' || status === 'Reconnecting',
    connect,
    disconnect,
    startSimulation,
    stopSimulation
  };
}

export default useWebSocket;
