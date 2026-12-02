import React, { useRef, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  AlertCircle,
  ArrowRight,
  Check,
  CheckCircle2,
  Copy,
  FileCheck2,
  FileDown,
  FileText,
  Info,
  Loader2,
  Sparkles,
  UploadCloud,
  X,
} from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  analyzeResumeFile,
  downloadCareerReportPdf,
  extractApiError,
  extractResumeText,
} from '../services/api';
import type {
  DashboardTab,
  ExtractResumeResponse,
  ResumeAnalysisResult,
} from '../types/analysis';
import { CircularScoreRing } from '../components/CircularScoreRing';
import {
  buttonTap,
  easeEditorial,
  fadeUpVariant,
  springSnappy,
  staggerFast,
} from '../animations/motionPresets';

interface AnalyzerViewProps {
  currentAnalysis: ResumeAnalysisResult | null;
  maxFileSizeMb: number;
  onAnalysisComplete: (result: ResumeAnalysisResult) => void;
  onNavigate: (tab: DashboardTab) => void;
}

const CHART_COLORS = ['#8B5CF6', '#38BDF8', '#6366F1', '#14B8A6', '#A855F7', '#0EA5E9'];

const ANALYSIS_STAGES = [
  'Verifying document structure & text layer...',
  'Extracting technical skills, experience & education with Gemini...',
  'Evaluating 5 core resume scoring dimensions...',
  'Generating personalized career matches & learning roadmap...',
];

const FEATURE_PILLS = [
  {
    icon: FileText,
    title: 'PDF & DOCX Support',
    desc: 'Upload resume in either format',
  },
  {
    icon: UploadCloud,
    title: 'Drag & Drop',
    desc: 'Upload files easily & instantly',
  },
  {
    icon: FileCheck2,
    title: 'Text Preview',
    desc: 'Inspect extracted text first',
  },
  {
    icon: Sparkles,
    title: 'AI Analysis',
    desc: 'Insights powered by Gemini',
  },
];

type AnalysisStatus = 'ready' | 'processing' | 'completed' | 'failed';

