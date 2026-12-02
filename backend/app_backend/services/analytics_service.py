from datetime import datetime

from services.data_service import get_all_inspections


VALID_VERDICTS = ("GOOD", "BAD")


def _is_processed_inspection(inspection: object) -> bool:
    """Return True only for processed inspections with a GOOD or BAD verdict."""
    if not isinstance(inspection, dict):
        return False
    if inspection.get("status") == "NOT_PROCESSED":
        return False
    return inspection.get("verdict") in VALID_VERDICTS


def _get_defects(inspection: dict) -> list[dict]:
    """Safely return valid defect dictionaries from an inspection record."""
    defects = inspection.get("defects")
    if not isinstance(defects, list):
        return []
    return [defect for defect in defects if isinstance(defect, dict)]


def _extract_date(timestamp: object) -> str | None:
    """Parse an ISO timestamp string into YYYY-MM-DD, returning None if invalid."""
    if not isinstance(timestamp, str):
        return None
    value = timestamp.strip()
    if not value:
        return None
    try:
        parsed = datetime.fromisoformat(value)
    except ValueError:
        return None
    return parsed.date().isoformat()


def get_summary():
    inspections = get_all_inspections()
    processed_inspections = [
        inspection for inspection in inspections
        if _is_processed_inspection(inspection)
    ]

    total_inspections = len(processed_inspections)
    unprocessed_count = len(inspections) - total_inspections

    good_count = sum(
        1 for inspection in processed_inspections
        if inspection.get("verdict") == "GOOD"
    )

    bad_count = sum(
        1 for inspection in processed_inspections
        if inspection.get("verdict") == "BAD"
    )

    total_defects = sum(
        len(_get_defects(inspection))
        for inspection in processed_inspections
    )

    defect_rate = (
        (bad_count / total_inspections) * 100
        if total_inspections > 0
        else 0
    )

    return {
        "total_inspections": total_inspections,
        "good_count": good_count,
        "bad_count": bad_count,
        "unprocessed_count": unprocessed_count,
        "total_defects": total_defects,
        "defect_rate": round(defect_rate, 2)
    }


def get_defect_distribution():
    inspections = get_all_inspections()

    defect_counts = {}

    for inspection in inspections:
        if not _is_processed_inspection(inspection):
            continue

        for defect in _get_defects(inspection):
            class_name = defect.get("class_name") or "unknown"
            defect_counts[class_name] = defect_counts.get(class_name, 0) + 1

    return {
        "defects": defect_counts
    }


def get_inspection_trends():
    inspections = get_all_inspections()

    daily_data = {}

    for inspection in inspections:
        if not _is_processed_inspection(inspection):
            continue

        date = _extract_date(inspection.get("timestamp"))
        if date is None:
            continue

        if date not in daily_data:
            daily_data[date] = {
                "total": 0,
                "good": 0,
                "bad": 0
            }

        daily_data[date]["total"] += 1

        if inspection.get("verdict") == "GOOD":
            daily_data[date]["good"] += 1
        elif inspection.get("verdict") == "BAD":
            daily_data[date]["bad"] += 1

    daily_inspections = []

    for date, data in sorted(daily_data.items()):
        daily_inspections.append({
            "date": date,
            "total": data["total"],
            "good": data["good"],
            "bad": data["bad"]
        })

    return {
        "daily_inspections": daily_inspections
    }
