'use client';

import React, { useEffect, useRef, useState } from 'react';
import { animate, motion, useInView } from 'framer-motion';
import { Bot, CheckCircle2, ShieldCheck, Sparkles } from 'lucide-react';
import { soundEngine } from '@/lib/sound-engine';

/**
 * Smoothly animates a numeric stat from 0 to target when scrolled into view.
 */
export function AnimatedCounter({
  target,
  prefix = '',
  suffix = '',
  decimals = 0,
  duration = 1.4,
  className = '',
}: {
  target: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  duration?: number;
  className?: string;
}) {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.4 });
  const [display, setDisplay] = useState(
    decimals > 0 ? (0).toFixed(decimals) : '0'
  );

  useEffect(() => {
    if (!inView) return;
    const ctrl = animate(0, target, {
      duration,
      ease: [0.22, 1, 0.36, 1],
      onUpdate: (latest) => {
        setDisplay(decimals > 0 ? latest.toFixed(decimals) : Math.round(latest).toString());
      },
    });
    return () => ctrl.stop();
  }, [inView, target, decimals, duration]);

  return (
    <span ref={ref} className={className}>
      {prefix}
      {display}
      {suffix}
    </span>
  );
}

const LIVE_ENGINES = [
  'ChatGPT-4o',
  'Google Gemini',
  'Perplexity Pro',
  'Claude Sonnet',
  'DeepSeek R1',
  'xAI Grok',
] as const;

/**
 * Animated 6-engine ticker strip that cycles a live active probe highlight across platforms.
 */
