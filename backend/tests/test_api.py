import io
import json
from unittest.mock import MagicMock, patch

import pymupdf
from docx import Document
from fastapi.testclient import TestClient

from app.config import Settings, get_settings
from app.main import app


def _make_text_pdf_bytes() -> bytes:
    doc = pymupdf.open()
    page = doc.new_page()
    page.insert_text(
        (72, 72),
        (
            "Aarav Sharma\n"
            "aarav.sharma@example.com | Bengaluru, India\n"
            "B.Tech in Computer Science (2025)\n"
            "Skills: Python, FastAPI, PostgreSQL, React, TypeScript, Docker, Git\n"
            "Projects: Built an API gateway with FastAPI and Redis caching; "
            "developed a React analytics dashboard with automated pytest suites."
        ),
    )
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def _make_scanned_pdf_bytes() -> bytes:
    doc = pymupdf.open()
    doc.new_page()  # No text layer -> simulates scanned / image-only PDF
    pdf_bytes = doc.tobytes()
    doc.close()
    return pdf_bytes


def _make_docx_bytes() -> bytes:
    document = Document()
    document.add_heading("Priya Nair", level=1)
    document.add_paragraph("priya.nair@example.com | Hyderabad, India")
    document.add_paragraph(
        "Education: B.E. Information Technology, 2025. GPA: 8.9/10."
    )
    table = document.add_table(rows=2, cols=2)
    table.cell(0, 0).text = "Technical Skills"
    table.cell(0, 1).text = "Python, SQL, Pandas, Scikit-learn, Power BI, FastAPI"
    table.cell(1, 0).text = "Projects"
    table.cell(1, 1).text = (
        "Customer Churn Pipeline using Python, SQL, and gradient boosting."
    )
    buf = io.BytesIO()
    document.save(buf)
    return buf.getvalue()


