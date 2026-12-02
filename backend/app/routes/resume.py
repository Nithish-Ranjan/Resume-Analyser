from fastapi import APIRouter, Depends, File, UploadFile

from app.config import Settings, get_settings
from app.schemas.analysis import ExtractResumeResponse, ResumeAnalysisResult
from app.services.extractor import extract_resume_document
from app.services.gemini_engine import analyze_resume_with_gemini

router = APIRouter(prefix="/resume", tags=["Resume Analysis"])


@router.post("/extract", response_model=ExtractResumeResponse)
async def extract_resume(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
) -> ExtractResumeResponse:
    file_bytes = await file.read()
    extracted = extract_resume_document(
        filename=file.filename,
        file_bytes=file_bytes,
        settings=settings,
    )
    return ExtractResumeResponse(
        file_name=extracted.file_name,
        file_type=extracted.file_type,
        file_size_bytes=extracted.file_size_bytes,
        page_count=extracted.page_count,
        character_count=extracted.character_count,
        word_count=extracted.word_count,
        extracted_text=extracted.extracted_text,
    )


@router.post("/analyze", response_model=ResumeAnalysisResult)
async def analyze_resume(
    file: UploadFile = File(...),
    settings: Settings = Depends(get_settings),
) -> ResumeAnalysisResult:
    file_bytes = await file.read()
    extracted = extract_resume_document(
        filename=file.filename,
        file_bytes=file_bytes,
        settings=settings,
    )
    return analyze_resume_with_gemini(
        resume_text=extracted.extracted_text,
        file_name=extracted.file_name,
        settings=settings,
    )
