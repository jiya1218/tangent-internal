import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON, generateBedrockBrandVisual } from '@/lib/bedrock-client';

const FORMAT_DIMENSIONS: Record<string, { width: number; height: number }> = {
  square: { width: 1024, height: 1024 },
  landscape: { width: 1280, height: 720 },
  portrait: { width: 896, height: 1152 },
  story: { width: 768, height: 1280 },
  banner: { width: 1280, height: 720 },
};

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  if (!projectId) return NextResponse.json({ assets: [] });

  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from('media_assets')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    return NextResponse.json({ assets: data || [] });
  } catch {
    return NextResponse.json({ assets: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`media_${auth.user.id}`, 15, 60_000);
  if (!rl.allowed) return NextResponse.json({ error: 'Rate limit reached' }, { status: 429 });

  try {
    const body = await req.json();
    const action = String(body.action || 'generate_visual');
    const projectId = String(body.projectId || '');
    const isDbProject = Boolean(projectId && !projectId.startsWith('tc_proj_'));

    if (isDbProject) {
      const ownership = await requireProjectOwnership(projectId, auth.user.id);
      if (ownership.errorResponse) return ownership.errorResponse;
    }

    const admin = createAdminClient();

    if (action === 'delete_asset') {
      const assetId = String(body.assetId || '');
      if (isDbProject && assetId) {
        await admin.from('media_assets').delete().eq('id', assetId).eq('project_id', projectId);
      }
      return NextResponse.json({ success: true });
    }

    const prompt = sanitizeText(body.prompt || 'AI Search Leadership Campaign Visual', 300);
    const brandName = sanitizeText(body.brandName || 'TangentCore Client', 80);
    const format = body.format in FORMAT_DIMENSIONS ? String(body.format) : 'square';
    const primaryColor = typeof body.primaryColor === 'string' ? body.primaryColor : '#C7A15A';
    const dims = FORMAT_DIMENSIONS[format];

    const [copyData, visualData] = await Promise.all([
      queryClaudeJSON<{ caption: string; hashtags: string }>(
        `Write a crisp social caption and 4 hashtags for "${brandName}" promoting a visual about "${prompt}".
        Return JSON: { "caption": "...", "hashtags": "#AISearch #GEO #DigitalGrowth #Marketing" }`,
        'You are a creative brand copywriter. Return strictly valid JSON.'
      ),
      generateBedrockBrandVisual({
        prompt,
        brandName,
        primaryColor,
        width: dims.width,
        height: dims.height,
      }),
    ]);

    const record = {
      project_id: projectId,
      user_id: auth.user.id,
      format,
      prompt,
      caption: copyData?.caption || `${brandName} — ${prompt}`,
      hashtags: copyData?.hashtags || '#AISearch #GEO #AgencyGrowth #BrandVisibility',
      image_url: visualData.url,
      created_at: new Date().toISOString(),
    };

    if (isDbProject) {
      const { data } = await admin.from('media_assets').insert(record).select().single();
      if (data) return NextResponse.json({ asset: data, provider: visualData.provider });
    }

    return NextResponse.json({
      asset: { id: `med_${Date.now()}`, ...record },
      provider: visualData.provider,
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Media generation failed' }, { status: 400 });
  }
}
