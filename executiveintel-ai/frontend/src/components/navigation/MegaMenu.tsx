import React from 'react';
import { motion } from 'framer-motion';
import { TrendingUp, ShieldAlert, Building2 } from 'lucide-react';

interface MegaMenuProps {
  isOpen: boolean;
  onSelect: (pageId: string) => void;
  onClose: () => void;
}

export const MegaMenu: React.FC<MegaMenuProps> = ({ isOpen, onSelect, onClose }) => {
  if (!isOpen) return null;

  const streams = [
    {
      id: 'company_intel',
      title: 'Company Intelligence',
      desc: 'Search any company for live news, overview, and strategy',
      icon: Building2,
      color: 'text-antique-gold',
      bg: 'bg-antique-gold/10',
    },
    {
      id: 'competitor_watch',
      title: 'Competitor Watch',
      desc: 'Track competitors and compare their recent moves',
      icon: ShieldAlert,
      color: 'text-burnt-copper',
      bg: 'bg-copper-burnt/10',
    },
    {
      id: 'market_intel',
      title: 'Market Intelligence',
      desc: 'Latest industry news and market trends by sector',
      icon: TrendingUp,
      color: 'text-eucalyptus',
      bg: 'bg-eucalyptus/10',
    },
  ];

  return (
    <motion.div
      initial={{ opacity: 0, y: 12, scale: 0.98 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.98 }}
      transition={{ duration: 0.2, ease: 'easeOut' }}
      className="absolute top-full left-1/2 -translate-x-1/2 mt-3 w-[440px] bg-mulberry-deep/95 backdrop-blur-xl border border-antique-gold/25 rounded-2xl p-5 shadow-2xl z-50 text-champagne-sand"
      onMouseLeave={onClose}
    >
      <div className="pb-3 mb-3 border-b border-white/10">
        <span className="text-xs uppercase tracking-wider text-antique-gold font-mono font-semibold">
          Intelligence
        </span>
      </div>

      <div className="space-y-2">
        {streams.map((item) => {
          const Icon = item.icon;
          return (
            <button
              key={item.id}
              onClick={() => {
                onSelect(item.id);
                onClose();
              }}
              className="w-full flex items-start gap-3.5 p-3 rounded-xl text-left transition-all duration-150 hover:bg-white/10 group border border-transparent hover:border-antique-gold/20"
            >
              <div className={`w-10 h-10 rounded-lg ${item.bg} flex items-center justify-center shrink-0 transition-transform group-hover:scale-105`}>
                <Icon className={`w-5 h-5 ${item.color}`} />
              </div>
              <div className="min-w-0">
                <div className="text-sm font-semibold text-champagne-sand group-hover:text-white">
                  {item.title}
                </div>
                <p className="text-xs text-lavender-dusty/80 mt-0.5 leading-relaxed">
                  {item.desc}
                </p>
              </div>
            </button>
          );
        })}
      </div>
    </motion.div>
  );
};