export const AnalyzerView: React.FC<AnalyzerViewProps> = ({
  currentAnalysis,
  maxFileSizeMb,
  onAnalysisComplete,
  onNavigate,
}) => {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [extracting, setExtracting] = useState(false);
  const [extractedPreview, setExtractedPreview] =
    useState<ExtractResumeResponse | null>(null);
  const [analyzing, setAnalyzing] = useState(false);
  const [stageIndex, setStageIndex] = useState(0);
  const [errorMsg, setErrorMsg] = useState<{ message: string; code?: string } | null>(
    null
  );
  const [downloadingPdf, setDownloadingPdf] = useState(false);
  const [copiedText, setCopiedText] = useState(false);

  // Compute clear analysis status: Ready, Processing, Completed, or Failed
  const getStatus = (): {
    status: AnalysisStatus;
    label: string;
    badgeClass: string;
    icon: React.ReactNode;
  } => {
    if (errorMsg) {
      return {
        status: 'failed',
        label: 'Failed',
        badgeClass: 'bg-rose-50 text-rose-700 border-rose-200',
        icon: <AlertCircle className="h-3.5 w-3.5 text-rose-600" />,
      };
    }
    if (analyzing || extracting) {
      return {
        status: 'processing',
        label: 'Processing',
        badgeClass: 'bg-amber-50 text-amber-700 border-amber-200',
        icon: <Loader2 className="h-3.5 w-3.5 animate-spin text-amber-600" />,
      };
    }
    if (currentAnalysis) {
      return {
        status: 'completed',
        label: 'Completed',
        badgeClass: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        icon: <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" />,
      };
    }
    return {
      status: 'ready',
      label: 'Ready',
      badgeClass: 'bg-slate-50 text-slate-700 border-slate-200',
      icon: <Sparkles className="h-3.5 w-3.5 text-[#8B5CF6]" />,
    };
  };

  const currentStatus = getStatus();

  const validateClientFile = (file: File): string | null => {
    const lower = file.name.toLowerCase();
    if (!lower.endsWith('.pdf') && !lower.endsWith('.docx')) {
      return 'Invalid file type. Please upload a PDF (.pdf) or Word (.docx) resume.';
    }
    if (file.size === 0) {
      return 'The selected file is empty.';
    }
    if (file.size > maxFileSizeMb * 1024 * 1024) {
      return `File size (${(file.size / (1024 * 1024)).toFixed(2)} MB) exceeds the ${maxFileSizeMb} MB limit.`;
    }
    return null;
  };

  const handleFileSelection = async (file: File) => {
    setErrorMsg(null);
    setExtractedPreview(null);
    setUploadProgress(0);

    const validationError = validateClientFile(file);
    if (validationError) {
      setSelectedFile(null);
      setErrorMsg({ message: validationError, code: 'CLIENT_VALIDATION' });
      return;
    }

    setSelectedFile(file);
    setExtracting(true);
    try {
      const preview = await extractResumeText(file, (pct) => setUploadProgress(pct));
      setExtractedPreview(preview);
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg({ message: parsed.message, code: parsed.code });
    } finally {
      setExtracting(false);
    }
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      void handleFileSelection(file);
    }
  };

  const handleAnalyze = async () => {
    if (!selectedFile) return;
    setErrorMsg(null);
    setAnalyzing(true);
    setStageIndex(0);
    setUploadProgress(0);

    const interval = window.setInterval(() => {
      setStageIndex((prev) =>
        prev < ANALYSIS_STAGES.length - 1 ? prev + 1 : prev
      );
    }, 2400);

    try {
      const result = await analyzeResumeFile(selectedFile, (pct) =>
        setUploadProgress(pct)
      );
      onAnalysisComplete(result);
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg({ message: parsed.message, code: parsed.code });
    } finally {
      window.clearInterval(interval);
      setAnalyzing(false);
    }
  };

  const handleDownloadPdf = async () => {
    if (!currentAnalysis) return;
    setDownloadingPdf(true);
    try {
      const blob = await downloadCareerReportPdf(currentAnalysis);
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      const safeName =
        currentAnalysis.profile.candidate.name
          .replace(/[^a-zA-Z0-9_-]+/g, '_')
          .replace(/^_|_$/g, '') || 'Candidate';
      a.download = `CareerLens_Report_${safeName}.pdf`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
    } catch (err) {
      const parsed = extractApiError(err);
      setErrorMsg({ message: parsed.message, code: parsed.code });
    } finally {
      setDownloadingPdf(false);
    }
  };

  const handleCopyText = async () => {
    if (!extractedPreview?.extracted_text) return;
    try {
      await navigator.clipboard.writeText(extractedPreview.extracted_text);
      setCopiedText(true);
      setTimeout(() => setCopiedText(false), 2000);
    } catch {
      // ignore
    }
  };

  const resetSelection = () => {
    setSelectedFile(null);
    setExtractedPreview(null);
    setUploadProgress(0);
    setErrorMsg(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  return (
    <div className="space-y-6">
      {/* Header with Title, Tagline, Description and Clear Status Badge */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2.5">
            <h1 className="font-display text-2xl font-extrabold text-[#0B1020] sm:text-3xl">
              Resume Analyzer
            </h1>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-semibold ${currentStatus.badgeClass}`}
            >
              {currentStatus.icon}
              Status: {currentStatus.label}
            </span>
          </div>
          <p className="mt-1 text-sm font-bold text-[#8B5CF6]">
            Upload. Analyze. Improve.
          </p>
          <p className="mt-0.5 text-xs text-slate-600 sm:text-sm">
            Upload your resume and get AI-powered insights into your skills, strengths, and career opportunities.
          </p>
        </div>
      </div>

      {/* Feature Highlights Bar */}
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
        {FEATURE_PILLS.map((feat) => {
          const Icon = feat.icon;
          return (
            <div
              key={feat.title}
              className="flex items-center gap-2.5 rounded-2xl border border-slate-200/80 bg-white p-3 shadow-sm"
            >
              <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
                <Icon className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <p className="truncate text-xs font-bold text-[#0B1020]">{feat.title}</p>
                <p className="truncate text-[11px] text-slate-500">{feat.desc}</p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload & Preview Grid */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        {/* Dropzone Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card lg:col-span-6">
          <div>
            <div
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={() => setIsDragging(false)}
              onDrop={handleDrop}
              onClick={() => fileInputRef.current?.click()}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              className={`relative flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-8 text-center transition-all ${
                isDragging
                  ? 'border-[#8B5CF6] bg-[#8B5CF6]/5'
                  : 'border-slate-300 bg-[#F8F9FC] hover:border-[#8B5CF6]/60 hover:bg-[#8B5CF6]/[0.03]'
              }`}
            >
              <input
                ref={fileInputRef}
                type="file"
                accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
                className="hidden"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) void handleFileSelection(file);
                }}
              />

              <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-gradient-to-br from-[#8B5CF6]/15 to-[#38BDF8]/15 text-[#8B5CF6]">
                <UploadCloud className="h-6 w-6" />
              </div>

              <p className="mt-3 text-sm font-bold text-[#0B1020]">
                Drag &amp; drop your resume here, or browse files
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Supported: <span className="font-semibold text-slate-700">PDF</span> or{' '}
                <span className="font-semibold text-slate-700">DOCX</span> (max {maxFileSizeMb} MB)
              </p>
            </div>

            {/* Selected File Card */}
            {selectedFile && (
              <div className="mt-4 rounded-2xl border border-slate-200 bg-[#F8F9FC] p-4">
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[#8B5CF6]/10 text-[#8B5CF6]">
                      <FileText className="h-5 w-5" />
                    </div>
                    <div className="min-w-0">
                      <p className="truncate text-sm font-semibold text-[#0B1020]">
                        {selectedFile.name}
                      </p>
                      <p className="text-xs text-slate-500">
                        {(selectedFile.size / 1024).toFixed(1)} KB
                        {extractedPreview
                          ? ` · ${extractedPreview.word_count} words extracted`
                          : ''}
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={resetSelection}
                    disabled={analyzing || extracting}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-200/70 hover:text-slate-700 disabled:opacity-40"
                    aria-label="Remove selected file"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                {(extracting || analyzing || uploadProgress > 0) && (
                  <div className="mt-3">
                    <div className="flex justify-between text-[11px] font-medium text-slate-500 mb-1">
                      <span>
                        {extracting
                          ? 'Uploading & extracting text...'
                          : analyzing
                            ? 'Analyzing with Gemini AI...'
                            : 'Upload complete'}
                      </span>
                      <span>{uploadProgress}%</span>
                    </div>
                    <div className="h-1.5 w-full overflow-hidden rounded-full bg-slate-200">
                      <motion.div
                        initial={{ width: 0 }}
                        animate={{ width: `${uploadProgress}%` }}
                        className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]"
                      />
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Error Message */}
            <AnimatePresence>
              {errorMsg && (
                <motion.div
                  initial={{ opacity: 0, y: -6 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -6 }}
                  className="mt-4 flex items-start gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-900"
                >
                  <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-rose-600" />
                  <div className="text-xs leading-relaxed">
                    <p className="font-bold">
                      {errorMsg.code === 'SCANNED_PDF_UNSUPPORTED'
                        ? 'Scanned PDF Detected (OCR Not Supported)'
                        : errorMsg.code === 'MISSING_GEMINI_API_KEY'
                          ? 'Gemini API Key Required'
                          : 'Unable to Process Resume'}
                    </p>
                    <p className="mt-1">{errorMsg.message}</p>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </div>

          <div className="mt-5 space-y-3">
            {/* Analysis Progress Indicator */}
            {analyzing && (
              <motion.div
                initial={{ opacity: 0, y: 4 }}
                animate={{ opacity: 1, y: 0 }}
                className="rounded-2xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/5 p-3.5 text-xs text-[#111A35]"
              >
                <div className="flex items-center justify-between font-semibold text-[#8B5CF6]">
                  <span>Processing Stage {stageIndex + 1} of {ANALYSIS_STAGES.length}</span>
                  <span className="text-[11px] font-bold text-slate-500">
                    {Math.round(((stageIndex + 1) / ANALYSIS_STAGES.length) * 100)}%
                  </span>
                </div>
                <p className="mt-1 text-slate-600 font-medium">
                  {ANALYSIS_STAGES[stageIndex]}
                </p>
                <div className="mt-2 h-1 w-full overflow-hidden rounded-full bg-slate-200">
                  <motion.div
                    animate={{
                      width: `${((stageIndex + 1) / ANALYSIS_STAGES.length) * 100}%`,
                    }}
                    transition={{ duration: 0.4 }}
                    className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]"
                  />
                </div>
              </motion.div>
            )}

            {/* Primary Action Button */}
            <motion.button
              type="button"
              onClick={handleAnalyze}
              disabled={!extractedPreview || analyzing || extracting}
              whileHover={
                extractedPreview && !analyzing ? { scale: 1.01 } : undefined
              }
              whileTap={buttonTap}
              transition={springSnappy}
              className="inline-flex w-full items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-6 py-3.5 text-sm font-semibold text-white shadow-glow transition-opacity disabled:cursor-not-allowed disabled:opacity-45"
            >
              {analyzing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Analyzing with Gemini AI...
                </>
              ) : (
                <>
                  <Sparkles className="h-4 w-4" />
                  Analyze Resume
                </>
              )}
            </motion.button>
          </div>
        </div>

        {/* Extracted Text Preview Card */}
        <div className="flex flex-col justify-between rounded-3xl border border-slate-200/90 bg-white p-6 shadow-card lg:col-span-6">
          <div>
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <FileCheck2 className="h-4 w-4 text-[#38BDF8]" />
                <h2 className="font-display text-base font-bold text-[#0B1020]">
                  Text Preview
                </h2>
              </div>
              <div className="flex items-center gap-2">
                {extractedPreview && (
                  <>
                    <button
                      type="button"
                      onClick={handleCopyText}
                      className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-100 transition-colors"
                      title="Copy extracted text"
                    >
                      {copiedText ? (
                        <>
                          <Check className="h-3 w-3 text-emerald-600" />
                          <span className="text-emerald-600">Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3 text-slate-500" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                    <span className="rounded-full bg-emerald-50 border border-emerald-200 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-700">
                      {extractedPreview.file_type.toUpperCase()} ·{' '}
                      {extractedPreview.character_count} chars
                    </span>
                  </>
                )}
              </div>
            </div>

            {extracting ? (
              <div className="flex flex-col items-center justify-center py-16 text-slate-500">
                <Loader2 className="h-7 w-7 animate-spin text-[#8B5CF6]" />
                <p className="mt-3 text-xs font-medium">
                  Extracting readable text from document...
                </p>
              </div>
            ) : extractedPreview ? (
              <pre className="mt-4 max-h-[300px] overflow-y-auto whitespace-pre-wrap rounded-2xl border border-slate-200 bg-[#F8F9FC] p-4 font-mono text-xs leading-relaxed text-slate-700">
                {extractedPreview.extracted_text}
              </pre>
            ) : (
              <div className="flex flex-col items-center justify-center py-16 text-center text-slate-400">
                <FileText className="h-9 w-9 text-slate-300" />
                <p className="mt-2.5 max-w-xs text-xs leading-relaxed text-slate-500">
                  Upload your resume on the left to inspect extracted text here before starting AI analysis.
                </p>
              </div>
            )}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-xs text-slate-500">
            <span>Text extracted locally &amp; verified</span>
            <span>Gemini 3.5 AI Ready</span>
          </div>
        </div>
      </div>

      {/* Analysis Results Section */}
      {currentAnalysis && (
        <motion.section
          key={currentAnalysis.analysis_id}
          variants={staggerFast}
          initial="hidden"
          animate="visible"
          className="space-y-6 pt-2"
        >
          {/* Results Summary Header */}
          <motion.div
            variants={fadeUpVariant}
            className="flex flex-col justify-between gap-4 rounded-3xl border border-slate-200 bg-white p-6 shadow-card sm:flex-row sm:items-center"
          >
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="rounded-full bg-emerald-50 border border-emerald-200 px-3 py-1 text-xs font-semibold text-emerald-700">
                  Analysis Complete
                </span>
                <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-medium text-slate-600">
                  {currentAnalysis.model_used}
                </span>
              </div>
              <h2 className="mt-2 font-display text-2xl font-extrabold text-[#0B1020]">
                {currentAnalysis.profile.candidate.name}
              </h2>
              <p className="text-sm font-medium text-slate-600">
                {currentAnalysis.profile.candidate.headline}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <motion.button
                type="button"
                onClick={handleDownloadPdf}
                disabled={downloadingPdf}
                whileHover={{ scale: 1.02 }}
                whileTap={buttonTap}
                className="inline-flex items-center gap-2 rounded-2xl bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] px-5 py-3 text-xs font-semibold text-white shadow-glow hover:shadow-[0_0_24px_rgba(139,92,246,0.5)] transition-all disabled:opacity-50"
              >
                {downloadingPdf ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <FileDown className="h-4 w-4" />
                )}
                Download PDF Report
              </motion.button>
            </div>
          </motion.div>

          {/* AI Disclaimer */}
          <div className="flex items-start gap-2.5 rounded-2xl border border-sky-200 bg-sky-50/70 px-4 py-3 text-xs text-sky-900">
            <Info className="mt-0.5 h-4 w-4 shrink-0 text-sky-600" />
            <span>{currentAnalysis.disclaimer}</span>
          </div>

          {/* Overall Score & 5-Dimension Breakdown */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <motion.div
              variants={fadeUpVariant}
              className="flex flex-col items-center justify-center rounded-3xl border border-slate-200 bg-white p-6 text-center shadow-card lg:col-span-4"
            >
              <CircularScoreRing
                score={currentAnalysis.evaluation.overall_score}
                size={156}
                strokeWidth={12}
                label="Overall / 100"
              />
              <h3 className="mt-4 font-display text-base font-bold text-[#0B1020]">
                Evaluation Verdict
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-slate-600">
                {currentAnalysis.evaluation.summary_verdict}
              </p>
            </motion.div>

            <motion.div
              variants={fadeUpVariant}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-8"
            >
              <h3 className="font-display text-lg font-bold text-[#0B1020]">
                Resume Breakdown
              </h3>
              <div className="mt-4 space-y-4">
                {currentAnalysis.evaluation.breakdown.map((dim) => {
                  const pct = Math.round((dim.score / dim.max_score) * 100);
                  return (
                    <div key={dim.category}>
                      <div className="flex items-center justify-between text-xs font-semibold">
                        <span className="text-[#0B1020]">{dim.category}</span>
                        <span className="text-[#8B5CF6]">
                          {dim.score} / {dim.max_score}
                        </span>
                      </div>
                      <div className="mt-1.5 h-2 w-full overflow-hidden rounded-full bg-slate-100">
                        <motion.div
                          initial={{ width: 0 }}
                          animate={{ width: `${pct}%` }}
                          transition={{ duration: 0.85, ease: easeEditorial }}
                          className="h-full rounded-full bg-gradient-to-r from-[#8B5CF6] to-[#38BDF8]"
                        />
                      </div>
                      <p className="mt-1 text-xs text-slate-500">
                        {dim.feedback}
                      </p>
                    </div>
                  );
                })}
              </div>
            </motion.div>
          </div>

          {/* Profile Overview & Skill Distribution */}
          <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
            <motion.div
              variants={fadeUpVariant}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-6 space-y-5"
            >
              <div>
                <h3 className="font-display text-lg font-bold text-[#0B1020]">
                  Candidate Profile Overview
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-slate-600">
                  {currentAnalysis.profile.candidate.summary}
                </p>
                <div className="mt-3 flex flex-wrap gap-2 text-xs text-slate-500">
                  {currentAnalysis.profile.candidate.email && (
                    <span className="rounded-lg bg-[#F8F9FC] px-2.5 py-1 border border-slate-200">
                      {currentAnalysis.profile.candidate.email}
                    </span>
                  )}
                  {currentAnalysis.profile.candidate.location && (
                    <span className="rounded-lg bg-[#F8F9FC] px-2.5 py-1 border border-slate-200">
                      {currentAnalysis.profile.candidate.location}
                    </span>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                  Technical Skills
                </h4>
                <div className="flex flex-wrap gap-2">
                  {currentAnalysis.profile.technical_skills.map((skill) => (
                    <span
                      key={skill}
                      className="rounded-xl border border-[#8B5CF6]/25 bg-[#8B5CF6]/10 px-3 py-1 text-xs font-semibold text-[#5B21B6]"
                    >
                      {skill}
                    </span>
                  ))}
                </div>
              </div>

              {currentAnalysis.profile.soft_skills.length > 0 && (
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2">
                    Soft &amp; Professional Skills
                  </h4>
                  <div className="flex flex-wrap gap-2">
                    {currentAnalysis.profile.soft_skills.map((skill) => (
                      <span
                        key={skill}
                        className="rounded-xl border border-sky-200 bg-sky-50 px-3 py-1 text-xs font-medium text-sky-800"
                      >
                        {skill}
                      </span>
                    ))}
                  </div>
                </div>
              )}

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 border-t border-slate-100 pt-4">
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-emerald-700 mb-2">
                    Key Strengths
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {currentAnalysis.evaluation.strengths.map((s, idx) => (
                      <li key={idx} className="flex items-start gap-1.5">
                        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emerald-600" />
                        <span>{s}</span>
                      </li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-wider text-amber-700 mb-2">
                    Areas to Improve
                  </h4>
                  <ul className="space-y-1.5 text-xs text-slate-600">
                    {currentAnalysis.evaluation.improvement_areas.map(
                      (s, idx) => (
                        <li key={idx} className="flex items-start gap-1.5">
                          <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0 text-amber-600" />
                          <span>{s}</span>
                        </li>
                      )
                    )}
                  </ul>
                </div>
              </div>
            </motion.div>

            {/* Skill Distribution Chart */}
            <motion.div
              variants={fadeUpVariant}
              className="rounded-3xl border border-slate-200 bg-white p-6 shadow-card lg:col-span-6"
            >
              <h3 className="font-display text-lg font-bold text-[#0B1020]">
                Skill Distribution
              </h3>
              <p className="text-xs text-slate-500">
                Breakdown of competencies identified across categories
              </p>
              <div className="mt-4 h-72 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart
                    data={currentAnalysis.skill_distribution}
                    margin={{ top: 10, right: 16, left: -10, bottom: 20 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" />
                    <XAxis
                      dataKey="category"
                      tick={{ fontSize: 11, fill: '#334155' }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                    />
                    <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                    <Tooltip
                      formatter={(val: number) => [`${val} skills`, 'Count']}
                      contentStyle={{
                        borderRadius: '12px',
                        borderColor: '#E2E8F0',
                        fontSize: '12px',
                      }}
                    />
                    <Bar dataKey="count" radius={[8, 8, 0, 0]} barSize={34}>
                      {currentAnalysis.skill_distribution.map((_, idx) => (
                        <Cell
                          key={idx}
                          fill={CHART_COLORS[idx % CHART_COLORS.length]}
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </motion.div>
          </div>

          {/* Quick Jump to Next Actions */}
          <motion.div
            variants={fadeUpVariant}
            className="grid grid-cols-1 gap-4 sm:grid-cols-3"
          >
            <button
              type="button"
              onClick={() => onNavigate('careers')}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition-all hover:border-[#8B5CF6]/50 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-[#8B5CF6]">
                  5 Recommended Roles
                </p>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-[#8B5CF6] transition-colors" />
              </div>
              <p className="mt-1 font-display text-base font-bold text-[#0B1020]">
                Top: {currentAnalysis.career_recommendations[0]?.role_title}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Match scores, skill gaps &amp; project recommendations
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('skill-gap')}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition-all hover:border-[#38BDF8]/60 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-sky-600">
                  {currentAnalysis.skill_gaps.length} Skill Signals
                </p>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-sky-600 transition-colors" />
              </div>
              <p className="mt-1 font-display text-base font-bold text-[#0B1020]">
                Skill Gap Analysis
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Inspect existing skills vs. missing target skills
              </p>
            </button>

            <button
              type="button"
              onClick={() => onNavigate('roadmap')}
              className="group rounded-2xl border border-slate-200 bg-white p-5 text-left shadow-card transition-all hover:border-emerald-400 hover:-translate-y-0.5"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-semibold text-emerald-600">
                  {currentAnalysis.learning_roadmap.length}-Stage Plan
                </p>
                <ArrowRight className="h-4 w-4 text-slate-400 group-hover:text-emerald-600 transition-colors" />
              </div>
              <p className="mt-1 font-display text-base font-bold text-[#0B1020]">
                Learning Roadmap
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Sequential milestones, practical projects &amp; courses
              </p>
            </button>
          </motion.div>
        </motion.section>
      )}
    </div>
  );
};
