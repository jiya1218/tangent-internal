'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Sparkles, Search, Palette, FileText, Link2,
  MessageSquare, Image as ImageIcon, BarChart3, Target, Plug2,
  Settings2, ChevronDown, Plus, Sun, Moon, Globe, Building2, Loader2, CheckCircle2,
  LogOut, Menu, X, Coins, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/brand-logo';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { createClient } from '@/lib/supabase/client';
import { ClientOnboardingWizard } from './client-onboarding-wizard';

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  exact?: boolean;
  badge?: string;
  badgeTone?: 'purple' | 'amber';
}

const NAV_ITEMS: NavItem[] = [
  { label: 'Dashboard', href: '/dashboard', icon: LayoutDashboard, exact: true },
  { label: 'Branding', href: '/dashboard/brand', icon: Palette },
  { label: 'SEO', href: '/dashboard/seo', icon: Search },
  { label: 'Blogs', href: '/dashboard/content', icon: FileText, badge: 'AI', badgeTone: 'purple' },
  { label: 'Backlinks', href: '/dashboard/backlinks', icon: Link2 },
  { label: 'Social Media', href: '/dashboard/social', icon: MessageSquare },
  { label: 'AEO / GEO', href: '/dashboard/aeo', icon: Sparkles },
  { label: 'Media Studio', href: '/dashboard/media', icon: ImageIcon, badge: 'BETA', badgeTone: 'purple' },
  { label: 'Reports', href: '/dashboard/reports', icon: BarChart3 },
  { label: 'Rank Tracker', href: '/dashboard/seo?tab=ranks', icon: Target },
  { label: 'Integrations', href: '/dashboard/integrations', icon: Plug2 },
  { label: 'Settings', href: '/dashboard/settings', icon: Settings2 },
];

