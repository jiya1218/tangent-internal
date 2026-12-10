'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Plug2, CheckCircle2, Trash2, ShieldCheck, Globe } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

const INTEGRATIONS = [
  { id: 'wordpress', name: 'WordPress', desc: 'Publish Claude GEO articles directly via Application Passwords.' },
  { id: 'shopify', name: 'Shopify', desc: 'Push product guides & FAQ blogs to client Shopify stores.' },
  { id: 'magento', name: 'Magento / Adobe Commerce', desc: 'Sync catalog schemas and enterprise commerce metadata.' },
  { id: 'gsc', name: 'Google Search Console', desc: 'Import top organic queries to enrich AEO prompt discovery.' },
  { id: 'ga4', name: 'Google Analytics 4', desc: 'Attribute inbound AI traffic & conversions from LLMs.' },
  { id: 'cloudflare', name: 'Cloudflare Bot Analytics', desc: 'Monitor GPTBot, ClaudeBot & PerplexityBot crawl activity.' },
  { id: 'google_ads', name: 'Google Ads', desc: 'Compare paid CPC against organic AI search acquisition.' },
  { id: 'meta_ads', name: 'Meta Ads', desc: 'Track retargeting ROAS alongside AI referral funnel.' },
];

export default function IntegrationsPage() {
  const { isDark } = useTheme();
  const { activeProjectId } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [activePlatform, setActivePlatform] = useState<string | null>(null);
  const [siteUrl, setSiteUrl] = useState('');
  const [apiKey, setApiKey] = useState('');
  const [username, setUsername] = useState('');
  const [saving, setSaving] = useState(false);

  const intQuery = useQuery({
    queryKey: ['integrations_workspace'],
    queryFn: async () => {
      const res = await fetch('/api/integrations/workspace');
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const connected = intQuery.data?.integrations || [];

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activePlatform) return;
    setSaving(true);
    try {
      const res = await fetch('/api/integrations/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          platform: activePlatform,
          projectId: activeProjectId,
          credentials: {
            siteUrl: siteUrl || undefined,
            username: username || undefined,
            apiKey: apiKey || undefined,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Failed to save integration');
      await qc.invalidateQueries({ queryKey: ['integrations_workspace'] });
      toast.success(`${activePlatform.toUpperCase()} connected securely (credentials masked)`);
      setActivePlatform(null);
      setSiteUrl('');
      setApiKey('');
      setUsername('');
    } catch (err: any) {
      toast.error(err?.message || 'Save failed');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Secure Agency Integrations Hub"
        title="CMS, Analytics, Bot & Ad Platform Connections"
        subtitle="Connect WordPress, Shopify, Search Console, GA4, Cloudflare, and Ad accounts. Credentials are encrypted server-side and masked on all client reads."
        icon={Plug2}
      />

      <div className={`p-4 rounded-2xl border flex items-center gap-2.5 text-xs ${isDark ? 'bg-[#13151A] border-emerald-500/30 text-emerald-400' : 'bg-emerald-50 border-emerald-200 text-emerald-700'}`}>
        <ShieldCheck className="w-4 h-4 shrink-0" />
        <span>Zero-leakage security: tokens and app passwords are never returned to the browser after saving.</span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        {INTEGRATIONS.map((item) => {
          const existing = connected.find((c: any) => c.platform === item.id);
          return (
            <div
              key={item.id}
              className={`p-5 rounded-3xl border flex flex-col justify-between space-y-4 ${
                isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-sm'
              }`}
            >
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">{item.name}</span>
                  {existing && <CheckCircle2 className="w-4 h-4 text-emerald-400" />}
                </div>
                <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>{item.desc}</p>
                {existing?.credentials?.siteUrl && (
                  <div className="text-[10px] font-mono text-[#E5A956] truncate flex items-center gap-1">
                    <Globe className="w-3 h-3" /> {existing.credentials.siteUrl}
                  </div>
                )}
                {existing?.credentials?.apiKeyMasked && (
                  <div className="text-[10px] font-mono opacity-70">Key: {existing.credentials.apiKeyMasked}</div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <button
                  onClick={() => setActivePlatform(item.id)}
                  className="flex-1 py-2 rounded-xl luxury-btn-secondary text-xs font-bold"
                >
                  {existing ? 'Update' : 'Connect'}
                </button>
                {existing && (
                  <button
                    onClick={async () => {
                      await fetch(`/api/integrations/workspace?id=${encodeURIComponent(existing.id)}`, { method: 'DELETE' });
                      await qc.invalidateQueries({ queryKey: ['integrations_workspace'] });
                      toast.success('Integration disconnected');
                    }}
                    className="p-2 rounded-xl border border-rose-500/20 text-rose-400"
                    aria-label="Disconnect"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {activePlatform && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
          <form
            onSubmit={handleSave}
            className={`w-full max-w-md rounded-3xl border p-6 space-y-4 ${
              isDark ? 'bg-[#101216] border-[#C88339]/40' : 'bg-[#FDFBF7] border-[#E6DFD3]'
            }`}
          >
            <h3 className="text-lg font-extrabold">Connect {activePlatform.toUpperCase()}</h3>
            <div>
              <label className="text-[11px] font-mono font-bold uppercase block mb-1">Public Site / Store URL</label>
              <input
                type="url"
                value={siteUrl}
                onChange={(e) => setSiteUrl(e.target.value)}
                placeholder="https://clientbrand.com"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
                }`}
              />
            </div>
            <div>
              <label className="text-[11px] font-mono font-bold uppercase block mb-1">Username / Property ID (Optional)</label>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                placeholder="admin or GA4-123456"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
                }`}
              />
            </div>
            <div>
              <label className="text-[11px] font-mono font-bold uppercase block mb-1">API Key / App Password *</label>
              <input
                type="password"
                required
                value={apiKey}
                onChange={(e) => setApiKey(e.target.value)}
                placeholder="â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢â€¢"
                className={`w-full px-3.5 py-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
                }`}
              />
            </div>
            <div className="flex justify-end gap-2 pt-2">
              <button type="button" onClick={() => setActivePlatform(null)} className="px-4 py-2 rounded-xl border border-white/10 text-xs font-bold">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="px-5 py-2 rounded-xl luxury-btn-primary text-xs font-bold">
                {saving ? 'Saving...' : 'Save Securely'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
