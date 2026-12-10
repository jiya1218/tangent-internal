'use client';

import React, { useState, useMemo } from 'react';
import { PromptScanItem, TARGET_AI_MODELS } from '@/lib/aeo-engine/prompt-scanner';
import {
  Bot, CheckCircle2, XCircle, ChevronDown, ChevronUp, ExternalLink,
  Copy, Search, Filter, Flame, Sparkles, BarChart3, MessageSquare, ThumbsUp, ThumbsDown
} from 'lucide-react';
import { toast } from 'sonner';
import { ScrollReveal } from '@/components/ui/scroll-reveal';

interface HeatmapProps {
  promptScans?: PromptScanItem[];
  isDark?: boolean;
}

export function MultiModelHeatmap({ promptScans = [], isDark = true }: HeatmapProps) {
  const [expandedRow, setExpandedRow] = useState<number | null>(0);
  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [selectedStatus, setSelectedStatus] = useState<string>('all');
  const [searchQuery, setSearchQuery] = useState<string>('');

  // Extract unique categories for filter
  const categories = useMemo(() => {
    const set = new Set<string>();
    promptScans.forEach(p => {
      if (p.category) set.add(p.category);
    });
    return Array.from(set);
  }, [promptScans]);

  // Compute per-model stats for header summary cards
  const modelStats = useMemo(() => {
    const totalPrompts = promptScans.length;
    if (totalPrompts === 0) return [];

    return TARGET_AI_MODELS.map(model => {
      let mentions = 0;
      let rank1Count = 0;

      promptScans.forEach(scan => {
        const res = scan.modelResults?.find(r => r.modelName === model.name);
        if (res?.brandMentioned) {
          mentions++;
          if (res.rankPosition === 1) rank1Count++;
        }
      });

      const visibilityRate = Math.round((mentions / totalPrompts) * 100);

      return {
        ...model,
        mentions,
        rank1Count,
        visibilityRate,
      };
    });
  }, [promptScans]);

  // Filtered prompt scans based on user selections
  const filteredScans = useMemo(() => {
    return promptScans.filter(scan => {
      // Category Filter
      if (selectedCategory !== 'all' && scan.category !== selectedCategory) {
        return false;
      }
      // Status Filter
      if (selectedStatus === 'mentioned' && scan.shareOfVoice === 0) {
        return false;
      }
      if (selectedStatus === 'unranked' && scan.shareOfVoice > 0) {
        return false;
      }
      // Text Search
      if (searchQuery.trim() !== '') {
        const query = searchQuery.toLowerCase().trim();
        const matchesPrompt = scan.promptText.toLowerCase().includes(query);
        const matchesCategory = scan.category.toLowerCase().includes(query);
        if (!matchesPrompt && !matchesCategory) return false;
      }
      return true;
    });
  }, [promptScans, selectedCategory, selectedStatus, searchQuery]);

  const copyToClipboard = (e: React.MouseEvent, text: string, msg: string) => {
    e.stopPropagation();
    navigator.clipboard.writeText(text);
    toast.success(msg);
  };

  if (!promptScans || promptScans.length === 0) {
    return (
      <div className={`p-8 text-center rounded-2xl border ${
        isDark ? 'bg-[#121419] border-white/10 text-[#9CA3AF]' : 'bg-white border-[#E4E5E9] text-[#52565E] shadow-sm'
      }`}>
        <Flame className="w-8 h-8 text-[#E5A956] mx-auto mb-2 opacity-75" />
        <h4 className="text-sm font-extrabold">No Prompt Heatmap Data Available</h4>
        <p className="text-xs opacity-75 mt-1">Run an audit on any target domain to evaluate multi-model AI search engine visibility.</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {/* MODEL PERFORMANCE CARDS (Top Banner) */}
      <ScrollReveal variant="fadeUp" duration={0.5} className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
        {modelStats.map(stat => (
          <div
            key={stat.name}
            className={`p-4 rounded-2xl border ${
              isDark ? 'bg-[#13151A] border-white/10 hover:border-[#C88339]/40' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]'
            } transition-all`}
          >
            <div className="flex items-start justify-between gap-2 mb-1.5">
              <div>
                <span className={`text-xs font-mono font-bold ${isDark ? 'text-white' : 'text-[#181818]'} flex items-center gap-1.5`}>
                  <Bot className={`w-4 h-4 shrink-0 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'}`} />
                  {stat.label}
                </span>
                <span className={`text-[10px] font-mono block pl-5.5 mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#6B7280]'}`}>
                  {(stat as any).subtitle || 'AI Engine'}
                </span>
              </div>
              <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold shrink-0 ${
                stat.visibilityRate >= 50
                  ? (isDark ? 'bg-[#E5A956]/15 text-[#C88339] border border-[#C88339]/30' : 'bg-[#B87333]/15 text-[#B9732F] border border-[#B87333]/30')
                  : stat.visibilityRate > 0
                  ? 'bg-[#B87333]/10 text-[#B9732F] border border-[#B87333]/20'
                  : (isDark ? 'bg-[#121315] text-[#9CA3AF] border border-white/10' : 'bg-[#F7F7F9] text-[#52565E]')
              }`}>
                {stat.visibilityRate}% Visibility
              </span>
            </div>

            <div className="mt-3 flex items-baseline justify-between text-xs font-mono">
              <span className={`font-semibold ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                Cited: <strong className={isDark ? 'text-white' : 'text-[#181818]'}>{stat.mentions}/{promptScans.length}</strong> Prompts
              </span>
              <span className={`text-[11px] font-bold ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'}`}>
                #{stat.rank1Count} Top Ranks
              </span>
            </div>

            {/* Visual Bar */}
            <div className={`mt-2 w-full ${isDark ? 'bg-[#121315]' : 'bg-[#F7F7F9]'} h-1.5 rounded-full overflow-hidden`}>
              <div
                className={`h-full ${isDark ? 'bg-[#C7A15A]' : 'bg-[#B87333]'} transition-all duration-700`}
                style={{ width: `${stat.visibilityRate}%` }}
              />
            </div>
          </div>
        ))}
      </ScrollReveal>

      {/* HEATMAP STUDIO MAIN CONTAINER */}
      <ScrollReveal variant="fadeUp" delay={0.15} duration={0.55} className={`p-4 sm:p-5 rounded-2xl border ${
        isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]'
      } space-y-4`}>
        
        {/* Header & Controls */}
        <div className={`flex flex-col lg:flex-row lg:items-center justify-between gap-3 pb-4 border-b ${isDark ? 'border-white/10' : 'border-[#E4E5E9]'}`}>
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-extrabold border ${
                isDark ? 'bg-[#E5A956]/15 text-[#C88339] border-[#C88339]/30' : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9]'
              }`}>
                <Flame className="w-3 h-3 inline mr-1 text-[#E5A956] fill-[#C7A15A]" />
                Live Matrix Heatmap
              </span>
              <span className={`text-[11px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'} font-semibold`}>
                {filteredScans.length} of {promptScans.length} Prompts
              </span>
            </div>
            <h3 className={`text-sm sm:text-base font-extrabold ${isDark ? 'text-white' : 'text-[#181818]'} flex items-center gap-2`}>
              AI Multi-Model Search Heatmap Matrix
            </h3>
          </div>

          {/* Interactive Filters Bar (Hidden in PDF print) */}
          <div className="flex flex-wrap items-center gap-2.5 no-print">
            {/* Search Input */}
            <div className="relative shrink-0">
              <Search className={`w-3.5 h-3.5 absolute left-3 top-2.5 ${isDark ? 'text-[#9E9E9E]' : 'text-slate-400'}`} />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search prompt query..."
                className={`text-xs pl-8 pr-3 py-1.5 rounded-xl border ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-white placeholder-[#9CA3AF] focus:border-[#E5A956]' : 'bg-[#F7F4ED] border-[#E5E3DF] text-[#17181C] focus:border-[#C88339]'
                } focus:outline-none transition-all w-44 sm:w-56`}
              />
            </div>

            {/* Category Dropdown Filter */}
            {categories.length > 0 && (
              <select
                value={selectedCategory}
                onChange={e => setSelectedCategory(e.target.value)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                  isDark
                    ? 'bg-[#0B0C10] border-white/10 text-slate-200 focus:border-[#E5A956]'
                    : 'bg-[#F7F4ED] border-[#E5E3DF] text-[#17181C] focus:border-[#C88339]'
                } focus:outline-none transition-all cursor-pointer`}
              >
                <option value="all">All Categories ({promptScans.length})</option>
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat}
                  </option>
                ))}
              </select>
            )}

            {/* Visibility Status Filter */}
            <select
              value={selectedStatus}
              onChange={e => setSelectedStatus(e.target.value)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${
                isDark
                  ? 'bg-[#0B0C10] border-white/10 text-slate-200 focus:border-[#E5A956]'
                  : 'bg-[#F7F4ED] border-[#E5E3DF] text-[#17181C] focus:border-[#C88339]'
              } focus:outline-none transition-all cursor-pointer`}
            >
              <option value="all">All Visibility Statuses</option>
              <option value="mentioned">Mentioned in AI (SoV &gt; 0%)</option>
              <option value="unranked">Not Mentioned (0% SoV)</option>
            </select>
          </div>
        </div>

        {/* HEATMAP LEGEND BAR */}
        <div className={`p-3 rounded-2xl border ${
          isDark ? 'bg-slate-950/60 border-slate-800/80 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-700'
        } flex flex-wrap items-center justify-between gap-4 text-xs font-semibold`}>
          <span className="text-slate-400 font-bold uppercase tracking-wider text-[11px]">Heatmap Color Legend:</span>
          <div className="flex flex-wrap items-center gap-4">
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-emerald-500/20 border border-emerald-500 flex items-center justify-center text-emerald-400 text-[10px] font-black">
                #1
              </span>
              <span>Mentioned (#1 Top Recommendation)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-amber-500/20 border border-amber-500 flex items-center justify-center text-amber-400 text-[10px] font-black">
                #2+
              </span>
              <span>Cited (#2+ Rank Option)</span>
            </span>
            <span className="flex items-center gap-1.5">
              <span className="w-3.5 h-3.5 rounded-md bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 text-[10px]">
                —
              </span>
              <span>Not Mentioned (0% Visibility)</span>
            </span>
          </div>
        </div>

        {/* HEATMAP GRID TABLE */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className={`border-b ${isDark ? 'border-slate-800 text-slate-400' : 'border-slate-200 text-slate-600'} text-xs font-extrabold uppercase tracking-wider`}>
                <th className="pb-3.5 px-4 min-w-[260px] w-1/3 whitespace-nowrap">Target Search Query / Prompt</th>
                <th className="pb-3.5 px-4 min-w-[150px]">Category</th>
                {TARGET_AI_MODELS.map(m => (
                  <th key={m.name} className="pb-3.5 px-3 text-center min-w-[115px] whitespace-nowrap">
                    <div className="flex flex-col items-center gap-0.5">
                      <span className="whitespace-nowrap">{m.label}</span>
                      <span className="text-[10px] text-slate-500 normal-case font-medium whitespace-nowrap">
                        {m.subtitle}
                      </span>
                    </div>
                  </th>
                ))}
                <th className="pb-3.5 px-4 text-right min-w-[110px] whitespace-nowrap">Share of Voice</th>
              </tr>
            </thead>

            <tbody className={`divide-y ${isDark ? 'divide-slate-800/60 text-slate-200' : 'divide-slate-200 text-slate-800'} text-xs sm:text-sm`}>
              {filteredScans.length === 0 ? (
                <tr>
                  <td colSpan={TARGET_AI_MODELS.length + 3} className="py-8 text-center text-slate-500 font-medium">
                    No prompts match your selected filters. Try clearing the search or category selection.
                  </td>
                </tr>
              ) : (
                filteredScans.map((scan, idx) => {
                  const isExpanded = expandedRow === idx;
                  const sov = scan.shareOfVoice;

                  return (
                    <React.Fragment key={idx}>
                      <tr
                        onClick={() => setExpandedRow(isExpanded ? null : idx)}
                        className={`transition-colors cursor-pointer font-medium ${
                          isExpanded
                            ? isDark ? 'bg-[#1A1713]' : 'bg-[#FBF3E4]/60'
                            : isDark ? 'hover:bg-white/[0.03]' : 'hover:bg-[#F7F4ED]'
                        }`}
                      >
                        {/* Target Query (PingAura Style) */}
                        <td className="py-4 px-4">
                          <div className="flex items-start justify-between gap-2 group">
                            <div className="space-y-1.5">
                              <div className="flex items-start gap-2">
                                <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0 mt-1.5" />
                                <span className="font-semibold text-xs sm:text-sm leading-relaxed">
                                  {scan.promptText}
                                </span>
                              </div>
                              <div className="flex items-center gap-1.5 pl-4">
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  (scan.modelResults?.reduce((acc: number, m: any) => acc + (m.citations?.length || 0), 0) || 0) > 0
                                    ? isDark ? 'bg-[#202020] text-white border border-white/10' : 'bg-slate-100 text-slate-800 border border-slate-200'
                                    : isDark ? 'bg-[#181818] text-[#9E9E9E]' : 'bg-slate-50 text-slate-500'
                                }`}>
                                  {(scan.modelResults?.reduce((acc: number, m: any) => acc + (m.citations?.length || 0), 0) || 0) > 0
                                    ? `${scan.modelResults.reduce((acc: number, m: any) => acc + (m.citations?.length || 0), 0)} citations`
                                    : 'No citation'}
                                </span>
                                <span className={`px-2 py-0.5 rounded-md text-[10px] font-bold ${
                                  isDark ? 'bg-[#202020] text-slate-300 border border-white/10' : 'bg-slate-100 text-slate-700 border border-slate-200'
                                }`}>
                                  {scan.category || 'Competitor'}
                                </span>
                                {(scan as any).isHighValue && (
                                  <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-500/15 text-amber-400 border border-amber-500/30">
                                    HIGH VALUE
                                  </span>
                                )}
                              </div>
                            </div>
                            <button
                              onClick={e => copyToClipboard(e, scan.promptText, 'Prompt copied to clipboard!')}
                              className={`p-1.5 rounded-lg border transition-all shrink-0 opacity-0 group-hover:opacity-100 ${
                                isDark
                                  ? 'bg-slate-800 border-slate-700 text-slate-400 hover:text-white hover:bg-slate-700'
                                  : 'bg-slate-100 border-slate-300 text-slate-600 hover:text-slate-900 hover:bg-slate-200'
                              }`}
                              title="Copy Full Prompt"
                            >
                              <Copy className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>

                        {/* Category Pill */}
                        <td className="py-4 px-4 whitespace-nowrap">
                          <span className={`px-3 py-1 rounded-full text-[11px] font-extrabold border whitespace-nowrap ${
                            isDark
                              ? 'bg-slate-950 text-slate-300 border-slate-800'
                              : 'bg-slate-100 text-slate-800 border-slate-300 shadow-2xs'
                          }`}>
                            {scan.category}
                          </span>
                        </td>

                        {/* AI Models Evaluation Cell (Heatmap Colored Cells) */}
                        {TARGET_AI_MODELS.map(model => {
                          const res = scan.modelResults?.find(r => r.modelName === model.name);
                          const isMentioned = res?.brandMentioned;
                          const isRank1 = res?.rankPosition === 1;

                          return (
                            <td key={model.name} className="py-4 px-3 text-center whitespace-nowrap min-w-[130px]">
                              {isMentioned ? (
                                <span
                                  className={`inline-flex items-center justify-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black whitespace-nowrap transition-transform transform hover:scale-105 ${
                                    isRank1
                                      ? isDark
                                        ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 shadow-sm shadow-emerald-500/10'
                                        : 'bg-emerald-100 text-emerald-950 border border-emerald-300 font-extrabold shadow-2xs'
                                      : isDark
                                      ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40 shadow-sm shadow-amber-500/10'
                                      : 'bg-amber-100 text-amber-950 border border-amber-300 font-extrabold shadow-2xs'
                                  }`}
                                  title={res?.responseText?.substring(0, 150)}
                                >
                                  <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                                  <span className="whitespace-nowrap">{isRank1 ? '#1 Rank' : '#2+ Cited'}</span>
                                </span>
                              ) : (
                                <span className={`inline-flex items-center justify-center px-3 py-1.5 rounded-xl text-xs font-bold whitespace-nowrap ${
                                  isDark
                                    ? 'bg-slate-950/60 text-slate-500 border border-slate-800/80'
                                    : 'bg-slate-100 text-slate-600 border border-slate-300 font-bold'
                                }`}>
                                  —
                                </span>
                              )}
                            </td>
                          );
                        })}

                        {/* Share of Voice Column */}
                        <td className="py-4 px-4 text-right whitespace-nowrap min-w-[110px]">
                          <div className="flex items-center justify-end gap-2 whitespace-nowrap">
                            <span className={`px-2.5 py-1 rounded-xl text-xs font-black border whitespace-nowrap ${
                              sov >= 75
                                ? isDark ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40' : 'bg-emerald-100 text-emerald-950 border-emerald-300 font-black'
                                : sov >= 25
                                ? isDark ? 'bg-[#E5A956]/20 text-[#E5A956] border-[#E5A956]/40' : 'bg-[#FBF3E4] text-[#9E5D1D] border-[#E5A956]/40 font-black'
                                : isDark ? 'bg-white/5 text-[#9CA3AF] border-white/10' : 'bg-[#F7F4ED] text-[#5C5852] border-[#E5E3DF] font-extrabold'
                            }`}>
                              {sov}% SoV
                            </span>
                            {isExpanded ? (
                              <ChevronUp className="w-4 h-4 text-[#E5A956]" />
                            ) : (
                              <ChevronDown className="w-4 h-4 text-[#8C8A84]" />
                            )}
                          </div>
                        </td>
                      </tr>

                      {/* EXPANDED ACCORDION: RAW AI RESPONSES & CITATIONS INSPECTOR */}
                      {isExpanded && (
                        <tr className={isDark ? 'bg-slate-950/80' : 'bg-slate-50/90'}>
                          <td colSpan={TARGET_AI_MODELS.length + 3} className="p-6 border-b border-slate-200 dark:border-slate-800 space-y-4">
                            <div className="flex items-center justify-between pb-3 border-b border-slate-800">
                              <h4 className={`text-xs font-extrabold uppercase tracking-wider flex items-center gap-1.5 ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'}`}>
                                <MessageSquare className="w-4 h-4" /> Live AI Engine Outputs for: "{scan.promptText}"
                              </h4>
                              <span className="text-xs text-slate-400 font-semibold">
                                Click any response box to view citations & sentiment
                              </span>
                            </div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                              {scan.modelResults?.map(mRes => (
                                <div
                                  key={mRes.modelName}
                                  className={`p-4 rounded-2xl border space-y-3 ${
                                    mRes.brandMentioned
                                      ? isDark
                                        ? 'bg-slate-900 border-emerald-500/30'
                                        : 'bg-white border-emerald-300 shadow-md'
                                      : isDark
                                      ? 'bg-slate-900/60 border-slate-800'
                                      : 'bg-white border-slate-200'
                                  }`}
                                >
                                  <div className="flex items-center justify-between gap-2">
                                    <div className="min-w-0">
                                      <span className={`font-black text-xs block ${isDark ? 'text-white' : 'text-slate-900'}`}>
                                        {mRes.modelLabel}
                                      </span>
                                      {mRes.latencyMs ? (
                                        <span className="text-[10px] font-mono text-slate-400 block truncate">
                                          Live response • {mRes.latencyMs}ms
                                        </span>
                                      ) : null}
                                    </div>

                                    <div className="flex items-center gap-2">
                                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold uppercase border ${
                                        mRes.brandMentioned
                                          ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/30'
                                          : 'bg-slate-800 text-slate-500 border-slate-700'
                                      }`}>
                                        {mRes.brandMentioned ? `Rank #${mRes.rankPosition}` : 'Not Mentioned'}
                                      </span>

                                      {mRes.brandMentioned && (
                                        <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold flex items-center gap-1 ${
                                          mRes.sentiment === 'positive'
                                            ? 'bg-emerald-500/10 text-emerald-400'
                                            : 'bg-slate-800 text-slate-300'
                                        }`}>
                                          <ThumbsUp className="w-2.5 h-2.5 text-emerald-400" />
                                          {mRes.sentiment}
                                        </span>
                                      )}
                                    </div>
                                  </div>

                                  {/* AI Output Response Text */}
                                  <div className={`p-3.5 rounded-xl border text-xs leading-relaxed font-mono ${
                                    isDark ? 'bg-slate-950/70 border-slate-800 text-slate-300' : 'bg-slate-50 border-slate-200 text-slate-800'
                                  }`}>
                                    "{mRes.responseText}"
                                  </div>

                                  {/* Citations / Links */}
                                  {mRes.citations && mRes.citations.length > 0 && (
                                    <div className="space-y-1">
                                      <span className="text-[11px] font-bold text-slate-400 block">Extracted Citations:</span>
                                      <div className="flex flex-wrap gap-1.5">
                                        {mRes.citations.map((cite, cIdx) => (
                                          <a
                                            key={cIdx}
                                            href={cite}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`px-2 py-1 rounded-lg border text-[11px] font-semibold flex items-center gap-1 transition-colors ${
                                              isDark
                                                ? 'bg-[#E5A956]/10 border-[#E5A956]/25 text-[#E5A956] hover:text-[#F5D399]'
                                                : 'bg-[#FBF3E4] border-[#E5A956]/40 text-[#9E5D1D] hover:text-[#17181C]'
                                            }`}
                                          >
                                            <span>{cite.replace(/^https?:\/\//, '').split('/')[0]}</span>
                                            <ExternalLink className="w-2.5 h-2.5" />
                                          </a>
                                        ))}
                                      </div>
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                          </td>
                        </tr>
                      )}
                    </React.Fragment>
                  );
                })
              )}
            </tbody>
          </table>
        </div>
      </ScrollReveal>
    </div>
  );
}