def _sample_gemini_payload_json() -> str:
    payload = {
        "profile": {
            "candidate": {
                "name": "Aarav Sharma",
                "email": "aarav.sharma@example.com",
                "phone": None,
                "location": "Bengaluru, India",
                "headline": "Computer Science Undergraduate Focused on Python & Web APIs",
                "summary": "Final-year CS student with hands-on experience building FastAPI backends and React dashboards.",
                "links": [],
            },
            "education": [
                {
                    "degree": "B.Tech in Computer Science",
                    "institution": "Institute of Technology",
                    "year": "2025",
                    "details": None,
                }
            ],
            "technical_skills": ["Python", "FastAPI", "PostgreSQL", "React", "TypeScript", "Docker", "Git"],
            "soft_skills": ["Problem Solving", "Documentation"],
            "projects": [
                {
                    "title": "API Gateway & Caching Service",
                    "description": "Built a FastAPI gateway with Redis caching and pytest integration tests.",
                    "technologies": ["FastAPI", "Redis", "pytest"],
                    "impact": None,
                }
            ],
            "experience": [],
            "certifications": [],
        },
        "evaluation": {
            "overall_score": 82,
            "summary_verdict": "Solid entry-level backend and full-stack engineering profile with practical project evidence.",
            "strengths": ["Clear API and frontend stack", "Testing practices included"],
            "improvement_areas": ["Add measurable performance outcomes", "Include cloud deployment evidence"],
            "breakdown": [
                {"category": "Skills Presentation", "score": 17, "max_score": 20, "feedback": "Well grouped technical skills."},
                {"category": "Project Quality", "score": 17, "max_score": 20, "feedback": "Relevant backend & frontend projects."},
                {"category": "Education", "score": 16, "max_score": 20, "feedback": "Relevant CS degree listed."},
                {"category": "Completeness", "score": 15, "max_score": 20, "feedback": "Add portfolio/GitHub links."},
                {"category": "Content Clarity", "score": 17, "max_score": 20, "feedback": "Concise, readable structure."},
            ],
        },
        "career_recommendations": [
            {
                "role_title": "Backend Developer",
                "match_score": 88,
                "explanation": "Strong FastAPI, Python, PostgreSQL, and Docker alignment.",
                "matching_skills": ["Python", "FastAPI", "PostgreSQL", "Docker"],
                "missing_skills": ["CI/CD", "Kubernetes"],
                "suggested_projects": ["Build an async job queue microservice with Celery and PostgreSQL."],
            },
            {
                "role_title": "Python Developer",
                "match_score": 85,
                "explanation": "Demonstrated Python API and automated testing experience.",
                "matching_skills": ["Python", "FastAPI", "pytest"],
                "missing_skills": ["Asyncio profiling"],
                "suggested_projects": ["Publish a typed Python CLI + REST SDK package."],
            },
            {
                "role_title": "Full Stack Developer",
                "match_score": 81,
                "explanation": "Combines React + TypeScript frontend work with Python APIs.",
                "matching_skills": ["React", "TypeScript", "FastAPI"],
                "missing_skills": ["End-to-end Playwright testing"],
                "suggested_projects": ["Ship a full-stack task platform with auth and RBAC."],
            },
            {
                "role_title": "Software Engineer",
                "match_score": 79,
                "explanation": "Solid CS fundamentals, Git workflow, and full lifecycle projects.",
                "matching_skills": ["Python", "Git", "Docker"],
                "missing_skills": ["System Design patterns"],
                "suggested_projects": ["Document architecture trade-offs in a distributed service."],
            },
            {
                "role_title": "Cloud Engineer",
                "match_score": 68,
                "explanation": "Container familiarity via Docker provides a starting point.",
                "matching_skills": ["Docker", "Git"],
                "missing_skills": ["Terraform", "AWS/GCP IAM"],
                "suggested_projects": ["Provision a containerized API on Cloud Run with Terraform."],
            },
        ],
        "skill_gaps": [
            {
                "skill": "CI/CD Pipelines",
                "status": "missing",
                "priority": "high",
                "explanation": "Automated GitHub Actions workflows strengthen backend and full-stack readiness.",
            },
            {
                "skill": "Cloud Infrastructure (AWS/GCP)",
                "status": "missing",
                "priority": "high",
                "explanation": "Demonstrating live cloud deployment bridges local Docker projects to production.",
            },
            {
                "skill": "System Design & Observability",
                "status": "needs_improvement",
                "priority": "medium",
                "explanation": "Add structured logging, rate limiting, and metrics to existing APIs.",
            },
            {
                "skill": "FastAPI & Python",
                "status": "existing",
                "priority": "low",
                "explanation": "Evidenced directly in project work.",
            },
        ],
        "learning_roadmap": [
            {
                "step_number": 1,
                "title": "Production Testing & CI/CD",
                "duration_estimate": "Weeks 1-2",
                "skills_covered": ["GitHub Actions", "pytest", "Linting"],
                "description": "Automate test suites and type checks on every pull request.",
                "practical_exercises": ["Write parameterized pytest fixtures", "Configure GitHub Actions workflow"],
                "project_suggestion": "Add full CI/CD and coverage badges to your API Gateway repo.",
                "expected_outcome": "Repeatable automated quality gates.",
            },
            {
                "step_number": 2,
                "title": "Database Performance & Migrations",
                "duration_estimate": "Weeks 3-4",
                "skills_covered": ["Alembic", "PostgreSQL Indexing"],
                "description": "Learn schema migrations and query optimization.",
                "practical_exercises": ["Analyze EXPLAIN ANALYZE plans"],
                "project_suggestion": "Version database schemas cleanly with Alembic.",
                "expected_outcome": "Confident relational schema evolution.",
            },
            {
                "step_number": 3,
                "title": "Cloud Deployment & Observability",
                "duration_estimate": "Weeks 5-6",
                "skills_covered": ["Docker", "Cloud Run", "Structured Logging"],
                "description": "Deploy containerized services with health probes and metrics.",
                "practical_exercises": ["Write multi-stage Dockerfile"],
                "project_suggestion": "Deploy your FastAPI + React app with live telemetry.",
                "expected_outcome": "End-to-end production deployment capability.",
            },
            {
                "step_number": 4,
                "title": "System Design & Portfolio Polish",
                "duration_estimate": "Weeks 7-8",
                "skills_covered": ["Caching", "Rate Limiting", "Architecture Docs"],
                "description": "Quantify latency and throughput improvements for your resume.",
                "practical_exercises": ["Benchmark endpoints with locust"],
                "project_suggestion": "Publish architecture diagrams and benchmark results.",
                "expected_outcome": "Interview-ready engineering portfolio.",
            },
        ],
        "skill_distribution": [
            {"category": "Languages", "count": 2, "skills": ["Python", "TypeScript"]},
            {"category": "Frameworks & Libraries", "count": 2, "skills": ["FastAPI", "React"]},
            {"category": "Databases & Tools", "count": 3, "skills": ["PostgreSQL", "Docker", "Git"]},
            {"category": "Soft Skills", "count": 2, "skills": ["Problem Solving", "Documentation"]},
        ],
    }
    return json.dumps(payload)


client = TestClient(app)


def test_health_endpoint():
    response = client.get("/api/health")
    assert response.status_code == 200
    data = response.json()
    assert "configured_model" in data
    assert ".pdf" in data["supported_formats"]
    assert ".docx" in data["supported_formats"]


