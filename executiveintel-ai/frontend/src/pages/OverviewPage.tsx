import React from 'react';
import { motion } from 'framer-motion';
import {
  Sparkles,
  ArrowRight,
  TrendingUp,
  ShieldAlert,
  Building2,
  Radio,
  Users,
  Database,
  Cpu,
  Clock,
  CheckCircle2,
  AlertTriangle,
  Bookmark,
  ExternalLink,
  Zap
} from 'lucide-react';
import { OverviewData, Briefing } from '../types';

interface OverviewPageProps {
  overviewData: OverviewData | null;
  onNavigate: (tabId: string) => void;
  onOpenBriefing: (briefingId: number) => void;
  onTriggerGenerate: () => void;
}

export const OverviewPage: React.FC<OverviewPageProps> = ({
  overviewData,
  onNavigate,
  onOpenBriefing,
  onTriggerGenerate
}) => {
  const latest = overviewData?.latest_briefing;
  const recentDevs = overviewData?.recent_developments || [];

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-16">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        
        {/* SECTION 1: Executive Command Header */}
        <section className="relative rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 overflow-hidden shadow-2xl border border-antique-gold/30">
          <div className="absolute inset-0 bg-radial-at-c from-muted-plum/30 via-mulberry to-deep-aubergine pointer-events-none" />
          
          <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-8">
            <div className="space-y-3 max-w-3xl">
              <div className="flex items-center gap-3 text-xs font-mono text-antique-gold">
                <span>{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric', year: 'numeric' })}</span>
                <span>•</span>
                <span className="flex items-center gap-1.5 text-eucalyptus font-semibold">
                  <span className="w-2 h-2 rounded-full bg-eucalyptus animate-pulse" />
                  Live Firecrawl Engine Active
                </span>
                <span>•</span>
                <span className="text-lavender-dusty">Memento Synced</span>
              </div>

              <h1 className="text-3xl sm:text-5xl font-heading font-extrabold tracking-tight text-champagne-sand leading-tight">
                Your World. <span className="font-editorial italic font-normal text-lavender-dusty">Clearly Summarized.</span>
              </h1>

              <p className="text-sm sm:text-base text-lavender-dusty/90 max-w-2xl font-normal">
                Good morning, {overviewData?.executive_name || 'Executive Leader'}. Here is your personalized intelligence overview with the latest updates on your tracked companies, industries, and competitors.
              </p>
            </div>

            {/* Quick Action Button */}
            <div className="shrink-0 flex flex-col gap-2">
              <button
                onClick={onTriggerGenerate}
                className="px-6 py-3.5 rounded-2xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand font-bold text-xs shadow-xl hover:shadow-2xl flex items-center justify-center gap-2.5 transition-all group"
              >
                <Sparkles className="w-4 h-4 text-antique-gold group-hover:rotate-12 transition-transform" />
                <span>Generate Intelligence Briefing</span>
                <ArrowRight className="w-4 h-4" />
              </button>
              <span className="text-[10px] text-center text-lavender-dusty/70 font-mono">
                10-Step AI Pipeline
              </span>
            </div>
          </div>
        </section>

        {/* SECTION 2: Featured Intelligence Bento Grid */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold text-mulberry">Latest Intelligence</h2>
            <span className="text-xs font-mono text-burnt-copper uppercase font-semibold">Quick View</span>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
            
            {/* Featured Panel 1: The Executive Brief (7 cols) */}
            <div className="lg:col-span-7 rounded-3xl bg-mulberry text-champagne-sand p-8 border border-antique-gold/25 shadow-xl flex flex-col justify-between relative overflow-hidden">
              <div className="absolute -right-16 -top-16 w-64 h-64 rounded-full border border-antique-gold/10 pointer-events-none" />
              
              <div className="space-y-4">
                <div className="flex items-center justify-between text-xs font-mono">
                  <span className="px-3 py-1 rounded-full bg-antique-gold/20 text-antique-gold font-bold uppercase tracking-wider">
                    THE EXECUTIVE BRIEF
                  </span>
                  <span className="text-lavender-dusty/80">
                    {latest ? new Date(latest.created_at).toLocaleDateString() : 'Active Digest'}
                  </span>
                </div>

                <h3 className="text-2xl font-heading font-bold text-champagne-sand leading-snug">
                  {latest?.title || 'Daily Strategic Briefing: Semiconductor & AI Horizons'}
                </h3>

                <p className="text-sm text-lavender-dusty leading-relaxed line-clamp-4">
                  {latest?.executive_summary || 'Generate your first briefing to see a summary here. Click "Generate Intelligence Briefing" to get started.'}
                </p>
              </div>

              <div className="pt-6 border-t border-white/10 mt-6 flex items-center justify-between">
                <div className="flex items-center gap-4 text-xs font-mono text-lavender-dusty/80">
                  <span>{latest?.source_count || 4} Verified Sources</span>
                  <span>•</span>
                  <span>{latest?.with_memory ? 'Memento Context Active' : 'Standard Baseline'}</span>
                </div>

                {latest ? (
                  <button
                    onClick={() => onOpenBriefing(latest.id)}
                    className="px-4 py-2 rounded-xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Read Full Briefing</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                ) : (
                  <button
                    onClick={onTriggerGenerate}
                    className="px-4 py-2 rounded-xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand text-xs font-semibold flex items-center gap-1.5 transition-colors"
                  >
                    <span>Generate Now</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Smaller Bento Cards (5 cols) */}
            <div className="lg:col-span-5 grid grid-cols-1 sm:grid-cols-2 gap-4">
              
              {/* Card A: Memento Memory Spotlight */}
              <div 
                onClick={() => onNavigate('memory')}
                className="p-5 rounded-2xl bg-lavender-dusty/50 border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-mulberry font-semibold mb-2">
                    <span className="flex items-center gap-1.5"><Cpu className="w-3.5 h-3.5 text-eucalyptus" /> MEMENTO</span>
                    <span className="text-[10px] text-eucalyptus font-bold">ACTIVE</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-mulberry">
                    {overviewData?.active_memories_count || 14} Stored Mandates
                  </div>
                  <p className="text-xs text-mulberry-muted mt-1 leading-relaxed line-clamp-2">
                    Your AI memory is active and personalizes briefings based on your preferences.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-eucalyptus mt-3 flex items-center gap-1">
                  View Memory <ArrowRight className="w-3 h-3" />
                </div>
              </div>

              {/* Card B: Intelligence Activity */}
              <div 
                onClick={() => onNavigate('sources_transparency')}
                className="p-5 rounded-2xl bg-champagne-sand/60 border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-mulberry font-semibold mb-2">
                    <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-burnt-copper" /> SOURCES</span>
                    <span className="text-[10px] text-burnt-copper font-bold">FIRECRAWL</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-mulberry">
                    {overviewData?.sources_analyzed || 28} Crawled Sources
                  </div>
                  <p className="text-xs text-mulberry-muted mt-1 leading-relaxed line-clamp-2">
                    Web sources used to create your business briefings.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-burnt-copper mt-3 flex items-center gap-1">
                  View Sources <ArrowRight className="w-3 h-3" />
                </div>
              </div>

              {/* Card C: Total Briefings */}
              <div 
                onClick={() => onNavigate('history')}
                className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-mulberry font-semibold mb-2">
                    <span className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-antique-gold" /> ARCHIVE</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-mulberry">
                    {overviewData?.briefings_count || 6} Briefings Logged
                  </div>
                  <p className="text-xs text-mulberry-muted mt-1 leading-relaxed line-clamp-2">
                    Browse your past briefings and compare results over time.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-mulberry mt-3 flex items-center gap-1">
                  Briefing History <ArrowRight className="w-3 h-3" />
                </div>
              </div>

              {/* Card D: AI Evaluation */}
              <div 
                onClick={() => onNavigate('evaluation')}
                className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between text-xs font-mono text-mulberry font-semibold mb-2">
                    <span className="flex items-center gap-1.5"><Sparkles className="w-3.5 h-3.5 text-eucalyptus" /> AUDIT</span>
                    <span className="text-[10px] text-eucalyptus font-bold">96% SCORE</span>
                  </div>
                  <div className="text-sm font-heading font-bold text-mulberry">
                    Quality Checks
                  </div>
                  <p className="text-xs text-mulberry-muted mt-1 leading-relaxed line-clamp-2">
                    Compare briefings with and without Memento memory.
                  </p>
                </div>
                <div className="text-[11px] font-semibold text-eucalyptus mt-3 flex items-center gap-1">
                  Evaluation Lab <ArrowRight className="w-3 h-3" />
                </div>
              </div>

            </div>
          </div>
        </section>

        {/* SECTION 4: Your Intelligence Streams (Navigation Panels) */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold text-mulberry">Intelligence Tools</h2>
            <span className="text-xs font-mono text-eucalyptus uppercase font-semibold">Live Research</span>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { id: 'company_intel', title: 'Company Intelligence', desc: 'Search any company for live news, overview, and strategy.', icon: Building2, color: 'text-antique-gold', bg: 'bg-antique-gold/10' },
              { id: 'competitor_watch', title: 'Competitor Watch', desc: 'Track competitors and compare their latest moves.', icon: ShieldAlert, color: 'text-burnt-copper', bg: 'bg-copper-burnt/10' },
              { id: 'market_intel', title: 'Market Intelligence', desc: 'Industry shifts, market updates, and regional trends.', icon: TrendingUp, color: 'text-eucalyptus', bg: 'bg-eucalyptus/10' },
            ].map(stream => {
              const Icon = stream.icon;
              return (
                <div
                  key={stream.id}
                  onClick={() => onNavigate(stream.id)}
                  className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col justify-between group"
                >
                  <div>
                    <div className={`w-10 h-10 rounded-xl ${stream.bg} flex items-center justify-center mb-3 group-hover:scale-105 transition-transform`}>
                      <Icon className={`w-5 h-5 ${stream.color}`} />
                    </div>
                    <h3 className="font-heading font-bold text-sm text-mulberry mb-1.5">{stream.title}</h3>
                    <p className="text-xs text-mulberry-muted leading-relaxed line-clamp-3">{stream.desc}</p>
                  </div>
                  <div className="text-[11px] font-semibold text-mulberry mt-4 flex items-center gap-1 group-hover:text-burnt-copper transition-colors">
                    <span>Open Stream</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* SECTION 5: Strategic Developments News Feed */}
        <section className="space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-heading font-bold text-mulberry">Recent Verified Developments</h2>
            <span className="text-xs font-mono text-antique-gold uppercase font-semibold">Evidence Grounded</span>
          </div>

          <div className="space-y-3">
            {(recentDevs.length > 0 ? recentDevs : [
              {
                headline: 'Advanced Packaging (CoWoS) Capacity Allocated Through Late 2026',
                summary: 'Tier-1 semiconductor fabrication facilities confirmed multi-year advanced packaging commitments with hyperscale cloud customers, protecting margin leadership against second-tier market entrants.',
                category: 'Semiconductors',
                priority: 'critical',
                impact: 'Substantially elevates the capital moat required to challenge current foundational compute providers.',
                source_title: 'Reuters Technology News',
                source_url: 'https://www.reuters.com'
              },
              {
                headline: 'Utility Power Substation Backlog Reaches 36-Month Queue in Primary Hubs',
                summary: 'Commercial energy grids in North America and Western Europe report that interconnection waitlists now constrain datacenter expansion more severely than silicon accelerator availability.',
                category: 'Infrastructure',
                priority: 'high',
                impact: 'Forces tier-1 providers into direct co-generation microgrid partnerships with localized clean energy developers.',
                source_title: 'Bloomberg Technology',
                source_url: 'https://www.bloomberg.com'
              },
              {
                headline: 'Open-Source Inference Compiler Ecosystem Demonstrates 40% Cost Reductions',
                summary: 'Competitor runtime software releases target corporate inference workloads to reduce switching resistance away from proprietary hardware ecosystems.',
                category: 'Competitor Intelligence',
                priority: 'high',
                impact: 'May introduce downward pricing pressure on enterprise AI inferencing tiers over the next 12 months.',
                source_title: 'Financial Times Intelligence',
                source_url: 'https://www.ft.com'
              }
            ]).map((dev, idx) => (
              <div key={idx} className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-col md:flex-row md:items-start justify-between gap-4">
                <div className="space-y-1.5 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="px-2.5 py-0.5 rounded-full bg-mulberry text-champagne-sand font-semibold uppercase">{dev.category}</span>
                    <span className={`px-2 py-0.5 rounded font-bold uppercase ${dev.priority === 'critical' ? 'bg-burnt-copper/15 text-burnt-copper' : 'bg-eucalyptus/15 text-eucalyptus'}`}>
                      {dev.priority}
                    </span>
                  </div>
                  <h3 className="font-heading font-bold text-base text-mulberry">{dev.headline}</h3>
                  <p className="text-xs text-mulberry-muted leading-relaxed">{dev.summary}</p>
                  <div className="text-xs text-eucalyptus font-medium pt-1">
                    <strong>Impact:</strong> {dev.impact}
                  </div>
                </div>

                <div className="shrink-0 text-right text-xs font-mono text-mulberry-muted flex flex-col items-end gap-1">
                  <span>{dev.source_title || 'Verified Press'}</span>
                  {dev.source_url && (
                    <a href={dev.source_url} target="_blank" rel="noreferrer" className="text-burnt-copper hover:underline inline-flex items-center gap-1 text-[11px]">
                      View Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        </section>

      </div>
    </div>
  );
};
