import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ChevronDown,
  Search,
  Bell,
  Settings,
  User,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  Cpu
} from 'lucide-react';
import { MegaMenu } from './MegaMenu';

interface FloatingNavbarProps {
  currentView: 'landing' | 'app';
  activeTab: string;
  onTabChange: (tabId: string) => void;
  onLaunchApp: () => void;
  onOpenSettings: () => void;
  executiveName?: string;
  executiveRole?: string;
}

export const FloatingNavbar: React.FC<FloatingNavbarProps> = ({
  currentView,
  activeTab,
  onTabChange,
  onLaunchApp,
  onOpenSettings,
  executiveName = 'Executive Leader',
  executiveRole = 'Chief Strategy Officer'
}) => {
  const [isMegaMenuOpen, setIsMegaMenuOpen] = useState(false);
  const [isProfileMenuOpen, setIsProfileMenuOpen] = useState(false);

  const landingNavItems = [
    { id: 'hero', label: 'Home' },
    { id: 'ecosystem', label: 'Capabilities' },
    { id: 'preview', label: 'Preview' },
    { id: 'how_it_works', label: 'How It Works' },
    { id: 'technology', label: 'Technology' },
  ];

  const appNavItems = [
    { id: 'overview', label: 'Overview' },
    { id: 'intelligence', label: 'Intelligence', hasMegaMenu: true },
    { id: 'ai_studio', label: 'AI Studio', highlight: true },
    { id: 'memory', label: 'Memory' },
    { id: 'history', label: 'History' },
    { id: 'evaluation', label: 'Evaluation' },
  ];

  return (
    <header className="fixed top-4 left-0 right-0 z-40 px-4 md:px-8 max-w-7xl mx-auto no-print">
      <nav className="relative flex items-center justify-between px-4 md:px-6 py-2.5 rounded-2xl bg-mulberry-deep/95 backdrop-blur-xl border border-antique-gold/25 shadow-nav-floating text-champagne-sand transition-all duration-200">
        
        {/* Left Section: Logo & Wordmark */}
        <div 
          onClick={() => onTabChange('hero')}
          className="flex items-center gap-3 cursor-pointer group"
        >
          <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-champagne-sand via-antique-gold to-copper-burnt p-[1.5px] shadow-md group-hover:scale-105 transition-transform">
            <div className="w-full h-full bg-mulberry rounded-[10px] flex items-center justify-center relative overflow-hidden">
              <svg className="w-5 h-5 text-champagne-sand" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="8" className="stroke-antique-gold" />
                <circle cx="12" cy="12" r="3" className="fill-eucalyptus stroke-champagne-sand" />
                <path d="M12 4v4m0 8v4M4 12h4m8 0h4" strokeWidth="1.5" className="stroke-lavender-dusty/80" />
              </svg>
            </div>
          </div>
          <div className="flex flex-col">
            <span className="font-heading font-bold text-base md:text-lg tracking-tight text-champagne-sand group-hover:text-white flex items-center gap-1">
              ExecutiveIntel <span className="text-burnt-copper">AI</span>
            </span>
            <span className="text-[10px] tracking-wider text-lavender-dusty/70 font-mono hidden md:inline">
              BUSINESS BRIEFING
            </span>
          </div>
        </div>

        {/* Center Section: Navigation Pills (No left sidebar anywhere!) */}
        <div className="hidden lg:flex items-center gap-1.5 relative">
          {currentView === 'landing' ? (
            // Landing Nav
            landingNavItems.map((item) => (
              <button
                key={item.id}
                onClick={() => onTabChange(item.id)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-medium transition-all duration-150 ${
                  activeTab === item.id
                    ? 'bg-antique-gold/20 text-white font-semibold'
                    : 'text-champagne-sand/80 hover:text-white hover:bg-white/5'
                }`}
              >
                {item.label}
              </button>
            ))
          ) : (
            // Application Workspace Nav
            appNavItems.map((item) => {
              const isIntelligenceActive = [
                'intelligence', 'market_intel', 'competitor_watch',
                'company_intel', 'tech_radar', 'customer_trends', 'sources_transparency'
              ].includes(activeTab);

              const isActive = item.id === 'intelligence' ? isIntelligenceActive : activeTab === item.id;

              return (
                <div key={item.id} className="relative">
                  <button
                    onClick={() => {
                      if (item.hasMegaMenu) {
                        setIsMegaMenuOpen(!isMegaMenuOpen);
                      } else {
                        setIsMegaMenuOpen(false);
                        onTabChange(item.id);
                      }
                    }}
                    onMouseEnter={() => {
                      if (item.hasMegaMenu) setIsMegaMenuOpen(true);
                    }}
                    className={`flex items-center gap-1 px-3.5 py-1.5 rounded-xl text-xs transition-all duration-150 relative ${
                      isActive
                        ? 'bg-antique-gold/20 text-white font-semibold'
                        : 'text-champagne-sand/85 hover:text-white hover:bg-white/10'
                    } ${item.highlight ? 'border border-eucalyptus/50 bg-eucalyptus/20 text-champagne-sand font-semibold' : ''}`}
                  >
                    {item.highlight && <Sparkles className="w-3 h-3 text-antique-gold" />}
                    <span>{item.label}</span>
                    {item.hasMegaMenu && (
                      <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isMegaMenuOpen ? 'rotate-180' : ''}`} />
                    )}
                  </button>

                  {/* Mega Menu Dropdown */}
                  {item.hasMegaMenu && (
                    <MegaMenu
                      isOpen={isMegaMenuOpen}
                      onSelect={(streamId) => {
                        onTabChange(streamId);
                        setIsMegaMenuOpen(false);
                      }}
                      onClose={() => setIsMegaMenuOpen(false)}
                    />
                  )}
                </div>
              );
            })
          )}
        </div>

        {/* Right Section: Actions & Profile */}
        <div className="flex items-center gap-2.5">
          {currentView === 'landing' ? (
            <button
              onClick={onLaunchApp}
              className="flex items-center gap-2 px-4 py-2 rounded-xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand font-medium text-xs shadow-md hover:shadow-lg transition-all duration-150"
            >
              <span>Launch Workspace</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          ) : (
            <div className="flex items-center gap-2">
              {/* Quick Search */}
              <button
                onClick={() => onTabChange('sources_transparency')}
                className="p-2 rounded-xl text-champagne-sand/80 hover:text-white hover:bg-white/10 transition-colors"
                title="Search Intelligence Sources"
              >
                <Search className="w-4 h-4" />
              </button>

              {/* Memory Status Pill */}
              <div 
                onClick={() => onTabChange('memory')}
                className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/5 border border-white/10 text-[11px] font-mono cursor-pointer hover:bg-white/10 text-antique-gold"
                title="Memento Persistent Memory Active"
              >
                <Cpu className="w-3 h-3 text-eucalyptus" />
                <span>Memento Active</span>
              </div>

              {/* Profile Avatar & Dropdown */}
              <div className="relative">
                <button
                  onClick={() => setIsProfileMenuOpen(!isProfileMenuOpen)}
                  className="w-8 h-8 rounded-xl bg-gradient-to-tr from-eucalyptus to-antique-gold p-[1.5px] hover:ring-2 hover:ring-antique-gold/50 transition-all"
                >
                  <div className="w-full h-full bg-mulberry rounded-[10px] flex items-center justify-center text-xs font-bold text-champagne-sand">
                    {executiveName.charAt(0)}
                  </div>
                </button>

                {/* Profile & Settings Dropdown */}
                <AnimatePresence>
                  {isProfileMenuOpen && (
                    <motion.div
                      initial={{ opacity: 0, scale: 0.95, y: 10 }}
                      animate={{ opacity: 1, scale: 1, y: 0 }}
                      exit={{ opacity: 0, scale: 0.95, y: 10 }}
                      className="absolute right-0 mt-3 w-64 rounded-2xl bg-mulberry-deep border border-antique-gold/25 p-4 shadow-2xl text-champagne-sand z-50"
                      onMouseLeave={() => setIsProfileMenuOpen(false)}
                    >
                      <div className="border-b border-white/10 pb-3 mb-3">
                        <p className="text-xs font-semibold text-white">{executiveName}</p>
                        <p className="text-[11px] text-lavender-dusty/80 mt-0.5">{executiveRole}</p>
                      </div>

                      <div className="space-y-1 text-xs">
                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onOpenSettings();
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors"
                        >
                          <Settings className="w-4 h-4 text-antique-gold" />
                          <span>Edit Profile & Settings</span>
                        </button>

                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onTabChange('evaluation');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors"
                        >
                          <ShieldCheck className="w-4 h-4 text-eucalyptus" />
                          <span>AI Evaluation Lab</span>
                        </button>

                        <button
                          onClick={() => {
                            setIsProfileMenuOpen(false);
                            onTabChange('hero');
                          }}
                          className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg hover:bg-white/10 text-left transition-colors text-lavender-dusty/80 hover:text-white"
                        >
                          <ExternalLink className="w-4 h-4" />
                          <span>Public Product Page</span>
                        </button>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </div>
            </div>
          )}
        </div>
      </nav>
    </header>
  );
};
