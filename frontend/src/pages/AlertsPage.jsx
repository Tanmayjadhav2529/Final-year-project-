import React, { useState } from 'react';
import AlertItem from '../components/alerts/AlertItem';
import AlertFilters from '../components/alerts/AlertFilters';
import AlertDetailModal from '../components/alerts/AlertDetailModal';
import LoadingState from '../components/common/LoadingState';
import { useAlerts } from '../context/AlertContext';
import { Bell, ShieldAlert, Inbox } from 'lucide-react';

export default function AlertsPage() {
  const {
    alerts,
    unreadCount,
    unacknowledgedCount,
    isLoading,
    handleAcknowledge,
    handleAcknowledgeAll
  } = useAlerts();

  const [filters, setFilters] = useState({
    severity: 'ALL',
    category: 'ALL',
    status: 'ALL'
  });

  const [selectedAlert, setSelectedAlert] = useState(null);

  // Apply in-memory filters
  const filteredAlerts = alerts.filter((a) => {
    if (filters.severity !== 'ALL' && a.severity.toLowerCase() !== filters.severity.toLowerCase()) {
      return false;
    }
    if (filters.category !== 'ALL' && a.category !== filters.category) {
      return false;
    }
    if (filters.status === 'UNACKNOWLEDGED' && a.acknowledged) {
      return false;
    }
    if (filters.status === 'UNREAD' && a.is_read) {
      return false;
    }
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-rose-50 text-rose-600 border border-rose-200">
            <Bell className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Quality Assurance Alert & Notification Center
            </h2>
            <p className="text-xs text-slate-500">
              Active Alarms: {unacknowledgedCount} unacknowledged • {unreadCount} unread
            </p>
          </div>
        </div>

        <span className="px-2.5 py-1 rounded-md text-[11px] font-semibold bg-slate-100 text-slate-600 border border-slate-200">Unavailable</span>
      </div>

      {/* Filter Toolbar */}
      <AlertFilters
        filters={filters}
        onChangeFilters={(partial) => setFilters(prev => ({ ...prev, ...partial }))}
        onAcknowledgeAll={handleAcknowledgeAll}
        unacknowledgedCount={unacknowledgedCount}
      />

      {/* Alerts Stream */}
      {isLoading ? (
        <LoadingState message="Loading alert queue..." />
      ) : filteredAlerts.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-xl border border-slate-200">
          <Inbox className="w-10 h-10 mx-auto text-slate-300 mb-2" />
          <h4 className="text-sm font-bold text-slate-700">No Alerts Matching Filter</h4>
          <p className="text-xs text-slate-400 mt-1">
            All system alarms in this category have been acknowledged and resolved.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {filteredAlerts.map((alert) => (
            <AlertItem
              key={alert.alert_id}
              alert={alert}
              onAcknowledge={handleAcknowledge}
              onSelect={setSelectedAlert}
            />
          ))}
        </div>
      )}

      {/* Alert Detail Modal */}
      {selectedAlert && (
        <AlertDetailModal
          alert={selectedAlert}
          onClose={() => setSelectedAlert(null)}
          onAcknowledge={handleAcknowledge}
        />
      )}
    </div>
  );
}
