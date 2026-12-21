import React, { useState, useEffect } from 'react';
import { FloatingNavbar } from './components/navigation/FloatingNavbar';
import { CinematicIntro } from './components/ui/CinematicIntro';
import { OnboardingModal } from './components/onboarding/OnboardingModal';
import { SettingsModal } from './components/navigation/SettingsModal';
import { LandingPage } from './components/landing/LandingPage';
import { OverviewPage } from './pages/OverviewPage';
import { AIBriefingStudio } from './components/briefing/AIBriefingStudio';
import { BriefingReader } from './components/briefing/BriefingReader';
import { MarketIntelligencePage } from './pages/MarketIntelligencePage';
import { CompetitorWatchPage } from './pages/CompetitorWatchPage';
import { CompanyIntelligencePage } from './pages/CompanyIntelligencePage';
import { TechnologyRadarPage } from './pages/TechnologyRadarPage';
import { CustomerTrendsPage } from './pages/CustomerTrendsPage';
import { ExecutiveMemoryPage } from './pages/ExecutiveMemoryPage';
import { BriefingHistoryPage } from './pages/BriefingHistoryPage';
import { SourcesPage } from './pages/SourcesPage';
import { EvaluationLabPage } from './pages/EvaluationLabPage';
import { ExecutiveProfile, OverviewData, Briefing } from './types';
import { api } from './services/api';

