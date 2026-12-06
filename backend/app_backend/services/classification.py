from typing import List, Dict, Any

from config import CONFIDENCE_THRESHOLD, BAD_THRESHOLD


def classify_detections(detections, confidence_threshold=CONFIDENCE_THRESHOLD, bad_threshold=BAD_THRESHOLD):
    defects = []

    for detection in detections:
        confidence = float(detection["confidence"])

        # Skip detections below confidence threshold
        if confidence < confidence_threshold:
            continue

        # Special rule: pitted_surface needs higher confidence
        if detection["class_name"].lower().replace(" ", "_") == "pitted_surface":
            if confidence < 0.35:
                continue

        defects.append({
            "class_name": detection["class_name"],
            "confidence": confidence,
            "bbox": detection["bbox"]
        })

    # GOOD/BAD decision — mirrors your original pipeline logic
    if not defects:
        verdict = "GOOD"
    elif any(d["confidence"] >= bad_threshold for d in defects):
        verdict = "BAD"
    else:
        verdict = "GOOD"

    return {
        "verdict": verdict,
        "defects": defects
    }