import json
import os
import tempfile
from threading import Lock

from config import DATA_DIR


DATA_FILE = os.path.join(DATA_DIR, "inspections.json")
DATA_LOCK = Lock()


class InspectionStorageError(RuntimeError):
    """Raised when inspection storage cannot be read or contains corrupted JSON."""


def _to_portable_image_path(image_path: str) -> str:
    """Convert an image path into a portable relative path under uploads/."""
    normalized = image_path.replace("\\", "/").strip()
    filename = os.path.basename(normalized)
    if not filename:
        return image_path
    return f"uploads/{filename}"


def _normalize_record_for_storage(record: dict) -> dict:
    stored = dict(record)
    image_path = stored.get("image_path")
    if isinstance(image_path, str) and image_path.strip():
        stored["image_path"] = _to_portable_image_path(image_path)
    return stored


def _read_inspections_unlocked() -> list:
    if not os.path.exists(DATA_FILE):
        return []

    try:
        with open(DATA_FILE, "r", encoding="utf-8") as file:
            raw = file.read()
    except OSError as exc:
        raise InspectionStorageError(
            f"Failed to read inspection storage file: {DATA_FILE}"
        ) from exc

    if not raw.strip():
        return []

    try:
        data = json.loads(raw)
    except json.JSONDecodeError as exc:
        raise InspectionStorageError(
            f"Inspection storage file contains invalid JSON: {DATA_FILE}"
        ) from exc

    if not isinstance(data, list):
        raise InspectionStorageError(
            f"Inspection storage file must contain a JSON array: {DATA_FILE}"
        )

    return data


def save_inspection(record: dict):
    """
    Save an inspection record to the local JSON file.
    """
    if not isinstance(record, dict):
        raise TypeError("Inspection record must be a dictionary.")

    os.makedirs(DATA_DIR, exist_ok=True)
    stored_record = _normalize_record_for_storage(record)

    with DATA_LOCK:
        inspections = _read_inspections_unlocked()
        inspections.append(stored_record)

        temp_path = None
        try:
            with tempfile.NamedTemporaryFile(
                mode="w",
                encoding="utf-8",
                dir=DATA_DIR,
                delete=False,
                suffix=".tmp",
            ) as temp_file:
                temp_path = temp_file.name
                json.dump(inspections, temp_file, indent=4, ensure_ascii=False)
                temp_file.flush()
                os.fsync(temp_file.fileno())

            os.replace(temp_path, DATA_FILE)
            temp_path = None
        finally:
            if temp_path and os.path.exists(temp_path):
                os.remove(temp_path)


def get_all_inspections():
    """
    Return all saved inspection records.
    """
    with DATA_LOCK:
        return _read_inspections_unlocked()
