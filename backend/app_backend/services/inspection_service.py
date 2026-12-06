import io
import os
from datetime import datetime, timezone

from PIL import Image
import numpy as np

from config import UPLOAD_DIR, CONFIDENCE_THRESHOLD, BAD_THRESHOLD
from services.classification import classify_detections
from services.data_service import save_inspection


DEFECT_CLASS_NAMES = {
    "crazing": "Crazing",
    "inclusion": "Inclusion",
    "patches": "Patches",
    "pitted_surface": "Pitted Surface",
    "rolled_in_scale": "Rolled-in Scale",
    "rolled-in_scale": "Rolled-in Scale",
    "scratches": "Scratches",
}


def normalize_class_name(class_name: str) -> str:
    normalized = str(class_name).strip().lower().replace(" ", "_").replace("-", "_")
    if normalized in DEFECT_CLASS_NAMES:
        return DEFECT_CLASS_NAMES[normalized]
    return str(class_name).replace("_", " ").replace("-", " ").title()


def save_image(image_bytes: bytes, filename: str, inspection_id: str) -> str:
    os.makedirs(UPLOAD_DIR, exist_ok=True)

    file_extension = os.path.splitext(os.path.basename(filename))[1].lower()
    saved_filename = f"{inspection_id}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, saved_filename)

    try:
        with open(file_path, "wb") as file:
            file.write(image_bytes)
    except OSError:
        if os.path.exists(file_path):
            try:
                os.remove(file_path)
            except OSError:
                pass
        raise

    return file_path


def run_inspection(image, model, image_path, inspection_id, classifier=None):
    confidence_threshold = CONFIDENCE_THRESHOLD
    image_filename = os.path.basename(image_path.replace("\\", "/"))
    image_url = f"/uploads/{image_filename}"

    if model is None:
        record = {
            "id": inspection_id,
            "timestamp": datetime.now(timezone.utc).isoformat(),
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [],
            "image_path": image_path,
            "image_url": image_url,
        }
        save_inspection(record)
        return record

    with Image.open(io.BytesIO(image)) as source_image:
        pil_image = source_image.convert("RGB")

    results = model.predict(pil_image, conf=confidence_threshold)

    detections = []
    for result in results:
        names = result.names
        boxes = result.boxes

        if boxes is None:
            continue

        xyxyn = boxes.xyxyn
        confidences = boxes.conf
        class_ids = boxes.cls

        for index, box in enumerate(xyxyn):
            coordinates = [max(0.0, min(1.0, float(value))) for value in box.tolist()]
            class_id = int(class_ids[index].item())
            class_name = names.get(class_id, str(class_id)) if isinstance(names, dict) else names[class_id]

            detections.append({
                "class_name": normalize_class_name(class_name),
                "confidence": float(confidences[index].item()),
                "bbox": coordinates,
            })

    result = classify_detections(detections, confidence_threshold)

    # EfficientNet refines YOLO's defect class using the detected image crop.
    # YOLO confidence and bounding-box coordinates remain unchanged.
    if classifier is not None and result["defects"]:
        image_bgr = np.asarray(pil_image)[:, :, ::-1].copy()

        for defect in result["defects"]:
            original_class_name = defect["class_name"]
            defect["original_class_name"] = original_class_name
            defect["classifier_confidence"] = None

            try:
                predicted_class, classifier_confidence = classifier.classify(
                    image_bgr,
                    defect["bbox"],
                )

                if predicted_class and str(predicted_class).lower() != "unknown":
                    defect["class_name"] = normalize_class_name(predicted_class)
                    defect["classifier_confidence"] = float(classifier_confidence)

            except Exception as error:
                print(f"EfficientNet classification failed: {error}")
                # Keep the original YOLO class if classification fails.


    record = {
        "id": inspection_id,
        "timestamp": datetime.now(timezone.utc).isoformat(),
        "status": "PROCESSED",
        "verdict": result["verdict"],
        "defects": result["defects"],
        "image_path": image_path,
        "image_url": image_url,
    }

    save_inspection(record)
    return record
