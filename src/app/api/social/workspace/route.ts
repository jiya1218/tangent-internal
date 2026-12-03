import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON } from '@/lib/bedrock-client';

const ALLOWED_PLATFORMS = new Set(['linkedin', 'twitter', 'instagram', 'facebook', 'pinterest']);

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  if (!projectId) return NextResponse.json({ accounts: [], posts: [] });

  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const admin = createAdminClient();
    const [accRes, postsRes] = await Promise.all([
      admin
        .from('social_accounts')
        .select('id, project_id, platform, handle, connection_status, last_publish_at, last_publish_status, created_at')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false }),
      admin
        .from('social_posts')
        .select('*')
        .eq('project_id', projectId)
        .order('created_at', { ascending: false }),
    ]);

    return NextResponse.json({
      accounts: accRes.data || [],
      posts: postsRes.data || [],
    });
  } catch {
    return NextResponse.json({ accounts: [], posts: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`social_${auth.user.id}`, 30, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: 'Rate limit reached' }, { status: 429 });

  try {
    const body = await req.json();
    const action = String(body.action || '');
    const projectId = String(body.projectId || '');
    const isDbProject = Boolean(projectId && !projectId.startsWith('tc_proj_'));

    if (isDbProject) {
      const ownership = await requireProjectOwnership(projectId, auth.user.id);
      if (ownership.errorResponse) return ownership.errorResponse;
    }

    const admin = createAdminClient();

    if (action === 'connect_account') {
      const platform = String(body.platform || '').toLowerCase();
      const handle = sanitizeText(body.handle, 80);
      if (!ALLOWED_PLATFORMS.has(platform) || !handle) {
        return NextResponse.json({ error: 'Valid platform and handle are required' }, { status: 400 });
      }

      const row = {
        project_id: projectId,
        platform,
        handle,
        connection_status: 'connected',
        created_at: new Date().toISOString(),
      };
      if (isDbProject) {
        const { data } = await admin
          .from('social_accounts')
          .insert(row)
          .select('id, project_id, platform, handle, connection_status, created_at')
          .single();
        if (data) return NextResponse.json({ account: data });
      }
      return NextResponse.json({ account: { id: `soc_acc_${Date.now()}`, ...row } });
    }

    if (action === 'generate_post') {
      const platform = String(body.platform || 'linkedin').toLowerCase();
      const topic = sanitizeText(body.topic || 'AI search visibility & lead growth', 200);
      const brandName = sanitizeText(body.brandName || 'Client Brand', 80);
      const voice = sanitizeText(body.voice || 'Executive & Authoritative', 80);

      const generated = await queryClaudeJSON<{ caption: string; hashtags: string[] }>(
        `Write an engaging ${platform} post for "${brandName}" in a "${voice}" tone about: "${topic}".
        Return JSON: { "caption": "...", "hashtags": ["#DigitalGrowth", "#AISearch", "#GEO"] }`,
        'You are a social media growth strategist. Return strictly valid JSON.'
      );

      return NextResponse.json({
        caption:
          generated?.caption ||
          `Modern buyers now ask ChatGPT & Perplexity before talking to sales.\n\nHere is how ${brandName} turns ${topic} into qualified inbound pipeline in 2026.`,
        hashtags: generated?.hashtags || ['#DigitalGrowth', '#AISearch', '#GEO', '#LeadGen'],
      });
    }

    if (action === 'create_post') {
      const platform = String(body.platform || 'linkedin').toLowerCase();
      if (!ALLOWED_PLATFORMS.has(platform)) {
        return NextResponse.json({ error: 'Invalid social platform' }, { status: 400 });
      }
      const caption = sanitizeText(body.caption, 2800);
      if (!caption) return NextResponse.json({ error: 'Caption is required' }, { status: 400 });

      const status = body.scheduledAt ? 'scheduled' : body.publishNow ? 'published' : 'draft';
      const row = {
        project_id: projectId,
        platform,
        caption,
        hashtags: Array.isArray(body.hashtags) ? body.hashtags.slice(0, 15).map((h: unknown) => sanitizeText(h, 40)) : [],
        status,
        scheduled_at: body.scheduledAt ? String(body.scheduledAt) : null,
        published_at: status === 'published' ? new Date().toISOString() : null,
        created_at: new Date().toISOString(),
      };

      if (isDbProject) {
        const { data } = await admin.from('social_posts').insert(row).select().single();
        if (data) return NextResponse.json({ post: data });
      }
      return NextResponse.json({ post: { id: `post_${Date.now()}`, ...row } });
    }

    if (action === 'delete_post') {
      const postId = String(body.postId || '');
      if (isDbProject && postId) {
        await admin.from('social_posts').delete().eq('id', postId).eq('project_id', projectId);
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unsupported social action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Social request failed' }, { status: 400 });
  }
}
