import React from 'react';
import { Camera, Trash2, Sliders } from 'lucide-react';

export default function InspectionControls({
  isLiveRunning = false,
  isLoading = false,
  onClear = () => {},
  onSelectImage = () => {},
  onSubmit = () => {},
  selectedFile = null,
  confidenceThreshold = 0.5,
  onChangeThreshold = () => {}
}) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-4">
        {/* Main Action Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          <label className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs shadow-sm transition-all cursor-pointer">
              <Camera className="w-4 h-4 text-slate-500" />
              <span>Upload Image</span>
              <input
                type="file"
                accept="image/jpeg,image/png"
                className="hidden"
                disabled={isLoading}
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) onSelectImage(file);
                  event.target.value = '';
                }}
              />
            </label>

          <button
            onClick={onSubmit}
            disabled={!selectedFile || isLoading}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg bg-blue-600 hover:bg-blue-700 text-white font-semibold text-xs shadow-sm transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span>{isLoading ? 'Submitting...' : 'Submit for Inspection'}</span>
          </button>

          <button
            onClick={onClear}
            disabled={isLoading || (isLiveRunning && !selectedFile)}
            className="inline-flex items-center gap-1.5 px-3 py-2.5 rounded-lg bg-white border border-slate-300 hover:bg-slate-50 text-slate-600 font-semibold text-xs shadow-sm transition-all disabled:opacity-50"
            title="Clear Current View"
          >
            <Trash2 className="w-4 h-4 text-slate-400" />
            <span>Clear</span>
          </button>
        </div>

        {/* Threshold Quick Slider */}
        <div className="flex items-center gap-3 bg-slate-50 px-3.5 py-2 rounded-lg border border-slate-200">
          <div className="flex items-center gap-1.5 text-xs text-slate-600 font-medium">
            <Sliders className="w-3.5 h-3.5 text-slate-500" />
            <span>Confidence Threshold:</span>
          </div>

          <input
            type="range"
            min="0.10"
            max="0.95"
            step="0.05"
            value={confidenceThreshold}
            onChange={(e) => onChangeThreshold(parseFloat(e.target.value))}
            className="w-24 sm:w-28 accent-blue-600 cursor-pointer"
          />

          <span className="font-mono text-xs font-bold text-blue-700 min-w-[36px]">
            {(confidenceThreshold * 100).toFixed(0)}%
          </span>
        </div>
      </div>

    </div>
  );
}
