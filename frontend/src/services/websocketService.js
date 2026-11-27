import { LIVE_SIMULATION_POOL } from '../data/mockInspections';

/**
 * Robust WebSocket Client with Exponential Backoff and Event Bus
 */

class WebSocketService {
  constructor() {
    this.ws = null;
    this.url = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/inspections';
    this.status = 'Disconnected'; // Disconnected, Connecting, Connected, Reconnecting, Error
    this.listeners = new Map(); // eventType -> Set of callback functions
    this.reconnectAttempts = 0;
    this.maxReconnectAttempts = 5;
    this.reconnectTimeout = null;
    this.isManualClose = false;
    this.mockTimer = null;
    this.isSimulating = false;
    this.simulatedPoolIndex = 0;
  }

  /**
   * Register listener for an event type (e.g. 'inspection_result', 'system_status', 'alert', 'status_change')
   */
  subscribe(eventType, callback) {
    if (!this.listeners.has(eventType)) {
      this.listeners.set(eventType, new Set());
    }
    this.listeners.get(eventType).add(callback);

    // Return cleanup unsubscribe function
    return () => {
      const set = this.listeners.get(eventType);
      if (set) {
        set.delete(callback);
      }
    };
  }

  notify(eventType, data) {
    const set = this.listeners.get(eventType);
    if (set) {
      set.forEach(cb => {
        try {
          cb(data);
        } catch (err) {
          console.error(`Error in WebSocket listener for ${eventType}:`, err);
        }
      });
    }
  }

  setStatus(newStatus) {
    if (this.status !== newStatus) {
      this.status = newStatus;
      this.notify('status_change', { status: newStatus });
    }
  }

  connect() {
    const isMock = import.meta.env.VITE_USE_MOCK_DATA !== 'false';

    if (isMock) {
      // In mock mode, mark as Disconnected or Simulated-Ready without throwing network errors
      this.setStatus('Disconnected');
      return;
    }

    if (this.ws && (this.ws.readyState === WebSocket.OPEN || this.ws.readyState === WebSocket.CONNECTING)) {
      return;
    }

    this.isManualClose = false;
    this.setStatus('Connecting');

    try {
      this.ws = new WebSocket(this.url);

      this.ws.onopen = () => {
        this.reconnectAttempts = 0;
        this.setStatus('Connected');
      };

      this.ws.onmessage = (event) => {
        this.handleMessage(event.data);
      };

      this.ws.onerror = (err) => {
        console.warn('WebSocket connection error:', err);
        this.setStatus('Error');
      };

      this.ws.onclose = (event) => {
        this.ws = null;
        if (!this.isManualClose) {
          this.scheduleReconnect();
        } else {
          this.setStatus('Disconnected');
        }
      };
    } catch (err) {
      console.warn('WebSocket failed to initialize:', err);
      this.setStatus('Error');
      this.scheduleReconnect();
    }
  }

  scheduleReconnect() {
    if (this.reconnectAttempts >= this.maxReconnectAttempts) {
      this.setStatus('Disconnected');
      return;
    }

    this.reconnectAttempts++;
    this.setStatus('Reconnecting');
    const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 16000);

    if (this.reconnectTimeout) clearTimeout(this.reconnectTimeout);
    this.reconnectTimeout = setTimeout(() => {
      this.connect();
    }, delay);
  }

  handleMessage(rawMessage) {
    try {
      const payload = JSON.parse(rawMessage);
      if (!payload || !payload.event) return;

      // Event validation according to data contracts
      switch (payload.event) {
        case 'inspection_result':
          if (payload.data && payload.data.inspection_id) {
            this.notify('inspection_result', payload.data);
          }
          break;
        case 'system_status':
          this.notify('system_status', payload.data);
          break;
        case 'alert':
          this.notify('alert', payload.data);
          break;
        default:
          this.notify(payload.event, payload.data);
          break;
      }
    } catch (e) {
      console.error('Failed to parse incoming WebSocket message:', e);
    }
  }

  disconnect() {
    this.isManualClose = true;
    if (this.reconnectTimeout) {
      clearTimeout(this.reconnectTimeout);
      this.reconnectTimeout = null;
    }
    if (this.ws) {
      this.ws.close();
      this.ws = null;
    }
    this.stopMockSimulation();
    this.setStatus('Disconnected');
  }

  /**
   * Development-only simulated event generator for Mock Mode testing
   */
  startMockSimulation(intervalMs = 4000) {
    if (this.isSimulating) return;
    this.isSimulating = true;
    this.setStatus('Connected (Simulated)');

    const emitNextMock = () => {
      const sample = LIVE_SIMULATION_POOL[this.simulatedPoolIndex % LIVE_SIMULATION_POOL.length];
      this.simulatedPoolIndex++;

      const simulatedEvent = {
        ...sample,
        inspection_id: `SIM-INSP-${Date.now().toString().slice(-6)}`,
        product_id: `SIM-STL-${Math.floor(1000 + Math.random() * 9000)}`,
        timestamp: new Date().toISOString(),
        isSimulated: true
      };

      this.notify('inspection_result', simulatedEvent);
    };

    // Emit initial sample immediately
    emitNextMock();
    this.mockTimer = setInterval(emitNextMock, intervalMs);
  }

  stopMockSimulation() {
    if (this.mockTimer) {
      clearInterval(this.mockTimer);
      this.mockTimer = null;
    }
    this.isSimulating = false;
    this.setStatus('Disconnected');
  }
}

export const wsService = new WebSocketService();
export default wsService;
