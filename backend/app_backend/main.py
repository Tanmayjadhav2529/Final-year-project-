from contextlib import asynccontextmanager
import os

from fastapi import FastAPI, Query
from fastapi.middleware.cors import CORSMiddleware

from config import MODEL_PATH
from routers import inspection, analytics, report
from services.data_service import get_all_inspections


@asynccontextmanager
async def lifespan(app: FastAPI):

    # ============================================================
    # YOLO MODEL LOADING
    # ============================================================
    # During development, our teammate's trained model may not
    # exist yet. So we check whether the model file exists.
    # ============================================================

    if os.path.exists(MODEL_PATH):

        print(f"Loading YOLO model from {MODEL_PATH}...")

        try:
            from ultralytics import YOLO
            app.state.model = YOLO(MODEL_PATH)
            print("YOLO model loaded successfully.")
        except (ImportError, OSError) as error:
            app.state.model = None
            print(f"YOLO model could not be loaded: {error}")
            print("Running in MOCK mode.")

    else:

        print("YOLO model not found.")
        print("Running in MOCK mode.")

        app.state.model = None

    yield

    print("Shutting down...")


app = FastAPI(
    title="Metal Defect Detection API",
    lifespan=lifespan
)


# Frontend ↔ Backend communication
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:5173",
        "http://127.0.0.1:5173",
        "http://localhost:4173",
        "http://127.0.0.1:4173"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok"
    }


@app.get("/inspections")
def list_inspections(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    limit: int | None = Query(None, ge=1),
    search: str | None = None,
    result: str | None = None,
    defect_type: str | None = None,
):
    inspections = get_all_inspections()

    if search:
        query = search.lower()
        inspections = [
            item for item in inspections
            if query in item.get("id", "").lower()
            or query in item.get("product_id", "").lower()
        ]

    if result:
        inspections = [item for item in inspections if item.get("verdict") == result]

    if defect_type:
        inspections = [
            item for item in inspections
            if any(defect.get("class_name") == defect_type for defect in item.get("defects", []))
        ]

    inspections = sorted(inspections, key=lambda item: item.get("timestamp", ""), reverse=True)
    total = len(inspections)

    if limit is not None:
        items = inspections[:limit]
    else:
        start = (page - 1) * page_size
        items = inspections[start:start + page_size]

    return {
        "items": items,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "totalPages": (total + page_size - 1) // page_size or 1
    }


# Inspection API
app.include_router(inspection.router)
app.include_router(analytics.router)
app.include_router(report.router)