export const MOCK_SYSTEM_COMPONENTS = [
  {
    id: 'camera',
    name: 'Industrial Vision Camera',
    type: 'Hardware Sensor',
    status: 'Connected', // Connected, Disconnected, Connecting, Degraded, Error
    endpoint: 'rtsp://192.168.1.105:554/live/stream0',
    fps: 30,
    resolution: '1920x1080 @ 60Hz',
    latency_ms: 12,
    last_communication: '2026-10-11T14:48:35Z',
    details: 'Basler ace 2 GigE Vision industrial camera with active ring strobe lighting.'
  },
  {
    id: 'yolo_inference',
    name: 'YOLOv11 Inference Engine',
    type: 'AI Vision Model',
    status: 'Connected',
    endpoint: 'CUDA:0 / TensorRT FP16',
    model_version: 'YOLOv11x-steel-v2.1',
    latency_ms: 31.8,
    last_communication: '2026-10-11T14:48:32Z',
    details: 'Custom steel defect weights trained on 18,000 NEU/industrial annotated samples.'
  },
  {
    id: 'fastapi_backend',
    name: 'FastAPI Core REST Gateway',
    type: 'Backend Service',
    status: 'Connected',
    endpoint: 'http://localhost:8000/api',
    uptime: '4d 18h 32m',
    latency_ms: 8,
    last_communication: '2026-10-11T14:48:30Z',
    details: 'FastAPI async pipeline handling orchestration, validation, and database pooling.'
  },
  {
    id: 'mongodb',
    name: 'MongoDB Inspection Store',
    type: 'Database',
    status: 'Connected',
    endpoint: 'mongodb://localhost:27017/metal_inspect',
    records_count: 14820,
    latency_ms: 4,
    last_communication: '2026-10-11T14:48:29Z',
    details: 'Time-series capped collection for inspection records and defect bounding boxes.'
  },
  {
    id: 'websocket',
    name: 'Real-Time WebSocket Bus',
    type: 'Telemetry Stream',
    status: 'Connected',
    endpoint: 'ws://localhost:8000/ws/inspections',
    active_clients: 3,
    latency_ms: 5,
    last_communication: '2026-10-11T14:48:35Z',
    details: 'Low-latency broadcast channel pushing live bounding boxes and classification decisions.'
  },
  {
    id: 'mqtt',
    name: 'MQTT Factory PLC Broker',
    type: 'Industrial Fieldbus',
    status: 'Degraded',
    endpoint: 'mqtt://192.168.1.120:1883',
    topic: 'factory/line1/sorter',
    latency_ms: 85,
    last_communication: '2026-10-11T13:45:15Z',
    details: 'Pneumatic reject arm PLC link. Keepalive packet delay observed.'
  }
];

export const MOCK_SYSTEM_LOGS = [
  {
    id: 'log-101',
    event_type: 'FRAME_PROCESSED',
    component: 'YOLOv11 Inference Engine',
    timestamp: '2026-10-11T14:48:22Z',
    severity: 'info',
    message: 'Frame STL-COIL-9941 processed in 32.4ms. 2 Scratches detected.'
  },
  {
    id: 'log-100',
    event_type: 'CLASSIFICATION_DECISION',
    component: 'FastAPI Core REST Gateway',
    timestamp: '2026-10-11T14:48:22Z',
    severity: 'warning',
    message: 'Product STL-COIL-9941 classified as BAD. Pneumatic reject pulse dispatched.'
  },
  {
    id: 'log-099',
    event_type: 'DATABASE_WRITE',
    component: 'MongoDB Inspection Store',
    timestamp: '2026-10-11T14:48:23Z',
    severity: 'info',
    message: 'Inspection record INSP-20261011-0101 indexed and persisted successfully.'
  },
  {
    id: 'log-098',
    event_type: 'WS_BROADCAST',
    component: 'Real-Time WebSocket Bus',
    timestamp: '2026-10-11T14:48:23Z',
    severity: 'info',
    message: 'Broadcasted inspection_result event to 3 subscribed operator consoles.'
  },
  {
    id: 'log-097',
    event_type: 'HEARTBEAT_DELAY',
    component: 'MQTT Factory PLC Broker',
    timestamp: '2026-10-11T14:40:00Z',
    severity: 'warning',
    message: 'MQTT ping response latency reached 85ms on topic factory/line1/sorter.'
  },
  {
    id: 'log-096',
    event_type: 'HEALTH_CHECK_PASS',
    component: 'FastAPI Core REST Gateway',
    timestamp: '2026-10-11T14:30:00Z',
    severity: 'info',
    message: 'Periodic automated system health audit: 5 services healthy, 1 degraded.'
  }
];
