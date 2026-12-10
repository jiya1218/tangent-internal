'use client';

import React, { useState, useEffect, useMemo } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import {
  Search, RefreshCw, Wrench, CheckCircle2, AlertTriangle, TrendingUp,
  Plus, Trash2, Loader2, Copy, X, ChevronDown, ChevronUp, ExternalLink, AlertCircle
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function SeoWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [tab, setTab] = useState<'issues' | 'pages' | 'ranks'>('issues');
  const [crawlDepth, setCrawlDepth] = useState<number>(10);
  const [crawling, setCrawling] = useState(false);
  const [liveCrawl, setLiveCrawl] = useState<{ pages: any[]; issues: any[]; vitals: any } | null>(null);
  const [severityFilter, setSeverityFilter] = useState<'All' | 'Critical' | 'Important' | 'Minor' | 'Passed'>('All');
  const [issueSearch, setIssueSearch] = useState('');
  const [expandedIssue, setExpandedIssue] = useState<string | null>(null);

  const [fixModal, setFixModal] = useState<{ issue: string; data: any } | null>(null);
  const [loadingFix, setLoadingFix] = useState(false);
  const [newPhrase, setNewPhrase] = useState('');
  const [trackingKw, setTrackingKw] = useState(false);
  const [localKeywords, setLocalKeywords] = useState<any[]>([]);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('tab') === 'ranks') setTab('ranks');
    }
  }, []);

  const domain = activeProject?.domain || '';

  const seoQuery = useQuery({
    queryKey: ['seo_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/seo/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('SEO load failed');
      return res.json();
    },
  });

  const pages = liveCrawl?.pages?.length ? liveCrawl.pages : (seoQuery.data?.pages || []);
  const issues = liveCrawl?.issues?.length ? liveCrawl.issues : (seoQuery.data?.issues || []);
  const summary = liveCrawl?.vitals || seoQuery.data?.summary || null;
  const keywords = [...localKeywords, ...(seoQuery.data?.keywords || [])];

  const handleCrawl = async () => {
    if (!activeProjectId || !domain) return toast.error('Add a client website first.');
    setCrawling(true);
    try {
      const res = await fetch('/api/seo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'run_crawl', projectId: activeProjectId, domain, maxPages: crawlDepth }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Crawl failed');
      setLiveCrawl(data);
      consumeLocalCredits(1);
      await qc.invalidateQueries({ queryKey: ['seo_workspace', activeProjectId] });
      toast.success(`Live crawl finished across ${data.pages?.length || 1} pages on ${domain}!`);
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
    if (!newPhrase.trim() || !activeProjectId || !domain) return;
    setTrackingKw(true);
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
      toast.success('Live SERP position checked & keyword added');
    } catch (err: any) {
      toast.error(err?.message || 'Failed');
    } finally {
      setTrackingKw(false);
    }
  };

  const counts = useMemo(() => ({
    all: issues.length,
    critical: issues.filter((i: any) => i.severity === 'Critical').length,
    important: issues.filter((i: any) => i.severity === 'Important').length,
    minor: issues.filter((i: any) => i.severity === 'Minor').length,
    passed: issues.filter((i: any) => i.severity === 'Passed').length,
  }), [issues]);

  const filteredIssues = useMemo(() => {
    return issues.filter((i: any) => {
      if (severityFilter !== 'All' && i.severity !== severityFilter) return false;
      if (issueSearch.trim()) {
        const q = issueSearch.toLowerCase();
        return i.title.toLowerCase().includes(q) || i.description.toLowerCase().includes(q);
      }
      return true;
    });
  }, [issues, severityFilter, issueSearch]);

  const cardClass = isDark
    ? 'bg-[#13151A] border-white/[0.08]'
    : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]';
  const inputClass = isDark
    ? 'bg-[#0C0E12] border-white/10 text-[#F6F6F4] focus:border-[#E5A956]'
    : 'bg-[#FAF7F1] border-[#E2DDD2] text-[#17181C] focus:border-[#B9732F] focus:bg-white';

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto">
      <WorkspaceHeader
        badge="Technical SEO & Rank Tracker"
        title="SEO Audit & Live Page Diagnostics"
        subtitle={domain ? `Real multi-page HTML crawl, server response time, schema validation, and live SERP tracking for ${domain}.` : 'Connect a client website to run live SEO diagnostics.'}
        icon={Search}
        actions={
          <button
            onClick={handleCrawl}
            disabled={crawling || !domain}
            className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center gap-2 disabled:opacity-50"
          >
            {crawling ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <RefreshCw className="w-3.5 h-3.5" />}
            <span>{crawling ? `Crawling up to ${crawlDepth} pages...` : `Run ${crawlDepth}-Page Crawl`}</span>
          </button>
        }
      />

      {/* Crawl Depth Selector */}
      <div className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${cardClass}`}>
        <div>
          <div className="text-xs font-bold">Crawl Depth Selector</div>
          <p className={`text-[11px] ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            Choose how many live internal URLs to fetch and audit on {domain || 'your site'}:
          </p>
        </div>
        <div className="flex items-center gap-1.5">
          {[10, 25, 50].map((depth) => (
            <button
              key={depth}
              type="button"
              onClick={() => setCrawlDepth(depth)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all ${
                crawlDepth === depth
                  ? isDark
                    ? 'bg-[#E5A956] text-[#141518] border-[#E5A956]'
                    : 'bg-[#17181C] text-[#FAF7F1] border-[#17181C]'
                  : inputClass
              }`}
            >
              {depth} Pages
            </button>
          ))}
        </div>
      </div>

      {/* 4 Real KPI Cards (Zero fake fallback values) */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E531A] dark:text-[#E5A956]">On-Page Score</span>
          <div className="text-2xl font-extrabold mt-1">
            {summary?.seoScore !== undefined ? `${summary.seoScore}/100` : '—'}
          </div>
          <div className={`text-[11px] mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            {summary ? `${counts.critical} Critical • ${counts.important} Important` : 'Run a live crawl to compute'}
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E531A] dark:text-[#E5A956]">Pages Crawled</span>
          <div className="text-2xl font-extrabold mt-1">{pages.length}</div>
          <div className={`text-[11px] mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            {pages.length > 0 ? 'Live HTML fetched' : 'No crawl stored yet'}
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E531A] dark:text-[#E5A956]">Avg Server Response</span>
          <div className="text-2xl font-extrabold mt-1">
            {summary?.avgResponseMs ? `${summary.avgResponseMs}ms` : '—'}
          </div>
          <div className={`text-[11px] mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            {summary?.errorCount ? `${summary.errorCount} HTTP errors` : 'Real origin TTFB'}
          </div>
        </div>

        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase tracking-wider text-[#8E531A] dark:text-[#E5A956]">Issues Detected</span>
          <div className="text-2xl font-extrabold mt-1">
            {pages.length > 0 ? counts.critical + counts.important + counts.minor : '—'}
          </div>
          <div className={`text-[11px] mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            {pages.length > 0 ? `${counts.passed} Passed checks` : 'Awaiting live audit'}
          </div>
        </div>
      </div>

      {/* Main View Switcher */}
      <div className="flex flex-wrap gap-2">
        {[
          { id: 'issues', label: `SEO Issues (${counts.critical + counts.important + counts.minor})`, icon: Wrench },
          { id: 'pages', label: `Audited Pages (${pages.length})`, icon: Search },
          { id: 'ranks', label: `Keyword Rank Tracker (${keywords.length})`, icon: TrendingUp },
        ].map((t) => {
          const Icon = t.icon;
          const active = tab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold border flex items-center gap-2 transition-all ${
                active
                  ? isDark
                    ? 'bg-[#E5A956] text-[#141518] border-[#E5A956]'
                    : 'bg-[#17181C] text-[#FAF7F1] border-[#17181C]'
                  : cardClass
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              <span>{t.label}</span>
            </button>
          );
        })}
      </div>

      {/* TAB: REAL SEO ISSUES */}
      {tab === 'issues' && (
        <div className={`p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          {issues.length === 0 ? (
            <div className="py-10 text-center space-y-3">
              <Search className="w-8 h-8 text-[#C88339] mx-auto opacity-80" />
              <div className="text-sm font-bold">No SEO Crawl Stored for {domain || 'this site'} Yet</div>
              <p className={`text-xs max-w-md mx-auto ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                Click &ldquo;Run {crawlDepth}-Page Crawl&rdquo; above to inspect live titles, meta descriptions, H1 headings, JSON-LD schemas, and image alt coverage.
              </p>
            </div>
          ) : (
            <>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                <div className="flex flex-wrap gap-1.5">
                  {(['All', 'Critical', 'Important', 'Minor', 'Passed'] as const).map((sev) => (
                    <button
                      key={sev}
                      type="button"
                      onClick={() => setSeverityFilter(sev)}
                      className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border ${
                        severityFilter === sev
                          ? isDark
                            ? 'bg-[#E5A956]/20 text-[#E5A956] border-[#E5A956]/40'
                            : 'bg-[#17181C] text-[#FAF7F1] border-[#17181C]'
                          : inputClass
                      }`}
                    >
                      {sev}
                    </button>
                  ))}
                </div>
                <input
                  type="text"
                  value={issueSearch}
                  onChange={(e) => setIssueSearch(e.target.value)}
                  placeholder="Search issues..."
                  className={`px-3 py-1.5 rounded-xl border text-xs w-full sm:w-56 focus:outline-none ${inputClass}`}
                />
              </div>

              <div className="space-y-2.5">
                {filteredIssues.map((iss: any) => {
                  const isOpen = expandedIssue === iss.id;
                  const sevBadge =
                    iss.severity === 'Critical'
                      ? 'bg-rose-500/12 text-rose-600 dark:text-rose-400 border-rose-500/25'
                      : iss.severity === 'Important'
                      ? 'bg-amber-500/12 text-amber-700 dark:text-amber-300 border-amber-500/25'
                      : iss.severity === 'Minor'
                      ? 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
                      : 'bg-emerald-500/12 text-emerald-700 dark:text-emerald-400 border-emerald-500/25';

                  return (
                    <div key={iss.id} className={`p-4 rounded-xl border space-y-2 ${inputClass}`}>
                      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                        <div className="space-y-1">
                          <div className="flex flex-wrap items-center gap-2">
                            {iss.severity === 'Passed' ? (
                              <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
                            ) : iss.severity === 'Critical' ? (
                              <AlertCircle className="w-4 h-4 text-rose-500 shrink-0" />
                            ) : (
                              <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0" />
                            )}
                            <span className="text-xs sm:text-sm font-bold">{iss.title}</span>
                            <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${sevBadge}`}>
                              {iss.severity}
                            </span>
                          </div>
                          <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>{iss.description}</p>
                        </div>

                        <div className="flex items-center gap-2 shrink-0">
                          {iss.severity !== 'Passed' && (
                            <button
                              disabled={loadingFix}
                              onClick={() => handleApplyAiFix(iss.title)}
                              className="px-3 py-1.5 rounded-xl luxury-btn-secondary text-xs font-semibold"
                            >
                              {loadingFix ? 'Generating...' : 'Generate AI Fix'}
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => setExpandedIssue(isOpen ? null : iss.id)}
                            className={`px-2.5 py-1.5 rounded-xl border text-xs font-medium flex items-center gap-1 ${cardClass}`}
                          >
                            <span>Details</span>
                            {isOpen ? <ChevronUp className="w-3.5 h-3.5" /> : <ChevronDown className="w-3.5 h-3.5" />}
                          </button>
                        </div>
                      </div>

                      {isOpen && (
                        <div className={`pt-3 mt-2 border-t text-xs space-y-2 ${isDark ? 'border-white/10' : 'border-[#E2DDD2]'}`}>
                          <div>
                            <strong className="uppercase text-[10px] tracking-wide opacity-70 block">How to Fix</strong>
                            <p>{iss.recommendation}</p>
                          </div>
                          {iss.affectedUrls?.length > 0 && (
                            <div>
                              <strong className="uppercase text-[10px] tracking-wide opacity-70 block mb-1">
                                Affected URLs ({iss.affectedUrls.length})
                              </strong>
                              <div className="flex flex-wrap gap-1.5">
                                {iss.affectedUrls.slice(0, 8).map((u: string) => (
                                  <a
                                    key={u}
                                    href={u}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="px-2 py-0.5 rounded-md border text-[11px] font-mono hover:underline flex items-center gap-1"
                                  >
                                    <span className="truncate max-w-[220px]">{u.replace(/^https?:\/\/[^/]+/, '') || '/'}</span>
                                    <ExternalLink className="w-2.5 h-2.5" />
                                  </a>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </>
          )}
        </div>
      )}

      {/* TAB: AUDITED PAGES */}
      {tab === 'pages' && (
        <div className={`p-5 rounded-2xl border overflow-x-auto ${cardClass}`}>
          {pages.length === 0 ? (
            <div className="py-8 text-center text-xs opacity-70">Run a crawl above to view all audited page URLs.</div>
          ) : (
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b text-[10px] font-semibold uppercase tracking-wider ${
                  isDark ? 'border-white/10 text-[#E5A956]' : 'border-[#E6DFD3] text-[#8E531A]'
                }`}>
                  <th className="py-2.5 pr-4">Route</th>
                  <th className="py-2.5 pr-4">Status</th>
                  <th className="py-2.5 pr-4">Title</th>
                  <th className="py-2.5 pr-4">Meta</th>
                  <th className="py-2.5 pr-4">Schemas</th>
                  <th className="py-2.5 text-right">Words</th>
                </tr>
              </thead>
              <tbody>
                {pages.map((p: any, idx: number) => (
                  <tr key={p.url || idx} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                    <td className="py-2.5 pr-4 font-mono max-w-[220px] truncate">{p.path || p.url}</td>
                    <td className="py-2.5 pr-4">
                      <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        p.status_code === 200 ? 'bg-emerald-500/12 text-emerald-600' : 'bg-rose-500/12 text-rose-500'
                      }`}>
                        {p.status_code || 'ERR'}
                      </span>
                    </td>
                    <td className="py-2.5 pr-4 max-w-[240px] truncate">{p.title || 'Missing'}</td>
                    <td className="py-2.5 pr-4">{p.meta_desc ? 'Present' : 'Missing'}</td>
                    <td className="py-2.5 pr-4 font-mono text-[11px]">
                      {p.schema_types?.length ? p.schema_types.join(', ') : 'None'}
                    </td>
                    <td className="py-2.5 text-right font-mono">{p.word_count ?? 0}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* TAB: LIVE KEYWORD RANK TRACKER */}
      {tab === 'ranks' && (
        <div className={`p-5 rounded-2xl border space-y-5 ${cardClass}`}>
          <div>
            <h3 className="text-sm font-bold">Live Search Keyword Rank Tracker</h3>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              Add a keyword phrase to run a live organic SERP check for {domain || 'your site'}.
            </p>
          </div>

          <form onSubmit={handleAddKeyword} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={newPhrase}
              onChange={(e) => setNewPhrase(e.target.value)}
              placeholder="Add target keyword phrase (e.g. vegan bath salts india)"
              className={`flex-1 px-4 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
            />
            <button
              type="submit"
              disabled={trackingKw || !domain}
              className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center justify-center gap-1.5 disabled:opacity-50"
            >
              {trackingKw ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Plus className="w-3.5 h-3.5" />}
              <span>{trackingKw ? 'Checking SERP...' : 'Check & Track Keyword'}</span>
            </button>
          </form>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className={`border-b text-[10px] font-semibold uppercase ${isDark ? 'border-white/10 text-[#E5A956]' : 'border-[#E6DFD3] text-[#8E531A]'}`}>
                  <th className="py-2.5 pr-4">Keyword</th>
                  <th className="py-2.5 pr-4">Live SERP Position</th>
                  <th className="py-2.5 pr-4">Matched URL</th>
                  <th className="py-2.5 text-right">Action</th>
                </tr>
              </thead>
              <tbody>
                {keywords.map((kw) => (
                  <tr key={kw.id} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                    <td className="py-2.5 pr-4 font-semibold">{kw.phrase}</td>
                    <td className="py-2.5 pr-4 font-mono">
                      {kw.position ? (
                        <span className="text-emerald-600 dark:text-emerald-400 font-bold">#{kw.position}</span>
                      ) : (
                        <span className="opacity-65">Not in top 20</span>
                      )}
                    </td>
                    <td className="py-2.5 pr-4 font-mono max-w-[260px] truncate opacity-80">{kw.target_url || '—'}</td>
                    <td className="py-2.5 text-right">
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
                        className="text-rose-500 hover:underline"
                      >
                        <Trash2 className="w-3.5 h-3.5 inline" />
                      </button>
                    </td>
                  </tr>
                ))}
                {keywords.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-6 text-center opacity-70">
                      Add client keywords above to run live organic rank checks.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {fixModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-md">
          <div className={`w-full max-w-2xl rounded-3xl border p-6 space-y-4 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <h3 className="text-base font-bold text-[#8E531A] dark:text-[#E5A956]">AI Technical Fix — {fixModal.issue}</h3>
              <button onClick={() => setFixModal(null)} className="p-1.5 rounded-lg hover:bg-black/5">
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className="text-xs leading-relaxed">{fixModal.data.explanation}</p>
            <pre className="p-4 rounded-2xl bg-[#13151A] text-[#F5E8C7] text-[11px] font-mono overflow-x-auto border border-white/10">
              <code>{fixModal.data.codePatch}</code>
            </pre>
            <button
              onClick={() => {
                navigator.clipboard.writeText(fixModal.data.codePatch || '');
                toast.success('Fix snippet copied!');
              }}
              className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-semibold inline-flex items-center gap-1.5"
            >
              <Copy className="w-3.5 h-3.5" /> Copy Code Patch
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
