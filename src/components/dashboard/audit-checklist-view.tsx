'use client';

import { useState } from 'react';
import {
  CheckCircle2, AlertTriangle, XCircle, Search, Filter,
  ShieldCheck, FileCode, Bot, Cpu, Zap, ArrowRight, Layers
} from 'lucide-react';
import { AuditCheckItem } from '@/lib/aeo-engine/page-analyzer';
import { useTheme } from '@/components/theme-provider';

interface AuditChecklistViewProps {
  checklist: AuditCheckItem[];
  domain?: string;
  onNavigateToActions?: () => void;
  onFixClick?: () => void;
  isDark?: boolean;
}

export function AuditChecklistView({
  checklist = [],
  domain,
  onNavigateToActions,
  onFixClick,
  isDark: propIsDark
}: AuditChecklistViewProps) {
  const { isDark: contextIsDark } = useTheme();
  const isDark = propIsDark !== undefined ? propIsDark : contextIsDark;
  const handleFixRedirect = onNavigateToActions || onFixClick;

  const [selectedCategory, setSelectedCategory] = useState<string>('all');
  const [statusFilter, setStatusFilter] = useState<'all' | 'pass' | 'warn' | 'fail'>('all');
  const [searchQuery, setSearchQuery] = useState('');

  const categories = [
    { key: 'all', label: 'All Checks (106)', icon: Layers },
    { key: 'structured_data', label: 'Structured Data', icon: FileCode },
    { key: 'ai_readability', label: 'AI Readability', icon: Bot },
    { key: 'crawlability', label: 'Crawlability & SSR', icon: Cpu },
    { key: 'technical_seo', label: 'Technical SEO', icon: Zap },
    { key: 'entity_clarity', label: 'Entity Clarity', icon: ShieldCheck },
  ];

  const filteredItems = checklist.filter(item => {
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (statusFilter !== 'all' && item.status !== statusFilter) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return item.name.toLowerCase().includes(q) || item.finding.toLowerCase().includes(q);
    }
    return true;
  });

  const passCount = checklist.filter(c => c.status === 'pass').length;
  const warnCount = checklist.filter(c => c.status === 'warn').length;
  const failCount = checklist.filter(c => c.status === 'fail').length;

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <div className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all ${
        isDark ? 'bg-[#121419] border-white/10 shadow-md' : 'bg-white border-[#E4E5E9] shadow-sm'
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-[#B9732F]">
                106-Point GEO Audit Matrix
              </span>
            </div>
            <h3 className={`text-base sm:text-lg font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-[#181818]'
            }`}>
              Audit Matrix &amp; Check Inspection
            </h3>
            <p className={`text-xs font-medium leading-relaxed max-w-2xl ${
              isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'
            }`}>
              Itemized checks evaluating pre-JS crawlability, JSON-LD schemas, LLM entity clarity, and direct answerability.
            </p>
          </div>

          {/* Quick Metrics */}
          <div className="grid grid-cols-3 gap-2 w-full lg:w-auto shrink-0 font-mono text-center">
            <button
              onClick={() => setStatusFilter(statusFilter === 'pass' ? 'all' : 'pass')}
              className={`px-3.5 py-2 rounded-xl border transition-all ${
                statusFilter === 'pass' ? 'ring-2 ring-emerald-500' : ''
              } ${
                isDark ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-800'
              }`}
            >
              <div className="font-extrabold text-base sm:text-lg">{passCount}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider">Passed</div>
            </button>

            <button
              onClick={() => setStatusFilter(statusFilter === 'warn' ? 'all' : 'warn')}
              className={`px-3.5 py-2 rounded-xl border transition-all ${
                statusFilter === 'warn' ? 'ring-2 ring-amber-500' : ''
              } ${
                isDark ? 'bg-amber-500/10 border-amber-500/30 text-amber-400' : 'bg-amber-50 border-amber-200 text-amber-800'
              }`}
            >
              <div className="font-extrabold text-base sm:text-lg">{warnCount}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider">Warnings</div>
            </button>

            <button
              onClick={() => setStatusFilter(statusFilter === 'fail' ? 'all' : 'fail')}
              className={`px-3.5 py-2 rounded-xl border transition-all ${
                statusFilter === 'fail' ? 'ring-2 ring-rose-500' : ''
              } ${
                isDark ? 'bg-rose-500/10 border-rose-500/30 text-rose-400' : 'bg-rose-50 border-rose-200 text-rose-800'
              }`}
            >
              <div className="font-extrabold text-base sm:text-lg">{failCount}</div>
              <div className="text-[10px] font-bold uppercase tracking-wider">Fixes Needed</div>
            </button>
          </div>
        </div>

        {/* Filter bar */}
        <div className={`mt-4 flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3 border-t pt-3 ${
          isDark ? 'border-white/10' : 'border-[#E4E5E9]'
        }`}>
          <div className="flex flex-wrap items-center gap-1.5">
            {categories.map(cat => {
              const Icon = cat.icon;
              const isSelected = selectedCategory === cat.key;
              return (
                <button
                  key={cat.key}
                  onClick={() => setSelectedCategory(cat.key)}
                  className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                    isSelected
                      ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
                      : isDark
                      ? 'bg-[#0B0C10] text-[#9CA3AF] border-white/10 hover:text-white'
                      : 'bg-[#F7F7F9] text-[#524C44] border-[#E4E5E9] hover:text-[#181818]'
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.label}</span>
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <button
              onClick={() => setStatusFilter(statusFilter === 'fail' ? 'all' : 'fail')}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
                statusFilter === 'fail'
                  ? 'bg-rose-600 text-white border-rose-600'
                  : isDark
                  ? 'bg-rose-500/10 text-rose-300 border-rose-500/20 hover:bg-rose-500/20'
                  : 'bg-rose-50 text-rose-800 border-rose-200 hover:bg-rose-100'
              }`}
            >
              Only Fixes
            </button>
            {statusFilter !== 'all' && (
              <button
                onClick={() => setStatusFilter('all')}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                  isDark ? 'bg-white/5 border-white/10 text-[#9CA3AF]' : 'bg-[#F7F7F9] border-[#E4E5E9] text-[#524C44]'
                }`}
              >
                Reset
              </button>
            )}
          </div>
        </div>
      </div>

      {/* Checks List */}
      <div className={`rounded-2xl border overflow-hidden transition-all ${
        isDark ? 'border-white/10 bg-[#121419] divide-y divide-white/5' : 'border-[#E4E5E9] bg-white divide-y divide-[#EFE9DE] shadow-sm'
      }`}>
        {filteredItems.length === 0 ? (
          <div className={`p-12 text-center text-sm font-medium ${isDark ? 'text-zinc-400' : 'text-slate-500'}`}>
            No audit checks found matching the selected filter.
          </div>
        ) : (
          filteredItems.map(item => (
            <div
              key={item.id}
              className={`p-5 sm:p-6 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 transition-colors ${
                isDark ? 'hover:bg-white/[0.02]' : 'hover:bg-slate-50/70'
              }`}
            >
              <div className="flex items-start gap-3.5 min-w-0 flex-1">
                <div className="mt-0.5 shrink-0">
                  {item.status === 'pass' ? (
                    <CheckCircle2 className="w-5 h-5 text-emerald-500" />
                  ) : item.status === 'warn' ? (
                    <AlertTriangle className="w-5 h-5 text-amber-500" />
                  ) : (
                    <XCircle className="w-5 h-5 text-rose-500" />
                  )}
                </div>

                <div className="min-w-0 space-y-1">
                  <div className="flex flex-wrap items-center gap-2">
                    <h4 className={`text-sm sm:text-base font-bold ${
                      isDark ? 'text-white' : 'text-slate-900'
                    }`}>
                      {item.name}
                    </h4>
                    <span className={`text-[10px] uppercase font-mono font-bold px-2 py-0.5 rounded border ${
                      isDark ? 'bg-white/5 text-zinc-300 border-white/10' : 'bg-slate-100 text-slate-700 border-slate-200'
                    }`}>
                      {item.category.replace('_', ' ')}
                    </span>
                    <span className="text-[11px] font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{item.impact.toFixed(1)} pts
                    </span>
                  </div>
                  <p className={`text-xs sm:text-sm leading-relaxed font-medium ${
                    isDark ? 'text-zinc-300' : 'text-slate-600'
                  }`}>
                    {item.finding}
                  </p>
                </div>
              </div>

              {item.fixDescription && handleFixRedirect && (
                <button
                  onClick={handleFixRedirect}
                  className={`inline-flex items-center justify-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold shrink-0 transition-all shadow-xs w-full md:w-auto ${
                    isDark
                      ? 'bg-emerald-500/15 border border-emerald-500/30 hover:bg-emerald-500/25 text-emerald-300'
                      : 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  }`}
                >
                  <span>View Fix</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              )}
            </div>
          ))
        )}
      </div>
    </div>
  );
}