export function LiveEngineStrip({ isDark }: { isDark: boolean }) {
  const [activeIdx, setActiveIdx] = useState(0);

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActiveIdx((prev) => (prev + 1) % LIVE_ENGINES.length);
    }, 1700);
    return () => window.clearInterval(timer);
  }, []);

  return (
    <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 w-full xl:w-auto">
      {LIVE_ENGINES.map((engine, idx) => {
        const isActive = idx === activeIdx;
        return (
          <motion.div
            key={engine}
            onClick={() => {
              soundEngine.playUiTick();
              setActiveIdx(idx);
            }}
            whileHover={{ y: -2, scale: 1.03 }}
            whileTap={{ scale: 0.98 }}
            animate={{
              borderColor: isActive
                ? isDark
                  ? 'rgba(229,169,86,0.75)'
                  : 'rgba(185,115,47,0.75)'
                : isDark
                ? 'rgba(255,255,255,0.1)'
                : '#E5E3DF',
            }}
            transition={{ duration: 0.35 }}
            className={`relative px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap cursor-pointer overflow-hidden ${
              isDark ? 'bg-[#1B1C1F] text-[#F6F6F4]' : 'bg-white text-[#181818] shadow-xs'
            }`}
          >
            {isActive && (
              <motion.span
                layoutId="engine-active-glow"
                className={`absolute inset-0 pointer-events-none ${
                  isDark ? 'bg-[#E5A956]/10' : 'bg-[#B9732F]/8'
                }`}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              />
            )}
            <Bot
              className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                isActive ? 'text-[#E5A956]' : 'text-[#C7A15A]/75'
              }`}
            />
            <span className="relative z-10">{engine}</span>
            {isActive && (
              <span className="relative z-10 flex h-1.5 w-1.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#E5A956] opacity-75" />
                <span className="relative inline-flex rounded-full h-1.5 w-1.5 bg-[#E5A956]" />
              </span>
            )}
          </motion.div>
        );
      })}
    </div>
  );
}

const OVERVIEW_STATUS = [
  { label: 'ChatGPT — Referenced', warn: false },
  { label: 'Gemini — Referenced', warn: false },
  { label: 'Claude — Referenced', warn: false },
  { label: 'Perplexity — Position #2', warn: false },
  { label: 'Grok — Position #1', warn: false },
  { label: 'DeepSeek — Limited Coverage', warn: true },
] as const;

/**
 * Interactive animated Prospect & Client AI Overview telemetry card for Section 3 Block 1.
 */
export function LiveOverviewCard({ isDark }: { isDark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.25 });

  return (
    <div
      ref={ref}
      className={`relative p-8 rounded-3xl border overflow-hidden ${
        isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
      } space-y-5 hover-luxury-lift`}
    >
      {/* Subtle animated scan bar at top edge */}
      <motion.div
        aria-hidden="true"
        initial={{ x: '-100%' }}
        animate={inView ? { x: '100%' } : { x: '-100%' }}
        transition={{ duration: 2.6, repeat: Infinity, repeatDelay: 3.2, ease: 'easeInOut' }}
        className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#E5A956] to-transparent pointer-events-none"
      />

      <div className={`flex items-center justify-between pb-4 border-b ${isDark ? 'border-white/10' : 'border-[#E5E3DF]'}`}>
        <span className="text-xs font-mono text-[#C7A15A] font-bold">
          PROSPECT &amp; CLIENT AI OVERVIEW
        </span>
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C7A15A]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase">
          <span className="h-1.5 w-1.5 rounded-full bg-[#C7A15A] animate-pulse" />
          CLIENT-READY AUDIT
        </span>
      </div>

      <div className="grid grid-cols-3 gap-3 text-xs font-mono">
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
          <span className={`block text-[10px] ${isDark ? 'text-[#B7B7B5]' : 'text-[#6E685F]'}`}>
            Models Monitored
          </span>
          <span className="text-base sm:text-lg font-bold text-[#C7A15A]">
            <AnimatedCounter target={6} suffix=" Active" duration={1.1} />
          </span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
          <span className={`block text-[10px] ${isDark ? 'text-[#B7B7B5]' : 'text-[#6E685F]'}`}>
            Citation Coverage
          </span>
          <span className="text-base sm:text-lg font-bold text-[#C7A15A]">
            <AnimatedCounter target={94} suffix="%" duration={1.4} />
          </span>
        </div>
        <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
          <span className={`block text-[10px] ${isDark ? 'text-[#B7B7B5]' : 'text-[#6E685F]'}`}>
            Average Position
          </span>
          <span className="text-base sm:text-lg font-bold text-[#B87333]">
            #<AnimatedCounter target={1.8} decimals={1} duration={1.2} />
          </span>
        </div>
      </div>

      <div className={`border-t pt-4 ${isDark ? 'border-white/10' : 'border-[#E5E3DF]'}`}>
        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono font-medium">
          {OVERVIEW_STATUS.map((item, idx) => (
            <motion.div
              key={item.label}
              initial={{ opacity: 0, y: 8 }}
              animate={inView ? { opacity: 1, y: 0 } : { opacity: 0, y: 8 }}
              transition={{ duration: 0.4, delay: 0.2 + idx * 0.1, ease: [0.22, 1, 0.36, 1] }}
              className={`flex items-center gap-1.5 ${
                item.warn ? 'text-amber-500' : isDark ? 'text-emerald-400' : 'text-emerald-700'
              }`}
            >
              {item.warn ? (
                <Sparkles className="w-3.5 h-3.5 shrink-0" />
              ) : (
                <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
              )}
              <span>{item.label}</span>
            </motion.div>
          ))}
        </div>
      </div>
    </div>
  );
}

const SCHEMA_LINES = [
  '{',
  '  "@context": "https://schema.org",',
  '  "@type": "Organization",',
  '  "name": "TangentCore",',
  '  "sameAs": [',
  '    "https://linkedin.com/company/tangentcore"',
  '  ],',
  '  "url": "https://tangentcore.in"',
  '}',
];

/**
 * Animated JSON-LD structured schema preview with staggered line reveal and validation sweep.
 */
export function LiveSchemaCard({ isDark }: { isDark: boolean }) {
  const ref = useRef<HTMLDivElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });

  return (
    <div
      ref={ref}
      className={`relative p-8 rounded-3xl border overflow-hidden ${
        isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
      } space-y-4 hover-luxury-lift`}
    >
      <div className={`flex items-center justify-between pb-4 border-b ${isDark ? 'border-white/10' : 'border-[#E5E3DF]'}`}>
        <span className="text-xs font-mono text-[#B87333] font-bold uppercase">
          AI SCHEMA INTELLIGENCE
        </span>
        <motion.span
          initial={{ scale: 0.85, opacity: 0 }}
          animate={inView ? { scale: 1, opacity: 1 } : { scale: 0.85, opacity: 0 }}
          transition={{ duration: 0.45, delay: 0.85 }}
          className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C7A15A]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase"
        >
          <ShieldCheck className="w-3 h-3" />
          AI OPTIMIZED · VERIFIED
        </motion.span>
      </div>

      <div
        className={`relative p-4 rounded-2xl border font-mono text-xs overflow-hidden ${
          isDark ? 'bg-[#0B0B0C] border-white/10 text-[#C7A15A]' : 'bg-[#F6F5F3] border-[#E5E3DF] text-[#B87333]'
        }`}
      >
        {/* Subtle vertical shimmer pass */}
        <motion.div
          aria-hidden="true"
          initial={{ y: '-100%' }}
          animate={inView ? { y: '220%' } : { y: '-100%' }}
          transition={{ duration: 2.2, delay: 0.4, repeat: Infinity, repeatDelay: 4.5, ease: 'easeInOut' }}
          className="absolute inset-x-0 h-12 bg-gradient-to-b from-transparent via-[#E5A956]/10 to-transparent pointer-events-none"
        />
        <pre className="relative z-10 leading-relaxed">
          <code>
            {SCHEMA_LINES.map((line, i) => (
              <motion.span
                key={i}
                initial={{ opacity: 0, x: -6 }}
                animate={inView ? { opacity: 1, x: 0 } : { opacity: 0, x: -6 }}
                transition={{ duration: 0.25, delay: 0.1 + i * 0.075 }}
                className="block"
              >
                {line}
              </motion.span>
            ))}
          </code>
        </pre>
      </div>
    </div>
  );
}
