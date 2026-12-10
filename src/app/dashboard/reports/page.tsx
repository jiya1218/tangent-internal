'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import { BarChart3, Download, Printer, ExternalLink } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function ClientReportsPage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId } = useAgencyWorkspace();
  const [selectedPeriod, setSelectedPeriod] = useState<'30d' | '90d'>('30d');

  const brandName = activeProject?.brand_name || activeProject?.name || 'Workspace';
  const domain = activeProject?.domain || '';

  const seoQuery = useQuery({
    queryKey: ['seo_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/seo/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const aeoQuery = useQuery({
    queryKey: ['aeo_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/aeo/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const contentQuery = useQuery({
    queryKey: ['content_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/content/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const backlinksQuery = useQuery({
    queryKey: ['backlinks_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/backlinks/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const pages = seoQuery.data?.pages || [];
  const seoSummary = seoQuery.data?.summary || null;
  const seoIssues = seoQuery.data?.issues || [];
  const prompts = aeoQuery.data?.prompts || [];
  const citations = aeoQuery.data?.citations || [];
  const articles = contentQuery.data?.items || [];
  const submissions = backlinksQuery.data?.submissions || [];
  const competitorProfiles = activeProject?.metadata?.competitorProfiles || [];
  const competitors = activeProject?.competitors || [];

  const nonPassedIssues = seoIssues.filter((i: any) => i.severity !== 'Passed');

  const handleDownloadReport = () => {
    const lines = [
      '====================================================================',
      'TANGENTCORE EXECUTIVE CLIENT REPORT',
      `Client: ${brandName} (${domain})`,
      `Reporting Window: Last ${selectedPeriod === '30d' ? '30 Days' : '90 Days'}`,
      `Generated: ${new Date().toUTCString()}`,
      '====================================================================',
      '',
      '1. WEBSITE HEALTH SCORECARD:',
      `- On-Page SEO Score: ${seoSummary ? `${seoSummary.seoScore}/100` : 'Not crawled yet'}`,
      `- Pages Crawled: ${pages.length}`,
      `- Active Issues Detected: ${nonPassedIssues.length}`,
      `- Tracked AEO Prompts: ${prompts.length}`,
      `- Verified AI Citations: ${citations.length}`,
      `- Articles Drafted / Published: ${articles.length}`,
      `- Backlink Submissions: ${submissions.length}`,
      '',
      '2. AUDITED PAGES:',
      ...(pages.length
        ? pages.slice(0, 15).map((p: any) => `- [${p.status_code}] ${p.url} | Schemas: ${(p.schema_types || []).join(', ') || 'None'}`)
        : ['- No live crawl recorded yet. Run SEO Crawl first.']),
      '',
      '3. TRACKED COMPETITORS:',
      ...(competitors.length ? competitors.map((c: string) => `- ${c}`) : ['- None configured']),
      '',
      'Powered by TangentCore',
    ].join('\n');

    const blob = new Blob([lines], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tangentcore-report-${domain || 'workspace'}-${selectedPeriod}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Executive summary downloaded!');
  };

  const cardClass = isDark
    ? 'bg-[#13151A] border-white/[0.08]'
    : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]';
  const subCardClass = isDark ? 'bg-[#0C0E12] border-white/[0.08]' : 'bg-[#FAF7F1] border-[#E2DDD2]';

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto">
      <WorkspaceHeader
        badge="Executive Reporting & Archive"
        title={`Executive Growth & Audit Report — ${brandName}`}
        subtitle={`Live consolidated report compiled directly from your crawled SEO pages, AI citations, content pipeline, and competitor benchmarks for ${domain}.`}
        icon={BarChart3}
        actions={
          <div className="flex flex-wrap items-center gap-2 no-print">
            {(['30d', '90d'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPeriod(p)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold border ${
                  selectedPeriod === p
                    ? isDark
                      ? 'bg-[#E5A956] text-[#141518] border-[#E5A956]'
                      : 'bg-[#17181C] text-[#FAF7F1] border-[#17181C]'
                    : cardClass
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
            <button onClick={handleDownloadReport} className="px-3.5 py-1.5 rounded-xl luxury-btn-secondary text-xs font-semibold flex items-center gap-1.5">
              <Download className="w-3.5 h-3.5" /> Export TXT
            </button>
            <button onClick={() => window.print()} className="px-4 py-1.5 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center gap-1.5">
              <Printer className="w-3.5 h-3.5" /> Print / PDF
            </button>
          </div>
        }
      />

      {/* Brand Identity Header inside Report */}
      <div className={`p-5 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-4 ${cardClass}`}>
        <div className="flex items-center gap-3.5">
          {(activeProject?.brand_logo_url || activeProject?.favicon_url) && (
            <div className="w-12 h-12 rounded-xl bg-white border border-[#E2DDD2] flex items-center justify-center p-1.5 shrink-0">
              <img
                src={activeProject.brand_logo_url || activeProject.favicon_url || ''}
                alt={brandName}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}
          <div>
            <h2 className="text-base font-bold">{brandName}</h2>
            <div className="text-xs font-mono opacity-70">{domain}</div>
            {activeProject?.metadata?.niche && (
              <span className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[10px] font-semibold border ${
                isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
              }`}>
                {activeProject.metadata.niche}
              </span>
            )}
          </div>
        </div>

        <div className="text-left sm:text-right">
          <div className="text-[10px] font-semibold uppercase tracking-wider opacity-65">Website Health Score</div>
          <div className="text-2xl font-extrabold">
            {seoSummary ? `${seoSummary.seoScore} / 100` : 'Not Audited'}
          </div>
        </div>
      </div>

      {/* Real Scorecard Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase opacity-65">Pages Audited</span>
          <div className="text-2xl font-extrabold mt-1">{pages.length}</div>
          <div className="text-[11px] opacity-70 mt-0.5">{nonPassedIssues.length} active issues</div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase opacity-65">AI Citations Recorded</span>
          <div className="text-2xl font-extrabold mt-1">{citations.length}</div>
          <div className="text-[11px] opacity-70 mt-0.5">{prompts.length} buyer prompts monitored</div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase opacity-65">Articles Created</span>
          <div className="text-2xl font-extrabold mt-1">{articles.length}</div>
          <div className="text-[11px] opacity-70 mt-0.5">GEO Blog Studio</div>
        </div>
        <div className={`p-4 rounded-2xl border ${cardClass}`}>
          <span className="text-[10px] font-semibold uppercase opacity-65">Outreach &amp; Backlinks</span>
          <div className="text-2xl font-extrabold mt-1">{submissions.length}</div>
          <div className="text-[11px] opacity-70 mt-0.5">Tracked submissions</div>
        </div>
      </div>

      {/* Real Crawl Matrix */}
      <div className={`p-5 rounded-2xl border space-y-3 overflow-x-auto ${cardClass}`}>
        <div className="flex items-center justify-between">
          <h3 className="text-sm font-bold">Crawled Pages Matrix ({pages.length})</h3>
          <Link href="/dashboard/seo" className="text-xs font-semibold text-[#8E531A] dark:text-[#E5A956] hover:underline">
            Manage Crawl →
          </Link>
        </div>

        {pages.length === 0 ? (
          <div className={`p-5 rounded-xl border text-center text-xs ${subCardClass}`}>
            No live pages crawled yet. Run a crawl inside the SEO workspace to populate this matrix.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] font-semibold uppercase ${isDark ? 'border-white/10' : 'border-[#E6DFD3]'}`}>
                <th className="py-2 pr-4">Page Route</th>
                <th className="py-2 pr-4">Status</th>
                <th className="py-2 pr-4">Meta Description</th>
                <th className="py-2 pr-4">Schema</th>
                <th className="py-2 text-right">Words</th>
              </tr>
            </thead>
            <tbody>
              {pages.slice(0, 10).map((p: any, idx: number) => (
                <tr key={idx} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                  <td className="py-2 pr-4 font-mono max-w-[220px] truncate">{p.path || p.url}</td>
                  <td className="py-2 pr-4">{p.status_code}</td>
                  <td className="py-2 pr-4">{p.meta_desc ? 'Present' : 'Missing'}</td>
                  <td className="py-2 pr-4 font-mono text-[11px]">{p.schema_types?.length ? p.schema_types.join(', ') : 'None'}</td>
                  <td className="py-2 text-right font-mono">{p.word_count ?? 0}</td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {/* Real Competitor Benchmark */}
      <div className={`p-5 rounded-2xl border space-y-3 overflow-x-auto ${cardClass}`}>
        <h3 className="text-sm font-bold">Tracked Market Competitors ({competitors.length})</h3>
        {competitors.length === 0 ? (
          <div className={`p-5 rounded-xl border text-center text-xs ${subCardClass}`}>
            No competitors tracked yet. Sync live branding in Branding to detect direct market rivals.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] font-semibold uppercase ${isDark ? 'border-white/10' : 'border-[#E6DFD3]'}`}>
                <th className="py-2 pr-4">Competitor</th>
                <th className="py-2 pr-4">Positioning</th>
                <th className="py-2">Key Strength</th>
              </tr>
            </thead>
            <tbody>
              {competitors.map((comp: string) => {
                const profile = competitorProfiles.find((cp: any) => cp.domain === comp);
                return (
                  <tr key={comp} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <a href={`https://${comp}`} target="_blank" rel="noopener noreferrer" className="font-semibold flex items-center gap-2 hover:underline">
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${comp}&sz=64`}
                          alt=""
                          className="w-4 h-4 rounded-xs"
                          onError={(e: any) => { e.target.style.display = 'none'; }}
                        />
                        <span>{profile?.name || comp}</span>
                        <ExternalLink className="w-3 h-3 opacity-50" />
                      </a>
                    </td>
                    <td className="py-2.5 pr-4 opacity-85">{profile?.positioning || `Direct market rival to ${brandName}`}</td>
                    <td className="py-2.5 opacity-80">{profile?.keyStrength || 'Organic category presence'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
