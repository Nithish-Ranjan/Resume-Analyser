import io
from xml.sax.saxutils import escape

from reportlab.lib import colors
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.platypus import (
    HRFlowable,
    Paragraph,
    SimpleDocTemplate,
    Spacer,
    Table,
    TableStyle,
)

from app.schemas.analysis import ResumeAnalysisResult


MIDNIGHT = colors.HexColor("#0B1020")
DARK_BLUE = colors.HexColor("#111A35")
VIOLET = colors.HexColor("#8B5CF6")
SOFT_LAVENDER = colors.HexColor("#EDE9FE")
BRIGHT_BLUE = colors.HexColor("#0284C7")
SLATE_TEXT = colors.HexColor("#334155")
MUTED_TEXT = colors.HexColor("#64748B")
LIGHT_BG = colors.HexColor("#F8F9FC")
BORDER_GRAY = colors.HexColor("#E2E8F0")


def _p(text: str, style: ParagraphStyle) -> Paragraph:
    return Paragraph(escape(text or ""), style)


def generate_career_report_pdf(analysis: ResumeAnalysisResult) -> bytes:
    buffer = io.BytesIO()
    doc = SimpleDocTemplate(
        buffer,
        pagesize=letter,
        leftMargin=0.65 * inch,
        rightMargin=0.65 * inch,
        topMargin=0.65 * inch,
        bottomMargin=0.65 * inch,
        title=f"CareerLens AI Report - {analysis.profile.candidate.name}",
        author="CareerLens AI",
    )

    styles = getSampleStyleSheet()
    title_style = ParagraphStyle(
        "CLTitle",
        parent=styles["Heading1"],
        fontName="Helvetica-Bold",
        fontSize=20,
        leading=24,
        textColor=colors.white,
    )
    subtitle_style = ParagraphStyle(
        "CLSubtitle",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=13,
        textColor=colors.HexColor("#C4B5FD"),
    )
    section_style = ParagraphStyle(
        "CLSection",
        parent=styles["Heading2"],
        fontName="Helvetica-Bold",
        fontSize=13,
        leading=17,
        textColor=MIDNIGHT,
        spaceBefore=14,
        spaceAfter=6,
    )
    subheading_style = ParagraphStyle(
        "CLSubheading",
        parent=styles["Heading3"],
        fontName="Helvetica-Bold",
        fontSize=10.5,
        leading=14,
        textColor=DARK_BLUE,
        spaceBefore=8,
        spaceAfter=3,
    )
    body_style = ParagraphStyle(
        "CLBody",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=9.5,
        leading=14,
        textColor=SLATE_TEXT,
    )
    muted_style = ParagraphStyle(
        "CLMuted",
        parent=styles["Normal"],
        fontName="Helvetica",
        fontSize=8.5,
        leading=12,
        textColor=MUTED_TEXT,
    )

    story = []

    # Header Banner
    header_table = Table(
        [
            [
                _p("CareerLens AI — Career Intelligence Report", title_style),
            ],
            [
                _p(
                    f"Candidate: {analysis.profile.candidate.name}  |  Source: {analysis.file_name}  |  Analyzed: {analysis.analyzed_at[:10]}",
                    subtitle_style,
                ),
            ],
        ],
        colWidths=[7.2 * inch],
    )
    header_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), MIDNIGHT),
                ("TOPPADDING", (0, 0), (-1, 0), 14),
                ("BOTTOMPADDING", (0, 0), (-1, 0), 4),
                ("TOPPADDING", (0, 1), (-1, 1), 0),
                ("BOTTOMPADDING", (0, 1), (-1, 1), 14),
                ("LEFTPADDING", (0, 0), (-1, -1), 16),
                ("RIGHTPADDING", (0, 0), (-1, -1), 16),
            ]
        )
    )
    story.append(header_table)
    story.append(Spacer(1, 12))

    # 1. Candidate Summary & Overall Score
    story.append(_p("1. Candidate Summary & Resume Score", section_style))
    story.append(HRFlowable(width="100%", thickness=1, color=BORDER_GRAY))
    story.append(Spacer(1, 6))

    candidate = analysis.profile.candidate
    contact_parts = [p for p in [candidate.email, candidate.phone, candidate.location] if p]
    summary_data = [
        [
            _p(f"<b>{escape(candidate.name)}</b><br/>{escape(candidate.headline)}", body_style),
            _p(
                f"<b>Overall Resume Score</b><br/><font size='16' color='#8B5CF6'><b>{analysis.evaluation.overall_score}/100</b></font>",
                body_style,
            ),
        ]
    ]
    summary_table = Table(summary_data, colWidths=[5.1 * inch, 2.1 * inch])
    summary_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, -1), LIGHT_BG),
                ("BOX", (0, 0), (-1, -1), 0.75, BORDER_GRAY),
                ("VALIGN", (0, 0), (-1, -1), "MIDDLE"),
                ("TOPPADDING", (0, 0), (-1, -1), 10),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 10),
                ("LEFTPADDING", (0, 0), (-1, -1), 12),
                ("RIGHTPADDING", (0, 0), (-1, -1), 12),
            ]
        )
    )
    story.append(summary_table)
    story.append(Spacer(1, 6))

    if contact_parts:
        story.append(_p("Contact: " + "  |  ".join(contact_parts), muted_style))
        story.append(Spacer(1, 4))
    story.append(_p(candidate.summary, body_style))
    story.append(Spacer(1, 6))
    story.append(_p(f"Evaluation Verdict: {analysis.evaluation.summary_verdict}", body_style))

    # Score Breakdown Table
    story.append(Spacer(1, 8))
    breakdown_rows = [
        [
            _p("<b>Dimension</b>", body_style),
            _p("<b>Score</b>", body_style),
            _p("<b>Feedback</b>", body_style),
        ]
    ]
    for dim in analysis.evaluation.breakdown:
        breakdown_rows.append(
            [
                _p(dim.category, body_style),
                _p(f"{dim.score} / {dim.max_score}", body_style),
                _p(dim.feedback, body_style),
            ]
        )
    breakdown_table = Table(breakdown_rows, colWidths=[1.8 * inch, 0.9 * inch, 4.5 * inch])
    breakdown_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), SOFT_LAVENDER),
                ("GRID", (0, 0), (-1, -1), 0.5, BORDER_GRAY),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("LEFTPADDING", (0, 0), (-1, -1), 8),
                ("RIGHTPADDING", (0, 0), (-1, -1), 8),
            ]
        )
    )
    story.append(breakdown_table)

    # 2. Extracted Skills
    story.append(_p("2. Extracted Skills Inventory", section_style))
    story.append(HRFlowable(width="100%", thickness=1, color=BORDER_GRAY))
    story.append(Spacer(1, 6))
    tech_skills = ", ".join(analysis.profile.technical_skills) or "None detected"
    soft_skills = ", ".join(analysis.profile.soft_skills) or "None detected"
    story.append(_p("Technical Skills", subheading_style))
    story.append(_p(tech_skills, body_style))
    story.append(_p("Soft & Professional Skills", subheading_style))
    story.append(_p(soft_skills, body_style))

    if analysis.profile.education:
        story.append(_p("Education", subheading_style))
        for edu in analysis.profile.education:
            yr = f" ({edu.year})" if edu.year else ""
            story.append(_p(f"• {edu.degree} — {edu.institution}{yr}", body_style))

    # 3. Career Recommendations
    story.append(_p("3. Top Five Career Recommendations", section_style))
    story.append(HRFlowable(width="100%", thickness=1, color=BORDER_GRAY))
    story.append(Spacer(1, 6))
    for idx, rec in enumerate(analysis.career_recommendations, start=1):
        story.append(
            _p(f"{idx}. {rec.role_title} — {rec.match_score}% Alignment", subheading_style)
        )
        story.append(_p(rec.explanation, body_style))
        if rec.matching_skills:
            story.append(
                _p("Matching skills: " + ", ".join(rec.matching_skills), muted_style)
            )
        if rec.missing_skills:
            story.append(
                _p("Missing skills: " + ", ".join(rec.missing_skills), muted_style)
            )
        if rec.suggested_projects:
            story.append(
                _p("Suggested project: " + rec.suggested_projects[0], muted_style)
            )
        story.append(Spacer(1, 4))

    # 4. Skill Gap Analysis
    story.append(_p("4. Skill Gap Analysis", section_style))
    story.append(HRFlowable(width="100%", thickness=1, color=BORDER_GRAY))
    story.append(Spacer(1, 6))
    gap_rows = [
        [
            _p("<b>Skill</b>", body_style),
            _p("<b>Status</b>", body_style),
            _p("<b>Priority</b>", body_style),
            _p("<b>Guidance</b>", body_style),
        ]
    ]
    for gap in analysis.skill_gaps:
        gap_rows.append(
            [
                _p(gap.skill, body_style),
                _p(gap.status.replace("_", " ").title(), body_style),
                _p(gap.priority.title(), body_style),
                _p(gap.explanation, body_style),
            ]
        )
    gap_table = Table(
        gap_rows, colWidths=[1.5 * inch, 1.2 * inch, 0.8 * inch, 3.7 * inch]
    )
    gap_table.setStyle(
        TableStyle(
            [
                ("BACKGROUND", (0, 0), (-1, 0), SOFT_LAVENDER),
                ("GRID", (0, 0), (-1, -1), 0.5, BORDER_GRAY),
                ("VALIGN", (0, 0), (-1, -1), "TOP"),
                ("TOPPADDING", (0, 0), (-1, -1), 6),
                ("BOTTOMPADDING", (0, 0), (-1, -1), 6),
                ("LEFTPADDING", (0, 0), (-1, -1), 7),
                ("RIGHTPADDING", (0, 0), (-1, -1), 7),
            ]
        )
    )
    story.append(gap_table)

    # 5. Personalized Learning Roadmap
    story.append(_p("5. Personalized Learning Roadmap", section_style))
    story.append(HRFlowable(width="100%", thickness=1, color=BORDER_GRAY))
    story.append(Spacer(1, 6))
    for step in analysis.learning_roadmap:
        story.append(
            _p(
                f"Step {step.step_number}: {step.title} ({step.duration_estimate})",
                subheading_style,
            )
        )
        story.append(_p(step.description, body_style))
        if step.skills_covered:
            story.append(
                _p("Focus skills: " + ", ".join(step.skills_covered), muted_style)
            )
        if step.practical_exercises:
            story.append(
                _p(
                    "Practical exercises: " + "; ".join(step.practical_exercises),
                    muted_style,
                )
            )
        story.append(_p(f"Build project: {step.project_suggestion}", muted_style))
        story.append(_p(f"Expected outcome: {step.expected_outcome}", muted_style))
        story.append(Spacer(1, 4))

    # Disclaimer
    story.append(Spacer(1, 10))
    story.append(HRFlowable(width="100%", thickness=0.75, color=BORDER_GRAY))
    story.append(Spacer(1, 6))
    story.append(_p(f"Advisory Notice: {analysis.disclaimer}", muted_style))

    doc.build(story)
    return buffer.getvalue()
