'use client';

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Globe, Search, BarChart3, Shield, Users, ArrowRight, ArrowLeft,
  CheckCircle2, Sparkles, X, Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';

interface ClientOnboardingWizardProps {
  isOpen: boolean;
  onClose: () => void;
  isDark: boolean;
  onCreated?: (domain: string) => void;
}

const STEPS = [
  { id: 'domain', label: 'Client Domain', icon: Globe },
  { id: 'gsc', label: 'Search Console', icon: Search },
  { id: 'ga4', label: 'GA4 Analytics', icon: BarChart3 },
  { id: 'cloudflare', label: 'Cloudflare Bot', icon: Shield },
  { id: 'competitors', label: 'Competitors', icon: Users },
];

export function ClientOnboardingWizard({ isOpen, onClose, isDark, onCreated }: ClientOnboardingWizardProps) {
  const { createProject } = useAgencyWorkspace();
  const [step, setStep] = useState(0);
  const [domain, setDomain] = useState('');
  const [brandName, setBrandName] = useState('');
  const [gscConnected, setGscConnected] = useState(false);
  const [ga4Connected, setGa4Connected] = useState(false);
  const [cloudflareToken, setCloudflareToken] = useState('');
  const [competitor1, setCompetitor1] = useState('');
  const [competitor2, setCompetitor2] = useState('');
  const [competitor3, setCompetitor3] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!isOpen) return null;

  const handleFinish = async () => {
    if (!domain.trim()) {
      toast.error('Please enter a client domain');
      setStep(0);
      return;
    }

    setSubmitting(true);
    try {
      const competitors = [competitor1, competitor2, competitor3].map((s) => s.trim()).filter(Boolean);
      const created = await createProject({
        domain: domain.trim(),
        name: brandName.trim() || undefined,
        competitors,
        gscConnected,
        ga4Connected,
        cloudflareConnected: Boolean(cloudflareToken.trim()),
      });
      toast.success(`Client workspace "${created.brand_name || created.domain}" initialized with Claude AI!`);
      onCreated?.(created.domain);
      setStep(0);
      setDomain('');
      setBrandName('');
      setCompetitor1('');
      setCompetitor2('');
      setCompetitor3('');
      onClose();
    } catch (err: any) {
      toast.error(err?.message || 'Failed to create workspace');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md">
      <motion.div
        initial={{ opacity: 0, scale: 0.96, y: 14 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.96 }}
        className={`relative w-full max-w-2xl rounded-3xl border overflow-hidden shadow-2xl ${
          isDark ? 'bg-[#101216] border-[#C88339]/30 text-[#F6F6F4]' : 'bg-white border-[#E4E5E9] text-[#181818]'
        }`}
      >
        <div className="h-1.5 bg-gradient-to-r from-[#B87333] via-[#C7A15A] to-[#F5E8C7]" />

        <div className="p-6 sm:p-8 space-y-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider bg-[#E5A956]/15 text-[#C88339] border border-[#C88339]/30">
                <Sparkles className="w-3 h-3" />
                5-Step Client Onboarding
              </span>
              <h2 className="text-2xl font-extrabold mt-2">Add Agency Client Workspace</h2>
            </div>
            <button
              onClick={onClose}
              className={`p-2 rounded-xl border transition-colors ${
                isDark ? 'border-white/10 hover:bg-white/10 text-[#9CA3AF]' : 'border-[#E4E5E9] hover:bg-[#F7F7F9]'
              }`}
              aria-label="Close wizard"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Stepper Bar */}
          <div className="grid grid-cols-5 gap-2">
            {STEPS.map((s, idx) => {
              const Icon = s.icon;
              const active = idx === step;
              const done = idx < step;
              return (
                <button
                  key={s.id}
                  type="button"
                  onClick={() => idx <= step && setStep(idx)}
                  className={`p-2.5 rounded-2xl border text-left transition-all ${
                    active
                      ? 'border-[#C88339] bg-[#E5A956]/15 text-[#C88339]'
                      : done
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-400'
                      : isDark
                      ? 'border-white/10 bg-[#121419] text-[#9CA3AF]/60'
                      : 'border-[#E4E5E9] bg-[#F7F7F9] text-[#52565E]'
                  }`}
                >
                  <div className="flex items-center justify-between mb-1">
                    <Icon className="w-3.5 h-3.5" />
                    <span className="text-[10px] font-mono font-bold">0{idx + 1}</span>
                  </div>
                  <span className="text-[10px] font-bold block truncate">{s.label}</span>
                </button>
              );
            })}
          </div>

          {/* Step Body */}
          <AnimatePresence mode="wait">
            <motion.div
              key={step}
              initial={{ opacity: 0, x: 12 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -12 }}
              transition={{ duration: 0.2 }}
              className={`p-6 rounded-2xl border space-y-4 ${
                isDark ? 'bg-[#121419] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            >
              {step === 0 && (
                <>
                  <h3 className="text-lg font-bold">Step 1/5 — Client Website &amp; Brand</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    Enter your client or prospect domain. TangentCore AI will extract their logo, niche, brand profile, and target keywords automatically.
                  </p>
                  <div className="space-y-3">
                    <div>
                      <label className="text-[11px] font-mono font-bold uppercase block mb-1">Client Domain *</label>
                      <input
                        type="text"
                        value={domain}
                        onChange={(e) => setDomain(e.target.value)}
                        placeholder="e.g. acmecloud.io"
                        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#C88339] ${
                          isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-white border-[#E4E5E9]'
                        }`}
                      />
                    </div>
                    <div>
                      <label className="text-[11px] font-mono font-bold uppercase block mb-1">Brand / Client Name (Optional)</label>
                      <input
                        type="text"
                        value={brandName}
                        onChange={(e) => setBrandName(e.target.value)}
                        placeholder="e.g. Acme Cloud"
                        className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#C88339] ${
                          isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-white border-[#E4E5E9]'
                        }`}
                      />
                    </div>
                  </div>
                </>
              )}

              {step === 1 && (
                <>
                  <h3 className="text-lg font-bold">Step 2/5 — Google Search Console (Optional)</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    Sync organic query impressions and top search phrases to enrich AI prompt discovery. You can also connect this later inside Integrations.
                  </p>
                  <button
                    type="button"
                    onClick={() => setGscConnected(!gscConnected)}
                    className={`w-full py-3.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      gscConnected
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : 'luxury-btn-secondary'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{gscConnected ? 'Search Console Sync Queued' : 'Mark Search Console Ready (Configure in Integrations)'}</span>
                  </button>
                </>
              )}

              {step === 2 && (
                <>
                  <h3 className="text-lg font-bold">Step 3/5 — Google Analytics 4 AI Referrals (Optional)</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    Attribute client sessions and conversions coming from ChatGPT, Perplexity, Claude, and Gemini referrals.
                  </p>
                  <button
                    type="button"
                    onClick={() => setGa4Connected(!ga4Connected)}
                    className={`w-full py-3.5 px-4 rounded-xl border font-bold text-xs flex items-center justify-center gap-2 transition-all ${
                      ga4Connected
                        ? 'bg-emerald-500/15 border-emerald-500/40 text-emerald-400'
                        : 'luxury-btn-secondary'
                    }`}
                  >
                    <CheckCircle2 className="w-4 h-4" />
                    <span>{ga4Connected ? 'GA4 Referral Attribution Enabled' : 'Enable GA4 Referral Attribution'}</span>
                  </button>
                </>
              )}

              {step === 3 && (
                <>
                  <h3 className="text-lg font-bold">Step 4/5 — Cloudflare AI Bot Analytics (Optional)</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    Optionally link Cloudflare Zone ID/token inside Integrations to monitor GPTBot, ClaudeBot, and PerplexityBot crawl hits.
                  </p>
                  <input
                    type="text"
                    value={cloudflareToken}
                    onChange={(e) => setCloudflareToken(e.target.value)}
                    placeholder="Optional Cloudflare Zone Tag (or skip for now)"
                    className={`w-full px-4 py-3 rounded-xl border text-sm focus:outline-none focus:border-[#C88339] ${
                      isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-white border-[#E4E5E9]'
                    }`}
                  />
                </>
              )}

              {step === 4 && (
                <>
                  <h3 className="text-lg font-bold">Step 5/5 — Client Competitors (Optional)</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
                    Add up to 3 rival domains to benchmark AI Citation Share of Voice, or leave blank and let Claude auto-discover them.
                  </p>
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                    {[
                      [competitor1, setCompetitor1, 'competitor1.com'],
                      [competitor2, setCompetitor2, 'competitor2.com'],
                      [competitor3, setCompetitor3, 'competitor3.com'],
                    ].map(([val, setter, ph], idx) => (
                      <input
                        key={idx}
                        type="text"
                        value={val as string}
                        onChange={(e) => (setter as (v: string) => void)(e.target.value)}
                        placeholder={ph as string}
                        className={`w-full px-3.5 py-2.5 rounded-xl border text-xs focus:outline-none focus:border-[#C88339] ${
                          isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-white border-[#E4E5E9]'
                        }`}
                      />
                    ))}
                  </div>
                </>
              )}
            </motion.div>
          </AnimatePresence>

          {/* Footer Navigation */}
          <div className="flex items-center justify-between pt-2">
            <button
              type="button"
              onClick={() => (step > 0 ? setStep(step - 1) : onClose())}
              className={`px-5 py-2.5 rounded-xl border text-xs font-bold flex items-center gap-1.5 ${
                isDark ? 'border-white/10 text-[#9CA3AF] hover:text-white' : 'border-[#E4E5E9] text-[#52565E]'
              }`}
            >
              <ArrowLeft className="w-3.5 h-3.5" />
              <span>{step === 0 ? 'Cancel' : 'Back'}</span>
            </button>

            {step < STEPS.length - 1 ? (
              <button
                type="button"
                onClick={() => {
                  if (step === 0 && !domain.trim()) {
                    toast.error('Please enter a client domain first');
                    return;
                  }
                  setStep(step + 1);
                }}
                className="px-6 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-2"
              >
                <span>{step === 0 ? 'Continue' : 'Next / Skip'}</span>
                <ArrowRight className="w-3.5 h-3.5" />
              </button>
            ) : (
              <button
                type="button"
                disabled={submitting}
                onClick={handleFinish}
                className="px-6 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-2 disabled:opacity-60"
              >
                {submitting ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
                <span>{submitting ? 'Creating Workspace...' : 'Create Client Workspace'}</span>
              </button>
            )}
          </div>
        </div>
      </motion.div>
    </div>
  );
}
