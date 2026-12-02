import React from 'react';
import { Navbar } from '../components/Navbar';
import { HeroSection } from '../sections/HeroSection';
import { StatsSection } from '../sections/StatsSection';
import { FeaturesSection } from '../sections/FeaturesSection';
import { HowItWorksSection } from '../sections/HowItWorksSection';
import { WhySection } from '../sections/WhySection';
import { CtaFooterSection } from '../sections/CtaFooterSection';

interface LandingPageProps {
  onOpenDashboard: (initialTab?: 'overview' | 'analyzer') => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({ onOpenDashboard }) => {
  return (
    <div className="min-h-screen bg-[#0B1020] text-white">
      <Navbar onGetStarted={() => onOpenDashboard('overview')} />
      <main>
        <HeroSection onAnalyzeResume={() => onOpenDashboard('analyzer')} />
        <StatsSection />
        <FeaturesSection />
        <HowItWorksSection />
        <WhySection onStartAnalysis={() => onOpenDashboard('analyzer')} />
      </main>
      <CtaFooterSection onStartAnalysis={() => onOpenDashboard('analyzer')} />
    </div>
  );
};
