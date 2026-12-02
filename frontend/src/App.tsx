import { useState } from 'react';
import { MotionConfig } from 'motion/react';
import { LandingPage } from './pages/LandingPage';
import { DashboardLayout } from './pages/DashboardLayout';

type AppView = 'landing' | 'dashboard';

export function App() {
  const [view, setView] = useState<AppView>('landing');
  const [dashboardTab, setDashboardTab] = useState<'overview' | 'analyzer'>(
    'overview'
  );

  const handleOpenDashboard = (initialTab: 'overview' | 'analyzer' = 'overview') => {
    setDashboardTab(initialTab);
    setView('dashboard');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToLanding = () => {
    setView('landing');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <MotionConfig reducedMotion="user">
      {view === 'landing' ? (
        <LandingPage onOpenDashboard={handleOpenDashboard} />
      ) : (
        <DashboardLayout
          initialTab={dashboardTab}
          onBackToLanding={handleBackToLanding}
        />
      )}
    </MotionConfig>
  );
}

export default App;
