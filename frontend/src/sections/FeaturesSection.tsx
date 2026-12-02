import React from 'react';
import { motion } from 'motion/react';
import {
  BriefcaseBusiness,
  FileCheck2,
  FileDown,
  FileSearch,
  GitBranch,
  Map,
} from 'lucide-react';
import {
  cardHoverLift,
  fadeUpVariant,
  staggerContainer,
  viewportOnce,
} from '../animations/motionPresets';

const features = [
  {
    icon: FileSearch,
    title: 'AI Resume Analysis',
    description: 'Understand your resume better with deep, automated insights.',
    accent: 'from-[#8B5CF6]/25 to-[#38BDF8]/10',
    iconColor: 'text-[#C4B5FD]',
  },
  {
    icon: FileCheck2,
    title: 'Resume Scoring',
    description: 'See your strengths and weaknesses across clear dimensions.',
    accent: 'from-[#38BDF8]/25 to-[#8B5CF6]/10',
    iconColor: 'text-[#38BDF8]',
  },
  {
    icon: BriefcaseBusiness,
    title: 'Career Matches',
    description: 'Discover suitable career roles tailored to your experience.',
    accent: 'from-[#8B5CF6]/25 to-indigo-500/10',
    iconColor: 'text-[#C4B5FD]',
  },
  {
    icon: GitBranch,
    title: 'Skill Gap Analysis',
    description: 'Find skills you need to improve for your target positions.',
    accent: 'from-cyan-500/20 to-[#38BDF8]/10',
    iconColor: 'text-[#38BDF8]',
  },
  {
    icon: Map,
    title: 'Learning Roadmap',
    description: 'Get a personalized learning path with practical milestones.',
    accent: 'from-[#8B5CF6]/25 to-purple-500/10',
    iconColor: 'text-[#C4B5FD]',
  },
  {
    icon: FileDown,
    title: 'PDF Reports',
    description: 'Download your analysis in an executive, shareable PDF format.',
    accent: 'from-[#38BDF8]/25 to-emerald-500/10',
    iconColor: 'text-[#38BDF8]',
  },
];

export const FeaturesSection: React.FC = () => {
  return (
    <section
      id="features"
      className="relative overflow-hidden bg-[#0B1020] py-20 sm:py-24"
    >
      {/* Subtle Ambient Accent */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 h-[540px] w-[760px] rounded-full bg-[#8B5CF6]/10 blur-[140px]"
      />

      <div className="relative z-10 mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-[#8B5CF6]/35 bg-[#8B5CF6]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#C4B5FD]">
            Features
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-[2.65rem]">
            Everything you need for career clarity
          </h2>
          <p className="mt-3 text-base text-slate-300">
            Intelligent tools designed to help you understand your resume and take the next step with confidence.
          </p>
        </motion.div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mt-14 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {features.map((feature) => {
            const Icon = feature.icon;
            return (
              <motion.article
                key={feature.title}
                variants={fadeUpVariant}
                whileHover={cardHoverLift}
                className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-white/10 bg-[#111A35]/75 p-7 backdrop-blur-xl transition-colors hover:border-[#8B5CF6]/50"
              >
                {/* Hover top gradient shimmer */}
                <div
                  aria-hidden="true"
                  className={`pointer-events-none absolute inset-0 bg-gradient-to-br ${feature.accent} opacity-0 transition-opacity duration-300 group-hover:opacity-100`}
                />

                <div className="relative z-10">
                  <div
                    className={`flex h-12 w-12 items-center justify-center rounded-2xl border border-white/15 bg-[#0B1020]/90 ${feature.iconColor} shadow-inner transition-transform duration-300 group-hover:scale-105`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>

                  <h3 className="mt-5 font-display text-lg font-bold text-white">
                    {feature.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {feature.description}
                  </p>
                </div>
              </motion.article>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
};
