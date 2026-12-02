import React from 'react';
import { motion } from 'motion/react';
import { Briefcase, Check, Info, Lightbulb, PlusCircle } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { ResumeAnalysisResult } from '../types/analysis';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import {
  fadeUpVariant,
  staggerContainer,
} from '../animations/motionPresets';

interface CareerMatchesViewProps {
  analysis: ResumeAnalysisResult | null;
  onGoToAnalyzer: () => void;
}

const ROLE_COLORS = ['#8B5CF6', '#6366F1', '#38BDF8', '#0EA5E9', '#64748B'];

export const CareerMatchesView: React.FC<CareerMatchesViewProps> = ({
  analysis,
  onGoToAnalyzer,
}) => {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="No Career Matches Yet"
        description="Upload and analyze your resume to uncover five tailored entry-level career recommendations grounded in your projects and skills."
        onGoToAnalyzer={onGoToAnalyzer}
      />
    );
  }

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
          Career Recommendations
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Five entry-level roles ranked by evidence-based alignment with{' '}
          <span className="font-semibold text-[#0B1020]">
            {analysis.profile.candidate.name}
          </span>
          &apos;s resume.
        </p>
      </div>

      <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
        <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
        <span>{analysis.disclaimer}</span>
      </div>

      {/* Career Match Comparison Chart */}
      <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
        <h2 className="font-display text-lg font-bold text-[#0B1020]">
          Career Match Comparison Chart
        </h2>
        <p className="text-xs text-slate-500">
          Relative skill &amp; project alignment scores (0–100)
        </p>
        <div className="mt-4 h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={analysis.career_recommendations}
              margin={{ top: 10, right: 20, left: 0, bottom: 20 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
              <XAxis
                dataKey="role_title"
                tick={{ fontSize: 11, fill: '#0B1020' }}
                interval={0}
                angle={-10}
                textAnchor="end"
              />
              <YAxis domain={[0, 100]} tick={{ fontSize: 11 }} />
              <Tooltip
                formatter={(val: number) => [`${val}%`, 'Alignment']}
                contentStyle={{
                  borderRadius: '12px',
                  borderColor: '#E2E8F0',
                  fontSize: '12px',
                }}
              />
              <Bar dataKey="match_score" radius={[10, 10, 0, 0]} barSize={44}>
                {analysis.career_recommendations.map((_, idx) => (
                  <Cell
                    key={idx}
                    fill={ROLE_COLORS[idx % ROLE_COLORS.length]}
                  />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Detailed Role Cards */}
      <motion.div
        variants={staggerContainer}
        initial="hidden"
        animate="visible"
        className="space-y-5"
      >
        {analysis.career_recommendations.map((rec, idx) => (
          <motion.article
            key={rec.role_title}
            variants={fadeUpVariant}
            className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card"
          >
            <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
              <div className="flex items-center gap-3.5">
                <div className="flex h-11 w-11 items-center justify-center rounded-2xl bg-[#8B5CF6]/10 text-[#8B5CF6] font-display font-bold">
                  #{idx + 1}
                </div>
                <div>
                  <h3 className="font-display text-lg font-bold text-[#0B1020] flex items-center gap-2">
                    <Briefcase className="h-4 w-4 text-[#8B5CF6]" />
                    {rec.role_title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="rounded-full bg-gradient-to-r from-[#8B5CF6]/15 to-[#38BDF8]/15 border border-[#8B5CF6]/30 px-4 py-1.5 font-display text-sm font-extrabold text-[#5B21B6]">
                  {rec.match_score}% Match
                </span>
              </div>
            </div>

            <p className="mt-4 text-sm leading-relaxed text-slate-700">
              {rec.explanation}
            </p>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-emerald-800 mb-2">
                  Matching Skills from Resume
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rec.matching_skills.length > 0 ? (
                    rec.matching_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-emerald-200 px-2.5 py-1 text-xs font-medium text-emerald-800"
                      >
                        <Check className="h-3 w-3" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">
                      General transferable foundations
                    </span>
                  )}
                </div>
              </div>

              <div className="rounded-2xl border border-amber-200/70 bg-amber-50/40 p-4">
                <p className="text-xs font-bold uppercase tracking-wider text-amber-800 mb-2">
                  Missing / Growth Skills
                </p>
                <div className="flex flex-wrap gap-1.5">
                  {rec.missing_skills.length > 0 ? (
                    rec.missing_skills.map((skill) => (
                      <span
                        key={skill}
                        className="inline-flex items-center gap-1 rounded-lg bg-white border border-amber-200 px-2.5 py-1 text-xs font-medium text-amber-900"
                      >
                        <PlusCircle className="h-3 w-3" />
                        {skill}
                      </span>
                    ))
                  ) : (
                    <span className="text-xs text-slate-500">
                      Core prerequisites covered
                    </span>
                  )}
                </div>
              </div>
            </div>

            {rec.suggested_projects.length > 0 && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8F9FC] p-4">
                <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-[#111A35]">
                  <Lightbulb className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Suggested Portfolio Projects
                </p>
                <ul className="mt-2 space-y-1 text-xs text-slate-600">
                  {rec.suggested_projects.map((proj, pIdx) => (
                    <li key={pIdx}>• {proj}</li>
                  ))}
                </ul>
              </div>
            )}
          </motion.article>
        ))}
      </motion.div>
    </div>
  );
};
