'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { MessageSquare, Sparkles, Calendar, Plus, Trash2, CheckCircle2, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

const PLATFORMS = ['linkedin', 'twitter', 'instagram', 'facebook', 'pinterest'] as const;

export default function SocialStudioPage() {
  const { isDark } = useTheme();
  const { activeProject, activeProjectId, consumeLocalCredits } = useAgencyWorkspace();
  const qc = useQueryClient();

  const [platform, setPlatform] = useState<(typeof PLATFORMS)[number]>('linkedin');
  const [topic, setTopic] = useState('');
  const [caption, setCaption] = useState('');
  const [hashtags, setHashtags] = useState<string[]>([]);
  const [scheduledAt, setScheduledAt] = useState('');
  const [handleInput, setHandleInput] = useState('');
  const [generating, setGenerating] = useState(false);
  const [localAccounts, setLocalAccounts] = useState<any[]>([]);
  const [localPosts, setLocalPosts] = useState<any[]>([]);

  const brandName = activeProject?.brand_name || activeProject?.name || 'Workspace';
  const voice = activeProject?.brand_voice || 'Executive & Authoritative';

  const socialQuery = useQuery({
    queryKey: ['social_workspace', activeProjectId],
    enabled: Boolean(activeProjectId),
    queryFn: async () => {
      const res = await fetch(`/api/social/workspace?projectId=${encodeURIComponent(activeProjectId || '')}`);
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const accounts = [...localAccounts, ...(socialQuery.data?.accounts || [])];
  const posts = [...localPosts, ...(socialQuery.data?.posts || [])];

  const handleGenerate = async () => {
    if (!activeProjectId) return toast.error('Select a client workspace first.');
    setGenerating(true);
    try {
      const res = await fetch('/api/social/workspace', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'generate_post',
          projectId: activeProjectId,
          platform,
          topic: topic || `How ${brandName} leads AI search visibility`,
          brandName,
          voice,
        }),
      });
      const data = await res.json();
      setCaption(data.caption || '');
      setHashtags(data.hashtags || []);
      consumeLocalCredits(1);
      toast.success('Social post drafted with Claude!');
    } finally {
      setGenerating(false);
    }
  };

  const handleSavePost = async (publishNow: boolean) => {
    if (!caption.trim() || !activeProjectId) return toast.error('Write or generate a caption first.');
    const res = await fetch('/api/social/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        action: 'create_post',
        projectId: activeProjectId,
        platform,
        caption,
        hashtags,
        scheduledAt: scheduledAt || null,
        publishNow,
      }),
    });
    const data = await res.json();
    if (res.ok && data.post) {
      setLocalPosts((prev) => [data.post, ...prev]);
      await qc.invalidateQueries({ queryKey: ['social_workspace', activeProjectId] });
      toast.success(publishNow ? 'Post published!' : scheduledAt ? 'Post scheduled!' : 'Saved to drafts');
      setCaption('');
      setTopic('');
    }
  };

  const handleConnect = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!handleInput.trim() || !activeProjectId) return;
    const res = await fetch('/api/social/workspace', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ action: 'connect_account', projectId: activeProjectId, platform, handle: handleInput }),
    });
    const data = await res.json();
    if (res.ok && data.account) {
      setLocalAccounts((prev) => [data.account, ...prev]);
      setHandleInput('');
      toast.success(`Connected ${platform} account`);
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Social Media Studio & Scheduler"
        title="Multi-Channel Social Composer & Calendar"
        subtitle={`Draft posts in ${brandName}'s voice across LinkedIn, X, Instagram, Facebook, and Pinterest and schedule your client content calendar.`}
        icon={MessageSquare}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <div className={`lg:col-span-7 p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
          <h3 className="text-lg font-bold">Claude Social Composer</h3>
          <div className="flex flex-wrap gap-2">
            {PLATFORMS.map((p) => (
              <button
                key={p}
                type="button"
                onClick={() => setPlatform(p)}
                className={`px-3.5 py-1.5 rounded-xl text-xs font-mono font-bold uppercase border ${
                  platform === p ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]' : 'border-white/10 opacity-75'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <div className="flex gap-2">
            <input
              type="text"
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="Campaign angle or topic..."
              className={`flex-1 px-4 py-2.5 rounded-xl border text-xs ${
                isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
              }`}
            />
            <button onClick={handleGenerate} disabled={generating} className="px-4 py-2.5 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center gap-1.5">
              {generating ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Sparkles className="w-3.5 h-3.5" />}
              <span>Generate</span>
            </button>
          </div>

          <textarea
            rows={6}
            value={caption}
            onChange={(e) => setCaption(e.target.value)}
            placeholder="Write or generate your post caption..."
            className={`w-full p-4 rounded-2xl border text-xs ${
              isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
            }`}
          />

          <div className="flex flex-wrap items-center justify-between gap-3">
            <input
              type="datetime-local"
              value={scheduledAt}
              onChange={(e) => setScheduledAt(e.target.value)}
              className={`px-3 py-2 rounded-xl border text-xs ${
                isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
              }`}
            />
            <div className="flex gap-2">
              <button onClick={() => handleSavePost(false)} className="px-4 py-2.5 rounded-xl luxury-btn-secondary text-xs font-bold">
                {scheduledAt ? 'Schedule Post' : 'Save Draft'}
              </button>
              <button onClick={() => handleSavePost(true)} className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold">
                Publish Now
              </button>
            </div>
          </div>
        </div>

        <div className="lg:col-span-5 space-y-6">
          <div className={`p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
            <h3 className="text-sm font-bold uppercase font-mono text-[#E5A956]">Connected Client Channels</h3>
            <form onSubmit={handleConnect} className="flex gap-2">
              <input
                type="text"
                value={handleInput}
                onChange={(e) => setHandleInput(e.target.value)}
                placeholder={`@${brandName.toLowerCase().replace(/\s+/g, '')}`}
                className={`flex-1 px-3 py-2 rounded-xl border text-xs ${
                  isDark ? 'bg-[#0C0E12] border-white/10 text-white' : 'bg-[#FAF7F1] border-[#E2DDD2]'
                }`}
              />
              <button type="submit" className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1">
                <Plus className="w-3.5 h-3.5" /> Connect
              </button>
            </form>
            <div className="space-y-2">
              {accounts.map((a) => (
                <div key={a.id} className="flex items-center justify-between text-xs p-2.5 rounded-xl border border-white/10">
                  <span className="font-mono uppercase font-bold">{a.platform} â€” {a.handle}</span>
                  <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
                </div>
              ))}
            </div>
          </div>

          <div className={`p-6 rounded-3xl border space-y-3 ${isDark ? 'bg-[#13151A] border-white/10' : 'bg-[#FDFBF7] border-[#E6DFD3]'}`}>
            <div className="flex items-center gap-2 text-sm font-bold">
              <Calendar className="w-4 h-4 text-[#E5A956]" />
              <span>Scheduled &amp; Recent Posts ({posts.length})</span>
            </div>
            <div className="space-y-2 max-h-64 overflow-y-auto">
              {posts.map((p) => (
                <div key={p.id} className="p-3 rounded-xl border border-white/10 flex items-start justify-between gap-2 text-xs">
                  <div>
                    <span className="text-[10px] font-mono font-bold uppercase text-[#E5A956]">{p.platform} â€¢ {p.status}</span>
                    <p className="line-clamp-2 mt-0.5">{p.caption}</p>
                  </div>
                  <button
                    onClick={async () => {
                      await fetch('/api/social/workspace', {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({ action: 'delete_post', projectId: activeProjectId, postId: p.id }),
                      });
                      setLocalPosts((prev) => prev.filter((x) => x.id !== p.id));
                    }}
                    className="text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
