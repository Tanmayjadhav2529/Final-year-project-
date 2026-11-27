import React from 'react';

export default function MetricCard({
  title,
  value,
  subtext,
  icon: Icon,
  variant = 'default', // 'default', 'good', 'bad', 'warn', 'accent'
  trend = null, // e.g. { value: '+2.4%', isPositive: true }
  className = ''
}) {
  const variantStyles = {
    default: {
      border: 'border-slate-200',
      iconBg: 'bg-slate-100 text-slate-600',
      valueColor: 'text-slate-900',
      accentBar: 'bg-slate-300'
    },
    good: {
      border: 'border-emerald-200/80',
      iconBg: 'bg-emerald-50 text-emerald-600 ring-1 ring-emerald-500/20',
      valueColor: 'text-emerald-700',
      accentBar: 'bg-emerald-500'
    },
    bad: {
      border: 'border-rose-200/80',
      iconBg: 'bg-rose-50 text-rose-600 ring-1 ring-rose-500/20',
      valueColor: 'text-rose-700',
      accentBar: 'bg-rose-500'
    },
    warn: {
      border: 'border-amber-200/80',
      iconBg: 'bg-amber-50 text-amber-600 ring-1 ring-amber-500/20',
      valueColor: 'text-amber-700',
      accentBar: 'bg-amber-500'
    },
    accent: {
      border: 'border-blue-200/80',
      iconBg: 'bg-blue-50 text-blue-600 ring-1 ring-blue-500/20',
      valueColor: 'text-blue-700',
      accentBar: 'bg-blue-600'
    }
  }[variant] || variantStyles.default;

  return (
    <div
      className={`relative overflow-hidden bg-white rounded-xl border ${variantStyles.border} p-5 shadow-sm transition-all duration-200 hover:shadow-md ${className}`}
    >
      <div className={`absolute top-0 left-0 right-0 h-1 ${variantStyles.accentBar}`} />
      
      <div className="flex items-start justify-between">
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">{title}</p>
          <div className="mt-2 flex items-baseline gap-2">
            <span className={`text-2xl font-bold tracking-tight ${variantStyles.valueColor}`}>
              {value}
            </span>
            {trend && (
              <span
                className={`text-xs font-medium ${
                  trend.isPositive ? 'text-emerald-600' : 'text-rose-600'
                }`}
              >
                {trend.value}
              </span>
            )}
          </div>
          {subtext && <p className="mt-1 text-xs text-slate-500">{subtext}</p>}
        </div>

        {Icon && (
          <div className={`p-2.5 rounded-lg ${variantStyles.iconBg}`}>
            <Icon className="w-5 h-5" />
          </div>
        )}
      </div>
    </div>
  );
}
