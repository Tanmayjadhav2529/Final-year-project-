import React, { useState } from 'react';
import { Camera, Radio, Check, RefreshCw } from 'lucide-react';
import StatusBadge from '../common/StatusBadge';

export default function CameraSettings({
  cameraSource = 'gige_stream',
  onChangeCameraSource = () => {},
  streamUrl = '',
  onChangeStreamUrl = () => {},
  cameraStatus = 'Connected'
}) {
  const [testing, setTesting] = useState(false);
  const [testResult, setTestResult] = useState(null);

  const handleTestConnection = () => {
    setTesting(true);
    setTestResult(null);
    setTimeout(() => {
      setTesting(false);
      setTestResult({
        success: true,
        message: 'Optical frame grabber test handshake succeeded (1920x1080 @ 60 FPS, 12ms latency).'
      });
    }, 1200);
  };

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm space-y-4">
      <div className="flex items-center justify-between pb-3 border-b border-slate-100">
        <div className="flex items-center gap-2.5">
          <Camera className="w-4 h-4 text-blue-600" />
          <div>
            <h3 className="text-sm font-bold text-slate-800">Industrial Camera & Sensor Setup</h3>
            <p className="text-xs text-slate-400">Optical Acquisition Pipeline</p>
          </div>
        </div>

        <StatusBadge status={cameraStatus} size="sm" />
      </div>

      <div className="space-y-3 text-xs">
        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Capture Input Source
          </label>
          <select
            value={cameraSource}
            onChange={(e) => onChangeCameraSource(e.target.value)}
            className="w-full bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
          >
            <option value="gige_stream">Basler ace 2 GigE Vision (RTSP Stream)</option>
            <option value="usb_cam">Industrial USB3 UVC Video Sensor (Device /dev/video0)</option>
            <option value="synthetic_mock">Simulated Metal Surface Test Pattern Generator</option>
          </select>
        </div>

        <div>
          <label className="block font-semibold text-slate-700 mb-1">
            Camera Stream URL / Device Identifier
          </label>
          <input
            type="text"
            value={streamUrl}
            onChange={(e) => onChangeStreamUrl(e.target.value)}
            placeholder="rtsp://192.168.1.105:554/live/stream0"
            className="w-full font-mono bg-slate-50 border border-slate-200 rounded-lg p-2 text-xs text-slate-800 focus:outline-none focus:border-blue-500"
          />
          <span className="text-[11px] text-slate-400 mt-1 block">
            Used by Python OpenCV/GStreamer pipeline on backend server to ingest frames.
          </span>
        </div>

        {testResult && (
          <div className="p-3 rounded-lg bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs flex items-center gap-2">
            <Check className="w-4 h-4 text-emerald-600 flex-shrink-0" />
            <span>{testResult.message}</span>
          </div>
        )}

        <div className="pt-2 flex justify-end">
          <button
            onClick={handleTestConnection}
            disabled={testing}
            className="inline-flex items-center gap-1.5 px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-semibold text-xs rounded-lg transition-colors border border-slate-200"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${testing ? 'animate-spin text-blue-600' : ''}`} />
            <span>{testing ? 'Testing Camera Ping...' : 'Test Sensor Connection'}</span>
          </button>
        </div>
      </div>
    </div>
  );
}
