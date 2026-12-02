import React, { useRef } from 'react';
import {
  motion,
  useReducedMotion,
  useScroll,
  useTransform,
} from 'motion/react';
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  Cpu,
  FileSearch,
  Sparkles,
  TrendingUp,
} from 'lucide-react';
import {
  buttonTap,
  easeEditorial,
  springSmooth,
  springSnappy,
} from '../animations/motionPresets';

interface HeroSectionProps {
  onAnalyzeResume: () => void;
}

const floatingParticles = [
  { top: '16%', left: '12%', size: 4, delay: 0, duration: 7 },
  { top: '28%', left: '84%', size: 5, delay: 1.2, duration: 8.5 },
  { top: '68%', left: '18%', size: 3, delay: 0.6, duration: 6.5 },
  { top: '76%', left: '78%', size: 4, delay: 1.8, duration: 9 },
  { top: '42%', left: '48%', size: 3, delay: 2.1, duration: 7.5 },
  { top: '22%', left: '62%', size: 3, delay: 0.9, duration: 8 },
];

const previewSkills = [
  { label: 'Python', tone: 'violet' },
  { label: 'FastAPI', tone: 'blue' },
  { label: 'React & TypeScript', tone: 'violet' },
  { label: 'PostgreSQL', tone: 'blue' },
  { label: 'Docker', tone: 'slate' },
];

