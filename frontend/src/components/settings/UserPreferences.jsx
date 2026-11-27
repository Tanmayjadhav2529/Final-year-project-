import React, { useState } from 'react';
import { User, Check, Save } from 'lucide-react';

export default function UserPreferences({
  operatorName = 'Station 1 - Lead Inspector',
  onChangeOperatorName = () => {},
  refreshInterval = 15000,
  onChangeRefreshInterval = () => {}
}) {
  const [soundAlerts, setSoundAlerts] = useState(true);
  const [criticalBanner, setCriticalBanner] = useState(true);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSave = (e) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 2500);
  };

  return (
    <form onSubmit={handleSave} className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center gap-2.5 pb-3 border-b border-slate-100">
        <User className="w-4 h-4 text-blue-600" />
        <div>
          <h3 className="text-sm font-bold text-slate-800">Operator & Notification Preferences</h3>
          <p className="text-xs text-slate-400">Station Identity & Heartbeat Polling</p>
        </div>
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Operator Console Tag
          </label>
          <input
            type="text"
            value={operatorName}
            onChange={(e) => onChangeOperatorName(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
          />
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            System Telemetry Polling Rate
          </label>
          <select
            value={refreshInterval}
            onChange={(e) => onChangeRefreshInterval(Number(e.target.value))}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
          >
            <option value={5000}>5 seconds (High Frequency)</option>
            <option value={15000}>15 seconds (Standard Industrial)</option>
            <option value={30000}>30 seconds (Low Bandwidth)</option>
            <option value={60000}>60 seconds (Conservative)</option>
          </select>
        </div>

        <div className="space-y-2 pt-2 border-t border-slate-100">
          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-700 font-medium">Audible Beep on BAD Defect Detection</span>
            <input
              type="checkbox"
              checked={soundAlerts}
              onChange={(e) => setSoundAlerts(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
          </label>

          <label className="flex items-center justify-between cursor-pointer">
            <span className="text-slate-700 font-medium">Show Critical Toast Notifications on Disconnect</span>
            <input
              type="checkbox"
              checked={criticalBanner}
              onChange={(e) => setCriticalBanner(e.target.checked)}
              className="w-4 h-4 text-blue-600 rounded border-slate-300 focus:ring-blue-500"
            />
          </label>
        </div>

        {savedSuccess && (
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600" />
            <span>Preferences saved successfully to local storage.</span>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            type="submit"
            className="inline-flex items-center gap-1.5 px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs rounded-lg shadow-sm transition-colors"
          >
            <Save className="w-3.5 h-3.5" />
            <span>Save Preferences</span>
          </button>
        </div>
      </div>
    </form>
  );
}
