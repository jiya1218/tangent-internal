'use client';

import React from 'react';
import Link from 'next/link';
import { Settings2, Coins, Users, ShieldCheck, ArrowRight } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';
import { PLAN_LIMITS } from '@/types/workspace';

export default function SettingsBillingPage() {
  const { isDark } = useTheme();
  const { activeProject, plan, credits, user, projects } = useAgencyWorkspace();
  const limits = PLAN_LIMITS[plan];

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Agency Settings & Billing"
        title="Workspace Configuration, Team & Credits"
        subtitle="Manage client quotas, AI credit utilization across TangentCore AI engines, and team access."
        icon={Settings2}
        actions={
          <Link href="/pricing" className="px-4 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5">
            <span>Upgrade Agency Plan</span>
            <ArrowRight className="w-3.5 h-3.5" />
          </Link>
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className={`p-6 rounded-3xl border space-y-3 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#E5A956] uppercase">
            <Coins className="w-4 h-4" /> Plan &amp; Credits
          </div>
          <div className="text-2xl font-black">{limits.label}</div>
          <p className="text-xs opacity-75">
            {credits.remaining_credits} / {credits.total_credits} AI credits remaining
          </p>
          <p className="text-xs opacity-75">
            Active Client Workspaces: {projects.length} / {limits.maxProjects}
          </p>
        </div>

        <div className={`p-6 rounded-3xl border space-y-3 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#E5A956] uppercase">
            <Users className="w-4 h-4" /> Team &amp; Owner
          </div>
          <div className="text-sm font-bold truncate">{user?.email || 'Agency Owner'}</div>
          <p className="text-xs opacity-75">Role: Workspace Owner (Full Access)</p>
          <p className="text-xs opacity-75">RBAC &amp; Supabase RLS enforced on every client project.</p>
        </div>

        <div className={`p-6 rounded-3xl border space-y-3 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
          <div className="flex items-center gap-2 text-xs font-mono font-bold text-[#E5A956] uppercase">
            <ShieldCheck className="w-4 h-4" /> Active Client Project
          </div>
          <div className="text-sm font-bold">{activeProject?.brand_name || 'None Selected'}</div>
          <p className="text-xs font-mono text-[#E5A956]">{activeProject?.domain || 'Onboard a client domain'}</p>
        </div>
      </div>
    </div>
  );
}
