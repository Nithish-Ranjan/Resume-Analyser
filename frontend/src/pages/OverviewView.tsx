import React from 'react';
import { motion } from 'motion/react';
import {
  ArrowRight,
  Award,
  Briefcase,
  Clock,
  FileText,
  Sparkles,
  TrendingUp,
  UploadCloud,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type {
  DashboardTab,
  ResumeAnalysisResult,
  SessionHistoryItem,
} from '../types/analysis';
import { CircularScoreRing } from '../components/CircularScoreRing';
import {
  buttonTap,
  fadeUpVariant,
  springSnappy,
  staggerContainer,
} from '../animations/motionPresets';

interface OverviewViewProps {
  currentAnalysis: ResumeAnalysisResult | null;
  history: SessionHistoryItem[];
  onNavigate: (tab: DashboardTab) => void;
  onSelectHistoryItem: (item: SessionHistoryItem) => void;
}

export const OverviewView: React.FC<OverviewViewProps> = ({
  currentAnalysis,
  history,
  onNavigate,
  onSelectHistoryItem,
}) => {
  const topCareer = currentAnalysis?.career_recommendations[0];
  const skillsCount =
    (currentAnalysis?.profile.technical_skills.length || 0) +
    (currentAnalysis?.profile.soft_skills.length || 0);

  return (
    <div className="space-y-7">
      {/* Welcome Banner + Upload CTA */}
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        animate="visible"
        className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1020] via-[#111A35] to-[#1E1B4B] p-6 sm:p-8 text-white shadow-xl"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-[#8B5CF6]/25 blur-3xl"
        />
        <div className="relative z-10 flex flex-col items-start justify-between gap-5 lg:flex-row lg:items-center">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3 py-1 text-xs font-medium text-[#C4B5FD]">
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>AI Career Workspace</span>
            </div>
            <h1 className="mt-2.5 font-display text-2xl font-extrabold tracking-tight sm:text-3xl">
              {currentAnalysis
                ? `Welcome back, ${currentAnalysis.profile.candidate.name}`
                : 'Welcome to CareerLens AI'}
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              {currentAnalysis
                ? `Latest analysis: "${currentAnalysis.file_name}" — Score: ${currentAnalysis.evaluation.overall_score}/100 · Top Match: ${topCareer?.role_title || 'N/A'}.`
                : 'Upload your resume to discover your strengths, explore career matches, and get a tailored roadmap.'}
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => onNavigate('analyzer')}
            whileHover={{ scale: 1.03 }}
            whileTap={buttonTap}
            transition={springSnappy}
            className="inline-flex shrink-0 items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] px-6 py-3 text-sm font-semibold text-white shadow-glow"
          >
            <UploadCloud className="h-4 w-4" />
            {currentAnalysis ? 'Analyze Another Resume' : 'Upload Resume'}
          </motion.button>
        </div>
      </motion.div>

      {/* Metrics Summary Row */}
      {currentAnalysis ? (
        <>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
            className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-4"
          >
            <motion.div
              variants={fadeUpVariant}
              className="flex items-center justify-between rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Resume Score
                </p>
                <p className="mt-2 font-display text-3xl font-extrabold text-[#0B1020]">
                  {currentAnalysis.evaluation.overall_score}
                  <span className="text-base font-semibold text-slate-400">
                    /100
                  </span>
                </p>
                <p className="mt-1 text-xs text-emerald-600 font-medium">
                  5-Dimension Evaluation
                </p>
              </div>
              <CircularScoreRing
                score={currentAnalysis.evaluation.overall_score}
                size={76}
                strokeWidth={7}
                label="Score"
              />
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Skills Identified
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
                  <Award className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0B1020]">
                {skillsCount}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                {currentAnalysis.profile.technical_skills.length} technical ·{' '}
                {currentAnalysis.profile.soft_skills.length} soft skills
              </p>
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Top Career Match
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/15 text-sky-600">
                  <Briefcase className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-lg font-bold text-[#0B1020] line-clamp-1">
                {topCareer?.role_title || '—'}
              </p>
              <p className="mt-1 text-xs font-semibold text-[#8B5CF6]">
                {topCareer ? `${topCareer.match_score}% resume alignment` : ''}
              </p>
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                  Roadmap Milestones
                </p>
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-emerald-500/10 text-emerald-600">
                  <TrendingUp className="h-4 w-4" />
                </div>
              </div>
              <p className="mt-2 font-display text-3xl font-extrabold text-[#0B1020]">
                {currentAnalysis.learning_roadmap.length}
              </p>
              <button
                type="button"
                onClick={() => onNavigate('roadmap')}
                className="mt-1 inline-flex items-center gap-1 text-xs font-semibold text-[#8B5CF6] hover:underline"
              >
                View roadmap <ArrowRight className="h-3 w-3" />
              </button>
            </motion.div>
          </motion.div>

          {/* Latest Summary + Quick Chart */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-7">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="font-display text-lg font-bold text-[#0B1020]">
                    Career Match Alignment
                  </h2>
                  <p className="text-xs text-slate-500">
                    Top five recommended entry-level roles from your uploaded resume
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => onNavigate('careers')}
                  className="text-xs font-semibold text-[#8B5CF6] hover:underline"
                >
                  Full details
                </button>
              </div>
              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={currentAnalysis.career_recommendations}
                    layout="vertical"
                    margin={{ top: 4, right: 20, left: 10, bottom: 4 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 12 }} />
                    <YAxis
                      type="category"
                      dataKey="role_title"
                      width={140}
                      tick={{ fontSize: 12, fill: '#0B1020' }}
                    />
                    <Tooltip
                      formatter={(val: number) => [`${val}%`, 'Alignment']}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar
                      dataKey="match_score"
                      fill="#8B5CF6"
                      radius={[0, 8, 8, 0]}
                      barSize={20}
                    />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Latest Summary Verdict */}
            <div className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card lg:col-span-5">
              <div>
                <h2 className="font-display text-lg font-bold text-[#0B1020]">
                  Latest Analysis Summary
                </h2>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {currentAnalysis.evaluation.summary_verdict}
                </p>

                <div className="mt-5">
                  <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 mb-2">
                    Key Technical Skills
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {currentAnalysis.profile.technical_skills
                      .slice(0, 10)
                      .map((skill) => (
                        <span
                          key={skill}
                          className="rounded-lg border border-slate-200 bg-[#F8F9FC] px-2.5 py-1 text-xs font-medium text-[#111A35]"
                        >
                          {skill}
                        </span>
                      ))}
                  </div>
                </div>
              </div>

              <div className="mt-6 flex flex-wrap gap-3 border-t border-slate-100 pt-4">
                <button
                  type="button"
                  onClick={() => onNavigate('analyzer')}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-[#0B1020] px-4 py-2 text-xs font-semibold text-white hover:bg-[#111A35]"
                >
                  Full Results
                </button>
                <button
                  type="button"
                  onClick={() => onNavigate('reports')}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-4 py-2 text-xs font-semibold text-[#0B1020] hover:bg-slate-50"
                >
                  Download PDF Report
                </button>
              </div>
            </div>
          </div>
        </>
      ) : (
        <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
          {[
            {
              step: '01',
              title: 'Upload Resume',
              text: 'Add your PDF or DOCX resume to extract text cleanly in memory.',
            },
            {
              step: '02',
              title: 'AI Evaluation',
              text: 'Get multi-dimension scoring, skill extraction, and matched roles.',
            },
            {
              step: '03',
              title: 'Roadmap & PDF',
              text: 'Explore your tailored learning path and export your report.',
            },
          ].map((card) => (
            <div
              key={card.title}
              className="rounded-2xl border border-slate-200/80 bg-white p-5 shadow-card"
            >
              <span className="font-mono text-xs font-bold text-[#8B5CF6]">
                {card.step}
              </span>
              <h3 className="mt-1 font-display text-base font-bold text-[#0B1020]">
                {card.title}
              </h3>
              <p className="mt-1 text-xs leading-relaxed text-slate-500">
                {card.text}
              </p>
            </div>
          ))}
        </div>
      )}

      {/* Session Analysis History */}
      <div className="rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Clock className="h-4 w-4 text-[#8B5CF6]" />
            <h2 className="font-display text-lg font-bold text-[#0B1020]">
              Current Session Analysis History
            </h2>
          </div>
          <span className="text-xs text-slate-500">
            Session-only (not stored permanently)
          </span>
        </div>

        {history.length === 0 ? (
          <p className="text-sm text-slate-500">
            No resumes analyzed in this session yet. Head to{' '}
            <button
              type="button"
              onClick={() => onNavigate('analyzer')}
              className="font-semibold text-[#8B5CF6] hover:underline"
            >
              Resume Analyzer
            </button>{' '}
            to begin.
          </p>
        ) : (
          <div className="divide-y divide-slate-100">
            {history.map((item) => {
              const isActive =
                currentAnalysis?.analysis_id === item.analysis_id;
              return (
                <div
                  key={item.analysis_id}
                  className="flex flex-col justify-between gap-3 py-3.5 sm:flex-row sm:items-center"
                >
                  <div className="flex items-center gap-3">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div>
                      <p className="text-sm font-semibold text-[#0B1020]">
                        {item.file_name}
                        {isActive && (
                          <span className="ml-2 rounded-full bg-[#8B5CF6]/15 px-2 py-0.5 text-[10px] font-bold text-[#8B5CF6]">
                            Active
                          </span>
                        )}
                      </p>
                      <p className="text-xs text-slate-500">
                        Top Match: {item.top_role} ({item.top_match_score}%) ·{' '}
                        {item.skills_count} skills
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-3">
                    <span className="rounded-lg bg-slate-100 px-2.5 py-1 text-xs font-bold text-[#0B1020]">
                      Score: {item.overall_score}/100
                    </span>
                    <button
                      type="button"
                      onClick={() => onSelectHistoryItem(item)}
                      className="rounded-xl border border-slate-200 px-3 py-1.5 text-xs font-semibold text-[#0B1020] hover:bg-slate-50"
                    >
                      {isActive ? 'Inspect' : 'Load'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