export function App() {
  const [showIntro, setShowIntro] = useState(true);
  const [currentView, setCurrentView] = useState<'landing' | 'app'>('landing');
  const [activeTab, setActiveTab] = useState<string>('hero');
  
  // Executive Profile & State
  const [profile, setProfile] = useState<ExecutiveProfile | null>(null);
  const [overviewData, setOverviewData] = useState<OverviewData | null>(null);
  const [activeBriefing, setActiveBriefing] = useState<Briefing | null>(null);
  
  // Modals
  const [showOnboarding, setShowOnboarding] = useState(false);
  const [showSettings, setShowSettings] = useState(false);

  // Initial Data Fetch
  const loadInitialData = async () => {
    try {
      const p = await api.getProfile();
      setProfile(p);
    } catch {
      // First time onboarding setup
      const defaultProfile: ExecutiveProfile = {
        name: 'Elena Vance',
        role: 'Chief Strategy Officer',
        organization: 'Aura Capital Global',
        industry: 'Enterprise Software & AI',
        interests: ['Artificial Intelligence', 'Semiconductors', 'Cloud Infrastructure'],
        companies: ['NVIDIA', 'Microsoft', 'OpenAI'],
        competitors: ['AMD', 'Google DeepMind', 'Amazon AWS'],
        regions: ['North America', 'Global'],
        priorities: ['Strategic Acquisitions', 'Tech Moats', 'Regulatory Compliance'],
        briefing_length: 'medium',
        briefing_frequency: 'daily',
        detail_level: 'balanced',
        report_format: 'structured_digest'
      };
      setProfile(defaultProfile);
    }

    try {
      const ov = await api.getOverview();
      setOverviewData(ov);
    } catch {
      // Offline fallback state
      setOverviewData({
        executive_name: 'Elena Vance',
        organization: 'Aura Capital Global',
        briefings_count: 6,
        sources_analyzed: 28,
        active_memories_count: 14,
        recent_developments: [],
        system_status: 'Operational',
        last_updated: new Date().toISOString()
      });
    }
  };

  useEffect(() => {
    loadInitialData();
  }, []);

  const handleLaunchWorkspace = () => {
    setCurrentView('app');
    setActiveTab('overview');
  };

  const handleOpenBriefing = async (briefingId: number) => {
    try {
      const b = await api.getBriefing(briefingId);
      setActiveBriefing(b);
      setActiveTab('reader');
    } catch (err) {
      console.error('Failed to load briefing:', err);
    }
  };

  const handleBriefingGenerated = async (briefingId: number) => {
    await handleOpenBriefing(briefingId);
    await loadInitialData();
  };

  const handleOnboardingComplete = async (newProfile: ExecutiveProfile) => {
    try {
      await api.createProfile(newProfile);
    } catch {}
    setProfile(newProfile);
    setShowOnboarding(false);
    setCurrentView('app');
    setActiveTab('overview');
    await loadInitialData();
  };

  const handleTabChange = (tabId: string) => {
    // If selecting landing section
    if (['hero', 'ecosystem', 'preview', 'how_it_works', 'technology'].includes(tabId)) {
      setCurrentView('landing');
      setActiveTab(tabId);
      const el = document.getElementById(tabId);
      if (el) el.scrollIntoView({ behavior: 'smooth' });
    } else {
      setCurrentView('app');
      setActiveTab(tabId);
    }
  };

  return (
    <div className="min-h-screen bg-almond-soft text-mulberry selection:bg-lavender-dusty selection:text-mulberry font-body">
      {/* 1. Cinematic Opening Animation (1.5-2s) */}
      {showIntro && (
        <CinematicIntro onComplete={() => setShowIntro(false)} />
      )}

      {/* 2. Floating Top Navigation Bar (ABSOLUTELY NO LEFT SIDEBAR!) */}
      <FloatingNavbar
        currentView={currentView}
        activeTab={activeTab}
        onTabChange={handleTabChange}
        onLaunchApp={handleLaunchWorkspace}
        onOpenSettings={() => setShowSettings(true)}
        executiveName={profile?.name}
        executiveRole={profile?.role}
      />

      {/* 3. Main View Router */}
      <main className="w-full">
        {currentView === 'landing' ? (
          <LandingPage
            onLaunchWorkspace={handleLaunchWorkspace}
            onExploreTech={() => {
              const el = document.getElementById('technology');
              if (el) el.scrollIntoView({ behavior: 'smooth' });
            }}
          />
        ) : (
          <>
            {activeTab === 'overview' && (
              <OverviewPage
                overviewData={overviewData}
                onNavigate={setActiveTab}
                onOpenBriefing={handleOpenBriefing}
                onTriggerGenerate={() => setActiveTab('ai_studio')}
              />
            )}

            {activeTab === 'ai_studio' && (
              <AIBriefingStudio
                profile={profile}
                onBriefingGenerated={handleBriefingGenerated}
              />
            )}

            {activeTab === 'reader' && activeBriefing && (
              <BriefingReader
                briefing={activeBriefing}
                onBack={() => setActiveTab('overview')}
                onRegenerate={() => setActiveTab('ai_studio')}
              />
            )}

            {activeTab === 'market_intel' && <MarketIntelligencePage />}
            {activeTab === 'competitor_watch' && <CompetitorWatchPage />}
            {activeTab === 'company_intel' && <CompanyIntelligencePage />}
            {activeTab === 'tech_radar' && <TechnologyRadarPage />}
            {activeTab === 'customer_trends' && <CustomerTrendsPage />}
            {activeTab === 'memory' && (
              <ExecutiveMemoryPage
                profile={profile}
                onRefreshProfile={loadInitialData}
              />
            )}
            {activeTab === 'history' && (
              <BriefingHistoryPage onOpenBriefing={handleOpenBriefing} />
            )}
            {activeTab === 'sources_transparency' && <SourcesPage />}
            {activeTab === 'evaluation' && <EvaluationLabPage />}
          </>
        )}
      </main>

      {/* 4. Onboarding Modal */}
      <OnboardingModal
        isOpen={showOnboarding}
        onComplete={handleOnboardingComplete}
        onClose={() => setShowOnboarding(false)}
      />

      {/* 5. Settings & Integrations Modal */}
      <SettingsModal
        isOpen={showSettings}
        onClose={() => setShowSettings(false)}
        profile={profile}
        onProfileUpdate={(up) => {
          setProfile(up);
          setOverviewData(prev => prev ? { ...prev, executive_name: up.name, organization: up.organization } : prev);
          loadInitialData();
        }}
      />
    </div>
  );
}

export default App;
