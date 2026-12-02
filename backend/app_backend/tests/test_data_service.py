from concurrent.futures import ThreadPoolExecutor
import json
import os

from PIL import Image
import pytest

import routers.inspection as inspection_router
import services.data_service as data_service
import services.report_service as report_service


def _configure_temp_storage(monkeypatch, tmp_path):
    data_dir = tmp_path / "data"
    data_dir.mkdir(parents=True, exist_ok=True)
    data_file = data_dir / "inspections.json"
    monkeypatch.setattr(data_service, "DATA_DIR", str(data_dir))
    monkeypatch.setattr(data_service, "DATA_FILE", str(data_file))
    return data_file


def test_get_all_inspections_missing_and_empty_file(monkeypatch, tmp_path):
    data_file = _configure_temp_storage(monkeypatch, tmp_path)

    assert data_service.get_all_inspections() == []

    data_file.write_text("", encoding="utf-8")
    assert data_service.get_all_inspections() == []

    data_file.write_text("   \n\t ", encoding="utf-8")
    assert data_service.get_all_inspections() == []

    data_service.save_inspection({"id": "rec-1", "verdict": "GOOD", "defects": []})
    loaded = data_service.get_all_inspections()
    assert len(loaded) == 1
    assert loaded[0]["id"] == "rec-1"


def test_corrupted_json_raises_storage_error_without_overwriting(monkeypatch, tmp_path):
    data_file = _configure_temp_storage(monkeypatch, tmp_path)
    corrupted_payload = '{"id": "broken"'
    data_file.write_text(corrupted_payload, encoding="utf-8")

    with pytest.raises(data_service.InspectionStorageError):
        data_service.get_all_inspections()

    with pytest.raises(data_service.InspectionStorageError):
        data_service.save_inspection({"id": "new-rec", "verdict": "GOOD"})

    assert data_file.read_text(encoding="utf-8") == corrupted_payload


def test_non_list_json_raises_storage_error_without_overwriting(monkeypatch, tmp_path):
    data_file = _configure_temp_storage(monkeypatch, tmp_path)
    non_list_payload = '{"not": "a list"}'
    data_file.write_text(non_list_payload, encoding="utf-8")

    with pytest.raises(data_service.InspectionStorageError):
        data_service.get_all_inspections()

    assert data_file.read_text(encoding="utf-8") == non_list_payload


def test_utf8_round_trip_and_portable_image_path(monkeypatch, tmp_path):
    data_file = _configure_temp_storage(monkeypatch, tmp_path)
    upload_dir = tmp_path / "uploads"
    upload_dir.mkdir()
    img_file = upload_dir / "sample-123.png"
    Image.new("RGB", (40, 40), color="green").save(img_file, format="PNG")

    record = {
        "id": "utf8-1",
        "product_id": "PLATE-№1-µm",
        "timestamp": "2026-12-02T10:00:00+00:00",
        "status": "PROCESSED",
        "verdict": "GOOD",
        "defects": [],
        "image_path": r"C:\Users\Developer\project\uploads\sample-123.png",
    }

    data_service.save_inspection(record)

    # Caller dictionary was not mutated
    assert record["image_path"].startswith(r"C:\Users")

    saved = json.loads(data_file.read_text(encoding="utf-8"))
    assert len(saved) == 1
    assert saved[0]["product_id"] == "PLATE-№1-µm"
    assert saved[0]["image_path"] == "uploads/sample-123.png"
    assert not os.path.isabs(saved[0]["image_path"])

    # Verify compatibility with history serialization and PDF image resolution
    serialized = inspection_router._serialize_inspection(saved[0])
    assert "image_path" not in serialized
    assert serialized["image_url"] == "/uploads/sample-123.png"

    monkeypatch.setattr(report_service, "UPLOAD_DIR", str(upload_dir))
    resolved = report_service._resolve_image_path(saved[0])
    assert resolved == str(img_file)


def test_preserves_existing_legacy_records_when_appending(monkeypatch, tmp_path):
    data_file = _configure_temp_storage(monkeypatch, tmp_path)
    legacy_record = {
        "id": "legacy-1",
        "timestamp": "2026-12-01T10:00:00+00:00",
        "verdict": "GOOD",
        "defects": [],
        "image_path": r"C:\legacy\uploads\old.jpeg",
    }
    data_file.write_text(json.dumps([legacy_record]), encoding="utf-8")

    data_service.save_inspection(
        {
            "id": "new-1",
            "timestamp": "2026-12-02T10:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [],
            "image_path": "/srv/app/uploads/new.png",
        }
    )

    loaded = data_service.get_all_inspections()
    assert len(loaded) == 2
    assert loaded[0]["image_path"] == r"C:\legacy\uploads\old.jpeg"
    assert loaded[1]["image_path"] == "uploads/new.png"


def test_concurrent_reads_and_writes_are_safe(monkeypatch, tmp_path):
    _configure_temp_storage(monkeypatch, tmp_path)
    total_writes = 20

    def writer(index: int):
        data_service.save_inspection(
            {
                "id": f"concurrent-{index}",
                "timestamp": "2026-12-02T10:00:00+00:00",
                "verdict": "GOOD",
                "defects": [],
                "image_path": str(tmp_path / f"img-{index}.png"),
            }
        )

    def reader(_: int):
        records = data_service.get_all_inspections()
        assert isinstance(records, list)
        return len(records)

    with ThreadPoolExecutor(max_workers=8) as executor:
        futures = []
        for idx in range(total_writes):
            futures.append(executor.submit(writer, idx))
            futures.append(executor.submit(reader, idx))
        for future in futures:
            future.result()

    final_records = data_service.get_all_inspections()
    assert len(final_records) == total_writes
    assert {item["id"] for item in final_records} == {
        f"concurrent-{i}" for i in range(total_writes)
    }
