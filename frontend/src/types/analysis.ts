export interface CandidateInfo {
  name: string;
  email: string | null;
  phone: string | null;
  location: string | null;
  headline: string;
  summary: string;
  links: string[];
}

export interface EducationItem {
  degree: string;
  institution: string;
  year: string | null;
  details: string | null;
}

export interface ProjectItem {
  title: string;
  description: string;
  technologies: string[];
  impact: string | null;
}

export interface ExperienceItem {
  role: string;
  organization: string;
  duration: string | null;
  highlights: string[];
}

export interface ExtractedProfile {
  candidate: CandidateInfo;
  education: EducationItem[];
  technical_skills: string[];
  soft_skills: string[];
  projects: ProjectItem[];
  experience: ExperienceItem[];
  certifications: string[];
}

export interface ScoreDimension {
  category: string;
  score: number;
  max_score: number;
  feedback: string;
}

export interface ResumeEvaluation {
  overall_score: number;
  summary_verdict: string;
  strengths: string[];
  improvement_areas: string[];
  breakdown: ScoreDimension[];
}

export interface CareerRecommendation {
  role_title: string;
  match_score: number;
  explanation: string;
  matching_skills: string[];
  missing_skills: string[];
  suggested_projects: string[];
}

export interface SkillGapItem {
  skill: string;
  status: 'existing' | 'needs_improvement' | 'missing';
  priority: 'high' | 'medium' | 'low';
  explanation: string;
}

export interface RoadmapStep {
  step_number: number;
  title: string;
  duration_estimate: string;
  skills_covered: string[];
  description: string;
  practical_exercises: string[];
  project_suggestion: string;
  expected_outcome: string;
}

export interface SkillCategoryMetric {
  category: string;
  count: number;
  skills: string[];
}

export interface ResumeAnalysisResult {
  analysis_id: string;
  analyzed_at: string;
  file_name: string;
  model_used: string;
  disclaimer: string;
  profile: ExtractedProfile;
  evaluation: ResumeEvaluation;
  career_recommendations: CareerRecommendation[];
  skill_gaps: SkillGapItem[];
  learning_roadmap: RoadmapStep[];
  skill_distribution: SkillCategoryMetric[];
}

export interface ExtractResumeResponse {
  file_name: string;
  file_type: 'pdf' | 'docx';
  file_size_bytes: number;
  page_count: number | null;
  character_count: number;
  word_count: number;
  extracted_text: string;
}

export interface HealthResponse {
  status: 'ok' | 'degraded';
  gemini_configured: boolean;
  configured_model: string;
  fallback_model: string | null;
  sdk_version: string;
  supported_formats: string[];
  max_file_size_mb: number;
}

export interface SessionHistoryItem {
  analysis_id: string;
  file_name: string;
  analyzed_at: string;
  overall_score: number;
  top_role: string;
  top_match_score: number;
  skills_count: number;
  result: ResumeAnalysisResult;
}

export type DashboardTab =
  | 'overview'
  | 'analyzer'
  | 'careers'
  | 'skill-gap'
  | 'roadmap'
  | 'reports';
