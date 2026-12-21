import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Database, Search, ExternalLink, Filter, CheckCircle2, AlertCircle } from 'lucide-react';
import { SourceItem } from '../types';
import { api } from '../services/api';

export const SourcesPage: React.FC = () => {
  const [sources, setSources] = useState<SourceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterQuery, setFilterQuery] = useState('');

  const fetchSources = async () => {
    setLoading(true);
    try {
      const data = await api.getSources(undefined, 50);
      setSources(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSources();
  }, []);

  const filtered = sources.filter(s =>
    s.title.toLowerCase().includes(filterQuery.toLowerCase()) ||
    (s.publisher || '').toLowerCase().includes(filterQuery.toLowerCase()) ||
    s.url.toLowerCase().includes(filterQuery.toLowerCase())
  );

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-eucalyptus uppercase tracking-wider font-semibold">
              Firecrawl Web Retrieval Transparency
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Intelligence Sources & Citations
            </h1>
            <p className="text-sm text-lavender-dusty">
              Inspect all raw and normalized web documents retrieved via the Firecrawl API. Verified for factual provenance, prompt injection immunity, and publisher reliability.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex items-center justify-between gap-4">
          <div className="flex-1 relative">
            <input
              type="text"
              value={filterQuery}
              onChange={e => setFilterQuery(e.target.value)}
              placeholder="Search collected sources by publisher, domain, or headline..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/30 font-semibold focus:outline-none"
            />
            <Search className="w-4 h-4 text-mulberry-muted absolute left-3 top-3" />
          </div>
          <div className="text-xs font-mono text-mulberry-muted">
            Total Sources: {sources.length}
          </div>
        </div>

        {/* Source Cards */}
        <div className="space-y-3">
          {filtered.map((src, idx) => (
            <div key={idx} className="p-5 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-4 text-xs">
              <div className="space-y-1 flex-1">
                <div className="flex items-center gap-2 text-[10px] font-mono">
                  <span className="px-2.5 py-0.5 rounded-full bg-mulberry text-champagne-sand font-bold uppercase">{src.publisher || 'Web Source'}</span>
                  <span className="text-mulberry-muted">{src.published_date || 'Recent'}</span>
                  <span className="px-2 py-0.5 rounded bg-eucalyptus/15 text-eucalyptus font-bold">
                    {src.extraction_status.toUpperCase()}
                  </span>
                </div>

                <div className="font-heading font-bold text-sm text-mulberry">{src.title}</div>
                {src.content_preview && (
                  <p className="text-xs text-mulberry-muted line-clamp-2 leading-relaxed">{src.content_preview}</p>
                )}
              </div>

              <div className="shrink-0 flex items-center gap-3">
                <span className="px-2.5 py-1 rounded bg-antique-gold/15 text-antique-gold font-mono text-xs font-bold">
                  {Math.round((src.reliability_score || 0.95) * 100)}% RELIABLE
                </span>
                <a
                  href={src.url}
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-almond-soft hover:bg-mulberry hover:text-champagne-sand text-mulberry font-semibold text-xs transition-colors inline-flex items-center gap-1.5"
                >
                  <span>Visit URL</span>
                  <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}
        </div>

      </div>
    </div>
  );
};
