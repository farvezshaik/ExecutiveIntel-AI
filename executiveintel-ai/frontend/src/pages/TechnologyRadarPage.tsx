import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Radio, Zap, ExternalLink, ShieldCheck, Cpu, Loader2, Search } from 'lucide-react';
import { api } from '../services/api';

export const TechnologyRadarPage: React.FC = () => {
  const [activeCategory, setActiveCategory] = useState('Generative AI & LLM');
  const [loading, setLoading] = useState(false);
  const [radarItems, setRadarItems] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    'Generative AI & LLM',
    'Semiconductors & Chips',
    'Cloud Computing',
    'Cybersecurity',
    'Robotics & Automation',
    'Clean Energy Tech'
  ];

  const generateRadar = async (category: string) => {
    setLoading(true);
    try {
      const data = await api.getTechRadar(searchQuery.trim() || category);
      if (data.developments && data.developments.length > 0) {
        setRadarItems(data.developments);
      } else {
        setRadarItems(getContextualItems(category));
      }
    } catch (err) {
      setRadarItems(getContextualItems(category));
    } finally {
      setLoading(false);
    }
  };

  const getContextualItems = (category: string) => {
    const itemsByCategory: Record<string, any[]> = {
      'Generative AI & LLM': [
        { title: 'Large Language Models Getting Smaller and Faster', maturity: 'Growing Fast', readiness: 'Production Ready', disruption: 'Smaller AI models can now run on phones and laptops, making AI more accessible to everyone.', implication: 'Companies can use AI without expensive cloud infrastructure.' },
        { title: 'AI Agents That Can Take Actions', maturity: 'Early Stage', readiness: 'Pilot Testing', disruption: 'AI systems that can browse the web, write code, and complete tasks on their own are improving rapidly.', implication: 'Could automate many routine business tasks within 1-2 years.' },
        { title: 'Better Memory for AI Systems', maturity: 'Emerging', readiness: 'Development', disruption: 'New techniques let AI systems remember past conversations and user preferences across sessions.', implication: 'Makes AI assistants more useful and personalized over time.' },
      ],
      'Semiconductors & Chips': [
        { title: 'AI Chips Becoming More Specialized', maturity: 'Scaling Up', readiness: 'Production', disruption: 'Companies are designing chips specifically for AI tasks, which are much faster than general-purpose processors.', implication: 'The demand for specialized AI chips will continue to grow.' },
        { title: 'Advanced Chip Packaging Technologies', maturity: 'Production', readiness: 'High', disruption: 'New ways of stacking and connecting chips are allowing more powerful processors in smaller packages.', implication: 'Chip packaging capacity is becoming as important as chip design.' },
      ],
      'Cloud Computing': [
        { title: 'Edge Computing Growing Alongside Cloud', maturity: 'Growing', readiness: 'Production', disruption: 'Processing data closer to where it is created reduces delays and can improve privacy.', implication: 'Companies need strategies for both cloud and edge computing.' },
        { title: 'Multi-Cloud Strategies Becoming Standard', maturity: 'Mature', readiness: 'Production', disruption: 'Most large companies now use multiple cloud providers to avoid being locked into one vendor.', implication: 'Tools that work across different clouds will be in high demand.' },
      ],
      'Cybersecurity': [
        { title: 'AI-Powered Security Threats and Defenses', maturity: 'Growing', readiness: 'Active', disruption: 'Both attackers and defenders are using AI, creating a new kind of security arms race.', implication: 'Companies need AI-powered security tools to keep up with AI-powered attacks.' },
      ],
      'Robotics & Automation': [
        { title: 'Humanoid Robots Entering Workplaces', maturity: 'Early Stage', readiness: 'Pilot', disruption: 'Companies like Tesla and others are developing robots that can work alongside humans in factories and warehouses.', implication: 'Could transform manufacturing and logistics within 5 years.' },
      ],
      'Clean Energy Tech': [
        { title: 'Battery Technology Improving Rapidly', maturity: 'Scaling', readiness: 'Production', disruption: 'New battery designs offer longer life, faster charging, and lower costs for electric vehicles and energy storage.', implication: 'Accelerates the shift to electric vehicles and renewable energy.' },
      ],
    };
    return itemsByCategory[category] || [
      { title: `${category} Technologies`, maturity: 'Emerging', readiness: 'Varies', disruption: `Recent advances in ${category} are creating new opportunities.`, implication: 'Worth monitoring for strategic planning.' },
    ];
  };

  useEffect(() => {
    generateRadar(activeCategory);
  }, []);

  const handleCategoryChange = (cat: string) => {
    setActiveCategory(cat);
    generateRadar(cat);
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    generateRadar(activeCategory);
  };

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-lavender-dusty uppercase tracking-wider font-semibold">
              Technology Trends
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Technology Radar
            </h1>
            <p className="text-sm text-lavender-dusty">
              Explore emerging technologies, their readiness levels, and what they mean for your business.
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
              placeholder="Search for specific technologies (e.g. quantum computing, AI agents)..."
              className="w-full pl-11 pr-4 py-3 rounded-2xl border border-subtle-mulberry bg-white text-sm focus:outline-none focus:ring-2 focus:ring-antique-gold"
            />
            <Search className="w-5 h-5 text-mulberry-muted absolute left-3.5 top-3.5" />
          </div>
          <button type="submit" disabled={loading} className="px-6 py-3 rounded-2xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-bold text-xs shadow-md transition-all">
            {loading ? 'Searching...' : 'Search'}
          </button>
        </form>

        {/* Category Selector */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-wrap gap-2">
          {categories.map(cat => (
            <button
              key={cat}
              onClick={() => handleCategoryChange(cat)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold transition-all ${
                activeCategory === cat
                  ? 'bg-mulberry text-champagne-sand shadow-sm'
                  : 'bg-almond-soft/50 text-mulberry hover:bg-almond-soft'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* Loading */}
        {loading && (
          <div className="p-12 rounded-2xl bg-white border border-subtle-mulberry text-center space-y-3">
            <Loader2 className="w-8 h-8 text-mulberry animate-spin mx-auto" />
            <p className="text-sm text-mulberry-muted">Analyzing technology trends...</p>
          </div>
        )}

        {/* Results */}
        {!loading && (
          <div className="space-y-4">
            <div className="text-xs font-mono uppercase text-antique-gold font-bold">
              Results for: {activeCategory}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {radarItems.map((item, idx) => (
                <div key={idx} className="p-6 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-col justify-between space-y-4">
                  <div>
                    <div className="flex items-center justify-between text-[11px] font-mono mb-2">
                      <span className="px-2 py-0.5 rounded bg-eucalyptus/10 text-eucalyptus font-bold uppercase">{item.maturity}</span>
                      <span className="text-mulberry-muted">Readiness: {item.readiness}</span>
                    </div>
                    <h3 className="font-heading font-bold text-base text-mulberry">{item.title}</h3>
                    <p className="text-xs text-mulberry-muted mt-2 leading-relaxed">{item.disruption}</p>
                  </div>

                  <div className="p-3 rounded-xl bg-lavender-soft border border-antique-gold/20 text-xs text-mulberry">
                    <strong>What This Means:</strong> {item.implication}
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
