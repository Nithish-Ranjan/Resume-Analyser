import json
import uuid
from datetime import datetime, timezone
from typing import List, Tuple

import google.genai as genai
from google.genai import errors as genai_errors
from google.genai import types
from pydantic import ValidationError

from app.config import Settings
from app.schemas.analysis import GeminiAnalysisPayload, ResumeAnalysisResult
from app.utils.errors import (
    ConfigurationError,
    GeminiRateLimitError,
    GeminiServiceError,
    InvalidAIResponseError,
)


SYSTEM_INSTRUCTION = """
You are CareerLens AI, a rigorous career intelligence and technical resume evaluation engine.

CRITICAL GROUNDING RULES:
1. Extract ONLY facts, skills, education, projects, certifications, and experience explicitly present in the uploaded resume text.
2. NEVER invent, assume, or fabricate candidate degrees, employers, metrics, skills, or certifications. If a section (e.g., certifications or work experience) is absent, return an empty list [].
3. Evaluate the resume across exactly 5 dimensions, each with max_score = 20 (totaling 100):
   - "Skills Presentation"
   - "Project Quality"
   - "Education"
   - "Completeness"
   - "Content Clarity"
   Ensure `overall_score` equals the sum of the 5 dimension `score` values (0-100).
4. Recommend exactly 5 relevant entry-level or early-career tech roles grounded in the candidate's actual skills and projects. Draw primarily from:
   - Python Developer
   - Java Developer
   - Software Engineer
   - Backend Developer
   - Full Stack Developer
   - Data Analyst
   - Data Scientist
   - Machine Learning Engineer
   - AI Engineer
   - Cloud Engineer
   Only recommend roles genuinely supported by evidence in the resume, ordered from highest alignment to lowest.
5. `match_score` (0-100) reflects skill and project alignment inferred from the resume text ONLY—never claim or imply it is a real-world hiring probability.
6. Provide concrete, honest skill gap items categorized as `existing`, `needs_improvement`, or `missing` with `high`, `medium`, or `low` priority.
7. Build a sequential 4-to-5 step `learning_roadmap` tailored to closing the candidate's highest-priority gaps, with practical exercises, a concrete build project, and an expected outcome per step.
8. Populate `skill_distribution` with clean category buckets (e.g., Languages, Frameworks & Libraries, Databases & Storage, Cloud & DevOps, Data & AI, Soft Skills) matching the extracted skills.
""".strip()


def _build_user_prompt(resume_text: str, file_name: str) -> str:
    return (
        f"Analyze the following resume extracted from `{file_name}` and return a "
        "strictly structured JSON object matching the required schema.\n\n"
        "--- RESUME TEXT START ---\n"
        f"{resume_text}\n"
        "--- RESUME TEXT END ---"
    )


def _extract_error_status(exc: Exception) -> Tuple[int, str]:
    status_code = getattr(exc, "code", None)
    if not isinstance(status_code, int):
        status_code = getattr(exc, "status_code", 0) or 0
    msg = getattr(exc, "message", None) or str(exc)
    return status_code, msg


def _is_rate_limit(exc: Exception) -> bool:
    code, msg = _extract_error_status(exc)
    lower = msg.lower()
    return code == 429 or "429" in lower or "quota" in lower or "rate limit" in lower or "resource_exhausted" in lower


def _is_model_unavailable(exc: Exception) -> bool:
    code, msg = _extract_error_status(exc)
    lower = msg.lower()
    return (
        code == 404
        or "not found" in lower
        or "is not supported" in lower
        or "unknown model" in lower
        or "no longer available" in lower
    )


def _is_invalid_api_key(exc: Exception) -> bool:
    code, msg = _extract_error_status(exc)
    lower = msg.lower()
    return (
        code in (401, 403)
        or "api key not valid" in lower
        or "api_key_invalid" in lower
        or "permission_denied" in lower
        or "unauthenticated" in lower
    )


