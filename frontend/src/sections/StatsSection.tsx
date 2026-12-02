import React from 'react';
import { motion } from 'motion/react';
import { BrainCircuit, Compass, Layers, Sparkles } from 'lucide-react';
import { useAnimatedCounter } from '../hooks/useAnimatedCounter';
import {
  fadeUpVariant,
  staggerContainer,
  viewportOnce,
} from '../animations/motionPresets';

interface CapabilityStatProps {
  icon: React.ReactNode;
  target: number;
  suffix: string;
  label: string;
  description: string;
}

const CapabilityStatCard: React.FC<CapabilityStatProps> = ({
  icon,
  target,
  suffix,
  label,
  description,
}) => {
  const { ref, value } = useAnimatedCounter(target, 1200);

  return (
    <motion.div
      ref={ref}
      variants={fadeUpVariant}
      className="group relative rounded-2xl border border-white/10 bg-[#111A35]/60 p-6 backdrop-blur-md transition-colors hover:border-[#8B5CF6]/40"
    >
      <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-[#8B5CF6]/15 border border-[#8B5CF6]/30 text-[#C4B5FD] mb-4">
        {icon}
      </div>
      <div className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-white">
        {value}
        <span className="text-[#38BDF8]">{suffix}</span>
      </div>
      <h3 className="mt-2 text-sm font-semibold text-white">{label}</h3>
      <p className="mt-1 text-xs leading-relaxed text-slate-400">
        {description}
      </p>
    </motion.div>
  );
};

export const StatsSection: React.FC = () => {
  const capabilities: CapabilityStatProps[] = [
    {
      icon: <BrainCircuit className="h-5 w-5" />,
      target: 100,
      suffix: '-pt',
      label: 'Multi-Dimension Scoring',
      description: 'Scores skills, projects, education, completeness, and clarity.',
    },
    {
      icon: <Compass className="h-5 w-5" />,
      target: 5,
      suffix: ' Roles',
      label: 'Career Matches',
      description: 'Tailored tech roles ranked by alignment with your resume.',
    },
    {
      icon: <Layers className="h-5 w-5" />,
      target: 3,
      suffix: '-Way',
      label: 'Skill Gap Breakdown',
      description: 'Categorizes existing strengths, gaps, and missing skills.',
    },
    {
      icon: <Sparkles className="h-5 w-5" />,
      target: 4,
      suffix: '-Step',
      label: 'Learning Roadmap',
      description: 'Actionable upskilling steps with hands-on practice projects.',
    },
  ];

  return (
    <section className="relative border-y border-white/10 bg-[#0B1020] py-14 sm:py-16">
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <div className="mb-8 text-center sm:text-left">
          <p className="text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
            Platform Highlights
          </p>
          <h2 className="mt-1 font-display text-2xl font-bold text-white sm:text-3xl">
            Clear, actionable career intelligence
          </h2>
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4"
        >
          {capabilities.map((cap) => (
            <CapabilityStatCard key={cap.label} {...cap} />
          ))}
        </motion.div>
      </div>
    </section>
  );
};
