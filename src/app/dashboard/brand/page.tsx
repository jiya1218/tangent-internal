'use client';

import React, { useState, useEffect } from 'react';
import {
  Palette, Users, Save, Plus, X, CheckCircle2,
  RefreshCw, Globe, ExternalLink, Tag, Building2, Sparkles, Loader2
} from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function BrandWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, createProject, updateProject } = useAgencyWorkspace();

  const [quickDomain, setQuickDomain] = useState('');
  const [brandName, setBrandName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [voice, setVoice] = useState('Executive & Authoritative');
  const [niche, setNiche] = useState('');
  const [businessModel, setBusinessModel] = useState('');
  const [marketRegion, setMarketRegion] = useState('');
  const [targetAudience, setTargetAudience] = useState('');
  const [logoUrl, setLogoUrl] = useState('');
  const [faviconUrl, setFaviconUrl] = useState('');
  const [ogImageUrl, setOgImageUrl] = useState('');
  const [competitorInput, setCompetitorInput] = useState('');
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>(['#C7A15A', '#B87333', '#17181C']);
  const [newColor, setNewColor] = useState('#C7A15A');
  const [logoBackdropDark, setLogoBackdropDark] = useState(false);
  const [saving, setSaving] = useState(false);
  const [syncing, setSyncing] = useState(false);

  useEffect(() => {
    if (activeProject) {
      const meta = activeProject.metadata || {};
      setQuickDomain(activeProject.domain || '');
      setBrandName(activeProject.brand_name || activeProject.name || '');
      setTagline(activeProject.brand_tagline || '');
      setDescription(activeProject.brand_description || '');
      setVoice(activeProject.brand_voice || 'Executive & Authoritative');
      setNiche(meta.niche || '');
      setBusinessModel(meta.businessModel || '');
      setMarketRegion(meta.marketRegion || '');
      setTargetAudience(meta.targetAudience || '');
      const fallbackFav = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(activeProject.domain)}&sz=128`;
      setFaviconUrl(activeProject.favicon_url || fallbackFav);
      setLogoUrl(activeProject.brand_logo_url || activeProject.favicon_url || fallbackFav);
      setOgImageUrl(activeProject.og_image_url || '');
      setCompetitors(activeProject.competitors || []);
      setColors(activeProject.brand_colors?.length ? activeProject.brand_colors : ['#C7A15A', '#B87333', '#17181C']);
    }
  }, [activeProject]);

  const handleSave = async () => {
    if (!activeProject) return toast.error('Enter a website domain below first to initialize a client brand.');
    setSaving(true);
    try {
      await updateProject(activeProject.id, {
        brand_name: brandName,
        brand_tagline: tagline,
        brand_description: description,
        brand_voice: voice,
        brand_logo_url: logoUrl,
        favicon_url: faviconUrl,
        og_image_url: ogImageUrl,
        competitors,
        brand_colors: colors,
        metadata: {
          ...(activeProject.metadata || {}),
          niche,
          businessModel,
          marketRegion,
          targetAudience,
        },
      });
      toast.success('Brand identity, assets & niche saved across your workspace!');
    } finally {
      setSaving(false);
    }
  };

  const handleExtractOrSync = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const target = quickDomain.trim() || activeProject?.domain || '';
    if (!target || !target.includes('.')) {
      return toast.error('Enter a valid website domain (e.g. kimirica.shop or stripe.com)');
    }

    setSyncing(true);
    try {
      if (activeProject && activeProject.domain === target.toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').split('/')[0]) {
        await updateProject(activeProject.id, {
          domain: activeProject.domain,
          refreshFromDomain: true,
        });
      } else {
        await createProject({ domain: target });
      }
      toast.success(`Extracted live logo, favicon, niche & brand profile for ${target}!`);
    } catch (err: any) {
      toast.error(err?.message || 'Failed to extract live website branding');
    } finally {
      setSyncing(false);
    }
  };

  const meta = activeProject?.metadata || {};
  const primaryOfferings: string[] = Array.isArray(meta.primaryOfferings) ? meta.primaryOfferings : [];
  const socialLinks: string[] = Array.isArray(meta.socialLinks) ? meta.socialLinks : [];

  const cardClass = isDark
    ? 'bg-[#13151A] border-white/[0.08]'
    : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]';
  const inputClass = isDark
    ? 'bg-[#0C0E12] border-white/10 text-[#F6F6F4] placeholder-[#6B7280] focus:border-[#E5A956]'
    : 'bg-[#FAF7F1] border-[#E2DDD2] text-[#17181C] placeholder-[#8C8A84] focus:border-[#B9732F] focus:bg-[#FDFBF7]';

  return (
    <div className="space-y-5 max-w-[1400px] mx-auto">
      <WorkspaceHeader
        badge="Brand Identity & Website Intelligence"
        title="Website Branding, Niche Profile & Rivals"
        subtitle="Automatically extract any website’s real logo, favicon, OpenGraph card, industry niche, and positioning across all tools."
        icon={Palette}
        actions={
          <button
            type="button"
            onClick={handleSave}
            disabled={saving || !activeProject}
            className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Brand Profile'}</span>
          </button>
        }
      />

      {/* Quick Extract / Switch Website Bar (prevents "No project selected" dead-end) */}
      <form
        onSubmit={handleExtractOrSync}
        className={`p-4 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-3 ${cardClass}`}
      >
        <div className="relative flex-1">
          <Globe className="w-4 h-4 text-[#B9732F] absolute left-3.5 top-2.5" />
          <input
            type="text"
            value={quickDomain}
            onChange={(e) => setQuickDomain(e.target.value)}
            placeholder="Enter website domain to extract live branding (e.g. kimirica.shop, stripe.com)"
            className={`w-full pl-10 pr-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
          />
        </div>
        <button
          type="submit"
          disabled={syncing}
          className="px-4 py-2 rounded-xl luxury-btn-secondary text-xs font-semibold flex items-center justify-center gap-1.5 shrink-0 disabled:opacity-50"
        >
          {syncing ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : activeProject ? <RefreshCw className="w-3.5 h-3.5" /> : <Sparkles className="w-3.5 h-3.5 text-[#E5A956]" />}
          <span>{syncing ? 'Extracting Site...' : activeProject ? 'Sync / Switch Website' : 'Extract Live Branding'}</span>
        </button>
      </form>

      {/* Row 1: Visual Assets + Website Niche & Profile Details */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        {/* Extracted Visual Assets */}
        <div className={`lg:col-span-5 p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold">Real Logo, Favicon &amp; OG Card</h3>
            <button
              type="button"
              onClick={() => setLogoBackdropDark(!logoBackdropDark)}
              className={`px-2.5 py-1 rounded-lg border text-[11px] font-medium ${inputClass}`}
            >
              {logoBackdropDark ? 'Dark BG' : 'Light BG'}
            </button>
          </div>

          <div
            className={`p-5 rounded-xl border flex items-center justify-center min-h-[116px] ${
              logoBackdropDark ? 'bg-[#0C0E12] border-white/10' : 'bg-[#F4EFE6]/70 border-[#E2DDD2]'
            }`}
          >
            {logoUrl ? (
              <img
                src={logoUrl}
                alt={`${brandName || 'Brand'} Logo`}
                className="max-h-20 max-w-full object-contain"
                onError={(e: any) => {
                  if (faviconUrl && e.target.src !== faviconUrl) {
                    e.target.src = faviconUrl;
                  }
                }}
              />
            ) : (
              <span className="text-xs opacity-60">Enter a website above to extract its official logo</span>
            )}
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className={`p-3 rounded-xl border space-y-1.5 ${inputClass}`}>
              <span className="text-[10px] font-semibold uppercase tracking-wide opacity-65 block">Site Favicon</span>
              <div className="flex items-center gap-2">
                {faviconUrl ? (
                  <img
                    src={faviconUrl}
                    alt="Favicon"
                    className="w-7 h-7 rounded-md bg-white p-0.5 border border-slate-200 object-contain shrink-0"
                  />
                ) : (
                  <span className="w-7 h-7 rounded-md border border-dashed border-slate-300 inline-block" />
                )}
                {faviconUrl && (
                    <a
                    href={faviconUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-[#B9732F] dark:text-[#E5A956] hover:underline truncate flex items-center gap-1"
                  >
                    <span className="truncate">Icon Link</span>
                    <ExternalLink className="w-3 h-3 shrink-0" />
                  </a>
                )}
              </div>
            </div>

            <div className={`p-3 rounded-xl border space-y-1.5 ${inputClass}`}>
              <span className="text-[10px] font-semibold uppercase tracking-wide opacity-65 block">Active Website</span>
              <div className="flex items-center gap-1.5 text-xs font-semibold">
                <Globe className="w-3.5 h-3.5 text-[#C88339] shrink-0" />
                <span className="truncate">{activeProject?.domain || 'Ready to extract'}</span>
              </div>
            </div>
          </div>

          <div>
            <label className="text-[10px] font-semibold uppercase tracking-wide block mb-1 opacity-70">Logo URL</label>
            <input
              type="text"
              value={logoUrl}
              onChange={(e) => setLogoUrl(e.target.value)}
              placeholder="https://domain.com/logo.svg"
              className={`w-full px-3 py-2 rounded-xl border text-xs font-mono focus:outline-none ${inputClass}`}
            />
          </div>

          {ogImageUrl && (
            <div className={`p-3 rounded-xl border space-y-2 ${inputClass}`}>
              <span className="text-[10px] font-semibold uppercase tracking-wide opacity-65 block">Social OG Card Preview</span>
              <img
                src={ogImageUrl}
                alt="OG Social Preview"
                className="w-full max-h-32 object-cover rounded-lg border border-slate-200 dark:border-white/10"
                onError={(e: any) => { e.target.style.display = 'none'; }}
              />
            </div>
          )}
        </div>

        {/* Website Niche & Business Intelligence Details */}
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="text-sm font-bold flex items-center gap-2">
              <Building2 className="w-4 h-4 text-[#E5A956]" />
              <span>Website Niche &amp; Market Profile</span>
            </h3>
            {niche && (
              <span className={`px-2.5 py-0.5 rounded-full text-[11px] font-semibold border ${
                isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
              }`}>
                {niche}
              </span>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Website Niche</label>
              <input
                type="text"
                value={niche}
                onChange={(e) => setNiche(e.target.value)}
                placeholder="e.g. Skincare D2C"
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Business Model</label>
              <input
                type="text"
                value={businessModel}
                onChange={(e) => setBusinessModel(e.target.value)}
                placeholder="e.g. E-Commerce"
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Market / Region</label>
              <input
                type="text"
                value={marketRegion}
                onChange={(e) => setMarketRegion(e.target.value)}
                placeholder="e.g. India / Global"
                className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Target Audience</label>
            <input
              type="text"
              value={targetAudience}
              onChange={(e) => setTargetAudience(e.target.value)}
              placeholder="Primary customers and buyer personas..."
              className={`w-full px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
            />
          </div>

          {primaryOfferings.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide opacity-75 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5 text-[#E5A956]" /> Core Offerings Extracted from Site
              </span>
              <div className="flex flex-wrap gap-2">
                {primaryOfferings.map((item, idx) => (
                  <span key={idx} className={`px-2.5 py-1 rounded-lg border text-xs font-medium ${inputClass}`}>
                    {item}
                  </span>
                ))}
              </div>
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="space-y-1.5">
              <span className="text-[11px] font-semibold uppercase tracking-wide opacity-75 block">
                Official Social Channels (sameAs)
              </span>
              <div className="flex flex-wrap gap-2">
                {socialLinks.map((soc, idx) => (
                  <a
                    key={idx}
                    href={soc}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`px-2.5 py-1 rounded-lg border text-xs font-mono text-[#B9732F] dark:text-[#E5A956] hover:underline inline-flex items-center gap-1.5 ${inputClass}`}
                  >
                    <span>{soc.replace(/^https?:\/\/(www\.)?/, '').split('/')[0]}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Row 2: Core Identity + Colors & Competitors */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
        <div className={`lg:col-span-7 p-5 rounded-2xl border space-y-4 ${cardClass}`}>
          <h3 className="text-sm font-bold">Core Brand Identity &amp; Voice</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
            </div>
            <div>
              <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Brand Voice Preset</label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              >
                <option>Executive &amp; Authoritative</option>
                <option>Consultative Executive</option>
                <option>Technical &amp; Developer-First</option>
                <option>Bold Demand-Gen</option>
                <option>Friendly Editorial</option>
                <option>Luxury &amp; Sensory Editorial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Positioning Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Luxury Vegan Bath & Self-Care Crafted in India"
              className={`w-full px-3.5 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
            />
          </div>

          <div>
            <label className="text-[11px] font-semibold uppercase tracking-wide block mb-1 opacity-75">Website Overview / AI Knowledge Summary</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full p-3.5 rounded-xl border text-xs leading-relaxed focus:outline-none ${inputClass}`}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-5">
          <div className={`p-5 rounded-2xl border space-y-3.5 ${cardClass}`}>
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2 text-sm font-bold">
                <Palette className="w-4 h-4 text-[#E5A956]" />
                <span>Extracted Visual Palette</span>
              </div>
              <div className="flex items-center gap-1.5">
                <input
                  type="color"
                  value={newColor}
                  onChange={(e) => setNewColor(e.target.value.toUpperCase())}
                  className="w-7 h-7 rounded-md cursor-pointer bg-transparent border-0"
                  title="Pick color"
                />
                <button
                  type="button"
                  onClick={() => {
                    if (!colors.includes(newColor) && colors.length < 6) {
                      setColors((prev) => [...prev, newColor]);
                    }
                  }}
                  className="px-2.5 py-1 rounded-lg luxury-btn-secondary text-[11px] font-semibold"
                >
                  + Add
                </button>
              </div>
            </div>

            <div className="flex flex-wrap gap-2">
              {colors.map((c, idx) => (
                <div key={idx} className={`flex items-center gap-2 px-2.5 py-1.5 rounded-xl border ${inputClass}`}>
                  <span className="w-4 h-4 rounded-xs border border-black/15" style={{ backgroundColor: c }} />
                  <span className="text-xs font-mono">{c}</span>
                  <button
                    type="button"
                    onClick={() => setColors((prev) => prev.filter((_, i) => i !== idx))}
                    className="opacity-55 hover:opacity-100 hover:text-rose-500"
                  >
                    <X className="w-3 h-3" />
                  </button>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-5 rounded-2xl border space-y-3.5 ${cardClass}`}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Users className="w-4 h-4 text-[#E5A956]" />
              <span>Tracked Client Competitors</span>
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                value={competitorInput}
                onChange={(e) => setCompetitorInput(e.target.value)}
                placeholder="competitor.com"
                className={`flex-1 px-3 py-2 rounded-xl border text-xs focus:outline-none ${inputClass}`}
              />
              <button
                type="button"
                onClick={() => {
                  const val = competitorInput.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/.*$/, '');
                  if (!val) return;
                  setCompetitors((prev) => Array.from(new Set([...prev, val])));
                  setCompetitorInput('');
                }}
                className="px-3.5 py-2 rounded-xl luxury-btn-secondary text-xs font-semibold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {competitors.map((comp) => (
                <span key={comp} className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-mono border ${
                  isDark ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25' : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
                }`}>
                  <img
                    src={`https://www.google.com/s2/favicons?domain=${comp}&sz=64`}
                    alt=""
                    className="w-3.5 h-3.5 rounded-xs object-contain"
                    onError={(e: any) => { e.target.style.display = 'none'; }}
                  />
                  {comp}
                  <button type="button" onClick={() => setCompetitors((prev) => prev.filter((c) => c !== comp))}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="pt-1 text-[11px] opacity-75 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-500" />
              <span>Synced with Content Studio, Social Media &amp; AEO Benchmarks</span>
            </div>
          </div>
        </div>
      </div>

      {/* Row 3: Real Competitor Snapshot Table */}
      <div className={`p-5 rounded-2xl border space-y-3 overflow-x-auto ${cardClass}`}>
        <div className="flex items-center justify-between gap-2">
          <div>
            <h3 className="text-sm font-bold">Competitor Snapshot ({competitors.length} Rivals)</h3>
            <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
              Extracted direct competitors benchmarks and positioning for {brandName || activeProject?.domain || 'your site'}.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleExtractOrSync()}
            disabled={syncing || !activeProject}
            className="px-3 py-1.5 rounded-xl luxury-btn-secondary text-xs font-semibold flex items-center gap-1.5 disabled:opacity-50"
          >
            <RefreshCw className={`w-3.5 h-3.5 ${syncing ? 'animate-spin' : ''}`} />
            <span>Rescan Market</span>
          </button>
        </div>

        {competitors.length === 0 ? (
          <div className={`p-5 rounded-xl border text-center text-xs ${inputClass}`}>
            No competitors extracted yet. Click &ldquo;Rescan Market&rdquo; above to discover real industry competitors.
          </div>
        ) : (
          <table className="w-full text-left text-xs">
            <thead>
              <tr className={`border-b text-[10px] font-semibold uppercase ${isDark ? 'border-white/10' : 'border-[#E6DFD3]'}`}>
                <th className="py-2 pr-4">Competitor &amp; Website</th>
                <th className="py-2 pr-4">Positioning</th>
                <th className="py-2">Key Strength</th>
              </tr>
            </thead>
            <tbody>
              {competitors.map((comp) => {
                const prof = Array.isArray(meta.competitorProfiles)
                  ? meta.competitorProfiles.find((cp: any) => cp.domain === comp)
                  : null;
                return (
                  <tr key={comp} className={`border-b ${isDark ? 'border-white/5' : 'border-[#EFE9DC]'}`}>
                    <td className="py-2.5 pr-4 whitespace-nowrap">
                      <a href={`https://${comp}`} target="_blank" rel="noopener noreferrer" className="flex items-center gap-2 font-semibold hover:underline">
                        <img
                          src={`https://www.google.com/s2/favicons?domain=${comp}&sz=64`}
                          alt=""
                          className="w-4 h-4 rounded-xs object-contain"
                          onError={(e: any) => { e.target.style.display = 'none'; }}
                        />
                        <span>{prof?.name || comp}</span>
                        <span className="text-[11px] font-mono opacity-60">({comp})</span>
                        <ExternalLink className="w-3 h-3 opacity-45" />
                      </a>
                    </td>
                    <td className="py-2.5 pr-4 opacity-85">{prof?.positioning || `Competes directly in ${niche || 'this category'}`}</td>
                    <td className="py-2.5 opacity-80">{prof?.keyStrength || 'Established search & category footprint'}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        )}
      </div>
    </div>
  );
}
