from fastapi import FastAPI, Request
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import JSONResponse

from app.config import get_settings
from app.routes import health, report, resume
from app.utils.errors import AppError

settings = get_settings()

app = FastAPI(
    title="CareerLens AI API",
    description="AI Resume Analyzer & Career Recommendation System powered by Google Gemini",
    version="1.0.0",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.cors_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


@app.exception_handler(AppError)
async def app_error_handler(_request: Request, exc: AppError) -> JSONResponse:
    return JSONResponse(
        status_code=exc.status_code,
        content={
            "detail": {
                "message": exc.message,
                "code": exc.code,
            }
        },
    )


app.include_router(health.router, prefix="/api")
app.include_router(resume.router, prefix="/api")
app.include_router(report.router, prefix="/api")


@app.get("/")
def root() -> dict[str, str]:
    return {
        "service": "CareerLens AI Backend",
        "docs": "/docs",
        "health": "/api/health",
    }
