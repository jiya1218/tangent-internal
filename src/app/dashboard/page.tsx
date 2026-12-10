'use client';

import React from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  LayoutDashboard, Sparkles, Search, Palette, FileText, Link2,
  MessageSquare, Image as ImageIcon, BarChart3, Plug2,
  ArrowRight, Coins, CheckCircle2, TrendingUp, AlertTriangle, ExternalLink
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';

export default function DashboardOverviewPage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, credits, plan } = useAgencyWorkspace();

  const brandName = activeProject?.brand_name || activeProject?.name || 'Workspace';
  const domain = activeProject?.domain || '';
  const meta = activeProject?.metadata || {};
  const competitorProfiles: any[] = Array.isArray(meta.competitorProfiles) ? meta.competitorProfiles : [];
  const competitors = activeProject?.competitors || [];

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

  const backlinksQuery = useQuery({
    queryKey: ['backlinks_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/backlinks/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const contentQuery = useQuery({
    queryKey: ['content_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => (await fetch(`/api/content/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`)).json(),
  });

  const integrationsQuery = useQuery({
    queryKey: ['integrations_workspace'],
    queryFn: async () => (await fetch('/api/integrations/workspace')).json(),
  });

  const seoSummary = seoQuery.data?.summary || null;
  const seoIssues = (seoQuery.data?.issues || []).filter((i: any) => i.severity !== 'Passed').slice(0, 4);
  const backlinksCount = (backlinksQuery.data?.submissions || []).length;
  const citationsCount = (aeoQuery.data?.citations || []).length;
  const promptsCount = (aeoQuery.data?.prompts || []).length;
  const articlesCount = (contentQuery.data?.items || []).length;
  const connectedIntegrations: any[] = integrationsQuery.data?.integrations || [];
  const gscConnected = connectedIntegrations.some((i) => i.platform === 'gsc') || Boolean(meta.gscConnected);

  const surfaceCard = isDark
    ? 'bg-[#13151A] border-white/[0.08]'
    : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]';

  const subtleCard = isDark
    ? 'bg-[#0C0E12] border-white/[0.08]'
    : 'bg-[#FAF7F1] border-[#E2DDD2]';

  const kpis = [
    {
      label: 'SEO Score',
      value: seoSummary ? `${seoSummary.seoScore}/100` : '—',
      sub: seoSummary ? `${seoSummary.pagesCount} live pages crawled` : 'Run SEO Crawl →',
      href: '/dashboard/seo',
      icon: Search,
    },
    {
      label: 'Organic Traffic',
      value: gscConnected ? 'Synced' : '—',
      sub: gscConnected ? 'GSC Connected' : 'Connect GSC →',
      href: '/dashboard/integrations',
      icon: TrendingUp,
    },
    {
      label: 'AI Citations',
      value: String(citationsCount),
      sub: promptsCount > 0 ? `${promptsCount} prompts monitored` : 'Run AEO Audit →',
      href: '/dashboard/aeo',
      icon: Sparkles,
    },
    {
      label: 'Backlinks',
      value: String(backlinksCount),
      sub: 'Tracked submissions',
      href: '/dashboard/backlinks',
      icon: Link2,
    },
    {
      label: 'Growth Credits',
      value: String(credits.remaining_credits),
      sub: `${plan.toUpperCase()} tier • ${articlesCount} articles`,
      href: '/dashboard/settings',
      icon: Coins,
    },
  ];

  const modules = [
    { title: 'SEO', desc: 'Crawl pages, audit tags, and resolve technical blockers.', href: '/dashboard/seo', badge: 'Live', icon: Search },
    { title: 'Blogs', desc: 'Create GEO-optimized articles with AI and auto-publish.', href: '/dashboard/content', badge: 'AI', icon: FileText },
    { title: 'Backlinks', desc: 'Discover authority targets and send personalized outreach.', href: '/dashboard/backlinks', badge: 'Outreach', icon: Link2 },
    { title: 'Social Media', desc: 'Draft, schedule, and publish across social platforms.', href: '/dashboard/social', badge: 'Social', icon: MessageSquare },
    { title: 'AEO / GEO', desc: 'Audit brand citations across 6 live AI answer engines.', href: '/dashboard/aeo', badge: '6 Engines', icon: Sparkles },
    { title: 'Media Studio', desc: 'Generate campaign creatives styled to your brand palette.', href: '/dashboard/media', badge: 'BETA', icon: ImageIcon },
    { title: 'Reports', desc: 'Export executive summaries backed by real crawl & AI metrics.', href: '/dashboard/reports', badge: 'PDF', icon: BarChart3 },
    { title: 'Branding', desc: 'Logo, favicon, website niche, voice, and market rivals.', href: '/dashboard/brand', badge: 'Identity', icon: Palette },
    { title: 'Integrations', desc: 'Connect WordPress, Shopify, Search Console, and GA4.', href: '/dashboard/integrations', badge: 'Setup', icon: Plug2 },
  ];

  return (
    <div className="space-y-6 max-w-[1400px] mx-auto">
      {/* Greeting + Brand Summary Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-3.5">
          {(activeProject?.brand_logo_url || activeProject?.favicon_url) && (
            <div className="w-11 h-11 rounded-xl bg-white border border-[#E2DDD2] flex items-center justify-center p-1.5 shrink-0">
              <img
                src={activeProject.brand_logo_url || activeProject.favicon_url || ''}
                alt={brandName}
                className="max-w-full max-h-full object-contain"
              />
            </div>
          )}
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-xl font-bold tracking-tight flex items-center gap-2">
                <LayoutDashboard className="w-4 h-4 text-[#C88339]" />
                <span>{brandName} Overview</span>
              </h1>
              {meta.niche && (
                <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                  isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
                }`}>
                  {meta.niche}
                </span>
              )}
            </div>
            <p className={`text-xs mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              Live workspace metrics and cross-channel growth status for {domain || 'your website'}.
            </p>
          </div>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Link href="/dashboard/brand" className="px-3.5 py-2 rounded-xl luxury-btn-secondary text-xs font-semibold">
            Brand &amp; Assets
          </Link>
          <Link href="/dashboard/aeo" className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center gap-1.5">
            <Sparkles className="w-3.5 h-3.5" /> Run AI Audit
          </Link>
        </div>
      </div>

      {/* 5-Card Real KPI Row */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-3.5">
        {kpis.map((kpi) => {
          const Icon = kpi.icon;
          return (
            <Link
              key={kpi.label}
              href={kpi.href}
              className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 ${surfaceCard} ${
                isDark ? 'hover:border-[#E5A956]/45' : 'hover:border-[#C88339]'
              }`}
            >
              <div className="flex items-center justify-between mb-1.5">
                <span className={`text-[10px] font-semibold uppercase tracking-wider ${
                  isDark ? 'text-[#E5A956]' : 'text-[#8E531A]'
                }`}>
                  {kpi.label}
                </span>
                <Icon className="w-3.5 h-3.5 text-[#C88339]" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tracking-tight">{kpi.value}</div>
              <div className={`text-[11px] mt-0.5 truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>{kpi.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Row 2: Top SEO Issues + Search Console + Quick Actions */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Top SEO Issues</h2>
            <Link href="/dashboard/seo" className="text-xs font-semibold text-[#8E531A] dark:text-[#E5A956] hover:underline">
              View All
            </Link>
          </div>

          {seoIssues.length === 0 ? (
            <div className={`p-5 rounded-xl border text-center space-y-2 ${subtleCard}`}>
              <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                {seoSummary ? 'Zero technical issues found across crawled pages!' : 'No live SEO crawl run yet.'}
              </p>
              <Link href="/dashboard/seo" className="inline-block px-3.5 py-1.5 rounded-xl luxury-btn-secondary text-xs font-semibold">
                {seoSummary ? 'View Crawl Report' : 'Run Live Crawl'}
              </Link>
            </div>
          ) : (
            <div className="space-y-2">
              {seoIssues.map((iss: any) => (
                <Link
                  key={iss.id}
                  href="/dashboard/seo"
                  className={`p-3 rounded-xl border flex items-center justify-between gap-3 transition-colors hover:border-[#C88339] ${subtleCard}`}
                >
                  <div className="flex items-start gap-2 min-w-0">
                    <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{iss.title}</div>
                      <div className="text-[10px] opacity-70">{iss.severity} Priority</div>
                    </div>
                  </div>
                  <span className="text-[11px] font-semibold shrink-0">Inspect →</span>
                </Link>
              ))}
            </div>
          )}
        </div>

        <div className={`lg:col-span-4 p-5 rounded-2xl border flex flex-col justify-between gap-4 ${surfaceCard}`}>
          <div>
            <span className={`text-[10px] font-semibold uppercase tracking-wider px-2.5 py-0.5 rounded-full border ${
              isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
            }`}>
              {gscConnected ? 'GSC Connected' : 'Google Search Console Required'}
            </span>
            <h2 className="text-sm font-bold mt-2.5">Organic Search &amp; Impression Trends</h2>
            <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              {gscConnected
                ? `Search Console is linked for ${domain}. View real keyword rankings and impressions inside Rank Tracker.`
                : `Connect Google Search Console to stream real-time daily clicks, impressions, and SERP positions for ${domain || 'your site'}.`}
            </p>
          </div>
          <Link
            href={gscConnected ? '/dashboard/seo?tab=ranks' : '/dashboard/integrations'}
            className="w-full py-2.5 px-4 rounded-xl luxury-btn-primary text-xs font-semibold text-center"
          >
            {gscConnected ? 'Open Rank Tracker →' : 'Connect Google Search Console'}
          </Link>
        </div>

        <div className={`lg:col-span-3 p-5 rounded-2xl border space-y-2.5 ${surfaceCard}`}>
          <h2 className="text-sm font-bold">Quick Actions</h2>
          {[
            { label: 'Run SEO Audit', href: '/dashboard/seo', icon: Search },
            { label: 'Create Blog', href: '/dashboard/content', icon: FileText },
            { label: 'Generate Social Post', href: '/dashboard/social', icon: MessageSquare },
            { label: 'Check AI Visibility', href: '/dashboard/aeo', icon: Sparkles },
          ].map((act) => {
            const Icon = act.icon;
            return (
              <Link
                key={act.href}
                href={act.href}
                className={`p-2.5 rounded-xl border flex items-center justify-between text-xs font-semibold transition-colors hover:border-[#C88339] ${subtleCard}`}
              >
                <span className="flex items-center gap-2">
                  <Icon className="w-3.5 h-3.5 text-[#C88339]" />
                  {act.label}
                </span>
                <ArrowRight className="w-3.5 h-3.5 opacity-60" />
              </Link>
            );
          })}
        </div>
      </div>

      {/* Row 3: Real Competitor Snapshot */}
      <div className={`p-5 rounded-2xl border space-y-3 overflow-x-auto ${surfaceCard}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h2 className="text-sm font-bold">Competitor Snapshot</h2>
            <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              Direct commercial competitors extracted for {brandName} ({competitors.length} tracked).
            </p>
          </div>
          <Link href="/dashboard/brand" className="text-xs font-semibold text-[#8E531A] dark:text-[#E5A956] hover:underline">
            Manage Rivals →
          </Link>
        </div>

        {competitors.length === 0 ? (
          <div className={`p-4 rounded-xl border text-center text-xs ${subtleCard}`}>
            No competitors extracted yet. Click &ldquo;Sync / Switch Website&rdquo; in Branding to detect direct market rivals.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] font-semibold uppercase ${isDark ? 'border-white/10' : 'border-[#E6DFD3]'}`}>
                <th className="py-2 pr-4">Competitor &amp; Website</th>
                <th className="py-2 pr-4">Positioning</th>
                <th className="py-2">Key Strength</th>
              </tr>
            </thead>
            <tbody>
              {competitors.map((comp: string) => {
                const prof = competitorProfiles.find((cp) => cp.domain === comp);
                return (
                  <tr key={comp} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <a href={`https://${comp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold hover:underline">
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${comp}&sz=64`}
                          alt=""
                          className="w-4 h-4 rounded-xs object-contain"
                          onError={(e: any) => { e.target.style.display = 'none'; }}
                        />
                        <span>{prof?.name || comp}</span>
                        <span className="text-[11px] font-mono opacity-60">({comp})</span>
                        <ExternalLink className="w-3 h-3 opacity-45" />
                      </a>
                    </td>
                    <td className="py-2.5 pr-4 opacity-85">{prof?.positioning || `Competes in ${meta.niche || 'same category'}`}</td>
                    <td className="py-2.5 opacity-80">{prof?.keyStrength || 'Active category presence'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>

      {/* Row 4: Modules Grid */}
      <div className="space-y-3">
        <h2 className="text-sm font-bold">All Modules</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {modules.map((mod) => {
            const Icon = mod.icon;
            return (
              <Link
                key={mod.href}
                href={mod.href}
                className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 group flex flex-col justify-between gap-3 ${surfaceCard} ${
                  isDark ? 'hover:border-[#E5A956]/45' : 'hover:border-[#C88339]'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                    isDark ? 'bg-[#E5A956]/12 border-[#E5A956]/25 text-[#E5A956]' : 'bg-[#F4ECE0] border-[#E2D4BC] text-[#8E531A]'
                  }`}>
                    <Icon className="w-4 h-4" />
                  </div>
                  <span className={`text-[10px] font-semibold px-2 py-0.5 rounded-full border ${subtleCard}`}>
                    {mod.badge}
                  </span>
                </div>
                <div>
                  <h3 className="text-sm font-bold group-hover:text-[#9E5D1D] dark:group-hover:text-[#E5A956] transition-colors">
                    {mod.title}
                  </h3>
                  <p className={`text-xs mt-1 leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                    {mod.desc}
                  </p>
                </div>
                <div className="flex items-center gap-1 text-[11px] font-semibold text-[#8E531A] dark:text-[#E5A956]">
                  <span>Open</span>
                  <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                </div>
              </Link>
            );
          })}
        </div>
      </div>

      {/* Status Footer Note */}
      <div className={`p-4 rounded-2xl border flex items-center gap-2.5 text-xs ${surfaceCard}`}>
        <CheckCircle2 className="w-4 h-4 text-emerald-500 shrink-0" />
        <span className={isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}>
          All metrics on this overview come strictly from your live website crawl, brand extraction, and workspace records for <strong>{domain || brandName}</strong>.
        </span>
      </div>
    </div>
  );
}
