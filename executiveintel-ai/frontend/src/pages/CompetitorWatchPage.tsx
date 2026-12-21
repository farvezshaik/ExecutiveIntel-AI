import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { ShieldAlert, Plus, X, ArrowRight, ExternalLink, Zap, AlertTriangle, Loader2, Search, Building2 } from 'lucide-react';
import { api } from '../services/api';

const KNOWN_COMPANIES = [
  'NVIDIA', 'AMD', 'Intel', 'Microsoft', 'Google', 'Apple', 'Amazon', 'Meta', 'Tesla', 'Samsung',
  'TSMC', 'Qualcomm', 'Broadcom', 'IBM', 'Oracle', 'Salesforce', 'Adobe', 'Netflix', 'Uber',
  'OpenAI', 'Anthropic', 'DeepMind', 'Hugging Face', 'Mistral AI', 'Databricks', 'Snowflake',
  'CrowdStrike', 'Palo Alto Networks', 'Cloudflare', 'ServiceNow', 'Workday', 'SAP', 'Accenture',
  'Dell Technologies', 'HP', 'Cisco', 'ARM Holdings', 'Micron Technology', 'SK Hynix', 'MediaTek',
  'Sony', 'Tencent', 'Alibaba', 'Baidu', 'ByteDance', 'SpaceX', 'Palantir', 'Rivian', 'BYD'
];

