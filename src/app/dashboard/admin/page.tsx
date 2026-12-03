'use client';

import React from 'react';
import { useQuery } from '@tanstack/react-query';
import { Shield, AlertTriangle, CheckCircle2 } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function AdminConsolePage() {
  const { isDark } = useTheme();

  const adminQuery = useQuery({
    queryKey: ['admin_overview'],
    queryFn: async () => {
      const res = await fetch('/api/admin/overview');
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Admin access restricted');
      return data;
    },
    retry: false,
  });

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Super-Admin Console"
        title="Platform Governance, Leads & Audit Logs"
        subtitle="Role-gated administration console verified strictly through Supabase auth and the admin_users table."
        icon={Shield}
      />

      {adminQuery.isError ? (
        <div className={`p-6 rounded-3xl border flex items-start gap-3 ${isDark ? 'bg-[#121419] border-amber-500/30 text-amber-300' : 'bg-amber-50 border-amber-200 text-amber-800'}`}>
          <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
          <div className="space-y-1 text-xs">
            <div className="font-bold text-sm">Admin Privileges Required</div>
            <p>{(adminQuery.error as Error)?.message}. Add your verified Supabase user UUID to <code>public.admin_users</code> to unlock this console.</p>
          </div>
        </div>
      ) : adminQuery.isLoading ? (
        <div className="text-xs font-mono opacity-70">Verifying admin credentials...</div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
              <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">Total Client Projects</span>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">{adminQuery.data?.metrics?.totalProjects ?? 0}</div>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
              <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">Captured Audit Leads</span>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">{adminQuery.data?.metrics?.totalAuditLeads ?? 0}</div>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
              <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">Support Tickets</span>
              <div className="text-xl sm:text-2xl font-extrabold mt-1">{adminQuery.data?.tickets?.length ?? 0}</div>
            </div>
            <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
              <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">Admin Role</span>
              <div className="text-base sm:text-lg font-extrabold mt-1.5 text-emerald-500 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> {adminQuery.data?.role}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
