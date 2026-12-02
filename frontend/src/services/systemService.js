import apiClient from './apiClient';

export async function getSystemStatus() {
  const checkedAt = new Date().toISOString();
  const unavailableComponents = [
    { id: 'camera', name: 'Industrial Camera', status: 'Unavailable', details: 'Not configured' },
    { id: 'mqtt', name: 'MQTT Broker', status: 'Unavailable', details: 'Not configured' },
    { id: 'websocket', name: 'WebSocket Stream', status: 'Unavailable', details: 'Not configured' }
  ];

  try {
    const health = await checkBackendHealth();
    return {
      source: 'FASTAPI',
      timestamp: checkedAt,
      overall_status: health.status === 'ok' ? 'Healthy' : 'Error',
      components: [
        ...unavailableComponents,
        {
          id: 'fastapi_backend',
          name: 'FastAPI Backend',
          status: health.status === 'ok' ? 'Healthy' : 'Error',
          details: health.status === 'ok' ? 'Health endpoint responded successfully.' : 'Health endpoint returned an unexpected status.',
          endpoint: `${apiClient.defaults.baseURL}/health`,
          last_communication: checkedAt,
          error: health.status === 'ok' ? null : `Unexpected health status: ${health.status}`
        }
      ]
    };
  } catch (error) {
    const message = error.message || 'Backend health check failed.';
    return {
      source: 'FASTAPI',
      timestamp: checkedAt,
      overall_status: 'Offline',
      components: [
        ...unavailableComponents,
        {
          id: 'fastapi_backend',
          name: 'FastAPI Backend',
          status: 'Offline',
          details: message,
          endpoint: `${apiClient.defaults.baseURL}/health`,
          last_communication: checkedAt,
          error: message
        }
      ]
    };
  }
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
