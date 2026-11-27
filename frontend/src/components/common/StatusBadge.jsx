import React from 'react';

/**
 * Industrial Status & Classification Badge
 * Supports: GOOD, BAD, Connected, Disconnected, Degraded, Connecting, Error, Critical, Warning, Info
 */
export default function StatusBadge({ status, size = 'md', className = '' }) {
  if (!status) return null;

  const normalized = status.toUpperCase();

  // Size styling
  const sizeClasses = {
    sm: 'text-xs px-2 py-0.5',
    md: 'text-xs px-2.5 py-1',
    lg: 'text-sm font-semibold px-3.5 py-1.5'
  }[size] || 'text-xs px-2.5 py-1';

  let badgeConfig = {
    bg: 'bg-slate-100 text-slate-700 border-slate-200',
    dot: 'bg-slate-400',
    label: status
  };

  switch (normalized) {
    case 'GOOD':
    case 'CONNECTED':
    case 'HEALTHY':
    case 'PASSED':
      badgeConfig = {
        bg: 'bg-emerald-50 text-emerald-700 border-emerald-200 ring-emerald-500/10 ring-1',
        dot: 'bg-emerald-500',
        label: normalized === 'GOOD' ? 'GOOD' : status
      };
      break;

    case 'BAD':
    case 'FAILED':
    case 'CRITICAL':
    case 'ERROR':
      badgeConfig = {
        bg: 'bg-rose-50 text-rose-700 border-rose-200 ring-rose-500/10 ring-1',
        dot: 'bg-rose-500',
        label: normalized === 'BAD' ? 'BAD' : status
      };
      break;

    case 'WARNING':
    case 'DEGRADED':
      badgeConfig = {
        bg: 'bg-amber-50 text-amber-700 border-amber-200 ring-amber-500/10 ring-1',
        dot: 'bg-amber-500',
        label: status
      };
      break;

    case 'CONNECTING':
    case 'RECONNECTING':
      badgeConfig = {
        bg: 'bg-blue-50 text-blue-700 border-blue-200 ring-blue-500/10 ring-1',
        dot: 'bg-blue-500 animate-pulse',
        label: status
      };
      break;

    case 'DISCONNECTED':
    case 'OFFLINE':
      badgeConfig = {
        bg: 'bg-slate-100 text-slate-600 border-slate-200',
        dot: 'bg-slate-400',
        label: status
      };
      break;

    case 'INFO':
      badgeConfig = {
        bg: 'bg-sky-50 text-sky-700 border-sky-200',
        dot: 'bg-sky-500',
        label: status
      };
      break;

    default:
      badgeConfig = {
        bg: 'bg-slate-100 text-slate-700 border-slate-200',
        dot: 'bg-slate-400',
        label: status
      };
  }

  return (
    <span
      className={`inline-flex items-center gap-1.5 font-medium rounded-full border ${badgeConfig.bg} ${sizeClasses} ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full flex-shrink-0 ${badgeConfig.dot}`} />
      <span>{badgeConfig.label}</span>
    </span>
  );
}
