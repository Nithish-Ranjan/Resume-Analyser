import React, { useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  ArrowLeft,
  BriefcaseBusiness,
  FileDown,
  FileSearch,
  GitBranch,
  LayoutDashboard,
  Map,
  Menu,
  UploadCloud,
  X,
} from 'lucide-react';
import { BrandLogo } from '../components/BrandLogo';
import { checkHealth } from '../services/api';
import type {
  DashboardTab,
  HealthResponse,
  ResumeAnalysisResult,
  SessionHistoryItem,
} from '../types/analysis';
import { OverviewView } from './OverviewView';
import { AnalyzerView } from './AnalyzerView';
import { CareerMatchesView } from './CareerMatchesView';
import { SkillGapView } from './SkillGapView';
import { LearningRoadmapView } from './LearningRoadmapView';
import { ReportsView } from './ReportsView';

interface DashboardLayoutProps {
  initialTab: 'overview' | 'analyzer';
  onBackToLanding: () => void;
}

const navItems: {
  id: DashboardTab;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: 'overview', label: 'Overview', icon: LayoutDashboard },
  { id: 'analyzer', label: 'Resume Analyzer', icon: FileSearch },
  { id: 'careers', label: 'Career Matches', icon: BriefcaseBusiness },
  { id: 'skill-gap', label: 'Skill Gap', icon: GitBranch },
  { id: 'roadmap', label: 'Learning Roadmap', icon: Map },
  { id: 'reports', label: 'Reports', icon: FileDown },
];

