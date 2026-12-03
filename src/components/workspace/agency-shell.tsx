'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import {
  LayoutDashboard, Sparkles, Search, Fingerprint, FileText, Link2,
  MessageSquare, Image as ImageIcon, Megaphone, BarChart3, Plug2,
  LifeBuoy, Users, Settings2, Shield, ChevronDown, Plus, Sun, Moon,
  LogOut, Menu, X, Cpu, Coins, PanelLeftClose, PanelLeftOpen
} from 'lucide-react';
import { toast } from 'sonner';
import { BrandLogo } from '@/components/ui/brand-logo';
import { AiBackground } from '@/components/ui/ai-background';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { createClient } from '@/lib/supabase/client';
import { ClientOnboardingWizard } from './client-onboarding-wizard';

const NAV_GROUPS = [
  {
    title: 'Command Center',
    items: [
      { label: 'Overview', href: '/dashboard', icon: LayoutDashboard, exact: true },
      { label: 'AEO / GEO Suite', href: '/dashboard/aeo', icon: Sparkles },
      { label: 'SEO & Rank Tracker', href: '/dashboard/seo', icon: Search },
      { label: 'Brand & Competitors', href: '/dashboard/brand', icon: Fingerprint },
    ],
  },
  {
    title: 'Growth & Fulfillment',
    items: [
      { label: 'Content & Blogs', href: '/dashboard/content', icon: FileText },
      { label: 'Backlinks & Outreach', href: '/dashboard/backlinks', icon: Link2 },
      { label: 'Social Media', href: '/dashboard/social', icon: MessageSquare },
      { label: 'Media Studio', href: '/dashboard/media', icon: ImageIcon },
      { label: 'Paid Ads Analytics', href: '/dashboard/ads', icon: Megaphone },
      { label: 'Executive Reports', href: '/dashboard/reports', icon: BarChart3 },
    ],
  },
  {
    title: 'Agency Operations',
    items: [
      { label: 'Integrations', href: '/dashboard/integrations', icon: Plug2 },
      { label: 'Partner Portal', href: '/dashboard/partners', icon: Users },
      { label: 'Support Center', href: '/dashboard/support', icon: LifeBuoy },
      { label: 'Settings & Billing', href: '/dashboard/settings', icon: Settings2 },
      { label: 'Admin Console', href: '/dashboard/admin', icon: Shield },
    ],
  },
];

