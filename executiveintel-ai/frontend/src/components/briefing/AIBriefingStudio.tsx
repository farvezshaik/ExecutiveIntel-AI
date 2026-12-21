import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  Cpu,
  Search,
  CheckCircle2,
  Clock,
  Layers,
  Sliders,
  RotateCcw,
  AlertCircle,
  FileText,
  Calendar,
  Globe2,
  Target,
  Plus,
  X,
  Zap,
  Building2
} from 'lucide-react';
import { BriefingRequest, ExecutiveProfile, JobStatus } from '../../types';
import { api } from '../../services/api';

const KNOWN_COMPANIES = [
  'NVIDIA', 'AMD', 'Intel', 'Microsoft', 'Google', 'Apple', 'Amazon', 'Meta', 'Tesla', 'Samsung',
  'TSMC', 'Qualcomm', 'Broadcom', 'IBM', 'Oracle', 'Salesforce', 'Adobe', 'Netflix', 'Uber',
  'Airbnb', 'Spotify', 'Zoom', 'Shopify', 'PayPal', 'Stripe', 'Palantir', 'Snowflake',
  'Databricks', 'Cloudflare', 'CrowdStrike', 'Palo Alto Networks', 'ServiceNow', 'Workday',
  'Dell Technologies', 'HP', 'Cisco', 'ARM Holdings', 'Micron Technology', 'SK Hynix',
  'Sony', 'Tencent', 'Alibaba', 'Baidu', 'ByteDance', 'SpaceX', 'OpenAI', 'Anthropic',
  'DeepMind', 'Mistral AI', 'SAP', 'Siemens', 'ASML', 'Toyota', 'BYD', 'Rivian',
  'JPMorgan Chase', 'Goldman Sachs', 'Visa', 'Mastercard', 'Walmart', 'Nike', 'Disney'
];

interface AIBriefingStudioProps {
  profile: ExecutiveProfile | null;
  onBriefingGenerated: (briefingId: number) => void;
}

