import base64
import re
import zlib

from fastapi.testclient import TestClient
from PIL import Image

from main import app
import services.report_service as report_service


def _extract_pdf_text_tokens(pdf_bytes: bytes) -> str:
    """Extract uncompressed, ASCII85+Flate, and Flate stream text from ReportLab PDF bytes."""
    chunks = [pdf_bytes.decode("latin1", errors="ignore")]
    for stream_body in re.findall(rb"stream\r?\n(.*?)(?:\r?\n)?endstream", pdf_bytes, re.S):
        payload = stream_body.strip()
        if payload.endswith(b"~>"):
            try:
                decoded = base64.a85decode(payload, adobe=True)
                chunks.append(zlib.decompress(decoded).decode("latin1", errors="ignore"))
                continue
            except Exception:
                pass
        try:
            chunks.append(zlib.decompress(stream_body).decode("latin1", errors="ignore"))
        except zlib.error:
            pass
    return "\n".join(chunks)


def test_get_report(monkeypatch):
    records = [
        {
            "id": "insp-123",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [{"class_name": "Scratches", "confidence": 0.92, "bbox": [0.1, 0.2, 0.3, 0.4]}],
            "image_path": r"C:\server\uploads\insp-123.png",
        }
    ]
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/reports/insp-123")

    assert response.status_code == 200
    data = response.json()
    assert data["inspection_id"] == "insp-123"
    assert data["timestamp"] == "2026-12-01T10:00:00+00:00"
    assert data["status"] == "PROCESSED"
    assert data["verdict"] == "BAD"
    assert len(data["defects"]) == 1
    assert data["image_url"] == "/uploads/insp-123.png"
    assert "image_path" not in data


def test_report_not_found(monkeypatch):
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: [])

    with TestClient(app) as client:
        response = client.get("/reports/invalid-inspection-id")
        pdf_response = client.get("/reports/invalid-inspection-id/pdf")

    assert response.status_code == 404
    assert response.json()["detail"] == "Inspection not found"
    assert pdf_response.status_code == 404
    assert pdf_response.json()["detail"] == "Inspection not found"


def test_pdf_report_embeds_image_and_writes_no_files_to_data_dir(monkeypatch, tmp_path):
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    data_dir = tmp_path / "data"
    data_dir.mkdir()

    image_file = upload_dir / "sample-bad.png"
    Image.new("RGB", (120, 80), color="red").save(image_file, format="PNG")

    records = [
        {
            "id": "sample-bad",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [{"class_name": "Scratches", "confidence": 0.91, "bbox": [0.1, 0.2, 0.3, 0.4]}],
            # Intentionally stale absolute path to test fallback to UPLOAD_DIR basename
            "image_path": r"C:\old-machine\uploads\sample-bad.png",
        }
    ]
    monkeypatch.setattr(report_service, "UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/reports/sample-bad/pdf")

    assert response.status_code == 200
    assert response.headers["content-type"] == "application/pdf"
    assert 'filename="inspection_report_sample-bad.pdf"' in response.headers["content-disposition"]

    pdf_bytes = response.content
    assert pdf_bytes.startswith(b"%PDF-")
    assert b"%%EOF" in pdf_bytes
    assert b"/Subtype /Image" in pdf_bytes
    assert list(data_dir.iterdir()) == []


def test_pdf_report_missing_image_handled_gracefully(monkeypatch, tmp_path):
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    records = [
        {
            "id": "missing-img",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "GOOD",
            "defects": [],
            "image_path": str(upload_dir / "does-not-exist.png"),
        }
    ]
    monkeypatch.setattr(report_service, "UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/reports/missing-img/pdf")

    assert response.status_code == 200
    assert response.content.startswith(b"%PDF-")
    assert b"/Subtype /Image" not in response.content
    text_dump = _extract_pdf_text_tokens(response.content)
    assert "Inspection image not available." in text_dump


def test_pdf_report_not_processed_status_and_no_good_bad_labels(monkeypatch, tmp_path):
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    records = [
        {
            "id": "pending-1",
            "timestamp": "2026-12-02T12:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": None,
            "image_url": "/uploads/missing.png",
        }
    ]
    monkeypatch.setattr(report_service, "UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/reports/pending-1/pdf")

    assert response.status_code == 200
    text_dump = _extract_pdf_text_tokens(response.content)
    assert "NOT PROCESSED" in text_dump
    assert "Verdict: None" not in text_dump
    assert "No defects detected." not in text_dump
    assert "GOOD" not in text_dump
    assert "BAD" not in text_dump


def test_pdf_report_many_and_malformed_defects_paginates(monkeypatch, tmp_path):
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    image_file = upload_dir / "multi-defect.png"
    Image.new("RGB", (100, 100), color="blue").save(image_file, format="PNG")

    defects = [
        {"class_name": f"Scratches-{i}", "confidence": 0.85, "bbox": [0.1, 0.2, 0.3, 0.4]}
        for i in range(15)
    ]
    defects.append({"confidence": "invalid", "bbox": None})
    defects.append(None)  # malformed non-dict defect entry

    records = [
        {
            "id": "multi-1",
            "timestamp": "2026-12-02T12:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": defects,
            "image_path": str(image_file),
        }
    ]
    monkeypatch.setattr(report_service, "UPLOAD_DIR", str(upload_dir))
    monkeypatch.setattr(report_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/reports/multi-1/pdf")

    assert response.status_code == 200
    pdf_bytes = response.content
    assert pdf_bytes.startswith(b"%PDF-")
    assert b"/Subtype /Image" in pdf_bytes
    count_match = re.search(rb"/Count\s+(\d+)", pdf_bytes)
    assert count_match is not None
    assert int(count_match.group(1)) >= 2
