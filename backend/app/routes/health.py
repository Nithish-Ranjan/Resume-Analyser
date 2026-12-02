import google.genai as genai
from fastapi import APIRouter, Depends

from app.config import Settings, get_settings
from app.schemas.analysis import HealthResponse

router = APIRouter(tags=["Health"])


@router.get("/health", response_model=HealthResponse)
def health_check(settings: Settings = Depends(get_settings)) -> HealthResponse:
    configured = settings.is_gemini_configured
    return HealthResponse(
        status="ok" if configured else "degraded",
        gemini_configured=configured,
        configured_model=settings.GEMINI_MODEL,
        fallback_model=settings.GEMINI_FALLBACK_MODEL or None,
        sdk_version=getattr(genai, "__version__", "unknown"),
        supported_formats=[".pdf", ".docx"],
        max_file_size_mb=settings.MAX_FILE_SIZE_MB,
    )
