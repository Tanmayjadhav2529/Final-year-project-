from contextlib import asynccontextmanager
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from config import ALLOWED_ORIGINS, MODEL_PATH, UPLOAD_DIR
from routers import inspection, analytics, report


classifier_service = None


@asynccontextmanager
async def lifespan(app: FastAPI):
    global classifier_service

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


    app.state.classifier = None

    if app.state.model is not None:
        try:
            if classifier_service is None:
                from services.classifier_service import ClassifierService
                classifier_service = ClassifierService()

            app.state.classifier = classifier_service
            print("EfficientNet-B2 classifier loaded successfully.")
        except Exception as error:
            app.state.classifier = None
            print(f"EfficientNet classifier unavailable: {error}")
            print("Continuing with YOLO predictions only.")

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


def custom_openapi():
    from fastapi.openapi.utils import get_openapi

    if app.openapi_schema:
        return app.openapi_schema

    schema = get_openapi(
        title=app.title,
        version=app.version,
        description=app.description,
        routes=app.routes,
    )

    request_schema = (
        schema["paths"]["/inspect/batch/"]["post"]
        ["requestBody"]["content"]["multipart/form-data"]["schema"]
    )

    reference = request_schema.get("$ref")
    if reference:
        schema_name = reference.split("/")[-1]
        request_schema = schema["components"]["schemas"][schema_name]

    file_items = request_schema["properties"]["files"]["items"]
    file_items.pop("contentMediaType", None)
    file_items["format"] = "binary"

    app.openapi_schema = schema
    return app.openapi_schema


app.openapi = custom_openapi
