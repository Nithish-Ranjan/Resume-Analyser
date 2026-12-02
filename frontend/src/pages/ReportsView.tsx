import React, { useState } from 'react';
import { motion } from 'motion/react';
import {
  AlertCircle,
  CheckCircle2,
  FileDown,
  FileText,
  Loader2,
} from 'lucide-react';
import { downloadCareerReportPdf, extractApiError } from '../services/api';
import type { ResumeAnalysisResult, SessionHistoryItem } from '../types/analysis';
import { EmptyAnalysisState } from '../components/EmptyAnalysisState';
import { buttonTap, fadeUpVariant, springSnappy } from '../animations/motionPresets';

interface ReportsViewProps {
  analysis: ResumeAnalysisResult | null;
  history: SessionHistoryItem[];
  onGoToAnalyzer: () => void;
}

export const ReportsView: React.FC<ReportsViewProps> = ({
  analysis,
  history,
  onGoToAnalyzer,
}) => {
  const [downloadingId, setDownloadingId] = useState<string | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [downloadedSuccess, setDownloadedSuccess] = useState<string | null>(null);

  if (!analysis) {
    return (
      <EmptyAnalysisState
        title="No Career Reports Ready"
        description="Run a resume analysis first to generate and download a formatted CareerLens AI PDF report via ReportLab."
        onGoToAnalyzer={onGoToAnalyzer}
      />
    );
  }

  const handleExport = async (target: ResumeAnalysisResult) => {
    setErrorMsg(null);
    setDownloadedSuccess(null);
    setDownloadingId(target.analysis_id);
    try {
      const blob = await downloadCareerReportPdf(target);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName =
        target.profile.candidate.name
          .replace(/[^a-zA-Z0-9_-]+/g, '_')
          .replace(/^_|_$/g, '') || 'Candidate';
      const filename = `CareerLens_Report_${safeName}.pdf`;
      a.download = filename;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      setDownloadedSuccess(filename);
    } catch (err) {
      setErrorMsg(extractApiError(err).message);
    } finally {
      setDownloadingId(null);
    }
  };

  return (
    <div className="space-y-7">
      <div>
        <h1 className="font-display text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
          Downloadable Career Reports
        </h1>
        <p className="mt-1 text-sm text-slate-600">
          Generate clean, multi-section PDF career reports built server-side
          with ReportLab.
        </p>
      </div>

      {errorMsg && (
        <div className="flex items-start gap-2.5 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-xs text-rose-800">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{errorMsg}</span>
        </div>
      )}

      {downloadedSuccess && (
        <div className="flex items-center gap-2.5 rounded-2xl border border-emerald-200 bg-emerald-50 p-4 text-xs text-emerald-800">
          <CheckCircle2 className="h-4 w-4 shrink-0" />
          <span>
            Downloaded <span className="font-semibold">{downloadedSuccess}</span>{' '}
            successfully.
          </span>
        </div>
      )}

      {/* Featured Active Report Card */}
      <motion.div
        variants={fadeUpVariant}
        initial="hidden"
        animate="visible"
        className="rounded-3xl border border-slate-200 bg-white p-6 sm:p-8 shadow-card"
      >
        <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div>
            <span className="rounded-full bg-[#8B5CF6]/10 px-3 py-1 text-xs font-semibold text-[#8B5CF6]">
              Active Report Ready
            </span>
            <h2 className="mt-3 font-display text-xl font-bold text-[#0B1020]">
              CareerLens AI Report — {analysis.profile.candidate.name}
            </h2>
            <p className="mt-1 text-sm text-slate-600">
              Includes candidate summary, {analysis.evaluation.overall_score}/100
              score breakdown, extracted skills, 5 career recommendations, skill
              gap table, and {analysis.learning_roadmap.length}-step roadmap.
            </p>
          </div>

          <motion.button
            type="button"
            onClick={() => handleExport(analysis)}
            disabled={downloadingId === analysis.analysis_id}
            whileHover={{ scale: 1.02 }}
            whileTap={buttonTap}
            transition={springSnappy}
            className="inline-flex shrink-0 items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-6 py-3.5 text-sm font-semibold text-white shadow-glow disabled:opacity-50"
          >
            {downloadingId === analysis.analysis_id ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              <FileDown className="h-4 w-4" />
            )}
            Download PDF Report
          </motion.button>
        </div>

        {/* Report Section Checklist */}
        <div className="mt-6 grid grid-cols-1 gap-3 border-t border-slate-100 pt-5 sm:grid-cols-3 text-xs text-slate-600">
          {[
            'Candidate Summary & Score',
            '5-Dimension Rubric Table',
            'Extracted Technical & Soft Skills',
            '5 Career Recommendations',
            'Prioritized Skill Gap Matrix',
            'Personalized Learning Roadmap',
          ].map((item) => (
            <div key={item} className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-emerald-600 shrink-0" />
              <span>{item}</span>
            </div>
          ))}
        </div>
      </motion.div>

      {/* Session Reports Table */}
      {history.length > 0 && (
        <div className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card">
          <h3 className="font-display text-base font-bold text-[#0B1020] mb-4">
            Session Reports
          </h3>
          <div className="divide-y divide-slate-100">
            {history.map((item) => (
              <div
                key={item.analysis_id}
                className="flex flex-col justify-between gap-3 py-3 sm:flex-row sm:items-center"
              >
                <div className="flex items-center gap-3">
                  <FileText className="h-5 w-5 text-[#8B5CF6]" />
                  <div>
                    <p className="text-sm font-semibold text-[#0B1020]">
                      {item.file_name}
                    </p>
                    <p className="text-xs text-slate-500">
                      Score {item.overall_score}/100 · Top match: {item.top_role}
                    </p>
                  </div>
                </div>
                <button
                  type="button"
                  onClick={() => handleExport(item.result)}
                  disabled={downloadingId === item.analysis_id}
                  className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 px-3.5 py-2 text-xs font-semibold text-[#0B1020] hover:bg-slate-50 disabled:opacity-50"
                >
                  {downloadingId === item.analysis_id ? (
                    <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  ) : (
                    <FileDown className="h-3.5 w-3.5" />
                  )}
                  Export PDF
                </button>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
