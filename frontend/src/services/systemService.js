import apiClient, { isMockMode } from './apiClient';
import { MOCK_SYSTEM_COMPONENTS, MOCK_SYSTEM_LOGS } from '../data/mockSystemStatus';

/**
 * Service for System Health, Device Heartbeats, and Diagnostic Event Logs
 */

export async function getSystemStatus() {
  if (isMockMode) {
    return {
      source: 'MOCK',
      timestamp: new Date().toISOString(),
      overall_status: 'Healthy',
      components: MOCK_SYSTEM_COMPONENTS
    };
  }

  // Real FastAPI call: GET /api/system/status
  return await apiClient.get('/system/status');
}

export async function getSystemLogs() {
  if (isMockMode) {
    return {
      source: 'MOCK',
      logs: MOCK_SYSTEM_LOGS
    };
  }

  // Real FastAPI call: GET /api/system/logs
  return await apiClient.get('/system/logs');
}

export async function checkBackendHealth() {
  if (isMockMode) {
    return {
      source: 'MOCK',
      status: 'ok',
      version: '1.0.0-mock',
      inference_ready: true,
      mongodb_connected: true
    };
  }

  // Real FastAPI call: GET /health
  return await apiClient.get('/health', { baseURL: import.meta.env.VITE_API_BASE_URL?.replace('/api', '') || 'http://localhost:8000' });
}

export async function reconnectComponent(componentId) {
  if (isMockMode) {
    return {
      source: 'MOCK',
      status: 'reconnected',
      message: `Simulated reconnection to component '${componentId}' succeeded.`
    };
  }

  return await apiClient.post(`/system/reconnect/${componentId}`);
}
