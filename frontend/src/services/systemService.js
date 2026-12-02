import apiClient from './apiClient';

export async function getSystemStatus() {
  return {
    source: 'UNCONFIGURED',
    timestamp: new Date().toISOString(),
    overall_status: 'Unavailable',
    components: [
      { id: 'camera', name: 'Industrial Camera', status: 'Unavailable', details: 'Not configured' },
      { id: 'mqtt', name: 'MQTT Broker', status: 'Unavailable', details: 'Not configured' },
      { id: 'websocket', name: 'WebSocket Stream', status: 'Unavailable', details: 'Not configured' },
      { id: 'fastapi', name: 'FastAPI Backend', status: 'Unavailable', details: 'Check /health' }
    ]
  };
}

export async function getSystemLogs() {
  return { source: 'UNCONFIGURED', logs: [] };
}

export async function checkBackendHealth() {
  return await apiClient.get('/health');
}

export async function reconnectComponent() {
  return { success: false, status: 'Unavailable', message: 'No reconnection integration is configured.' };
}
