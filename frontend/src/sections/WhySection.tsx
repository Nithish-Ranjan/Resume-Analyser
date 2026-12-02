import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowUpRight,
  Check,
  ShieldCheck,
  Sparkles,
  Target,
} from 'lucide-react';
import {
  easeEditorial,
  fadeUpVariant,
  viewportOnce,
} from '../animations/motionPresets';

interface WhySectionProps {
  onStartAnalysis: () => void;
}

type PreviewMode = 'score' | 'careers' | 'roadmap';

export const WhySection: React.FC<WhySectionProps> = ({ onStartAnalysis }) => {
  const [mode, setMode] = useState<PreviewMode>('score');

  return (
    <section
      id="about"
      className="relative overflow-hidden bg-[#0B1020] py-24 sm:py-28 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 items-center gap-12 lg:grid-cols-12 lg:gap-14">
          {/* Left Narrative */}
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="lg:col-span-5"
          >
            <span className="inline-flex items-center rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
              Why CareerLens AI
            </span>
            <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
              Evidence-based career guidance
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-300">
              Real insights grounded in your actual skills and projects—no keyword tricks, no guesswork.
            </p>

            <div className="mt-7 space-y-3.5">
              {[
                {
                  icon: ShieldCheck,
                  title: 'Evidence-First Insights',
                  text: 'Recommendations derived strictly from your verified resume content.',
                },
                {
                  icon: Target,
                  title: 'Actionable Skill Gaps',
                  text: 'Know exactly which skills to build next for your target roles.',
                },
                {
                  icon: Sparkles,
                  title: 'One-Click PDF Export',
                  text: 'Download your full analysis and personalized roadmap instantly.',
                },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div
                    key={item.title}
                    className="flex items-start gap-3.5 rounded-2xl border border-white/10 bg-[#111A35]/60 p-4 transition-colors hover:border-[#8B5CF6]/30"
                  >
                    <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/15 text-[#C4B5FD]">
                      <Icon className="h-4 w-4" />
                    </div>
                    <div>
                      <h3 className="text-sm font-semibold text-white">
                        {item.title}
                      </h3>
                      <p className="mt-0.5 text-xs leading-relaxed text-slate-400">
                        {item.text}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>

            <button
              type="button"
              onClick={onStartAnalysis}
              className="mt-7 inline-flex items-center gap-2 text-sm font-semibold text-[#38BDF8] hover:text-[#C4B5FD] transition-colors"
            >
              Analyze My Resume Now
              <ArrowUpRight className="h-4 w-4" />
            </button>
          </motion.div>

          {/* Right Interactive Preview Panel */}
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="lg:col-span-7"
          >
            <div className="rounded-3xl border border-white/15 bg-[#111A35]/85 p-5 sm:p-7 backdrop-blur-xl shadow-2xl">
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-white/10 pb-4">
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wider text-[#38BDF8]">
                    Interactive Preview
                  </p>
                  <h3 className="text-base font-bold text-white">
                    Explore Analysis Output Views
                  </h3>
                </div>

                {/* Interactive Switcher */}
                <div className="inline-flex rounded-xl border border-white/10 bg-[#0B1020] p-1">
                  {(
                    [
                      { id: 'score', label: 'Score Breakdown' },
                      { id: 'careers', label: 'Career Matches' },
                      { id: 'roadmap', label: 'Learning Roadmap' },
                    ] as const
                  ).map((tab) => (
                    <button
                      key={tab.id}
                      type="button"
                      onClick={() => setMode(tab.id)}
                      className={`rounded-lg px-3 py-1.5 text-xs font-medium transition-all ${
                        mode === tab.id
                          ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow'
                          : 'text-slate-400 hover:text-white'
                      }`}
                    >
                      {tab.label}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mt-5 min-h-[290px]">
                <AnimatePresence mode="wait">
                  {mode === 'score' && (
                    <motion.div
                      key="score"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: easeEditorial }}
                      className="space-y-4"
                    >
                      <div className="flex items-center justify-between rounded-2xl border border-white/10 bg-[#0B1020]/80 p-4">
                        <div>
                          <p className="text-xs text-slate-400">
                            Illustrative Evaluation Summary
                          </p>
                          <p className="mt-1 text-lg font-bold text-white">
                            Overall Readiness Score
                          </p>
                        </div>
                        <div className="text-right">
                          <span className="font-display text-3xl font-extrabold text-[#38BDF8]">
                            86
                          </span>
                          <span className="text-sm text-slate-400">/100</span>
                        </div>
                      </div>
                      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                        {[
                          { name: 'Skills Presentation', score: 18, max: 20 },
                          { name: 'Project Quality', score: 22, max: 25 },
                          { name: 'Education & Foundations', score: 17, max: 20 },
                          { name: 'Completeness & Clarity', score: 29, max: 35 },
                        ].map((dim) => (
                          <div
                            key={dim.name}
                            className="rounded-xl border border-white/10 bg-[#0B1020]/65 p-3.5"
                          >
                            <div className="flex justify-between text-xs font-medium">
                              <span className="text-slate-200">{dim.name}</span>
                              <span className="text-[#C4B5FD]">
                                {dim.score}/{dim.max}
                              </span>
                            </div>
                            <div className="mt-2 h-1.5 w-full rounded-full bg-white/10 overflow-hidden">
                              <div
                                style={{
                                  width: `${(dim.score / dim.max) * 100}%`,
                                }}
                                className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]"
                              />
                            </div>
                          </div>
                        ))}
                      </div>
                    </motion.div>
                  )}

                  {mode === 'careers' && (
                    <motion.div
                      key="careers"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: easeEditorial }}
                      className="space-y-3"
                    >
                      {[
                        {
                          role: 'Backend Developer',
                          match: 91,
                          have: ['Python', 'FastAPI', 'SQL'],
                          need: ['Redis Caching', 'Docker Compose'],
                        },
                        {
                          role: 'Full Stack Developer',
                          match: 84,
                          have: ['React', 'TypeScript', 'REST APIs'],
                          need: ['CI/CD Pipelines', 'Testing'],
                        },
                        {
                          role: 'AI Engineer',
                          match: 79,
                          have: ['Python', 'Prompt Design', 'Pydantic'],
                          need: ['RAG Evaluation', 'Vector Search'],
                        },
                      ].map((item) => (
                        <div
                          key={item.role}
                          className="rounded-2xl border border-white/10 bg-[#0B1020]/75 p-4"
                        >
                          <div className="flex items-center justify-between">
                            <span className="text-sm font-bold text-white">
                              {item.role}
                            </span>
                            <span className="rounded-full bg-[#38BDF8]/15 border border-[#38BDF8]/30 px-2.5 py-0.5 text-xs font-semibold text-[#38BDF8]">
                              {item.match}% alignment
                            </span>
                          </div>
                          <div className="mt-2.5 flex flex-wrap gap-1.5 text-[11px]">
                            {item.have.map((s) => (
                              <span
                                key={s}
                                className="inline-flex items-center gap-1 rounded-md bg-emerald-500/10 border border-emerald-500/25 px-2 py-0.5 text-emerald-300"
                              >
                                <Check className="h-3 w-3" /> {s}
                              </span>
                            ))}
                            {item.need.map((s) => (
                              <span
                                key={s}
                                className="rounded-md bg-amber-500/10 border border-amber-500/25 px-2 py-0.5 text-amber-300"
                              >
                                Gap: {s}
                              </span>
                            ))}
                          </div>
                        </div>
                      ))}
                    </motion.div>
                  )}

                  {mode === 'roadmap' && (
                    <motion.div
                      key="roadmap"
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={{ opacity: 0, y: -10 }}
                      transition={{ duration: 0.25, ease: easeEditorial }}
                      className="space-y-3"
                    >
                      {[
                        {
                          step: 'Phase 1 · Weeks 1–2',
                          title: 'API Reliability & Automated Testing',
                          outcome:
                            'Ship a FastAPI service with pytest integration tests and schema validation.',
                        },
                        {
                          step: 'Phase 2 · Weeks 3–4',
                          title: 'Containerization & Cloud Deployment',
                          outcome:
                            'Package frontend + backend with Docker and deploy with health checks.',
                        },
                        {
                          step: 'Phase 3 · Weeks 5–6',
                          title: 'Observability & Capstone Portfolio Polish',
                          outcome:
                            'Add structured logging, latency metrics, and architecture documentation.',
                        },
                      ].map((phase) => (
                        <div
                          key={phase.step}
                          className="rounded-2xl border border-white/10 bg-[#0B1020]/75 p-4"
                        >
                          <p className="font-mono text-[11px] font-semibold text-[#C4B5FD]">
                            {phase.step}
                          </p>
                          <h4 className="mt-1 text-sm font-bold text-white">
                            {phase.title}
                          </h4>
                          <p className="mt-1 text-xs text-slate-400">
                            {phase.outcome}
                          </p>
                        </div>
                      ))}
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
