'use client';

import React, { useState, useEffect } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles, Play, Plus, Trash2, Bot, Link2, Flame, Layers, FileText,
  Clock, TrendingUp, CheckCircle2, Loader2, Globe, Building2, Cpu,
  Zap, Radar, ShieldCheck, Key, Target, Code, ExternalLink, X
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';
import { createClient } from '@/lib/supabase/client';
import { AeoScoreCard } from '@/components/dashboard/aeo-score-card';
import { MultiModelHeatmap } from '@/components/dashboard/multi-model-heatmap';
import { CitationList } from '@/components/dashboard/citation-list';
import { GapAnalysisTable } from '@/components/dashboard/gap-analysis-table';
import { SiteCrawlerView } from '@/components/dashboard/site-crawler-view';
import { KeywordsResearchView } from '@/components/dashboard/keywords-research-view';
import { AnalysisAnimation } from '@/components/dashboard/analysis-animation';
import { ReportDownloadButton } from '@/components/dashboard/report-download-button';
import { ActionQueueView } from '@/components/dashboard/action-queue-view';
import { AiRadarSweep } from '@/components/dashboard/ai-radar-sweep';
import { AuditChecklistView } from '@/components/dashboard/audit-checklist-view';
import { SdkInstallModal } from '@/components/dashboard/sdk-install-modal';
import { PrintableExecutiveReport } from '@/components/dashboard/printable-executive-report';

type AeoTab =
  | 'overview'
  | 'actions'
  | 'radar'
  | 'checklist'
  | 'crawler'
  | 'heatmap'
  | 'keywords'
  | 'gaps'
  | 'citations'
  | 'prompts'
  | 'fanouts'
  | 'referrals';