export function AgencyShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const { isDark, toggleTheme } = useTheme();
  const { projects, activeProject, setActiveProjectId, credits, plan, user } = useAgencyWorkspace();
  const [switcherOpen, setSwitcherOpen] = useState(false);
  const [wizardOpen, setWizardOpen] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [collapsed, setCollapsed] = useState(false);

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
      <div className={`h-14 px-3.5 flex items-center justify-between shrink-0 border-b ${isDark ? 'border-white/[0.08]' : 'border-[#E4E5E9]'}`}>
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
              isDark ? 'border-white/10 text-[#9CA3AF] hover:text-white' : 'border-[#E4E5E9] text-[#52565E] hover:text-[#17181C]'
            }`}
            title={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
          >
            {collapsed ? <PanelLeftOpen className="w-3.5 h-3.5" /> : <PanelLeftClose className="w-3.5 h-3.5" />}
          </button>
        )}
      </div>

      {/* Client Workspace Switcher */}
      {(!collapsed || isMobile) && (
        <div className="px-3 pt-3 pb-2 shrink-0 relative">
          <div className="flex items-center justify-between px-1 mb-1">
            <span className={`text-[10px] font-mono font-bold uppercase tracking-widest ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'}`}>
              Client Workspace
            </span>
            <button
              onClick={() => setWizardOpen(true)}
              className={`text-[10px] font-mono font-bold hover:underline flex items-center gap-0.5 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'}`}
            >
              <Plus className="w-3 h-3" /> Add
            </button>
          </div>

          <button
            type="button"
            onClick={() => setSwitcherOpen(!switcherOpen)}
            className={`w-full px-2.5 py-2 rounded-xl border flex items-center justify-between gap-2 text-left transition-all ${
              isDark
                ? 'bg-[#171920] border-white/[0.08] hover:border-[#E5A956]/40 text-white'
                : 'bg-[#F7F7F9] border-[#E4E5E9] hover:border-[#C88339]/50 text-[#17181C]'
            }`}
          >
            <div className="flex items-center gap-2 min-w-0">
              <div className={`w-6 h-6 rounded-lg flex items-center justify-center text-[10px] font-extrabold shrink-0 overflow-hidden border ${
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
                <div className="text-xs font-bold truncate leading-tight">
                  {activeProject?.brand_name || activeProject?.name || 'No Client Selected'}
                </div>
                <div className={`text-[10px] font-mono truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#6B7280]'}`}>
                  {activeProject?.domain || 'Click + Add Client'}
                </div>
              </div>
            </div>
            <ChevronDown className={`w-3.5 h-3.5 shrink-0 transition-transform ${switcherOpen ? 'rotate-180' : ''}`} />
          </button>

          <AnimatePresence>
            {switcherOpen && (
              <motion.div
                initial={{ opacity: 0, y: -6 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -6 }}
                className={`absolute left-3 right-3 mt-1.5 rounded-xl border p-1.5 z-50 shadow-2xl max-h-60 overflow-y-auto ${
                  isDark ? 'bg-[#171920] border-white/15' : 'bg-white border-[#E4E5E9]'
                }`}
              >
                {projects.length === 0 ? (
                  <div className="p-3 text-[11px] text-[#9CA3AF] text-center">No client domains yet.</div>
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
                            ? 'bg-[#E5A956]/15 text-[#E5A956] font-bold'
                            : 'bg-[#17181C] text-[#E5A956] font-bold'
                          : isDark
                          ? 'hover:bg-white/5 text-[#F4F4F5]'
                          : 'hover:bg-[#F3F4F6] text-[#17181C]'
                      }`}
                    >
                      <span className="truncate">{p.brand_name || p.domain}</span>
                      <span className="text-[10px] font-mono opacity-60 ml-2 truncate">{p.domain}</span>
                    </button>
                  ))
                )}
                <button
                  type="button"
                  onClick={() => {
                    setSwitcherOpen(false);
                    setWizardOpen(true);
                  }}
                  className={`w-full mt-1 px-2.5 py-2 rounded-lg border border-dashed text-xs font-bold flex items-center justify-center gap-1.5 ${
                    isDark
                      ? 'border-[#E5A956]/40 text-[#E5A956] hover:bg-[#E5A956]/10'
                      : 'border-[#C88339]/50 text-[#9E5D1D] hover:bg-[#F7F7F9]'
                  }`}
                >
                  <Plus className="w-3.5 h-3.5" /> Add Client Domain
                </button>
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      )}

      {/* Navigation Groups */}
      <nav className="flex-1 min-h-0 overflow-y-auto px-2.5 py-2 space-y-3.5">
        {NAV_GROUPS.map((group) => (
          <div key={group.title} className="space-y-0.5">
            {(!collapsed || isMobile) && (
              <div className={`px-2.5 pb-0.5 text-[9px] font-mono font-bold uppercase tracking-widest ${
                isDark ? 'text-[#6B7280]' : 'text-[#8C919B]'
              }`}>
                {group.title}
              </div>
            )}
            {group.items.map((item) => {
              const Icon = item.icon;
              const active = item.exact
                ? pathname === item.href
                : pathname === item.href || pathname?.startsWith(`${item.href}/`);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => isMobile && setMobileNavOpen(false)}
                  title={collapsed && !isMobile ? item.label : undefined}
                  className={`relative flex items-center gap-2.5 px-2.5 py-1.5 rounded-xl text-xs font-semibold transition-all group ${
                    active
                      ? isDark
                        ? 'text-[#F5D399] font-extrabold'
                        : 'text-white font-bold'
                      : isDark
                      ? 'text-[#9CA3AF] hover:text-white hover:bg-white/[0.04]'
                      : 'text-[#4B5058] hover:text-[#17181C] hover:bg-[#F3F4F6]'
                  }`}
                >
                  {active && (
                    <motion.div
                      layoutId="tc-sidebar-active"
                      className={`absolute inset-0 rounded-xl -z-10 ${
                        isDark
                          ? 'bg-gradient-to-r from-[#E5A956]/20 to-[#B9732F]/10 border border-[#E5A956]/35'
                          : 'bg-[#17181C] shadow-sm'
                      }`}
                      transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                    />
                  )}
                  <Icon
                    className={`w-3.5 h-3.5 shrink-0 transition-colors ${
                      active
                        ? 'text-[#E5A956]'
                        : isDark
                        ? 'text-[#6B7280] group-hover:text-[#E5A956]'
                        : 'text-[#6B7280] group-hover:text-[#B9732F]'
                    }`}
                  />
                  {(!collapsed || isMobile) && <span className="truncate">{item.label}</span>}
                </Link>
              );
            })}
          </div>
        ))}
      </nav>

      {/* Bottom Credits & Account */}
      <div className={`p-3 shrink-0 border-t space-y-2 ${isDark ? 'border-white/[0.08]' : 'border-[#E4E5E9]'}`}>
        {(!collapsed || isMobile) && (
          <div className={`p-2.5 rounded-xl border ${isDark ? 'bg-[#171920] border-white/[0.08]' : 'bg-[#F7F7F9] border-[#E4E5E9]'}`}>
            <div className="flex items-center justify-between text-[10px] font-mono font-bold mb-1.5">
              <span className={`flex items-center gap-1 ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'}`}>
                <Coins className="w-3 h-3" /> {plan.toUpperCase()} CREDITS
              </span>
              <span>{credits.remaining_credits}</span>
            </div>
            <div className={`h-1.5 rounded-full overflow-hidden ${isDark ? 'bg-black/50' : 'bg-[#E4E5E9]'}`}>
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
          className={`w-full flex items-center justify-center gap-2 py-2 px-3 rounded-xl border text-xs font-bold transition-colors ${
            isDark
              ? 'border-rose-500/20 text-rose-400 hover:bg-rose-500/10'
              : 'border-rose-200 text-rose-600 hover:bg-rose-50'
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
      className={`min-h-screen font-sans relative transition-colors duration-500 ${
        isDark ? 'bg-[#0A0B0E] text-[#F4F4F5]' : 'bg-[#F7F7F9] text-[#17181C]'
      }`}
    >
      {/* Clean Subtle Logo-Aligned Ambient Studio Backdrop */}
      <div className="fixed inset-0 pointer-events-none -z-10 no-print">
        <div
          className="absolute -top-32 right-0 w-[520px] h-[520px] rounded-full blur-[140px]"
          style={{ background: isDark ? 'rgba(229,169,86,0.06)' : 'rgba(200,131,57,0.07)' }}
        />
      </div>

      {/* Desktop Fixed Sidebar (Locked & Full Viewport Height) */}
      <aside
        className={`hidden lg:flex lg:flex-col lg:fixed lg:inset-y-0 lg:left-0 border-r z-30 transition-all duration-300 no-print print:hidden ${
          collapsed ? 'w-[68px]' : 'w-[252px]'
        } ${isDark ? 'bg-[#111318] border-white/[0.08]' : 'bg-white border-[#E4E5E9]'}`}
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
              className={`relative w-[265px] h-full z-10 border-r ${
                isDark ? 'bg-[#111318] border-white/[0.08]' : 'bg-white border-[#E4E5E9]'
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

      {/* Main Workspace Area (Offset by Fixed Sidebar Width) */}
      <div
        className={`flex flex-col min-h-screen min-w-0 relative z-10 transition-all duration-300 ${
          collapsed ? 'lg:pl-[68px]' : 'lg:pl-[252px]'
        }`}
      >
        {/* Top Utility Bar */}
        <header
          className={`h-14 px-4 sm:px-6 border-b flex items-center justify-between gap-3 sticky top-0 z-20 backdrop-blur-xl no-print print:hidden ${
            isDark ? 'bg-[#0A0B0E]/90 border-white/[0.08]' : 'bg-white/90 border-[#E4E5E9]'
          }`}
        >
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileNavOpen(true)}
              className={`lg:hidden p-2 rounded-xl border ${
                isDark ? 'border-white/10 bg-[#171920]' : 'border-[#E4E5E9] bg-white'
              }`}
              aria-label="Open menu"
            >
              <Menu className="w-4 h-4" />
            </button>

            <div className={`hidden sm:flex items-center gap-1.5 px-2.5 py-1 rounded-full border text-[10px] font-mono font-bold ${
              isDark
                ? 'border-[#E5A956]/30 bg-[#E5A956]/10 text-[#E5A956]'
                : 'border-[#E4E5E9] bg-[#F7F7F9] text-[#17181C]'
            }`}>
              <Cpu className="w-3 h-3 text-[#C88339]" />
              <span>Bedrock Claude Sonnet 4.5</span>
            </div>

            {activeProject && (
              <span className={`text-xs font-mono truncate ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                Active: <strong className={isDark ? 'text-[#E5A956]' : 'text-[#B26C26]'}>{activeProject.domain}</strong>
              </span>
            )}
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => setWizardOpen(true)}
              className="px-3 py-1.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5"
            >
              <Plus className="w-3.5 h-3.5" />
              <span className="hidden sm:inline">Onboard Client</span>
            </button>

            <button
              suppressHydrationWarning
              onClick={toggleTheme}
              className={`p-2 rounded-xl border transition-all ${
                isDark
                  ? 'bg-[#171920] border-white/10 text-[#E5A956] hover:border-[#E5A956]'
                  : 'bg-[#F7F7F9] border-[#E4E5E9] text-[#17181C] hover:border-[#C88339]'
              }`}
              aria-label="Toggle theme"
            >
              {isDark ? <Sun className="w-4 h-4" /> : <Moon className="w-4 h-4" />}
            </button>

            {user?.email && (
              <span className={`hidden md:inline-block text-[11px] font-mono px-2.5 py-1 rounded-lg border ${
                isDark ? 'border-white/10 text-[#9CA3AF]' : 'border-[#E4E5E9] bg-[#F7F7F9] text-[#52565E]'
              }`}>
                {user.email}
              </span>
            )}
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-5 lg:p-6 max-w-[1440px] w-full mx-auto">
          {children}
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
