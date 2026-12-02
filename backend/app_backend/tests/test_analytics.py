from fastapi.testclient import TestClient

from main import app
import services.analytics_service as analytics_service
from services.analytics_service import get_defect_distribution, get_inspection_trends, get_summary


def test_analytics_summary_excludes_not_processed(monkeypatch):
    records = [
        {
            "id": "1",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "GOOD",
            "defects": [],
        },
        {
            "id": "2",
            "timestamp": "2026-12-01T11:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [
                {"class_name": "Scratches", "confidence": 0.91, "bbox": [0.1, 0.2, 0.3, 0.4]},
                {"class_name": "Crazing", "confidence": 0.85, "bbox": [0.2, 0.3, 0.4, 0.5]},
            ],
        },
        {
            "id": "3",
            "timestamp": "2026-12-01T12:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [],
        },
    ]
    monkeypatch.setattr(analytics_service, "get_all_inspections", lambda: records)

    result = get_summary()

    assert result["total_inspections"] == 2
    assert result["good_count"] == 1
    assert result["bad_count"] == 1
    assert result["good_count"] + result["bad_count"] == result["total_inspections"]
    assert result["unprocessed_count"] == 1
    assert result["total_defects"] == 2
    assert result["defect_rate"] == 50.0


def test_analytics_summary_only_not_processed_or_empty(monkeypatch):
    monkeypatch.setattr(
        analytics_service,
        "get_all_inspections",
        lambda: [
            {"id": "1", "status": "NOT_PROCESSED", "verdict": None, "defects": []},
            {"id": "2"},
        ],
    )

    result = get_summary()

    assert result["total_inspections"] == 0
    assert result["good_count"] == 0
    assert result["bad_count"] == 0
    assert result["unprocessed_count"] == 2
    assert result["total_defects"] == 0
    assert result["defect_rate"] == 0


def test_analytics_handles_missing_verdict_and_null_defects(monkeypatch):
    records = [
        {"id": "1", "verdict": "GOOD", "defects": None},
        {"id": "2", "verdict": "BAD", "defects": [None, {"confidence": 0.8}]},
        {"id": "3", "defects": [{"class_name": "Patches"}]},
    ]
    monkeypatch.setattr(analytics_service, "get_all_inspections", lambda: records)

    summary = get_summary()
    distribution = get_defect_distribution()

    assert summary["total_inspections"] == 2
    assert summary["good_count"] == 1
    assert summary["bad_count"] == 1
    assert summary["unprocessed_count"] == 1
    assert summary["total_defects"] == 1
    assert distribution == {"defects": {"unknown": 1}}


def test_defect_distribution_counts_processed_defects_only(monkeypatch):
    records = [
        {
            "id": "1",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [
                {"class_name": "Scratches", "confidence": 0.9},
                {"class_name": "Scratches", "confidence": 0.8},
                {"class_name": "Inclusion", "confidence": 0.75},
            ],
        },
        {
            "id": "2",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [{"class_name": "Crazing", "confidence": 0.95}],
        },
    ]
    monkeypatch.setattr(analytics_service, "get_all_inspections", lambda: records)

    result = get_defect_distribution()

    assert result == {"defects": {"Scratches": 2, "Inclusion": 1}}


def test_inspection_trends_excludes_not_processed_and_invalid_timestamps(monkeypatch):
    records = [
        {"id": "1", "timestamp": "2026-12-02T10:00:00+00:00", "verdict": "GOOD"},
        {"id": "2", "timestamp": "2026-12-01T08:30:00Z", "verdict": "BAD"},
        {"id": "3", "timestamp": "2026-12-01T09:00:00+00:00", "status": "NOT_PROCESSED", "verdict": None},
        {"id": "4", "timestamp": "not-a-timestamp", "verdict": "GOOD"},
        {"id": "5", "timestamp": "2026-99-99T00:00:00", "verdict": "BAD"},
        {"id": "6", "timestamp": 12345, "verdict": "GOOD"},
        {"id": "7", "timestamp": None, "verdict": "BAD"},
    ]
    monkeypatch.setattr(analytics_service, "get_all_inspections", lambda: records)

    result = get_inspection_trends()

    assert result == {
        "daily_inspections": [
            {"date": "2026-12-01", "total": 1, "good": 0, "bad": 1},
            {"date": "2026-12-02", "total": 1, "good": 1, "bad": 0},
        ]
    }


def test_analytics_endpoints_integration(monkeypatch):
    records = [
        {
            "id": "1",
            "timestamp": "2026-12-01T10:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "GOOD",
            "defects": [],
        },
        {
            "id": "2",
            "timestamp": "2026-12-01T11:00:00+00:00",
            "status": "PROCESSED",
            "verdict": "BAD",
            "defects": [{"class_name": "Patches", "confidence": 0.88}],
        },
        {
            "id": "3",
            "timestamp": "2026-12-01T12:00:00+00:00",
            "status": "NOT_PROCESSED",
            "verdict": None,
            "defects": [],
        },
    ]
    monkeypatch.setattr(analytics_service, "get_all_inspections", lambda: records)

    with TestClient(app) as client:
        summary_res = client.get("/analytics/summary")
        defects_res = client.get("/analytics/defects")
        trends_res = client.get("/analytics/trends")

    assert summary_res.status_code == 200
    assert summary_res.json() == {
        "total_inspections": 2,
        "good_count": 1,
        "bad_count": 1,
        "unprocessed_count": 1,
        "total_defects": 1,
        "defect_rate": 50.0,
    }

    assert defects_res.status_code == 200
    assert defects_res.json() == {"defects": {"Patches": 1}}

    assert trends_res.status_code == 200
    assert trends_res.json() == {
        "daily_inspections": [
            {"date": "2026-12-01", "total": 2, "good": 1, "bad": 1}
        ]
    }
