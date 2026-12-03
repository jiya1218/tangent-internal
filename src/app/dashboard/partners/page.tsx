'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Users, Copy, Sparkles, DollarSign, MousePointerClick, UserPlus } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function PartnerPortalPage() {
  const { isDark } = useTheme();
  const qc = useQueryClient();

  const [agencyName, setAgencyName] = useState('');
  const [website, setWebsite] = useState('');
  const [country, setCountry] = useState('India');
  const [enrolling, setEnrolling] = useState(false);
  const [localAffiliate, setLocalAffiliate] = useState<any | null>(null);

  const partnerQuery = useQuery({
    queryKey: ['partner_portal'],
    queryFn: async () => {
      const res = await fetch('/api/partners/portal');
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const affiliate = localAffiliate || partnerQuery.data?.affiliate;
  const referrals = partnerQuery.data?.referrals || [];

  const handleEnroll = async (e: React.FormEvent) => {
    e.preventDefault();
    setEnrolling(true);
    try {
      const res = await fetch('/api/partners/portal', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name: agencyName, website, country }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Enrollment failed');
      setLocalAffiliate(data.affiliate);
      await qc.invalidateQueries({ queryKey: ['partner_portal'] });
      toast.success('Partner referral link activated!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed');
    } finally {
      setEnrolling(false);
    }
  };

  const referralUrl = affiliate?.ref_id ? `https://tangentcore.in/?ref=${affiliate.ref_id}` : '';

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Agency Partner & Affiliate Portal"
        title="Earn Recurring Commissions Referring Agencies & Clients"
        subtitle="Activate your TangentCore partner referral link, track clicks and signups, and earn recurring revenue share."
        icon={Users}
      />

      {affiliate ? (
        <div className="space-y-6">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { label: 'Referral Clicks', value: String(affiliate.clicks || 0), icon: MousePointerClick },
              { label: 'Agency Signups', value: String(affiliate.signups || 0), icon: UserPlus },
              { label: 'Total Commission', value: `$${Number(affiliate.total_earnings || 0).toFixed(2)}`, icon: DollarSign },
            ].map((s) => {
              const Icon = s.icon;
              return (
                <div key={s.label} className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-mono font-bold uppercase text-[#B9732F]">{s.label}</span>
                    <Icon className="w-4 h-4 text-[#E5A956]" />
                  </div>
                  <div className="text-xl sm:text-2xl font-extrabold mt-1">{s.value}</div>
                </div>
              );
            })}
          </div>

          <div className={`p-4 sm:p-5 rounded-2xl border space-y-3 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
            <div className="text-xs font-mono font-bold uppercase text-[#E5A956]">Your Active Partner Link</div>
            <div className="flex flex-col sm:flex-row gap-2.5">
              <input
                readOnly
                value={referralUrl}
                className={`flex-1 px-4 py-2.5 rounded-xl border text-xs font-mono ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                }`}
              />
              <button
                onClick={() => {
                  navigator.clipboard.writeText(referralUrl);
                  toast.success('Partner link copied!');
                }}
                className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5"
              >
                <Copy className="w-3.5 h-3.5" /> Copy Link
              </button>
            </div>
            <p className="text-xs opacity-70">Tracked Referrals: {referrals.length}</p>
          </div>
        </div>
      ) : (
        <form
          onSubmit={handleEnroll}
          className={`max-w-xl p-6 rounded-3xl border space-y-4 ${
            isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'
          }`}
        >
          <h3 className="text-lg font-bold flex items-center gap-2">
            <Sparkles className="w-4 h-4 text-[#E5A956]" /> Activate Your Agency Partner Account
          </h3>
          <input
            type="text"
            required
            value={agencyName}
            onChange={(e) => setAgencyName(e.target.value)}
            placeholder="Your Agency Name"
            className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
              isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}
          />
          <input
            type="text"
            value={website}
            onChange={(e) => setWebsite(e.target.value)}
            placeholder="Agency Website (e.g. apexdigital.io)"
            className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
              isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}
          />
          <input
            type="text"
            value={country}
            onChange={(e) => setCountry(e.target.value)}
            placeholder="Country"
            className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
              isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}
          />
          <button type="submit" disabled={enrolling} className="px-6 py-3 rounded-xl luxury-btn-primary text-xs font-bold">
            {enrolling ? 'Activating...' : 'Generate Partner Referral Link'}
          </button>
        </form>
      )}
    </div>
  );
}
