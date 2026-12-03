'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search, RefreshCw, Wrench, CheckCircle2, AlertTriangle, TrendingUp,
  Plus, Trash2, Loader2, Copy, X
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function SeoWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [tab, setTab] = useState<'audit' | 'ranks'>('audit');
  const [crawling, setCrawling] = useState(false);
  const [liveCrawl, setLiveCrawl] = useState<{ page: any; vitals: any } | null>(null);
  const [fixModal, setFixModal] = useState<{ issue: string; data: any } | null>(null);
  const [loadingFix, setLoadingFix] = useState(false);
  const [newPhrase, setNewPhrase] = useState('');
  const [localKeywords, setLocalKeywords] = useState<any[]>([]);

  const domain = activeProject?.domain || 'clientbrand.com';

  const seoQuery = useQuery({
    queryKey: ['seo_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/seo/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('SEO load failed');
      return res.json();
    },
  });

  const pages = liveCrawl?.page ? [liveCrawl.page, ...(seoQuery.data?.pages || [])] : seoQuery.data?.pages || [];
  const keywords = [...localKeywords, ...(seoQuery.data?.keywords || [])];

  const handleCrawl = async () => {
    if (!activeProjectId) return toast.error('Select a client workspace first.');
    setCrawling(true);
    try {
      const res = await fetch('/api/seo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run_crawl', projectId: activeProjectId, domain }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Crawl failed');
      setLiveCrawl(data);
      consumeLocalCredits(1);
      await qc.invalidateQueries({ queryKey: ['seo_workspace', activeProjectId] });
      toast.success(`Live technical crawl completed for ${domain}`);
    } catch (err: any) {
      toast.error(err?.message || 'Crawl failed');
    } finally {
      setCrawling(false);
    }
  };

  const handleApplyAiFix = async (issueTitle: string) => {
    setLoadingFix(true);
    try {
      const res = await fetch('/api/seo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'apply_fix',
          projectId: activeProjectId,
          domain,
          issueTitle,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Fix generation failed');
      setFixModal({ issue: issueTitle, data: data.fix });
      consumeLocalCredits(1);
    } catch (err: any) {
      toast.error(err?.message || 'Could not generate AI fix');
    } finally {
      setLoadingFix(false);
    }
  };

  const handleAddKeyword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPhrase.trim() || !activeProjectId) return;
    try {
      const res = await fetch('/api/seo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'add_keyword', projectId: activeProjectId, domain, phrase: newPhrase }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Add failed');
      setLocalKeywords((prev) => [data.keyword, ...prev]);
      setNewPhrase('');
      toast.success('Keyword added to rank tracker');
    } catch (err: any) {
      toast.error(err?.message || 'Failed');
    }
  };

  const latestPage = pages[0];
  const issues = [
    {
      title: 'Missing Organization & FAQPage JSON-LD Schema',
      severity: latestPage?.schema_types?.length ? 'Passed' : 'Critical',
      desc: 'AI answer engines rely on structured JSON-LD entities to verify brand facts.',
    },
    {
      title: 'Meta Description Length & Answer-First Snippet',
      severity: latestPage?.meta_desc ? 'Passed' : 'Important',
      desc: 'Ensure concise, direct value-proposition meta descriptions under 160 characters.',
    },
    {
      title: 'Primary H1 Semantic Alignment',
      severity: latestPage?.h1 ? 'Passed' : 'Important',
      desc: 'Clear H1 heading improves both organic SERP and LLM chunk extraction.',
    },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Technical SEO & Rank Tracker"
        title="Site Health, Core Web Vitals & Keyword Positions"
        subtitle={`Crawl ${domain}, diagnose technical SEO & schema blockers, generate 1-click Claude fixes, and track client keyword positions.`}
        icon={Search}
        actions={
          <button
            onClick={handleCrawl}
            disabled={crawling}
            className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-2 disabled:opacity-60"
          >
            {crawling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>{crawling ? 'Crawling...' : 'Run Live Technical Crawl'}</span>
          </button>
        }
      />

      <div className="flex gap-2">
        {[
          { id: 'audit', label: 'Technical SEO & Core Vitals', icon: Wrench },
          { id: 'ranks', label: 'Keyword Rank Tracker', icon: TrendingUp },
        ].map((t) => {
          const Icon = t.icon;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as 'audit' | 'ranks')}
              className={`px-4 py-2 rounded-xl text-xs font-bold border flex items-center gap-2 ${
                tab === t.id
                  ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
                  : isDark
                  ? 'bg-[#121419] border-white/10 text-[#9CA3AF]'
                  : 'bg-white border-[#E4E5E9] text-[#52565E]'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {tab === 'audit' ? (
        <div className="space-y-6">
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              { label: 'Technical SEO Score', value: `${liveCrawl?.vitals?.seoScore || 86}/100` },
              { label: 'LCP Load Speed', value: `${liveCrawl?.vitals?.lcpSeconds || 1.8}s` },
              { label: 'INP Interactivity', value: `${liveCrawl?.vitals?.inpMs || 85}ms` },
              { label: 'Pages Crawled', value: String(pages.length || 1) },
            ].map((m) => (
              <div key={m.label} className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
                <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">{m.label}</span>
                <div className="text-xl sm:text-2xl font-extrabold mt-1">{m.value}</div>
              </div>
            ))}
          </div>

          <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
            <h3 className="text-lg font-bold">Audit Checks &amp; 1-Click Claude AI Fixes</h3>
            <div className="space-y-3">
              {issues.map((iss) => (
                <div
                  key={iss.title}
                  className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${
                    isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                  }`}
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      {iss.severity === 'Passed' ? (
                        <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                      ) : (
                        <AlertTriangle className="w-4 h-4 text-amber-400" />
                      )}
                      <span className="text-sm font-bold">{iss.title}</span>
                      <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E5A956]/15 text-[#C88339]">
                        {iss.severity}
                      </span>
                    </div>
                    <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>{iss.desc}</p>
                  </div>
                  <button
                    disabled={loadingFix}
                    onClick={() => handleApplyAiFix(iss.title)}
                    className="px-4 py-2 rounded-xl luxury-btn-secondary text-xs font-bold shrink-0"
                  >
                    {loadingFix ? 'Generating...' : 'Generate Claude Fix'}
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      ) : (
        <div className={`p-6 rounded-3xl border space-y-5 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
          <h3 className="text-lg font-bold">Tracked Client Keywords</h3>
          <form onSubmit={handleAddKeyword} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newPhrase}
              onChange={(e) => setNewPhrase(e.target.value)}
              placeholder="Add target keyword phrase (e.g. ai search optimization agency)"
              className={`flex-1 px-4 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-[#C88339] ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            />
            <button type="submit" className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5">
              <Plus className="w-3.5 h-3.5" /> Track Keyword
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-white/10 font-mono text-[10px] uppercase text-[#E5A956]">
                  <th className="py-3 pr-4">Keyword</th>
                  <th className="py-3 pr-4">Position</th>
                  <th className="py-3 pr-4">Volume</th>
                  <th className="py-3 pr-4">Difficulty</th>
                  <th className="py-3 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {keywords.map((kw) => (
                  <tr key={kw.id} className="border-b border-white/5">
                    <td className="py-3 pr-4 font-bold">{kw.phrase}</td>
                    <td className="py-3 pr-4 font-mono text-[#E5A956]">#{kw.position}</td>
                    <td className="py-3 pr-4 font-mono">{kw.search_volume}</td>
                    <td className="py-3 pr-4 font-mono">{kw.difficulty}/100</td>
                    <td className="py-3 text-right">
                      <button
                        onClick={async () => {
                          await fetch('/api/seo/workspace', {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({ action: 'delete_keyword', projectId: activeProjectId, keywordId: kw.id }),
                          });
                          setLocalKeywords((prev) => prev.filter((k) => k.id !== kw.id));
                          await qc.invalidateQueries({ queryKey: ['seo_workspace', activeProjectId] });
                        }}
                        className="text-rose-400 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
                {keywords.length === 0 && (
                  <tr>
                    <td colSpan={5} className="py-6 text-center opacity-70">
                      Add client keywords above to monitor organic rank movements.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {fixModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <div className={`w-full max-w-2xl rounded-3xl border p-6 space-y-4 ${isDark ? 'bg-[#101216] border-[#C88339]/40' : 'bg-white border-[#E4E5E9]'}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-lg font-extrabold text-[#E5A956]">Claude Technical Fix — {fixModal.issue}</h3>
              <button onClick={() => setFixModal(null)} className="p-1.5 rounded-lg hover:bg-white/10">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed">{fixModal.data.explanation}</p>
            <div className="relative">
              <pre className="p-4 rounded-2xl bg-[#08090B] text-[#F5E8C7] text-[11px] font-mono overflow-x-auto border border-white/10">
                <code>{fixModal.data.codePatch}</code>
              </pre>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(fixModal.data.codePatch || '');
                  toast.success('Fix snippet copied!');
                }}
                className="mt-2 px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold inline-flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Code Patch
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
