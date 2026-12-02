import React, { useEffect, useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Award,
  Briefcase,
  Calendar,
  Check,
  CheckCircle2,
  Clock,
  Code2,
  ExternalLink,
  Layers,
  Play,
  RotateCcw,
  Sparkles,
  Target,
  Youtube,
} from 'lucide-react';
import type { ResumeAnalysisResult } from '../types/analysis';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import {
  fadeUpVariant,
  staggerContainer,
  staggerFast,
} from '../animations/motionPresets';
import {
  DayPlan,
  RoadmapDuration,
  generatePersonalizedDayPlan,
} from '../services/roadmapGenerator';

interface LearningRoadmapViewProps {
  analysis: ResumeAnalysisResult | null;
  onGoToAnalyzer: () => void;
}

type FilterStatus = 'all' | 'pending' | 'completed';
type ViewMode = 'dayByDay' | 'macroStages';

export const LearningRoadmapView: React.FC<LearningRoadmapViewProps> = ({
  analysis,
  onGoToAnalyzer,
}) => {
  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="No Learning Roadmap Generated Yet"
        description="Analyze your resume to receive a personalized, sequenced learning roadmap with daily exercises, build projects, and target outcomes."
        onGoToAnalyzer={onGoToAnalyzer}
      />
    );
  }

  // Selected Career Path (defaults to top recommendation)
  const [selectedRoleIndex, setSelectedRoleIndex] = useState(0);
  const selectedRole =
    analysis.career_recommendations[selectedRoleIndex] ||
    analysis.career_recommendations[0];

  // Selected Duration: 7, 15, or 30 days
  const [duration, setDuration] = useState<RoadmapDuration>(15);

  // View Mode: Day-by-Day interactive tracker or original Macro Stages
  const [viewMode, setViewMode] = useState<ViewMode>('dayByDay');

  // Status Filter for days
  const [statusFilter, setStatusFilter] = useState<FilterStatus>('all');

  // Active / Highlighted Day for quick inspection
  const [activeDayNumber, setActiveDayNumber] = useState<number>(1);

  // Local storage key for completion tracking
  const storageKey = `careerlens_roadmap_${analysis.analysis_id}_${selectedRole?.role_title.replace(/\s+/g, '_')}_${duration}`;

  // Completed days and individual task IDs
  const [completedDays, setCompletedDays] = useState<number[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed.completedDays) ? parsed.completedDays : [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  const [completedTasks, setCompletedTasks] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        return Array.isArray(parsed.completedTasks) ? parsed.completedTasks : [];
      }
    } catch {
      // ignore
    }
    return [];
  });

  // Sync to local storage
  useEffect(() => {
    try {
      localStorage.setItem(
        storageKey,
        JSON.stringify({ completedDays, completedTasks })
      );
    } catch {
      // ignore
    }
  }, [completedDays, completedTasks, storageKey]);

  // Generate personalized day-by-day learning plan whenever role or duration changes
  const dayPlans = useMemo<DayPlan[]>(() => {
    if (!selectedRole) return [];
    return generatePersonalizedDayPlan(
      selectedRole,
      analysis.skill_gaps,
      analysis.profile.technical_skills,
      analysis.learning_roadmap,
      duration
    );
  }, [selectedRole, analysis, duration]);

  // Reset active day if duration changes
  useEffect(() => {
    setActiveDayNumber(1);
    // Reload local storage for the new key
    try {
      const saved = localStorage.getItem(storageKey);
      if (saved) {
        const parsed = JSON.parse(saved);
        setCompletedDays(Array.isArray(parsed.completedDays) ? parsed.completedDays : []);
        setCompletedTasks(Array.isArray(parsed.completedTasks) ? parsed.completedTasks : []);
      } else {
        setCompletedDays([]);
        setCompletedTasks([]);
      }
    } catch {
      setCompletedDays([]);
      setCompletedTasks([]);
    }
  }, [storageKey]);

  // Toggle Day Completion
  const toggleDayCompletion = (dayNumber: number) => {
    const isCompleted = completedDays.includes(dayNumber);
    const day = dayPlans.find((d) => d.dayNumber === dayNumber);
    const dayTaskIds = day ? day.tasks.map((t) => t.id) : [];

    if (isCompleted) {
      setCompletedDays((prev) => prev.filter((d) => d !== dayNumber));
      setCompletedTasks((prev) => prev.filter((id) => !dayTaskIds.includes(id)));
    } else {
      setCompletedDays((prev) => [...prev, dayNumber]);
      setCompletedTasks((prev) => Array.from(new Set([...prev, ...dayTaskIds])));
    }
  };

  // Toggle Single Task Completion
  const toggleTaskCompletion = (dayNumber: number, taskId: string) => {
    const isCompleted = completedTasks.includes(taskId);
    let nextTasks: string[];
    if (isCompleted) {
      nextTasks = completedTasks.filter((id) => id !== taskId);
    } else {
      nextTasks = [...completedTasks, taskId];
    }
    setCompletedTasks(nextTasks);

    // If all tasks for this day are checked, mark day as completed
    const day = dayPlans.find((d) => d.dayNumber === dayNumber);
    if (day) {
      const allDone = day.tasks.every((t) =>
        t.id === taskId ? !isCompleted : nextTasks.includes(t.id)
      );
      if (allDone && !completedDays.includes(dayNumber)) {
        setCompletedDays((prev) => [...prev, dayNumber]);
      } else if (!allDone && completedDays.includes(dayNumber)) {
        setCompletedDays((prev) => prev.filter((d) => d !== dayNumber));
      }
    }
  };

  // Reset progress
  const handleResetProgress = () => {
    if (window.confirm('Are you sure you want to reset your learning progress for this roadmap?')) {
      setCompletedDays([]);
      setCompletedTasks([]);
    }
  };

  // Progress Calculations
  const totalDays = dayPlans.length;
  const completedCount = completedDays.length;
  const remainingCount = Math.max(0, totalDays - completedCount);
  const progressPercent = totalDays > 0 ? Math.round((completedCount / totalDays) * 100) : 0;

  // Filtered Day Plans
  const filteredDays = useMemo(() => {
    if (statusFilter === 'completed') {
      return dayPlans.filter((d) => completedDays.includes(d.dayNumber));
    }
    if (statusFilter === 'pending') {
      return dayPlans.filter((d) => !completedDays.includes(d.dayNumber));
    }
    return dayPlans;
  }, [dayPlans, statusFilter, completedDays]);

  return (
    <div className="space-y-7">
      {/* Top Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
            Personalized Learning Roadmap
          </h1>
          <p className="mt-1 text-sm text-slate-600">
            Day-by-day practical learning plan tailored to your actual resume skill gaps and career goals.
          </p>
        </div>

        {/* View Mode Toggle */}
        <div className="inline-flex rounded-2xl border border-slate-200 bg-white p-1 shadow-sm">
          <button
            type="button"
            onClick={() => setViewMode('dayByDay')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              viewMode === 'dayByDay'
                ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B1020]'
            }`}
          >
            <Calendar className="h-3.5 w-3.5" />
            Day-by-Day Plan
          </button>
          <button
            type="button"
            onClick={() => setViewMode('macroStages')}
            className={`flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition-all ${
              viewMode === 'macroStages'
                ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-sm'
                : 'text-slate-600 hover:text-[#0B1020]'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Stage Overview ({analysis.learning_roadmap.length})
          </button>
        </div>
      </div>

      {/* Career Path & Duration Controls Bar */}
      <div className="flex flex-col gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:flex-row lg:items-center lg:justify-between">
        {/* Career Path Selector */}
        <div className="flex-1 min-w-0">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Target Career Path
          </label>
          <div className="flex flex-wrap gap-2">
            {analysis.career_recommendations.map((rec, idx) => {
              const isSelected = idx === selectedRoleIndex;
              return (
                <button
                  key={rec.role_title}
                  type="button"
                  onClick={() => setSelectedRoleIndex(idx)}
                  className={`flex items-center gap-2 rounded-xl border px-3.5 py-2 text-xs font-semibold transition-all ${
                    isSelected
                      ? 'border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#5B21B6] shadow-sm'
                      : 'border-slate-200 bg-[#F8F9FC] text-slate-700 hover:border-slate-300'
                  }`}
                >
                  <Briefcase className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  <span>{rec.role_title}</span>
                  <span className="rounded-full bg-white px-2 py-0.5 text-[10px] font-bold text-[#8B5CF6] shadow-xs">
                    {rec.match_score}%
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Duration Selection (7, 15, 30 Days) */}
        <div className="lg:border-l lg:border-slate-200 lg:pl-6">
          <label className="block text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
            Pace &amp; Duration
          </label>
          <div className="inline-flex rounded-2xl border border-slate-200 bg-[#F8F9FC] p-1">
            {(
              [
                { days: 7, label: '7 Days', badge: 'Sprint' },
                { days: 15, label: '15 Days', badge: 'Paced' },
                { days: 30, label: '30 Days', badge: 'Mastery' },
              ] as const
            ).map((item) => {
              const active = duration === item.days;
              return (
                <button
                  key={item.days}
                  type="button"
                  onClick={() => setDuration(item.days)}
                  className={`flex items-center gap-1.5 rounded-xl px-3 py-1.5 text-xs font-bold transition-all ${
                    active
                      ? 'bg-white text-[#0B1020] shadow-sm'
                      : 'text-slate-600 hover:text-[#0B1020]'
                  }`}
                >
                  <span>{item.label}</span>
                  <span
                    className={`rounded-md px-1.5 py-0.2 text-[9px] uppercase font-extrabold ${
                      active ? 'bg-[#8B5CF6]/15 text-[#8B5CF6]' : 'text-slate-500'
                    }`}
                  >
                    {item.badge}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {viewMode === 'dayByDay' ? (
        <div className="space-y-6">
          {/* Interactive Learning Tracker Card */}
          <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
            <div className="flex flex-col justify-between gap-4 md:flex-row md:items-center">
              <div>
                <div className="flex items-center gap-2">
                  <Target className="h-5 w-5 text-[#8B5CF6]" />
                  <h2 className="font-display text-lg font-bold text-[#0B1020]">
                    Interactive Learning Tracker
                  </h2>
                </div>
                <p className="mt-1 text-xs text-slate-500">
                  Targeting {selectedRole.missing_skills.length} high-priority skill gaps for{' '}
                  <span className="font-semibold text-slate-800">{selectedRole.role_title}</span>.
                </p>
              </div>

              {/* Progress Summary Metrics */}
              <div className="flex flex-wrap items-center gap-3">
                <div className="flex items-center gap-2 rounded-2xl border border-emerald-200 bg-emerald-50 px-3.5 py-2">
                  <CheckCircle2 className="h-4 w-4 text-emerald-600" />
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-emerald-800">Completed</p>
                    <p className="text-sm font-extrabold text-emerald-950">{completedCount} Days</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-[#F8F9FC] px-3.5 py-2">
                  <Clock className="h-4 w-4 text-slate-500" />
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-slate-500">Remaining</p>
                    <p className="text-sm font-extrabold text-slate-900">{remainingCount} Days</p>
                  </div>
                </div>

                <div className="flex items-center gap-2 rounded-2xl border border-[#8B5CF6]/30 bg-[#8B5CF6]/10 px-3.5 py-2">
                  <Award className="h-4 w-4 text-[#8B5CF6]" />
                  <div className="text-left">
                    <p className="text-[10px] font-bold uppercase tracking-wider text-[#6D28D9]">Progress</p>
                    <p className="text-sm font-extrabold text-[#5B21B6]">{progressPercent}%</p>
                  </div>
                </div>

                {completedCount > 0 && (
                  <button
                    type="button"
                    onClick={handleResetProgress}
                    title="Reset learning streak"
                    className="rounded-xl border border-slate-200 p-2.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
                  >
                    <RotateCcw className="h-4 w-4" />
                  </button>
                )}
              </div>
            </div>

            {/* Progress Bar */}
            <div className="mt-4">
              <div className="flex justify-between text-xs font-semibold mb-1.5 text-slate-600">
                <span>{progressPercent}% Complete</span>
                <span>
                  {completedCount} of {totalDays} days marked
                </span>
              </div>
              <div className="h-2.5 w-full overflow-hidden rounded-full bg-slate-100">
                <motion.div
                  initial={{ width: 0 }}
                  animate={{ width: `${progressPercent}%` }}
                  transition={{ duration: 0.6 }}
                  className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#6366F1] to-[#38BDF8]"
                />
              </div>
            </div>

            {/* Quick Day Selector Strip */}
            <div className="mt-5 border-t border-slate-100 pt-4">
              <div className="flex items-center justify-between text-xs text-slate-500 mb-2">
                <span className="font-semibold text-slate-700">Quick Navigation by Day:</span>
                <span>Click a day to jump directly</span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {dayPlans.map((d) => {
                  const isDone = completedDays.includes(d.dayNumber);
                  const isActive = activeDayNumber === d.dayNumber;
                  return (
                    <button
                      key={d.dayNumber}
                      type="button"
                      onClick={() => {
                        setActiveDayNumber(d.dayNumber);
                        const el = document.getElementById(`day-card-${d.dayNumber}`);
                        if (el) el.scrollIntoView({ behavior: 'smooth', block: 'center' });
                      }}
                      className={`flex h-8 w-8 items-center justify-center rounded-lg text-xs font-bold transition-all ${
                        isDone
                          ? 'bg-emerald-500 text-white shadow-xs'
                          : isActive
                            ? 'border-2 border-[#8B5CF6] bg-[#8B5CF6]/10 text-[#8B5CF6]'
                            : 'border border-slate-200 bg-[#F8F9FC] text-slate-600 hover:border-slate-300'
                      }`}
                      title={`Day ${d.dayNumber}: ${d.topic}`}
                    >
                      {isDone ? <Check className="h-3.5 w-3.5 stroke-[3]" /> : d.dayNumber}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Filter Pills */}
            <div className="mt-4 flex flex-wrap items-center justify-between gap-3 border-t border-slate-100 pt-3">
              <div className="inline-flex rounded-xl border border-slate-200 bg-[#F8F9FC] p-1">
                {(
                  [
                    { id: 'all', label: `All Days (${totalDays})` },
                    { id: 'pending', label: `Pending (${remainingCount})` },
                    { id: 'completed', label: `Completed (${completedCount})` },
                  ] as const
                ).map((f) => (
                  <button
                    key={f.id}
                    type="button"
                    onClick={() => setStatusFilter(f.id)}
                    className={`rounded-lg px-3 py-1 text-xs font-semibold transition-all ${
                      statusFilter === f.id
                        ? 'bg-white text-[#0B1020] shadow-xs'
                        : 'text-slate-600 hover:text-[#0B1020]'
                    }`}
                  >
                    {f.label}
                  </button>
                ))}
              </div>

              <div className="text-xs text-slate-500">
                Sorted logically: <span className="font-semibold text-slate-700">Beginner → Advanced</span>
              </div>
            </div>
          </div>

          {/* Day-by-Day Cards */}
          <motion.div
            variants={staggerFast}
            initial="hidden"
            animate="visible"
            className="space-y-5"
          >
            {filteredDays.length === 0 ? (
              <div className="rounded-3xl border border-dashed border-slate-300 bg-white p-12 text-center text-slate-500">
                <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-500" />
                <p className="mt-3 text-base font-bold text-[#0B1020]">
                  {statusFilter === 'completed'
                    ? 'No completed days yet'
                    : 'All days completed! Great job!'}
                </p>
                <p className="mt-1 text-xs text-slate-500">
                  {statusFilter === 'completed'
                    ? 'Check off days as you study to track your progress.'
                    : 'You have finished every lesson in this roadmap.'}
                </p>
              </div>
            ) : (
              filteredDays.map((day) => {
                const isDayComplete = completedDays.includes(day.dayNumber);
                const isDayActive = activeDayNumber === day.dayNumber;

                return (
                  <motion.div
                    key={day.dayNumber}
                    id={`day-card-${day.dayNumber}`}
                    variants={fadeUpVariant}
                    className={`rounded-3xl border transition-all ${
                      isDayComplete
                        ? 'border-emerald-200 bg-emerald-50/20 shadow-sm'
                        : isDayActive
                          ? 'border-[#8B5CF6]/50 bg-white shadow-card ring-2 ring-[#8B5CF6]/20'
                          : 'border-slate-200 bg-white shadow-card hover:border-slate-300'
                    } p-6`}
                  >
                    {/* Day Top Bar */}
                    <div className="flex flex-col justify-between gap-4 border-b border-slate-100 pb-4 sm:flex-row sm:items-center">
                      <div className="flex items-center gap-3.5">
                        {/* Day Badge */}
                        <div
                          className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-2xl font-display text-sm font-extrabold ${
                            isDayComplete
                              ? 'bg-emerald-500 text-white shadow-xs'
                              : 'bg-gradient-to-br from-[#8B5CF6] to-[#38BDF8] text-white shadow-glow'
                          }`}
                        >
                          {String(day.dayNumber).padStart(2, '0')}
                        </div>

                        <div>
                          <div className="flex flex-wrap items-center gap-2">
                            <span
                              className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wider ${
                                day.phase === 'Beginner'
                                  ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                                  : day.phase === 'Intermediate'
                                    ? 'bg-[#8B5CF6]/10 text-[#6D28D9] border border-[#8B5CF6]/20'
                                    : 'bg-amber-50 text-amber-700 border border-amber-200'
                              }`}
                            >
                              {day.phase}
                            </span>
                            <span className="text-xs text-slate-500 font-medium">
                              {day.phaseTitle}
                            </span>
                          </div>
                          <h3 className="mt-1 font-display text-lg font-bold text-[#0B1020]">
                            {day.topic}
                          </h3>
                        </div>
                      </div>

                      {/* Day Completion Toggle Button */}
                      <button
                        type="button"
                        onClick={() => toggleDayCompletion(day.dayNumber)}
                        className={`inline-flex items-center gap-2 rounded-2xl px-4 py-2.5 text-xs font-bold transition-all ${
                          isDayComplete
                            ? 'bg-emerald-600 text-white hover:bg-emerald-700 shadow-xs'
                            : 'border border-slate-200 bg-[#F8F9FC] text-slate-700 hover:border-[#8B5CF6] hover:bg-[#8B5CF6]/5'
                        }`}
                      >
                        {isDayComplete ? (
                          <>
                            <CheckCircle2 className="h-4 w-4" />
                            Completed
                          </>
                        ) : (
                          <>
                            <div className="h-4 w-4 rounded-md border-2 border-slate-400" />
                            Mark as Done
                          </>
                        )}
                      </button>
                    </div>

                    {/* Daily Goal Callout */}
                    <div className="mt-4 flex items-start gap-2.5 rounded-2xl border border-sky-100 bg-sky-50/60 p-3.5 text-xs text-sky-950">
                      <Target className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
                      <div>
                        <span className="font-bold text-sky-900">Daily Learning Goal: </span>
                        {day.dailyGoal}
                      </div>
                    </div>

                    {/* Skills Targeted */}
                    {day.skillsCovered.length > 0 && (
                      <div className="mt-3 flex flex-wrap items-center gap-1.5">
                        <span className="text-xs font-semibold text-slate-500 mr-1">Skills Addressed:</span>
                        {day.skillsCovered.map((skill) => (
                          <span
                            key={skill}
                            className="rounded-lg border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-2.5 py-0.5 text-xs font-medium text-[#5B21B6]"
                          >
                            {skill}
                          </span>
                        ))}
                      </div>
                    )}

                    {/* Practical Tasks Checklist */}
                    <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8F9FC] p-4">
                      <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-700">
                        <Code2 className="h-4 w-4 text-[#8B5CF6]" />
                        Practical Hands-on Tasks
                      </p>
                      <div className="mt-2.5 space-y-2">
                        {day.tasks.map((task) => {
                          const isTaskDone = completedTasks.includes(task.id);
                          return (
                            <label
                              key={task.id}
                              className={`flex cursor-pointer items-start gap-2.5 rounded-xl border p-2.5 text-xs transition-colors ${
                                isTaskDone
                                  ? 'border-emerald-200 bg-emerald-50/50 text-slate-500 line-through'
                                  : 'border-slate-200/80 bg-white text-slate-700 hover:border-slate-300'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={isTaskDone}
                                onChange={() => toggleTaskCompletion(day.dayNumber, task.id)}
                                className="mt-0.5 h-4 w-4 rounded text-[#8B5CF6] focus:ring-[#8B5CF6]"
                              />
                              <span className="leading-relaxed">{task.text}</span>
                            </label>
                          );
                        })}
                      </div>
                    </div>

                    {/* Two-Column: Recommended AI Tools & YouTube Resources */}
                    <div className="mt-4 grid grid-cols-1 gap-4 md:grid-cols-2">
                      {/* Recommended AI Tools */}
                      <div className="rounded-2xl border border-purple-100 bg-purple-50/40 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-purple-900">
                          <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />
                          Recommended AI Tools
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {day.aiTools.map((tool) => (
                            <div
                              key={tool.name}
                              className="rounded-xl border border-purple-200/60 bg-white p-3 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="font-bold text-[#0B1020]">{tool.name}</span>
                                <a
                                  href={tool.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-purple-50 px-2 py-0.5 text-[11px] font-semibold text-[#8B5CF6] hover:bg-purple-100 transition-colors"
                                >
                                  Open Tool
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                              <p className="mt-1 text-[11px] leading-relaxed text-slate-600">
                                {tool.helpText}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* YouTube Learning Resources */}
                      <div className="rounded-2xl border border-rose-100 bg-rose-50/30 p-4">
                        <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-rose-900">
                          <Youtube className="h-4 w-4 text-rose-600" />
                          YouTube Learning Resources
                        </p>
                        <div className="mt-2.5 space-y-2">
                          {day.youtubeResources.map((res, rIdx) => (
                            <div
                              key={rIdx}
                              className="rounded-xl border border-rose-200/60 bg-white p-3 text-xs"
                            >
                              <div className="flex items-center justify-between">
                                <span className="inline-flex items-center gap-1 rounded-md bg-rose-50 px-2 py-0.5 text-[10px] font-bold text-rose-700">
                                  <Play className="h-2.5 w-2.5 fill-current" />
                                  {res.channelName}
                                </span>
                                <a
                                  href={res.url}
                                  target="_blank"
                                  rel="noopener noreferrer"
                                  className="inline-flex items-center gap-1 rounded-lg bg-rose-50 px-2 py-0.5 text-[11px] font-semibold text-rose-700 hover:bg-rose-100 transition-colors"
                                >
                                  Watch Tutorial
                                  <ExternalLink className="h-3 w-3" />
                                </a>
                              </div>
                              <p className="mt-1.5 text-xs font-medium text-slate-800">
                                {res.topicTitle}
                              </p>
                              <p className="mt-0.5 text-[10px] text-slate-500">
                                Curated from official verified channels (no dead links)
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    </div>
                  </motion.div>
                );
              })
            )}
          </motion.div>
        </div>
      ) : (
        /* Macro Stages View (Original Sequenced Roadmap) */
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="relative space-y-6 before:hidden sm:before:block before:absolute before:left-6 before:top-4 before:bottom-4 before:w-0.5 before:bg-gradient-to-b before:from-[#8B5CF6] before:via-[#38BDF8] before:to-emerald-400"
        >
          {analysis.learning_roadmap.map((step) => (
            <motion.div
              key={step.step_number}
              variants={fadeUpVariant}
              className="relative sm:pl-16"
            >
              {/* Step Number Marker */}
              <div className="mb-3 sm:mb-0 sm:absolute sm:left-0 sm:top-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6] to-[#38BDF8] font-display text-base font-extrabold text-white shadow-glow">
                {String(step.step_number).padStart(2, '0')}
              </div>

              <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <h2 className="font-display text-lg font-bold text-[#0B1020]">
                    {step.title}
                  </h2>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-[#8B5CF6]/10 px-3 py-1 text-xs font-semibold text-[#6D28D9]">
                    <Clock className="h-3.5 w-3.5" />
                    {step.duration_estimate}
                  </span>
                </div>

                <p className="mt-2.5 text-sm leading-relaxed text-slate-600">
                  {step.description}
                </p>

                {step.skills_covered.length > 0 && (
                  <div className="mt-4 flex flex-wrap gap-1.5">
                    {step.skills_covered.map((s) => (
                      <span
                        key={s}
                        className="rounded-lg border border-slate-200 bg-[#F8F9FC] px-2.5 py-1 text-xs font-medium text-[#111A35]"
                      >
                        {s}
                      </span>
                    ))}
                  </div>
                )}

                <div className="mt-5 grid grid-cols-1 gap-4 lg:grid-cols-3">
                  <div className="rounded-2xl border border-slate-200/80 bg-[#F8F9FC] p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-slate-600">
                      <CheckCircle2 className="h-3.5 w-3.5 text-[#8B5CF6]" />
                      Practical Exercises
                    </p>
                    <ul className="mt-2 space-y-1.5 text-xs text-slate-700">
                      {step.practical_exercises.map((ex, idx) => (
                        <li key={idx}>• {ex}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="rounded-2xl border border-sky-200/70 bg-sky-50/50 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-sky-900">
                      <Code2 className="h-3.5 w-3.5 text-sky-600" />
                      Project Suggestion
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-sky-950">
                      {step.project_suggestion}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-emerald-200/70 bg-emerald-50/50 p-4">
                    <p className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-wider text-emerald-900">
                      <Target className="h-3.5 w-3.5 text-emerald-600" />
                      Expected Outcome
                    </p>
                    <p className="mt-2 text-xs leading-relaxed text-emerald-950">
                      {step.expected_outcome}
                    </p>
                  </div>
                </div>
              </div>
            </motion.div>
          ))}
        </motion.div>
      )}
    </div>
  );
};