export function AgencyShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();
  const { projects, activeProject, setActiveProjectId, createProject, credits, plan, user, isLoading } = useAgencyWorkspace();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [currentSearch, setCurrentSearch] = useState('');
  const [hasPendingScan, setHasPendingScan] = useState(false);

  // First-Run Website Setup State
  const [setupDomain, setSetupDomain] = useState('');
  const [setupBrand, setSetupBrand] = useState('');
  const [setupBusy, setSetupBusy] = useState(false);
  const [setupStage, setSetupStage] = useState('');

  useEffect(() => {
    if (typeof window !== 'undefined') {
      setCurrentSearch(window.location.search || '');
      if (sessionStorage.getItem('pendingScanUrl')) {
        setHasPendingScan(true);
      }
    }
  }, [pathname]);

  const handleFirstRunSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const raw = setupDomain.trim();
    if (!raw || !raw.includes('.')) {
      toast.error('Please enter a valid website URL (e.g. https://kimirica.shop or stripe.com)');
      return;
    }
    setSetupBusy(true);
    try {
      setSetupStage('Extracting logo, favicon, brand niche & competitors...');
      const created = await createProject({
        domain: raw,
        name: setupBrand.trim() || undefined,
      });

      setSetupStage('Running initial live SEO page crawl...');
      await fetch('/api/seo/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'run_crawl',
          projectId: created.id,
          domain: created.domain,
          maxPages: 10,
        }),
      }).catch(() => {});

      toast.success(`Workspace ready for ${created.brand_name || created.domain}!`);
      setSetupDomain('');
      setSetupBrand('');
    } catch (err: any) {
      toast.error(err?.message || 'Failed to initialize website');
    } finally {
      setSetupBusy(false);
      setSetupStage('');
    }
  };

  const handleLogout = async () => {
    try {
      const supabase = createClient();
      await supabase.auth.signOut();
    } catch {}
    try {
      localStorage.removeItem('tc_session_user');
      document.cookie = 'tc_session_user=; path=/; max-age=0; expires=Thu, 01 Jan 1970 00:00:00 GMT';
    } catch {}
    toast.success('Signed out successfully');
    window.location.href = '/login';
  };

  const renderSidebarContent = (isMobile = false) => (
    <div className="flex flex-col h-full">
      {/* Brand Header */}
      <div className={`h-14 px-3.5 flex items-center justify-between shrink-0 border-b ${isDark ? 'border-white/[0.08]' : 'border-[#E6DFD3]'}`}>
        {(!collapsed || isMobile) ? (
          <BrandLogo isDark={isDark} size="sm" subtitle="AGENCY GROWTH OS" />
        ) : (
          <Link href="/dashboard" className="mx-auto">
            <img src="/logo.png" alt="TangentCore" className="h-6 w-auto" />
          </Link>
        )}
        {!isMobile && (
          <button
            onClick={() => setCollapsed(!collapsed)}
            className={`p-1.5 rounded-lg border transition-colors ${
              isDark ? 'border-white/10 text-[#9CA3AF] hover:text-white' : 'border-[#E2DDD2] bg-[#FAF7F1] text-[#5C5852] hover:text-[#17181C]'
            }`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Client Workspace Switcher */}
      {(!collapsed || isMobile) && (
        <div className="px-3 pt-3 pb-1.5 shrink-0 relative">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className={`text-[10px] font-semibold uppercase tracking-wider ${isDark ? 'text-[#E5A956]' : 'text-[#8E531A]'}`}>
              Workspace
            </span>
            <button
              onClick={() => setWizardOpen(true)}
              className={`text-[11px] font-semibold hover:underline flex items-center gap-0.5 ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'}`}
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (projects.length === 0) setWizardOpen(true);
              else setSwitcherOpen(!switcherOpen);
            }}
            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-all ${
              isDark
                ? 'bg-[#13151A] border-white/[0.08] hover:border-[#E5A956]/40 text-[#F6F6F4]'
                : 'bg-[#FAF7F1] border-[#E2DDD2] hover:border-[#C88339]/60 text-[#17181C]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-bold shrink-0 overflow-hidden border ${
                isDark
                  ? 'bg-[#E5A956]/15 border-[#E5A956]/30 text-[#E5A956]'
                  : 'bg-[#17181C] border-[#17181C] text-[#E5A956]'
              }`}>
                {activeProject?.favicon_url ? (
                  <img src={activeProject.favicon_url} alt="" className="w-3.5 h-3.5 object-contain" />
                ) : (
                  (activeProject?.brand_name || activeProject?.domain || 'TC').slice(0, 2).toUpperCase()
                )}
              </div>
              <div className="min-w-0">
                <div className="text-xs font-semibold truncate leading-tight">
                  {activeProject?.brand_name || activeProject?.name || 'Add Client Website'}
                </div>
                <div className={`text-[10px] font-mono truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#6B655D]'}`}>
                  {activeProject?.domain || 'Click to configure domain'}
                </div>
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform opacity-60 ${switcherOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {switcherOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={`absolute left-3 right-3 mt-1.5 rounded-xl border p-1.5 z-50 shadow-2xl max-h-60 overflow-y-auto ${
                  isDark ? 'bg-[#13151A] border-white/15' : 'bg-[#FDFBF7] border-[#E2DDD2]'
                }`}
              >
                {projects.length === 0 ? (
                  <div className="p-3 text-xs opacity-70 text-center">No client domains yet.</div>
                ) : (
                  projects.map((p) => (
                    <button
                      key={p.id}
                      type="button"
                      onClick={() => {
                        setActiveProjectId(p.id);
                        setSwitcherOpen(false);
                      }}
                      className={`w-full px-2.5 py-2 rounded-lg text-left text-xs flex items-center justify-between transition-colors ${
                        p.id === activeProject?.id
                          ? isDark
                            ? 'bg-[#E5A956]/15 text-[#E5A956] font-semibold'
                            : 'bg-[#17181C] text-[#FAF7F1] font-semibold'
                          : isDark
                          ? 'hover:bg-white/5 text-[#F6F6F4]'
                          : 'hover:bg-[#EAE3D5]/60 text-[#17181C]'
                      }`}
                    >
                      <span className="truncate">{p.brand_name || p.domain}</span>
                      <span className="text-[10px] font-mono opacity-65 ml-2 truncate">{p.domain}</span>
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false);
                    setWizardOpen(true);
                  }}
                  className={`w-full mt-1 px-2.5 py-2 rounded-lg border border-dashed text-xs font-semibold flex items-center justify-center gap-1.5 ${
                    isDark
                      ? 'border-[#E5A956]/40 text-[#E5A956] hover:bg-[#E5A956]/10'
                      : 'border-[#C88339]/50 text-[#8E531A] hover:bg-[#F4ECE0]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" /> Add Client Domain
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Flat, Balanced 12-Item Navigation */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-3 py-2 space-y-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const [baseHref, queryPart] = item.href.split('?');
          const active = queryPart
            ? pathname === baseHref && currentSearch.includes(queryPart)
            : item.exact
            ? pathname === baseHref
            : pathname === baseHref && !currentSearch.includes('tab=ranks');

          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => {
                setCurrentSearch(queryPart ? `?${queryPart}` : '');
                if (isMobile) setMobileNavOpen(false);
              }}
              title={collapsed && !isMobile ? item.label : undefined}
              className={`relative flex items-center justify-between gap-2.5 px-3 py-2 rounded-xl text-[13.5px] font-medium transition-all group ${
                active
                  ? isDark
                    ? 'text-[#F5D399] font-semibold'
                    : 'text-[#FAF7F1] font-semibold'
                  : isDark
                  ? 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.04]'
                  : 'text-[#4F4B45] hover:text-[#17181C] hover:bg-[#EAE3D5]/55'
              }`}
            >
              {active && (
                <motion.div
                  layoutId="tc-sidebar-active"
                  className={`absolute inset-0 rounded-xl -z-10 ${
                    isDark
                      ? 'bg-gradient-to-r from-[#E5A956]/18 to-[#B9732F]/10 border border-[#E5A956]/35'
                      : 'bg-[#17181C] shadow-xs'
                  }`}
                  transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                />
              )}
              <div className="flex items-center gap-2.5 min-w-0">
                <Icon
                  className={`w-4 h-4 shrink-0 transition-colors ${
                    active
                      ? 'text-[#E5A956]'
                      : isDark
                      ? 'text-[#8C8A84] group-hover:text-[#E5A956]'
                      : 'text-[#7A746C] group-hover:text-[#9E5D1D]'
                  }`}
                />
                {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
              </div>

              {(!collapsed || isMobile) && item.badge && (
                <span
                  className={`px-1.5 py-0.5 rounded-md text-[10px] font-bold tracking-wide shrink-0 border ${
                    isDark
                      ? 'bg-[#E5A956]/15 text-[#E5A956] border-[#E5A956]/30'
                      : 'bg-[#EDE5D6] text-[#8E531A] border-[#D8C9AE]'
                  }`}
                >
                  {item.badge}
                </span>
              )}
            </Link>
          );
        })}
      </nav>

      {/* Bottom Credits & Account */}
      <div className={`p-3 shrink-0 border-t space-y-2 ${isDark ? 'border-white/[0.08]' : 'border-[#E6DFD3]'}`}>
        {(!collapsed || isMobile) && (
          <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#13151A] border-white/[0.08]' : 'bg-[#FAF7F1] border-[#E2DDD2]'}`}>
            <div className="flex items-center justify-between text-[11px] font-semibold mb-1.5">
              <span className={`flex items-center gap-1 ${isDark ? 'text-[#E5A956]' : 'text-[#8E531A]'}`}>
                <Coins className="w-3.5 h-3.5" /> {plan.toUpperCase()} CREDITS
              </span>
              <span className="font-mono">{credits.remaining_credits}</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-black/50' : 'bg-[#E5DFD3]'}`}>
              <div
                className="h-full rounded-full bg-gradient-to-r from-[#B26C26] via-[#C88339] to-[#E5A956]"
                style={{
                  width: `${Math.min(100, Math.round((credits.remaining_credits / Math.max(1, credits.total_credits)) * 100))}%`,
                }}
              />
            </div>
          </div>
        )}

        <button
          onClick={handleLogout}
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-semibold transition-colors ${
            isDark
              ? 'border-rose-500/20 text-rose-400 hover:bg-rose-500/10'
              : 'border-[#E2DDD2] bg-[#FAF7F1] text-rose-700 hover:bg-rose-50 hover:border-rose-200'
          }`}
        >
          <LogOut className="w-3.5 h-3.5" />
          {(!collapsed || isMobile) && <span>Sign Out</span>}
        </button>
      </div>
    </div>
  );

  return (
    <div
      className={`tc-dashboard min-h-screen font-sans relative transition-colors duration-300 ${
        isDark ? 'bg-[#090A0D] text-[#F6F6F4]' : 'bg-[#FAF7F1] text-[#17181C]'
      }`}
    >
      {/* Subtle Ambient Gold Studio Glow */}
      <div className="fixed inset-0 pointer-events-none -z-10 no-print">
        <div
          className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full blur-[140px]"
          style={{ background: isDark ? 'rgba(229,169,86,0.05)' : 'rgba(200,131,57,0.04)' }}
        />
      </div>

      {/* Desktop Fixed Sidebar — Seamless Warm Linen Chrome */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 border-r z-30 transition-all duration-300 no-print print:hidden ${
          collapsed ? 'w-[70px]' : 'w-[248px]'
        } ${isDark ? 'bg-[#0D0E12] border-white/[0.08]' : 'bg-[#F4EFE6] border-[#E6DFD3]'}`}
      >
        {renderSidebarContent(false)}
      </aside>

      {/* Mobile Drawer */}
      <AnimatePresence>
        {mobileNavOpen && (
          <div className="fixed inset-0 z-50 lg:hidden flex">
            <div className="fixed inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setMobileNavOpen(false)} />
            <motion.aside
              initial={{ x: -280 }}
              animate={{ x: 0 }}
              exit={{ x: -280 }}
              className={`relative w-[256px] h-full z-10 border-r ${
                isDark ? 'bg-[#0D0E12] border-white/[0.08]' : 'bg-[#F4EFE6] border-[#E6DFD3]'
              }`}
            >
              <button
                onClick={() => setMobileNavOpen(false)}
                className="absolute top-4 right-3 p-1.5 rounded-lg text-[#9CA3AF]"
                aria-label="Close navigation"
              >
                <X className="w-4 h-4" />
              </button>
              {renderSidebarContent(true)}
            </motion.aside>
          </div>
        )}
      </AnimatePresence>

      {/* Main Workspace Area */}
      <div
        className={`flex flex-col min-h-screen min-w-0 relative z-10 transition-all duration-300 ${
          collapsed ? 'lg:pl-[70px]' : 'lg:pl-[248px]'
        }`}
      >
        {/* Top Utility Bar — Matched Seamless Warm Linen Chrome */}
        <header
          className={`h-14 px-4 sm:px-6 border-b flex items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-xl no-print print:hidden ${
            isDark ? 'bg-[#0D0E12]/90 border-white/[0.08]' : 'bg-[#F4EFE6]/90 border-[#E6DFD3]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className={`lg:hidden p-2 rounded-xl border ${
                isDark ? 'border-white/10 bg-[#13151A]' : 'border-[#E2DDD2] bg-[#FAF7F1]'
              }`}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            {activeProject ? (
              <div className="flex items-center gap-2 min-w-0">
                <div className={`hidden sm:flex items-center gap-2 px-3 py-1 rounded-full border text-xs ${
                  isDark
                    ? 'border-white/10 bg-[#13151A] text-[#F6F6F4]'
                    : 'border-[#E2DDD2] bg-[#FAF7F1] text-[#17181C]'
                }`}>
                  <span className="w-2 h-2 rounded-full bg-emerald-500 shrink-0" />
                  <span className="opacity-70">Active Domain:</span>
                  <strong className="font-mono">{activeProject.domain}</strong>
                </div>

                {projects.length > 0 && (
                  <button
                    type="button"
                    onClick={() => setSwitcherOpen(!switcherOpen)}
                    className="hidden md:inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-[#17181C] text-[#FAF7F1] dark:bg-[#E5A956] dark:text-[#141518] text-[11px] font-semibold"
                  >
                    Switch ({projects.length})
                    <ChevronDown className="w-3 h-3" />
                  </button>
                )}
              </div>
            ) : (
              <div className={`hidden sm:flex items-center gap-2 px-2.5 py-1 rounded-full border text-[11px] font-medium ${
                isDark
                  ? 'border-[#E5A956]/25 bg-[#E5A956]/10 text-[#E5A956]'
                  : 'border-[#E2DDD2] bg-[#FAF7F1] text-[#4F4B45]'
              }`}>
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span>6 AI Engines Live</span>
              </div>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="px-3.5 py-1.5 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Add Domain</span>
            </button>

            <button
              suppressHydrationWarning
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all ${
                isDark
                  ? 'bg-[#13151A] border-white/10 text-[#E5A956] hover:border-[#E5A956]'
                  : 'bg-[#FAF7F1] border-[#E2DDD2] text-[#17181C] hover:border-[#C88339]'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user?.email && (
              <span className={`hidden md:inline-block text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                isDark ? 'border-white/10 text-[#9CA3AF]' : 'border-[#E2DDD2] bg-[#FAF7F1] text-[#5C5852]'
              }`}>
                {user.email}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-5 sm:p-6 lg:p-7 max-w-[1440px] w-full mx-auto">
          {!isLoading && projects.length === 0 && !hasPendingScan && pathname !== '/dashboard/integrations' && pathname !== '/dashboard/settings' ? (
            <div className="min-h-[72vh] flex items-center justify-center py-8">
              <div className={`w-full max-w-xl rounded-3xl border p-7 sm:p-9 space-y-6 ${
                isDark
                  ? 'bg-[#13151A] border-white/[0.08] shadow-2xl'
                  : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_12px_40px_-20px_rgba(23,24,28,0.12)]'
              }`}>
                <div className="space-y-2 text-center">
                  <div className={`w-12 h-12 rounded-2xl mx-auto flex items-center justify-center border ${
                    isDark ? 'bg-[#E5A956]/12 border-[#E5A956]/25 text-[#E5A956]' : 'bg-[#F4ECE0] border-[#E2D4BC] text-[#8E531A]'
                  }`}>
                    <Globe className="w-6 h-6" />
                  </div>
                  <h1 className="text-xl sm:text-2xl font-bold tracking-tight">
                    Enter Your Website to Start
                  </h1>
                  <p className={`text-xs sm:text-sm max-w-md mx-auto leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
                    We crawl your live website to extract its official logo, favicon, brand palette, niche, market competitors, and real technical SEO metrics — zero placeholder data.
                  </p>
                </div>

                <form onSubmit={handleFirstRunSubmit} className="space-y-4">
                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1.5 opacity-80">
                      Website URL *
                    </label>
                    <div className="relative">
                      <Globe className="w-4 h-4 text-[#C88339] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        required
                        disabled={setupBusy}
                        value={setupDomain}
                        onChange={(e) => setSetupDomain(e.target.value)}
                        placeholder="https://kimirica.shop or acme.com"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                          isDark
                            ? 'bg-[#0C0E12] border-white/10 text-[#F6F6F4] focus:border-[#E5A956]'
                            : 'bg-[#FAF7F1] border-[#E2DDD2] text-[#17181C] focus:border-[#B9732F] focus:bg-white'
                        }`}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1.5 opacity-80">
                      Brand Name (Optional)
                    </label>
                    <div className="relative">
                      <Building2 className="w-4 h-4 text-[#C88339] absolute left-3.5 top-3" />
                      <input
                        type="text"
                        disabled={setupBusy}
                        value={setupBrand}
                        onChange={(e) => setSetupBrand(e.target.value)}
                        placeholder="Auto-detected from website if left blank"
                        className={`w-full pl-10 pr-4 py-2.5 rounded-xl border text-sm focus:outline-none ${
                          isDark
                            ? 'bg-[#0C0E12] border-white/10 text-[#F6F6F4] focus:border-[#E5A956]'
                            : 'bg-[#FAF7F1] border-[#E2DDD2] text-[#17181C] focus:border-[#B9732F] focus:bg-white'
                        }`}
                      />
                    </div>
                  </div>

                  {setupStage && (
                    <div className={`p-3 rounded-xl border text-xs font-medium flex items-center gap-2.5 ${
                      isDark ? 'bg-[#0C0E12] border-[#E5A956]/25 text-[#E5A956]' : 'bg-[#F4ECE0] border-[#E2D4BC] text-[#8E531A]'
                    }`}>
                      <Loader2 className="w-4 h-4 animate-spin shrink-0" />
                      <span>{setupStage}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={setupBusy}
                    className="w-full py-3 px-5 rounded-xl luxury-btn-primary text-sm font-semibold flex items-center justify-center gap-2 disabled:opacity-60"
                  >
                    {setupBusy ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
                    <span>{setupBusy ? 'Fetching Live Website & Brand...' : 'Analyze Website & Open Dashboard'}</span>
                  </button>
                </form>

                <div className={`pt-4 border-t grid grid-cols-3 gap-2 text-center text-[11px] font-medium ${
                  isDark ? 'border-white/[0.06] text-[#9CA3AF]' : 'border-[#E6DFD3] text-[#5C5852]'
                }`}>
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Real Logo &amp; Colors
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Real Competitors
                  </div>
                  <div className="flex items-center justify-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500 shrink-0" /> Live SEO &amp; AEO
                  </div>
                </div>
              </div>
            </div>
          ) : (
            children
          )}
        </main>
      </div>

      <ClientOnboardingWizard
        isOpen={wizardOpen}
        onClose={() => setWizardOpen(false)}
        isDark={isDark}
      />
    </div>
  );
}