export const DashboardLayout: React.FC<DashboardLayoutProps> = ({
  initialTab,
  onBackToLanding,
}) => {
  const [activeTab, setActiveTab] = useState<DashboardTab>(initialTab);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [currentAnalysis, setCurrentAnalysis] =
    useState<ResumeAnalysisResult | null>(null);
  const [history, setHistory] = useState<SessionHistoryItem[]>([]);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [healthOffline, setHealthOffline] = useState(false);

  useEffect(() => {
    setActiveTab(initialTab);
  }, [initialTab]);

  useEffect(() => {
    let active = true;
    checkHealth()
      .then((res) => {
        if (active) {
          setHealth(res);
          setHealthOffline(false);
        }
      })
      .catch(() => {
        if (active) setHealthOffline(true);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleAnalysisComplete = (result: ResumeAnalysisResult) => {
    setCurrentAnalysis(result);
    const topRole = result.career_recommendations[0];
    const skillsCount =
      result.profile.technical_skills.length +
      result.profile.soft_skills.length;

    const item: SessionHistoryItem = {
      analysis_id: result.analysis_id,
      file_name: result.file_name,
      analyzed_at: result.analyzed_at,
      overall_score: result.evaluation.overall_score,
      top_role: topRole?.role_title || 'Software Engineer',
      top_match_score: topRole?.match_score || 0,
      skills_count: skillsCount,
      result,
    };

    setHistory((prev) => [item, ...prev]);
  };

  const handleSelectHistoryItem = (item: SessionHistoryItem) => {
    setCurrentAnalysis(item.result);
    setActiveTab('analyzer');
  };

  const renderContent = () => {
    switch (activeTab) {
      case 'overview':
        return (
          <OverviewView
            currentAnalysis={currentAnalysis}
            history={history}
            onNavigate={setActiveTab}
            onSelectHistoryItem={handleSelectHistoryItem}
          />
        );
      case 'analyzer':
        return (
          <AnalyzerView
            currentAnalysis={currentAnalysis}
            maxFileSizeMb={health?.max_file_size_mb || 5}
            onAnalysisComplete={handleAnalysisComplete}
            onNavigate={setActiveTab}
          />
        );
      case 'careers':
        return (
          <CareerMatchesView
            analysis={currentAnalysis}
            onGoToAnalyzer={() => setActiveTab('analyzer')}
          />
        );
      case 'skill-gap':
        return (
          <SkillGapView
            analysis={currentAnalysis}
            onGoToAnalyzer={() => setActiveTab('analyzer')}
          />
        );
      case 'roadmap':
        return (
          <LearningRoadmapView
            analysis={currentAnalysis}
            onGoToAnalyzer={() => setActiveTab('analyzer')}
          />
        );
      case 'reports':
        return (
          <ReportsView
            analysis={currentAnalysis}
            history={history}
            onGoToAnalyzer={() => setActiveTab('analyzer')}
          />
        );
    }
  };

  const SidebarContent = (
    <div className="flex h-full flex-col justify-between bg-white px-4 py-6">
      <div>
        <div className="px-2">
          <button
            type="button"
            onClick={onBackToLanding}
            className="text-left focus:outline-none"
          >
            <BrandLogo theme="light" />
          </button>
        </div>

        <nav className="mt-8 space-y-1.5" aria-label="Dashboard Navigation">
          {navItems.map((item) => {
            const Icon = item.icon;
            const active = activeTab === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setActiveTab(item.id);
                  setMobileSidebarOpen(false);
                }}
                className={`flex w-full items-center gap-3 rounded-2xl px-3.5 py-2.5 text-sm font-semibold transition-all ${
                  active
                    ? 'bg-gradient-to-r from-[#8B5CF6] to-[#6366F1] text-white shadow-glow'
                    : 'text-slate-600 hover:bg-[#F8F9FC] hover:text-[#0B1020]'
                }`}
              >
                <Icon className="h-4 w-4 shrink-0" />
                <span>{item.label}</span>
              </button>
            );
          })}
        </nav>
      </div>

      <div className="space-y-3 border-t border-slate-100 pt-5">
        <div className="rounded-2xl border border-slate-200/80 bg-[#F8F9FC] p-3 text-xs">
          <div className="flex items-center justify-between">
            <span className="font-semibold text-[#0B1020] flex items-center gap-1.5">
              <span className={`h-2 w-2 rounded-full ${healthOffline ? 'bg-rose-500' : 'bg-emerald-500'}`} />
              AI Engine
            </span>
            <span className="text-[11px] font-mono text-slate-500 truncate max-w-[110px]" title={health?.configured_model}>
              {health?.configured_model || (healthOffline ? 'Offline' : 'Connecting...')}
            </span>
          </div>
          {healthOffline && (
            <p className="mt-1 text-[11px] text-rose-600 font-medium">
              Offline — Start backend on :8000
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={onBackToLanding}
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-slate-200 px-3 py-2.5 text-xs font-semibold text-slate-600 hover:bg-slate-50 hover:text-[#0B1020]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Landing Page
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-[#F8F9FC] text-[#0B1020] flex">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:block w-68 shrink-0 border-r border-slate-200/80 bg-white">
        <div className="sticky top-0 h-screen overflow-y-auto w-68">
          {SidebarContent}
        </div>
      </aside>

      {/* Mobile Sidebar Drawer */}
      <AnimatePresence>
        {mobileSidebarOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              onClick={() => setMobileSidebarOpen(false)}
              className="fixed inset-0 bg-[#0B1020]/50 backdrop-blur-sm"
            />
            <motion.aside
              initial={{ x: '-100%' }}
              animate={{ x: 0 }}
              exit={{ x: '-100%' }}
              transition={{ type: 'spring', stiffness: 320, damping: 32 }}
              className="relative z-10 w-72 max-w-[85vw] bg-white shadow-2xl"
            >
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="absolute right-3 top-4 rounded-lg p-1.5 text-slate-400 hover:bg-slate-100"
                aria-label="Close sidebar"
              >
                <X className="h-5 w-5" />
              </button>
              {SidebarContent}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Content Area */}
      <div className="flex flex-1 flex-col min-w-0">
        {/* Top Bar */}
        <header className="sticky top-0 z-30 flex items-center justify-between border-b border-slate-200/80 bg-white/85 px-4 py-3.5 backdrop-blur-md sm:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileSidebarOpen(true)}
              className="lg:hidden rounded-xl border border-slate-200 p-2 text-slate-600 hover:bg-slate-50"
              aria-label="Open sidebar"
            >
              <Menu className="h-5 w-5" />
            </button>
            <div className="text-xs font-medium text-slate-500">
              CareerLens AI /{' '}
              <span className="font-semibold text-[#0B1020]">
                {navItems.find((n) => n.id === activeTab)?.label}
              </span>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveTab('analyzer')}
            className="inline-flex items-center gap-2 rounded-full bg-[#0B1020] px-4 py-2 text-xs font-semibold text-white hover:bg-[#111A35]"
          >
            <UploadCloud className="h-3.5 w-3.5 text-[#38BDF8]" />
            New Analysis
          </button>
        </header>

        <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-7 sm:px-8 sm:py-9">
          {renderContent()}
        </main>
      </div>
    </div>
  );
};