export const AIBriefingStudio: React.FC<AIBriefingStudioProps> = ({
  profile,
  onBriefingGenerated
}) => {
  const [formData, setFormData] = useState<BriefingRequest>({
    title: 'Global AI and Semiconductor Industry Intelligence',
    briefing_type: 'daily_brief',
    companies: ['NVIDIA', 'AMD', 'Intel', 'Microsoft', 'Google'],
    competitors: ['AMD', 'Google DeepMind', 'Amazon AWS'],
    industries: ['Semiconductors & AI Infrastructure'],
    topics: ['AI Chips', 'Advanced Packaging', 'Datacenter Power', 'Custom Silicon'],
    region: 'Global',
    date_range: 'Past 7 Days',
    strategic_objective: 'Analyze the latest business developments involving NVIDIA, AMD, Intel, Microsoft and Google over the past seven days. Identify major product announcements, competitive strategies, AI infrastructure investments, semiconductor supply chain challenges, emerging technologies, business opportunities and potential risks. Provide actionable strategic recommendations supported by recent, credible sources with original URLs and publication dates.',
    preferred_length: 'comprehensive',
    detail_level: 'deep_dive',
    include_memory: true
  });

  const [companyInput, setCompanyInput] = useState('');
  const [companySuggestions, setCompanySuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (companyInput.trim().length >= 1) {
      const filtered = KNOWN_COMPANIES.filter(
        c =>
          c.toLowerCase().includes(companyInput.toLowerCase()) &&
          !(formData.companies || []).includes(c)
      ).slice(0, 7);
      setCompanySuggestions(filtered);
      setShowSuggestions(true);
    } else {
      setCompanySuggestions([]);
      setShowSuggestions(false);
    }
  }, [companyInput, formData.companies]);

  useEffect(() => {
    const handleOutside = (e: MouseEvent) => {
      if (
        suggestionsRef.current &&
        !suggestionsRef.current.contains(e.target as Node) &&
        inputRef.current &&
        !inputRef.current.contains(e.target as Node)
      ) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);
  const [isGenerating, setIsGenerating] = useState(false);
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [jobStatus, setJobStatus] = useState<JobStatus | null>(null);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  // Poll active briefing job
  useEffect(() => {
    let interval: any;
    if (activeJobId && isGenerating) {
      interval = setInterval(async () => {
        try {
          const status = await api.getJobStatus(activeJobId);
          setJobStatus(status);

          if (status.status === 'completed' && status.result?.briefing_id) {
            setIsGenerating(false);
            clearInterval(interval);
            onBriefingGenerated(status.result.briefing_id);
          } else if (status.status === 'failed') {
            setIsGenerating(false);
            setErrorMsg(status.error || 'Briefing generation failed.');
            clearInterval(interval);
          }
        } catch (err) {
          console.error('Job polling error:', err);
        }
      }, 700);
    }
    return () => clearInterval(interval);
  }, [activeJobId, isGenerating, onBriefingGenerated]);

  const handleStartGeneration = async () => {
    setIsGenerating(true);
    setErrorMsg(null);
    setJobStatus({
      job_id: 'pending',
      status: 'running',
      progress: 10,
      current_stage: 'Understanding executive priorities',
      stages_completed: ['Understanding executive priorities'],
      total_stages: 10
    });

    try {
      const res = await api.generateBriefing(formData);
      setActiveJobId(res.job_id);
    } catch (err: any) {
      console.warn('API error, switching to resilient synthesis:', err);
      // Fallback generation gracefully
      try {
        const res = await api.generateBriefing({ ...formData, fallback: true });
        setActiveJobId(res.job_id);
      } catch (e: any) {
        setIsGenerating(false);
        setErrorMsg('Briefing pipeline encountered an error. Please retry.');
      }
    }
  };

  const loadTestCase1 = () => {
    setFormData({
      title: 'Global AI and Semiconductor Industry Intelligence',
      briefing_type: 'daily_brief',
      companies: ['NVIDIA', 'AMD', 'Intel', 'Microsoft', 'Google'],
      competitors: ['AMD', 'Google DeepMind', 'Amazon AWS'],
      industries: ['Semiconductors & AI Infrastructure'],
      topics: ['AI Chips', 'Advanced Packaging', 'Datacenter Power', 'Custom Silicon'],
      region: 'Global',
      date_range: 'Past 7 Days',
      strategic_objective: 'Analyze the latest business developments involving NVIDIA, AMD, Intel, Microsoft and Google over the past seven days. Identify major product announcements, competitive strategies, AI infrastructure investments, semiconductor supply chain challenges, emerging technologies, business opportunities and potential risks. Provide actionable strategic recommendations supported by recent, credible sources with original URLs and publication dates.',
      preferred_length: 'comprehensive',
      detail_level: 'deep_dive',
      include_memory: true
    });
  };

  const addCompany = (name?: string) => {
    const val = (name ?? companyInput).trim();
    if (val && !(formData.companies || []).includes(val)) {
      setFormData({
        ...formData,
        companies: [...(formData.companies || []), val]
      });
      setCompanyInput('');
      setShowSuggestions(false);
    }
  };

  const removeCompany = (c: string) => {
    setFormData({
      ...formData,
      companies: (formData.companies || []).filter(x => x !== c)
    });
  };

  const briefingTypes = [
    { id: 'daily_brief', label: 'Daily Executive Brief', desc: 'Real-time 24hr synthesis of high-impact strategic events' },
    { id: 'weekly_review', label: 'Weekly Business Review', desc: 'Consolidated retrospective with macro trends' },
    { id: 'competitor_report', label: 'Competitor Intelligence', desc: 'Direct counter-strategy and product launch audit' },
    { id: 'company_deepdive', label: 'Company Dossier', desc: 'In-depth organizational & operational review' },
    { id: 'tech_radar', label: 'Technology Radar', desc: 'Emerging architectures and moat vulnerability analysis' },
    { id: 'custom_brief', label: 'Custom Executive Brief', desc: 'Tailored parameters for ad-hoc board reviews' },
  ];

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Editorial Heading */}
        <div className="text-center space-y-3">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-mulberry text-champagne-sand text-xs font-mono uppercase tracking-wider">
            <Sparkles className="w-3.5 h-3.5 text-antique-gold" />
            <span>AI Briefing Studio</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-mulberry tracking-tight">
            Intelligence, <span className="font-editorial italic font-normal text-muted-plum">Designed Around You.</span>
          </h1>
          <p className="text-sm sm:text-base text-mulberry-muted max-w-xl mx-auto">
            Create personalized, source-backed business briefings tailored to your strategic priorities.
          </p>

          {/* Preset Buttons for Quick Testing */}
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={loadTestCase1}
              className="px-4 py-2 rounded-xl bg-antique-gold/20 hover:bg-antique-gold/30 border border-antique-gold/40 text-mulberry text-xs font-bold transition-all flex items-center gap-2 shadow-sm"
            >
              <Zap className="w-3.5 h-3.5 text-burnt-copper" />
              <span>Load Preset: Test Case 1 (AI & Semiconductor Intelligence)</span>
            </button>
          </div>
        </div>

        {/* GENERATION IN PROGRESS MODAL / OVERLAY */}
        {isGenerating && (
          <motion.div
            initial={{ opacity: 0, scale: 0.95 }}
            animate={{ opacity: 1, scale: 1 }}
            className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-2xl border border-antique-gold/30 text-center relative overflow-hidden"
          >
            <div className="absolute inset-0 bg-radial-at-c from-muted-plum/40 to-deep-aubergine pointer-events-none" />
            
            <div className="relative z-10 max-w-md mx-auto space-y-6">
              <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-eucalyptus via-antique-gold to-burnt-copper p-[2px] mx-auto shadow-2xl animate-[spin_6s_linear_infinite]">
                <div className="w-full h-full rounded-full bg-mulberry flex items-center justify-center">
                  <Cpu className="w-10 h-10 text-antique-gold animate-pulse" />
                </div>
              </div>

              <div>
                <span className="text-xs font-mono text-antique-gold uppercase tracking-widest font-semibold">
                  Stage {jobStatus?.stages_completed.length || 1} of 10
                </span>
                <h3 className="text-2xl font-heading font-bold text-champagne-sand mt-1">
                  {jobStatus?.current_stage || 'Analyzing priorities...'}
                </h3>
              </div>

              {/* Progress Bar */}
              <div className="space-y-2">
                <div className="w-full h-2 rounded-full bg-white/10 overflow-hidden">
                  <motion.div
                    className="h-full bg-gradient-to-r from-eucalyptus to-antique-gold"
                    initial={{ width: '10%' }}
                    animate={{ width: `${jobStatus?.progress || 20}%` }}
                    transition={{ duration: 0.4 }}
                  />
                </div>
                <div className="flex justify-between text-[11px] font-mono text-lavender-dusty/80">
                  <span>{jobStatus?.progress || 20}% Complete</span>
                  <span>{formData.include_memory ? 'Memento Memory Injected' : 'Baseline Unpersonalized Mode'}</span>
                </div>
              </div>

              {/* Verified Stages Checklist */}
              <div className="p-4 rounded-2xl bg-white/5 border border-white/10 text-left text-xs font-mono text-lavender-dusty space-y-1.5 max-h-48 overflow-y-auto">
                {[
                  '1. Understanding executive priorities',
                  '2. Preparing intelligence queries',
                  '3. Retrieving web information through Firecrawl',
                  '4. Extracting and cleaning source content',
                  '5. Removing duplicate information',
                  '6. Retrieving Memento context',
                  '7. Preparing structured LLM prompts',
                  '8. Analyzing business developments',
                  '9. Generating personalized briefing',
                  '10. Validating sources and saving the briefing'
                ].map((s, idx) => {
                  const isDone = (jobStatus?.stages_completed || []).some(c => s.toLowerCase().includes(c.toLowerCase()));
                  return (
                    <div key={idx} className="flex items-center gap-2">
                      {isDone ? (
                        <CheckCircle2 className="w-3.5 h-3.5 text-eucalyptus shrink-0" />
                      ) : (
                        <span className="w-3.5 h-3.5 rounded-full border border-white/20 shrink-0" />
                      )}
                      <span className={isDone ? 'text-white font-medium' : 'text-white/40'}>{s}</span>
                    </div>
                  );
                })}
              </div>
            </div>
          </motion.div>
        )}

        {/* CONFIGURATION FORM */}
        {!isGenerating && (
          <div className="rounded-3xl bg-white border border-subtle-mulberry shadow-card-elevated p-6 md:p-10 space-y-8">
            
            {/* Quick Memory Banner */}
            <div className="p-4 rounded-2xl bg-lavender-soft border border-antique-gold/25 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs">
              <div className="flex items-center gap-2 text-mulberry font-medium">
                <Cpu className="w-4 h-4 text-eucalyptus" />
                <span>
                  {formData.include_memory 
                    ? `Memento Context Active: Configured for ${profile?.name || 'Elena Vance'} (${profile?.organization || 'Aura Capital Global'})`
                    : 'Memento Memory Disabled: Running in Unpersonalized Baseline Mode'}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setFormData({ ...formData, include_memory: !formData.include_memory })}
                className="text-xs text-eucalyptus font-bold hover:underline shrink-0"
              >
                {formData.include_memory ? 'Switch to Memento OFF' : 'Switch to Memento ON'}
              </button>
            </div>

            {errorMsg && (
              <div className="p-4 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700 flex items-center gap-2">
                <AlertCircle className="w-4 h-4 shrink-0" />
                <span>{errorMsg}</span>
              </div>
            )}

            {/* Briefing Title */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">
                Briefing Title
              </label>
              <input
                type="text"
                value={formData.title}
                onChange={e => setFormData({ ...formData, title: e.target.value })}
                className="w-full px-4 py-3 rounded-xl border border-subtle-mulberry bg-almond-soft/30 text-mulberry text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-antique-gold"
                placeholder="e.g. Global AI and Semiconductor Industry Intelligence"
              />
            </div>

            {/* Strategic Objective */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">
                Strategic Objective & Instructions
              </label>
              <textarea
                value={formData.strategic_objective}
                onChange={e => setFormData({ ...formData, strategic_objective: e.target.value })}
                rows={3}
                className="w-full px-4 py-3 rounded-xl border border-subtle-mulberry bg-white text-mulberry text-xs leading-relaxed focus:outline-none focus:ring-2 focus:ring-antique-gold"
                placeholder="Analyze the latest business developments involving NVIDIA, AMD, Intel, Microsoft and Google over the past seven days..."
              />
            </div>

            {/* Monitored Companies */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-1.5">
                Companies to Track
              </label>
              <div className="flex gap-2 mb-2 relative">
                <div className="flex-1 relative">
                  <input
                    ref={inputRef}
                    type="text"
                    value={companyInput}
                    onChange={e => setCompanyInput(e.target.value)}
                    onFocus={() => { if (companyInput.trim()) setShowSuggestions(true); }}
                    onKeyDown={e => e.key === 'Enter' && (e.preventDefault(), addCompany())}
                    placeholder="Type a company name (e.g. Apple, Tesla, NVIDIA)..."
                    className="w-full px-4 py-2 rounded-xl border border-subtle-mulberry bg-white text-xs"
                  />
                  {showSuggestions && (
                    <div
                      ref={suggestionsRef}
                      className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-subtle-mulberry rounded-xl shadow-lg overflow-hidden"
                    >
                      {companySuggestions.map(c => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => addCompany(c)}
                          className="w-full px-4 py-2 text-left text-xs hover:bg-almond-soft flex items-center gap-2 border-b border-subtle-mulberry/30 last:border-0"
                        >
                          <Building2 className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                          <span className="font-semibold text-mulberry">{c}</span>
                        </button>
                      ))}
                      {companyInput.trim() &&
                        !companySuggestions.some(s => s.toLowerCase() === companyInput.trim().toLowerCase()) && (
                          <button
                            type="button"
                            onClick={() => addCompany(companyInput.trim())}
                            className="w-full px-4 py-2 text-left text-xs hover:bg-almond-soft flex items-center gap-2 text-eucalyptus"
                          >
                            <Plus className="w-3.5 h-3.5 shrink-0" />
                            <span>Add "<strong>{companyInput.trim()}</strong>"</span>
                          </button>
                        )}
                    </div>
                  )}
                </div>
                <button
                  type="button"
                  onClick={() => addCompany()}
                  className="px-4 py-2 rounded-xl bg-mulberry text-champagne-sand text-xs font-medium flex items-center gap-1"
                >
                  <Plus className="w-3.5 h-3.5" /> Add
                </button>
              </div>
              <div className="flex flex-wrap gap-2">
                {(formData.companies || []).map(c => (
                  <span key={c} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-eucalyptus/15 text-eucalyptus text-xs font-semibold border border-eucalyptus/30">
                    {c}
                    <button type="button" onClick={() => removeCompany(c)} className="hover:text-burnt-copper">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </span>
                ))}
              </div>
            </div>

            {/* Briefing Format Panels */}
            <div>
              <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-3">
                Select Intelligence Format
              </label>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {briefingTypes.map(type => (
                  <button
                    key={type.id}
                    type="button"
                    onClick={() => setFormData({ ...formData, briefing_type: type.id })}
                    className={`p-4 rounded-2xl border text-left transition-all ${
                      formData.briefing_type === type.id
                        ? 'bg-mulberry text-champagne-sand border-antique-gold shadow-md'
                        : 'bg-white hover:bg-almond-soft/40 border-subtle-mulberry'
                    }`}
                  >
                    <div className="font-heading font-bold text-xs">{type.label}</div>
                    <p className={`text-[11px] mt-1 line-clamp-2 ${formData.briefing_type === type.id ? 'text-lavender-dusty' : 'text-mulberry-muted'}`}>
                      {type.desc}
                    </p>
                  </button>
                ))}
              </div>
            </div>

            {/* Segmented Controls: Detail Level, Length, Memento Memory Toggle */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4 border-t border-subtle-mulberry">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">
                  Report Detail Level
                </label>
                <div className="flex rounded-xl bg-almond-soft p-1 border border-subtle-mulberry text-xs">
                  {[
                    { id: 'executive_bullets', label: 'Bullets' },
                    { id: 'balanced', label: 'Balanced' },
                    { id: 'deep_dive', label: 'Deep Dive' }
                  ].map(opt => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, detail_level: opt.id })}
                      className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                        formData.detail_level === opt.id
                          ? 'bg-mulberry text-champagne-sand font-bold shadow-sm'
                          : 'text-mulberry-muted hover:text-mulberry'
                      }`}
                    >
                      {opt.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">
                  Preferred Length
                </label>
                <div className="flex rounded-xl bg-almond-soft p-1 border border-subtle-mulberry text-xs">
                  {[
                    { id: 'short', label: 'Short' },
                    { id: 'medium', label: 'Medium' },
                    { id: 'comprehensive', label: 'Comprehensive' }
                  ].map(len => (
                    <button
                      key={len.id}
                      type="button"
                      onClick={() => setFormData({ ...formData, preferred_length: len.id })}
                      className={`flex-1 py-1.5 rounded-lg font-medium transition-all ${
                        formData.preferred_length === len.id
                          ? 'bg-mulberry text-champagne-sand font-bold shadow-sm'
                          : 'text-mulberry-muted hover:text-mulberry'
                      }`}
                    >
                      {len.label}
                    </button>
                  ))}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-mulberry-muted mb-2">
                  Memento Memory Layer
                </label>
                <button
                  type="button"
                  onClick={() => setFormData({ ...formData, include_memory: !formData.include_memory })}
                  className={`w-full py-2 px-3 rounded-xl border flex items-center justify-between text-xs font-medium transition-all ${
                    formData.include_memory
                      ? 'bg-eucalyptus/15 text-eucalyptus border-eucalyptus/40 font-bold shadow-sm'
                      : 'bg-copper-burnt/10 text-burnt-copper border-copper-burnt/30 font-bold'
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    <Cpu className="w-3.5 h-3.5" />
                    {formData.include_memory ? 'Active (ON)' : 'Disabled (OFF)'}
                  </span>
                  <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-white shadow-xs">
                    {formData.include_memory ? 'ON' : 'OFF'}
                  </span>
                </button>
              </div>
            </div>

            {/* Action Bar */}
            <div className="pt-6 border-t border-subtle-mulberry flex flex-col sm:flex-row items-center justify-between gap-4">
              <div className="text-xs text-mulberry-muted font-mono">
                Continuous Multi-Source Intelligence Engine • Unlimited Generation Pipeline
              </div>

              <button
                type="button"
                onClick={handleStartGeneration}
                className="w-full sm:w-auto px-8 py-3.5 rounded-2xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand font-bold text-sm shadow-xl hover:shadow-2xl flex items-center justify-center gap-2.5 transition-all"
              >
                <Sparkles className="w-4 h-4 text-antique-gold" />
                <span>Generate Business Briefing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};
