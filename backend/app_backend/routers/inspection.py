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
ALLOWED_IMAGE_FORMATS = {"JPEG", "PNG"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB
UPLOAD_CHUNK_SIZE = 64 * 1024  # 64 KB
MAX_BATCH_FILES = 10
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


async def _read_upload_with_limit(file: UploadFile, max_size: int) -> bytes:
    buffer = bytearray()
    while True:
        chunk = await file.read(UPLOAD_CHUNK_SIZE)
        if not chunk:
            break
        if len(buffer) + len(chunk) > max_size:
            raise HTTPException(
                status_code=413,
                detail="Image size must be less than 5 MB.",
            )
        buffer.extend(chunk)
    return bytes(buffer)


def _validate_image_bytes(image_bytes: bytes) -> None:
    try:
        with Image.open(BytesIO(image_bytes)) as uploaded_image:
            if uploaded_image.format not in ALLOWED_IMAGE_FORMATS:
                raise HTTPException(
                    status_code=400,
                    detail="Only genuine JPEG and PNG images are allowed.",
                )
            uploaded_image.verify()

        with Image.open(BytesIO(image_bytes)) as decoded_image:
            decoded_image.load()
            decoded_image.convert("RGB")
    except HTTPException:
        raise
    except Image.DecompressionBombError as exc:
        raise HTTPException(
            status_code=400,
            detail="Image dimensions exceed maximum allowed limit.",
        ) from exc
    except (UnidentifiedImageError, OSError, SyntaxError, ValueError, EOFError) as exc:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is not a valid image.",
        ) from exc


@router.post("/inspect/")
async def inspect_image(
    request: Request,
    file: UploadFile = File(...),
    confidence_threshold: float = Query(0.5, ge=0.0, le=1.0),
):

    # Validate file extension using os.path.splitext (do not trust browser MIME type)
    filename = file.filename or ""
    extension = os.path.splitext(filename)[1].lower()

    if extension not in ALLOWED_EXTENSIONS:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, JPEG, and PNG images are allowed."
        )

    # Read uploaded file in chunks and enforce size limit before buffering all bytes
    image_bytes = await _read_upload_with_limit(file, MAX_FILE_SIZE)

    # Check empty file
    if len(image_bytes) == 0:
        raise HTTPException(
            status_code=400,
            detail="Uploaded file is empty."
        )

    _validate_image_bytes(image_bytes)

    model = request.app.state.model

    # Only use EfficientNet with the real Ultralytics YOLO model.
    # This keeps MockModel-based tests unchanged.
    classifier = getattr(request.app.state, "classifier", None)
    if (
        model is None
        or not model.__class__.__module__.startswith("ultralytics.")
    ):
        classifier = None
    inspection_id = str(uuid4())

    image_path = save_image(
        image_bytes,
        filename,
        inspection_id,
    )

    try:
        result = run_inspection(
            image=image_bytes,
            model=model,
            image_path=image_path,
            inspection_id=inspection_id,
            confidence_threshold=confidence_threshold,
            classifier=classifier,
        )
    except HTTPException:
        if image_path and os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass
        raise
    except Exception as exc:
        if image_path and os.path.exists(image_path):
            try:
                os.remove(image_path)
            except OSError:
                pass
        raise HTTPException(
            status_code=500,
            detail="Inspection processing failed.",
        ) from exc

    return {
        "id": result["id"],
        "inspection_id": result["id"],
        "timestamp": result["timestamp"],
        "status": result["status"],
        "verdict": result["verdict"],
        "defects": result["defects"],
        "image_url": result["image_url"],
    }


@router.post("/inspect/batch/")
async def inspect_batch(
    request: Request,
    files: list[UploadFile] = File(...),
    confidence_threshold: float = Query(0.5, ge=0.0, le=1.0),
):
    if not files:
        raise HTTPException(
            status_code=400,
            detail="Please upload at least one image.",
        )

    if len(files) > MAX_BATCH_FILES:
        raise HTTPException(
            status_code=400,
            detail=f"A maximum of {MAX_BATCH_FILES} images is allowed per batch.",
        )

    model = getattr(request.app.state, "model", None)
    classifier = getattr(request.app.state, "classifier", None)

    if (
        model is None
        or not model.__class__.__module__.startswith("ultralytics.")
    ):
        classifier = None

    results = []

    for file in files:
        filename = file.filename or "unknown"
        image_path = None

        try:
            extension = os.path.splitext(filename)[1].lower()

            if extension not in ALLOWED_EXTENSIONS:
                raise HTTPException(
                    status_code=400,
                    detail="Only JPG, JPEG, and PNG images are allowed.",
                )

            image_bytes = await _read_upload_with_limit(file, MAX_FILE_SIZE)

            if not image_bytes:
                raise HTTPException(
                    status_code=400,
                    detail="Uploaded file is empty.",
                )

            _validate_image_bytes(image_bytes)

            inspection_id = str(uuid4())

            image_path = save_image(
                image_bytes,
                filename,
                inspection_id,
            )

            result = run_inspection(
                image=image_bytes,
                model=model,
                image_path=image_path,
                inspection_id=inspection_id,
                confidence_threshold=confidence_threshold,
                classifier=classifier,
            )

            results.append({
                "filename": filename,
                "id": result["id"],
                "inspection_id": result["id"],
                "timestamp": result["timestamp"],
                "status": result["status"],
                "verdict": result["verdict"],
                "defects": result["defects"],
                "image_url": result["image_url"],
            })

        except HTTPException as exc:
            if image_path and os.path.exists(image_path):
                try:
                    os.remove(image_path)
                except OSError:
                    pass

            results.append({
                "filename": filename,
                "status": "FAILED",
                "error": exc.detail,
            })

        except Exception as exc:
            if image_path and os.path.exists(image_path):
                try:
                    os.remove(image_path)
                except OSError:
                    pass

            print(f"Batch inspection failed for {filename}: {exc}")

            results.append({
                "filename": filename,
                "status": "FAILED",
                "error": "Inspection processing failed.",
            })

        finally:
            await file.close()

    return {
        "total": len(results),
        "processed": sum(
            item.get("status") == "PROCESSED" for item in results
        ),
        "not_processed": sum(
            item.get("status") == "NOT_PROCESSED" for item in results
        ),
        "failed": sum(
            item.get("status") == "FAILED" for item in results
        ),
        "results": results,
    }
