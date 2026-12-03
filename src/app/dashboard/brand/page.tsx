'use client';

import React, { useState, useEffect } from 'react';
import { Fingerprint, Sparkles, Palette, Users, Save, Plus, X, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function BrandWorkspacePage() {
  const { isDark } = useTheme();
  const { activeProject, updateProject } = useAgencyWorkspace();

  const [brandName, setBrandName] = useState('');
  const [tagline, setTagline] = useState('');
  const [description, setDescription] = useState('');
  const [voice, setVoice] = useState('Executive & Authoritative');
  const [competitorInput, setCompetitorInput] = useState('');
  const [competitors, setCompetitors] = useState<string[]>([]);
  const [colors, setColors] = useState<string[]>(['#C7A15A', '#B87333', '#08090B']);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (activeProject) {
      setBrandName(activeProject.brand_name || activeProject.name || '');
      setTagline(activeProject.brand_tagline || '');
      setDescription(activeProject.brand_description || '');
      setVoice(activeProject.brand_voice || 'Executive & Authoritative');
      setCompetitors(activeProject.competitors || []);
      setColors(activeProject.brand_colors?.length ? activeProject.brand_colors : ['#C7A15A', '#B87333', '#08090B']);
    }
  }, [activeProject?.id]);

  const handleSave = async () => {
    if (!activeProject) return toast.error('Select a client workspace first.');
    setSaving(true);
    try {
      await updateProject(activeProject.id, {
        brand_name: brandName,
        brand_tagline: tagline,
        brand_description: description,
        brand_voice: voice,
        competitors,
        brand_colors: colors,
      });
      toast.success('Brand identity & competitors saved across all TangentCore modules!');
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Brand Identity & Competitor Hub"
        title="Client Brand Voice, Visual Presets & Rivals"
        subtitle="Configure your client’s brand profile once—automatically shared with AI Content Generation, Social Media Studio, Media Studio, and AEO Competitor Benchmarking."
        icon={Fingerprint}
        actions={
          <button
            onClick={handleSave}
            disabled={saving}
            className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-2"
          >
            <Save className="w-3.5 h-3.5" />
            <span>{saving ? 'Saving...' : 'Save Brand Profile'}</span>
          </button>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-7 p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
          <h3 className="text-lg font-bold">Core Brand Identity &amp; Voice</h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="text-[11px] font-mono font-bold uppercase block mb-1">Brand Name</label>
              <input
                type="text"
                value={brandName}
                onChange={(e) => setBrandName(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                }`}
              />
            </div>
            <div>
              <label className="text-[11px] font-mono font-bold uppercase block mb-1">Brand Voice Preset</label>
              <select
                value={voice}
                onChange={(e) => setVoice(e.target.value)}
                className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                }`}
              >
                <option>Executive &amp; Authoritative</option>
                <option>Consultative Executive</option>
                <option>Technical &amp; Developer-First</option>
                <option>Bold Demand-Gen</option>
                <option>Friendly Editorial</option>
              </select>
            </div>
          </div>

          <div>
            <label className="text-[11px] font-mono font-bold uppercase block mb-1">Positioning Tagline</label>
            <input
              type="text"
              value={tagline}
              onChange={(e) => setTagline(e.target.value)}
              placeholder="e.g. Enterprise AI Visibility & Revenue Platform"
              className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            />
          </div>

          <div>
            <label className="text-[11px] font-mono font-bold uppercase block mb-1">AI Knowledge Summary</label>
            <textarea
              rows={4}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className={`w-full p-4 rounded-xl border text-xs ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            />
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Palette className="w-4 h-4 text-[#E5A956]" />
              <span>Visual Palette Presets</span>
            </div>
            <div className="flex flex-wrap gap-3">
              {colors.map((c, idx) => (
                <div key={idx} className="flex items-center gap-2 px-3 py-2 rounded-xl border border-white/10">
                  <span className="w-5 h-5 rounded-md border border-white/20" style={{ backgroundColor: c }} />
                  <span className="text-xs font-mono">{c}</span>
                </div>
              ))}
            </div>
          </div>

          <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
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
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
                }`}
              />
              <button
                type="button"
                onClick={() => {
                  if (!competitorInput.trim()) return;
                  setCompetitors((prev) => Array.from(new Set([...prev, competitorInput.trim()])));
                  setCompetitorInput('');
                }}
                className="px-4 py-2 rounded-xl luxury-btn-secondary text-xs font-bold"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>

            <div className="flex flex-wrap gap-2">
              {competitors.map((comp) => (
                <span key={comp} className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono bg-[#E5A956]/15 text-[#C88339] border border-[#C88339]/30">
                  {comp}
                  <button onClick={() => setCompetitors((prev) => prev.filter((c) => c !== comp))}>
                    <X className="w-3 h-3" />
                  </button>
                </span>
              ))}
            </div>

            <div className="pt-2 text-[11px] opacity-75 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              <span>Synced with Content Studio, Social Media &amp; AEO Benchmarks</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
