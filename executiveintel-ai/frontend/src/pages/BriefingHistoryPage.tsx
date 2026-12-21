import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Clock,
  Search,
  Trash2,
  ExternalLink,
  ArrowRight,
  FileText,
  Sparkles,
  Filter,
  CheckCircle2
} from 'lucide-react';
import { BriefingListItem } from '../types';
import { api } from '../services/api';

interface BriefingHistoryPageProps {
  onOpenBriefing: (briefingId: number) => void;
}

export const BriefingHistoryPage: React.FC<BriefingHistoryPageProps> = ({
  onOpenBriefing
}) => {
  const [briefings, setBriefings] = useState<BriefingListItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');

  const fetchBriefings = async () => {
    setLoading(true);
    try {
      const data = await api.getBriefings(0, 50);
      setBriefings(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchBriefings();
  }, []);

  const handleDelete = async (e: React.MouseEvent, id: number) => {
    e.stopPropagation();
    if (!confirm('Permanently remove this executive briefing from archive?')) return;
    try {
      await api.deleteBriefing(id);
      await fetchBriefings();
    } catch (err) {
      console.error(err);
    }
  };

  const filtered = briefings.filter(b => {
    const matchesSearch = b.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      b.executive_summary.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesType = selectedType === 'all' || b.briefing_type === selectedType;
    return matchesSearch && matchesType;
  });

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-antique-gold uppercase tracking-wider font-semibold">
              Intelligence Archive
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Briefing History & Memory Index
            </h1>
            <p className="text-sm text-lavender-dusty">
              Search and inspect historical intelligence reports. Prior briefings form the longitudinal context retrieved by Memento for future analyses.
            </p>
          </div>
        </div>

        {/* Search & Filters */}
        <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex-1 w-full relative">
            <input
              type="text"
              value={searchTerm}
              onChange={e => setSearchTerm(e.target.value)}
              placeholder="Search previous briefings, topics, or companies..."
              className="w-full pl-10 pr-4 py-2.5 rounded-xl border border-subtle-mulberry bg-almond-soft/30 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-antique-gold"
            />
            <Search className="w-4 h-4 text-mulberry-muted absolute left-3 top-3" />
          </div>

          <div className="flex items-center gap-2 text-xs font-medium w-full sm:w-auto">
            <span className="text-mulberry-muted font-mono uppercase text-[10px]">Type:</span>
            {['all', 'daily_brief', 'weekly_review', 'competitor_report'].map(t => (
              <button
                key={t}
                onClick={() => setSelectedType(t)}
                className={`px-3 py-1.5 rounded-xl uppercase text-[11px] font-mono transition-all ${
                  selectedType === t
                    ? 'bg-mulberry text-champagne-sand font-bold'
                    : 'bg-almond-soft/50 text-mulberry hover:bg-almond-soft'
                }`}
              >
                {t.replace('_', ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* List of Briefings */}
        <div className="space-y-4">
          {filtered.length === 0 ? (
            <div className="p-12 text-center text-xs text-mulberry-muted bg-white rounded-3xl border border-subtle-mulberry">
              No historical briefings matching the criteria. Generate your first briefing in the AI Studio.
            </div>
          ) : (
            filtered.map((b) => (
              <div
                key={b.id}
                onClick={() => onOpenBriefing(b.id)}
                className="p-6 rounded-2xl bg-white border border-subtle-mulberry shadow-sm hover:shadow-md transition-all cursor-pointer flex flex-col md:flex-row md:items-center justify-between gap-4 group"
              >
                <div className="space-y-2 flex-1">
                  <div className="flex items-center gap-2 text-[11px] font-mono">
                    <span className="px-2.5 py-0.5 rounded-full bg-mulberry text-champagne-sand font-bold uppercase">{b.briefing_type}</span>
                    <span className="text-mulberry-muted">{new Date(b.created_at).toLocaleDateString()}</span>
                    {b.with_memory && (
                      <span className="text-eucalyptus font-bold flex items-center gap-1">
                        <CheckCircle2 className="w-3 h-3" /> Memento Injected
                      </span>
                    )}
                  </div>

                  <h3 className="text-lg font-heading font-bold text-mulberry group-hover:text-burnt-copper transition-colors">
                    {b.title}
                  </h3>

                  <p className="text-xs text-mulberry-muted leading-relaxed line-clamp-2">
                    {b.executive_summary}
                  </p>
                </div>

                <div className="flex items-center gap-4 shrink-0">
                  <div className="text-right text-xs font-mono text-mulberry-muted hidden sm:block">
                    <div>{b.source_count} Sources</div>
                    <div className="text-eucalyptus font-semibold uppercase">{b.status}</div>
                  </div>

                  <button
                    onClick={(e) => handleDelete(e, b.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-mulberry-muted hover:text-red-700 transition-colors"
                    title="Delete Briefing"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>

                  <div className="w-8 h-8 rounded-xl bg-almond-soft text-mulberry flex items-center justify-center group-hover:bg-mulberry group-hover:text-champagne-sand transition-colors">
                    <ArrowRight className="w-4 h-4" />
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

      </div>
    </div>
  );
};
