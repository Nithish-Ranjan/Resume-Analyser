import React, { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import { AlertTriangle, CheckCircle2, Wrench } from 'lucide-react';
import {
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
} from 'recharts';
import type { ResumeAnalysisResult, SkillGapItem } from '../types/analysis';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { fadeUpVariant, staggerFast } from '../animations/motionPresets';

interface SkillGapViewProps {
  analysis: ResumeAnalysisResult | null;
  onGoToAnalyzer: () => void;
}

type StatusFilter = 'all' | SkillGapItem['status'];

export const SkillGapView: React.FC<SkillGapViewProps> = ({
  analysis,
  onGoToAnalyzer,
}) => {
  const [filter, setFilter] = useState<StatusFilter>('all');

  const counts = useMemo(() => {
    if (!analysis) return { existing: 0, needs_improvement: 0, missing: 0 };
    return analysis.skill_gaps.reduce(
      (acc, item) => {
        acc[item.status] += 1;
        return acc;
      },
      { existing: 0, needs_improvement: 0, missing: 0 }
    );
  }, [analysis]);

  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="No Skill Gap Data Yet"
        description="Analyze your resume first to inspect existing competencies, skills needing depth, and high-priority missing gaps."
        onGoToAnalyzer={onGoToAnalyzer}
      />
    );
  }

  const filteredGaps =
    filter === 'all'
      ? analysis.skill_gaps
      : analysis.skill_gaps.filter((g) => g.status === filter);

  const pieData = [
    { name: 'Existing', value: counts.existing, color: '#10B981' },
    {
      name: 'Needs Improvement',
      value: counts.needs_improvement,
      color: '#F59E0B',
    },
    { name: 'Missing', value: counts.missing, color: '#EF4444' },
  ].filter((d) => d.value > 0);

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
            Skill Gap Detection
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Existing vs. missing skills prioritized for your recommended career
            tracks.
          </p>
        </div>

        {/* Status Filter Pills */}
        <div className="inline-flex flex-wrap rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
          {(
            [
              { id: 'all', label: `All (${analysis.skill_gaps.length})` },
              { id: 'existing', label: `Existing (${counts.existing})` },
              {
                id: 'needs_improvement',
                label: `Improve (${counts.needs_improvement})`,
              },
              { id: 'missing', label: `Missing (${counts.missing})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`rounded-xl px-3.5 py-1.5 text-xs font-semibold transition-all ${
                filter === tab.id
                  ? 'bg-[#0B1020] text-white'
                  : 'text-slate-600 hover:text-[#0B1020]'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {/* Overview Row */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-5">
          <h2 className="font-display text-base font-bold text-[#0B1020]">
            Gap Balance Overview
          </h2>
          <div className="mt-2 h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={pieData}
                  dataKey="value"
                  nameKey="name"
                  innerRadius={52}
                  outerRadius={82}
                  paddingAngle={4}
                >
                  {pieData.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
          <div className="flex flex-wrap justify-center gap-4 text-xs">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5">
                <span
                  className="h-2.5 w-2.5 rounded-full"
                  style={{ backgroundColor: d.color }}
                />
                <span className="font-medium text-slate-700">
                  {d.name} ({d.value})
                </span>
              </div>
            ))}
          </div>
        </div>

        {/* Summary Counters */}
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 lg:col-span-7">
          <div className="rounded-3xl border border-emerald-200 bg-emerald-50/60 p-5">
            <CheckCircle2 className="h-6 w-6 text-emerald-600" />
            <p className="mt-4 font-display text-3xl font-extrabold text-emerald-950">
              {counts.existing}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-emerald-800">
              Verified Strengths
            </p>
            <p className="mt-1 text-xs text-emerald-700">
              Directly evidenced in your resume text.
            </p>
          </div>

          <div className="rounded-3xl border border-amber-200 bg-amber-50/60 p-5">
            <Wrench className="h-6 w-6 text-amber-600" />
            <p className="mt-4 font-display text-3xl font-extrabold text-amber-950">
              {counts.needs_improvement}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-amber-800">
              Needs Depth
            </p>
            <p className="mt-1 text-xs text-amber-700">
              Present, but benefits from stronger proof or scale.
            </p>
          </div>

          <div className="rounded-3xl border border-rose-200 bg-rose-50/60 p-5">
            <AlertTriangle className="h-6 w-6 text-rose-600" />
            <p className="mt-4 font-display text-3xl font-extrabold text-rose-950">
              {counts.missing}
            </p>
            <p className="mt-1 text-xs font-bold uppercase tracking-wider text-rose-800">
              Missing Skills
            </p>
            <p className="mt-1 text-xs text-rose-700">
              Key targets addressed in your learning roadmap.
            </p>
          </div>
        </div>
      </div>

      {/* Gap Cards List */}
      <motion.div
        variants={staggerFast}
        initial="hidden"
        animate="visible"
        className="grid grid-cols-1 gap-4 md:grid-cols-2"
      >
        {filteredGaps.map((gap) => {
          const statusStyle =
            gap.status === 'existing'
              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
              : gap.status === 'needs_improvement'
                ? 'bg-amber-50 text-amber-800 border-amber-200'
                : 'bg-rose-50 text-rose-700 border-rose-200';

          const priorityStyle =
            gap.priority === 'high'
              ? 'bg-rose-100 text-rose-800'
              : gap.priority === 'medium'
                ? 'bg-amber-100 text-amber-800'
                : 'bg-slate-100 text-slate-700';

          return (
            <motion.div
              key={`${gap.skill}-${gap.status}`}
              variants={fadeUpVariant}
              className="rounded-2xl border border-slate-200 bg-white p-5 shadow-card"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-display text-base font-bold text-[#0B1020]">
                  {gap.skill}
                </h3>
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-full border px-2.5 py-0.5 text-[11px] font-semibold ${statusStyle}`}
                  >
                    {gap.status.replace('_', ' ')}
                  </span>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase ${priorityStyle}`}
                  >
                    {gap.priority}
                  </span>
                </div>
              </div>
              <p className="mt-2.5 text-xs leading-relaxed text-slate-600">
                {gap.explanation}
              </p>
            </motion.div>
          );
        })}
      </motion.div>
    </div>
  );
};
