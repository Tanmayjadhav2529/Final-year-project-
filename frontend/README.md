# MetalInspect — Real-Time Metal Surface Inspection & Defect Detection System

**MetalInspect** is an industrial-grade quality control web dashboard for automated steel and metal surface anomaly detection. Powered by a planned **YOLOv11** deep learning inference pipeline, **FastAPI** asynchronous REST/WebSocket gateway, **MongoDB** time-series inspection storage, and fieldbus **MQTT** industrial device telemetry.

The frontend is built with **React 19**, **Vite**, **Tailwind CSS**, **React Router v7**, **Recharts**, **Lucide React**, and a resilient **WebSocket** event architecture.

---

## 1. Project Architecture & Philosophy

```
  ┌────────────────────────────────────────────────────────┐
  │                 Industrial Metal Line                  │
  │   [GigE Camera] ──(RTSP)──> [OpenCV Frame Grabber]     │
  └───────────────────────────────┬────────────────────────┘
                                  ▼
  ┌────────────────────────────────────────────────────────┐
  │         Python AI Inference Core (YOLOv11x)            │
  │         Defect Coordinates: [x_min, y_min, x_max, y_max]│
  └───────────────────────────────┬────────────────────────┘
                                  ▼
  ┌────────────────────────────────────────────────────────┐
  │           FastAPI Gateway (Port 8000)                  │
  │   - REST API: /api/inspections, /api/analytics         │
  │   - WebSocket: ws://localhost:8000/ws/inspections      │
  │   - MongoDB: Motor async driver persistence            │
  │   - MQTT Bridge: Python paho-mqtt client               │
  └───────────────────────┬─────────────────┬──────────────┘
                          │ (REST)          │ (WS Events)
                          ▼                 ▼
  ┌────────────────────────────────────────────────────────┐
  │           MetalInspect React Frontend (Vite)           │
  │   - Clean Service Layer (apiClient, inspectionService) │
  │   - Normalized Bounding Box Overlay (0.0 to 1.0)       │
  │   - Dual-Mode Operation (Mock Simulation vs Real API)  │
  └────────────────────────────────────────────────────────┘
```

> **Current Implementation State:**
> The frontend application is 100% complete, runnable, and fully functional. Because the FastAPI backend, MongoDB database, and YOLOv11 model are pending development, the frontend includes a **high-fidelity Mock Data Architecture** (`VITE_USE_MOCK_DATA=true`) with synthetic metal plates and real-time WebSocket simulators.

---

## 2. Technology Stack

