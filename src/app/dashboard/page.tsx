'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  LayoutDashboard, Sparkles, Search, Fingerprint, FileText, Link2,
  MessageSquare, Image as ImageIcon, Megaphone, BarChart3, Plug2,
  ArrowRight, Globe, Coins, CheckCircle2, TrendingUp, Users
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function DashboardOverviewPage() {
  const { isDark } = useTheme();
  const { projects, activeProject, credits, plan } = useAgencyWorkspace();
  const [lastAudit, setLastAudit] = useState<any | null>(null);

  useEffect(() => {
    if (typeof window !== 'undefined') {
      try {
        const cached = localStorage.getItem('tangentcore_last_audit');
        if (cached) setLastAudit(JSON.parse(cached));
      } catch {}
    }
  }, []);

  const brandName = activeProject?.brand_name || activeProject?.name || 'Client Workspace';
  const domain = activeProject?.domain || lastAudit?.domain || 'Add or select a domain';

  const surfaceCard = isDark
    ? 'bg-[#121419] border-white/[0.08]'
    : 'bg-white border-[#E4E5E9] shadow-2xs';

  const subtleCard = isDark
    ? 'bg-[#0B0C10] border-white/[0.08]'
    : 'bg-[#F7F7F9] border-[#E4E5E9]';

  const geoScore = lastAudit?.metrics?.overallGeoScore ?? 78;
  const sovScore = lastAudit?.metrics?.shareOfVoice ?? 64;
  const schemaScore = lastAudit?.metrics?.schemaScore ?? 82;

  const kpis = [
    {
      label: 'AI Visibility Score',
      value: `${geoScore}/100`,
      sub: `${sovScore}% Share of Voice`,
      href: '/dashboard/aeo',
      icon: Sparkles,
    },
    {
      label: 'Technical & Schema',
      value: `${schemaScore}/100`,
      sub: 'Crawlability & JSON-LD health',
      href: '/dashboard/seo',
      icon: Search,
    },
    {
      label: 'Client Portfolio',
      value: String(projects.length || 1),
      sub: `${plan.toUpperCase()} tier workspace`,
      href: '/dashboard/brand',
      icon: Users,
    },
    {
      label: 'Growth Credits',
      value: String(credits.remaining_credits),
      sub: `of ${credits.total_credits} monthly credits`,
      href: '/dashboard/settings',
      icon: Coins,
    },
  ];

  const moduleGroups = [
    {
      heading: 'Search & Intelligence Modules',
      items: [
        {
          title: 'AEO / GEO Suite',
          desc: 'Full 106-point website scanner, 6-LLM citations, Radar sweeps, Query Fan-Outs, Fix Executor & PDF reports.',
          href: '/dashboard/aeo',
          badge: 'Core Engine',
          icon: Sparkles,
        },
        {
          title: 'SEO & Rank Tracker',
          desc: 'Live technical crawl, Core Web Vitals, keyword positions, and 1-click Claude schema fixes.',
          href: '/dashboard/seo',
          badge: 'Technical SEO',
          icon: Search,
        },
        {
          title: 'Brand & Competitors',
          desc: 'Centralized brand voice, target keywords, color palette, and competitor tracking across tools.',
          href: '/dashboard/brand',
          badge: 'Identity',
          icon: Fingerprint,
        },
      ],
    },
    {
      heading: 'Growth, Content & Distribution Modules',
      items: [
        {
          title: 'Content & Blogs',
          desc: 'Generate long-form GEO articles with Claude, refine copy inline, and push directly to WordPress or Shopify.',
          href: '/dashboard/content',
          badge: 'Publishing',
          icon: FileText,
        },
        {
          title: 'Backlinks & Outreach',
          desc: 'Discover high-DA directories & PR targets, draft personalized outreach pitches, and verify live backlinks.',
          href: '/dashboard/backlinks',
          badge: 'Off-Page',
          icon: Link2,
        },
        {
          title: 'Social Media Studio',
          desc: 'Multi-channel composer and content calendar across LinkedIn, X, Instagram, Facebook & Pinterest.',
          href: '/dashboard/social',
          badge: 'Social',
          icon: MessageSquare,
        },
        {
          title: 'Media Studio',
          desc: 'Create campaign-ready visuals paired with brand color presets, social captions, and hashtags.',
          href: '/dashboard/media',
          badge: 'Creative',
          icon: ImageIcon,
        },
        {
          title: 'Paid Ads Analytics',
          desc: 'Compare Google Ads and Meta Ads pipeline efficiency alongside organic AI visibility growth.',
          href: '/dashboard/ads',
          badge: 'Paid Media',
          icon: Megaphone,
        },
        {
          title: 'Executive Reports',
          desc: 'Export client-ready stakeholder summaries covering AEO/GEO citations, SEO health, and pipeline lift.',
          href: '/dashboard/reports',
          badge: 'Reporting',
          icon: BarChart3,
        },
      ],
    },
  ];

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Executive Command Overview"
        title={`Workspace Hub — ${brandName}`}
        subtitle={`Monitor cross-channel AI visibility, technical SEO, content publishing, and client growth for ${domain} from dedicated workspaces.`}
        icon={LayoutDashboard}
        actions={
          <>
            <Link
              href="/dashboard/seo"
              className="px-3.5 py-2 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5"
            >
              <Search className="w-3.5 h-3.5" /> Technical SEO
            </Link>
            <Link
              href="/dashboard/aeo"
              className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5"
            >
              <Sparkles className="w-3.5 h-3.5" /> Open AEO / GEO Audit
            </Link>
          </>
        }
      />

      {/* Compact Executive KPI Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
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
                <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                  isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'
                }`}>
                  {kpi.label}
                </span>
                <Icon className={`w-4 h-4 ${isDark ? 'text-[#E5A956]' : 'text-[#C88339]'}`} />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold tracking-tight">{kpi.value}</div>
              <div className={`text-[11px] mt-0.5 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>{kpi.sub}</div>
            </Link>
          );
        })}
      </div>

      {/* Active Workspace Status + Latest Audit Snapshot */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-4">
        <div className={`lg:col-span-7 p-4 sm:p-5 rounded-2xl border space-y-3 ${surfaceCard}`}>
          <div className="flex items-center justify-between gap-2">
            <div>
              <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
                isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'
              }`}>
                Active Workspace Status
              </span>
              <h2 className="text-sm sm:text-base font-extrabold mt-0.5">
                {lastAudit?.domain ? `Latest AEO / GEO Snapshot: ${lastAudit.domain}` : `Ready to Audit ${domain}`}
              </h2>
            </div>
            <Link
              href="/dashboard/aeo"
              className={`text-xs font-bold flex items-center gap-1 shrink-0 ${
                isDark ? 'text-[#E5A956] hover:text-white' : 'text-[#9E5D1D] hover:text-[#17181C]'
              }`}
            >
              <span>Full Suite</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-3 gap-2.5 text-xs">
            {[
              { name: 'ChatGPT-4o', status: lastAudit ? 'Benchmarked' : 'Ready' },
              { name: 'Perplexity Pro', status: lastAudit ? 'Benchmarked' : 'Ready' },
              { name: 'Claude & Gemini', status: lastAudit ? 'Benchmarked' : 'Ready' },
            ].map((eng) => (
              <div key={eng.name} className={`p-3 rounded-xl border ${subtleCard}`}>
                <div className="text-[11px] font-bold">{eng.name}</div>
                <div className="flex items-center gap-1 text-[10px] font-mono text-emerald-500 mt-1">
                  <CheckCircle2 className="w-3 h-3" /> {eng.status}
                </div>
              </div>
            ))}
          </div>
        </div>

        <div className={`lg:col-span-5 p-4 sm:p-5 rounded-2xl border flex flex-col justify-between gap-3 ${surfaceCard}`}>
          <div>
            <span className={`text-[10px] font-mono font-bold uppercase tracking-wider ${
              isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'
            }`}>
              Quick Actions
            </span>
            <h3 className="text-sm font-extrabold mt-0.5">Launch Any Module</h3>
            <p className={`text-xs mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
              Every workflow lives in its own focused workspace synced to {brandName}.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs font-bold">
            <Link href="/dashboard/content" className={`p-2.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-[#C88339] ${subtleCard}`}>
              <FileText className="w-3.5 h-3.5 text-[#C88339]" /> Write Article
            </Link>
            <Link href="/dashboard/backlinks" className={`p-2.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-[#C88339] ${subtleCard}`}>
              <Link2 className="w-3.5 h-3.5 text-[#C88339]" /> Outreach PR
            </Link>
            <Link href="/dashboard/integrations" className={`p-2.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-[#C88339] ${subtleCard}`}>
              <Plug2 className="w-3.5 h-3.5 text-[#C88339]" /> Integrations
            </Link>
            <Link href="/dashboard/reports" className={`p-2.5 rounded-xl border flex items-center gap-1.5 transition-colors hover:border-[#C88339] ${subtleCard}`}>
              <TrendingUp className="w-3.5 h-3.5 text-[#C88339]" /> PDF Reports
            </Link>
          </div>
        </div>
      </div>

      {/* Dedicated Module Directory */}
      {moduleGroups.map((group) => (
        <div key={group.heading} className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className={`text-xs font-mono font-bold uppercase tracking-widest ${
              isDark ? 'text-[#E5A956]' : 'text-[#52565E]'
            }`}>
              {group.heading}
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3.5">
            {group.items.map((mod) => {
              const Icon = mod.icon;
              return (
                <Link
                  key={mod.href}
                  href={mod.href}
                  className={`p-4 rounded-2xl border transition-all hover:-translate-y-0.5 group flex flex-col justify-between gap-3 ${surfaceCard} ${
                    isDark ? 'hover:border-[#E5A956]/45' : 'hover:border-[#C88339]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-center justify-between gap-2">
                      <div className={`w-8 h-8 rounded-xl flex items-center justify-center border ${
                        isDark
                          ? 'bg-[#E5A956]/15 border-[#E5A956]/30 text-[#E5A956]'
                          : 'bg-[#17181C] border-[#17181C] text-[#E5A956]'
                      }`}>
                        <Icon className="w-4 h-4" />
                      </div>
                      <span className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${subtleCard}`}>
                        {mod.badge}
                      </span>
                    </div>
                    <div>
                      <h3 className={`text-sm font-extrabold transition-colors ${
                        isDark ? 'group-hover:text-[#E5A956]' : 'group-hover:text-[#9E5D1D]'
                      }`}>
                        {mod.title}
                      </h3>
                      <p className={`text-xs leading-relaxed mt-1 ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                        {mod.desc}
                      </p>
                    </div>
                  </div>
                  <div className={`flex items-center gap-1 text-[11px] font-bold ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'}`}>
                    <span>Open Workspace</span>
                    <ArrowRight className="w-3 h-3 group-hover:translate-x-0.5 transition-transform" />
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      ))}
    </div>
  );
}