export const HeroSection: React.FC<HeroSectionProps> = ({ onAnalyzeResume }) => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  });

  const orbY = useTransform(scrollYProgress, [0, 1], [0, 120]);
  const previewY = useTransform(scrollYProgress, [0, 1], [0, 60]);

  return (
    <section
      id="home"
      ref={sectionRef}
      className="relative min-h-screen overflow-hidden bg-[#0B1020] pt-28 pb-20 lg:pt-32 lg:pb-24 flex items-center"
    >
      {/* Architectural Background Grid & Vignette */}
      <div className="pointer-events-none absolute inset-0 bg-grid-dark opacity-80" />
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 50% 0%, rgba(139, 92, 246, 0.14), transparent 70%), radial-gradient(ellipse 60% 50% at 85% 30%, rgba(56, 189, 248, 0.10), transparent 70%)',
        }}
      />

      {/* Large Animated Gradient Orb */}
      <motion.div
        style={prefersReducedMotion ? undefined : { y: orbY }}
        aria-hidden="true"
        className="pointer-events-none absolute -top-28 left-1/2 -translate-x-1/2 h-[640px] w-[640px] lg:h-[780px] lg:w-[780px]"
      >
        <motion.div
          animate={
            prefersReducedMotion
              ? undefined
              : {
                  scale: [1, 1.08, 0.97, 1],
                  rotate: [0, 18, -12, 0],
                }
          }
          transition={{
            duration: 18,
            repeat: Infinity,
            ease: 'easeInOut',
          }}
          className="h-full w-full rounded-full opacity-35 blur-[110px]"
          style={{
            background:
              'conic-gradient(from 90deg at 50% 50%, #8B5CF6 0deg, #38BDF8 140deg, #111A35 240deg, #C4B5FD 360deg)',
          }}
        />
      </motion.div>

      {/* Subtle Floating Particles */}
      {!prefersReducedMotion &&
        floatingParticles.map((p, idx) => (
          <motion.span
            key={idx}
            aria-hidden="true"
            style={{ top: p.top, left: p.left, width: p.size, height: p.size }}
            animate={{
              y: [-10, 12, -10],
              opacity: [0.25, 0.75, 0.25],
            }}
            transition={{
              duration: p.duration,
              delay: p.delay,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            className="pointer-events-none absolute rounded-full bg-[#C4B5FD] shadow-[0_0_12px_rgba(196,181,253,0.9)]"
          />
        ))}

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8 w-full">
        <div className="grid grid-cols-1 items-center gap-14 lg:grid-cols-12 lg:gap-10">
          {/* Left Editorial Column */}
          <div className="lg:col-span-6 text-left">
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.55, ease: easeEditorial }}
              className="mb-6 inline-flex items-center gap-2 rounded-full border border-[#8B5CF6]/35 bg-[#111A35]/80 px-4 py-1.5 text-xs font-medium text-[#C4B5FD] backdrop-blur-md"
            >
              <Sparkles className="h-3.5 w-3.5 text-[#38BDF8]" />
              <span>AI-Powered Career Intelligence</span>
            </motion.div>

            <motion.h1
              initial={{ opacity: 0, y: 22 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.7, delay: 0.08, ease: easeEditorial }}
              className="font-display text-4xl font-extrabold tracking-tight text-white sm:text-5xl lg:text-[3.55rem] lg:leading-[1.1]"
            >
              Your Resume. Your Potential.{' '}
              <span className="block mt-1.5 text-gradient-brand">
                Your Next Career.
              </span>
            </motion.h1>

            <motion.p
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.18, ease: easeEditorial }}
              className="mt-6 max-w-xl text-base leading-relaxed text-slate-300 sm:text-lg"
            >
              Analyze your resume, discover your strengths, and find the right career path with AI.
            </motion.p>

            {/* Primary & Secondary CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.65, delay: 0.28, ease: easeEditorial }}
              className="mt-9 flex flex-wrap items-center gap-4"
            >
              <motion.button
                type="button"
                onClick={onAnalyzeResume}
                whileHover={{ scale: 1.03, y: -1 }}
                whileTap={buttonTap}
                transition={springSnappy}
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#38BDF8] px-7 py-3.5 text-sm font-semibold text-white shadow-[0_0_32px_-4px_rgba(139,92,246,0.7)] transition-all hover:shadow-[0_0_40px_rgba(56,189,248,0.55)]"
              >
                Analyze My Resume
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>

              <motion.a
                href="#features"
                whileHover={{ scale: 1.02 }}
                whileTap={buttonTap}
                transition={springSnappy}
                className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-6 py-3.5 text-sm font-semibold text-slate-200 backdrop-blur-md transition-colors hover:border-[#C4B5FD]/40 hover:bg-white/10 hover:text-white"
              >
                Explore Features
              </motion.a>
            </motion.div>

            {/* Trust / Technical Pillars */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.65, delay: 0.42 }}
              className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-3 border-t border-white/10 pt-6 text-xs text-slate-400"
            >
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#38BDF8]" />
                <span>PDF &amp; DOCX Support</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#8B5CF6]" />
                <span>Evidence-Grounded AI</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="h-4 w-4 text-[#C4B5FD]" />
                <span>100% In-Memory &amp; Private</span>
              </div>
            </motion.div>
          </div>

          {/* Right Layered Visual Composition */}
          <motion.div
            style={prefersReducedMotion ? undefined : { y: previewY }}
            initial={{ opacity: 0, scale: 0.95, y: 24 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2, ...springSmooth }}
            className="relative lg:col-span-6"
          >
            {/* Ambient Backglow */}
            <div
              aria-hidden="true"
              className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-[#8B5CF6]/20 via-transparent to-[#38BDF8]/20 blur-2xl"
            />

            {/* Main Glass Resume Intelligence Card */}
            <div className="relative rounded-3xl border border-white/15 bg-[#111A35]/85 p-5 sm:p-7 backdrop-blur-2xl shadow-[0_30px_90px_-20px_rgba(0,0,0,0.85)]">
              {/* Top Bar */}
              <div className="flex items-center justify-between border-b border-white/10 pb-4">
                <div className="flex items-center gap-3">
                  <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/20 border border-[#8B5CF6]/40 text-[#C4B5FD]">
                    <FileSearch className="h-5 w-5" />
                  </div>
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-[#38BDF8]">
                      Illustrative UI Preview
                    </p>
                    <p className="text-sm font-semibold text-white">
                      Resume Intelligence Engine
                    </p>
                  </div>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-400/10 border border-emerald-400/30 px-2.5 py-1 text-[11px] font-medium text-emerald-300">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Structured Output
                </span>
              </div>

              {/* Animated Resume Scan Preview */}
              <div className="relative mt-5 overflow-hidden rounded-2xl border border-white/10 bg-[#0B1020]/80 p-4">
                {!prefersReducedMotion && (
                  <motion.div
                    aria-hidden="true"
                    animate={{ y: ['0%', '420%', '0%'] }}
                    transition={{
                      duration: 5.5,
                      repeat: Infinity,
                      ease: 'easeInOut',
                    }}
                    className="pointer-events-none absolute inset-x-0 top-0 h-12 bg-gradient-to-b from-transparent via-[#38BDF8]/15 to-transparent border-b border-[#38BDF8]/40"
                  />
                )}

                <div className="flex items-start justify-between gap-4">
                  <div>
                    <div className="h-3.5 w-36 rounded-full bg-white/85" />
                    <div className="mt-2 h-2.5 w-52 rounded-full bg-slate-400/40" />
                  </div>
                  <div className="rounded-lg border border-[#8B5CF6]/40 bg-[#8B5CF6]/15 px-2.5 py-1 text-[11px] font-semibold text-[#C4B5FD]">
                    Parsed
                  </div>
                </div>

                {/* Extracted Skill Tags */}
                <div className="mt-4">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400 mb-2">
                    Extracted Core Skills
                  </p>
                  <div className="flex flex-wrap gap-2">
                    {previewSkills.map((skill, idx) => (
                      <motion.span
                        key={skill.label}
                        initial={{ opacity: 0, scale: 0.9 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ delay: 0.45 + idx * 0.08 }}
                        className={`rounded-lg px-2.5 py-1 text-xs font-medium border ${
                          skill.tone === 'violet'
                            ? 'border-[#8B5CF6]/40 bg-[#8B5CF6]/15 text-[#C4B5FD]'
                            : skill.tone === 'blue'
                              ? 'border-[#38BDF8]/35 bg-[#38BDF8]/10 text-[#38BDF8]'
                              : 'border-white/15 bg-white/5 text-slate-300'
                        }`}
                      >
                        {skill.label}
                      </motion.span>
                    ))}
                  </div>
                </div>

                {/* Mini Career Match Bars */}
                <div className="mt-5 space-y-2.5">
                  <p className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                    Role Alignment Preview
                  </p>
                  {[
                    { role: 'Backend Developer', score: 91, color: 'from-[#8B5CF6] to-[#38BDF8]' },
                    { role: 'Python Developer', score: 87, color: 'from-[#38BDF8] to-[#818CF8]' },
                    { role: 'Software Engineer', score: 82, color: 'from-[#C4B5FD] to-[#8B5CF6]' },
                  ].map((item, idx) => (
                    <div key={item.role} className="space-y-1">
                      <div className="flex justify-between text-xs">
                        <span className="text-slate-200 font-medium">{item.role}</span>
                        <span className="text-slate-300 font-semibold">{item.score}%</span>
                      </div>
                      <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/10">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${item.score}%` }}
                          transition={{
                            duration: 1,
                            delay: 0.65 + idx * 0.14,
                            ease: easeEditorial,
                          }}
                          className={`h-full rounded-full bg-gradient-to-r ${item.color}`}
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Bottom Mini Status Row */}
              <div className="mt-4 flex items-center justify-between text-xs text-slate-400">
                <span className="flex items-center gap-1.5">
                  <Cpu className="h-3.5 w-3.5 text-[#8B5CF6]" />
                  Gemini Structured Schema
                </span>
                <span>5-Dimension Rubric</span>
              </div>
            </div>

            {/* Floating Analytics Card — Top Right */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [-6, 6, -6] }}
              transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 rounded-2xl border border-white/15 bg-[#111A35]/95 px-4 py-3 backdrop-blur-xl shadow-2xl absolute -top-5 -right-4 lg:-right-6"
            >
              <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-[#8B5CF6] to-[#38BDF8] text-white font-bold text-sm">
                88
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">Resume Score</p>
                <p className="text-xs font-semibold text-white flex items-center gap-1">
                  Strong Foundation
                  <TrendingUp className="h-3.5 w-3.5 text-emerald-400" />
                </p>
              </div>
            </motion.div>

            {/* Floating Skill Gap Card — Bottom Left */}
            <motion.div
              animate={prefersReducedMotion ? undefined : { y: [6, -6, 6] }}
              transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
              className="hidden sm:flex items-center gap-3 rounded-2xl border border-white/15 bg-[#111A35]/95 px-4 py-3 backdrop-blur-xl shadow-2xl absolute -bottom-5 -left-4 lg:-left-6"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#38BDF8]/15 border border-[#38BDF8]/30 text-[#38BDF8]">
                <Compass className="h-4 w-4" />
              </div>
              <div>
                <p className="text-[11px] font-medium text-slate-400">Next Milestone</p>
                <p className="text-xs font-semibold text-white">
                  Add System Design &amp; CI/CD
                </p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
