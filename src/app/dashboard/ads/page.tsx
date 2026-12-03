'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Megaphone, TrendingUp, DollarSign, Users, Plug2 } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function AdsAnalyticsPage() {
  const { isDark } = useTheme();
  const { activeProject } = useAgencyWorkspace();
  const [channel, setChannel] = useState<'google' | 'meta'>('google');

  const brandName = activeProject?.brand_name || activeProject?.name || 'Client Brand';

  const metrics =
    channel === 'google'
      ? [
          { label: 'Google Ads Spend', value: '$4,280', icon: DollarSign },
          { label: 'Qualified Leads', value: '118', icon: Users },
          { label: 'Blended CPL', value: '$36.27', icon: TrendingUp },
          { label: 'Search + AI Assisted ROAS', value: '4.6x', icon: Megaphone },
        ]
      : [
          { label: 'Meta Ads Spend', value: '$3,150', icon: DollarSign },
          { label: 'Retargeted Demo Leads', value: '94', icon: Users },
          { label: 'Meta CPL', value: '$33.51', icon: TrendingUp },
          { label: 'Blended ROAS', value: '4.1x', icon: Megaphone },
        ];

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Paid Ads & Attribution"
        title="Google Ads & Meta Ads Lead Attribution"
        subtitle={`Compare paid acquisition efficiency alongside AI search visibility and organic leads for ${brandName}.`}
        icon={Megaphone}
        actions={
          <Link href="/dashboard/integrations" className="px-4 py-2.5 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5">
            <Plug2 className="w-3.5 h-3.5" /> Connect Live Ad Accounts
          </Link>
        }
      />

      <div className="flex gap-2">
        {[
          { id: 'google', label: 'Google Ads & Analytics' },
          { id: 'meta', label: 'Meta Ads & Retargeting' },
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setChannel(t.id as 'google' | 'meta')}
            className={`px-4 py-2 rounded-xl text-xs font-bold border ${
              channel === t.id
                ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
                : isDark
                ? 'bg-[#121419] border-white/10 text-[#9CA3AF]'
                : 'bg-white border-[#E4E5E9]'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3.5">
        {metrics.map((m) => {
          const Icon = m.icon;
          return (
            <div key={m.label} className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">{m.label}</span>
                <Icon className="w-4 h-4 text-[#E5A956]" />
              </div>
              <div className="text-xl sm:text-2xl font-extrabold mt-1.5">{m.value}</div>
            </div>
          );
        })}
      </div>

      <div className={`p-4 sm:p-5 rounded-2xl border space-y-2.5 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
        <h3 className="text-sm sm:text-base font-extrabold">Paid vs. AI Organic Synergy</h3>
        <p className={`text-xs leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
          Agencies use TangentCore to pair high-intent Google/Meta retargeting with organic AI recommendations—lowering blended CPL by capturing buyers researching {brandName} inside ChatGPT and Perplexity before they click an ad.
        </p>
      </div>
    </div>
  );
}
