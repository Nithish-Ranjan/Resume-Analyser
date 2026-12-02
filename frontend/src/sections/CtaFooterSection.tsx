import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, Sparkles } from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import {
  buttonTap,
  fadeUpVariant,
  springSnappy,
  viewportOnce,
} from '../animations/motionPresets';

interface CtaFooterSectionProps {
  onStartAnalysis: () => void;
}

export const CtaFooterSection: React.FC<CtaFooterSectionProps> = ({
  onStartAnalysis,
}) => {
  return (
    <>
      {/* Final CTA Section */}
      <section className="relative overflow-hidden bg-[#0E152B] py-20 sm:py-24 border-t border-white/10">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              'radial-gradient(ellipse 65% 55% at 50% 50%, rgba(139, 92, 246, 0.22), transparent 72%)',
          }}
        />
        <div className="relative z-10 mx-auto max-w-4xl px-4 text-center sm:px-6 lg:px-8">
          <motion.div
            variants={fadeUpVariant}
            initial="hidden"
            whileInView="visible"
            viewport={viewportOnce}
            className="rounded-3xl border border-white/15 bg-[#111A35]/80 px-6 py-12 sm:px-12 backdrop-blur-2xl shadow-[0_25px_80px_-20px_rgba(139,92,246,0.35)]"
          >
            <div className="mx-auto mb-4 inline-flex items-center gap-2 rounded-full border border-[#38BDF8]/30 bg-[#38BDF8]/10 px-3.5 py-1 text-xs font-medium text-[#38BDF8]">
              <Sparkles className="h-3.5 w-3.5" />
              <span>Get Started in Seconds</span>
            </div>

            <h2 className="font-display text-3xl font-extrabold tracking-tight text-white sm:text-4xl lg:text-5xl">
              Ready to Discover Your Career Potential?
            </h2>

            <p className="mx-auto mt-3 max-w-xl text-base text-slate-300">
              Start with your resume. Take the next step with confidence.
            </p>

            <div className="mt-8 flex justify-center">
              <motion.button
                type="button"
                onClick={onStartAnalysis}
                whileHover={{ scale: 1.03, y: -2 }}
                whileTap={buttonTap}
                transition={springSnappy}
                className="group inline-flex items-center gap-2.5 rounded-full bg-gradient-to-r from-[#8B5CF6] via-[#7C3AED] to-[#38BDF8] px-8 py-3.5 text-sm font-semibold text-white shadow-[0_0_36px_-4px_rgba(139,92,246,0.75)]"
              >
                Analyze My Resume
                <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
              </motion.button>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-white/10 bg-[#070B16] py-10 text-slate-400">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col items-center justify-between gap-6 md:flex-row">
            {/* Brand & Brief Tagline */}
            <div className="flex flex-col items-center md:items-start text-center md:text-left">
              <BrandLogo theme="dark" />
              <p className="mt-2 text-xs text-slate-400 max-w-sm">
                AI-powered resume analysis, skill-gap diagnostics, and tailored learning paths.
              </p>
            </div>

            {/* Essential Navigation Links */}
            <nav className="flex flex-wrap items-center justify-center gap-6 text-sm" aria-label="Footer">
              <a href="#home" className="hover:text-white transition-colors">
                Home
              </a>
              <a href="#features" className="hover:text-white transition-colors">
                Features
              </a>
              <a href="#how-it-works" className="hover:text-white transition-colors">
                How It Works
              </a>
              <a href="#about" className="hover:text-white transition-colors">
                Why Us
              </a>
              <button
                type="button"
                onClick={onStartAnalysis}
                className="text-[#C4B5FD] hover:text-white font-medium transition-colors"
              >
                Analyze Resume
              </button>
            </nav>
          </div>

          <div className="mt-8 flex flex-col items-center justify-between gap-3 border-t border-white/10 pt-6 text-xs text-slate-500 sm:flex-row">
            <p>© {new Date().getFullYear()} CareerLens AI. All rights reserved.</p>
            <p className="text-slate-400">
              Privacy-First: In-memory processing, zero permanent document storage.
            </p>
          </div>
        </div>
      </footer>
    </>
  );
};
