from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import ALLOWED_ORIGINS, MODEL_PATH, UPLOAD_DIR
from routers import inspection, analytics, report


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
            print("YOLO inference unavailable.")

    else:

        print("YOLO model not found.")
        print("YOLO inference unavailable.")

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
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.get("/health")
def health_check():
    return {
        "status": "ok"
    }


os.makedirs(UPLOAD_DIR, exist_ok=True)
app.mount("/uploads", StaticFiles(directory=UPLOAD_DIR), name="uploads")


# Inspection API
app.include_router(inspection.router)
app.include_router(analytics.router)
app.include_router(report.router)