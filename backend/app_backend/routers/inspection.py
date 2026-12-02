from datetime import datetime, time, timezone
import os
from typing import Literal
from fastapi import APIRouter, File, UploadFile, Request, HTTPException, Query
from PIL import Image, UnidentifiedImageError
from io import BytesIO
from uuid import uuid4

from services.inspection_service import save_image, run_inspection
from services.data_service import get_all_inspections


router = APIRouter(tags=["Inspection"])


ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
_MIN_UTC = datetime.min.replace(tzinfo=timezone.utc)


def _get_defects(item: dict) -> list[dict]:
    defects = item.get("defects")
    if not isinstance(defects, list):
        return []
    return [defect for defect in defects if isinstance(defect, dict)]


def _get_highest_confidence(item: dict) -> float:
    confidences: list[float] = []
    for defect in _get_defects(item):
        conf = defect.get("confidence")
        if isinstance(conf, bool) or conf is None:
            continue
        try:
            value = float(conf)
        except (TypeError, ValueError):
            continue
        if value == value:  # exclude NaN
            confidences.append(value)
    return max(confidences) if confidences else -1.0


def _parse_timestamp(value: object) -> datetime | None:
    if not isinstance(value, str):
        return None
    text = value.strip()
    if not text:
        return None
    try:
        parsed = datetime.fromisoformat(text)
    except ValueError:
        return None
    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def _parse_date_bound(value: str, param_name: str, is_end: bool) -> datetime:
    text = value.strip()
    try:
        if "T" not in text and " " not in text:
            parsed_date = datetime.fromisoformat(text).date()
            bound_time = time.max if is_end else time.min
            return datetime.combine(parsed_date, bound_time, tzinfo=timezone.utc)
        parsed = datetime.fromisoformat(text)
    except ValueError as exc:
        raise HTTPException(
            status_code=400,
            detail=f"Invalid {param_name} format. Expected YYYY-MM-DD or ISO 8601 datetime.",
        ) from exc

    if parsed.tzinfo is None:
        return parsed.replace(tzinfo=timezone.utc)
    return parsed.astimezone(timezone.utc)


def _serialize_inspection(item: dict) -> dict:
    serialized = dict(item)
    image_path = serialized.pop("image_path", None)

    image_url = serialized.get("image_url")
    if not image_url and isinstance(image_path, str) and image_path.strip():
        filename = os.path.basename(image_path.replace("\\", "/"))
        if filename:
            serialized["image_url"] = f"/uploads/{filename}"
    elif "image_url" not in serialized:
        serialized["image_url"] = None

    serialized["defects"] = _get_defects(item)
    return serialized


@router.get("/inspections")
async def list_inspections(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    limit: int | None = Query(None, ge=1),
    search: str | None = None,
    result: str | None = None,
    defect_type: str | None = None,
    start_date: str | None = None,
    end_date: str | None = None,
    startDate: str | None = Query(None, include_in_schema=False),
    endDate: str | None = Query(None, include_in_schema=False),
    sort_by: Literal["timestamp", "verdict", "highest_confidence"] = "timestamp",
    sort_order: Literal["asc", "desc"] = "desc",
):
    raw_inspections = get_all_inspections()
    inspections = [item for item in raw_inspections if isinstance(item, dict)]

    effective_start = start_date if start_date not in (None, "") else startDate
    effective_end = end_date if end_date not in (None, "") else endDate

    start_bound = (
        _parse_date_bound(effective_start, "start_date", is_end=False)
        if effective_start and effective_start.strip()
        else None
    )
    end_bound = (
        _parse_date_bound(effective_end, "end_date", is_end=True)
        if effective_end and effective_end.strip()
        else None
    )

    if search and search.strip():
        query = search.strip().lower()
        inspections = [
            item for item in inspections
            if query in str(item.get("id") or "").lower()
            or query in str(item.get("product_id") or "").lower()
        ]

    if result and result.strip():
        normalized_result = result.strip().upper()
        if normalized_result != "ALL":
            inspections = [
                item for item in inspections
                if str(item.get("verdict") or "").upper() == normalized_result
                or str(item.get("status") or "").upper() == normalized_result
            ]

    if defect_type and defect_type.strip():
        normalized_defect = defect_type.strip().lower()
        if normalized_defect != "all":
            inspections = [
                item for item in inspections
                if any(
                    str(defect.get("class_name") or "").lower() == normalized_defect
                    for defect in _get_defects(item)
                )
            ]

    if start_bound is not None or end_bound is not None:
        filtered_by_date = []
        for item in inspections:
            parsed_ts = _parse_timestamp(item.get("timestamp"))
            if parsed_ts is None:
                continue
            if start_bound is not None and parsed_ts < start_bound:
                continue
            if end_bound is not None and parsed_ts > end_bound:
                continue
            filtered_by_date.append(item)
        inspections = filtered_by_date

    if sort_by == "timestamp":
        inspections.sort(
            key=lambda item: (
                (1, parsed) if (parsed := _parse_timestamp(item.get("timestamp"))) is not None else (0, _MIN_UTC)
            ),
            reverse=(sort_order == "desc"),
        )
    elif sort_by == "highest_confidence":
        inspections.sort(
            key=_get_highest_confidence,
            reverse=(sort_order == "desc"),
        )
    else:
        inspections.sort(
            key=lambda item: str(item.get("verdict") or item.get("status") or ""),
            reverse=(sort_order == "desc"),
        )

    total = len(inspections)
    if limit is not None:
        page_items = inspections[:limit]
    else:
        start = (page - 1) * page_size
        page_items = inspections[start:start + page_size]

    items = [_serialize_inspection(item) for item in page_items]

    return {
        "items": items,
        "total": total,
        "page": page,
        "pageSize": page_size,
        "totalPages": (total + page_size - 1) // page_size or 1,
    }


@router.post("/inspect/")
async def inspect_image(
    request: Request,
    file: UploadFile = File(...),
    confidence_threshold: float = Query(0.5, ge=0.0, le=1.0),
):

    # Check file extension
    filename = file.filename or ""
    extension = filename.lower().rsplit(".", 1)[-1]

    if f".{extension}" not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, and PNG images are allowed."
        )

    # Read uploaded file
    image_bytes = await file.read()

    # Check file size
    if len(image_bytes) > MAX_FILE_SIZE:
        raise HTTPException(
            status_code=413,
            detail="Image size must be less than 5 MB."
        )

    # Check empty file
    if len(image_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    try:
        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            uploaded_image.verify()
    except (UnidentifiedImageError, OSError):
        raise HTTPException(status_code=400, detail="Uploaded file is not a valid image.")

    model = request.app.state.model
    inspection_id = str(uuid4())

    image_path = save_image(
        image_bytes,
        filename,
        inspection_id,
    )

    # Run inspection
    result = run_inspection(
        image=image_bytes,
        model=model,
        image_path=image_path,
        inspection_id=inspection_id,
        confidence_threshold=confidence_threshold,
    )

    return {
        "id": result["id"],
        "inspection_id": result["id"],
        "timestamp": result["timestamp"],
        "status": result["status"],
        "verdict": result["verdict"],
        "defects": result["defects"],
        "image_url": result["image_url"],
    }
