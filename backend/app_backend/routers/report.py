import re

from fastapi import APIRouter, HTTPException
from fastapi.responses import Response

from services.report_service import (
    get_inspection_report,
    generate_pdf_report
)


router = APIRouter(
    prefix="/reports",
    tags=["Reports"]
)


@router.get("/{inspection_id}")
def get_report(inspection_id: str):
    report = get_inspection_report(inspection_id)

    if report is None:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    return report


@router.get("/{inspection_id}/pdf")
def get_pdf_report(inspection_id: str):
    pdf_bytes = generate_pdf_report(inspection_id)

    if pdf_bytes is None:
        raise HTTPException(
            status_code=404,
            detail="Inspection not found"
        )

    safe_id = re.sub(r"[^A-Za-z0-9_.-]", "_", inspection_id) or "report"
    filename = f"inspection_report_{safe_id}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"'
        },
    )
