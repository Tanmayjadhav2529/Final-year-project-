import React from 'react';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip, Legend } from 'recharts';

const COLORS = {
  Good: '#10b981', // Emerald 500
  Defective: '#ef4444' // Rose 500
};

export default function QualityChart({ goodCount = 0, defectiveCount = 0 }) {
  const data = [
    { name: 'Good (Passed)', value: goodCount, color: COLORS.Good },
    { name: 'Defective (Rejected)', value: defectiveCount, color: COLORS.Defective }
  ];

  const total = goodCount + defectiveCount;
  const goodPct = total > 0 ? ((goodCount / total) * 100).toFixed(1) : '0.0';

  return (
    <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-sm flex flex-col h-full">
      <div className="flex items-center justify-between mb-4">
        <div>
          <h3 className="text-sm font-bold text-slate-800">Quality Ratio</h3>
          <p className="text-xs text-slate-400">GOOD vs. BAD Classifications</p>
        </div>
        <span className="font-mono text-xs font-semibold px-2 py-0.5 rounded bg-emerald-50 text-emerald-700 border border-emerald-200">
          {goodPct}% Pass
        </span>
      </div>

      <div className="relative flex-1 min-h-[220px] flex items-center justify-center">
        <ResponsiveContainer width="100%" height={220}>
          <PieChart>
            <Pie
              data={data}
              innerRadius={60}
              outerRadius={85}
              paddingAngle={4}
              dataKey="value"
            >
              {data.map((entry, index) => (
                <Cell key={`cell-${index}`} fill={entry.color} stroke="#ffffff" strokeWidth={2} />
              ))}
            </Pie>
            <Tooltip
              formatter={(value, name) => [
                `${value} units (${total > 0 ? ((value / total) * 100).toFixed(1) : 0}%)`,
                name
              ]}
              contentStyle={{
                backgroundColor: '#0f172a',
                borderColor: '#334155',
                borderRadius: '8px',
                color: '#ffffff',
                fontSize: '12px'
              }}
              itemStyle={{ color: '#ffffff' }}
            />
            <Legend
              verticalAlign="bottom"
              height={36}
              iconType="circle"
              wrapperStyle={{ fontSize: '12px', paddingTop: '10px' }}
            />
          </PieChart>
        </ResponsiveContainer>

        {/* Center label */}
        <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none pb-6">
          <span className="text-xl font-black text-slate-800">{total}</span>
          <span className="text-[10px] font-semibold text-slate-400 uppercase tracking-wider">Inspections</span>
        </div>
      </div>
    </div>
  );
}
