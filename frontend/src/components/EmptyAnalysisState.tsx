import React from 'react';
import { motion } from 'motion/react';
import { ArrowRight, UploadCloud } from 'lucide-react';
import { buttonTap, fadeUpVariant, springSnappy } from '../animations/motionPresets';

interface EmptyAnalysisStateProps {
  title: string;
  description: string;
  onGoToAnalyzer: () => void;
}

export const EmptyAnalysisState: React.FC<EmptyAnalysisStateProps> = ({
  title,
  description,
  onGoToAnalyzer,
}) => {
  return (
    <motion.div
      variants={fadeUpVariant}
      initial="hidden"
      animate="visible"
      className="flex flex-col items-center justify-center rounded-3xl border border-dashed border-slate-300 bg-white p-10 text-center shadow-card"
    >
      <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
        <UploadCloud className="h-7 w-7" />
      </div>
      <h3 className="mt-5 font-display text-xl font-bold text-[#0B1020]">
        {title}
      </h3>
      <p className="mt-2 max-w-md text-sm leading-relaxed text-slate-600">
        {description}
      </p>
      <motion.button
        type="button"
        onClick={onGoToAnalyzer}
        whileHover={{ scale: 1.02 }}
        whileTap={buttonTap}
        transition={springSnappy}
        className="mt-6 inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-6 py-3 text-sm font-semibold text-white shadow-glow"
      >
        Go to Resume Analyzer
        <ArrowRight className="h-4 w-4" />
      </motion.button>
    </motion.div>
  );
};
