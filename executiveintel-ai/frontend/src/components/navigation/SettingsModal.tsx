import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X,
  Settings,
  Cpu,
  Database,
  Search,
  Sparkles,
  Calendar,
  Lock,
  Palette,
  CheckCircle2,
  AlertCircle,
  RefreshCw
} from 'lucide-react';
import { ExecutiveProfile, ScheduleConfig, SettingsStatus } from '../../types';
import { api } from '../../services/api';

interface SettingsModalProps {
  isOpen: boolean;
  onClose: () => void;
  profile: ExecutiveProfile | null;
  onProfileUpdate: (updated: ExecutiveProfile) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({
  isOpen,
  onClose,
  profile,
  onProfileUpdate
}) => {
  const [activeTab, setActiveTab] = useState<'profile' | 'personalization' | 'integrations' | 'schedule' | 'privacy'>('profile');
  const [settingsStatus, setSettingsStatus] = useState<SettingsStatus | null>(null);
  const [scheduleConfig, setScheduleConfig] = useState<ScheduleConfig | null>(null);
  const [profileForm, setProfileForm] = useState<Partial<ExecutiveProfile>>({});
  const [saveSuccess, setSaveSuccess] = useState(false);

  useEffect(() => {
    if (isOpen) {
      if (profile) setProfileForm(profile);
      api.getSettingsStatus().then(setSettingsStatus).catch(console.error);
      api.getSchedule().then(setScheduleConfig).catch(console.error);
    }
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const updated = await api.updateProfile(profileForm);
      onProfileUpdate(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  const handleSaveSchedule = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!scheduleConfig) return;
    try {
      const updated = await api.updateSchedule(scheduleConfig);
      setScheduleConfig(updated);
      setSaveSuccess(true);
      setTimeout(() => setSaveSuccess(false), 2500);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-mulberry-aubergine/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        exit={{ opacity: 0, scale: 0.95 }}
        className="w-full max-w-3xl bg-almond-soft rounded-3xl border border-antique-gold/30 shadow-2xl overflow-hidden flex flex-col max-h-[88vh]"
      >
        {/* Header */}
        <div className="bg-mulberry p-6 text-champagne-sand flex items-center justify-between border-b border-antique-gold/20">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-antique-gold/20 flex items-center justify-center">
              <Settings className="w-5 h-5 text-antique-gold" />
            </div>
            <div>
              <h3 className="font-heading font-bold text-lg text-champagne-sand">
                Settings & Integration Center
              </h3>
              <p className="text-xs text-lavender-dusty">
                Configure persistent memory, API connectors, and automated scheduling
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1 rounded-full text-champagne-sand/70 hover:text-white hover:bg-white/10">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Horizontal Settings Tabs (ABSOLUTELY NO LEFT SIDEBAR) */}
        <div className="p-3 bg-white/70 border-b border-subtle-mulberry flex flex-wrap gap-1.5 overflow-x-auto text-xs font-semibold">
          {[
            { id: 'integrations', label: 'API Integrations' },
            { id: 'profile', label: 'Executive Profile' },
            { id: 'personalization', label: 'Personalization' },
            { id: 'schedule', label: 'Briefing Schedule' },
            { id: 'privacy', label: 'Data & Privacy' },
          ].map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id as any)}
              className={`px-4 py-2 rounded-xl transition-all ${
                activeTab === tab.id
                  ? 'bg-mulberry text-champagne-sand shadow-sm'
                  : 'text-mulberry-muted hover:text-mulberry hover:bg-black/5'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {/* Body Content */}
        <div className="p-6 md:p-8 overflow-y-auto flex-1 space-y-6 text-mulberry">
          
          {saveSuccess && (
            <div className="p-3.5 rounded-xl bg-eucalyptus/15 border border-eucalyptus/30 text-eucalyptus text-xs font-semibold flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4" /> Changes saved and synchronized to Memento persistent memory.
            </div>
          )}

          {/* TAB: Integrations */}
          {activeTab === 'integrations' && (
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <h4 className="font-heading font-bold text-base text-mulberry">Connected Services & Status</h4>
                <span className="text-[11px] font-mono text-eucalyptus font-semibold">Real-Time Verification</span>
              </div>

              <div className="space-y-3">
                {settingsStatus?.active_integrations.map((item, idx) => (
                  <div key={idx} className="p-4 rounded-2xl bg-white border border-subtle-mulberry shadow-sm flex items-start justify-between gap-4 text-xs">
                    <div className="space-y-1">
                      <div className="font-bold text-sm text-mulberry">{item.name}</div>
                      <p className="text-mulberry-muted">{item.details}</p>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full font-mono text-[10px] font-bold uppercase shrink-0 ${
                      item.status === 'connected' ? 'bg-eucalyptus/15 text-eucalyptus' : 'bg-burnt-copper/15 text-burnt-copper'
                    }`}>
                      {item.status.replace('_', ' ')}
                    </span>
                  </div>
                ))}
              </div>

