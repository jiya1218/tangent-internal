'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Building2, Brain, Bot, Sparkles, TrendingUp, FileText, Link2, MessageSquare } from 'lucide-react';

interface AgencyPipelineDiagramProps {
  isDark: boolean;
}

export function AgencyPipelineDiagram({ isDark }: AgencyPipelineDiagramProps) {
  const nodes = [
    {
      title: '1. Client & Prospect Domains',
      sub: 'Live Crawl, Schemas, GSC, GA4 & Brand Voice',
      icon: Building2,
      color: '#B87333',
    },
    {
      title: '2. TangentCore 6-Engine AI Core',
      sub: 'ChatGPT, Gemini, Perplexity, Claude, Grok, DeepSeek',
      icon: Brain,
      color: '#C7A15A',
      highlight: true,
    },
    {
      title: '3. Autonomous Fulfillment',
      sub: 'GEO Briefs, WordPress/Shopify Push, Outreach & Social',
      icon: Sparkles,
      color: '#C7A15A',
    },
    {
      title: '4. Qualified Pipeline & ROI',
      sub: 'Executive PDF Reports, Citation Lift & Lead Attribution',
      icon: TrendingUp,
      color: '#10B981',
    },
  ];

  const modules = [
    { label: 'AEO / GEO Suite', icon: Bot },
    { label: 'Claude Content + CMS', icon: FileText },
    { label: 'Digital PR & Backlinks', icon: Link2 },
    { label: 'Social & Media Studio', icon: MessageSquare },
  ];

  return (
    <div
      className={`relative p-6 sm:p-10 rounded-3xl border overflow-hidden ${
        isDark ? 'tc-glass-dark' : 'tc-glass-light'
      }`}
    >
      {/* Animated SVG Flow Line Behind Nodes (Desktop) */}
      <svg
        className="hidden lg:block absolute top-[42%] left-12 right-12 w-[calc(100%-6rem)] h-12 pointer-events-none"
        viewBox="0 0 1000 60"
        preserveAspectRatio="none"
      >
        <defs>
          <linearGradient id="tc-flow-grad" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="#B87333" stopOpacity="0.2" />
            <stop offset="50%" stopColor="#C7A15A" stopOpacity="0.9" />
            <stop offset="100%" stopColor="#10B981" stopOpacity="0.4" />
          </linearGradient>
        </defs>
        <path
          d="M 40 30 Q 260 5, 500 30 T 960 30"
          fill="none"
          stroke="url(#tc-flow-grad)"
          strokeWidth="2.5"
          className="animate-pulse-flow"
        />
      </svg>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 relative z-10">
        {nodes.map((node, idx) => {
          const Icon = node.icon;
          return (
            <motion.div
              key={node.title}
              initial={{ opacity: 0, y: 18 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: idx * 0.12, duration: 0.45 }}
              whileHover={{ y: -6 }}
              className={`relative p-6 rounded-2xl border transition-all ${
                node.highlight
                  ? isDark
                    ? 'bg-[#1D2027] border-[#C7A15A] shadow-xl shadow-[#C7A15A]/15 tc-shimmer overflow-hidden'
                    : 'bg-white border-[#B87333] shadow-xl tc-shimmer overflow-hidden'
                  : isDark
                  ? 'bg-[#0E1014]/90 border-white/10 hover:border-[#C7A15A]/40'
                  : 'bg-white/95 border-[#E5E3DF] hover:border-[#B87333]/40 shadow-sm'
              }`}
            >
              <div
                className="w-11 h-11 rounded-2xl flex items-center justify-center mb-4 border"
                style={{
                  backgroundColor: `${node.color}1F`,
                  borderColor: `${node.color}4D`,
                  color: node.color,
                }}
              >
                <Icon className="w-5 h-5" />
              </div>
              <h4 className="text-sm font-extrabold mb-1.5">{node.title}</h4>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                {node.sub}
              </p>
            </motion.div>
          );
        })}
      </div>

      {/* Connected Execution Pill Strip */}
      <div className="mt-6 pt-5 border-t border-white/10 flex flex-wrap items-center justify-center gap-3 relative z-10">
        {modules.map((m) => {
          const Icon = m.icon;
          return (
            <div
              key={m.label}
              className={`px-3.5 py-2 rounded-xl border text-[11px] font-mono font-bold flex items-center gap-2 ${
                isDark
                  ? 'bg-[#0E1014] border-white/10 text-[#F5E8C7]'
                  : 'bg-[#F6F4F0] border-[#E5E3DF] text-[#181818]'
              }`}
            >
              <Icon className="w-3.5 h-3.5 text-[#C7A15A]" />
              <span>{m.label}</span>
            </div>
          );
        })}
      </div>
    </div>
  );
}
