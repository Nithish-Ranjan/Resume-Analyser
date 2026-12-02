import React from 'react';
import { motion } from 'motion/react';
import { Compass, Cpu, GraduationCap, UploadCloud } from 'lucide-react';
import {
  easeEditorial,
  fadeUpVariant,
  staggerContainer,
  viewportOnce,
} from '../animations/motionPresets';

const steps = [
  {
    number: '01',
    title: 'Upload Your Resume',
    description: 'Add your PDF or DOCX resume to get started in seconds.',
    icon: UploadCloud,
  },
  {
    number: '02',
    title: 'AI Analyzes Your Profile',
    description: 'AI extracts your skills, projects, and core strengths.',
    icon: Cpu,
  },
  {
    number: '03',
    title: 'Explore Career Matches',
    description: 'Discover tailored tech roles matched to your experience.',
    icon: Compass,
  },
  {
    number: '04',
    title: 'Get Your Learning Roadmap',
    description: 'Follow a step-by-step path to close gaps and reach your goals.',
    icon: GraduationCap,
  },
];

export const HowItWorksSection: React.FC = () => {
  return (
    <section
      id="how-it-works"
      className="relative overflow-hidden bg-[#0E152B] py-20 sm:py-24 border-t border-white/10"
    >
      <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        <motion.div
          variants={fadeUpVariant}
          initial="hidden"
          whileInView="visible"
          viewport={viewportOnce}
          className="mx-auto max-w-2xl text-center"
        >
          <span className="inline-flex items-center rounded-full border border-[#38BDF8]/35 bg-[#38BDF8]/10 px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-[#38BDF8]">
            How It Works
          </span>
          <h2 className="mt-4 font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl">
            Four simple steps to your next career
          </h2>
          <p className="mt-3 text-base text-slate-300">
            A fast, seamless workflow from document upload to actionable guidance.
          </p>
        </motion.div>

        <div className="relative mt-14">
          {/* Desktop Animated Connecting Line */}
          <div
            aria-hidden="true"
            className="hidden lg:block absolute top-11 left-[12%] right-[12%] h-[2px] bg-white/10 overflow-hidden"
          >
            <motion.div
              initial={{ scaleX: 0 }}
              whileInView={{ scaleX: 1 }}
              viewport={viewportOnce}
              transition={{ duration: 1.15, ease: easeEditorial }}
              style={{ transformOrigin: 'left center' }}
              className="h-full w-full bg-gradient-to-r from-[#8B5CF6] via-[#C4B5FD] to-[#38BDF8]"
            />
          </div>

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4"
          >
            {steps.map((step) => {
              const Icon = step.icon;
              return (
                <motion.div
                  key={step.number}
                  variants={fadeUpVariant}
                  className="relative flex flex-col items-start rounded-3xl border border-white/10 bg-[#111A35]/75 p-6 backdrop-blur-xl lg:items-center lg:text-center"
                >
                  <div className="relative z-10 flex h-14 w-14 items-center justify-center rounded-2xl border border-[#8B5CF6]/45 bg-[#0B1020] text-[#C4B5FD] shadow-glow">
                    <Icon className="h-6 w-6" />
                    <span className="absolute -top-2.5 -right-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8] px-2 py-0.5 font-mono text-[10px] font-bold text-white">
                      {step.number}
                    </span>
                  </div>

                  <h3 className="mt-5 font-display text-base font-bold text-white">
                    {step.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-300">
                    {step.description}
                  </p>
                </motion.div>
              );
            })}
          </motion.div>
        </div>
      </div>
    </section>
  );
};
