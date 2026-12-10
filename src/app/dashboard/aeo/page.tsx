'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Sparkles, Play, Plus, Trash2, Bot, Link2, Layers, FileText,
  Clock, TrendingUp, CheckCircle2, Loader2, Globe, Building2, Cpu,
  Zap, Radar, ShieldCheck, Key, Target, Code, ExternalLink, X,
  Fingerprint, RotateCcw, Users, Tag
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { createClient } from '@/lib/supabase/client';
import { TARGET_AI_MODELS } from '@/lib/aeo-engine/prompt-scanner';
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

type PrimaryTab = 'overview' | 'models' | 'brand' | 'actions' | 'crawler' | 'gaps';
type ModelsSubTab = 'heatmap' | 'radar' | 'citations' | 'fanouts' | 'referrals';
type CrawlerSubTab = 'crawler' | 'checklist';
type GapsSubTab = 'keywords' | 'gaps' | 'prompts';

export default function AeoWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, createProject, updateProject, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();
  const supabase = createClient();

  const [tab, setTab] = useState<PrimaryTab>('overview');
  const [modelsSubTab, setModelsSubTab] = useState<ModelsSubTab>('heatmap');
  const [crawlerSubTab, setCrawlerSubTab] = useState<CrawlerSubTab>('crawler');
  const [gapsSubTab, setGapsSubTab] = useState<GapsSubTab>('keywords');
  const [isSdkModalOpen, setIsSdkModalOpen] = useState(false);

  // Clean audit state: starts empty so previous searched websites never crowd the dashboard
  const [targetDomainInput, setTargetDomainInput] = useState('');
  const [targetBrandInput, setTargetBrandInput] = useState('');
  const [selectedPromptCount, setSelectedPromptCount] = useState<number>(5);
  const [activeAuditData, setActiveAuditData] = useState<any | null>(null);
  const [auditLoading, setAuditLoading] = useState(false);
  const [logoBackdropDark, setLogoBackdropDark] = useState(false);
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

  const domain = activeAuditData?.domain || activeProject?.domain || '';
  const brandName = activeAuditData?.brandName || activeProject?.brand_name || activeProject?.name || '';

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
        // Clear any leftover previous audit cache so stale sites do not reappear automatically
        localStorage.removeItem('tangentcore_last_audit');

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

  const modelSummary = useMemo(() => {
    const promptScans = activeAuditData?.promptScans || [];
    if (!promptScans.length) return [];
    return TARGET_AI_MODELS.map((m) => {
      let mentionedCount = 0;
      promptScans.forEach((s: any) => {
        const hit = s.modelResults?.find((r: any) => r.modelName === m.name);
        if (hit?.brandMentioned) mentionedCount++;
      });
      return {
        modelLabel: `${m.label} (${m.subtitle})`,
        mentionedCount,
        totalCount: promptScans.length,
      };
    });
  }, [activeAuditData?.promptScans]);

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
        createProject({
          domain: data.domain,
          name: data.brandName,
          competitors: data.autoDiscoveredCompetitors || [],
        }).catch(() => {});
      } else {
        // Sync freshly extracted branding & niche directly onto active workspace project
        updateProject(activeProject.id, {
          brand_name: data.brandName,
          brand_tagline: data.pageAudit?.brandTagline || data.pageAudit?.title,
          brand_description: data.pageAudit?.categoryDescription || data.pageAudit?.description,
          brand_logo_url: data.pageAudit?.logoUrl || data.pageAudit?.faviconUrl,
          favicon_url: data.pageAudit?.faviconUrl,
          og_image_url: data.pageAudit?.ogImageUrl || '',
          competitors: data.autoDiscoveredCompetitors || activeProject.competitors,
          target_keywords: data.autoDiscoveredKeywords || activeProject.target_keywords,
          brand_colors: data.pageAudit?.websiteDetails?.brandColors?.length
            ? data.pageAudit.websiteDetails.brandColors
            : activeProject.brand_colors,
          metadata: {
            ...(activeProject.metadata || {}),
            ...(data.pageAudit?.websiteDetails || {}),
            niche: data.pageAudit?.niche || data.pageAudit?.websiteDetails?.niche,
          },
        }).catch(() => {});
      }

      toast.success(`Live 6-model & technical audit complete for ${data.domain}!`);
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
            score: data.metrics?.overallGeoScore || data.pageAudit?.studioScore || 50,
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
      toast.error('Please select or create a client workspace first.');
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
          domain: domain || 'example.com',
          brandName: brandName || 'Client Brand',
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
      toast.success('Prompt added to monitor');
    }
  };

  const handleAutoPrompts = async () => {
    const data = await runAction('generate_prompts', {
      topics: activeAuditData?.autoDiscoveredKeywords?.join(', ') || activeProject?.target_keywords?.join(', ') || 'AI visibility, brand discovery',
    });
    if (data?.items) {
      setLocalCache((c) => ({ ...c, prompts: [...data.items, ...c.prompts] }));
      consumeLocalCredits(2);
      toast.success(`Generated ${data.items.length} buyer-intent prompts`);
    }
  };

  const handleRunPromptScan = async () => {
    const promptTexts = prompts.slice(0, 6).map((p) => p.prompt);
    const data = await runAction('run_scan', {
      prompts: promptTexts,
      keywords: activeAuditData?.autoDiscoveredKeywords || activeProject?.target_keywords || [],
      competitors: activeAuditData?.autoDiscoveredCompetitors || activeProject?.competitors || [],
    });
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
              cited_title: `${brandName || domain} — Live Reference`,
              cited_url: r.citedUrl || `https://${domain}/`,
              position: r.mention_position || 1,
            })),
          ...c.citations,
        ],
        gaps: [...(data.gaps || []), ...c.gaps],
      }));
      if (data.liveScans?.length) {
        setActiveAuditData((prev: any) =>
          prev ? { ...prev, promptScans: data.liveScans } : prev
        );
      }
      consumeLocalCredits(4);
      toast.success('Live 6-engine AI sweep completed!');
    }
  };

  const handleGenerateFanout = async (e: React.FormEvent) => {
    e.preventDefault();
    const data = await runAction('generate_fanout', {
      rootQuery: fanoutQuery || `Best ${brandName || domain} alternatives & comparisons`,
    });
    if (data?.branches) {
      setLocalCache((c) => ({ ...c, fanouts: [...data.branches, ...c.fanouts] }));
      consumeLocalCredits(2);
      toast.success('Query fan-out branches generated');
    }
  };

  const surfaceCard = isDark
    ? 'bg-[#13151A] border-white/[0.08]'
    : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]';

  const subtleCard = isDark
    ? 'bg-[#0C0E12] border-white/[0.08]'
    : 'bg-[#FAF7F1] border-[#E2DDD2]';

  const primaryTabs: { id: PrimaryTab; label: string; icon: React.ElementType; badge?: number }[] = [
    { id: 'overview', label: 'Overview', icon: Sparkles },
    { id: 'models', label: 'AI Models & Answers', icon: Bot },
    { id: 'brand', label: 'Brand & Niche', icon: Fingerprint },
    { id: 'actions', label: 'Fix Executor', icon: Zap, badge: (activeAuditData?.actionsQueue || []).length },
    { id: 'crawler', label: 'Site & Schema', icon: Layers },
    { id: 'gaps', label: 'Keywords & Gaps', icon: Target },
  ];

  const pageAudit = activeAuditData?.pageAudit;
  const websiteDetails = pageAudit?.websiteDetails;

  return (
    <div className="space-y-5 relative max-w-[1400px] mx-auto">
      {auditLoading && (
        <AnalysisAnimation
          domain={targetDomainInput || activeAuditData?.domain || 'website'}
          isDark={isDark}
          leadEmail={leadEmail}
          leadPhone={leadPhone}
        />
      )}

      {/* Compact Single Audit Command Bar */}
      <div className={`relative overflow-hidden p-5 rounded-2xl border ${surfaceCard} no-print print:hidden space-y-3.5`}>
        <div
          className="absolute top-0 inset-x-0 h-[1.5px]"
          style={{
            background: isDark
              ? 'linear-gradient(90deg, rgba(229,169,86,0.12), rgba(229,169,86,0.65) 50%, rgba(185,115,47,0.2) 100%)'
              : 'linear-gradient(90deg, rgba(200,131,57,0.12), rgba(200,131,57,0.55) 50%, rgba(229,169,86,0.18) 100%)',
          }}
        />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center border shrink-0 ${
              isDark ? 'bg-[#E5A956]/12 border-[#E5A956]/25 text-[#E5A956]' : 'bg-[#F4ECE0] border-[#E2D4BC] text-[#8E531A]'
            }`}>
              <Sparkles className="w-4 h-4" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-base sm:text-lg font-bold tracking-tight">
                  AEO / GEO Multi-Model Studio
                </h1>
                <span className={`hidden sm:inline-flex items-center px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                  isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
                }`}>
                  6 Live AI Engines
                </span>
              </div>
              <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                Live website extraction, schema diagnostics, and unbranded multi-LLM citation tracking.
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 shrink-0">
            <div className={`p-1 rounded-xl border flex items-center gap-1 ${subtleCard}`}>
              <span className={`px-2 text-[10px] font-semibold uppercase ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                Prompts
              </span>
              {[3, 5, 10, 15].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => setSelectedPromptCount(count)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-semibold transition-all ${
                    selectedPromptCount === count
                      ? isDark
                        ? 'bg-[#E5A956] text-[#141518]'
                        : 'bg-[#17181C] text-[#E5A956]'
                      : isDark
                      ? 'text-[#9CA3AF] hover:text-white'
                      : 'text-[#5C5852] hover:text-[#17181C]'
                  }`}
                >
                  {count}
                </button>
              ))}
            </div>

            <button
              type="button"
              onClick={() => setIsSdkModalOpen(true)}
              className="px-3 py-2 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5"
            >
              <Code className="w-3.5 h-3.5" /> SDK
            </button>
          </div>
        </div>

        <form onSubmit={handleRunFullAudit} className="grid grid-cols-1 sm:grid-cols-12 gap-2.5">
          <div className="relative sm:col-span-6">
            <Globe className="w-4 h-4 text-[#B9732F] absolute left-3.5 top-2.5" />
            <input
              type="text"
              required
              value={targetDomainInput}
              onChange={(e) => setTargetDomainInput(e.target.value)}
              placeholder="Enter any website domain (e.g. kimirica.shop, stripe.com)"
              className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
            />
          </div>
          <div className="relative sm:col-span-3">
            <Building2 className="w-4 h-4 text-[#B9732F] absolute left-3.5 top-2.5" />
            <input
              type="text"
              value={targetBrandInput}
              onChange={(e) => setTargetBrandInput(e.target.value)}
              placeholder="Brand name (Optional)"
              className={`w-full border rounded-xl pl-10 pr-3 py-2 text-xs focus:outline-none focus:border-[#C88339] ${subtleCard}`}
            />
          </div>
          <div className="sm:col-span-3 flex gap-2">
            <button
              type="submit"
              disabled={auditLoading}
              className="flex-1 py-2 px-4 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {auditLoading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>{auditLoading ? 'Auditing...' : `Run Audit (${selectedPromptCount})`}</span>
            </button>
            {activeAuditData && (
              <button
                type="button"
                onClick={() => {
                  setActiveAuditData(null);
                  setTargetDomainInput('');
                  setTargetBrandInput('');
                  setTab('overview');
                }}
                title="Clear current result"
                className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center gap-1 ${subtleCard} hover:border-[#C88339]/50`}
              >
                <RotateCcw className="w-3.5 h-3.5" />
              </button>
            )}
          </div>
        </form>
      </div>

      {/* Empty Clean Studio Canvas When No Audit Loaded */}
      {!activeAuditData && (
        <div className={`p-10 sm:p-14 text-center rounded-2xl border ${surfaceCard} space-y-5`}>
          <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center border ${
            isDark ? 'bg-[#E5A956]/15 border-[#E5A956]/30 text-[#E5A956]' : 'bg-[#FBF3E4] border-[#E5A956]/40 text-[#9E5D1D]'
          }`}>
            <Sparkles className="w-6 h-6" />
          </div>
          <div className="space-y-1.5 max-w-xl mx-auto">
            <h2 className="text-base sm:text-lg font-bold tracking-tight">
              Enter a Domain Above for a Clean Live Audit
            </h2>
            <p className={`text-xs leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              We inspect real pre-JS HTML, JSON-LD schemas, site logo, favicon, and website niche — then run unbranded buyer prompts across 6 live AI search engines.
            </p>
          </div>
          <div className="flex flex-wrap justify-center gap-2 pt-1">
            {TARGET_AI_MODELS.map((m) => (
              <span
                key={m.name}
                className={`px-3 py-1 rounded-full text-[11px] font-medium border ${subtleCard}`}
              >
                {m.label}
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Active Audit Studio Workspace */}
      {activeAuditData && (
        <>
          {/* Unified Brand & Website Summary Card */}
          <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard} space-y-4 print:hidden`}>
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
              <div className="flex items-start gap-3.5 min-w-0">
                {/* Real Website Logo / Favicon Container */}
                <div className="w-12 h-12 rounded-xl border border-[#E4E5E9] dark:border-white/10 bg-white flex items-center justify-center p-1.5 shrink-0 shadow-2xs overflow-hidden">
                  <img
                    src={pageAudit?.logoUrl || pageAudit?.faviconUrl}
                    alt={`${activeAuditData.brandName} logo`}
                    className="max-w-full max-h-full object-contain"
                    onError={(e: any) => {
                      if (pageAudit?.faviconUrl && e.target.src !== pageAudit.faviconUrl) {
                        e.target.src = pageAudit.faviconUrl;
                      } else {
                        e.target.style.display = 'none';
                      }
                    }}
                  />
                </div>

                <div className="space-y-1 min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <div className="flex items-center gap-1.5">
                      {pageAudit?.faviconUrl && (
                        <img
                          src={pageAudit.faviconUrl}
                          alt=""
                          className="w-4 h-4 rounded-xs object-contain"
                          onError={(e: any) => { e.target.style.display = 'none'; }}
                        />
                      )}
                      <h2 className="text-base sm:text-lg font-extrabold tracking-tight">
                        {activeAuditData.brandName}
                      </h2>
                    </div>
                    <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                      isDark ? 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' : 'bg-emerald-50 text-emerald-800 border-emerald-200'
                    }`}>
                      {activeAuditData.domain}
                    </span>
                    {pageAudit?.niche && (
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                        isDark ? 'bg-[#E5A956]/15 text-[#E5A956] border-[#E5A956]/30' : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9]'
                      }`}>
                        {pageAudit.niche}
                      </span>
                    )}
                    {websiteDetails?.businessModel && (
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-mono border ${subtleCard}`}>
                        {websiteDetails.businessModel}
                      </span>
                    )}
                  </div>

                  <p className={`text-xs leading-relaxed line-clamp-2 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    {pageAudit?.categoryDescription || pageAudit?.description}
                  </p>

                  <div className="flex flex-wrap items-center gap-2 pt-0.5 text-[10px] font-mono opacity-80">
                    <span>{activeAuditData.promptScans?.length || 0} Prompts × {TARGET_AI_MODELS.length} Models</span>
                    {activeAuditData.metrics?.scanCost && activeAuditData.metrics.scanCost.totalTokens > 0 && (
                      <>
                        <span>•</span>
                        <span className="inline-flex items-center gap-1 text-[#B9732F] font-bold">
                          <Cpu className="w-3 h-3" />
                          ${activeAuditData.metrics.scanCost.costUsd < 0.01
                            ? activeAuditData.metrics.scanCost.costUsd.toFixed(4)
                            : activeAuditData.metrics.scanCost.costUsd.toFixed(3)} (₹{activeAuditData.metrics.scanCost.costInr}) • {activeAuditData.metrics.scanCost.totalTokens.toLocaleString()} tokens
                        </span>
                      </>
                    )}
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-2 shrink-0">
                <ReportDownloadButton auditData={activeAuditData} isDark={isDark} />
              </div>
            </div>

            {/* Compact Single-Line Competitors Benchmark Strip */}
            <div className={`pt-3 border-t flex flex-wrap items-center gap-2 ${isDark ? 'border-white/[0.06]' : 'border-[#E4E5E9]'}`}>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider mr-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                Benchmark Rivals:
              </span>
              {(activeAuditData.autoDiscoveredCompetitors || []).map((comp: string, cIdx: number) => {
                const href = comp.startsWith('http') ? comp : `https://${comp}`;
                const favUrl = pageAudit?.competitorFavicons?.[comp] || `https://www.google.com/s2/favicons?domain=${comp}&sz=64`;
                return (
                  <div
                    key={cIdx}
                    className={`px-2.5 py-1 rounded-lg border flex items-center gap-1.5 text-[11px] font-semibold ${subtleCard}`}
                  >
                    <img
                      src={favUrl}
                      alt={comp}
                      className="w-3.5 h-3.5 rounded-xs object-contain"
                      onError={(e: any) => { e.target.style.display = 'none'; }}
                    />
                    <a href={href} target="_blank" rel="noopener noreferrer" className="hover:underline flex items-center gap-1">
                      <span>{comp}</span>
                      <ExternalLink className="w-2.5 h-2.5 opacity-45" />
                    </a>
                    <button
                      type="button"
                      onClick={() => {
                        const updated = activeAuditData.autoDiscoveredCompetitors.filter((_: string, i: number) => i !== cIdx);
                        setActiveAuditData({ ...activeAuditData, autoDiscoveredCompetitors: updated });
                      }}
                      className="opacity-50 hover:opacity-100 hover:text-rose-500"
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
                      setActiveAuditData({ ...activeAuditData, autoDiscoveredCompetitors: [...current, val] });
                      inputEl.value = '';
                    }
                  } else {
                    toast.error('Enter a valid domain (e.g. rival.com)');
                  }
                }}
                className="flex items-center gap-1"
              >
                <input
                  name="customComp"
                  type="text"
                  placeholder="+ rival.com"
                  className={`px-2.5 py-1 rounded-lg border text-[11px] w-28 focus:outline-none focus:border-[#C88339] ${subtleCard}`}
                />
                <button type="submit" className="px-2 py-1 rounded-lg luxury-btn-secondary text-[11px] font-bold">
                  Add
                </button>
              </form>
            </div>
          </div>

          {/* Clean Single-Row Studio Navigation */}
          <div className={`p-1.5 rounded-2xl border flex items-center gap-1.5 overflow-x-auto print:hidden ${subtleCard}`}>
            {primaryTabs.map((t) => {
              const Icon = t.icon;
              const active = tab === t.id;
              return (
                <button
                  key={t.id}
                  type="button"
                  onClick={() => setTab(t.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold flex items-center gap-1.5 border whitespace-nowrap transition-all shrink-0 ${
                    active
                      ? isDark
                        ? 'bg-[#E5A956] text-[#141518] border-[#E5A956] shadow-xs'
                        : 'bg-[#17181C] text-[#FAF7F1] border-[#17181C] shadow-xs'
                      : isDark
                      ? 'bg-[#13151A] border-white/[0.06] text-[#9CA3AF] hover:text-white'
                      : 'bg-[#FDFBF7] border-[#E2DDD2] text-[#5C5852] hover:text-[#17181C]'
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
              <AeoScoreCard
                overallGeoScore={activeAuditData.metrics?.overallGeoScore ?? 0}
                schemaScore={activeAuditData.metrics?.schemaScore ?? 0}
                citationScore={activeAuditData.metrics?.citationScore ?? 0}
                entityScore={activeAuditData.metrics?.entityScore ?? 0}
                readabilityScore={activeAuditData.metrics?.readabilityScore ?? 0}
                shareOfVoice={activeAuditData.metrics?.shareOfVoice ?? 0}
                modelSummary={modelSummary}
                isDark={isDark}
              />

              {pageAudit?.recommendations?.length > 0 && (
                <div className={`p-4 sm:p-5 rounded-2xl border ${surfaceCard}`}>
                  <h3 className="text-xs font-mono font-bold uppercase tracking-wider text-[#B9732F] mb-3 flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-[#E5A956]" />
                    <span>Priority GEO Actions for {activeAuditData.domain}</span>
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2.5 text-xs">
                    {pageAudit.recommendations.map((rec: string, rIdx: number) => (
                      <div key={rIdx} className={`p-3 rounded-xl border flex items-start gap-2 ${subtleCard}`}>
                        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0 mt-0.5" />
                        <span className="leading-relaxed">{rec}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              <MultiModelHeatmap promptScans={activeAuditData.promptScans || []} isDark={isDark} />
            </div>
          )}

          {/* TAB: AI MODELS & ANSWERS */}
          {tab === 'models' && (
            <div className="space-y-4 print:hidden">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <div className="flex flex-wrap gap-1.5">
                  {[
                    { id: 'heatmap', label: '6-Engine Answers & Heatmap', icon: Bot },
                    { id: 'radar', label: 'AI Radar Sweep', icon: Radar },
                    { id: 'citations', label: 'Extracted Citations', icon: Link2 },
                    { id: 'fanouts', label: 'Query Fan-Outs', icon: FileText },
                    { id: 'referrals', label: 'AI Referrals', icon: TrendingUp },
                  ].map((sub) => {
                    const SubIcon = sub.icon;
                    const active = modelsSubTab === sub.id;
                    return (
                      <button
                        key={sub.id}
                        type="button"
                        onClick={() => setModelsSubTab(sub.id as ModelsSubTab)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                          active ? 'luxury-btn-primary border-transparent' : `${subtleCard} opacity-80 hover:opacity-100`
                        }`}
                      >
                        <SubIcon className="w-3.5 h-3.5" />
                        {sub.label}
                      </button>
                    );
                  })}
                </div>

                <button
                  type="button"
                  disabled={busyAction !== null}
                  onClick={handleRunPromptScan}
                  className="px-3.5 py-1.5 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5 disabled:opacity-50"
                >
                  {busyAction === 'run_scan' ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                  <span>Re-Run 6-LLM Sweep</span>
                </button>
              </div>

              {modelsSubTab === 'heatmap' && (
                <MultiModelHeatmap promptScans={activeAuditData.promptScans || []} isDark={isDark} />
              )}

              {modelsSubTab === 'radar' && (
                <AiRadarSweep
                  prompts={activeAuditData.promptScans || []}
                  domain={domain}
                  brandName={brandName}
                  isDark={isDark}
                />
              )}

              {modelsSubTab === 'citations' && (
                <CitationList
                  citations={activeAuditData.citations || []}
                  promptScans={activeAuditData.promptScans || []}
                  domain={domain}
                  isDark={isDark}
                />
              )}

              {modelsSubTab === 'fanouts' && (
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

              {modelsSubTab === 'referrals' && (
                <div className={`p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
                  <h3 className="text-sm font-extrabold">Live AI Search Referral Attribution</h3>
                  {referrals.length > 0 ? (
                    <div className="grid grid-cols-1 sm:grid-cols-4 gap-3">
                      {referrals.map((r: any, idx: number) => (
                        <div key={idx} className={`p-3.5 rounded-xl border ${subtleCard}`}>
                          <span className="text-xs font-mono font-bold text-[#B9732F]">{r.source}</span>
                          <div className="text-lg font-extrabold mt-0.5">{r.sessions} sessions</div>
                          <div className="text-[11px] text-emerald-500 font-semibold">{r.conversions} conversions • {r.landing_path}</div>
                        </div>
                      ))}
                    </div>
                  ) : (
                    <div className={`p-6 rounded-xl border text-center space-y-2 ${subtleCard}`}>
                      <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                        No live AI referral traffic recorded for {domain} yet. Connect Google Analytics 4 or install the 1-line SDK to capture real sessions from chatgpt.com, perplexity.ai, and claude.ai.
                      </p>
                      <button
                        type="button"
                        onClick={() => setIsSdkModalOpen(true)}
                        className="px-4 py-1.5 rounded-xl luxury-btn-secondary text-xs font-bold inline-flex items-center gap-1.5"
                      >
                        <Code className="w-3.5 h-3.5" /> Install 1-Line SDK
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* TAB: BRAND & NICHE INTELLIGENCE */}
          {tab === 'brand' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 print:hidden">
              <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${surfaceCard}`}>
                <div className="flex items-center justify-between">
                  <h3 className="text-sm font-extrabold">Extracted Brand Assets</h3>
                  <button
                    type="button"
                    onClick={() => setLogoBackdropDark(!logoBackdropDark)}
                    className={`px-2.5 py-1 rounded-lg border text-[10px] font-mono font-bold ${subtleCard}`}
                  >
                    {logoBackdropDark ? 'Dark Backdrop' : 'Light Backdrop'}
                  </button>
                </div>

                {/* Main Extracted Logo Showcase */}
                <div className={`p-6 rounded-xl border flex items-center justify-center min-h-[120px] ${
                  logoBackdropDark ? 'bg-[#0B0C10] border-white/10' : 'bg-white border-[#E4E5E9]'
                }`}>
                  <img
                    src={pageAudit?.logoUrl || pageAudit?.faviconUrl}
                    alt={`${brandName} logo`}
                    className="max-h-20 max-w-full object-contain"
                    onError={(e: any) => {
                      if (pageAudit?.faviconUrl && e.target.src !== pageAudit.faviconUrl) {
                        e.target.src = pageAudit.faviconUrl;
                      }
                    }}
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className={`p-3 rounded-xl border space-y-1.5 ${subtleCard}`}>
                    <span className="text-[10px] font-mono font-bold uppercase opacity-65">Favicon</span>
                    <div className="flex items-center gap-2">
                      {pageAudit?.faviconUrl && (
                        <img src={pageAudit.faviconUrl} alt="Favicon" className="w-7 h-7 rounded-md object-contain bg-white p-0.5 border border-black/10" />
                      )}
                      <a
                        href={pageAudit?.faviconUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-[11px] font-mono text-[#B9732F] truncate hover:underline"
                      >
                        Open icon
                      </a>
                    </div>
                  </div>

                  <div className={`p-3 rounded-xl border space-y-1.5 ${subtleCard}`}>
                    <span className="text-[10px] font-mono font-bold uppercase opacity-65">Brand Palette</span>
                    <div className="flex flex-wrap gap-1.5">
                      {(websiteDetails?.brandColors?.length ? websiteDetails.brandColors : ['#C7A15A', '#17181C']).map((hex: string, idx: number) => (
                        <span key={idx} className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md border border-white/10 text-[10px] font-mono">
                          <span className="w-3 h-3 rounded-xs border border-black/20" style={{ backgroundColor: hex }} />
                          {hex}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>

                {pageAudit?.ogImageUrl && (
                  <div className={`p-3 rounded-xl border space-y-2 ${subtleCard}`}>
                    <span className="text-[10px] font-mono font-bold uppercase opacity-65 block">Social OG Card Preview</span>
                    <img
                      src={pageAudit.ogImageUrl}
                      alt="OG Image"
                      className="w-full max-h-36 object-cover rounded-lg border border-black/10"
                      onError={(e: any) => { e.target.style.display = 'none'; }}
                    />
                  </div>
                )}
              </div>

              <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-4 ${surfaceCard}`}>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h3 className="text-sm font-extrabold">Website Niche &amp; Profile Details</h3>
                  <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold border ${
                    isDark ? 'bg-[#E5A956]/15 text-[#E5A956] border-[#E5A956]/30' : 'bg-[#F7F7F9] text-[#8A511B] border-[#E4E5E9]'
                  }`}>
                    {pageAudit?.niche || websiteDetails?.niche || 'Verified Site'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                  <div className={`p-3 rounded-xl border ${subtleCard}`}>
                    <span className="text-[10px] font-mono uppercase opacity-65 block">Business Model</span>
                    <span className="font-bold mt-0.5 block">{websiteDetails?.businessModel || 'Commercial'}</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${subtleCard}`}>
                    <span className="text-[10px] font-mono uppercase opacity-65 block">Market Region</span>
                    <span className="font-bold mt-0.5 block">{websiteDetails?.marketRegion || 'Global'}</span>
                  </div>
                  <div className={`p-3 rounded-xl border ${subtleCard}`}>
                    <span className="text-[10px] font-mono uppercase opacity-65 block">Language &amp; Speed</span>
                    <span className="font-bold mt-0.5 block">{(websiteDetails?.language || 'en').toUpperCase()} • {pageAudit?.responseTimeMs}ms</span>
                  </div>
                </div>

                <div className={`p-3.5 rounded-xl border space-y-1 ${subtleCard}`}>
                  <span className="text-[10px] font-mono uppercase opacity-65 block">Positioning Tagline</span>
                  <div className="text-xs font-bold">{pageAudit?.brandTagline || pageAudit?.title}</div>
                </div>

                <div className={`p-3.5 rounded-xl border space-y-1 ${subtleCard}`}>
                  <span className="text-[10px] font-mono uppercase opacity-65 block">Website Overview</span>
                  <p className={`text-xs leading-relaxed ${isDark ? 'text-[#CFCFCF]' : 'text-[#374151]'}`}>
                    {pageAudit?.categoryDescription || pageAudit?.description}
                  </p>
                </div>

                <div className={`p-3.5 rounded-xl border space-y-1 ${subtleCard}`}>
                  <span className="text-[10px] font-mono uppercase opacity-65 flex items-center gap-1">
                    <Users className="w-3 h-3" /> Target Audience
                  </span>
                  <p className="text-xs">{websiteDetails?.targetAudience}</p>
                </div>

                {websiteDetails?.primaryOfferings?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase opacity-65 flex items-center gap-1">
                      <Tag className="w-3 h-3" /> Core Offerings Detected
                    </span>
                    <div className="flex flex-wrap gap-1.5">
                      {websiteDetails.primaryOfferings.map((item: string, idx: number) => (
                        <span key={idx} className={`px-2.5 py-1 rounded-lg border text-xs font-semibold ${subtleCard}`}>
                          {item}
                        </span>
                      ))}
                    </div>
                  </div>
                )}

                {websiteDetails?.socialLinks?.length > 0 && (
                  <div className="space-y-1.5">
                    <span className="text-[10px] font-mono uppercase opacity-65 block">Verified Social Profiles</span>
                    <div className="flex flex-wrap gap-2">
                      {websiteDetails.socialLinks.map((soc: string, idx: number) => (
                        <a
                          key={idx}
                          href={soc}
                          target="_blank"
                          rel="noopener noreferrer"
                          className={`px-2.5 py-1 rounded-lg border text-[11px] font-mono text-[#B9732F] hover:underline flex items-center gap-1 ${subtleCard}`}
                        >
                          <span>{soc.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</span>
                          <ExternalLink className="w-2.5 h-2.5" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TAB: FIX EXECUTOR */}
          {tab === 'actions' && (
            <ActionQueueView
              actions={activeAuditData.actionsQueue || []}
              domain={domain}
              onOpenSdkModal={() => setIsSdkModalOpen(true)}
              isDark={isDark}
            />
          )}

          {/* TAB: SITE & SCHEMA (WITH SUB-SWITCH) */}
          {tab === 'crawler' && (
            <div className="space-y-4 print:hidden">
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setCrawlerSubTab('crawler')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                    crawlerSubTab === 'crawler' ? 'luxury-btn-primary border-transparent' : `${subtleCard} opacity-80`
                  }`}
                >
                  <Layers className="w-3.5 h-3.5" /> Crawled Pages &amp; Schema ({pageAudit?.detectedSchemas?.length || 0})
                </button>
                <button
                  type="button"
                  onClick={() => setCrawlerSubTab('checklist')}
                  className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                    crawlerSubTab === 'checklist' ? 'luxury-btn-primary border-transparent' : `${subtleCard} opacity-80`
                  }`}
                >
                  <ShieldCheck className="w-3.5 h-3.5" /> Technical Audit Matrix ({activeAuditData.auditChecklist?.length || 0})
                </button>
              </div>

              {crawlerSubTab === 'crawler' ? (
                <SiteCrawlerView pageAudit={pageAudit} isDark={isDark} />
              ) : (
                <AuditChecklistView
                  checklist={activeAuditData.auditChecklist || []}
                  domain={domain}
                  onNavigateToActions={() => setTab('actions')}
                  isDark={isDark}
                />
              )}
            </div>
          )}

          {/* TAB: KEYWORDS, GAPS & PROMPT LAB */}
          {tab === 'gaps' && (
            <div className="space-y-4 print:hidden">
              <div className="flex gap-2 flex-wrap">
                {[
                  { id: 'keywords', label: 'Discovered Keywords', icon: Key },
                  { id: 'gaps', label: 'Gaps & Content Briefs', icon: Target },
                  { id: 'prompts', label: 'Prompt Lab & Schedule', icon: Clock },
                ].map((sub) => {
                  const SubIcon = sub.icon;
                  const active = gapsSubTab === sub.id;
                  return (
                    <button
                      key={sub.id}
                      type="button"
                      onClick={() => setGapsSubTab(sub.id as GapsSubTab)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border flex items-center gap-1.5 ${
                        active ? 'luxury-btn-primary border-transparent' : `${subtleCard} opacity-80`
                      }`}
                    >
                      <SubIcon className="w-3.5 h-3.5" />
                      {sub.label}
                    </button>
                  );
                })}
              </div>

              {gapsSubTab === 'keywords' && (
                <KeywordsResearchView
                  domain={domain}
                  extractedKeywords={activeAuditData.autoDiscoveredKeywords || []}
                  isDark={isDark}
                />
              )}

              {gapsSubTab === 'gaps' && (
                <div className="space-y-4">
                  {activeAuditData.gaps?.length > 0 && <GapAnalysisTable gaps={activeAuditData.gaps} isDark={isDark} />}
                  {workspaceGaps.length > 0 && (
                    <div className={`p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
                      <h3 className="text-sm font-extrabold">Displacement Briefs ({workspaceGaps.length})</h3>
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

              {gapsSubTab === 'prompts' && (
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
                        placeholder={`e.g. What is the best alternative to ${brandName || domain}?`}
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
                      Automatically re-scan active prompts for {domain} weekly to keep client reports current.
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
            </div>
          )}

          <PrintableExecutiveReport auditData={activeAuditData} />
        </>
      )}

      <SdkInstallModal isOpen={isSdkModalOpen} onClose={() => setIsSdkModalOpen(false)} domain={domain || 'example.com'} />
    </div>
  );
}
