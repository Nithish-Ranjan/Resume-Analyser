from typing import List, Literal, Optional
from pydantic import BaseModel, Field


class CandidateInfo(BaseModel):
    name: str = Field(description="Candidate full name as stated on the resume, or 'Candidate' if omitted.")
    email: Optional[str] = Field(default=None, description="Email address if present.")
    phone: Optional[str] = Field(default=None, description="Phone number if present.")
    location: Optional[str] = Field(default=None, description="City/country if present.")
    headline: str = Field(description="Concise 1-line profile headline grounded in resume evidence.")
    summary: str = Field(description="2-3 sentence factual summary of the candidate background.")
    links: List[str] = Field(default_factory=list, description="GitHub, LinkedIn, or portfolio URLs found in the resume.")


class EducationItem(BaseModel):
    degree: str = Field(description="Degree, diploma, or academic program.")
    institution: str = Field(description="School, college, or university name.")
    year: Optional[str] = Field(default=None, description="Graduation year or date span.")
    details: Optional[str] = Field(default=None, description="GPA, coursework, or honors if stated.")


class ProjectItem(BaseModel):
    title: str = Field(description="Project name.")
    description: str = Field(description="Concise summary of what was built based on resume text.")
    technologies: List[str] = Field(default_factory=list, description="Technologies explicitly used in the project.")
    impact: Optional[str] = Field(default=None, description="Measurable outcome or scope if stated.")


class ExperienceItem(BaseModel):
    role: str = Field(description="Job title, internship role, or leadership position.")
    organization: str = Field(description="Company or organization name.")
    duration: Optional[str] = Field(default=None, description="Employment dates or duration.")
    highlights: List[str] = Field(default_factory=list, description="Key responsibilities or accomplishments from the resume.")


class ExtractedProfile(BaseModel):
    candidate: CandidateInfo
    education: List[EducationItem] = Field(default_factory=list)
    technical_skills: List[str] = Field(default_factory=list)
    soft_skills: List[str] = Field(default_factory=list)
    projects: List[ProjectItem] = Field(default_factory=list)
    experience: List[ExperienceItem] = Field(default_factory=list)
    certifications: List[str] = Field(default_factory=list)


class ScoreDimension(BaseModel):
    category: str = Field(
        description="Dimension name: Skills Presentation, Project Quality, Education, Completeness, or Content Clarity."
    )
    score: int = Field(ge=0, le=25, description="Awarded score for this dimension.")
    max_score: int = Field(ge=10, le=25, description="Maximum possible score (20 per dimension for 5 dimensions = 100).")
    feedback: str = Field(description="Specific, constructive feedback grounded in resume content.")


class ResumeEvaluation(BaseModel):
    overall_score: int = Field(ge=0, le=100, description="Total resume quality score out of 100.")
    summary_verdict: str = Field(description="Concise evaluation verdict summarizing resume readiness.")
    strengths: List[str] = Field(default_factory=list, description="3-5 concrete strengths observed in the resume.")
    improvement_areas: List[str] = Field(default_factory=list, description="3-5 concrete, actionable areas to improve.")
    breakdown: List[ScoreDimension] = Field(
        min_length=5,
        max_length=5,
        description="Exactly 5 dimensions totaling 100 max points: Skills Presentation, Project Quality, Education, Completeness, Content Clarity.",
    )


class CareerRecommendation(BaseModel):
    role_title: str = Field(description="Recommended entry-level job role title.")
    match_score: int = Field(ge=0, le=100, description="Evidence-based skill/project alignment score out of 100 (not a hiring probability).")
    explanation: str = Field(description="Why this role fits the candidate based solely on resume evidence.")
    matching_skills: List[str] = Field(default_factory=list, description="Skills present in the resume supporting this role.")
    missing_skills: List[str] = Field(default_factory=list, description="Key skills missing or weak for this role.")
    suggested_projects: List[str] = Field(default_factory=list, description="1-2 practical portfolio project ideas to strengthen fit.")


class SkillGapItem(BaseModel):
    skill: str = Field(description="Skill or competency name.")
    status: Literal["existing", "needs_improvement", "missing"]
    priority: Literal["high", "medium", "low"]
    explanation: str = Field(description="Why this skill status and priority apply to the candidate.")


class RoadmapStep(BaseModel):
    step_number: int = Field(ge=1, le=8)
    title: str = Field(description="Step title.")
    duration_estimate: str = Field(description="Suggested timeframe, e.g. 'Weeks 1-2'.")
    skills_covered: List[str] = Field(default_factory=list)
    description: str = Field(description="What to learn and why it matters for the target roles.")
    practical_exercises: List[str] = Field(default_factory=list, description="Hands-on drills or exercises.")
    project_suggestion: str = Field(description="Concrete mini-project to solidify these skills.")
    expected_outcome: str = Field(description="Competency gained upon completing this step.")


class SkillCategoryMetric(BaseModel):
    category: str = Field(description="Skill group such as Languages, Frameworks, Data/AI, Databases, Cloud/DevOps, or Soft Skills.")
    count: int = Field(ge=0)
    skills: List[str] = Field(default_factory=list)


class GeminiAnalysisPayload(BaseModel):
    profile: ExtractedProfile
    evaluation: ResumeEvaluation
    career_recommendations: List[CareerRecommendation] = Field(min_length=5, max_length=5)
    skill_gaps: List[SkillGapItem] = Field(min_length=4)
    learning_roadmap: List[RoadmapStep] = Field(min_length=4, max_length=6)
    skill_distribution: List[SkillCategoryMetric] = Field(min_length=2)


class ResumeAnalysisResult(GeminiAnalysisPayload):
    analysis_id: str
    analyzed_at: str
    file_name: str
    model_used: str
    disclaimer: str = (
        "AI match scores reflect skill and project alignment inferred from your resume text "
        "and do not represent real-world hiring probabilities."
    )


class ExtractResumeResponse(BaseModel):
    file_name: str
    file_type: Literal["pdf", "docx"]
    file_size_bytes: int
    page_count: Optional[int] = None
    character_count: int
    word_count: int
    extracted_text: str


class HealthResponse(BaseModel):
    status: Literal["ok", "degraded"]
    gemini_configured: bool
    configured_model: str
    fallback_model: Optional[str] = None
    sdk_version: str
    supported_formats: List[str]
    max_file_size_mb: int
