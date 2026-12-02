import re
from fastapi import APIRouter
from fastapi.responses import Response

from app.schemas.analysis import ResumeAnalysisResult
from app.services.pdf_report import generate_career_report_pdf

router = APIRouter(prefix="/report", tags=["Reports"])


@router.post("/pdf")
def create_pdf_report(analysis: ResumeAnalysisResult) -> Response:
    pdf_bytes = generate_career_report_pdf(analysis)
    safe_name = re.sub(r"[^a-zA-Z0-9_-]+", "_", analysis.profile.candidate.name).strip("_") or "Candidate"
    filename = f"CareerLens_Report_{safe_name}.pdf"

    return Response(
        content=pdf_bytes,
        media_type="application/pdf",
        headers={
            "Content-Disposition": f'attachment; filename="{filename}"',
            "Cache-Control": "no-store",
        },
    )
