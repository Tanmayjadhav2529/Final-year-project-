from io import BytesIO
import os

from reportlab.lib.pagesizes import A4
from reportlab.lib.utils import ImageReader
from reportlab.pdfgen import canvas

from config import UPLOAD_DIR
from services.data_service import get_all_inspections


_PAGE_MARGIN = 50
_LINE_HEIGHT = 18


def _find_inspection(inspection_id: str) -> dict | None:
    for inspection in get_all_inspections():
        if isinstance(inspection, dict) and inspection.get("id") == inspection_id:
            return inspection
    return None


def _derive_image_url(inspection: dict) -> str | None:
    image_url = inspection.get("image_url")
    if isinstance(image_url, str) and image_url.strip():
        return image_url

    image_path = inspection.get("image_path")
    if isinstance(image_path, str) and image_path.strip():
        filename = os.path.basename(image_path.replace("\\", "/"))
        if filename:
            return f"/uploads/{filename}"

    return None


def _resolve_image_path(inspection: dict) -> str | None:
    image_path = inspection.get("image_path")
    if isinstance(image_path, str) and image_path.strip():
        if os.path.isfile(image_path):
            return image_path
        filename = os.path.basename(image_path.replace("\\", "/"))
        if filename:
            candidate = os.path.join(UPLOAD_DIR, filename)
            if os.path.isfile(candidate):
                return candidate

    image_url = inspection.get("image_url")
    if isinstance(image_url, str) and image_url.strip():
        filename = os.path.basename(image_url.split("?")[0].replace("\\", "/"))
        if filename:
            candidate = os.path.join(UPLOAD_DIR, filename)
            if os.path.isfile(candidate):
                return candidate

    return None


def _safe_defects(inspection: dict) -> list[dict]:
    defects = inspection.get("defects")
    if not isinstance(defects, list):
        return []
    return [defect for defect in defects if isinstance(defect, dict)]


def _format_confidence(value: object) -> str:
    if isinstance(value, bool) or value is None:
        return "N/A"
    try:
        numeric = float(value)
    except (TypeError, ValueError):
        return "N/A"
    if numeric != numeric:  # NaN
        return "N/A"
    return f"{numeric:.2f}"


def _format_bbox(value: object) -> str:
    if isinstance(value, (list, tuple)):
        return str(list(value))
    return "N/A"


def get_inspection_report(inspection_id: str):
    inspection = _find_inspection(inspection_id)
    if inspection is None:
        return None

    return {
        "inspection_id": inspection.get("id", inspection_id),
        "timestamp": inspection.get("timestamp"),
        "status": inspection.get("status"),
        "verdict": inspection.get("verdict"),
        "defects": _safe_defects(inspection),
        "image_url": _derive_image_url(inspection),
    }


def generate_pdf_report(inspection_id: str) -> bytes | None:
    inspection = _find_inspection(inspection_id)
    if inspection is None:
        return None

    buffer = BytesIO()
    pdf = canvas.Canvas(buffer, pagesize=A4)
    _, height = A4
    y = height - _PAGE_MARGIN

    def start_new_page(font_name: str = "Helvetica", font_size: int = 11):
        nonlocal y
        pdf.showPage()
        pdf.setFont(font_name, font_size)
        y = height - _PAGE_MARGIN

    def ensure_space(needed_height: float, font_name: str = "Helvetica", font_size: int = 11):
        if y - needed_height < _PAGE_MARGIN:
            start_new_page(font_name, font_size)

    # Title
    pdf.setFont("Helvetica-Bold", 18)
    pdf.drawString(_PAGE_MARGIN, y, "Metal Inspection Report")
    y -= 36

    # Basic information
    pdf.setFont("Helvetica", 11)
    pdf.drawString(_PAGE_MARGIN, y, f"Inspection ID: {inspection.get('id', inspection_id)}")
    y -= 22

    timestamp = inspection.get("timestamp") or "N/A"
    pdf.drawString(_PAGE_MARGIN, y, f"Timestamp: {timestamp}")
    y -= 22

    status = inspection.get("status")
    verdict = inspection.get("verdict")
    is_not_processed = status == "NOT_PROCESSED"

    if is_not_processed:
        pdf.drawString(_PAGE_MARGIN, y, "Status: NOT PROCESSED")
        y -= 22
        pdf.drawString(_PAGE_MARGIN, y, "Verdict: Pending (Model not configured)")
        y -= 32
    else:
        if status:
            pdf.drawString(_PAGE_MARGIN, y, f"Status: {status}")
            y -= 22
        verdict_label = str(verdict) if verdict is not None else "Unknown"
        pdf.drawString(_PAGE_MARGIN, y, f"Verdict: {verdict_label}")
        y -= 32

    # Defects section
    ensure_space(45, "Helvetica-Bold", 13)
    pdf.setFont("Helvetica-Bold", 13)
    pdf.drawString(_PAGE_MARGIN, y, "Detected Defects")
    y -= 24

    pdf.setFont("Helvetica", 11)
    defects = _safe_defects(inspection)

    if is_not_processed:
        ensure_space(25)
        pdf.drawString(
            _PAGE_MARGIN + 10,
            y,
            "Inspection has not been processed. Configure a trained YOLO model to run inference.",
        )
        y -= 28
    elif defects:
        for defect in defects:
            ensure_space(65)
            class_name = str(defect.get("class_name") or defect.get("defect_type") or "Unknown")
            confidence = _format_confidence(defect.get("confidence"))
            bbox = _format_bbox(defect.get("bbox"))

            pdf.setFont("Helvetica", 11)
            pdf.drawString(_PAGE_MARGIN + 10, y, f"Class: {class_name}")
            y -= _LINE_HEIGHT
            pdf.drawString(_PAGE_MARGIN + 10, y, f"Confidence: {confidence}")
            y -= _LINE_HEIGHT
            pdf.drawString(_PAGE_MARGIN + 10, y, f"Bounding Box: {bbox}")
            y -= 26
    else:
        ensure_space(25)
        pdf.drawString(_PAGE_MARGIN + 10, y, "No defects detected.")
        y -= 28

    # Image section
    image_path = _resolve_image_path(inspection)
    if image_path:
        ensure_space(255, "Helvetica-Bold", 13)
        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(_PAGE_MARGIN, y, "Inspection Image")
        y -= 20

        try:
            image = ImageReader(image_path)
            pdf.drawImage(
                image,
                _PAGE_MARGIN,
                y - 220,
                width=300,
                height=220,
                preserveAspectRatio=True,
                anchor="c",
            )
            y -= 235
        except Exception:
            pdf.setFont("Helvetica", 11)
            pdf.drawString(_PAGE_MARGIN, y, "Unable to load inspection image.")
            y -= 22
    else:
        ensure_space(45, "Helvetica-Bold", 13)
        pdf.setFont("Helvetica-Bold", 13)
        pdf.drawString(_PAGE_MARGIN, y, "Inspection Image")
        y -= 20
        pdf.setFont("Helvetica", 11)
        pdf.drawString(_PAGE_MARGIN + 10, y, "Inspection image not available.")
        y -= 22

    pdf.save()
    return buffer.getvalue()
