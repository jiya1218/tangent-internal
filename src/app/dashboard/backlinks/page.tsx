'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Link2, Search, Mail, Send, CheckCircle2, Loader2, ShieldCheck } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function BacklinksOutreachPage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [niche, setNiche] = useState('SaaS & Digital Agencies');
  const [opportunities, setOpportunities] = useState<any[]>([]);
  const [discovering, setDiscovering] = useState(false);
  const [selectedOpp, setSelectedOpp] = useState<any | null>(null);
  const [emailSubject, setEmailSubject] = useState('');
  const [emailBody, setEmailBody] = useState('');
  const [drafting, setDrafting] = useState(false);
  const [localSubs, setLocalSubs] = useState<any[]>([]);

  const domain = activeProject?.domain || 'clientbrand.com';
  const brandName = activeProject?.brand_name || activeProject?.name || 'Client Brand';

  const blQuery = useQuery({
    queryKey: ['backlinks_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/backlinks/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const submissions = [...localSubs, ...(blQuery.data?.submissions || [])];

  const handleDiscover = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId) return toast.error('Select a client workspace first.');
    setDiscovering(true);
    try {
      const res = await fetch('/api/backlinks/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ action: 'discover_opportunities', projectId: activeProjectId, domain, brandName, niche }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Discovery failed');
      setOpportunities(data.opportunities || []);
      consumeLocalCredits(2);
      toast.success('High-authority opportunities discovered!');
    } catch (err: any) {
      toast.error(err?.message || 'Failed');
    } finally {
      setDiscovering(false);
    }
  };

  const handleDraftOutreach = async (opp: any) => {
    setSelectedOpp(opp);
    setDrafting(true);
    try {
      const res = await fetch('/api/backlinks/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'draft_outreach',
          projectId: activeProjectId,
          domain,
          brandName,
          site: opp.site,
          description: opp.description,
        }),
      });
      const data = await res.json();
      setEmailSubject(data.subject || '');
      setEmailBody(data.body || '');
      consumeLocalCredits(1);
    } finally {
      setDrafting(false);
    }
  };

  const handleSaveOutreach = async () => {
    if (!selectedOpp) return;
    const res = await fetch('/api/backlinks/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'submit_outreach',
        projectId: activeProjectId,
        domain,
        site: selectedOpp.site,
        niche: selectedOpp.niche,
        da: selectedOpp.da,
        type: selectedOpp.type,
        contactEmail: selectedOpp.contactEmail,
        subject: emailSubject,
        emailBody,
      }),
    });
    const data = await res.json();
    if (res.ok && data.submission) {
      setLocalSubs((prev) => [data.submission, ...prev]);
      await qc.invalidateQueries({ queryKey: ['backlinks_workspace', activeProjectId] });
      toast.success(`Outreach logged for ${selectedOpp.site}`);
      setSelectedOpp(null);
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Digital PR & Authority Backlinks"
        title="Prospect Discovery, Cold Pitch & Link Verifier"
        subtitle={`Find high-DA directories and editorial partners for ${brandName}, generate personalized Claude cold pitches, and verify live backlinks.`}
        icon={Link2}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-7 p-6 rounded-3xl border space-y-5 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
          <h3 className="text-lg font-bold">Discover High-Authority Outreach Targets</h3>
          <form onSubmit={handleDiscover} className="flex flex-col sm:flex-row gap-2.5">
            <input
              type="text"
              value={niche}
              onChange={(e) => setNiche(e.target.value)}
              placeholder="Client vertical / niche"
              className={`flex-1 px-4 py-2.5 rounded-xl border text-xs ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            />
            <button type="submit" disabled={discovering} className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-2">
              {discovering ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Search className="w-3.5 h-3.5" />}
              <span>Find Prospects</span>
            </button>
          </form>

          <div className="space-y-3">
            {opportunities.map((opp, idx) => (
              <div key={idx} className={`p-4 rounded-2xl border flex flex-col sm:flex-row sm:items-center justify-between gap-3 ${isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'}`}>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-bold">{opp.site}</span>
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded-full bg-[#E5A956]/15 text-[#C88339]">
                      DA {opp.da} • {opp.type}
                    </span>
                  </div>
                  <p className="text-xs opacity-75 mt-1">{opp.description}</p>
                </div>
                <button
                  onClick={() => handleDraftOutreach(opp)}
                  className="px-4 py-2 rounded-xl luxury-btn-secondary text-xs font-bold shrink-0 flex items-center gap-1.5"
                >
                  <Mail className="w-3.5 h-3.5" /> Draft Pitch
                </button>
              </div>
            ))}
          </div>
        </div>

        <div className={`lg:col-span-5 p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
          <h3 className="text-lg font-bold">Claude Cold Outreach Composer</h3>
          {selectedOpp ? (
            <div className="space-y-3">
              <div className="text-xs font-mono text-[#E5A956]">Target: {selectedOpp.site} ({selectedOpp.contactEmail})</div>
              {drafting ? (
                <div className="py-8 text-center text-xs flex items-center justify-center gap-2">
                  <Loader2 className="w-4 h-4 animate-spin text-[#E5A956]" /> Drafting personalized pitch...
                </div>
              ) : (
                <>
                  <input
                    type="text"
                    value={emailSubject}
                    onChange={(e) => setEmailSubject(e.target.value)}
                    className={`w-full px-3.5 py-2.5 rounded-xl border text-xs font-bold ${
                      isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                    }`}
                  />
                  <textarea
                    rows={8}
                    value={emailBody}
                    onChange={(e) => setEmailBody(e.target.value)}
                    className={`w-full p-3.5 rounded-xl border text-xs ${
                      isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                    }`}
                  />
                  <button onClick={handleSaveOutreach} className="w-full py-3 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-2">
                    <Send className="w-3.5 h-3.5" /> Log &amp; Queue Outreach
                  </button>
                </>
              )}
            </div>
          ) : (
            <p className="text-xs opacity-70">Click &quot;Find Prospects&quot; and select any target site to draft a tailored outreach email.</p>
          )}
        </div>
      </div>

      {/* Submissions & Verifier */}
      <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
        <h3 className="text-lg font-bold">Tracked Outreach &amp; Backlink Verifier ({submissions.length})</h3>
        <div className="space-y-2.5">
          {submissions.map((sub) => (
            <div key={sub.id} className={`p-4 rounded-2xl border flex items-center justify-between gap-4 ${isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'}`}>
              <div>
                <div className="text-xs font-bold">{sub.site} • DA {sub.da}</div>
                <div className="text-[11px] font-mono text-[#E5A956]">Status: {sub.status}</div>
              </div>
              <button
                onClick={async () => {
                  const res = await fetch('/api/backlinks/workspace', {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify({
                      action: 'verify_backlink',
                      projectId: activeProjectId,
                      submissionId: sub.id,
                      domain,
                      referringUrl: `https://${sub.site}/`,
                    }),
                  });
                  const d = await res.json();
                  toast.info(d.verified ? `Backlink verified active on ${sub.site}!` : `Pending live placement on ${sub.site}`);
                }}
                className="px-3.5 py-2 rounded-xl luxury-btn-secondary text-[11px] font-bold flex items-center gap-1.5"
              >
                <ShieldCheck className="w-3.5 h-3.5" /> Verify Link
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
