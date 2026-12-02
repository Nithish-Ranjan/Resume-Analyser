import io
import re
from dataclasses import dataclass
from typing import Literal, Optional

import pymupdf
from docx import Document

from app.config import Settings
from app.utils.errors import ScannedPdfError, ValidationAppError


ALLOWED_EXTENSIONS = {".pdf", ".docx"}


@dataclass
class ExtractedDocument:
    file_name: str
    file_type: Literal["pdf", "docx"]
    file_size_bytes: int
    page_count: Optional[int]
    extracted_text: str

    @property
    def character_count(self) -> int:
        return len(self.extracted_text)

    @property
    def word_count(self) -> int:
        return len(self.extracted_text.split())


def _clean_text(raw: str) -> str:
    lines = [re.sub(r"[ \t]+", " ", line).strip() for line in raw.splitlines()]
    # Collapse runs of >2 blank lines
    cleaned_lines = []
    blank_run = 0
    for line in lines:
        if not line:
            blank_run += 1
            if blank_run <= 1:
                cleaned_lines.append("")
        else:
            blank_run = 0
            cleaned_lines.append(line)
    return "\n".join(cleaned_lines).strip()


def validate_upload_metadata(
    filename: Optional[str], file_bytes: bytes, settings: Settings
) -> Literal["pdf", "docx"]:
    if not filename:
        raise ValidationAppError("No file name was provided.", code="MISSING_FILENAME")

    lower = filename.lower().strip()
    if lower.endswith(".pdf"):
        ext: Literal["pdf", "docx"] = "pdf"
    elif lower.endswith(".docx"):
        ext = "docx"
    else:
        raise ValidationAppError(
            "Unsupported file format. Please upload a PDF (.pdf) or Word (.docx) resume.",
            code="UNSUPPORTED_FILE_TYPE",
        )

    if not file_bytes:
        raise ValidationAppError("The uploaded file is empty.", code="EMPTY_FILE")

    if len(file_bytes) > settings.max_file_size_bytes:
        raise ValidationAppError(
            f"File size exceeds the {settings.MAX_FILE_SIZE_MB} MB limit.",
            code="FILE_TOO_LARGE",
        )

    if ext == "pdf" and not file_bytes.lstrip().startswith(b"%PDF"):
        raise ValidationAppError(
            "The uploaded .pdf file does not appear to be a valid PDF document.",
            code="CORRUPT_PDF",
        )

    if ext == "docx" and not file_bytes.startswith(b"PK"):
        raise ValidationAppError(
            "The uploaded .docx file does not appear to be a valid Word document.",
            code="CORRUPT_DOCX",
        )

    return ext


def extract_text_from_pdf(file_bytes: bytes, min_chars: int) -> tuple[str, int]:
    try:
        doc = pymupdf.open(stream=file_bytes, filetype="pdf")
    except Exception as exc:
        raise ValidationAppError(
            f"Unable to open PDF file. It may be corrupted or encrypted ({exc}).",
            code="CORRUPT_PDF",
        ) from exc

    try:
        if doc.is_encrypted:
            raise ValidationAppError(
                "This PDF is password-protected. Please upload an unlocked PDF or DOCX resume.",
                code="ENCRYPTED_PDF",
            )

        page_count = doc.page_count
        if page_count == 0:
            raise ValidationAppError(
                "The uploaded PDF contains zero pages.",
                code="EMPTY_PDF",
            )

        pages_text = [page.get_text("text") or "" for page in doc]
        combined = _clean_text("\n\n".join(pages_text))
        alnum_count = sum(1 for ch in combined if ch.isalnum())

        if alnum_count < min_chars:
            raise ScannedPdfError()

        return combined, page_count
    finally:
        doc.close()


def extract_text_from_docx(file_bytes: bytes, min_chars: int) -> str:
    try:
        doc = Document(io.BytesIO(file_bytes))
    except Exception as exc:
        raise ValidationAppError(
            f"Unable to parse DOCX file. Please ensure it is a valid .docx document ({exc}).",
            code="CORRUPT_DOCX",
        ) from exc

    chunks = []
    for paragraph in doc.paragraphs:
        text = paragraph.text.strip()
        if text:
            chunks.append(text)

    # Extract table cell content as many modern resumes use two-column tables
    for table in doc.tables:
        for row in table.rows:
            row_cells = []
            for cell in row.cells:
                cell_text = " ".join(p.text.strip() for p in cell.paragraphs if p.text.strip())
                if cell_text:
                    row_cells.append(cell_text)
            if row_cells:
                chunks.append(" | ".join(row_cells))

    combined = _clean_text("\n".join(chunks))
    alnum_count = sum(1 for ch in combined if ch.isalnum())
    if alnum_count < min_chars:
        raise ValidationAppError(
            "The uploaded DOCX document contains too little readable text to analyze as a resume.",
            code="INSUFFICIENT_RESUME_TEXT",
        )
    return combined


def extract_resume_document(
    filename: Optional[str], file_bytes: bytes, settings: Settings
) -> ExtractedDocument:
    file_type = validate_upload_metadata(filename, file_bytes, settings)
    safe_name = (filename or f"resume.{file_type}").strip()

    if file_type == "pdf":
        text, page_count = extract_text_from_pdf(file_bytes, settings.MIN_EXTRACTED_CHARS)
        return ExtractedDocument(
            file_name=safe_name,
            file_type="pdf",
            file_size_bytes=len(file_bytes),
            page_count=page_count,
            extracted_text=text,
        )

    text = extract_text_from_docx(file_bytes, settings.MIN_EXTRACTED_CHARS)
    return ExtractedDocument(
        file_name=safe_name,
        file_type="docx",
        file_size_bytes=len(file_bytes),
        page_count=None,
        extracted_text=text,
    )