- **Framework**: [React 19](https://react.dev/) + [Vite 8](https://vitejs.dev/)
- **Routing**: [React Router v7](https://reactrouter.com/)
- **Styling**: [Tailwind CSS v3](https://tailwindcss.com/) with custom industrial color tokens (`slate-900`, `emerald-500`, `rose-500`, `amber-500`)
- **Visualizations**: [Recharts](https://recharts.org/) (Donut ratio charts, Defect class horizontal bars, Area throughput curves, Shift volume breakdowns)
- **Icons**: [Lucide React](https://lucide.dev/)
- **Networking**: [Axios](https://axios-http.com/) with request/response interceptors & Native WebSocket API with exponential backoff reconnects
- **State Management**: React Context API (`InspectionContext`, `SystemContext`, `AlertContext`)

---

## 3. Seven Complete Application Pages

1. **Operational Dashboard (`/`)**:
   - 4 KPI metric cards: Total Inspected, Good Products (Passed), Defective Products (Rejected), Defect Rate (with zero-division protection).
   - Donut chart comparing GOOD vs BAD product ratio.
   - Horizontal bar chart showing defect distribution across NEU defect classes.
   - Rolling hourly throughput and defect velocity chart.
   - Recent inspections table with direct "Details" dossier modal trigger.
   - 6-component system health status summary.

2. **Live Inspection Workspace (`/inspection`)**:
   - Optical Inspection Viewer with HUD corner reticles, laser scanning line animation, and ROI indicator.
   - Reusable `DetectionOverlay` component plotting normalized bounding boxes `[x_min, y_min, x_max, y_max]` (0.0 to 1.0) scaled dynamically to image dimensions.
   - Prominent GOOD / BAD classification banner with reason and duration.
   - Interactive Detection List with confidence score meters, coordinate display, and hover interaction linking list items to highlighted bounding boxes.
   - Controls: Start Inspection / Simulation, Stop Inspection, Capture Single Frame, Clear Display, and Client Confidence Threshold Slider (10% - 95%).

3. **Inspection History & Records (`/history`)**:
   - Searchable table supporting Inspection ID and Product ID query filters.
   - Filter dropdowns: GOOD/BAD verdict, Defect category, and Date ranges (From/To).
   - Column sorting: Newest/Oldest, Highest/Lowest confidence.
   - Pagination with configurable records-per-page (10, 20, 50).
   - One-click CSV export of filtered records.
   - Complete Inspection Dossier modal with overlay viewer.

4. **Quality Analytics & Reports (`/analytics`)**:
   - Rolling time range filtering (24 Hours, 7 Days, 30 Days).
   - KPI metrics: Total volume, Conformance rate, Defect rate, Mean inference latency.
   - Production volume breakdown across Operating Shifts (Shift A 06:00-14:00, Shift B 14:00-22:00, Shift C 22:00-06:00).
   - Multi-day stacked inspection throughput chart.
   - CSV quality report generation.

5. **System Health & Telemetry (`/monitoring`)**:
   - 6 Status cards: **Basler GigE Industrial Camera**, **YOLOv11 Inference Engine**, **FastAPI Core Gateway**, **MongoDB Inspection Store**, **Real-Time WebSocket Bus**, and **MQTT Factory PLC Broker**.
   - Displays latency (ms), endpoints, last heartbeat timestamps, and component descriptions.
   - Interactive "Test Connection" ping action on each service.
   - Chronological System Event Audit Log with Severity filters (INFO, WARNING, CRITICAL).
   - Configurable background polling rate (5s, 15s, 30s, Manual).

6. **System Settings (`/settings`)**:
   - **Inspection Preferences**: Visualization threshold slider (10% to 95%), overlay bounding box default toggle, and auto-follow latest frame switch.
   - **Camera Setup**: Source selection (Basler GigE RTSP, USB3 Video sensor, Synthetic test pattern), RTSP endpoint configuration, and sensor handshake tester.
   - **Connection Information**: FastAPI base URL, WebSocket endpoint, and MQTT fieldbus status display (isolated without exposing browser secrets).
   - **Operator Preferences**: Station operator console ID tag, telemetry polling rate, and notification audio/visual toggles.

---

## 4. Installation & Startup Instructions

### Prerequisites
- Node.js version 18+ (tested on Node v24.13.1)
- npm version 9+ (tested on npm 11.8.0)

### 1. Clone & Enter Directory
```bash
cd "Metal Detection/Project"
```

### 2. Install Dependencies
```bash
npm install
```

### 3. Environment Configuration
Create a `.env` file from the provided `.env.example`:
```bash
cp .env.example .env
```
Default `.env` contents:
```env
VITE_API_BASE_URL=http://localhost:8000/api
VITE_WS_URL=ws://localhost:8000/ws/inspections
VITE_USE_MOCK_DATA=true
VITE_APP_VERSION=v1.0.0
```

### 4. Run Development Server
```bash
npm run dev
```
Open your browser at: **`http://localhost:5173/`**

### 5. Build for Production
```bash
npm run build
```
The optimized bundle is generated into the `dist/` directory.

---

## 5. Dual-Mode Architecture: Mock vs Real Backend

The application uses an environment-driven service layer pattern. Every component consumes modular services (`dashboardService`, `inspectionService`, etc.) rather than making direct HTTP calls.

| Feature | Mock Mode (`VITE_USE_MOCK_DATA=true`) | Real Mode (`VITE_USE_MOCK_DATA=false`) |
| :--- | :--- | :--- |
| **API Requests** | Served instantly from centralized in-memory mock datasets | Dispatched via Axios to `VITE_API_BASE_URL` |
| **WebSocket** | Simulated event emitter pushes live synthetic frames | Connected to `ws://localhost:8000/ws/inspections` |
| **UI Indicators** | Displays amber **SIMULATION MODE (Mock Data)** banner | Displays green **LIVE BACKEND CONNECTED** badge |
| **Error Handling** | Safe fallbacks without network crashes | Displays friendly error cards if backend is offline |

To connect to your actual FastAPI backend when ready, simply change:
```env
VITE_USE_MOCK_DATA=false
```
in your `.env` file and restart Vite.

---

## 6. Proposed REST API Contract for FastAPI Developer

Below are the exact endpoint contracts prepared for the FastAPI backend developer.

### Base URL: `http://localhost:8000/api`

#### 1. System Health
- **Endpoint**: `GET /health`
- **Response**:
```json
{
  "status": "ok",
  "version": "1.0.0",
  "inference_ready": true,
  "mongodb_connected": true
}
```

#### 2. Dashboard Summary
- **Endpoint**: `GET /api/dashboard/summary`
- **Response**:
```json
{
  "total": 943,
  "good": 854,
  "defective": 89,
  "goodRate": 90.56,
  "defectRate": 9.44,
  "formattedGoodRate": "90.6%",
  "formattedDefectRate": "9.4%",
  "defectDistribution": [
    { "name": "Scratches", "count": 34, "percentage": 38.2 },
    { "name": "Rolled-in Scale", "count": 22, "percentage": 24.7 }
  ],
  "avgLatencyMs": 32.4
}
```

#### 3. List Inspections (Paginated & Filtered)
- **Endpoint**: `GET /api/inspections`
- **Query Parameters**:
  - `page` (int, default: 1)
  - `page_size` (int, default: 10)
  - `search` (string, optional: inspection_id or product_id)
  - `result` (string, optional: "GOOD" | "BAD")
  - `defect_type` (string, optional: "Scratches" | "Rolled-in Scale" | ...)
  - `start_date` (ISO date string, optional)
  - `end_date` (ISO date string, optional)
  - `sort_by` (string, default: "timestamp")
  - `sort_order` (string: "asc" | "desc")
- **Response**:
```json
{
  "items": [
    {
      "inspection_id": "INSP-20261011-0101",
      "product_id": "STL-COIL-9941",
      "timestamp": "2026-10-11T14:48:22Z",
      "result": "BAD",
      "highest_confidence": 0.942,
      "processing_time_ms": 32.4,
      "image_url": "http://localhost:8000/media/frames/0101.jpg",
      "annotated_image_url": null,
      "line_id": "Line 2 - Finishing Mill",
      "operator": "Vision-Station-02",
      "detections": [
        {
          "id": "det-101-1",
          "defect_type": "Scratches",
          "confidence": 0.942,
          "bbox": {
            "x_min": 0.20,
            "y_min": 0.22,
            "x_max": 0.46,
            "y_max": 0.70
          }
        }
      ],
      "notes": "Longitudinal mechanical gouge on surface."
    }
  ],
  "total": 943,
  "page": 1,
  "pageSize": 10,
  "totalPages": 95
}
```

#### 4. Single Inspection Detail
- **Endpoint**: `GET /api/inspections/{inspection_id}`
- **Response**: Single inspection object matching the schema above.

#### 5. Inspection Stream Controls
- **Endpoint**: `POST /api/inspections/start`
  - **Body**: `{ "stream_url": "rtsp://..." }`
  - **Response**: `{ "status": "success", "message": "Inspection pipeline started", "active": true }`
- **Endpoint**: `POST /api/inspections/stop`
  - **Response**: `{ "status": "success", "message": "Inspection pipeline stopped", "active": false }`
- **Endpoint**: `POST /api/inspections/capture`
  - **Response**: `{ "status": "success", "inspection": { ... } }`

#### 6. System Status Diagnostics
- **Endpoint**: `GET /api/system/status`
- **Response**:
```json
{
  "timestamp": "2026-10-11T14:48:35Z",
  "overall_status": "Healthy",
  "components": [
    {
      "id": "camera",
      "name": "Industrial Vision Camera",
      "type": "Hardware Sensor",
      "status": "Connected",
      "endpoint": "rtsp://192.168.1.105:554/live/stream0",
      "latency_ms": 12,
      "last_communication": "2026-10-11T14:48:35Z"
    }
  ]
}
```

#### 7. Alerts Management
- **Endpoint**: `GET /api/alerts`
- **Endpoint**: `PATCH /api/alerts/{alert_id}/acknowledge`
  - **Response**: `{ "status": "success", "alert_id": "ALT-001", "acknowledged": true }`

---

## 7. Proposed WebSocket Event Contract

Endpoint: `ws://localhost:8000/ws/inspections`

All messages are transmitted as JSON with an `event` header and a `data` payload.

### Event Envelope Specification

#### 1. Live Inspection Result Event: `inspection_result`
Emitted every time a metal surface frame is evaluated by YOLOv11.
```json
{
  "event": "inspection_result",
  "data": {
    "inspection_id": "INSP-20261011-0102",
    "product_id": "STL-COIL-9942",
    "timestamp": "2026-10-11T14:50:00Z",
    "result": "BAD",
    "highest_confidence": 0.954,
    "processing_time_ms": 31.8,
    "image_url": "http://localhost:8000/media/frames/0102.jpg",
    "line_id": "Line 2 - Finishing Mill",
    "detections": [
      {
        "id": "det-102-1",
        "defect_type": "Rolled-in Scale",
        "confidence": 0.954,
        "bbox": {
          "x_min": 0.22,
          "y_min": 0.28,
          "x_max": 0.40,
          "y_max": 0.54
        }
      }
    ],
    "notes": "Secondary descaling failure during hot rolling pass."
  }
}
```
*Note on Coordinates:* Bounding boxes (`x_min`, `y_min`, `x_max`, `y_max`) are normalized floats between `0.0` and `1.0`. The `DetectionOverlay` component will automatically scale them accurately to the displayed container dimensions.

#### 2. System Status Event: `system_status`
```json
{
  "event": "system_status",
  "data": {
    "component": "camera",
    "status": "Connected",
    "latency_ms": 11,
    "timestamp": "2026-10-11T14:50:01Z",
    "message": "Optical link synchronized at 60 FPS."
  }
}
```

#### 3. Real-Time Alert Event: `alert`
```json
{
  "event": "alert",
  "data": {
    "alert_id": "ALT-20261011-007",
    "severity": "critical",
    "category": "Defect detected",
    "title": "Severe Rolling Crack Detected",
    "description": "Product STL-COIL-9943 flagged with Longitudinal Crazing (97.1%).",
    "timestamp": "2026-10-11T14:50:02Z",
    "inspection_id": "INSP-20261011-0103",
    "is_read": false,
    "acknowledged": false
  }
}
```

---

## 8. MQTT Fieldbus Integration Boundary

To ensure browser security and maintain clean industrial architecture:
- **Architecture Pattern**:
  `React Frontend ↔ FastAPI REST/WebSocket ↔ Python paho-mqtt Client ↔ Industrial Fieldbus / PLC`
- **Browser Protection**:
  React **does not** connect directly to the MQTT broker port (1883/8883) and **does not store** broker credentials. All device acknowledgements, solenoid reject arm triggers, and sensor heartbeats pass through FastAPI authentication and permission boundaries.

---

## 9. Remaining Backend Implementation Roadmap

The backend developer will need to build the following modules in Python/FastAPI:

1. **Python YOLOv11 Inference Pipeline**:
   - Load PyTorch / TensorRT weights: `yolov11x-steel.engine`
   - Implement frame preprocessing, inference, and Non-Maximum Suppression (NMS).
   - Normalize bounding box outputs to `[x_min, y_min, x_max, y_max]` in `[0.0, 1.0]` range.
2. **FastAPI Endpoints**:
   - Implement the REST endpoints specified in Section 6.
   - Implement CORS headers allowing `http://localhost:5173`.
3. **MongoDB Persistence**:
   - Collections: `inspections` (capped or time-series indexed on `timestamp` and `product_id`), `alerts`, and `system_logs`.
4. **WebSocket Server**:
   - Starlette/FastAPI `WebSocketEndpoint` broadcasting `inspection_result` payloads to connected operator clients.
5. **Camera RTSP Consumer**:
   - Async thread reading OpenCV `cv2.VideoCapture` from RTSP stream, feeding frames to YOLOv11 pipeline.
6. **MQTT Device Bridge**:
   - Publish PLC trigger commands (e.g. pneumatic reject gate) when `result == "BAD"`.

---

## 10. Verification & Build Results

- **Vite Production Build**: `npm run build` completed successfully with code 0 (`dist/` generated with zero errors).
- **Dependencies**: React 19, React Router v7, Recharts, Lucide React, Axios, Tailwind CSS all tested and verified.
- **Pages**: All 7 navigation items functional and responsive.
- **Mock Mode**: Functional out-of-the-box with procedural metal surface textures and synthetic real-time event simulation.
