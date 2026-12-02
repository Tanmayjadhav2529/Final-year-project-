import io

from fastapi.testclient import TestClient
from PIL import Image

from main import app
import routers.inspection as inspection_router
import services.inspection_service as inspection_service


def test_invalid_file_type():

    with TestClient(app) as client:

        file = io.BytesIO(b"not an image")

        response = client.post(
            "/inspect/",
            files={
                "file": (
                    "test.txt",
                    file,
                    "text/plain"
                )
            }
        )

        assert response.status_code == 400
        assert response.json()["detail"] == (
            "Only JPG, JPEG, and PNG images are allowed."
        )


def test_empty_file():

    with TestClient(app) as client:

        file = io.BytesIO(b"")

        response = client.post(
            "/inspect/",
            files={
                "file": (
                    "empty.png",
                    file,
                    "image/png"
                )
            }
        )

        assert response.status_code == 400
        assert response.json()["detail"] == (
            "Uploaded file is empty."
        )


def test_file_too_large():

    with TestClient(app) as client:

        # Create a file slightly larger than 5 MB
        large_file = io.BytesIO(
            b"x" * (5 * 1024 * 1024 + 1)
        )

        response = client.post(
            "/inspect/",
            files={
                "file": (
                    "large.png",
                    large_file,
                    "image/png"
                )
            }
        )

        assert response.status_code == 413
        assert response.json()["detail"] == (
            "Image size must be less than 5 MB."
        )


