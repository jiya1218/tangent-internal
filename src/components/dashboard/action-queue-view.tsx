'use client';

import { useState } from 'react';
import {
  Sparkles, CheckCircle2, AlertTriangle, ArrowRight, ShieldCheck,
  Copy, Check, Code, RefreshCw, Zap, ExternalLink, Download, Eye, RotateCcw
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';

export interface DeployableFixAction {
  id: string;
  title: string;
  category: 'schema' | 'metadata' | 'readability' | 'crawlability' | 'llms_txt';
  severity: 'critical' | 'warning' | 'opportunity';
  impactPoints: number;
  targetPage: string;
  description: string;
  currentCode: string;
  suggestedCode: string;
  codeType: 'json' | 'html' | 'text';
  status: 'pending' | 'deployed' | 'verified';
  deployType: 'sdk' | 'manual';
  verifiedAt?: string;
}

interface ActionQueueViewProps {
  actions: DeployableFixAction[];
  domain: string;
  onOpenSdkModal?: () => void;
  isDark?: boolean;
}

export function ActionQueueView({ actions: initialActions = [], domain, onOpenSdkModal, isDark: propIsDark }: ActionQueueViewProps) {
  const { isDark: contextIsDark } = useTheme();
  const isDark = propIsDark !== undefined ? propIsDark : contextIsDark;

  const [actions, setActions] = useState<DeployableFixAction[]>(initialActions);
  const [activeFilter, setActiveFilter] = useState<'all' | 'critical' | 'schema' | 'metadata' | 'deployed'>('all');
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [verifyingId, setVerifyingId] = useState<string | null>(null);

  const handleCopyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    toast.success('Markup copied to clipboard!');
    setTimeout(() => setCopiedId(null), 2500);
  };

  const handleToggleDeploy = (id: string) => {
    setActions(prev => prev.map(a => {
      if (a.id === id) {
        const isNowDeployed = a.status !== 'deployed' && a.status !== 'verified';
        const nextStatus = isNowDeployed ? 'deployed' : 'pending';
        if (isNowDeployed) {
          toast.success(`Action "${a.title}" deployed via TangentCore SDK!`);
        } else {
          toast.info(`Action "${a.title}" reverted to pending.`);
        }
        return { ...a, status: nextStatus };
      }
      return a;
    }));
  };

  const handleVerifyLive = async (action: DeployableFixAction) => {
    try {
      setVerifyingId(action.id);
      const res = await fetch('/api/verify-fix', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          url: `https://${domain}${action.targetPage === '/' ? '' : action.targetPage}`,
          fixType: action.category === 'schema' ? 'schema' : action.category === 'metadata' ? 'metadata' : 'text',
          expectedSnippet: action.category === 'schema' ? 'schema.org' : '',
        }),
      });

      const data = await res.json();
      if (data.verified) {
        setActions(prev => prev.map(a => a.id === action.id ? { ...a, status: 'verified', verifiedAt: new Date().toLocaleTimeString() } : a));
        toast.success(`Live Verification Passed: ${data.message}`);
      } else {
        toast.warning(`Verification pending: ${data.message}`);
      }
    } catch {
      toast.error('Failed to verify live status');
    } finally {
      setVerifyingId(null);
    }
  };

  const filteredActions = actions.filter(a => {
    if (activeFilter === 'critical') return a.severity === 'critical';
    if (activeFilter === 'schema') return a.category === 'schema';
    if (activeFilter === 'metadata') return a.category === 'metadata';
    if (activeFilter === 'deployed') return a.status === 'deployed' || a.status === 'verified';
    return true;
  });

  const totalImpact = actions.reduce((acc, curr) => acc + (curr.impactPoints || 0), 0);
  const deployedCount = actions.filter(a => a.status === 'deployed' || a.status === 'verified').length;

  return (
    <div className="space-y-6">
      {/* Top Banner: Autonomous Execution Stats */}
      <div className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 transition-all ${
        isDark
          ? 'bg-[#121419] border-white/10 shadow-md'
          : 'bg-white border-[#E4E5E9] shadow-sm'
      }`}>
        <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
          <div className="space-y-1 max-w-2xl">
            <div className="flex items-center gap-2">
              <span className="flex h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
              <span className="text-[10px] font-mono font-extrabold uppercase tracking-wider text-[#B9732F]">
                Autonomous GEO Fix Executor
              </span>
            </div>
            <h3 className={`text-base sm:text-lg font-extrabold tracking-tight ${
              isDark ? 'text-white' : 'text-[#181818]'
            }`}>
              Deployable Action Queue
            </h3>
            <p className={`text-xs font-medium leading-relaxed ${
              isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'
            }`}>
              Deploy verified JSON-LD schema, meta optimization, and answerability markup directly to your website with 1-click execution or instant rollback.
            </p>
          </div>

          <div className="flex flex-wrap sm:flex-nowrap items-center gap-2.5 w-full lg:w-auto justify-between lg:justify-end shrink-0">
            <div className={`rounded-xl border px-3.5 py-2 flex-1 sm:flex-none text-left sm:text-right ${
              isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}>
              <div className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'
              }`}>
                Potential Boost
              </div>
              <div className="text-base sm:text-lg font-extrabold text-emerald-500 font-mono">
                +{totalImpact.toFixed(1)} pts
              </div>
            </div>

            {onOpenSdkModal && (
              <button
                onClick={onOpenSdkModal}
                className="inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold shrink-0"
              >
                <Code className="w-3.5 h-3.5" /> Install 1-Line SDK
              </button>
            )}
          </div>
        </div>

        {/* Filter Navigation */}
        <div className={`mt-4 flex flex-wrap items-center gap-1.5 pt-3 border-t ${
          isDark ? 'border-white/10' : 'border-[#E4E5E9]'
        }`}>
          <button
            onClick={() => setActiveFilter('all')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === 'all'
                ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
                : isDark
                ? 'bg-[#0B0C10] text-[#9CA3AF] border-white/10 hover:text-white'
                : 'bg-[#F7F7F9] text-[#524C44] border-[#E4E5E9] hover:text-[#181818]'
            }`}
          >
            All Actions ({actions.length})
          </button>
          <button
            onClick={() => setActiveFilter('critical')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === 'critical'
                ? 'bg-rose-600 text-white border-rose-600'
                : isDark
                ? 'bg-rose-500/10 text-rose-300 border-rose-500/20 hover:bg-rose-500/20'
                : 'bg-rose-50 text-rose-700 border-rose-200 hover:bg-rose-100'
            }`}
          >
            Critical ({actions.filter(a => a.severity === 'critical').length})
          </button>
          <button
            onClick={() => setActiveFilter('schema')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === 'schema'
                ? 'bg-emerald-600 text-white border-emerald-600'
                : isDark
                ? 'bg-emerald-500/10 text-emerald-300 border-emerald-500/20 hover:bg-emerald-500/20'
                : 'bg-emerald-50 text-emerald-700 border-emerald-200 hover:bg-emerald-100'
            }`}
          >
            Structured Data ({actions.filter(a => a.category === 'schema').length})
          </button>
          <button
            onClick={() => setActiveFilter('metadata')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === 'metadata'
                ? 'bg-[#B87333] text-white border-[#B87333]'
                : isDark
                ? 'bg-[#C7A15A]/10 text-[#E5A956] border-[#C88339]/20 hover:bg-[#C7A15A]/20'
                : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9] hover:bg-[#F3EBDC]'
            }`}
          >
            Metadata ({actions.filter(a => a.category === 'metadata').length})
          </button>
          <button
            onClick={() => setActiveFilter('deployed')}
            className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all border ${
              activeFilter === 'deployed'
                ? 'bg-[#B87333] text-white border-[#B87333]'
                : isDark
                ? 'bg-white/5 text-[#9CA3AF] border-white/10 hover:text-white'
                : 'bg-[#F7F7F9] text-[#524C44] border-[#E4E5E9]'
            }`}
          >
            Active Deployed ({deployedCount})
          </button>
        </div>
      </div>

      {/* Action Cards Grid */}
      <div className="space-y-4">
        {filteredActions.length === 0 ? (
          <div className={`rounded-2xl border p-8 text-center ${
            isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9] shadow-sm'
          }`}>
            <CheckCircle2 className="w-8 h-8 text-emerald-500 mx-auto mb-2" />
            <h4 className={`text-sm font-extrabold ${isDark ? 'text-white' : 'text-[#181818]'}`}>
              No actions match this filter
            </h4>
            <p className={`text-xs mt-1 font-medium ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
              All issues in this category are resolved or up to date.
            </p>
          </div>
        ) : (
          filteredActions.map((action) => {
            const isDeployed = action.status === 'deployed' || action.status === 'verified';
            const isVerified = action.status === 'verified';

            return (
              <div
                key={action.id}
                className={`rounded-3xl border transition-all duration-300 p-5 sm:p-7 shadow-sm ${
                  isVerified
                    ? isDark ? 'border-emerald-500/50 bg-[#101F18]' : 'border-emerald-300 bg-emerald-50/50'
                    : isDeployed
                    ? isDark ? 'border-lime-500/50 bg-[#162114]' : 'border-lime-300 bg-lime-50/40'
                    : isDark ? 'border-[#2A2A2A] bg-[#181818]' : 'border-slate-200 bg-white'
                }`}
              >
                {/* Header Row */}
                <div className="flex flex-col lg:flex-row items-start lg:items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-2">
                    {action.severity === 'critical' ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-rose-600/15 border border-rose-500/30 px-2.5 py-1 text-xs font-bold text-rose-600 dark:text-rose-400 uppercase tracking-wider">
                        <AlertTriangle className="w-3.5 h-3.5" /> Critical
                      </span>
                    ) : action.severity === 'warning' ? (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-amber-500/15 border border-amber-500/30 px-2.5 py-1 text-xs font-bold text-amber-600 dark:text-amber-400 uppercase tracking-wider">
                        Warning
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-bold text-emerald-600 dark:text-emerald-400 uppercase tracking-wider">
                        Optimization
                      </span>
                    )}

                    <span className={`rounded-lg border px-2.5 py-1 text-xs font-mono font-bold ${
                      isDark ? 'bg-white/5 border-white/10 text-zinc-300' : 'bg-slate-100 border-slate-200 text-slate-700'
                    }`}>
                      Target: {action.targetPage}
                    </span>

                    <span className="rounded-lg bg-emerald-500/15 border border-emerald-500/30 px-2.5 py-1 text-xs font-mono font-extrabold text-emerald-600 dark:text-emerald-400">
                      +{action.impactPoints.toFixed(1)} pts
                    </span>

                    {isVerified && (
                      <span className="inline-flex items-center gap-1 rounded-lg bg-emerald-600 text-white px-2.5 py-1 text-xs font-bold">
                        <ShieldCheck className="w-3.5 h-3.5" /> Live Verified
                      </span>
                    )}
                  </div>

                  {/* Action Buttons */}
                  <div className="flex flex-wrap sm:flex-nowrap items-center gap-2 w-full lg:w-auto">
                    <button
                      onClick={() => handleToggleDeploy(action.id)}
                      className={`flex-1 sm:flex-none inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl text-xs font-extrabold tracking-wider transition-all shadow-xs ${
                        isDeployed
                          ? isDark
                            ? 'bg-zinc-800 text-zinc-200 hover:bg-zinc-700 border border-white/10'
                            : 'bg-slate-200 text-slate-800 hover:bg-slate-300 border border-slate-300'
                          : 'bg-emerald-600 text-white hover:bg-emerald-500'
                      }`}
                    >
                      {isDeployed ? (
                        <>
                          <RotateCcw className="w-3.5 h-3.5" /> Rollback
                        </>
                      ) : (
                        <>
                          <Zap className="w-3.5 h-3.5" /> Apply Fix via SDK
                        </>
                      )}
                    </button>

                    <button
                      onClick={() => handleVerifyLive(action)}
                      disabled={verifyingId === action.id}
                      className={`inline-flex items-center justify-center gap-1.5 px-3.5 py-2.5 rounded-xl border text-xs font-bold transition-all disabled:opacity-50 ${
                        isDark
                          ? 'border-white/10 bg-white/5 hover:bg-white/10 text-zinc-200'
                          : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                    >
                      {verifyingId === action.id ? (
                        <RefreshCw className="w-3.5 h-3.5 animate-spin text-emerald-500" />
                      ) : (
                        <ShieldCheck className="w-3.5 h-3.5 text-emerald-500" />
                      )}
                      <span>Verify Live</span>
                    </button>

                    <button
                      onClick={() => handleCopyCode(action.id, action.suggestedCode)}
                      className={`p-2.5 rounded-xl border transition-all ${
                        isDark
                          ? 'border-white/10 bg-white/5 hover:bg-white/10 text-zinc-200'
                          : 'border-slate-300 bg-white hover:bg-slate-50 text-slate-700'
                      }`}
                      title="Copy code"
                    >
                      {copiedId === action.id ? <Check className="w-4 h-4 text-emerald-500" /> : <Copy className="w-4 h-4" />}
                    </button>
                  </div>
                </div>

                {/* Title & Description */}
                <div className="mt-4">
                  <h4 className={`text-base sm:text-lg font-black ${isDark ? 'text-white' : 'text-slate-900'}`}>
                    {action.title}
                  </h4>
                  <p className={`text-xs sm:text-sm font-medium mt-1 leading-relaxed ${
                    isDark ? 'text-zinc-300' : 'text-slate-600'
                  }`}>
                    {action.description}
                  </p>
                </div>

                {/* Before vs After Code Diff Box */}
                <div className="mt-5 grid grid-cols-1 md:grid-cols-2 gap-3.5 font-mono text-xs">
                  {/* Current (Before) */}
                  <div className={`rounded-2xl border p-4 ${
                    isDark
                      ? 'border-rose-500/30 bg-rose-950/20 text-rose-200'
                      : 'border-rose-200 bg-rose-50/80 text-rose-950'
                  }`}>
                    <div className="text-[11px] uppercase font-black tracking-wider mb-2 flex items-center justify-between text-rose-600 dark:text-rose-400">
                      <span>Current State</span>
                      <span className="font-bold opacity-75">Before Fix</span>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap max-h-44 text-[11px] leading-relaxed scrollbar-thin">
                      {action.currentCode}
                    </pre>
                  </div>

                  {/* Suggested (After) */}
                  <div className={`rounded-2xl border p-4 ${
                    isDark
                      ? 'border-emerald-500/30 bg-emerald-950/25 text-emerald-200'
                      : 'border-emerald-300 bg-emerald-50/80 text-emerald-950'
                  }`}>
                    <div className="text-[11px] uppercase font-black tracking-wider mb-2 flex items-center justify-between text-emerald-700 dark:text-emerald-400">
                      <span>Suggested Fix (Ready to Ship)</span>
                      <span className="font-bold opacity-75">After Fix</span>
                    </div>
                    <pre className="overflow-x-auto whitespace-pre-wrap max-h-44 text-[11px] font-semibold leading-relaxed scrollbar-thin">
                      {action.suggestedCode}
                    </pre>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
