# MetalInspect — Metal Surface Defect Detection System

A real-time AI-powered metal surface defect detection system. The system automatically inspects metal surfaces and returns a GOOD or BAD verdict with defect type, confidence score, and bounding box location.

---

## Project Overview

MetalInspect uses a two-stage deep learning pipeline to detect and classify surface defects on metal plates. It provides a web interface for single image inspection, batch inspection, live webcam inspection, inspection history, analytics, and PDF report generation.

---

## AI Pipeline

Detection and classification happens in two stages:

**Stage 1 — YOLOv11 Detection**
Scans the full image and draws bounding boxes around defect regions. Any detection below 0.32 confidence is discarded.

**Stage 2 — EfficientNet-B2 Classification**
Each detected crop is passed through EfficientNet-B2 with:
- TTA (Test Time Augmentation) — 3 passes: original, brighter, darker
- Temperature Scaling (T=1.2) — calibrates confidence to prevent overconfidence
- Probabilities averaged across all 3 augmentations

**Verdict Logic:**
```
No defects detected          → GOOD
Any defect confidence >= 0.2 → BAD
```

---

## Defect Classes

The system detects 6 defect types from the NEU Metal Surface Defect Dataset:

| Class | Description |
|---|---|
| Crazing | Network of fine cracks |
| Inclusion | Foreign material embedded in metal |
| Patches | Irregular surface blotches |
| Pitted Surface | Small pits or holes |
| Rolled-in Scale | Scale pressed in during rolling |
| Scratches | Linear surface scratches |

---

## Project Structure

```
Final-year-project-/
├── backend/
│   ├── requirements.txt
│   └── app_backend/
│       ├── main.py
│       ├── config.py
│       ├── .env
│       ├── models/
│       │   ├── best.pt                  <- YOLOv11 weights
│       │   └── best_classifier.pth     <- EfficientNet-B2 weights
│       ├── routers/
│       │   ├── inspection.py
│       │   ├── analytics.py
│       │   └── report.py
│       └── services/
│           ├── inspection_service.py
│           ├── classifier_service.py
│           ├── classification.py
│           ├── analytics_service.py
│           ├── data_service.py
│           └── report_service.py
│
└── frontend/
    ├── package.json
    └── src/
        ├── pages/
        ├── components/
        ├── services/
        └── context/
```

---

## Installation and Setup (Windows)

**Requirements:**
- Python 3.11 or higher
- Node.js 18 or higher

**Step 1 — Clone the repository**
```bash
git clone https://github.com/Tanmayjadhav2529/Final-year-project-.git
cd Final-year-project-
```

**Step 2 — Place model files**
```
backend/app_backend/models/best.pt
backend/app_backend/models/best_classifier.pth
```

**Step 3 — Set up backend**
```bash
cd backend/app_backend
python -m venv venv
venv\Scripts\activate
pip install -r ../requirements.txt
pip install torch torchvision opencv-python-headless
```

**Step 4 — Create `.env` file inside `backend/app_backend/`**
```dotenv
CONFIDENCE_THRESHOLD=0.32
BAD_THRESHOLD=0.2
```

**Step 5 — Set up frontend**
```bash
cd frontend
npm install
```

---

## Running the Project

**Start the backend** (Terminal 1):
```bash
cd backend/app_backend
venv\Scripts\activate
uvicorn main:app --reload --host 0.0.0.0 --port 8000
```

**Start the frontend** (Terminal 2):
```bash
cd frontend
npm run dev
```

**Access the application:**
```
Frontend        →  http://localhost:5173
Backend API     →  http://localhost:8000
API Docs        →  http://localhost:8000/docs
```

---

## Dataset

**NEU Metal Surface Defect Dataset**
- 1,800 grayscale images (300 per class, 6 classes)
- Original size: 200x200, resized to 640x640 for YOLO training
- Source: Northeastern University, China