import React from 'react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  Legend
} from 'recharts';

export default function InspectionTrendChart({ trends = [] }) {
  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Inspection Throughput & Defect Rate</h3>
          <p className="text-xs text-slate-400">Hourly Rolling Inspection Velocity</p>
        </div>
        <div className="flex items-center gap-3 text-xs">
          <span className="flex items-center gap-1.5 text-blue-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-blue-500" />
            Total Inspected
          </span>
          <span className="flex items-center gap-1.5 text-rose-600 font-medium">
            <span className="w-2.5 h-2.5 rounded-sm bg-rose-500" />
            Defects Found
          </span>
        </div>
      </div>

      <div className="h-[240px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={trends} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
            <defs>
              <linearGradient id="colorTotal" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stop-color="#3b82f6" stopOpacity={0.2} />
                <stop offset="95%" stop-color="#3b82f6" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="colorBad" x1="0" y1="0" x2="0" y2="1">
                <stop offset="5%" stop-color="#ef4444" stopOpacity={0.2} />
                <stop offset="95%" stop-color="#ef4444" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
            <XAxis dataKey="time" tick={{ fontSize: 11, fill: '#64748b' }} />
            <YAxis tick={{ fontSize: 11, fill: '#64748b' }} />
            <Tooltip
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '12px'
              }}
              itemStyle={{ color: '#ffffff' }}
            />
            <Area
              type="monotone"
              dataKey="total"
              name="Total Volume"
              stroke="#3b82f6"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorTotal)"
            />
            <Area
              type="monotone"
              dataKey="bad"
              name="Defects"
              stroke="#ef4444"
              strokeWidth={2}
              fillOpacity={1}
              fill="url(#colorBad)"
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
}