def test_extract_valid_pdf():
    pdf_bytes = _make_text_pdf_bytes()
    response = client.post(
        "/api/resume/extract",
        files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["file_type"] == "pdf"
    assert data["page_count"] == 1
    assert "Aarav Sharma" in data["extracted_text"]


def test_extract_valid_docx_with_tables():
    docx_bytes = _make_docx_bytes()
    response = client.post(
        "/api/resume/extract",
        files={
            "file": (
                "priya.docx",
                docx_bytes,
                "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
            )
        },
    )
    assert response.status_code == 200
    data = response.json()
    assert data["file_type"] == "docx"
    assert "Priya Nair" in data["extracted_text"]
    assert "Scikit-learn" in data["extracted_text"]


def test_scanned_pdf_returns_informative_ocr_error():
    scanned_bytes = _make_scanned_pdf_bytes()
    response = client.post(
        "/api/resume/extract",
        files={"file": ("scanned.pdf", scanned_bytes, "application/pdf")},
    )
    assert response.status_code == 422
    detail = response.json()["detail"]
    assert detail["code"] == "SCANNED_PDF_UNSUPPORTED"
    assert "OCR is not supported" in detail["message"]


def test_unsupported_file_extension_rejected():
    response = client.post(
        "/api/resume/extract",
        files={"file": ("resume.txt", b"Plain text resume content", "text/plain")},
    )
    assert response.status_code == 400
    assert response.json()["detail"]["code"] == "UNSUPPORTED_FILE_TYPE"


def test_missing_api_key_returns_configuration_error():
    app.dependency_overrides[get_settings] = lambda: Settings(GEMINI_API_KEY="")
    try:
        pdf_bytes = _make_text_pdf_bytes()
        response = client.post(
            "/api/resume/analyze",
            files={"file": ("resume.pdf", pdf_bytes, "application/pdf")},
        )
        assert response.status_code == 503
        assert response.json()["detail"]["code"] == "MISSING_GEMINI_API_KEY"
    finally:
        app.dependency_overrides.clear()


def test_analyze_resume_and_generate_pdf_report():
    app.dependency_overrides[get_settings] = lambda: Settings(
        GEMINI_API_KEY="test-key-for-mock",
        GEMINI_MODEL="gemini-3.5-flash-lite",
    )
    mock_response = MagicMock()
    mock_response.text = _sample_gemini_payload_json()
    mock_response.output_text = _sample_gemini_payload_json()

    try:
        with patch("app.services.gemini_engine.genai.Client") as mock_client_cls:
            mock_client = MagicMock()
            mock_client.interactions.create.return_value = mock_response
            mock_client.models.generate_content.return_value = mock_response
            mock_client_cls.return_value = mock_client

            pdf_bytes = _make_text_pdf_bytes()
            analyze_resp = client.post(
                "/api/resume/analyze",
                files={"file": ("aarav.pdf", pdf_bytes, "application/pdf")},
            )
            assert analyze_resp.status_code == 200
            analysis = analyze_resp.json()
            assert analysis["evaluation"]["overall_score"] == 82
            assert len(analysis["career_recommendations"]) == 5
            assert analysis["model_used"] == "gemini-3.5-flash-lite"

            # Now verify PDF report generation from this exact payload
            report_resp = client.post("/api/report/pdf", json=analysis)
            assert report_resp.status_code == 200
            assert report_resp.headers["content-type"] == "application/pdf"
            assert report_resp.content.startswith(b"%PDF")
            assert len(report_resp.content) > 1500
    finally:
        app.dependency_overrides.clear()


def test_gemini_rate_limit_error_mapped_to_429():
    app.dependency_overrides[get_settings] = lambda: Settings(
        GEMINI_API_KEY="test-key-for-mock",
        GEMINI_MODEL="gemini-3.5-flash-lite",
    )
    try:
        with patch("app.services.gemini_engine.genai.Client") as mock_client_cls:
            mock_client = MagicMock()
            rate_limit_err = RuntimeError("429 RESOURCE_EXHAUSTED: quota exceeded")
            mock_client.interactions.create.side_effect = rate_limit_err
            mock_client.models.generate_content.side_effect = rate_limit_err
            mock_client_cls.return_value = mock_client

            pdf_bytes = _make_text_pdf_bytes()
            resp = client.post(
                "/api/resume/analyze",
                files={"file": ("aarav.pdf", pdf_bytes, "application/pdf")},
            )
            assert resp.status_code == 429
            assert resp.json()["detail"]["code"] == "GEMINI_RATE_LIMIT"
    finally:
        app.dependency_overrides.clear()


def test_invalid_ai_json_response_mapped_to_502():
    app.dependency_overrides[get_settings] = lambda: Settings(
        GEMINI_API_KEY="test-key-for-mock",
        GEMINI_MODEL="gemini-3.5-flash-lite",
    )
    mock_response = MagicMock()
    mock_response.text = "{not valid json"
    mock_response.output_text = "{not valid json"
    try:
        with patch("app.services.gemini_engine.genai.Client") as mock_client_cls:
            mock_client = MagicMock()
            mock_client.interactions.create.return_value = mock_response
            mock_client.models.generate_content.return_value = mock_response
            mock_client_cls.return_value = mock_client

            pdf_bytes = _make_text_pdf_bytes()
            resp = client.post(
                "/api/resume/analyze",
                files={"file": ("aarav.pdf", pdf_bytes, "application/pdf")},
            )
            assert resp.status_code == 502
            assert resp.json()["detail"]["code"] == "INVALID_AI_RESPONSE"
    finally:
        app.dependency_overrides.clear()
