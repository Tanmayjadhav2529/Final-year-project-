import apiClient, { isMockMode } from './apiClient';
import { MOCK_ALERTS } from '../data/mockAlerts';

let currentMockAlerts = [...MOCK_ALERTS];

/**
 * Service for Notification & Alert management
 */

export async function getAlerts(filters = {}) {
  const { severity = 'ALL', category = 'ALL', status = 'ALL' } = filters;

  if (isMockMode) {
    let result = [...currentMockAlerts];

    if (severity && severity !== 'ALL') {
      result = result.filter(a => a.severity.toLowerCase() === severity.toLowerCase());
    }

    if (category && category !== 'ALL') {
      result = result.filter(a => a.category === category);
    }

    if (status === 'UNREAD') {
      result = result.filter(a => !a.is_read);
    } else if (status === 'UNACKNOWLEDGED') {
      result = result.filter(a => !a.acknowledged);
    }

    return {
      source: 'MOCK',
      alerts: result,
      unreadCount: currentMockAlerts.filter(a => !a.is_read).length,
      unacknowledgedCount: currentMockAlerts.filter(a => !a.acknowledged).length
    };
  }

  // Real FastAPI call: GET /api/alerts
  return await apiClient.get('/alerts', { params: filters });
}

export async function acknowledgeAlert(alertId) {
  if (isMockMode) {
    currentMockAlerts = currentMockAlerts.map(a =>
      a.alert_id === alertId ? { ...a, acknowledged: true, is_read: true } : a
    );
    return {
      source: 'MOCK',
      status: 'success',
      alert_id: alertId,
      acknowledged: true
    };
  }

  // Real FastAPI call: PATCH /api/alerts/{alert_id}/acknowledge
  return await apiClient.patch(`/alerts/${alertId}/acknowledge`);
}

export async function markAlertAsRead(alertId) {
  if (isMockMode) {
    currentMockAlerts = currentMockAlerts.map(a =>
      a.alert_id === alertId ? { ...a, is_read: true } : a
    );
    return {
      source: 'MOCK',
      status: 'success',
      alert_id: alertId
    };
  }

  return await apiClient.patch(`/alerts/${alertId}/read`);
}

export async function acknowledgeAllAlerts() {
  if (isMockMode) {
    currentMockAlerts = currentMockAlerts.map(a => ({ ...a, acknowledged: true, is_read: true }));
    return { source: 'MOCK', status: 'success' };
  }
  return await apiClient.post('/alerts/acknowledge-all');
}
