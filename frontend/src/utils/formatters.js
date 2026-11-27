/**
 * Formatting utilities for dates, numbers, confidences, and labels
 */

export function formatTimestamp(isoString) {
  if (!isoString) return 'N/A';
  try {
    const d = new Date(isoString);
    if (isNaN(d.getTime())) return isoString;
    return new Intl.DateTimeFormat('en-US', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false
    }).format(d);
  } catch {
    return isoString;
  }
}

export function formatShortDate(isoString) {
  if (!isoString) return '';
  try {
    const d = new Date(isoString);
    return new Intl.DateTimeFormat('en-US', {
      month: 'short',
      day: 'numeric'
    }).format(d);
  } catch {
    return isoString;
  }
}

export function formatConfidence(conf) {
  if (conf === null || conf === undefined) return '0.0%';
  const val = typeof conf === 'number' ? (conf > 1 ? conf : conf * 100) : parseFloat(conf);
  if (isNaN(val)) return '0.0%';
  return `${val.toFixed(1)}%`;
}

export function formatDuration(ms) {
  if (ms === null || ms === undefined) return '—';
  if (ms < 1000) return `${Math.round(ms)} ms`;
  return `${(ms / 1000).toFixed(2)} s`;
}

export function formatDefectName(name) {
  if (!name) return 'None';
  return name
    .split('_')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}
