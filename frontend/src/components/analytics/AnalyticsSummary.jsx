import React from 'react';
import MetricCard from '../common/MetricCard';
import { Layers, CheckCircle2, AlertOctagon, TrendingDown, Cpu, Download } from 'lucide-react';

export default function AnalyticsSummary({
  summary = {},
  timeRange = '7d',
  onChangeTimeRange = () => {},
  onExportCSV = () => {}
}) {
  return (
    <div className="space-y-4">
      {/* Action and Time Filter Row */}
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 bg-white p-4 rounded-xl border border-slate-200 shadow-sm">
        <div>
          <h2 className="text-sm font-bold text-slate-800">Quality Control Metrics Summary</h2>
          <p className="text-xs text-slate-400">Statistical Process Evaluation</p>
        </div>

        <div className="flex items-center gap-2">
          {/* Time range selector */}
          <div className="inline-flex rounded-lg border border-slate-200 p-0.5 bg-slate-100 text-xs font-semibold">
            {[
              { id: '24h', label: '24 Hours' },
              { id: '7d', label: '7 Days' },
              { id: '30d', label: '30 Days' },
            ].map((t) => (
              <button
                key={t.id}
                onClick={() => onChangeTimeRange(t.id)}
                className={`px-3 py-1 rounded-md transition-colors ${
                  timeRange === t.id
                    ? 'bg-white text-slate-900 shadow-sm'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {t.label}
              </button>
            ))}
          </div>

          <button
            onClick={onExportCSV}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 bg-white border border-slate-300 hover:bg-slate-50 text-slate-700 font-semibold text-xs rounded-lg shadow-sm transition-colors"
          >
            <Download className="w-3.5 h-3.5 text-slate-500" />
            <span>Export Report</span>
          </button>
        </div>
      </div>

      {/* Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          title="Total Inspected"
          value={summary.total ? summary.total.toLocaleString() : '0'}
          subtext="Metal coils & strip plates"
          icon={Layers}
          variant="accent"
        />

        <MetricCard
          title="Good Product Rate"
          value={summary.formattedGoodRate || `${summary.goodRate || 0}%`}
          subtext={`${summary.good || 0} passed items`}
          icon={CheckCircle2}
          variant="good"
        />

        <MetricCard
          title="Defective Rate"
          value={summary.formattedDefectRate || `${summary.defectRate || 0}%`}
          subtext={`${summary.defective || 0} rejected items`}
          icon={AlertOctagon}
          variant={summary.defectRate > 12 ? 'bad' : 'warn'}
        />

        <MetricCard
          title="Mean Inference Latency"
          value={`${summary.avgProcessingTimeMs || 32.5} ms`}
          subtext="YOLOv11 TensorRT FP16"
          icon={Cpu}
          variant="default"
        />
      </div>
    </div>
  );
}
