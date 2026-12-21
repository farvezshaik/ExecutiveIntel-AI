import React, { useState, useRef, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Building2, Search, ArrowRight, ExternalLink, Globe2, ShieldCheck, CheckCircle2, Loader2 } from 'lucide-react';
import { api } from '../services/api';

// Large company list for autocomplete
const KNOWN_COMPANIES = [
  'NVIDIA', 'AMD', 'Intel', 'Microsoft', 'Google', 'Apple', 'Amazon', 'Meta', 'Tesla', 'Samsung',
  'TSMC', 'Qualcomm', 'Broadcom', 'Texas Instruments', 'IBM', 'Oracle', 'Salesforce', 'Adobe',
  'Netflix', 'Uber', 'Airbnb', 'Spotify', 'Snap', 'Pinterest', 'Zoom', 'Slack', 'Shopify',
  'PayPal', 'Square', 'Block', 'Stripe', 'Coinbase', 'Robinhood', 'Palantir', 'Snowflake',
  'Databricks', 'Cloudflare', 'CrowdStrike', 'Palo Alto Networks', 'Fortinet', 'Zscaler',
  'ServiceNow', 'Workday', 'HubSpot', 'Atlassian', 'Twilio', 'MongoDB', 'Elastic',
  'Dell Technologies', 'HP', 'Lenovo', 'Cisco', 'Juniper Networks', 'Arista Networks',
  'Micron Technology', 'Western Digital', 'Seagate', 'SK Hynix', 'MediaTek', 'ARM Holdings',
  'Sony', 'Nintendo', 'Tencent', 'Alibaba', 'Baidu', 'ByteDance', 'JD.com', 'Meituan',
  'Reliance Industries', 'Infosys', 'TCS', 'Wipro', 'HCL Technologies',
  'Toyota', 'Volkswagen', 'BYD', 'Rivian', 'Lucid Motors', 'NIO',
  'JPMorgan Chase', 'Goldman Sachs', 'Morgan Stanley', 'Bank of America', 'Citigroup',
  'Visa', 'Mastercard', 'American Express',
  'Pfizer', 'Johnson & Johnson', 'Moderna', 'AstraZeneca', 'Roche', 'Novartis',
  'Procter & Gamble', 'Unilever', 'Nestle', 'Coca-Cola', 'PepsiCo',
  'Boeing', 'Airbus', 'Lockheed Martin', 'Raytheon', 'SpaceX',
  'ExxonMobil', 'Chevron', 'Shell', 'BP', 'TotalEnergies',
  'Walmart', 'Target', 'Costco', 'Home Depot', 'Nike', 'Adidas',
  'Disney', 'Warner Bros Discovery', 'Comcast', 'Paramount',
  'OpenAI', 'Anthropic', 'DeepMind', 'Hugging Face', 'Stability AI', 'Mistral AI',
  'SAP', 'Siemens', 'ASML', 'Accenture', 'Deloitte', 'McKinsey',
  'Twitter', 'Reddit', 'LinkedIn', 'GitHub', 'GitLab',
  'Figma', 'Canva', 'Notion', 'Airtable', 'Monday.com',
  'Rivian', 'Waymo', 'Cruise', 'Aurora', 'Mobileye',
  'UnitedHealth', 'CVS Health', 'Anthem', 'Cigna', 'Humana',
  'AT&T', 'Verizon', 'T-Mobile', 'Vodafone', 'Deutsche Telekom'
];

