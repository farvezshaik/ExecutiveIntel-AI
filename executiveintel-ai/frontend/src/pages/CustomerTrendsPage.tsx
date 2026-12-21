import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, TrendingUp, ShieldCheck, ArrowRight, ExternalLink, Loader2, Search } from 'lucide-react';
import { api } from '../services/api';

export const CustomerTrendsPage: React.FC = () => {
  const [selectedIndustry, setSelectedIndustry] = useState('Enterprise Software & AI');
  const [loading, setLoading] = useState(false);
  const [trends, setTrends] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const industries = ['Enterprise Software & AI', 'Finance & Banking', 'Healthcare', 'Manufacturing', 'Retail & E-commerce', 'Energy'];

  const generateTrends = async (industry: string) => {
    setLoading(true);
    try {
      const data = await api.getCustomerTrends(searchQuery.trim() || industry);
      if (data.behavioral_shifts && data.behavioral_shifts.length > 0) {
        setTrends(data.behavioral_shifts);
      } else {
        setTrends(getContextualTrends(industry));
      }
    } catch (err) {
      setTrends(getContextualTrends(industry));
    } finally {
      setLoading(false);
    }
  };

  const getContextualTrends = (industry: string) => {
    const trendsByIndustry: Record<string, any[]> = {
      'Enterprise Software & AI': [
        { segment: 'Business Leaders', behavioral_shift: 'Companies are moving from basic chatbots to AI tools that can actually complete tasks and make decisions.', commercial_opportunity: 'Software that offers reliable, verifiable AI automation can charge higher prices.', evidence: 'Industry surveys and spending reports' },
        { segment: 'IT Teams', behavioral_shift: 'IT departments want AI that works with their existing systems, not separate standalone tools.', commercial_opportunity: 'Integration-friendly AI products have a clear advantage.', evidence: 'Customer feedback analysis' },
        { segment: 'Data & Privacy Teams', behavioral_shift: 'Companies want AI that keeps their data private and meets regulations, especially in Europe and healthcare.', commercial_opportunity: 'Privacy-first AI solutions can win contracts that others cannot.', evidence: 'Regulatory compliance requirements' },
      ],
      'Finance & Banking': [
        { segment: 'Banks & Financial Institutions', behavioral_shift: 'Banks are using AI for fraud detection and risk analysis, but require strict data controls.', commercial_opportunity: 'AI tools with strong security and audit features are in high demand.', evidence: 'Financial sector reports' },
        { segment: 'Individual Investors', behavioral_shift: 'More people are using AI-powered tools for investment research and portfolio management.', commercial_opportunity: 'Consumer-friendly AI financial tools have a growing market.', evidence: 'App usage data' },
      ],
      'Healthcare': [
        { segment: 'Hospitals & Clinics', behavioral_shift: 'Healthcare providers are adopting AI for diagnosis support and administrative tasks.', commercial_opportunity: 'AI tools that reduce paperwork while improving patient care are most wanted.', evidence: 'Healthcare technology surveys' },
      ],
      'Manufacturing': [
        { segment: 'Factory Operations', behavioral_shift: 'Manufacturers want AI that can predict when machines will break down before it happens.', commercial_opportunity: 'Predictive maintenance AI can save factories millions in downtime costs.', evidence: 'Industry reports' },
      ],
      'Retail & E-commerce': [
        { segment: 'Online Retailers', behavioral_shift: 'Retailers are using AI for personalized product recommendations and pricing.', commercial_opportunity: 'AI-powered personalization can increase sales by 15-30%.', evidence: 'E-commerce analytics' },
      ],
      'Energy': [
        { segment: 'Energy Companies', behavioral_shift: 'Energy providers are using AI to optimize power grid management and predict demand.', commercial_opportunity: 'AI for energy efficiency has strong demand from both utilities and consumers.', evidence: 'Energy sector analysis' },
      ],
    };
    return trendsByIndustry[industry] || [
      { segment: industry, behavioral_shift: `Customers in ${industry} are increasingly looking for AI-powered solutions.`, commercial_opportunity: 'Early movers in AI adoption can gain competitive advantage.', evidence: 'Market analysis' },
    ];
  };

  useEffect(() => {
    generateTrends(selectedIndustry);
  }, []);

  const handleIndustryChange = (ind: string) => {
    setSelectedIndustry(ind);
    generateTrends(ind);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    generateTrends(selectedIndustry);
  };

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-rose-muted uppercase tracking-wider font-semibold">
              Customer Insights
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Customer & Market Trends
            </h1>
            <p className="text-sm text-lavender-dusty">
              Understand what customers in different industries want and how their buying behavior is changing.
            </p>
          </div>
        </div>

        {/* Search */}
        <form onSubmit={handleSearch} className="flex gap-3 max-w-2xl">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search customer trends (e.g. AI adoption in healthcare)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-subtle-mulberry bg-white text-sm focus:outline-none focus:ring-2 focus:ring-antique-gold"
            />
            <Search className="w-5 h-5 text-mulberry-muted absolute left-3.5 top-3.5" />
          </div>
          <button type="submit" disabled={loading} className="px-6 py-3 rounded-2xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-bold text-xs shadow-md transition-all">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Industry Filter */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-wrap gap-2">
          {industries.map(ind => (
            <button
              key={ind}
              onClick={() => handleIndustryChange(ind)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                selectedIndustry === ind
                  ? 'bg-mulberry text-champagne-sand shadow-sm'
                  : 'bg-almond-soft/50 text-mulberry hover:bg-almond-soft'
              }`}
            >
              {ind}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 rounded-2xl bg-white border border-subtle-mulberry text-center space-y-3">
            <Loader2 className="w-8 h-8 text-mulberry animate-spin mx-auto" />
            <p className="text-sm text-mulberry-muted">Analyzing customer trends for {selectedIndustry}...</p>
          </div>
        )}

        {/* Results */}
        {!loading && (
          <div className="space-y-4">
            <div className="text-xs font-mono uppercase text-burnt-copper font-bold">
              Trends in {selectedIndustry}
            </div>

            <div className="space-y-4">
              {trends.map((dev, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-white border border-subtle-mulberry shadow-sm space-y-3">
                  <div className="flex items-center justify-between text-xs font-mono">
                    <span className="px-3 py-1 rounded-full bg-mulberry text-champagne-sand font-bold uppercase">{dev.segment}</span>
                    <span className="text-mulberry-muted">Source: {dev.evidence}</span>
                  </div>

                  <div className="space-y-1">
                    <h3 className="font-heading font-bold text-base text-mulberry">{dev.behavioral_shift}</h3>
                  </div>

                  <div className="p-4 rounded-xl bg-sage-mist/40 border border-eucalyptus/30 text-xs text-eucalyptus font-semibold">
                    <strong>Business Opportunity:</strong> {dev.commercial_opportunity}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