export const CompetitorWatchPage: React.FC = () => {
  const [competitors, setCompetitors] = useState<string[]>(['AMD', 'Google DeepMind', 'Amazon AWS']);
  const [newComp, setNewComp] = useState('');
  const [selectedComp, setSelectedComp] = useState('AMD');
  const [loading, setLoading] = useState(false);
  const [compData, setCompData] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  // Autocomplete
  useEffect(() => {
    if (newComp.trim().length >= 1) {
      const filtered = KNOWN_COMPANIES.filter(c =>
        c.toLowerCase().includes(newComp.toLowerCase()) && !competitors.includes(c)
      ).slice(0, 6);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [newComp, competitors]);

  // Generate competitor analysis when selected competitor changes
  useEffect(() => {
    if (selectedComp) {
      generateAnalysis(selectedComp);
    }
  }, [selectedComp]);

  const generateAnalysis = async (competitor: string) => {
    setLoading(true);
    setCompData(null);
    const minWait = new Promise(resolve => setTimeout(resolve, 1200));
    try {
      const [data] = await Promise.all([
        api.getCompetitorIntel([competitor]),
        minWait
      ]);
      setCompData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const addComp = (name?: string) => {
    const val = (name || newComp).trim();
    if (val && !competitors.includes(val)) {
      setCompetitors([...competitors, val]);
      setSelectedComp(val);
      setNewComp('');
      setShowSuggestions(false);
    }
  };

  const removeComp = (c: string) => {
    const updated = competitors.filter(x => x !== c);
    setCompetitors(updated);
    if (selectedComp === c && updated.length > 0) {
      setSelectedComp(updated[0]);
    }
  };

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-burnt-copper uppercase tracking-wider font-semibold">
              Competitive Intelligence
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Competitor Watch
            </h1>
            <p className="text-sm text-lavender-dusty">
              Track and analyze competitors. Add any company to your watchlist and get AI-generated insights on their strategy and recent moves.
            </p>
          </div>
        </div>

        {/* Competitor Selection Strip */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-wrap items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-2">
            {competitors.map(c => (
              <button
                key={c}
                onClick={() => setSelectedComp(c)}
                className={`px-4 py-2 rounded-xl text-xs font-semibold flex items-center gap-2 transition-all ${
                  selectedComp === c
                    ? 'bg-copper-burnt text-white shadow-md'
                    : 'bg-almond-soft text-mulberry hover:bg-almond-soft/80'
                }`}
              >
                <span>{c}</span>
                <span onClick={(e) => { e.stopPropagation(); removeComp(c); }} className="hover:text-red-300">
                  <X className="w-3.5 h-3.5" />
                </span>
              </button>
            ))}
          </div>

          <div className="flex gap-2 relative">
            <div className="relative">
              <input
                ref={inputRef}
                type="text"
                value={newComp}
                onChange={e => setNewComp(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addComp(); }}}
                onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                placeholder="Add competitor..."
                className="px-3 py-1.5 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/40 w-48"
              />
              {showSuggestions && (
                <div className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-subtle-mulberry rounded-xl shadow-lg overflow-hidden">
                  {suggestions.map((s, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => addComp(s)}
                      className="w-full px-3 py-2 text-left text-xs hover:bg-almond-soft transition-colors flex items-center gap-2 border-b border-subtle-mulberry/30 last:border-0"
                    >
                      <Building2 className="w-3.5 h-3.5 text-antique-gold" />
                      <span className="font-semibold">{s}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>
            <button
              onClick={() => addComp()}
              className="px-3 py-1.5 rounded-xl bg-mulberry text-champagne-sand text-xs font-semibold flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" /> Add
            </button>
          </div>
        </div>

        {/* Competitor Analysis */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          <div className="lg:col-span-8 space-y-4">
            {loading ? (
              <div className="p-12 rounded-2xl bg-white border border-subtle-mulberry shadow-sm text-center space-y-3">
                <Loader2 className="w-8 h-8 text-mulberry animate-spin mx-auto" />
                <h3 className="text-sm font-heading font-bold text-mulberry">Analyzing {selectedComp}...</h3>
                <p className="text-xs text-mulberry-muted">Generating competitive intelligence report</p>
              </div>
            ) : (
              <div className="p-6 rounded-2xl bg-white border border-subtle-mulberry shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-subtle-mulberry pb-3">
                  <div>
                    <span className="text-xs font-mono text-burnt-copper uppercase font-semibold">Analysis</span>
                    <h2 className="text-2xl font-heading font-bold text-mulberry">{selectedComp}</h2>
                  </div>
                  <span className="px-3 py-1 rounded-full bg-burnt-copper/15 text-burnt-copper font-mono text-xs font-bold uppercase">
                    {compData?.threat_level || 'Analyzing'}
                  </span>
                </div>

                {/* Overview */}
                {compData?.overview && (
                  <div className="space-y-1.5">
                    <h3 className="text-sm font-semibold uppercase font-mono text-mulberry-muted">Overview</h3>
                    <p className="text-xs text-mulberry-muted leading-relaxed">{compData.overview}</p>
                  </div>
                )}

                {/* Recent Moves */}
                <div className="space-y-3">
                  <h3 className="text-sm font-semibold uppercase font-mono text-mulberry-muted">Recent News & Moves</h3>
                  {(compData?.recent_moves || []).map((move: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl bg-almond-soft/50 border border-subtle-mulberry space-y-1.5 text-xs">
                      <div className="font-bold text-mulberry">{move.action}</div>
                      {move.details && <p className="text-mulberry-muted">{move.details}</p>}
                      {move.url && (
                        <a
                          href={move.url}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1 text-[11px] text-burnt-copper hover:underline font-mono"
                        >
                          Read Article <ExternalLink className="w-3 h-3" />
                        </a>
                      )}
                    </div>
                  ))}
                </div>

                {/* Strategy */}
                {compData?.recommended_response && (
                  <div className="p-4 rounded-2xl bg-sage-mist/40 border border-eucalyptus/30 space-y-1">
                    <span className="text-[10px] font-mono uppercase font-bold text-eucalyptus">Recommended Response</span>
                    <p className="text-xs text-mulberry leading-relaxed">
                      {compData.recommended_response}
                    </p>
                  </div>
                )}
              </div>
            )}
          </div>

          <div className="lg:col-span-4 space-y-4">
            <div className="p-6 rounded-2xl bg-mulberry text-champagne-sand border border-antique-gold/25 shadow-md space-y-4">
              <span className="text-xs font-mono text-antique-gold uppercase tracking-wider font-semibold">
                Quick Comparison
              </span>
              <div className="space-y-3 text-xs">
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-lavender-dusty">Competitor:</span>
                  <strong className="text-champagne-sand">{selectedComp}</strong>
                </div>
                <div className="flex justify-between border-b border-white/10 pb-2">
                  <span className="text-lavender-dusty">Threat Level:</span>
                  <strong className="text-burnt-copper">{compData?.threat_level || 'Analyzing...'}</strong>
                </div>
                <div className="flex justify-between">
                  <span className="text-lavender-dusty">Market Position:</span>
                  <strong className="text-eucalyptus">{compData?.market_position || 'Generating...'}</strong>
                </div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};