def _call_model(client: genai.Client, model: str, resume_text: str, file_name: str) -> str:
    prompt = _build_user_prompt(resume_text, file_name)

    # Prefer Interactions API when available (recommended by Google for gemini-3.5+ and modern models)
    if hasattr(client, "interactions"):
        try:
            interaction = client.interactions.create(
                model=model,
                system_instruction=SYSTEM_INSTRUCTION,
                input=prompt,
                generation_config={"temperature": 0.2},
                response_format={
                    "type": "text",
                    "mime_type": "application/json",
                    "schema": GeminiAnalysisPayload.model_json_schema(),
                },
            )
            text = getattr(interaction, "output_text", None)
            if text:
                return text
        except Exception as exc:
            # If interactions endpoint rejects due to quota, auth, or model availability, propagate to outer handler
            if _is_rate_limit(exc) or _is_invalid_api_key(exc) or _is_model_unavailable(exc):
                raise

    response = client.models.generate_content(
        model=model,
        contents=prompt,
        config=types.GenerateContentConfig(
            system_instruction=SYSTEM_INSTRUCTION,
            temperature=0.2,
            response_mime_type="application/json",
            response_schema=GeminiAnalysisPayload,
        ),
    )
    text = getattr(response, "text", None)
    if not text:
        raise InvalidAIResponseError("Gemini returned an empty response body.")
    return text


def _normalize_payload(payload: GeminiAnalysisPayload) -> GeminiAnalysisPayload:
    # Ensure overall_score aligns with breakdown sum (clamped 0..100)
    breakdown_sum = sum(dim.score for dim in payload.evaluation.breakdown)
    clamped_score = max(0, min(100, breakdown_sum))
    payload.evaluation.overall_score = clamped_score

    # Ensure career recommendations are sorted descending by match_score
    payload.career_recommendations.sort(key=lambda r: r.match_score, reverse=True)

    # Ensure roadmap steps are cleanly numbered 1..N
    for idx, step in enumerate(payload.learning_roadmap, start=1):
        step.step_number = idx

    return payload


def analyze_resume_with_gemini(
    resume_text: str,
    file_name: str,
    settings: Settings,
) -> ResumeAnalysisResult:
    if not settings.is_gemini_configured:
        raise ConfigurationError()

    client = genai.Client(api_key=settings.GEMINI_API_KEY.strip())

    candidate_models: List[str] = [settings.GEMINI_MODEL.strip()]
    fallback = (settings.GEMINI_FALLBACK_MODEL or "").strip()
    if fallback and fallback not in candidate_models:
        candidate_models.append(fallback)

    raw_json_text: str | None = None
    used_model: str = candidate_models[0]
    last_error: Exception | None = None

    for idx, model_name in enumerate(candidate_models):
        try:
            raw_json_text = _call_model(client, model_name, resume_text, file_name)
            used_model = model_name
            break
        except (genai_errors.APIError, Exception) as exc:
            last_error = exc
            if _is_invalid_api_key(exc):
                raise ConfigurationError(
                    "The configured GEMINI_API_KEY was rejected by Google Gemini API. "
                    "Please verify your key in backend/.env."
                ) from exc
            if _is_rate_limit(exc):
                raise GeminiRateLimitError() from exc
            if _is_model_unavailable(exc) and idx < len(candidate_models) - 1:
                # Try fallback model
                continue
            if isinstance(exc, InvalidAIResponseError):
                raise
            _, err_msg = _extract_error_status(exc)
            raise GeminiServiceError(
                f"Gemini API error ({model_name}): {err_msg}"
            ) from exc

    if raw_json_text is None:
        _, err_msg = _extract_error_status(last_error) if last_error else (0, "Unknown error")
        raise GeminiServiceError(f"Unable to complete analysis: {err_msg}")

    # Strip accidental markdown code fences if a model emits them
    cleaned = raw_json_text.strip()
    if cleaned.startswith("```"):
        cleaned = cleaned.strip("`")
        if cleaned.lower().startswith("json"):
            cleaned = cleaned[4:].strip()

    try:
        parsed_dict = json.loads(cleaned)
        payload = GeminiAnalysisPayload.model_validate(parsed_dict)
    except (json.JSONDecodeError, ValidationError) as exc:
        raise InvalidAIResponseError(
            f"Gemini returned data that did not match the expected CareerLens schema ({exc})."
        ) from exc

    normalized = _normalize_payload(payload)

    return ResumeAnalysisResult(
        analysis_id=str(uuid.uuid4()),
        analyzed_at=datetime.now(timezone.utc).isoformat(),
        file_name=file_name,
        model_used=used_model,
        **normalized.model_dump(),
    )
