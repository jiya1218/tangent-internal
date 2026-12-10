'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Image as ImageIcon, Sparkles, Loader2, Trash2, Download } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

const FORMATS = [
  { id: 'square', label: 'Square (1080Ã—1080)' },
  { id: 'landscape', label: 'Landscape (1200Ã—628)' },
  { id: 'portrait', label: 'Portrait (1080Ã—1350)' },
  { id: 'story', label: 'Story (1080Ã—1920)' },
  { id: 'banner', label: 'Banner (1920Ã—1080)' },
];

export default function MediaStudioPage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [prompt, setPrompt] = useState('');
  const [format, setFormat] = useState('square');
  const [generating, setGenerating] = useState(false);
  const [localAssets, setLocalAssets] = useState<any[]>([]);

  const brandName = activeProject?.brand_name || activeProject?.name || 'Workspace';
  const primaryColor = activeProject?.brand_colors?.[0] || '#C7A15A';

  const mediaQuery = useQuery({
    queryKey: ['media_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/media/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const assets = [...localAssets, ...(mediaQuery.data?.assets || [])];

  const handleGenerate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeProjectId) return toast.error('Select a client workspace first.');
    setGenerating(true);
    try {
      const res = await fetch('/api/media/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_visual',
          projectId: activeProjectId,
          brandName,
          primaryColor,
          format,
          prompt: prompt || `AI Search Leadership Campaign for ${brandName}`,
        }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || 'Generation failed');
      setLocalAssets((prev) => [data.asset, ...prev]);
      consumeLocalCredits(3);
      await qc.invalidateQueries({ queryKey: ['media_workspace', activeProjectId] });
      toast.success('Branded campaign visual & caption generated!');
      setPrompt('');
    } catch (err: any) {
      toast.error(err?.message || 'Generation failed');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Media Studio & Visual Library"
        title="Branded Creative Generator & Asset Library"
        subtitle={`Create multi-format campaign creatives styled with ${brandName}'s visual presets, paired with Claude captions and hashtags.`}
        icon={ImageIcon}
      />

      <form
        onSubmit={handleGenerate}
        className={`p-6 rounded-3xl border grid grid-cols-1 lg:grid-cols-12 gap-4 items-end ${
          isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'
        }`}
      >
        <div className="lg:col-span-6">
          <label className="text-[11px] font-mono font-bold uppercase block mb-1">Creative Brief / Visual Prompt</label>
          <input
            type="text"
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`e.g. Executive AI citation growth announcement for ${brandName}`}
            className={`w-full px-4 py-3 rounded-xl border text-xs ${
              isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
            }`}
          />
        </div>
        <div className="lg:col-span-3">
          <label className="text-[11px] font-mono font-bold uppercase block mb-1">Format</label>
          <select
            value={format}
            onChange={(e) => setFormat(e.target.value)}
            className={`w-full px-3 py-3 rounded-xl border text-xs ${
              isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
            }`}
          >
            {FORMATS.map((f) => (
              <option key={f.id} value={f.id}>{f.label}</option>
            ))}
          </select>
        </div>
        <div className="lg:col-span-3">
          <button
            type="submit"
            disabled={generating}
            className="w-full py-3 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-2"
          >
            {generating ? <Loader2 className="w-4 h-4 animate-spin" /> : <Sparkles className="w-4 h-4" />}
            <span>{generating ? 'Rendering...' : 'Generate Visual'}</span>
          </button>
        </div>
      </form>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {assets.map((a) => (
          <div
            key={a.id}
            className={`rounded-3xl border overflow-hidden flex flex-col justify-between ${
              isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-lg'
            }`}
          >
            <img src={a.image_url} alt={a.prompt || brandName} className="w-full h-56 object-cover bg-[#08090B]" />
            <div className="p-5 space-y-3">
              <span className="text-[10px] font-mono font-bold uppercase text-[#E5A956]">{a.format}</span>
              <p className="text-xs font-semibold line-clamp-2">{a.caption}</p>
              <div className="text-[11px] font-mono text-[#E5A956]">{a.hashtags}</div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <a href={a.image_url} download={`tangentcore-${a.format}.png`} className="text-xs font-bold flex items-center gap-1 text-[#E5A956]">
                  <Download className="w-3.5 h-3.5" /> Download
                </a>
                <button
                  onClick={async () => {
                    await fetch('/api/media/workspace', {
                      method: 'POST',
                      headers: { 'Content-Type': 'application/json' },
                      body: JSON.stringify({ action: 'delete_asset', projectId: activeProjectId, assetId: a.id }),
                    });
                    setLocalAssets((prev) => prev.filter((x) => x.id !== a.id));
                  }}
                  className="text-rose-400"
                >
                  <Trash2 className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
