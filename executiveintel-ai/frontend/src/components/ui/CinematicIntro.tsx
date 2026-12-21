import React, { useEffect, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

interface CinematicIntroProps {
  onComplete: () => void;
}

export const CinematicIntro: React.FC<CinematicIntroProps> = ({ onComplete }) => {
  const [stage, setStage] = useState<'animating' | 'fading' | 'done'>('animating');

  useEffect(() => {
    // 1.5s animation duration, then 0.5s fade out
    const timer = setTimeout(() => {
      setStage('fading');
    }, 1500);

    const finishTimer = setTimeout(() => {
      setStage('done');
      onComplete();
    }, 2000);

    return () => {
      clearTimeout(timer);
      clearTimeout(finishTimer);
    };
  }, [onComplete]);

  if (stage === 'done') return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        transition={{ duration: 0.6, ease: [0.22, 1, 0.36, 1] }}
        className="fixed inset-0 z-50 flex items-center justify-center bg-mulberry overflow-hidden"
      >
        {/* Ambient Radial Lights */}
        <div className="absolute inset-0 bg-radial-at-c from-muted-plum/30 via-mulberry to-deep-aubergine pointer-events-none" />

        {/* Orbiting Information Particles */}
        <div className="absolute w-[420px] h-[420px] rounded-full border border-antique-gold/20 animate-[spin_12s_linear_infinite]" />
        <div className="absolute w-[300px] h-[300px] rounded-full border border-lavender-dusty/15 animate-[spin_8s_linear_infinite_reverse]" />
        
        {/* Animated Particles */}
        <motion.div
          animate={{ scale: [0.8, 1.2, 0.9], opacity: [0.3, 0.7, 0.4] }}
          transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          className="absolute w-2.5 h-2.5 rounded-full bg-antique-gold top-[35%] left-[45%] blur-[0.5px]"
        />
        <motion.div
          animate={{ scale: [1, 1.3, 1], opacity: [0.4, 0.8, 0.5] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut", delay: 0.3 }}
          className="absolute w-2 h-2 rounded-full bg-eucalyptus bottom-[38%] right-[44%]"
        />

        <div className="relative z-10 flex flex-col items-center text-center px-6">
          {/* Custom Brandmark */}
          <motion.div
            initial={{ scale: 0.6, opacity: 0, rotate: -20 }}
            animate={{ scale: 1, opacity: 1, rotate: 0 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="w-20 h-20 rounded-2xl bg-gradient-to-br from-champagne-sand via-antique-gold to-copper-burnt p-[2px] shadow-2xl mb-6"
          >
            <div className="w-full h-full bg-mulberry rounded-2xl flex items-center justify-center relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-tr from-eucalyptus/30 to-lavender-dusty/10" />
              <svg className="w-10 h-10 text-champagne-sand relative z-10" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75">
                <circle cx="12" cy="12" r="9" className="stroke-antique-gold/70" />
                <path d="M12 3v18" strokeDasharray="2 2" className="stroke-lavender-dusty/60" />
                <circle cx="12" cy="12" r="3.5" className="fill-eucalyptus stroke-champagne-sand" />
                <circle cx="12" cy="6" r="1.5" className="fill-burnt-copper" />
                <circle cx="17.5" cy="14" r="1.5" className="fill-antique-gold" />
                <circle cx="6.5" cy="14" r="1.5" className="fill-champagne-sand" />
              </svg>
            </div>
          </motion.div>

          {/* Brand Name */}
          <motion.h1
            initial={{ y: 20, opacity: 0 }}
            animate={{ y: 0, opacity: 1 }}
            transition={{ duration: 0.7, delay: 0.3, ease: "easeOut" }}
            className="text-3xl md:text-5xl font-heading font-bold text-champagne-sand tracking-tight mb-2"
          >
            ExecutiveIntel <span className="text-burnt-copper">AI</span>
          </motion.h1>

          {/* Tagline */}
          <motion.p
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.6, delay: 0.6 }}
            className="text-sm md:text-base font-body text-lavender-dusty/90 tracking-wide uppercase font-medium"
          >
            Intelligence that remembers. Insights that matter.
          </motion.p>
        </div>
      </motion.div>
    </AnimatePresence>
  );
};
