export async function getAlerts() {
  return { source: 'UNCONFIGURED', alerts: [], unreadCount: 0, unacknowledgedCount: 0 };
}

export async function acknowledgeAlert() {
  return { success: false, status: 'Unavailable', message: 'Alert integration is not configured.' };
}

export async function markAlertAsRead() {
  return { success: false, status: 'Unavailable', message: 'Alert integration is not configured.' };
}

export async function acknowledgeAllAlerts() {
  return { success: false, status: 'Unavailable', message: 'Alert integration is not configured.' };
}
