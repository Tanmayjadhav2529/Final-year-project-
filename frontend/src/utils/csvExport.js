/**
 * CSV Export utility for inspection records and quality analytics reports
 */

export function exportInspectionsToCSV(inspections = [], filename = 'metal_inspections.csv') {
  if (!inspections || inspections.length === 0) {
    alert('No inspection records available to export.');
    return;
  }

  const headers = [
    'Inspection ID',
    'Product ID',
    'Timestamp',
    'Result',
    'Defects Detected',
    'Primary Defect',
    'Highest Confidence (%)',
    'Processing Time (ms)',
    'Status'
  ];

  const rows = inspections.map(item => {
    const defects = item.detections && item.detections.length > 0
      ? item.detections.map(d => `${d.defect_type} (${(d.confidence * 100).toFixed(1)}%)`).join('; ')
      : 'None';

    const primaryDefect = item.detections && item.detections.length > 0
      ? item.detections[0].defect_type
      : 'None';

    const highestConf = item.highest_confidence !== undefined
      ? (item.highest_confidence > 1 ? item.highest_confidence : item.highest_confidence * 100).toFixed(1)
      : '0.0';

    return [
      `"${item.inspection_id || ''}"`,
      `"${item.product_id || ''}"`,
      `"${item.timestamp || ''}"`,
      `"${item.result || ''}"`,
      `"${defects.replace(/"/g, '""')}"`,
      `"${primaryDefect}"`,
      `"${highestConf}"`,
      `"${item.processing_time_ms || ''}"`,
      `"${item.status || 'Completed'}"`
    ].join(',');
  });

  const csvContent = [headers.join(','), ...rows].join('\r\n');
  downloadCSV(csvContent, filename);
}

export function exportAnalyticsToCSV(summary, defectDist, filename = 'metal_quality_analytics.csv') {
  const summaryHeaders = ['Metric', 'Value'];
  const summaryRows = [
    ['Total Inspections', summary.total || 0],
    ['Good Products', summary.good || 0],
    ['Defective Products', summary.defective || 0],
    ['Good Rate (%)', summary.goodRate || 0],
    ['Defect Rate (%)', summary.defectRate || 0],
    ['Average Processing Time (ms)', summary.avgProcessingTimeMs || 0]
  ].map(row => row.map(v => `"${v}"`).join(','));

  const defectHeaders = ['', ''];
  const defectTitle = ['\r\nDefect Class', 'Occurrences', 'Share (%)'].join(',');
  const defectRows = (defectDist || []).map(d => [
    `"${d.name}"`,
    `"${d.count}"`,
    `"${d.percentage}%"`
  ].join(','));

  const csvContent = [
    summaryHeaders.join(','),
    ...summaryRows,
    defectHeaders.join(','),
    defectTitle,
    ...defectRows
  ].join('\r\n');

  downloadCSV(csvContent, filename);
}

function downloadCSV(csvContent, filename) {
  const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.setAttribute('href', url);
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