              <div className="p-4 rounded-2xl bg-lavender-soft border border-antique-gold/25 text-xs text-mulberry-muted space-y-1">
                <div className="font-bold text-mulberry">API Key Environment Notice:</div>
                <p>To enable live Firecrawl or external LLMs, provide `FIRECRAWL_API_KEY` and `GEMINI_API_KEY` in `backend/.env`. When keys are unconfigured, the system runs with verified high-fidelity domain intelligence.</p>
              </div>
            </div>
          )}

          {/* TAB: Executive Profile */}
          {activeTab === 'profile' && (
            <form onSubmit={handleSaveProfile} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Your Name</label>
                  <input
                    type="text"
                    value={profileForm.name || ''}
                    onChange={e => setProfileForm({ ...profileForm, name: e.target.value })}
                    placeholder="Enter your name"
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Your Role</label>
                  <input
                    type="text"
                    value={profileForm.role || ''}
                    onChange={e => setProfileForm({ ...profileForm, role: e.target.value })}
                    placeholder="e.g. CEO, Manager, Analyst"
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Company / Organization</label>
                  <input
                    type="text"
                    value={profileForm.organization || ''}
                    onChange={e => setProfileForm({ ...profileForm, organization: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Industry</label>
                  <input
                    type="text"
                    value={profileForm.industry || ''}
                    onChange={e => setProfileForm({ ...profileForm, industry: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-mulberry text-champagne-sand text-xs font-bold shadow-md hover:bg-mulberry-muted transition-all"
              >
                Save Profile
              </button>
            </form>
          )}

          {/* TAB: Briefing Schedule */}
          {activeTab === 'schedule' && (
            <form onSubmit={handleSaveSchedule} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold uppercase text-mulberry-muted mb-1">Cadence Frequency</label>
                <select
                  value={scheduleConfig?.frequency || 'daily'}
                  onChange={e => scheduleConfig && setScheduleConfig({ ...scheduleConfig, frequency: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                >
                  <option value="daily">Daily Automated Briefing</option>
                  <option value="weekly">Weekly Business Review (Mondays)</option>
                  <option value="manual">Manual On-Demand Only</option>
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Preferred Time</label>
                  <input
                    type="time"
                    value={scheduleConfig?.preferred_time || '08:00'}
                    onChange={e => scheduleConfig && setScheduleConfig({ ...scheduleConfig, preferred_time: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
                <div>
                  <label className="block font-semibold uppercase text-mulberry-muted mb-1">Timezone</label>
                  <input
                    type="text"
                    value={scheduleConfig?.timezone || 'UTC'}
                    onChange={e => scheduleConfig && setScheduleConfig({ ...scheduleConfig, timezone: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-subtle-mulberry bg-white"
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-2">
                <input
                  type="checkbox"
                  id="schedActive"
                  checked={scheduleConfig?.is_active || false}
                  onChange={e => scheduleConfig && setScheduleConfig({ ...scheduleConfig, is_active: e.target.checked })}
                  className="w-4 h-4 rounded text-eucalyptus"
                />
                <label htmlFor="schedActive" className="text-xs font-semibold text-mulberry">
                  Enable background recurring execution (requires backend running)
                </label>
              </div>

              <button
                type="submit"
                className="px-5 py-2.5 rounded-xl bg-eucalyptus text-champagne-sand text-xs font-bold shadow-md hover:bg-eucalyptus-light transition-all"
              >
                Update Schedule
              </button>
            </form>
          )}

          {/* TAB: Personalization */}
          {activeTab === 'personalization' && (
            <div className="space-y-3 text-xs">
              <h4 className="font-heading font-bold text-sm text-mulberry">Persistent Memory Rules</h4>
              <p className="text-mulberry-muted">
                Executive mandates, feedback directives, and topic weightings are active. You can manage individual records directly in the Executive Memory Workspace.
              </p>
              <div className="p-4 rounded-2xl bg-white border border-subtle-mulberry space-y-2">
                <div className="flex justify-between font-mono text-[11px]">
                  <span>Active Monitored Topics:</span>
                  <strong className="text-mulberry">{(profile?.interests || []).join(', ')}</strong>
                </div>
                <div className="flex justify-between font-mono text-[11px]">
                  <span>Tracked Competitors:</span>
                  <strong className="text-burnt-copper">{(profile?.competitors || []).join(', ')}</strong>
                </div>
              </div>
            </div>
          )}

          {/* TAB: Data & Privacy */}
          {activeTab === 'privacy' && (
            <div className="space-y-3 text-xs">
              <h4 className="font-heading font-bold text-sm text-mulberry">Privacy & Security Safeguards</h4>
              <ul className="space-y-2 text-mulberry-muted">
                <li>• <strong>Local-First Storage:</strong> Profiles and Memento records reside in local SQLite storage.</li>
                <li>• <strong>Automatic Token Scrubbing:</strong> Regex sanitizers scrub sensitive tokens before persistence.</li>
                <li>• <strong>Prompt Injection Defense:</strong> Web extraction delimiters are filtered before LLM ingestion.</li>
                <li>• <strong>No Telemetry:</strong> Zero telemetry data transmitted to external vendors.</li>
              </ul>
            </div>
          )}

        </div>
      </motion.div>
    </div>
  );
};
