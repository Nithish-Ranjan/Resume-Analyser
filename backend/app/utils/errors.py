from fastapi import status


class AppError(Exception):
    def __init__(
        self,
        message: str,
        code: str = "APP_ERROR",
        status_code: int = status.HTTP_400_BAD_REQUEST,
    ) -> None:
        super().__init__(message)
        self.message = message
        self.code = code
        self.status_code = status_code


class ValidationAppError(AppError):
    def __init__(self, message: str, code: str = "INVALID_FILE") -> None:
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_400_BAD_REQUEST,
        )


class ScannedPdfError(AppError):
    def __init__(
        self,
        message: str = (
            "This PDF appears to be a scanned or image-only document with no "
            "selectable text layer. OCR is not supported in CareerLens AI yet. "
            "Please export a text-based PDF or upload a DOCX file."
        ),
    ) -> None:
        super().__init__(
            message=message,
            code="SCANNED_PDF_UNSUPPORTED",
            status_code=422,
        )


class ConfigurationError(AppError):
    def __init__(
        self,
        message: str = (
            "GEMINI_API_KEY is not configured on the server. Add your Gemini API key "
            "to backend/.env and restart the FastAPI server."
        ),
    ) -> None:
        super().__init__(
            message=message,
            code="MISSING_GEMINI_API_KEY",
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
        )


class GeminiRateLimitError(AppError):
    def __init__(
        self,
        message: str = (
            "Gemini API rate limit or quota exceeded. Please wait a moment and try again."
        ),
    ) -> None:
        super().__init__(
            message=message,
            code="GEMINI_RATE_LIMIT",
            status_code=status.HTTP_429_TOO_MANY_REQUESTS,
        )


class GeminiServiceError(AppError):
    def __init__(
        self,
        message: str = "Gemini AI service failed to process the resume.",
        code: str = "GEMINI_API_ERROR",
    ) -> None:
        super().__init__(
            message=message,
            code=code,
            status_code=status.HTTP_502_BAD_GATEWAY,
        )


class InvalidAIResponseError(AppError):
    def __init__(
        self,
        message: str = (
            "The AI model returned an unexpected or incomplete structure. "
            "Please retry the analysis."
        ),
    ) -> None:
        super().__init__(
            message=message,
            code="INVALID_AI_RESPONSE",
            status_code=status.HTTP_502_BAD_GATEWAY,
        )