export const CompanyIntelligencePage: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(false);
  const [companyData, setCompanyData] = useState<any>(null);
  const [suggestions, setSuggestions] = useState<string[]>([]);
  const [showSuggestions, setShowSuggestions] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const suggestionsRef = useRef<HTMLDivElement>(null);

  // Filter suggestions as user types
  useEffect(() => {
    if (searchTerm.trim().length >= 1) {
      const filtered = KNOWN_COMPANIES.filter(c =>
        c.toLowerCase().includes(searchTerm.toLowerCase())
      ).slice(0, 8);
      setSuggestions(filtered);
      setShowSuggestions(filtered.length > 0);
    } else {
      setSuggestions([]);
      setShowSuggestions(false);
    }
  }, [searchTerm]);

  // Close suggestions when clicking outside
  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (suggestionsRef.current && !suggestionsRef.current.contains(e.target as Node) &&
          inputRef.current && !inputRef.current.contains(e.target as Node)) {
        setShowSuggestions(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const selectSuggestion = (company: string) => {
    setSearchTerm(company);
    setShowSuggestions(false);
    generateDossier(company);
  };

  const generateDossier = async (companyName: string) => {
    if (!companyName.trim()) return;
    setLoading(true);
    setCompanyData(null);
    const minWait = new Promise(resolve => setTimeout(resolve, 1200));
    try {
      const [data] = await Promise.all([
        api.getCompanyIntel(companyName.trim()),
        minWait
      ]);
      setCompanyData(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = async (e: React.FormEvent) => {
    e.preventDefault();
    setShowSuggestions(false);
    await generateDossier(searchTerm);
  };

  return (
    <div className="w-full min-h-screen bg-ambient-radial text-mulberry pt-24 pb-20">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        
        {/* Header */}
        <div className="rounded-3xl bg-mulberry text-champagne-sand p-8 md:p-12 shadow-xl border border-antique-gold/25 relative overflow-hidden">
          <div className="relative z-10 space-y-3 max-w-3xl">
            <span className="text-xs font-mono text-antique-gold uppercase tracking-wider font-semibold">
              Company Research
            </span>
            <h1 className="text-3xl sm:text-4xl font-heading font-extrabold text-champagne-sand">
              Company Intelligence
            </h1>
            <p className="text-sm text-lavender-dusty">
              Search any company to get AI-generated insights about their recent news, strategy, and market position.
            </p>
          </div>
        </div>

        {/* Search Bar with Autocomplete */}
        <form onSubmit={handleSearch} className="relative max-w-2xl">
          <div className="flex gap-3">
            <div className="flex-1 relative">
              <input
                ref={inputRef}
                type="text"
                value={searchTerm}
                onChange={e => setSearchTerm(e.target.value)}
                onFocus={() => { if (suggestions.length > 0) setShowSuggestions(true); }}
                placeholder="Type a company name (e.g. NVIDIA, Tesla, Apple)..."
                className="w-full pl-11 pr-4 py-3 rounded-2xl border border-subtle-mulberry bg-white text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-antique-gold"
              />
              <Search className="w-5 h-5 text-mulberry-muted absolute left-3.5 top-3.5" />
              
              {/* Autocomplete Suggestions */}
              {showSuggestions && (
                <div
                  ref={suggestionsRef}
                  className="absolute z-50 top-full left-0 right-0 mt-1 bg-white border border-subtle-mulberry rounded-xl shadow-lg overflow-hidden"
                >
                  {suggestions.map((company, idx) => (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => selectSuggestion(company)}
                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-almond-soft transition-colors flex items-center gap-2 border-b border-subtle-mulberry/30 last:border-0"
                    >
                      <Building2 className="w-4 h-4 text-antique-gold shrink-0" />
                      <span className="font-semibold text-mulberry">{company}</span>
                    </button>
                  ))}
                  {searchTerm.trim() && !suggestions.some(s => s.toLowerCase() === searchTerm.toLowerCase()) && (
                    <button
                      type="button"
                      onClick={() => generateDossier(searchTerm.trim())}
                      className="w-full px-4 py-2.5 text-left text-sm hover:bg-almond-soft transition-colors flex items-center gap-2 text-eucalyptus"
                    >
                      <Search className="w-4 h-4 shrink-0" />
                      <span>Search for "<strong>{searchTerm.trim()}</strong>"</span>
                    </button>
                  )}
                </div>
              )}
            </div>
            <button
              type="submit"
              disabled={loading || !searchTerm.trim()}
              className="px-6 py-3 rounded-2xl bg-mulberry hover:bg-mulberry-muted text-champagne-sand font-bold text-xs shadow-md transition-all flex items-center gap-2 disabled:opacity-50"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Generating...
                </>
              ) : (
                'Generate Report'
              )}
            </button>
          </div>
        </form>

        {/* Loading State */}
        {loading && (
          <div className="rounded-3xl bg-white border border-subtle-mulberry shadow-card-elevated p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-mulberry/10 flex items-center justify-center mx-auto">
              <Loader2 className="w-8 h-8 text-mulberry animate-spin" />
            </div>
            <h3 className="text-lg font-heading font-bold text-mulberry">
              Generating report for {searchTerm}...
            </h3>
            <p className="text-xs text-mulberry-muted">
              Searching the web and analyzing recent company developments
            </p>
          </div>
        )}

        {/* Results */}
        {companyData && !loading && (
          <div className="rounded-3xl bg-white border border-subtle-mulberry shadow-card-elevated p-8 space-y-6">
            <div className="flex items-center justify-between border-b border-subtle-mulberry pb-4">
              <div>
                <span className="text-xs font-mono uppercase text-antique-gold font-bold">{companyData.industry || 'Company Intelligence'}</span>
                <h2 className="text-3xl font-heading font-extrabold text-mulberry">{companyData.company}</h2>
              </div>
              <span className="px-3 py-1 rounded-full bg-eucalyptus/15 text-eucalyptus font-mono text-xs font-bold uppercase">
                AI Generated
              </span>
            </div>

            {/* Overview */}
            <div className="space-y-2">
              <h3 className="text-xs font-mono uppercase text-mulberry-muted font-bold">Company Overview</h3>
              <p className="text-sm text-mulberry-muted leading-relaxed">{companyData.overview}</p>
            </div>

            {/* Recent News */}
            {companyData.recent_announcements && companyData.recent_announcements.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase text-mulberry-muted font-bold">Recent News & Announcements</h3>
                <div className="space-y-2.5">
                  {companyData.recent_announcements.map((ann: any, idx: number) => (
                    <div key={idx} className="p-4 rounded-xl bg-almond-soft/50 border border-subtle-mulberry flex items-center justify-between text-xs">
                      <div>
                        <div className="font-semibold text-mulberry">{ann.headline}</div>
                        <div className="text-[11px] text-mulberry-muted mt-0.5">{ann.date}</div>
                      </div>
                      <span className={`px-2 py-0.5 rounded font-bold font-mono text-[10px] ${
                        ann.impact === 'Critical' ? 'bg-burnt-copper/15 text-burnt-copper' : 'bg-eucalyptus/10 text-eucalyptus'
                      }`}>
                        {ann.impact} IMPACT
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Key Strengths */}
            {companyData.key_strengths && companyData.key_strengths.length > 0 && (
              <div className="space-y-3">
                <h3 className="text-xs font-mono uppercase text-mulberry-muted font-bold">Key Strengths</h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
                  {companyData.key_strengths.map((s: string, idx: number) => (
                    <div key={idx} className="p-3 rounded-xl bg-sage-mist/30 border border-eucalyptus/20 text-xs text-mulberry flex items-start gap-2">
                      <CheckCircle2 className="w-4 h-4 text-eucalyptus shrink-0 mt-0.5" />
                      <span>{s}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Competitive Position */}
            {companyData.competitive_position && (
              <div className="p-4 rounded-2xl bg-lavender-soft border border-antique-gold/30 text-xs">
                <strong className="text-mulberry font-mono uppercase">Competitive Position:</strong>
                <p className="text-mulberry-muted mt-1 leading-relaxed">{companyData.competitive_position}</p>
              </div>
            )}

            {/* Strategic Outlook */}
            <div className="p-4 rounded-2xl bg-mulberry/5 border border-subtle-mulberry text-xs">
              <strong className="text-mulberry font-mono uppercase">Strategic Outlook:</strong>
              <p className="text-mulberry-muted mt-1 leading-relaxed">{companyData.strategic_posture}</p>
            </div>
          </div>
        )}

        {/* Empty State */}
        {!companyData && !loading && (
          <div className="rounded-3xl bg-white border border-subtle-mulberry shadow-sm p-12 text-center space-y-3">
            <Building2 className="w-12 h-12 text-mulberry-muted/40 mx-auto" />
            <h3 className="text-lg font-heading font-bold text-mulberry">Search for a Company</h3>
            <p className="text-sm text-mulberry-muted max-w-md mx-auto">
              Type any company name above to generate an AI-powered intelligence report with recent news, strategy analysis, and market position.
            </p>
            <div className="flex flex-wrap justify-center gap-2 pt-3">
              {['NVIDIA', 'Tesla', 'Apple', 'Microsoft', 'Google', 'Amazon'].map(c => (
                <button
                  key={c}
                  onClick={() => { setSearchTerm(c); generateDossier(c); }}
                  className="px-3 py-1.5 rounded-xl bg-almond-soft hover:bg-lavender-dusty/30 text-xs font-semibold text-mulberry border border-subtle-mulberry transition-colors"
                >
                  {c}
                </button>
              ))}
            </div>
          </div>
        )}

      </div>
    </div>
  );
};
