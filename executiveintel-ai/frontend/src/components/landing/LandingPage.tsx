import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  ShieldCheck,
  Cpu,
  Database,
  Search,
  CheckCircle2,
  TrendingUp,
  Radio,
  FileText,
  Lock,
  Layers,
  BarChart3,
  ExternalLink,
  Zap,
  Globe2,
  User
} from 'lucide-react';

interface LandingPageProps {
  onLaunchWorkspace: () => void;
  onExploreTech: () => void;
}

export const LandingPage: React.FC<LandingPageProps> = ({
  onLaunchWorkspace,
  onExploreTech,
}) => {
  const [activePreviewTab, setActivePreviewTab] = useState<'briefing' | 'sources' | 'memory' | 'risks'>('briefing');

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-12 overflow-hidden">
      {/* 1. HERO EXPERIENCE: Asymmetric Split Screen */}
      <section id="hero" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 pb-20">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
          
          {/* Left Column: Headlines & CTAs */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="lg:col-span-7 space-y-6"
          >
            {/* Animated Eyebrow Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-mulberry text-champagne-sand text-xs font-mono tracking-wider uppercase shadow-md">
              <span className="w-2 h-2 rounded-full bg-eucalyptus animate-pulse" />
              <span>THE NEXT GENERATION OF BUSINESS INTELLIGENCE</span>
            </div>

            {/* Main Editorial Headlines */}
            <div className="space-y-2">
              <h1 className="text-4xl sm:text-6xl font-heading font-extrabold text-mulberry tracking-tight leading-[1.1]">
                See Beyond the <span className="font-editorial italic font-normal text-muted-plum">Headlines.</span>
              </h1>
              <h2 className="text-2xl sm:text-3xl font-heading font-medium text-burnt-copper">
                Make Intelligence Your Advantage.
              </h2>
            </div>

            {/* Supporting Copy */}
            <p className="text-base sm:text-lg text-mulberry-muted leading-relaxed max-w-2xl font-normal">
              ExecutiveIntel AI turns live business news into clear, personalized briefings using AI, web search, and smart memory.
            </p>

            {/* CTAs */}
            <div className="flex flex-wrap items-center gap-4 pt-2">
              <button
                onClick={onLaunchWorkspace}
                className="px-6 py-3.5 rounded-2xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand font-bold text-sm shadow-xl hover:shadow-2xl flex items-center gap-2.5 transition-all duration-200 group"
              >
                <span>Launch Intelligence Workspace</span>
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>

              <button
                onClick={onExploreTech}
                className="px-6 py-3.5 rounded-2xl bg-white/70 hover:bg-white text-mulberry font-semibold text-sm border border-subtle-mulberry shadow-sm hover:shadow transition-all"
              >
                Discover the Technology
              </button>
            </div>

            {/* Trust Metrics Pill */}
            <div className="pt-6 flex flex-wrap items-center gap-6 text-xs text-mulberry-muted font-medium border-t border-subtle-mulberry/60">
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-eucalyptus" />
                <span>Zero Hallucinated Metrics</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-eucalyptus" />
                <span>Firecrawl Live Verified Sources</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle2 className="w-4 h-4 text-eucalyptus" />
                <span>Memento Persistent Memory</span>
              </div>
            </div>
          </motion.div>

          {/* Right Column: Original Purpose-Built Animated Intelligence Core */}
          <motion.div
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.9, delay: 0.2, ease: "easeOut" }}
            className="lg:col-span-5 relative"
          >
            <div className="w-full aspect-square max-w-lg mx-auto rounded-3xl bg-mulberry-deep p-6 relative overflow-hidden shadow-2xl border border-antique-gold/25 flex flex-col justify-between text-champagne-sand">
              {/* Subtle Orbital Background Visuals */}
              <div className="absolute inset-0 bg-hero-glow pointer-events-none" />
              <div className="absolute -right-20 -top-20 w-80 h-80 rounded-full border border-antique-gold/15 animate-[spin_24s_linear_infinite]" />
              <div className="absolute -left-20 -bottom-20 w-80 h-80 rounded-full border border-lavender-dusty/10 animate-[spin_18s_linear_infinite_reverse]" />

              {/* Core Header */}
              <div className="relative z-10 flex items-center justify-between border-b border-white/10 pb-3">
                <div className="flex items-center gap-2 text-xs font-mono text-antique-gold">
                  <span className="w-2 h-2 rounded-full bg-eucalyptus animate-ping" />
                  <span>LIVE INTELLIGENCE STREAM</span>
                </div>
                <span className="text-[10px] font-mono text-lavender-dusty/70">LATENCY 42ms</span>
              </div>

              {/* Center Intelligence Reactor */}
              <div className="relative z-10 py-6 flex flex-col items-center text-center">
                <div className="w-24 h-24 rounded-full bg-gradient-to-tr from-eucalyptus via-mulberry to-burnt-copper p-[2px] shadow-2xl mb-4 relative animate-[pulse_4s_ease-in-out_infinite]">
                  <div className="w-full h-full rounded-full bg-deep-aubergine flex items-center justify-center relative overflow-hidden">
                    <Sparkles className="w-10 h-10 text-antique-gold animate-spin duration-1000" />
                  </div>
                </div>
                <div className="text-sm font-heading font-bold text-champagne-sand">
                  Memento + Firecrawl Pipeline
                </div>
                <p className="text-xs text-lavender-dusty/80 max-w-xs mt-1">
                  Synthesizing real-time web extracts with executive memory weights
                </p>
              </div>

              {/* Floating Stream Nodes */}
              <div className="relative z-10 grid grid-cols-2 gap-2 text-[11px] font-mono">
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <Database className="w-3.5 h-3.5 text-antique-gold shrink-0" />
                  <span className="truncate">Firecrawl: 8 Clean Extracts</span>
                </div>
                <div className="p-2.5 rounded-xl bg-white/5 border border-white/10 flex items-center gap-2">
                  <Cpu className="w-3.5 h-3.5 text-eucalyptus shrink-0" />
                  <span className="truncate">Memento: 14 Active Contexts</span>
                </div>
              </div>
            </div>
          </motion.div>
        </div>
      </section>

      {/* 2. INTELLIGENCE ECOSYSTEM: Asymmetric Bento Grid */}
      <section id="ecosystem" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-subtle-mulberry/40">
        <div className="text-center max-w-3xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-burnt-copper font-semibold">
            Three Pillars of Synthesis
          </span>
          <h2 className="text-3xl sm:text-4xl font-heading font-bold text-mulberry">
            How the Platform Works
          </h2>
          <p className="text-base text-mulberry-muted">
            ExecutiveIntel AI combines live web search, saved memory, and AI summaries to give you clear answers fast.
          </p>
        </div>

        {/* Bento Grid */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          
          {/* Bento Card 1: Firecrawl (5 cols) */}
          <div className="md:col-span-5 rounded-3xl bg-mulberry text-champagne-sand p-8 border border-antique-gold/20 shadow-xl flex flex-col justify-between relative overflow-hidden group">
            <div className="absolute top-0 right-0 w-48 h-48 bg-radial-at-c from-burnt-copper/20 to-transparent pointer-events-none" />
            <div>
              <div className="w-12 h-12 rounded-2xl bg-burnt-copper/20 border border-burnt-copper/40 flex items-center justify-center mb-6">
                <Search className="w-6 h-6 text-burnt-copper" />
              </div>
              <span className="text-xs uppercase font-mono tracking-widest text-antique-gold font-semibold">
                Firecrawl Integration
              </span>
              <h3 className="text-2xl font-heading font-bold mt-1 mb-3 text-champagne-sand">
                See What Is Happening
              </h3>
              <p className="text-sm text-lavender-dusty leading-relaxed">
                Real-time, clean extraction of publicly available business intelligence. Eliminates clutter, bypasses paywall barriers lawfully, strips tracking parameters, and outputs normalized markdown for LLM ingestion.
              </p>
            </div>
            <div className="pt-6 border-t border-white/10 mt-6 flex items-center justify-between text-xs font-mono text-champagne-sand/70">
              <span>Dynamic Web Search</span>
              <span>Deduplicated Feeds</span>
            </div>
          </div>

          {/* Bento Card 2: Memento (7 cols) */}
          <div className="md:col-span-7 rounded-3xl bg-lavender-dusty/40 text-mulberry p-8 border border-subtle-mulberry shadow-lg flex flex-col justify-between relative overflow-hidden group">
            <div>
              <div className="w-12 h-12 rounded-2xl bg-eucalyptus/15 border border-eucalyptus/30 flex items-center justify-center mb-6">
                <Cpu className="w-6 h-6 text-eucalyptus" />
              </div>
              <span className="text-xs uppercase font-mono tracking-widest text-eucalyptus font-semibold">
                Memento Persistent Memory
              </span>
              <h3 className="text-2xl font-heading font-bold mt-1 mb-3 text-mulberry">
                Remember What Matters
              </h3>
              <p className="text-sm text-mulberry-muted leading-relaxed">
                A local-first, LLM-agnostic memory architecture following Memento principles. Maintains typed memories across lifecycles (active, superseded, archived), enforces automated privacy token scrubbing, and recalls past directives so briefings compound in value.
              </p>
            </div>
            <div className="pt-6 border-t border-subtle-mulberry mt-6 grid grid-cols-3 gap-2 text-xs font-mono text-mulberry-muted">
              <div>• Typed Memory Graph</div>
              <div>• Automatic Scrubbing</div>
              <div>• Audit Log Trail</div>
            </div>
          </div>

          {/* Bento Card 3: Generative AI (12 cols full width) */}
          <div className="md:col-span-12 rounded-3xl bg-white/90 text-mulberry p-8 border border-antique-gold/30 shadow-md flex flex-col md:flex-row gap-8 items-center justify-between">
            <div className="space-y-3 max-w-2xl">
              <div className="w-10 h-10 rounded-xl bg-antique-gold/20 flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-antique-gold" />
              </div>
              <span className="text-xs uppercase font-mono tracking-wider text-antique-gold font-semibold">
                Generative AI Reasoning (Gemini & OpenAI)
              </span>
              <h3 className="text-2xl font-heading font-bold text-mulberry">
                Understand What It Means
              </h3>
              <p className="text-sm text-mulberry-muted leading-relaxed">
                Intelligent synthesis across 12 rigorous executive sections. Distinguishes empirical facts from strategic interpretations, computes opportunity-risk vectors, and translates macroeconomic shifts into immediate actionable directives.
              </p>
            </div>
            <div className="shrink-0 flex flex-col gap-2 w-full md:w-auto">
              <button
                onClick={onLaunchWorkspace}
                className="px-6 py-3 rounded-xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-semibold text-xs transition-colors flex items-center justify-center gap-2"
              >
                <span>Test Executive Briefing Generation</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

        </div>
      </section>

      {/* 3. INTERACTIVE PRODUCT PREVIEW */}
      <section id="preview" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-subtle-mulberry/40">
        <div className="text-center max-w-2xl mx-auto mb-12 space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-eucalyptus font-semibold">
            Interactive Product Preview
          </span>
          <h2 className="text-3xl font-heading font-bold text-mulberry">
            A Miniature View of the Workspace
          </h2>
          <p className="text-sm text-mulberry-muted">
            Explore how live web sources, persistent memory context, and executive insights converge inside the platform.
          </p>

          {/* Tab Controls */}
          <div className="inline-flex p-1.5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm mt-4">
            {[
              { id: 'briefing', label: 'Executive Brief' },
              { id: 'sources', label: 'Source References' },
              { id: 'memory', label: 'Memento Memory' },
              { id: 'risks', label: 'Strategic Risks & Actions' },
            ].map(tab => (
              <button
                key={tab.id}
                onClick={() => setActivePreviewTab(tab.id as any)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                  activePreviewTab === tab.id
                    ? 'bg-mulberry text-champagne-sand shadow-sm'
                    : 'text-mulberry-muted hover:text-mulberry'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab Container Display */}
        <div className="max-w-4xl mx-auto rounded-3xl bg-white border border-subtle-mulberry shadow-card-elevated p-6 md:p-8">
          {activePreviewTab === 'briefing' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b border-subtle-mulberry pb-3">
                <span className="text-xs font-mono text-eucalyptus font-semibold uppercase">Daily Strategic Digest — Semiconductors & Cloud</span>
                <span className="text-xs text-mulberry-muted">Generated Today • 4 Verified Sources</span>
              </div>
              <h4 className="text-xl font-heading font-bold text-mulberry">
                Executive Synthesis: CoWoS Bottlenecks Elevate Grid Capacity to Primary Strategic Factor
              </h4>
              <p className="text-sm text-mulberry-muted leading-relaxed">
                Hyperscale capital allocation has pivoted decisively from pure wafer purchasing to securing dedicated 200MW+ substation interconnects. While NVIDIA sustains packaging dominance through TSMC long-term agreements, AMD developer incentives are accelerating open inference software adoption.
              </p>
              <div className="p-4 rounded-2xl bg-almond-soft border border-antique-gold/20 text-xs text-mulberry flex items-center justify-between">
                <span>Personalization match: <strong>96%</strong> based on Memento preference for enterprise AI infrastructure.</span>
                <span className="text-eucalyptus font-bold font-mono">PRIORITY: CRITICAL</span>
              </div>
            </div>
          )}

          {activePreviewTab === 'sources' && (
            <div className="space-y-3">
              <div className="text-xs font-mono text-muted-plum uppercase pb-2 border-b border-subtle-mulberry">
                Firecrawl Verified Source Citations
              </div>
              {[
                { title: 'Global Semiconductor Leaders Secure Packaging Wafer Allocation Through 2026', pub: 'Reuters Technology', url: 'reuters.com' },
                { title: 'Utility Substation Bottlenecks Impede Northern Virginia AI Datacenter Clusters', pub: 'Bloomberg Infrastructure', url: 'bloomberg.com' },
                { title: 'Open Inference Compilers Demonstrate 35% Cost Reductions for Sovereign Workloads', pub: 'Financial Times', url: 'ft.com' }
              ].map((s, idx) => (
                <div key={idx} className="p-3 rounded-xl bg-almond-soft/70 border border-subtle-mulberry flex items-center justify-between text-xs">
                  <div>
                    <div className="font-semibold text-mulberry">{s.title}</div>
                    <div className="text-[11px] text-mulberry-muted">{s.pub} • {s.url}</div>
                  </div>
                  <span className="px-2 py-1 rounded bg-eucalyptus/10 text-eucalyptus font-mono text-[10px] font-bold">VERIFIED</span>
                </div>
              ))}
            </div>
          )}

          {activePreviewTab === 'memory' && (
            <div className="space-y-3">
              <div className="text-xs font-mono text-antique-gold uppercase pb-2 border-b border-subtle-mulberry">
                Active Memento Context (Audit Trail)
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-lavender-dusty/40 border border-lavender-dusty">
                  <div className="font-bold text-mulberry font-mono text-[10px] uppercase">Preference Rule #104</div>
                  <p className="text-mulberry-muted mt-1">Focus strictly on high-density datacenter silicon; filter consumer smartphone chips.</p>
                </div>
                <div className="p-3 rounded-xl bg-lavender-dusty/40 border border-lavender-dusty">
                  <div className="font-bold text-mulberry font-mono text-[10px] uppercase">Competitor Mandate #208</div>
                  <p className="text-mulberry-muted mt-1">Track AMD open ROCm software ecosystem adoption versus proprietary CUDA lock-in.</p>
                </div>
              </div>
            </div>
          )}

          {activePreviewTab === 'risks' && (
            <div className="space-y-3">
              <div className="text-xs font-mono text-burnt-copper uppercase pb-2 border-b border-subtle-mulberry">
                Strategic Opportunities & Risk Vectors
              </div>
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-eucalyptus/10 border border-eucalyptus/20">
                  <span className="text-[10px] font-mono font-bold text-eucalyptus uppercase">Strategic Opportunity</span>
                  <div className="font-semibold text-mulberry mt-1">Microgrid Co-Location JVs</div>
                  <p className="text-mulberry-muted mt-1">Partner directly with independent power producers to bypass 30-month utility grid queues.</p>
                </div>
                <div className="p-3 rounded-xl bg-copper-burnt/10 border border-copper-burnt/20">
                  <span className="text-[10px] font-mono font-bold text-burnt-copper uppercase">Emerging Risk</span>
                  <div className="font-semibold text-mulberry mt-1">Export Regulation Tightening</div>
                  <p className="text-mulberry-muted mt-1">Anticipate cross-border dual-use compute license friction on next-generation architectures.</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* 4. HOW IT WORKS: Vertical Animated Journey */}
      <section id="how_it_works" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-subtle-mulberry/40">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-burnt-copper font-semibold">
            End-To-End Architecture
          </span>
          <h2 className="text-3xl font-heading font-bold text-mulberry">
            The Executive Intelligence Journey
          </h2>
          <p className="text-sm text-mulberry-muted">
            From executive preferences to validated strategic action in six deterministic stages.
          </p>
        </div>

        <div className="max-w-3xl mx-auto space-y-8 relative before:absolute before:inset-0 before:left-8 before:w-0.5 before:bg-antique-gold/40">
          {[
            { stage: 'Stage 1', title: 'Executive Preferences & Priorities', desc: 'Sector mandates, competitor watchlists, and focus regions configured in onboarding and stored persistently.', icon: User },
            { stage: 'Stage 2', title: 'Firecrawl Targeted Retrieval', desc: 'Real-time multi-query web discovery querying reputable business publications and corporate disclosures.', icon: Search },
            { stage: 'Stage 3', title: 'Information Cleaning & Deduplication', desc: 'URL normalization, snippet sanitation, and prompt injection defense barriers executed server-side.', icon: Layers },
            { stage: 'Stage 4', title: 'Memento Memory Context Injection', desc: 'Relevant active memory records, prior briefing changes, and feedback directives retrieved and formatted.', icon: Cpu },
            { stage: 'Stage 5', title: 'Structured LLM Reasoning', desc: 'Pydantic schema validation ensures strict 12-section compliance with empirical grounding.', icon: Sparkles },
            { stage: 'Stage 6', title: 'Executive Briefing & Continuous Feedback', desc: 'Editorial reading interface with PDF export, citation tracking, and one-click feedback memory loops.', icon: FileText }
          ].map((item, idx) => {
            const Icon = item.icon;
            return (
              <div key={idx} className="relative flex items-start gap-6 pl-4 group">
                <div className="w-9 h-9 rounded-full bg-mulberry text-champagne-sand flex items-center justify-center shrink-0 border-2 border-antique-gold shadow-md z-10 transition-transform group-hover:scale-110">
                  <Icon className="w-4 h-4 text-antique-gold" />
                </div>
                <div className="flex-1 p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm group-hover:shadow-md transition-shadow">
                  <span className="text-[11px] font-mono text-antique-gold font-bold uppercase">{item.stage}</span>
                  <h4 className="text-base font-heading font-bold text-mulberry mt-0.5 mb-1">{item.title}</h4>
                  <p className="text-xs text-mulberry-muted leading-relaxed">{item.desc}</p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* 5. TECHNOLOGY SECTION */}
      <section id="technology" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20 border-t border-subtle-mulberry/40">
        <div className="text-center max-w-2xl mx-auto mb-16 space-y-3">
          <span className="text-xs font-mono uppercase tracking-wider text-eucalyptus font-semibold">
            Technology Stack
          </span>
          <h2 className="text-3xl font-heading font-bold text-mulberry">
            Engineered with Production-Grade Precision
          </h2>
        </div>

        <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
          {[
            { name: 'Firecrawl API', role: 'Real-Time Web Intelligence', tag: 'Web Engine' },
            { name: 'Memento SDK', role: 'Persistent Local Memory', tag: 'Memory Layer' },
            { name: 'Gemini 2.0 / OpenAI', role: 'Generative Synthesis', tag: 'LLM Core' },
            { name: 'FastAPI + Python', role: 'Async Enterprise Backend', tag: 'REST API' },
            { name: 'React + Tailwind', role: 'Editorial UI / UX', tag: 'Frontend' },
          ].map((tech, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm text-center">
              <span className="text-[10px] font-mono text-antique-gold font-semibold uppercase">{tech.tag}</span>
              <div className="font-heading font-bold text-sm text-mulberry mt-1 mb-1">{tech.name}</div>
              <p className="text-[11px] text-mulberry-muted">{tech.role}</p>
            </div>
          ))}
        </div>
      </section>

      {/* 6. DRAMATIC FINAL CTA */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="rounded-3xl bg-mulberry p-10 md:p-16 text-center text-champagne-sand relative overflow-hidden shadow-2xl border border-antique-gold/30">
          <div className="absolute inset-0 bg-radial-at-c from-muted-plum/30 via-mulberry to-deep-aubergine pointer-events-none" />
          <div className="relative z-10 max-w-2xl mx-auto space-y-6">
            <h2 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight text-champagne-sand">
              The right information changes everything.
            </h2>
            <p className="text-base text-lavender-dusty leading-relaxed">
              Stay informed. Understand faster. Decide with better context.
            </p>
            <div className="pt-2">
              <button
                onClick={onLaunchWorkspace}
                className="px-8 py-4 rounded-2xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand font-bold text-sm shadow-xl hover:shadow-2xl transition-all duration-200 inline-flex items-center gap-3"
              >
                <span>Enter Your Intelligence Workspace</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* 7. MULTI-COLUMN FOOTER */}
      <footer className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-12 pb-6 border-t border-subtle-mulberry/40 text-xs text-mulberry-muted">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          <div>
            <div className="font-heading font-bold text-mulberry text-sm mb-3">ExecutiveIntel AI</div>
            <p className="text-xs leading-relaxed text-mulberry-muted">
              Personalized enterprise business briefings combining Firecrawl web retrieval, Memento persistent memory, and Generative AI.
            </p>
          </div>
          <div>
            <div className="font-semibold text-mulberry mb-3">Intelligence Streams</div>
            <ul className="space-y-2">
              <li>Market Intelligence</li>
              <li>Competitor Watch</li>
              <li>Technology Radar</li>
              <li>Customer Trends</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-mulberry mb-3">Technology</div>
            <ul className="space-y-2">
              <li>Firecrawl Python SDK</li>
              <li>Memento Persistent Memory</li>
              <li>FastAPI Async Engine</li>
              <li>Pydantic Structured Output</li>
            </ul>
          </div>
          <div>
            <div className="font-semibold text-mulberry mb-3">Academic Alignment</div>
            <p className="leading-relaxed">
              Engineered for academic evaluation, demonstrating empirical evidence grounding, LLM prompt engineering, and context-aware persistent memory.
            </p>
          </div>
        </div>
        <div className="pt-6 border-t border-subtle-mulberry flex flex-col sm:flex-row items-center justify-between gap-4 text-[11px] font-mono">
          <span>© 2026 ExecutiveIntel AI. All rights reserved.</span>
          <span className="text-antique-gold">Intelligence that remembers. Insights that matter.</span>
        </div>
      </footer>
    </div>
  );
};