def test_history_strips_image_path_and_derives_image_url(monkeypatch):
    records = [
        {
            "id": "legacy-win",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "verdict": "GOOD",
            "defects": [],
            "image_path": r"C:\Users\Developer\backend\uploads\legacy-win.jpeg",
        },
        {
            "id": "modern-record",
            "timestamp": "2026-12-02T10:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": None,
            "image_path": "/srv/app/uploads/modern-record.png",
            "image_url": "/uploads/custom-modern.png",
        },
        {
            "id": "no-image",
            "timestamp": "2026-12-01T09:00:00+00:00",
            "verdict": "GOOD",
        },
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        response = client.get("/inspections")

    assert response.status_code == 200
    items = response.json()["items"]
    by_id = {item["id"]: item for item in items}

    assert "image_path" not in by_id["legacy-win"]
    assert by_id["legacy-win"]["image_url"] == "/uploads/legacy-win.jpeg"

    assert "image_path" not in by_id["modern-record"]
    assert by_id["modern-record"]["image_url"] == "/uploads/custom-modern.png"
    assert by_id["modern-record"]["defects"] == []

    assert "image_path" not in by_id["no-image"]
    assert by_id["no-image"]["image_url"] is None


def test_history_sort_by_highest_confidence(monkeypatch):
    records = [
        {
            "id": "low",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "verdict": "BAD",
            "defects": [{"class_name": "Scratches", "confidence": 0.55}],
        },
        {
            "id": "high",
            "timestamp": "2026-12-01T11:00:00+00:00",
            "verdict": "BAD",
            "defects": [
                {"class_name": "Crazing", "confidence": 0.60},
                {"class_name": "Patches", "confidence": 0.94},
            ],
        },
        {
            "id": "clean",
            "timestamp": "2026-12-01T12:00:00+00:00",
            "verdict": "GOOD",
            "defects": None,
        },
        {
            "id": "malformed-conf",
            "timestamp": "2026-12-01T13:00:00+00:00",
            "verdict": "BAD",
            "defects": [{"class_name": "Inclusion", "confidence": "bad"}, None],
        },
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        desc_res = client.get(
            "/inspections",
            params={"sort_by": "highest_confidence", "sort_order": "desc"},
        )
        asc_res = client.get(
            "/inspections",
            params={"sort_by": "highest_confidence", "sort_order": "asc"},
        )

    assert desc_res.status_code == 200
    assert asc_res.status_code == 200

    desc_ids = [item["id"] for item in desc_res.json()["items"]]
    asc_ids = [item["id"] for item in asc_res.json()["items"]]

    assert desc_ids[:2] == ["high", "low"]
    assert asc_ids[-2:] == ["low", "high"]


def test_history_filters_search_result_defect_type_and_null_fields(monkeypatch):
    records = [
        {
            "id": "insp-1",
            "product_id": None,
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "GOOD",
            "defects": None,
        },
        {
            "id": "insp-2",
            "product_id": "STL-400",
            "timestamp": "2026-12-02T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [{"class_name": "Scratches", "confidence": 0.9}],
        },
        {
            "id": "insp-3",
            "product_id": "STL-500",
            "timestamp": "2026-12-03T10:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [],
        },
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        search_res = client.get("/inspections", params={"search": "stl-400"})
        not_proc_res = client.get("/inspections", params={"result": "NOT_PROCESSED"})
        good_res = client.get("/inspections", params={"result": "GOOD"})
        defect_res = client.get("/inspections", params={"defect_type": "Scratches"})

    assert search_res.status_code == 200
    assert [i["id"] for i in search_res.json()["items"]] == ["insp-2"]

    assert not_proc_res.status_code == 200
    assert [i["id"] for i in not_proc_res.json()["items"]] == ["insp-3"]

    assert good_res.status_code == 200
    assert [i["id"] for i in good_res.json()["items"]] == ["insp-1"]

    assert defect_res.status_code == 200
    assert [i["id"] for i in defect_res.json()["items"]] == ["insp-2"]


def test_history_date_range_filtering_and_malformed_timestamps(monkeypatch):
    records = [
        {"id": "d1", "timestamp": "2026-12-01T00:15:00+00:00", "verdict": "GOOD"},
        {"id": "d2", "timestamp": "2026-12-02T23:45:00+00:00", "verdict": "BAD"},
        {"id": "d3", "timestamp": "2026-12-05T12:00:00+00:00", "verdict": "GOOD"},
        {"id": "bad-ts", "timestamp": "not-a-date", "verdict": "GOOD"},
        {"id": "missing-ts", "verdict": None, "status": "NOT_PROCESSED"},
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        range_res = client.get(
            "/inspections",
            params={"start_date": "2026-12-01", "end_date": "2026-12-02"},
        )
        camel_res = client.get(
            "/inspections",
            params={"startDate": "2026-12-02", "endDate": "2026-12-05"},
        )
        invalid_date_res = client.get(
            "/inspections",
            params={"start_date": "invalid-date"},
        )
        sort_with_bad_ts = client.get(
            "/inspections",
            params={"sort_by": "timestamp", "sort_order": "desc"},
        )
        verdict_sort = client.get(
            "/inspections",
            params={"sort_by": "verdict", "sort_order": "asc"},
        )

    assert range_res.status_code == 200
    assert [i["id"] for i in range_res.json()["items"]] == ["d2", "d1"]

    assert camel_res.status_code == 200
    assert [i["id"] for i in camel_res.json()["items"]] == ["d3", "d2"]

    assert invalid_date_res.status_code == 400

    assert sort_with_bad_ts.status_code == 200
    assert [i["id"] for i in sort_with_bad_ts.json()["items"]][:3] == ["d3", "d2", "d1"]

    assert verdict_sort.status_code == 200


def test_history_pagination_and_limit(monkeypatch):
    records = [
        {"id": f"id-{i}", "timestamp": f"2026-12-0{i}T00:00:00+00:00", "verdict": "GOOD"}
        for i in range(1, 6)
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        page_res = client.get("/inspections", params={"page": 2, "page_size": 2})
        limit_res = client.get("/inspections", params={"limit": 3})

    assert page_res.status_code == 200
    page_data = page_res.json()
    assert page_data["total"] == 5
    assert page_data["page"] == 2
    assert page_data["pageSize"] == 2
    assert page_data["totalPages"] == 3
    assert [i["id"] for i in page_data["items"]] == ["id-3", "id-2"]

    assert limit_res.status_code == 200
    assert [i["id"] for i in limit_res.json()["items"]] == ["id-5", "id-4", "id-3"]


def _make_image_bytes(fmt: str, size=(64, 64)) -> bytes:
    buf = io.BytesIO()
    Image.new("RGB", size, color="gray").save(buf, format=fmt)
    return buf.getvalue()


def test_extensionless_filename_rejected(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    with TestClient(app) as client:
        for bad_name in ("png", "jpg", "jpeg", "metal"):
            response = client.post(
                "/inspect/",
                files={"file": (bad_name, io.BytesIO(_make_image_bytes("PNG")), "image/png")},
            )
            assert response.status_code == 400
            assert response.json()["detail"] == "Only JPG, JPEG, and PNG images are allowed."

    assert list(tmp_path.iterdir()) == []


def test_spoofed_format_rejected_even_with_image_mime(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    with TestClient(app) as client:
        for fmt in ("WEBP", "GIF", "BMP"):
            response = client.post(
                "/inspect/",
                files={"file": ("spoofed.png", io.BytesIO(_make_image_bytes(fmt)), "image/png")},
            )
            assert response.status_code == 400
            assert response.json()["detail"] == "Only genuine JPEG and PNG images are allowed."

    assert list(tmp_path.iterdir()) == []


def test_valid_jpeg_with_untrusted_browser_mime_accepted(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    with TestClient(app) as client:
        client.app.state.model = None
        response = client.post(
            "/inspect/",
            files={"file": ("plate.jpg", io.BytesIO(_make_image_bytes("JPEG")), "application/octet-stream")},
        )

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "NOT_PROCESSED"
    saved_files = list(tmp_path.iterdir())
    assert len(saved_files) == 1
    assert saved_files[0].suffix == ".jpg"


def test_truncated_image_rejected_and_not_saved(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    valid_jpeg = _make_image_bytes("JPEG", size=(128, 128))
    truncated_jpeg = valid_jpeg[: len(valid_jpeg) // 2]

    with TestClient(app) as client:
        response = client.post(
            "/inspect/",
            files={"file": ("truncated.jpg", io.BytesIO(truncated_jpeg), "image/jpeg")},
        )

    assert response.status_code == 400
    assert response.json()["detail"] == "Uploaded file is not a valid image."
    assert list(tmp_path.iterdir()) == []


def test_decompression_bomb_rejected(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)
    monkeypatch.setattr(Image, "MAX_IMAGE_PIXELS", 500)

    with TestClient(app) as client:
        response = client.post(
            "/inspect/",
            files={"file": ("huge.png", io.BytesIO(_make_image_bytes("PNG", size=(100, 100))), "image/png")},
        )

    assert response.status_code == 400
    assert response.json()["detail"] == "Image dimensions exceed maximum allowed limit."
    assert list(tmp_path.iterdir()) == []


def test_processing_failure_cleans_up_saved_image(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))

    def failing_save(_record):
        raise RuntimeError("disk write failed")

    monkeypatch.setattr(inspection_service, "save_inspection", failing_save)

    with TestClient(app) as client:
        client.app.state.model = None
        response = client.post(
            "/inspect/",
            files={"file": ("plate.png", io.BytesIO(_make_image_bytes("PNG")), "image/png")},
        )

    assert response.status_code == 500
    assert response.json()["detail"] == "Inspection processing failed."
    assert list(tmp_path.iterdir()) == []


def test_inference_failure_cleans_up_saved_image(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    class BrokenModel:
        def predict(self, *_args, **_kwargs):
            raise RuntimeError("model failure")

    with TestClient(app) as client:
        client.app.state.model = BrokenModel()
        response = client.post(
            "/inspect/",
            files={"file": ("plate.png", io.BytesIO(_make_image_bytes("PNG")), "image/png")},
        )

    assert response.status_code == 500
    assert response.json()["detail"] == "Inspection processing failed."
    assert list(tmp_path.iterdir()) == []
