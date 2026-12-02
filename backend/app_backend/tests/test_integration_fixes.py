import io
import os

from fastapi.testclient import TestClient
from PIL import Image

from main import app
from config import UPLOAD_DIR
import routers.inspection as inspection_router
import services.inspection_service as inspection_service


def create_png_bytes():
    buffer = io.BytesIO()
    Image.new("RGB", (100, 100), color="white").save(buffer, format="PNG")
    return buffer.getvalue()


class Value:
    def __init__(self, value):
        self.value = value

    def item(self):
        return self.value


class MockBoxes:
    xyxyn = [[0.10, 0.20, 0.50, 0.60]]
    conf = [Value(0.95)]
    cls = [Value(0)]


class MockBoxCollection:
    def __init__(self):
        self.xyxyn = [MockTensor([0.10, 0.20, 0.50, 0.60])]
        self.conf = [Value(0.95)]
        self.cls = [Value(0)]


class MockTensor:
    def __init__(self, values):
        self.values = values

    def tolist(self):
        return self.values


class MockResult:
    names = {0: "rolled-in_scale"}

    def __init__(self):
        self.boxes = MockBoxCollection()


class MockModel:
    def predict(self, image, conf=0.5):
        assert conf == 0.5
        return [MockResult()]


def test_mock_model_upload_returns_relative_url(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    with TestClient(app) as client:
        client.app.state.model = MockModel()
        response = client.post(
            "/inspect/",
            params={"confidence_threshold": 0.5},
            files={"file": ("metal.png", create_png_bytes(), "image/png")},
        )

    assert response.status_code == 200
    data = response.json()
    assert data["image_url"].startswith("/uploads/")
    assert "image_path" not in data


def test_uploaded_image_is_served_from_uploads():
    os.makedirs(UPLOAD_DIR, exist_ok=True)
    filename = "test-static-inspection.png"
    path = os.path.join(UPLOAD_DIR, filename)

    try:
        with open(path, "wb") as image_file:
            image_file.write(create_png_bytes())

        with TestClient(app) as client:
            response = client.get(f"/uploads/{filename}")

        assert response.status_code == 200
    finally:
        if os.path.exists(path):
            os.remove(path)


def test_model_unavailable_returns_pending_record(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    with TestClient(app) as client:
        client.app.state.model = None
        response = client.post(
            "/inspect/",
            files={"file": ("metal.png", create_png_bytes(), "image/png")},
        )

    assert response.status_code == 200
    data = response.json()
    assert data["status"] == "NOT_PROCESSED"
    assert data["verdict"] is None
    assert data["defects"] == []
    assert data["image_url"].startswith("/uploads/")
    assert "image_path" not in data


def test_mock_model_bounding_box_is_normalized(monkeypatch, tmp_path):
    monkeypatch.setattr(inspection_service, "UPLOAD_DIR", str(tmp_path))
    monkeypatch.setattr(inspection_service, "save_inspection", lambda record: None)

    record = inspection_service.run_inspection(
        create_png_bytes(),
        MockModel(),
        str(tmp_path / "metal.png"),
        "test-id",
        0.5,
    )

    assert record["defects"]
    for defect in record["defects"]:
        assert defect["bbox"] == [0.10, 0.20, 0.50, 0.60]
        assert all(0.0 <= coordinate <= 1.0 for coordinate in defect["bbox"])


def test_history_sort_ascending_and_descending(monkeypatch):
    records = [
        {"id": "1", "timestamp": "2026-01-01T00:00:00+00:00", "verdict": "GOOD"},
        {"id": "2", "timestamp": "2026-02-01T00:00:00+00:00", "verdict": "BAD"},
    ]
    monkeypatch.setattr(inspection_router, "get_all_inspections", lambda: records.copy())

    with TestClient(app) as client:
        ascending = client.get("/inspections", params={"sort_by": "timestamp", "sort_order": "asc"})
        descending = client.get("/inspections", params={"sort_by": "timestamp", "sort_order": "desc"})

    assert ascending.status_code == 200
    assert descending.status_code == 200
    assert [item["id"] for item in ascending.json()["items"]] == ["1", "2"]
    assert [item["id"] for item in descending.json()["items"]] == ["2", "1"]
