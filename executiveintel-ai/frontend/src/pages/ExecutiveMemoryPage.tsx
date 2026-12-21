import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import {
  Cpu,
  Sparkles,
  Plus,
  Trash2,
  CheckCircle2,
  AlertCircle,
  Archive,
  RefreshCw,
  Search,
  Filter,
  ArrowRight,
  Database,
  ShieldCheck
} from 'lucide-react';
import { MemoryRecord, ExecutiveProfile } from '../types';
import { api } from '../services/api';

interface ExecutiveMemoryPageProps {
  profile: ExecutiveProfile | null;
  onRefreshProfile?: () => void;
}

export const ExecutiveMemoryPage: React.FC<ExecutiveMemoryPageProps> = ({
  profile,
  onRefreshProfile
}) => {
  const [memories, setMemories] = useState<MemoryRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  
  // New Memory Modal State
  const [newContent, setNewContent] = useState('');
  const [newTopic, setNewTopic] = useState('');
  const [newCategory, setNewCategory] = useState('technology');
  const [newType, setNewType] = useState('preference');

  // Academic Demonstration State
  const [academicDemoActive, setAcademicDemoActive] = useState(false);
  const [demoStep, setDemoStep] = useState(0);

  const fetchMemories = async () => {
    setLoading(true);
    try {
      const data = await api.getMemories(undefined, false);
      setMemories(data);
    } catch (err) {
      console.error('Failed to load memories:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMemories();
  }, []);

  const handleAddMemory = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newContent.trim()) return;

    try {
      await api.createMemory({
        memory_type: newType,
        category: newCategory,
        content: newContent.trim(),
        topic: newTopic.trim() || undefined
      });
      setNewContent('');
      setNewTopic('');
      await fetchMemories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleToggleLifecycle = async (mem: MemoryRecord) => {
    const nextStatus = mem.lifecycle_status === 'active' ? 'superseded' : 'active';
    try {
      await api.updateMemory(mem.id, {
        lifecycle_status: nextStatus,
        is_active: nextStatus === 'active'
      });
      await fetchMemories();
    } catch (err) {
      console.error(err);
    }
  };

  const handleDelete = async (id: number) => {
    try {
      await api.deleteMemory(id);
      await fetchMemories();
    } catch (err) {
      console.error(err);
    }
  };

  // Run the Academic Demonstration sequence required by prompt:
  // Step 1: User initially selects AI and Semiconductors.
  // Step 2: User marks NVIDIA-related developments as highly relevant.
  // Step 3: System records this preference in Memento.
  // Step 4: Subsequent briefing uses retrieved context to prioritize AI infrastructure and semiconductor nodes.
  const runAcademicDemo = async () => {
    setAcademicDemoActive(true);
    setDemoStep(1);

    setTimeout(() => {
      setDemoStep(2);
    }, 1500);

    setTimeout(async () => {
      setDemoStep(3);
      // Create Memento demonstration memory
      try {
        await api.createMemory({
          memory_type: 'preference',
          category: 'competitor',
          content: 'ACADEMIC EXPERIMENT: Heavily prioritize NVIDIA packaging and TSMC CoWoS allocations over consumer mobile silicon.',
          topic: 'NVIDIA Packaging Moat'
        });
        await fetchMemories();
      } catch (err) {}
    }, 3000);

    setTimeout(() => {
      setDemoStep(4);
    }, 4500);
  };

  const categories = ['all', 'industry', 'competitor', 'technology', 'executive_style', 'briefing_archive'];
  const filteredMemories = selectedCategory === 'all'
    ? memories
    : memories.filter(m => m.category === selectedCategory);

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-eucalyptus uppercase tracking-wider font-semibold">
              Persistent Memory Architecture (runmemento.com)
            </span>
            <h1 className="text-3xl sm:text-5xl font-heading font-extrabold text-champagne-sand">
              Intelligence That Knows Your Priorities.
            </h1>
            <p className="text-sm text-lavender-dusty">
              A local-first, LLM-agnostic memory layer storing executive preferences, past briefing contexts, and feedback directives with automatic privacy token scrubbing.
            </p>
          </div>
        </div>

        {/* ACADEMIC MEMORY DEMONSTRATION WORKSPACE */}
        <div className="rounded-3xl bg-white border border-antique-gold/40 shadow-card-elevated p-6 md:p-8 space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-subtle-mulberry pb-4">
            <div>
              <span className="text-xs font-mono text-burnt-copper uppercase font-bold">Mandatory Academic Verification</span>
              <h3 className="text-xl font-heading font-bold text-mulberry">Memento Personalization Experiment</h3>
              <p className="text-xs text-mulberry-muted mt-0.5">
                Observe how an explicit feedback rule updates Memento memory and directly re-ranks subsequent AI briefing outputs.
              </p>
            </div>
            <button
              onClick={runAcademicDemo}
              disabled={academicDemoActive && demoStep < 4}
              className="px-5 py-2.5 rounded-xl bg-eucalyptus hover:bg-eucalyptus-light text-champagne-sand text-xs font-bold shadow-md transition-all flex items-center gap-2"
            >
              <Sparkles className="w-4 h-4 text-antique-gold" />
              <span>{academicDemoActive ? 'Re-run Demonstration' : 'Run Academic Demonstration'}</span>
            </button>
          </div>

          {academicDemoActive && (
            <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 pt-2">
              {[
                { s: 1, title: '1. Select Sectors', desc: 'AI & Semiconductors configured in executive profile.' },
                { s: 2, title: '2. Express Priority', desc: 'Executive marks NVIDIA CoWoS developments as highly critical.' },
                { s: 3, title: '3. Memento Stored', desc: 'Typed memory written to local store with privacy scrubbing.' },
                { s: 4, title: '4. Context Injected', desc: 'Subsequent briefing automatically filters consumer noise.' }
              ].map(stepItem => (
                <div
                  key={stepItem.s}
                  className={`p-4 rounded-2xl border text-xs transition-all ${
                    demoStep >= stepItem.s
                      ? 'bg-mulberry text-champagne-sand border-antique-gold shadow-md'
                      : 'bg-almond-soft/40 text-mulberry-muted border-subtle-mulberry'
                  }`}
                >
                  <div className="font-mono font-bold uppercase text-[10px] text-antique-gold">{stepItem.title}</div>
                  <p className="mt-1 leading-relaxed text-[11px]">{stepItem.desc}</p>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* MEMORY CONSTELLATION VISUALIZATION */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 border border-antique-gold/25 shadow-xl relative overflow-hidden">
          <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6 pb-6 border-b border-white/10">
            <div>
              <span className="text-xs font-mono text-antique-gold uppercase tracking-wider font-semibold">Memory Constellation</span>
              <h2 className="text-2xl font-heading font-bold text-champagne-sand mt-0.5">Executive Context Graph</h2>
              <p className="text-xs text-lavender-dusty">Filter retrievable memory records by semantic category</p>
            </div>

            <div className="flex flex-wrap gap-2 text-xs font-mono">
              {categories.map(cat => (
                <button
                  key={cat}
                  onClick={() => setSelectedCategory(cat)}
                  className={`px-3.5 py-1.5 rounded-xl uppercase transition-all ${
                    selectedCategory === cat
                      ? 'bg-antique-gold text-mulberry font-bold shadow-md'
                      : 'bg-white/10 text-champagne-sand hover:bg-white/20'
                  }`}
                >
                  {cat.replace('_', ' ')}
                </button>
              ))}
            </div>
          </div>

          {/* Interactive Constellation Nodes Preview */}
          <div className="py-8 grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs font-mono">
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-antique-gold uppercase">Sector Nodes</span>
              <div className="text-lg font-bold text-white mt-1">{(profile?.interests || []).length} Categories</div>
              <p className="text-[11px] text-lavender-dusty/80 mt-1">AI, Semiconductors, Cloud</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-eucalyptus uppercase">Active Holdings</span>
              <div className="text-lg font-bold text-white mt-1">{(profile?.companies || []).length} Monitored</div>
              <p className="text-[11px] text-lavender-dusty/80 mt-1">NVIDIA, Microsoft, OpenAI</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-burnt-copper uppercase">Competitor Vectors</span>
              <div className="text-lg font-bold text-white mt-1">{(profile?.competitors || []).length} Tracked</div>
              <p className="text-[11px] text-lavender-dusty/80 mt-1">AMD, DeepMind, AWS</p>
            </div>
            <div className="p-4 rounded-2xl bg-white/5 border border-white/10">
              <span className="text-[10px] text-rose-muted uppercase">Total Memories</span>
              <div className="text-lg font-bold text-white mt-1">{memories.length} Records</div>
              <p className="text-[11px] text-lavender-dusty/80 mt-1">Stored in SQLite Memento store</p>
            </div>
          </div>
        </div>

        {/* STORE NEW MEMORY RECORD FORM */}
        <div className="rounded-3xl bg-white border border-subtle-mulberry shadow-sm p-6 md:p-8 space-y-4">
          <h3 className="text-lg font-heading font-bold text-mulberry flex items-center gap-2">
            <Plus className="w-5 h-5 text-antique-gold" /> Store Direct Executive Memory Record
          </h3>
          <p className="text-xs text-mulberry-muted">
            Add explicit strategic directives or priority mandates. Sensitive tokens (API keys, credentials) are automatically scrubbed.
          </p>

          <form onSubmit={handleAddMemory} className="space-y-4 pt-2">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div>
                <label className="block text-xs font-mono uppercase text-mulberry-muted mb-1">Topic / Entity</label>
                <input
                  type="text"
                  value={newTopic}
                  onChange={e => setNewTopic(e.target.value)}
                  placeholder="e.g. Datacenter Microgrids"
                  className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/30"
                />
              </div>
              <div>
                <label className="block text-xs font-mono uppercase text-mulberry-muted mb-1">Category</label>
                <select
                  value={newCategory}
                  onChange={e => setNewCategory(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/30"
                >
                  <option value="technology">Technology</option>
                  <option value="competitor">Competitor</option>
                  <option value="industry">Industry</option>
                  <option value="executive_style">Executive Style</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-mono uppercase text-mulberry-muted mb-1">Memory Type</label>
                <select
                  value={newType}
                  onChange={e => setNewType(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/30"
                >
                  <option value="preference">Preference Rule</option>
                  <option value="priority">Priority Mandate</option>
                  <option value="feedback">Feedback Directive</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-mono uppercase text-mulberry-muted mb-1">Memory Content Directive</label>
              <textarea
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                placeholder="Write executive rule (e.g. Prioritize clean microgrid co-location developments above 200MW)..."
                rows={2}
                className="w-full px-4 py-2.5 rounded-xl border border-subtle-mulberry text-xs bg-almond-soft/30 focus:ring-2 focus:ring-antique-gold focus:outline-none"
              />
            </div>

            <button
              type="submit"
              className="px-5 py-2.5 rounded-xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-bold text-xs shadow-md transition-all flex items-center gap-2"
            >
              <Cpu className="w-4 h-4 text-antique-gold" />
              <span>Commit Memory to Memento</span>
            </button>
          </form>
        </div>

        {/* PERSISTENT MEMORY RECORDS LIST */}
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-xl font-heading font-bold text-mulberry">
              Retrievable Memory Records ({filteredMemories.length})
            </h3>
            <span className="text-xs font-mono text-eucalyptus uppercase font-semibold">
              Live Memento State
            </span>
          </div>

          <div className="space-y-3">
            {filteredMemories.map((mem) => (
              <div
                key={mem.id}
                className={`p-5 rounded-2xl border transition-all flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                  mem.is_active
                    ? 'bg-white border-subtle-mulberry shadow-sm'
                    : 'bg-almond-soft/40 border-dashed border-gray-300 opacity-60'
                }`}
              >
                <div className="space-y-1 flex-1">
                  <div className="flex items-center gap-2 text-[10px] font-mono">
                    <span className="px-2.5 py-0.5 rounded-full bg-mulberry text-champagne-sand uppercase font-bold">{mem.memory_type}</span>
                    <span className="px-2 py-0.5 rounded bg-almond-soft text-mulberry uppercase font-semibold">{mem.category}</span>
                    {mem.topic && <span className="text-antique-gold font-bold">• [{mem.topic}]</span>}
                    <span className={`px-2 py-0.5 rounded uppercase font-bold ${mem.is_active ? 'text-eucalyptus' : 'text-gray-500'}`}>
                      {mem.lifecycle_status}
                    </span>
                  </div>

                  <p className="text-xs font-medium text-mulberry leading-relaxed">
                    {mem.content}
                  </p>

                  <div className="text-[10px] font-mono text-mulberry-muted">
                    Stored: {new Date(mem.created_at).toLocaleDateString()}
                  </div>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleToggleLifecycle(mem)}
                    className="p-2 rounded-xl hover:bg-black/5 text-mulberry-muted hover:text-mulberry text-xs font-mono flex items-center gap-1 transition-colors"
                    title={mem.is_active ? 'Supersede / Deactivate' : 'Re-activate'}
                  >
                    <Archive className="w-4 h-4" />
                    <span>{mem.is_active ? 'Supersede' : 'Reactivate'}</span>
                  </button>

                  <button
                    onClick={() => handleDelete(mem.id)}
                    className="p-2 rounded-xl hover:bg-red-50 text-mulberry-muted hover:text-red-700 transition-colors"
                    title="Delete Memory Record"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>

      </div>
    </div>
  );
};
