import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  CheckCircle2,
  ArrowRight,
  ArrowLeft,
  X,
  Plus,
  Building,
  Target,
  Globe2,
  Sliders,
  Cpu
} from 'lucide-react';
import { ExecutiveProfile } from '../../types';

interface OnboardingModalProps {
  isOpen: boolean;
  onComplete: (profile: ExecutiveProfile) => void;
  onClose?: () => void;
}

export const OnboardingModal: React.FC<OnboardingModalProps> = ({
  isOpen,
  onComplete,
  onClose
}) => {
  const [step, setStep] = useState<number>(1);
  const totalSteps = 5;

  const [formData, setFormData] = useState<ExecutiveProfile>({
    name: 'Elena Vance',
    role: 'Chief Strategy Officer',
    organization: 'Aura Capital Global',
    industry: 'Enterprise Software & AI',
    interests: ['Artificial Intelligence', 'Semiconductors', 'Cloud Computing'],
    companies: ['NVIDIA', 'Microsoft', 'OpenAI'],
    competitors: ['AMD', 'Google DeepMind', 'Amazon AWS'],
    regions: ['North America', 'Global'],
    priorities: ['Strategic Acquisitions', 'Tech Moats', 'Regulatory Compliance'],
    briefing_length: 'medium',
    briefing_frequency: 'daily',
    detail_level: 'balanced',
    report_format: 'structured_digest'
  });

  const [companyInput, setCompanyInput] = useState('');
  const [competitorInput, setCompetitorInput] = useState('');

  if (!isOpen) return null;

  const availableInterests = [
    'Artificial Intelligence', 'Semiconductors', 'Cloud Computing',
    'Cybersecurity', 'Financial Technology', 'Automotive & EV',
    'Renewable Energy', 'Enterprise SaaS', 'Startups & Venture',
    'Indian Markets', 'Global Supply Chains', 'Product Innovation',
    'Defense & Sovereign AI', 'Healthcare Tech'
  ];

  const availableRegions = ['North America', 'Europe', 'Asia-Pacific', 'Indian Markets', 'Global'];
  const availablePriorities = [
    'Market Share Expansion', 'Defensive Moats', 'Strategic Acquisitions',
    'Supply Chain Resiliency', 'Regulatory Compliance', 'Margin Discipline'
  ];

  const toggleInterest = (interest: string) => {
    setFormData(prev => ({
      ...prev,
      interests: prev.interests.includes(interest)
        ? prev.interests.filter(i => i !== interest)
        : [...prev.interests, interest]
    }));
  };

  const toggleRegion = (region: string) => {
    setFormData(prev => ({
      ...prev,
      regions: prev.regions.includes(region)
        ? prev.regions.filter(r => r !== region)
        : [...prev.regions, region]
    }));
  };

  const togglePriority = (prio: string) => {
    setFormData(prev => ({
      ...prev,
      priorities: prev.priorities.includes(prio)
        ? prev.priorities.filter(p => p !== prio)
        : [...prev.priorities, prio]
    }));
  };

  const addCompany = () => {
    if (companyInput.trim() && !formData.companies.includes(companyInput.trim())) {
      setFormData(prev => ({ ...prev, companies: [...prev.companies, companyInput.trim()] }));
      setCompanyInput('');
    }
  };

  const removeCompany = (c: string) => {
    setFormData(prev => ({ ...prev, companies: prev.companies.filter(x => x !== c) }));
  };

  const addCompetitor = () => {
    if (competitorInput.trim() && !formData.competitors.includes(competitorInput.trim())) {
      setFormData(prev => ({ ...prev, competitors: [...prev.competitors, competitorInput.trim()] }));
      setCompetitorInput('');
    }
  };

  const removeCompetitor = (c: string) => {
    setFormData(prev => ({ ...prev, competitors: prev.competitors.filter(x => x !== c) }));
  };

  const handleFinish = () => {
    onComplete(formData);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-mulberry-aubergine/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-2xl bg-almond-soft rounded-3xl border border-antique-gold/30 shadow-2xl overflow-hidden flex flex-col max-h-[90vh]"
      >
        {/* Header Strip with Step Indicators */}
        <div className="bg-mulberry p-6 text-champagne-sand relative">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-lg bg-eucalyptus flex items-center justify-center text-xs font-bold text-champagne-sand">
                <Cpu className="w-4 h-4 text-antique-gold" />
              </div>
              <div>
                <h3 className="font-heading font-bold text-lg text-champagne-sand">
                  Executive Onboarding
                </h3>
                <p className="text-xs text-lavender-dusty">
                  Configuring your Memento persistent memory profile
                </p>
              </div>
            </div>
            {onClose && (
              <button
                onClick={onClose}
                className="p-1 rounded-full text-champagne-sand/70 hover:text-white hover:bg-white/10"
              >
                <X className="w-5 h-5" />
              </button>
            )}
          </div>

          {/* Progress Bar */}
          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((s) => (
              <div
                key={s}
                className={`h-1.5 flex-1 rounded-full transition-all duration-300 ${
                  s <= step ? 'bg-antique-gold' : 'bg-white/20'
                }`}
              />
            ))}
          </div>
          <div className="flex justify-between items-center text-[11px] text-lavender-dusty/80 mt-2 font-mono">
            <span>Stage {step} of {totalSteps}</span>
            <span>
              {step === 1 && 'Executive Identity'}
              {step === 2 && 'Intelligence Interests'}
              {step === 3 && 'Companies & Competitors'}
              {step === 4 && 'Strategic Mandates'}
              {step === 5 && 'Briefing Preferences'}
            </span>
          </div>
        </div>

        {/* Content Body */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 text-mulberry">
          <AnimatePresence mode="wait">
            {step === 1 && (
              <motion.div
                key="step1"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="mb-4">
                  <h4 className="text-xl font-heading font-bold text-mulberry">Who is this intelligence prepared for?</h4>
                  <p className="text-sm text-mulberry-muted">We use your executive identity to ground the editorial tone and strategic perspective.</p>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Executive Name</label>
                    <input
                      type="text"
                      value={formData.name}
                      onChange={e => setFormData({ ...formData, name: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-subtle-mulberry bg-white text-mulberry focus:outline-none focus:ring-2 focus:ring-antique-gold text-sm"
                      placeholder="e.g., Elena Vance"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Professional Role</label>
                    <input
                      type="text"
                      value={formData.role}
                      onChange={e => setFormData({ ...formData, role: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-subtle-mulberry bg-white text-mulberry focus:outline-none focus:ring-2 focus:ring-antique-gold text-sm"
                      placeholder="e.g., Chief Strategy Officer"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Organization</label>
                    <input
                      type="text"
                      value={formData.organization}
                      onChange={e => setFormData({ ...formData, organization: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-subtle-mulberry bg-white text-mulberry focus:outline-none focus:ring-2 focus:ring-antique-gold text-sm"
                      placeholder="e.g., Aura Capital Global"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Primary Sector</label>
                    <input
                      type="text"
                      value={formData.industry}
                      onChange={e => setFormData({ ...formData, industry: e.target.value })}
                      className="w-full px-4 py-2.5 rounded-xl border border-subtle-mulberry bg-white text-mulberry focus:outline-none focus:ring-2 focus:ring-antique-gold text-sm"
                      placeholder="e.g., Enterprise Software & AI"
                    />
                  </div>
                </div>
              </motion.div>
            )}

            {step === 2 && (
              <motion.div
                key="step2"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-4"
              >
                <div className="mb-3">
                  <h4 className="text-xl font-heading font-bold text-mulberry">Intelligence Interests</h4>
                  <p className="text-sm text-mulberry-muted">Select the high-conviction themes to anchor your persistent memory.</p>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5">
                  {availableInterests.map((interest) => {
                    const isSelected = formData.interests.includes(interest);
                    return (
                      <button
                        key={interest}
                        onClick={() => toggleInterest(interest)}
                        type="button"
                        className={`p-3 rounded-xl border text-left text-xs font-medium transition-all flex items-center justify-between ${
                          isSelected
                            ? 'bg-mulberry text-champagne-sand border-antique-gold shadow-sm'
                            : 'bg-white/80 text-mulberry border-subtle-mulberry hover:border-antique-gold/50'
                        }`}
                      >
                        <span>{interest}</span>
                        {isSelected && <CheckCircle2 className="w-4 h-4 text-antique-gold shrink-0" />}
                      </button>
                    );
                  })}
                </div>
              </motion.div>
            )}

            {step === 3 && (
              <motion.div
                key="step3"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h4 className="text-xl font-heading font-bold text-mulberry">Entities & Watchlists</h4>
                  <p className="text-sm text-mulberry-muted">Enter core holdings and competitors for automated Firecrawl tracking.</p>
                </div>

                {/* Companies Monitored */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Companies Monitored</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={companyInput}
                      onChange={e => setCompanyInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCompany())}
                      placeholder="Add company (e.g. NVIDIA)"
                      className="flex-1 px-4 py-2 rounded-xl border border-subtle-mulberry bg-white text-sm"
                    />
                    <button
                      onClick={addCompany}
                      type="button"
                      className="px-4 py-2 rounded-xl bg-mulberry text-champagne-sand hover:bg-mulberry-muted transition-colors text-sm font-medium flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.companies.map(c => (
                      <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-eucalyptus/15 text-eucalyptus text-xs font-semibold border border-eucalyptus/30">
                        {c}
                        <button onClick={() => removeCompany(c)} className="hover:text-burnt-copper"><X className="w-3.5 h-3.5" /></button>
                      </span>
                    ))}
                  </div>
                </div>

                {/* Competitors Watchlist */}
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">Competitor Watchlist</label>
                  <div className="flex gap-2 mb-2">
                    <input
                      type="text"
                      value={competitorInput}
                      onChange={e => setCompetitorInput(e.target.value)}
                      onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCompetitor())}
                      placeholder="Add competitor (e.g. AMD)"
                      className="flex-1 px-4 py-2 rounded-xl border border-subtle-mulberry bg-white text-sm"
                    />
                    <button
                      onClick={addCompetitor}
                      type="button"
                      className="px-4 py-2 rounded-xl bg-copper-burnt text-white hover:bg-burnt-copper/90 transition-colors text-sm font-medium flex items-center gap-1"
                    >
                      <Plus className="w-4 h-4" /> Add
                    </button>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {formData.competitors.map(c => (
                      <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-copper-burnt/15 text-burnt-copper text-xs font-semibold border border-copper-burnt/30">
                        {c}
                        <button onClick={() => removeCompetitor(c)} className="hover:text-red-700"><X className="w-3.5 h-3.5" /></button>
                      </span>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 4 && (
              <motion.div
                key="step4"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-6"
              >
                <div>
                  <h4 className="text-xl font-heading font-bold text-mulberry">Strategic Priorities & Geography</h4>
                  <p className="text-sm text-mulberry-muted">Direct how the Generative AI engine scores opportunities and risks.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">Geographic Focal Regions</label>
                  <div className="flex flex-wrap gap-2">
                    {availableRegions.map(reg => {
                      const isSel = formData.regions.includes(reg);
                      return (
                        <button
                          key={reg}
                          type="button"
                          onClick={() => toggleRegion(reg)}
                          className={`px-3.5 py-1.5 rounded-xl text-xs font-medium border transition-all ${
                            isSel
                              ? 'bg-mulberry text-champagne-sand border-antique-gold'
                              : 'bg-white text-mulberry border-subtle-mulberry hover:border-antique-gold/40'
                          }`}
                        >
                          {reg}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">Strategic Priorities</label>
                  <div className="grid grid-cols-2 gap-2">
                    {availablePriorities.map(prio => {
                      const isSel = formData.priorities.includes(prio);
                      return (
                        <button
                          key={prio}
                          type="button"
                          onClick={() => togglePriority(prio)}
                          className={`p-3 rounded-xl text-xs font-medium border text-left transition-all ${
                            isSel
                              ? 'bg-eucalyptus text-champagne-sand border-antique-gold'
                              : 'bg-white text-mulberry border-subtle-mulberry hover:border-antique-gold/40'
                          }`}
                        >
                          {prio}
                        </button>
                      );
                    })}
                  </div>
                </div>
              </motion.div>
            )}

            {step === 5 && (
              <motion.div
                key="step5"
                initial={{ opacity: 0, x: 20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -20 }}
                className="space-y-5"
              >
                <div>
                  <h4 className="text-xl font-heading font-bold text-mulberry">Briefing Delivery Preferences</h4>
                  <p className="text-sm text-mulberry-muted">Tailor length, depth, and cadence to your executive routine.</p>
                </div>

                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">Report Detail Level</label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { id: 'executive_bullets', label: 'Executive Bullets', desc: 'Fast, high-impact scan' },
                      { id: 'balanced', label: 'Balanced Synthesis', desc: 'C-suite strategic context' },
                      { id: 'deep_dive', label: 'Deep Intelligence', desc: 'Exhaustive data & citations' },
                    ].map(opt => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setFormData({ ...formData, detail_level: opt.id })}
                        className={`p-3 rounded-xl border text-left transition-all ${
                          formData.detail_level === opt.id
                            ? 'bg-mulberry text-champagne-sand border-antique-gold shadow-md'
                            : 'bg-white text-mulberry border-subtle-mulberry'
                        }`}
                      >
                        <div className="font-semibold text-xs">{opt.label}</div>
                        <div className="text-[10px] text-lavender-dusty/80 mt-1">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Profile Summary Card */}
                <div className="p-4 rounded-2xl bg-lavender-soft border border-antique-gold/30 space-y-2 text-xs">
                  <div className="font-semibold text-mulberry flex items-center gap-1.5">
                    <Sparkles className="w-4 h-4 text-antique-gold" />
                    <span>Personalized Intelligence Profile Preview</span>
                  </div>
                  <p className="text-mulberry-muted">
                    Prepared for <strong className="text-mulberry">{formData.name}</strong> ({formData.role} at {formData.organization}). Tracking {formData.companies.length} companies and {formData.competitors.length} competitors across {formData.interests.length} intelligence categories.
                  </p>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Footer Navigation Buttons */}
        <div className="p-6 bg-white/70 border-t border-subtle-mulberry flex items-center justify-between">
          {step > 1 ? (
            <button
              onClick={() => setStep(step - 1)}
              className="px-4 py-2 rounded-xl text-xs font-semibold text-mulberry hover:bg-black/5 flex items-center gap-1.5 transition-colors"
            >
              <ArrowLeft className="w-4 h-4" /> Back
            </button>
          ) : (
            <div />
          )}

          {step < totalSteps ? (
            <button
              onClick={() => setStep(step + 1)}
              className="px-5 py-2.5 rounded-xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand text-xs font-semibold flex items-center gap-2 shadow-md transition-all"
            >
              <span>Continue</span>
              <ArrowRight className="w-4 h-4" />
            </button>
          ) : (
            <button
              onClick={handleFinish}
              className="px-6 py-2.5 rounded-xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand text-xs font-bold flex items-center gap-2 shadow-lg transition-all"
            >
              <Sparkles className="w-4 h-4 text-antique-gold" />
              <span>Launch Personalized Workspace</span>
            </button>
          )}
        </div>
      </motion.div>
    </div>
  );
};
