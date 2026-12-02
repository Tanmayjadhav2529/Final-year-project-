from fastapi import APIRouter, File, UploadFile, Request, HTTPException, Query
from PIL import Image, UnidentifiedImageError
from io import BytesIO
from uuid import uuid4
from typing import Literal

from services.inspection_service import save_image, run_inspection
from services.data_service import get_all_inspections


router = APIRouter(tags=["Inspection"])


ALLOWED_EXTENSIONS = {".jpg", ".jpeg", ".png"}
MAX_FILE_SIZE = 5 * 1024 * 1024  # 5 MB


@router.get("/inspections")
async def list_inspections(
    page: int = Query(1, ge=1),
    page_size: int = Query(10, ge=1, le=100),
    limit: int | None = Query(None, ge=1),
    search: str | None = None,
    result: str | None = None,
    defect_type: str | None = None,
    sort_by: Literal["timestamp", "verdict"] = "timestamp",
    sort_order: Literal["asc", "desc"] = "desc",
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

    if sort_by == "timestamp":
        inspections.sort(
            key=lambda item: item.get("timestamp", ""),
            reverse=(sort_order == "desc")
        )
    else:
        inspections.sort(
            key=lambda item: str(item.get("verdict") or item.get("status") or ""),
            reverse=(sort_order == "desc")
        )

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