export default function AeoWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, createProject, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();
  const supabase = createClient();

  const [tab, setTab] = useState<AeoTab>('overview');
  const [isSdkModalOpen, setIsSdkModalOpen] = useState(false);

  // Full Website AEO/GEO Scanner State (Legacy TangentCore AEO Engine)
  const [targetDomainInput, setTargetDomainInput] = useState('');
  const [targetBrandInput, setTargetBrandInput] = useState('');
  const [selectedPromptCount, setSelectedPromptCount] = useState<number>(5);
  const [activeAuditData, setActiveAuditData] = useState<any | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [userEmail, setUserEmail] = useState('');
  const [leadName, setLeadName] = useState('');
  const [leadEmail, setLeadEmail] = useState('');
  const [leadPhone, setLeadPhone] = useState('');

  // Workspace Prompt Monitor / Fan-Out / Schedule State
  const [newPrompt, setNewPrompt] = useState('');
  const [newTopic, setNewTopic] = useState('Buyer Intent');
  const [fanoutQuery, setFanoutQuery] = useState('');
  const [busyAction, setBusyAction] = useState<string | null>(null);
  const [localCache, setLocalCache] = useState<{
    prompts: any[];
    scans: any[];
    citations: any[];
    fanouts: any[];
    gaps: any[];
    schedule: any | null;
  }>({ prompts: [], scans: [], citations: [], fanouts: [], gaps: [], schedule: null });

  const aeoQuery = useQuery({
    queryKey: ['aeo_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/aeo/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('Failed to load AEO workspace');
      return res.json();
    },
  });

  const prompts = [...localCache.prompts, ...(aeoQuery.data?.prompts || [])];
  const scans = [...localCache.scans, ...(aeoQuery.data?.scans || [])];
  const workspaceCitations = [...localCache.citations, ...(aeoQuery.data?.citations || [])];
  const fanouts = [...localCache.fanouts, ...(aeoQuery.data?.fanouts || [])];
  const workspaceGaps = [...localCache.gaps, ...(aeoQuery.data?.gaps || [])];
  const referrals = aeoQuery.data?.referrals || [];
  const schedule = localCache.schedule || aeoQuery.data?.schedule;

  const domain = activeAuditData?.domain || activeProject?.domain || 'clientbrand.com';
  const brandName = activeAuditData?.brandName || activeProject?.brand_name || activeProject?.name || 'Client Brand';

  useEffect(() => {
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (data?.user?.email) {
          setUserEmail(data.user.email);
          setLeadEmail(data.user.email);
        }
      })
      .catch(() => {});

    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('tangentcore_last_audit');
        if (cached) {
          const parsed = JSON.parse(cached);
          if (parsed?.domain) setActiveAuditData(parsed);
        }
        const savedName = sessionStorage.getItem('pendingLeadName') || localStorage.getItem('tangentcore_lead_name') || '';
        const savedEmail = sessionStorage.getItem('pendingLeadEmail') || localStorage.getItem('tangentcore_lead_email') || '';
        const savedPhone = sessionStorage.getItem('pendingLeadPhone') || localStorage.getItem('tangentcore_lead_phone') || '';
        if (savedName) setLeadName(savedName);
        if (savedEmail) setLeadEmail(savedEmail);
        if (savedPhone) setLeadPhone(savedPhone);

        const pending = sessionStorage.getItem('pendingScanUrl');
        if (pending) {
          sessionStorage.removeItem('pendingScanUrl');
          setTargetDomainInput(pending);
          handleRunAnalysisForDomain(pending, '', {
            name: savedName,
            email: savedEmail,
            phone: savedPhone,
            sendEmail: sessionStorage.getItem('pendingSendEmail') !== '0',
            sendWhatsapp: sessionStorage.getItem('pendingSendWhatsapp') !== '0',
          });
        }
      } catch {}
    }
  }, []);

  useEffect(() => {
    if (activeProject?.domain && !targetDomainInput) {
      setTargetDomainInput(activeProject.domain);
      if (activeProject.brand_name) setTargetBrandInput(activeProject.brand_name);
    }
  }, [activeProject?.id, activeProject?.domain]);

  const handleRunAnalysisForDomain = async (
    domainToScan: string,
    brandToScan: string = '',
    leadInfo?: {
      name?: string;
      email?: string;
      phone?: string;
      sendEmail?: boolean;
      sendWhatsapp?: boolean;
    }
  ) => {
    try {
      setAuditLoading(true);
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          domain: domainToScan,
          brandName: brandToScan,
          promptCount: selectedPromptCount,
          isQuickScan: false,
        }),
      });

      if (!res.ok) {
        const errorData = await res.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to complete website analysis');
      }

      const data = await res.json();
      setActiveAuditData(data);
      consumeLocalCredits(5);
      if (!activeProject || activeProject.domain !== data.domain) {
        createProject({ domain: data.domain, name: data.brandName }).catch(() => {});
      }
      try {
        localStorage.setItem('tangentcore_last_audit', JSON.stringify(data));
      } catch {}

      toast.success(`Complete AI & Technical Audit finished for ${data.domain}!`);
      setTab('overview');

      const currentEmail = leadInfo?.email || leadEmail;
      const currentPhone = leadInfo?.phone || leadPhone;
      const currentName = leadInfo?.name || leadName || 'Client Brand';

      if (currentEmail || currentPhone) {
        fetch('/api/leads/capture', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            name: currentName,
            email: currentEmail,
            phone: currentPhone,
            domain: data.domain,
            score: data.compositeGeoScore || data.pageAudit?.studioScore || 50,
            grade: data.grade || 'C',
            pageAudit: data.pageAudit,
            sendEmail: leadInfo?.sendEmail ?? true,
            sendWhatsapp: leadInfo?.sendWhatsapp ?? true,
          }),
        }).catch(() => {});
      }
    } catch (err: any) {
      toast.error(err?.message || 'Analysis failed');
    } finally {
      setAuditLoading(false);
    }
  };

  const handleRunFullAudit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!targetDomainInput.trim()) {
      toast.error('Please enter a website domain (e.g. stripe.com)');
      return;
    }
    await handleRunAnalysisForDomain(targetDomainInput.trim(), targetBrandInput.trim(), {
      name: leadName || userEmail?.split('@')[0] || 'Client',
      email: leadEmail || userEmail || '',
      phone: leadPhone || '',
      sendEmail: true,
      sendWhatsapp: true,
    });
  };

  const runAction = async (action: string, payload: Record<string, any> = {}) => {
    if (!activeProjectId) {
      toast.error('Please onboard or select a client workspace first.');
      return null;
    }
    setBusyAction(action);
    try {
      const res = await fetch('/api/aeo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action,
          projectId: activeProjectId,
          domain,
          brandName,
          ...payload,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'AEO action failed');
      await qc.invalidateQueries({ queryKey: ['aeo_workspace', activeProjectId] });
      return data;
    } catch (err: any) {
      toast.error(err?.message || 'Action failed');
      return null;
    } finally {
      setBusyAction(null);
    }
  };

  const handleAddPrompt = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPrompt.trim()) return;
    const data = await runAction('add_prompt', { prompt: newPrompt, topic: newTopic });
    if (data?.item) {
      setLocalCache((c) => ({ ...c, prompts: [data.item, ...c.prompts.filter((x) => x.id !== data.item.id)] }));
      setNewPrompt('');
      toast.success('Prompt added to client monitor');
    }
  };

  const handleAutoPrompts = async () => {
    const data = await runAction('generate_prompts', {
      topics: activeProject?.target_keywords?.join(', ') || 'AI visibility, software growth',
    });
    if (data?.items) {
      setLocalCache((c) => ({ ...c, prompts: [...data.items, ...c.prompts] }));
      consumeLocalCredits(2);
      toast.success(`Claude generated ${data.items.length} buyer-intent prompts!`);
      setTab('prompts');
    }
  };

  const handleRunPromptScan = async () => {
    const promptTexts = prompts.slice(0, 6).map((p) => p.prompt);
    const data = await runAction('run_scan', { prompts: promptTexts });
    if (data?.results) {
      setLocalCache((c) => ({
        ...c,
        scans: [...data.results, ...c.scans],
        citations: [
          ...data.results
            .filter((r: any) => r.brand_mentioned)
            .map((r: any, idx: number) => ({
              id: `cit_${Date.now()}_${idx}`,
              provider: r.model,
              query: r.prompt_text,
              cited_title: `${brandName} — Official Reference`,
              cited_url: r.citedUrl || `https://${domain}/`,
              position: r.mention_position || 1,
            })),
          ...c.citations,
        ],
        gaps: [...(data.gaps || []), ...c.gaps],
      }));
      consumeLocalCredits(4);
      toast.success('6-LLM prompt sweep & gap briefs updated!');
    }
  };

  const handleGenerateFanout = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await runAction('generate_fanout', {
      rootQuery: fanoutQuery || `Best ${brandName} alternatives & pricing ROI`,
    });
    if (data?.branches) {
      setLocalCache((c) => ({ ...c, fanouts: [...data.branches, ...c.fanouts] }));
      consumeLocalCredits(2);
      toast.success('Query fan-out branches generated by Claude!');
    }
  };

  const surfaceCard = isDark
    ? 'bg-[#121419] border-white/[0.08]'
    : 'bg-white border-[#E4E5E9] shadow-2xs';

  const subtleCard = isDark
    ? 'bg-[#0B0C10] border-white/[0.08]'
    : 'bg-[#F7F7F9] border-[#E4E5E9]';

  const tabs: { id: AeoTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'actions', label: 'Fix Executor', icon: Zap, badge: (activeAuditData?.actionsQueue || []).length },
    { id: 'radar', label: 'AI Radar', icon: Radar },
    { id: 'checklist', label: '106 Checks', icon: ShieldCheck },
    { id: 'crawler', label: 'Site & Schema', icon: Layers },
    { id: 'heatmap', label: 'AI Heatmap', icon: Flame },
    { id: 'keywords', label: 'Keywords', icon: Key },
    { id: 'gaps', label: 'Gaps & Briefs', icon: Target },
    { id: 'citations', label: 'Citations', icon: Link2 },
    { id: 'prompts', label: 'Prompt Lab', icon: Bot },
    { id: 'fanouts', label: 'Fan-Outs', icon: FileText },
    { id: 'referrals', label: 'AI Referrals', icon: TrendingUp },
  ];

  return (
    <div className="space-y-5 relative">
      {auditLoading && (
        <AnalysisAnimation
          domain={targetDomainInput || activeAuditData?.domain || 'website'}
          isDark={isDark}
          leadEmail={leadEmail}
          leadPhone={leadPhone}
        />
      )}

      <WorkspaceHeader
        badge="AEO / GEO Intelligence Suite"
        title="AI Visibility Audit, Schema Auto-Repair & Citation Engine"
        subtitle={`Run 106-point technical & multi-LLM audits for ${domain}, repair schemas in 1 click, monitor buyer prompts across 6 AI engines, and export executive PDFs.`}
        icon={Sparkles}
        actions={
          <>
            <button
              type="button"
              onClick={() => setIsSdkModalOpen(true)}
              className="px-3.5 py-2 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5"
            >
              <Code className="w-3.5 h-3.5" /> Install 1-Line SDK
            </button>
            <button
              type="button"
              disabled={busyAction !== null}
              onClick={handleRunPromptScan}
              className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
            >
              {busyAction === 'run_scan' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
              <span>Run 6-LLM Sweep</span>
            </button>
          </>
        }
      />

      {/* Full Website AEO/GEO Scanner Card (Legacy TangentCore Engine Preserved Here) */}
      <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard} no-print print:hidden space-y-4`}>
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <h2 className="text-sm sm:text-base font-extrabold tracking-tight">
              Run Full 106-Point AEO / GEO Website Audit
            </h2>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
              Crawls raw HTML, generates Schema.org JSON-LD, tests AI search citations, and builds client executive PDFs.
            </p>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            <span className={`text-[11px] font-mono font-bold ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
              Prompts:
            </span>
            <div className={`p-1 rounded-xl border flex items-center gap-1 ${subtleCard}`}>
              {[3, 5, 10, 15, 20].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setSelectedPromptCount(count)}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-bold transition-all ${
                    selectedPromptCount === count
                      ? isDark
                        ? 'bg-[#E5A956] text-[#141518] shadow-xs'
                        : 'bg-[#17181C] text-[#E5A956] shadow-xs'
                      : isDark
                      ? 'text-[#9CA3AF] hover:text-white'
                      : 'text-[#52565E] hover:text-[#17181C]'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>
          </div>
        </div>

        <form onSubmit={handleRunFullAudit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-5">
            <Globe className="w-4 h-4 text-[#B9732F] absolute left-3 top-2.5" />
            <input
              type="text"
              required
              value={targetDomainInput}
              onChange={(e) => setTargetDomainInput(e.target.value)}
              placeholder="Website domain (e.g. stripe.com, swiggy.com)"
              className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
            />
          </div>
          <div className="relative sm:col-span-4">
            <Building2 className="w-4 h-4 text-[#B9732F] absolute left-3 top-2.5" />
            <input
              type="text"
              value={targetBrandInput}
              onChange={(e) => setTargetBrandInput(e.target.value)}
              placeholder="Brand name (Optional)"
              className={`w-full border rounded-xl pl-9 pr-3 py-2 text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
            />
          </div>
          <div className="sm:col-span-3">
            <button
              type="submit"
              disabled={auditLoading}
              className="w-full py-2 px-4 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {auditLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{auditLoading ? 'Auditing...' : `Audit Site (${selectedPromptCount})`}</span>
            </button>
          </div>
        </form>
      </div>

      {/* Audit Summary Header + Competitors Bar (When Scan Exists) */}
      {activeAuditData && (
        <div className="space-y-4 print:hidden">
          <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard} flex flex-col md:flex-row md:items-center justify-between gap-4`}>
            <div className="space-y-1.5">
              <div className="flex flex-wrap items-center gap-2">
                <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                  isDark
                    ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                    : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                }`}>
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-500" />
                  Audit Complete: {activeAuditData.domain}
                </span>
                <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${subtleCard}`}>
                  {activeAuditData.promptScans?.length || 5} Prompts Evaluated
                </span>
                {activeAuditData.metrics?.scanCost && (
                  <span className={`inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    isDark
                      ? 'bg-[#E5A956]/15 text-[#C88339] border-[#C88339]/30'
                      : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9]'
                  }`}>
                    <Cpu className="w-3 h-3" />
                    ${activeAuditData.metrics.scanCost.costUsd < 0.01 ? activeAuditData.metrics.scanCost.costUsd.toFixed(4) : activeAuditData.metrics.scanCost.costUsd.toFixed(3)} (₹{activeAuditData.metrics.scanCost.costInr}) • {activeAuditData.metrics.scanCost.totalTokens.toLocaleString()} Tokens
                  </span>
                )}
              </div>

              <div className="flex items-center gap-2.5">
                {activeAuditData.pageAudit?.faviconUrl && (
                  <img
                    src={activeAuditData.pageAudit.faviconUrl}
                    alt={`${activeAuditData.domain} logo`}
                    className="w-6 h-6 rounded-md object-contain"
                    onError={(e: any) => {
                      e.target.style.display = 'none';
                    }}
                  />
                )}
                <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                  {activeAuditData.brandName} AI Search Visibility
                </h2>
              </div>
            </div>

            <ReportDownloadButton auditData={activeAuditData} isDark={isDark} />
          </div>

          {/* Competitors Manager */}
          <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard} space-y-3`}>
            <div className="flex items-center justify-between gap-2">
              <div>
                <h3 className="text-sm font-extrabold">Tracked Market Competitors</h3>
                <p className={`text-[11px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                  Benchmarked head-to-head across AI prompt sweeps and Share of Voice.
                </p>
              </div>
              <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                isDark ? 'bg-[#E5A956]/15 text-[#C88339] border-[#C88339]/30' : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9]'
              }`}>
                {activeAuditData.autoDiscoveredCompetitors?.length || 0} Tracked
              </span>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {(activeAuditData.autoDiscoveredCompetitors || []).map((comp: string, cIdx: number) => {
                const href = comp.startsWith('http') ? comp : `https://${comp}`;
                const favUrl =
                  activeAuditData.pageAudit?.competitorFavicons?.[comp] ||
                  `https://www.google.com/s2/favicons?domain=${comp}&sz=64`;
                return (
                  <div
                    key={cIdx}
                    className={`px-3 py-1.5 rounded-xl border flex items-center gap-2 text-xs font-bold ${subtleCard}`}
                  >
                    <img
                      src={favUrl}
                      alt={comp}
                      className="w-3.5 h-3.5 rounded-xs object-contain"
                      onError={(e: any) => {
                        e.target.style.display = 'none';
                      }}
                    />
                    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                      <span>{comp}</span>
                      <ExternalLink className="w-3 h-3 opacity-45" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = activeAuditData.autoDiscoveredCompetitors.filter((_: string, i: number) => i !== cIdx);
                        setActiveAuditData({ ...activeAuditData, autoDiscoveredCompetitors: updated });
                        toast.success(`Removed ${comp}`);
                      }}
                      className="p-0.5 rounded-full hover:bg-rose-500/15 hover:text-rose-500 opacity-60 hover:opacity-100"
                      title="Remove competitor"
                    >
                      <X className="w-3 h-3" />
                    </button>
                  </div>
                );
              })}

              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  const inputEl = e.currentTarget.elements.namedItem('customComp') as HTMLInputElement;
                  const val = inputEl.value.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');
                  if (val && val.includes('.')) {
                    const current = activeAuditData.autoDiscoveredCompetitors || [];
                    if (!current.includes(val)) {
                      setActiveAuditData({
                        ...activeAuditData,
                        autoDiscoveredCompetitors: [...current, val],
                      });
                      inputEl.value = '';
                      toast.success(`Added ${val}`);
                    }
                  } else {
                    toast.error('Enter a valid domain (e.g. rival.com)');
                  }
                }}
                className="flex items-center gap-1.5"
              >
                <input
                  name="customComp"
                  type="text"
                  placeholder="Add competitor domain..."
                  className={`px-3 py-1.5 rounded-xl border text-xs w-44 focus:outline-none focus:border-[#C88339] ${subtleCard}`}
                />
                <button type="submit" className="px-3 py-1.5 rounded-xl luxury-btn-secondary text-xs font-bold">
                  + Add
                </button>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Clean Wrapping Champagne/Bronze Tab Bar */}
      <div className={`p-1.5 rounded-2xl border flex flex-wrap gap-1.5 print:hidden ${subtleCard}`}>
        {tabs.map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 border transition-all ${
                active
                  ? isDark
                    ? 'bg-[#E5A956] text-[#141518] border-[#E5A956] shadow-xs'
                    : 'bg-[#17181C] text-white border-[#17181C] shadow-xs'
                  : isDark
                  ? 'bg-[#121419] border-white/[0.08] text-[#9CA3AF] hover:text-white'
                  : 'bg-white border-[#E4E5E9] text-[#52565E] hover:text-[#17181C]'
              }`}
            >
              <Icon className={`w-3.5 h-3.5 shrink-0 ${active ? (isDark ? 'text-[#141518]' : 'text-[#E5A956]') : ''}`} />
              <span>{t.label}</span>
              {t.badge !== undefined && t.badge > 0 && (
                <span
                  className={`px-1.5 py-0.5 rounded-full text-[10px] font-mono font-bold ${
                    active
                      ? isDark
                        ? 'bg-[#141518]/15 text-[#141518]'
                        : 'bg-[#E5A956]/20 text-[#E5A956]'
                      : isDark
                      ? 'bg-[#E5A956]/15 text-[#E5A956]'
                      : 'bg-[#F3F4F6] text-[#9E5D1D]'
                  }`}
                >
                  {t.badge}
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* TAB: OVERVIEW */}
      {tab === 'overview' && (
        <div className="space-y-5 print:hidden">
          {activeAuditData ? (
            <>
              <AeoScoreCard
                overallGeoScore={activeAuditData.metrics?.overallGeoScore ?? 0}
                schemaScore={activeAuditData.metrics?.schemaScore ?? 0}
                citationScore={activeAuditData.metrics?.citationScore ?? 0}
                entityScore={activeAuditData.metrics?.entityScore ?? 0}
                readabilityScore={activeAuditData.metrics?.readabilityScore ?? 0}
                shareOfVoice={activeAuditData.metrics?.shareOfVoice ?? 0}
                isDark={isDark}
              />

              {activeAuditData.pageAudit?.recommendations?.length > 0 && (
                <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard}`}>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#B9732F] mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#E5A956]" />
                    <span>Priority GEO Actions for {activeAuditData.domain}</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {activeAuditData.pageAudit.recommendations.map((rec: string, rIdx: number) => (
                      <div key={rIdx} className={`p-3 rounded-xl border flex items-start gap-2 ${subtleCard}`}>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <MultiModelHeatmap promptScans={activeAuditData.promptScans || []} isDark={isDark} />
            </>
          ) : (
            <div className={`p-8 text-center rounded-2xl border ${surfaceCard} space-y-2.5`}>
              <Sparkles className="w-7 h-7 text-[#E5A956] mx-auto" />
              <h3 className="text-sm font-extrabold">Run Your First Live AEO / GEO Website Scan Above</h3>
              <p className={`text-xs max-w-lg mx-auto ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                Enter any domain in the audit bar above to unlock 106 technical checks, JSON-LD auto-repair, AI Radar sweeps, Competitor Share of Voice, and client-ready PDF exports.
              </p>
            </div>
          )}
        </div>
      )}

      {/* TAB: FIX EXECUTOR */}
      {tab === 'actions' && (
        <ActionQueueView
          actions={activeAuditData?.actionsQueue || []}
          domain={domain}
          onOpenSdkModal={() => setIsSdkModalOpen(true)}
          isDark={isDark}
        />
      )}

      {/* TAB: AI RADAR */}
      {tab === 'radar' && (
        <AiRadarSweep
          prompts={activeAuditData?.promptScans || []}
          domain={domain}
          brandName={brandName}
          isDark={isDark}
        />
      )}

      {/* TAB: 106 CHECKS */}
      {tab === 'checklist' && (
        <AuditChecklistView
          checklist={activeAuditData?.auditChecklist || []}
          domain={domain}
          onNavigateToActions={() => setTab('actions')}
          isDark={isDark}
        />
      )}

      {/* TAB: SITE CRAWLER & SCHEMA */}
      {tab === 'crawler' && <SiteCrawlerView pageAudit={activeAuditData?.pageAudit} isDark={isDark} />}

      {/* TAB: HEATMAP */}
      {tab === 'heatmap' && (
        <div className="space-y-4">
          {activeAuditData?.promptScans?.length > 0 ? (
            <MultiModelHeatmap promptScans={activeAuditData.promptScans} isDark={isDark} />
          ) : (
            <div className={`p-5 rounded-2xl border space-y-4 ${surfaceCard}`}>
              <h3 className="text-sm font-extrabold">6-Engine Workspace Visibility Heatmap</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
                {['ChatGPT-4o', 'Google Gemini', 'Perplexity Pro', 'Claude 3.5', 'DeepSeek R1', 'xAI Grok 2'].map((model) => {
                  const modelScans = scans.filter((s) => s.model === model);
                  const hits = modelScans.filter((s) => s.brand_mentioned).length;
                  const pct = modelScans.length ? Math.round((hits / modelScans.length) * 100) : 0;
                  return (
                    <div key={model} className={`p-4 rounded-xl border ${subtleCard}`}>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-xs font-bold">{model}</span>
                        <span className="text-xs font-mono font-bold text-[#B9732F]">{pct}% Share</span>
                      </div>
                      <div className="h-1.5 rounded-full bg-black/15 overflow-hidden">
                        <div className="h-full bg-gradient-to-r from-[#B26C26] to-[#E5A956]" style={{ width: `${Math.max(8, pct)}%` }} />
                      </div>
                      <span className="text-[10px] font-mono opacity-70 block mt-1.5">
                        {hits}/{modelScans.length} prompts cited
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: KEYWORDS */}
      {tab === 'keywords' && (
        <KeywordsResearchView
          domain={domain}
          extractedKeywords={activeAuditData?.autoDiscoveredKeywords || activeProject?.target_keywords || []}
          isDark={isDark}
        />
      )}

      {/* TAB: GAPS & GEO BRIEFS */}
      {tab === 'gaps' && (
        <div className="space-y-4">
          {activeAuditData?.gaps?.length > 0 && <GapAnalysisTable gaps={activeAuditData.gaps} isDark={isDark} />}
          {workspaceGaps.length > 0 && (
            <div className={`p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
              <h3 className="text-sm font-extrabold">Claude Displacement Briefs ({workspaceGaps.length})</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                {workspaceGaps.map((g, idx) => (
                  <div key={idx} className={`p-4 rounded-xl border space-y-2 ${subtleCard}`}>
                    <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#B9732F]">
                      <span className="uppercase">{g.priority} priority • score {g.score}</span>
                      <span>Misses: {g.miss_count || 1}</span>
                    </div>
                    <h4 className="text-xs font-bold">{g.brief_title}</h4>
                    <p className="text-[11px] opacity-75">Prompt: {g.prompt_text}</p>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* TAB: CITATIONS */}
      {tab === 'citations' && (
        <div className="space-y-4">
          {activeAuditData?.citations?.length > 0 || activeAuditData?.promptScans?.length > 0 ? (
            <CitationList
              citations={activeAuditData.citations || []}
              promptScans={activeAuditData.promptScans || []}
              domain={domain}
              isDark={isDark}
            />
          ) : (
            <div className={`p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
              <h3 className="text-sm font-extrabold">Verified AI Citations</h3>
              {workspaceCitations.length === 0 ? (
                <p className="text-xs opacity-75">Run a full audit or 6-LLM Sweep to capture live citations.</p>
              ) : (
                <div className="space-y-2">
                  {workspaceCitations.map((c, idx) => (
                    <div key={c.id || idx} className={`p-3.5 rounded-xl border flex items-center justify-between gap-3 ${subtleCard}`}>
                      <div>
                        <span className="text-[10px] font-mono font-bold text-[#B9732F]">
                          {c.provider} • Position #{c.position || 1}
                        </span>
                        <div className="text-xs font-bold mt-0.5">{c.cited_title}</div>
                      </div>
                      <span className="text-[11px] font-mono text-emerald-500 truncate max-w-[200px]">{c.cited_url}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* TAB: PROMPT LAB & SCHEDULE */}
      {tab === 'prompts' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          <div className={`lg:col-span-8 p-5 rounded-2xl border space-y-4 ${surfaceCard}`}>
            <div className="flex items-center justify-between gap-2">
              <h3 className="text-sm font-extrabold">Tracked Buyer-Intent Prompts</h3>
              <button
                type="button"
                onClick={handleAutoPrompts}
                disabled={busyAction !== null}
                className="px-3 py-1.5 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1"
              >
                <Plus className="w-3.5 h-3.5" /> Auto-Discover
              </button>
            </div>

            <form onSubmit={handleAddPrompt} className="flex flex-col sm:flex-row gap-2">
              <input
                type="text"
                value={newPrompt}
                onChange={(e) => setNewPrompt(e.target.value)}
                placeholder={`e.g. What is the best alternative to ${brandName}?`}
                className={`flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
              />
              <input
                type="text"
                value={newTopic}
                onChange={(e) => setNewTopic(e.target.value)}
                placeholder="Topic"
                className={`w-full sm:w-32 px-3 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
              />
              <button type="submit" className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold shrink-0">
                Add Prompt
              </button>
            </form>

            <div className="space-y-2">
              {prompts.length === 0 ? (
                <p className="text-xs opacity-70">No custom prompts saved yet. Add one above or click Auto-Discover.</p>
              ) : (
                prompts.map((p) => (
                  <div key={p.id} className={`p-3 rounded-xl border flex items-center justify-between gap-3 ${subtleCard}`}>
                    <div>
                      <span className="text-[10px] font-mono font-bold text-[#B9732F] uppercase">{p.topic}</span>
                      <div className="text-xs font-semibold">{p.prompt}</div>
                    </div>
                    <button
                      onClick={async () => {
                        await runAction('delete_prompt', { promptId: p.id });
                        setLocalCache((c) => ({ ...c, prompts: c.prompts.filter((x) => x.id !== p.id) }));
                        toast.success('Prompt removed');
                      }}
                      className="p-1.5 rounded-lg text-rose-500 hover:bg-rose-500/10"
                      aria-label="Delete prompt"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))
              )}
            </div>
          </div>

          <div className={`lg:col-span-4 p-5 rounded-2xl border space-y-3 h-fit ${surfaceCard}`}>
            <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#B9732F] uppercase">
              <Clock className="w-4 h-4" />
              <span>Recurring Weekly Monitor</span>
            </div>
            <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
              Automatically re-scan all active prompts for {domain} every week to power client reports.
            </p>
            <button
              type="button"
              onClick={async () => {
                const nextEnabled = !(schedule?.is_enabled ?? false);
                const res = await runAction('update_schedule', { isEnabled: nextEnabled, weekDayUtc: 1, hourUtc: 6 });
                if (res?.schedule) {
                  setLocalCache((c) => ({ ...c, schedule: res.schedule }));
                  toast.success(nextEnabled ? 'Weekly Monday 06:00 UTC scan enabled' : 'Weekly scan paused');
                }
              }}
              className={`w-full py-2.5 rounded-xl text-xs font-bold ${
                schedule?.is_enabled ? 'bg-emerald-500/15 border border-emerald-500/30 text-emerald-500' : 'luxury-btn-primary'
              }`}
            >
              {schedule?.is_enabled ? '✓ Weekly Monitor Active' : 'Enable Weekly Auto-Scan'}
            </button>
          </div>
        </div>
      )}

      {/* TAB: QUERY FAN-OUTS */}
      {tab === 'fanouts' && (
        <div className={`p-5 rounded-2xl border space-y-4 ${surfaceCard}`}>
          <h3 className="text-sm font-extrabold">RAG Query Fan-Out Simulator</h3>
          <form onSubmit={handleGenerateFanout} className="flex flex-col sm:flex-row gap-2">
            <input
              type="text"
              value={fanoutQuery}
              onChange={(e) => setFanoutQuery(e.target.value)}
              placeholder={`Enter a root buyer query (e.g. Best ${brandName} alternatives)`}
              className={`flex-1 px-3.5 py-2 rounded-xl border text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
            />
            <button type="submit" disabled={busyAction !== null} className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold">
              Decompose Sub-Queries
            </button>
          </form>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {fanouts.map((f, idx) => (
              <div key={f.id || idx} className={`p-3.5 rounded-xl border ${subtleCard}`}>
                <div className="flex items-center justify-between text-[10px] font-mono font-bold text-[#B9732F] mb-1">
                  <span>{f.engine} • {f.intent}</span>
                  <span>Score {Number(f.score || 0.8).toFixed(2)}</span>
                </div>
                <div className="text-xs font-bold">{f.branch_query}</div>
                <div className="text-[10px] opacity-65 mt-0.5">Root: {f.root_query}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB: AI REFERRALS */}
      {tab === 'referrals' && (
        <div className={`p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
          <h3 className="text-sm font-extrabold">AI Search Referral Attribution</h3>
          <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
            Tracks inbound sessions &amp; conversions from chat.openai.com, perplexity.ai, claude.ai, and gemini.google.com.
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
            {(referrals.length > 0
              ? referrals
              : [
                  { source: 'chatgpt.com', landing_path: '/pricing', sessions: 412, conversions: 28 },
                  { source: 'perplexity.ai', landing_path: '/features', sessions: 295, conversions: 19 },
                  { source: 'claude.ai', landing_path: '/case-studies', sessions: 164, conversions: 11 },
                  { source: 'gemini.google.com', landing_path: '/', sessions: 218, conversions: 14 },
                ]
            ).map((r: any, idx: number) => (
              <div key={idx} className={`p-3.5 rounded-xl border ${subtleCard}`}>
                <span className="text-xs font-mono font-bold text-[#B9732F]">{r.source}</span>
                <div className="text-lg font-extrabold mt-0.5">{r.sessions} sessions</div>
                <div className="text-[11px] text-emerald-500 font-semibold">{r.conversions} conversions • {r.landing_path}</div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Printable 9-Section Executive Report + 1-Line SDK Modal */}
      {activeAuditData && <PrintableExecutiveReport auditData={activeAuditData} />}
      <SdkInstallModal isOpen={isSdkModalOpen} onClose={() => setIsSdkModalOpen(false)} domain={domain} />
    </div>
  );
}
