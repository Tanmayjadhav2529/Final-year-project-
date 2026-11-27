import React, { useState } from 'react';
import InspectionPreferences from '../components/settings/InspectionPreferences';
import CameraSettings from '../components/settings/CameraSettings';
import ConnectionSettings from '../components/settings/ConnectionSettings';
import UserPreferences from '../components/settings/UserPreferences';
import MockIndicator from '../components/common/MockIndicator';
import { useInspection } from '../context/InspectionContext';
import { useSystem } from '../context/SystemContext';
import { Settings as SettingsIcon } from 'lucide-react';

export default function SettingsPage() {
  const {
    confidenceThreshold,
    setConfidenceThreshold,
    showOverlay,
    setShowOverlay,
    streamUrl,
    setStreamUrl
  } = useInspection();

  const { autoRefreshInterval, setAutoRefreshInterval, components } = useSystem();

  const [cameraSource, setCameraSource] = useState('gige_stream');
  const [autoScroll, setAutoScroll] = useState(true);
  const [operatorName, setOperatorName] = useState('Station 1 - Lead Inspector');

  const apiBaseUrl = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000/api';
  const wsUrl = import.meta.env.VITE_WS_URL || 'ws://localhost:8000/ws/inspections';

  const cameraComponent = components.find(c => c.id === 'camera');
  const mqttComponent = components.find(c => c.id === 'mqtt');

  return (
    <div className="space-y-6">
      {/* Top Banner */}
      <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
            <SettingsIcon className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h2 className="text-sm font-bold text-slate-900">
              Station System Configuration & Integration Boundaries
            </h2>
            <p className="text-xs text-slate-500">
              Local Inspection Parameters, Hardware Sensor Interfaces, and Backend Endpoints
            </p>
          </div>
        </div>

        <MockIndicator />
      </div>

      {/* Settings Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Inspection & Model Preferences */}
        <InspectionPreferences
          confidenceThreshold={confidenceThreshold}
          onChangeConfidenceThreshold={setConfidenceThreshold}
          showOverlay={showOverlay}
          onToggleOverlay={setShowOverlay}
          autoScroll={autoScroll}
          onToggleAutoScroll={setAutoScroll}
        />

        {/* Industrial Camera Setup */}
        <CameraSettings
          cameraSource={cameraSource}
          onChangeCameraSource={setCameraSource}
          streamUrl={streamUrl}
          onChangeStreamUrl={setStreamUrl}
          cameraStatus={cameraComponent?.status || 'Connected'}
        />

        {/* Integration Gateway Endpoints */}
        <ConnectionSettings
          apiBaseUrl={apiBaseUrl}
          wsUrl={wsUrl}
          mqttStatus={mqttComponent?.status || 'Degraded'}
        />

        {/* Operator & Notification Preferences */}
        <UserPreferences
          operatorName={operatorName}
          onChangeOperatorName={setOperatorName}
          refreshInterval={autoRefreshInterval}
          onChangeRefreshInterval={setAutoRefreshInterval}
        />
      </div>
    </div>
  );
}
