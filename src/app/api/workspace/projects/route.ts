import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { normalizeCleanDomain, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON } from '@/lib/bedrock-client';
import { PLAN_LIMITS, type PlanTier } from '@/types/workspace';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const admin = createAdminClient();
  let projects: any[] = [];
  let plan: PlanTier = 'growth';
  let credits = {
    total_credits: 1500,
    used_credits: 0,
    locked_credits: 0,
    remaining_credits: 1500,
  };

  try {
    const { data: projRows } = await admin
      .from('projects')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });

    if (Array.isArray(projRows)) {
      projects = projRows;
    }

    const { data: subRow } = await admin
      .from('user_subscriptions')
      .select('plan')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (subRow?.plan && subRow.plan in PLAN_LIMITS) {
      plan = subRow.plan as PlanTier;
    }

    const { data: creditRow } = await admin
      .from('workspace_credits')
      .select('*')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    if (creditRow) {
      const remaining = Math.max(
        0,
        (creditRow.total_credits || 0) - (creditRow.used_credits || 0) - (creditRow.locked_credits || 0)
      );
      credits = {
        total_credits: creditRow.total_credits,
        used_credits: creditRow.used_credits,
        locked_credits: creditRow.locked_credits,
        remaining_credits: remaining,
      };
    }
  } catch (err) {
    console.warn('[Workspace Projects GET] DB fallback:', err);
  }

  return NextResponse.json({
    projects,
    plan,
    planLimits: PLAN_LIMITS[plan],
    credits,
  });
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`create_proj_${auth.user.id}`, 15, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit reached. Please wait a minute.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const cleanDomain = normalizeCleanDomain(body.domain || '');
    const customName = sanitizeText(body.name || body.brandName || '', 80);
    const competitors = Array.isArray(body.competitors)
      ? body.competitors
          .map((c: unknown) => {
            try {
              return normalizeCleanDomain(String(c));
            } catch {
              return '';
            }
          })
          .filter(Boolean)
          .slice(0, 5)
      : [];

    const fallbackName = cleanDomain.split('.')[0].replace(/-/g, ' ').replace(/\b\w/g, (m) => m.toUpperCase());
    const brandName = customName || fallbackName;

    // Enrich brand profile via Bedrock Claude
    const aiProfile = await queryClaudeJSON<{
      brandTagline: string;
      brandDescription: string;
      brandVoice: string;
      keywords: string[];
      competitors: string[];
    }>(
      `Analyze the commercial domain "${cleanDomain}" (brand: "${brandName}"). Return JSON with keys:
      "brandTagline" (concise 1-line positioning),
      "brandDescription" (2-sentence summary),
      "brandVoice" (e.g. "Executive & Authoritative", "Consultative Technical", "Bold Growth"),
      "keywords" (array of 5 high-intent target keywords),
      "competitors" (array of 3 realistic competitor domains).`,
      'You are an agency brand strategist. Return strictly valid JSON only.'
    );

    const faviconUrl = `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cleanDomain)}&sz=128`;
    const mergedCompetitors = competitors.length > 0 ? competitors : (aiProfile?.competitors || []).slice(0, 3);

    const newProjectPayload = {
      user_id: auth.user.id,
      domain: cleanDomain,
      name: brandName,
      brand_name: brandName,
      brand_tagline: aiProfile?.brandTagline || `AI Visibility & Growth Workspace for ${brandName}`,
      brand_description:
        aiProfile?.brandDescription ||
        `${brandName} (${cleanDomain}) client workspace managed through TangentCore Agency Growth OS.`,
      brand_voice: aiProfile?.brandVoice || 'Executive & Authoritative',
      brand_colors: ['#C7A15A', '#B87333', '#08090B'],
      brand_logo_url: faviconUrl,
      favicon_url: faviconUrl,
      target_keywords: aiProfile?.keywords || [brandName.toLowerCase(), `${brandName.toLowerCase()} pricing`, `best ${brandName.toLowerCase()} alternatives`],
      competitors: mergedCompetitors,
      metadata: {
        gscConnected: Boolean(body.gscConnected),
        ga4Connected: Boolean(body.ga4Connected),
        cloudflareConnected: Boolean(body.cloudflareConnected),
      },
    };

    const admin = createAdminClient();
    const { data, error } = await admin
      .from('projects')
      .insert(newProjectPayload)
      .select()
      .single();

    if (!error && data) {
      return NextResponse.json({ project: data, persisted: true }, { status: 201 });
    }

    // Graceful client-cacheable fallback when remote DB schema hasn't been applied yet
    return NextResponse.json(
      {
        project: {
          id: `tc_proj_${Date.now()}`,
          ...newProjectPayload,
          created_at: new Date().toISOString(),
          updated_at: new Date().toISOString(),
        },
        persisted: false,
      },
      { status: 201 }
    );
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Failed to create client project' }, { status: 400 });
  }
}

export async function PATCH(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const projectId = String(body.projectId || '');
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };
    if (body.brand_name !== undefined) updates.brand_name = sanitizeText(body.brand_name, 80);
    if (body.name !== undefined) updates.name = sanitizeText(body.name, 80);
    if (body.brand_tagline !== undefined) updates.brand_tagline = sanitizeText(body.brand_tagline, 180);
    if (body.brand_description !== undefined) updates.brand_description = sanitizeText(body.brand_description, 800);
    if (body.brand_voice !== undefined) updates.brand_voice = sanitizeText(body.brand_voice, 80);
    if (Array.isArray(body.brand_colors)) {
      updates.brand_colors = body.brand_colors
        .filter((c: unknown) => typeof c === 'string' && /^#[0-9a-fA-F]{3,8}$/.test(c))
        .slice(0, 6);
    }
    if (Array.isArray(body.competitors)) {
      updates.competitors = body.competitors.map((c: unknown) => sanitizeText(c, 120)).filter(Boolean).slice(0, 10);
    }
    if (Array.isArray(body.target_keywords)) {
      updates.target_keywords = body.target_keywords.map((k: unknown) => sanitizeText(k, 120)).filter(Boolean).slice(0, 25);
    }

    const admin = createAdminClient();
    const { data, error } = await admin
      .from('projects')
      .update(updates)
      .eq('id', projectId)
      .eq('user_id', auth.user.id)
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }
    return NextResponse.json({ project: data });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Update failed' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  const ownership = await requireProjectOwnership(projectId, auth.user.id);
  if (ownership.errorResponse) return ownership.errorResponse;

  const admin = createAdminClient();
  const { error } = await admin.from('projects').delete().eq('id', projectId).eq('user_id', auth.user.id);
  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }
  return NextResponse.json({ success: true });
}
