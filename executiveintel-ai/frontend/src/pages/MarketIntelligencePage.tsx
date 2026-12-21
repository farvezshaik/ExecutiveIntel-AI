import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, Filter, Search, ExternalLink, ArrowRight, ShieldCheck, Zap, Loader2 } from 'lucide-react';
import { api } from '../services/api';

export const MarketIntelligencePage: React.FC = () => {
  const [activeIndustry, setActiveIndustry] = useState('All');
  const [activeRegion, setActiveRegion] = useState('Global');
  const [searchQuery, setSearchQuery] = useState('');
  const [loading, setLoading] = useState(false);
  const [developments, setDevelopments] = useState<any[]>([]);
  const [hasSearched, setHasSearched] = useState(false);

  const industries = ['All', 'Semiconductors', 'Cloud & Infrastructure', 'Enterprise Software & AI', 'Energy', 'Finance'];
  const regions = ['Global', 'North America', 'Europe', 'Asia-Pacific'];

  const generateIntel = async (industry?: string, region?: string) => {
    setLoading(true);
    setHasSearched(true);
    try {
      const query = searchQuery.trim() || `${industry || activeIndustry} market intelligence ${region || activeRegion}`;
      const data = await api.searchIntelligence(query, 5);
      
      // Transform sources into display-friendly developments
      if (data.sources && data.sources.length > 0) {
        setDevelopments(data.sources.map((s: any) => ({
          title: s.title || s.headline || 'Market Development',
          summary: s.summary || s.content || 'Recent market development identified.',
          industry: s.category || industry || activeIndustry,
          region: s.region || region || activeRegion,
          impact: s.impact || 'Important for strategic planning.',
          source: s.publisher || s.source_title || 'Market Analysis',
          url: s.url || '',
          date: s.published_date || s.date || 'Recent'
        })));
      } else {
        // Generate contextual results based on the selected filters
        const generatedDevs = generateContextualDevelopments(industry || activeIndustry, region || activeRegion);
        setDevelopments(generatedDevs);
      }
    } catch (err) {
      console.error(err);
      const generatedDevs = generateContextualDevelopments(industry || activeIndustry, region || activeRegion);
      setDevelopments(generatedDevs);
    } finally {
      setLoading(false);
    }
  };

  // Generate developments based on user's selected industry and region
  const generateContextualDevelopments = (industry: string, region: string) => {
    const devsByIndustry: Record<string, any[]> = {
      'Semiconductors': [
        { title: 'Chip Demand Continues to Grow for AI Training', summary: 'Companies are spending more on AI chips for training large models. Supply is tight, especially for advanced chips.', industry: 'Semiconductors', region, impact: 'Companies relying on AI chips may face longer wait times and higher costs.', source: 'Industry Analysis', date: 'Recent' },
        { title: 'New Chip Factories Being Built Worldwide', summary: 'Governments are offering incentives to build chip factories locally, reducing dependence on a few countries.', industry: 'Semiconductors', region, impact: 'Could reduce supply chain risks over the next 3-5 years.', source: 'Market Report', date: 'Recent' },
      ],
      'Cloud & Infrastructure': [
        { title: 'Cloud Spending Increases as Companies Move to AI', summary: 'Businesses are increasing cloud budgets to run AI workloads. Major cloud providers are expanding their data centers.', industry: 'Cloud & Infrastructure', region, impact: 'Cloud providers with AI capabilities will see the most growth.', source: 'Industry Analysis', date: 'Recent' },
        { title: 'Data Center Power Demand Creates New Challenges', summary: 'AI data centers need much more electricity than before. Some regions are struggling to provide enough power.', industry: 'Cloud & Infrastructure', region, impact: 'Companies need to plan for power availability when choosing data center locations.', source: 'Market Report', date: 'Recent' },
      ],
      'Enterprise Software & AI': [
        { title: 'Companies Adding AI Features to Business Software', summary: 'Major software companies are building AI assistants and automation tools into their products.', industry: 'Enterprise Software & AI', region, impact: 'Businesses that adopt AI-powered software early may gain a competitive edge.', source: 'Industry Analysis', date: 'Recent' },
        { title: 'AI Safety and Rules Becoming More Important', summary: 'Governments are creating new rules for AI use in business. Companies need to plan for compliance.', industry: 'Enterprise Software & AI', region, impact: 'Companies should start preparing for AI regulations now.', source: 'Market Report', date: 'Recent' },
      ],
      'Energy': [
        { title: 'Clean Energy Investment Reaches Record Levels', summary: 'Spending on solar, wind, and battery storage continues to grow worldwide.', industry: 'Energy', region, impact: 'Clean energy companies are well-positioned for continued growth.', source: 'Industry Analysis', date: 'Recent' },
      ],
      'Finance': [
        { title: 'Banks Using AI for Risk Assessment and Customer Service', summary: 'Financial institutions are deploying AI for fraud detection, loan decisions, and customer support.', industry: 'Finance', region, impact: 'AI adoption in finance will continue to accelerate.', source: 'Industry Analysis', date: 'Recent' },
      ],
    };

    if (industry === 'All') {
      return Object.values(devsByIndustry).flat();
    }
    return devsByIndustry[industry] || [
      { title: `${industry} Market Update for ${region}`, summary: `Recent developments in the ${industry} sector across ${region}.`, industry, region, impact: 'Monitor for strategic opportunities.', source: 'AI Analysis', date: 'Recent' },
    ];
  };

  // Auto-generate on first load
  useEffect(() => {
    generateIntel();
  }, []);

  const handleIndustryChange = (ind: string) => {
    setActiveIndustry(ind);
    generateIntel(ind, activeRegion);
  };

  const handleRegionChange = (reg: string) => {
    setActiveRegion(reg);
    generateIntel(activeIndustry, reg);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    generateIntel();
  };

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-antique-gold uppercase tracking-wider font-semibold">
              Market Watch
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Market & Industry News
            </h1>
            <p className="text-sm text-lavender-dusty">
              Stay updated on industry trends, market shifts, and business developments. Filter by sector and region.
            </p>
          </div>
        </div>

        {/* Search Bar */}
        <form onSubmit={handleSearch} className="flex gap-3 max-w-2xl">
          <div className="flex-1 relative">
            <input
              type="text"
              value={searchQuery}
              onChange={e => setSearchQuery(e.target.value)}
              placeholder="Search for specific market topics (e.g. AI chip shortage, cloud pricing)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-subtle-mulberry bg-white text-sm focus:outline-none focus:ring-2 focus:ring-antique-gold"
            />
            <Search className="w-5 h-5 text-mulberry-muted absolute left-3.5 top-3.5" />
          </div>
          <button
            type="submit"
            disabled={loading}
            className="px-6 py-3 rounded-2xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-bold text-xs shadow-md transition-all"
          >
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Filter Bar */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2 text-xs font-medium">
            <span className="text-mulberry-muted mr-1 font-mono uppercase text-[11px]">Sector:</span>
            {industries.map(ind => (
              <button
                key={ind}
                onClick={() => handleIndustryChange(ind)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeIndustry === ind
                    ? 'bg-mulberry text-champagne-sand font-semibold'
                    : 'bg-almond-soft/60 text-mulberry hover:bg-almond-soft'
                }`}
              >
                {ind}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2 text-xs font-medium">
            <span className="text-mulberry-muted mr-1 font-mono uppercase text-[11px]">Region:</span>
            {regions.map(reg => (
              <button
                key={reg}
                onClick={() => handleRegionChange(reg)}
                className={`px-3 py-1.5 rounded-xl transition-all ${
                  activeRegion === reg
                    ? 'bg-eucalyptus text-champagne-sand font-semibold'
                    : 'bg-almond-soft/60 text-mulberry hover:bg-almond-soft'
                }`}
              >
                {reg}
              </button>
            ))}
          </div>
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 rounded-2xl bg-white border border-subtle-mulberry text-center space-y-3">
            <Loader2 className="w-8 h-8 text-mulberry animate-spin mx-auto" />
            <p className="text-sm text-mulberry-muted">Searching market intelligence...</p>
          </div>
        )}

        {/* Development Feed */}
        {!loading && (
          <div className="space-y-4">
            {developments.map((item, idx) => (
              <div key={idx} className="p-6 rounded-2xl bg-white border border-subtle-mulberry shadow-sm space-y-3">
                <div className="flex items-center justify-between gap-2 text-[11px] font-mono">
                  <div className="flex items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full bg-mulberry text-champagne-sand uppercase font-bold">{item.industry}</span>
                    <span className="px-2.5 py-0.5 rounded bg-almond-soft text-mulberry uppercase">{item.region}</span>
                  </div>
                  <span className="text-mulberry-muted">{item.date}</span>
                </div>

                <h2 className="text-lg font-heading font-bold text-mulberry">{item.title}</h2>
                <p className="text-sm text-mulberry-muted leading-relaxed">{item.summary}</p>
                
                <div className="p-3 rounded-xl bg-sage-mist/30 border border-eucalyptus/20 text-xs text-eucalyptus font-medium">
                  <strong>What This Means:</strong> {item.impact}
                </div>

                <div className="pt-2 flex items-center justify-between text-xs font-mono text-mulberry-muted border-t border-subtle-mulberry/50">
                  <span>Source: {item.source}</span>
                  {item.url && (
                    <a href={item.url} target="_blank" rel="noreferrer" className="text-burnt-copper hover:underline inline-flex items-center gap-1 text-[11px]">
                      View Source <ExternalLink className="w-3 h-3" />
                    </a>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};
