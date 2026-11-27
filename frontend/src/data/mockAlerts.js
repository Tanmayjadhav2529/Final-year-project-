export const MOCK_ALERTS = [
  {
    alert_id: 'ALT-20261011-001',
    severity: 'critical',
    category: 'High defect-rate warning',
    title: 'Defect Rate Threshold Exceeded',
    description: 'Line 2 finishing mill rolling defect rate exceeded 15% across last 20 inspections.',
    timestamp: '2026-10-11T14:48:30Z',
    inspection_id: 'INSP-20261011-0101',
    is_read: false,
    acknowledged: false
  },
  {
    alert_id: 'ALT-20261011-002',
    severity: 'warning',
    category: 'Defect detected',
    title: 'Severe Mechanical Scratches Detected',
    description: 'Product STL-COIL-9941 flagged with 2 longitudinal scratches (confidence 94.2%).',
    timestamp: '2026-10-11T14:48:23Z',
    inspection_id: 'INSP-20261011-0101',
    is_read: false,
    acknowledged: false
  },
  {
    alert_id: 'ALT-20261011-003',
    severity: 'warning',
    category: 'Defect detected',
    title: 'Rolled-in Scale Embedded on Hot Mill',
    description: 'Product STL-PLT-8820 detected with hot scale crusts. Check descaling water nozzles.',
    timestamp: '2026-10-11T14:42:06Z',
    inspection_id: 'INSP-20261011-0099',
    is_read: true,
    acknowledged: true
  },
  {
    alert_id: 'ALT-20261011-004',
    severity: 'info',
    category: 'Camera',
    title: 'Camera Exposure Auto-Calibration',
    description: 'Line 1 GigE inspection sensor recalibrated dynamic range exposure to 850µs.',
    timestamp: '2026-10-11T14:10:00Z',
    inspection_id: null,
    is_read: true,
    acknowledged: true
  },
  {
    alert_id: 'ALT-20261011-005',
    severity: 'critical',
    category: 'MQTT disconnected',
    title: 'Secondary PLC MQTT Broker Heartbeat Missed',
    description: 'Keepalive ping timeout to factory floor industrial broker at 192.168.1.120:1883.',
    timestamp: '2026-10-11T13:45:15Z',
    inspection_id: null,
    is_read: true,
    acknowledged: true
  },
  {
    alert_id: 'ALT-20261011-006',
    severity: 'warning',
    category: 'Inspection processing error',
    title: 'Inference Latency Spike',
    description: 'YOLOv11 TensorRT inference batch time peaked at 112ms due to GPU memory re-allocation.',
    timestamp: '2026-10-11T13:15:22Z',
    inspection_id: null,
    is_read: true,
    acknowledged: true
  }
];
