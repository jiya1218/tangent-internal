import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { normalizeCleanDomain, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { analyzePageGeo } from '@/lib/aeo-engine/page-analyzer';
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
    let brandName = customName || fallbackName;

    // Extract real live HTML branding (logo, favicon, og:image, colors, niche, details) + Bedrock profile
    let siteBranding: Awaited<ReturnType<typeof analyzePageGeo>> | null = null;
    try {
      siteBranding = await analyzePageGeo(cleanDomain, [], competitors, 3);
      if (!customName && siteBranding?.brandName) {
        brandName = siteBranding.brandName;
      }
    } catch (err) {
      console.warn('[Workspace Projects POST] Live branding fetch warning:', err);
    }

    const faviconUrl = siteBranding?.faviconUrl || `https://www.google.com/s2/favicons?domain=${encodeURIComponent(cleanDomain)}&sz=128`;
    const logoUrl = siteBranding?.logoUrl || faviconUrl;
    const ogImageUrl = siteBranding?.ogImageUrl || '';
    const mergedCompetitors = competitors.length > 0 ? competitors : (siteBranding?.autoDiscoveredCompetitors || []).slice(0, 5);
    const extractedColors = siteBranding?.websiteDetails?.brandColors?.length
      ? siteBranding.websiteDetails.brandColors
      : ['#C7A15A', '#B87333', '#08090B'];

    const newProjectPayload = {
      user_id: auth.user.id,
      domain: cleanDomain,
      name: brandName,
      brand_name: brandName,
      brand_tagline: siteBranding?.brandTagline || siteBranding?.title || `AI Visibility & Growth Workspace for ${brandName}`,
      brand_description:
        siteBranding?.categoryDescription ||
        siteBranding?.description ||
        `${brandName} (${cleanDomain}) client workspace managed through TangentCore Agency Growth OS.`,
      brand_voice: 'Executive & Authoritative',
      brand_colors: extractedColors,
      brand_logo_url: logoUrl,
      favicon_url: faviconUrl,
      og_image_url: ogImageUrl,
      target_keywords: siteBranding?.autoDiscoveredKeywords?.length
        ? siteBranding.autoDiscoveredKeywords
        : [brandName.toLowerCase(), `${brandName.toLowerCase()} pricing`],
      competitors: mergedCompetitors,
      metadata: {
        gscConnected: Boolean(body.gscConnected),
        ga4Connected: Boolean(body.ga4Connected),
        cloudflareConnected: Boolean(body.cloudflareConnected),
        niche: siteBranding?.niche || siteBranding?.websiteDetails?.niche || '',
        businessModel: siteBranding?.websiteDetails?.businessModel || '',
        targetAudience: siteBranding?.websiteDetails?.targetAudience || '',
        primaryOfferings: siteBranding?.websiteDetails?.primaryOfferings || [],
        marketRegion: siteBranding?.websiteDetails?.marketRegion || '',
        socialLinks: siteBranding?.websiteDetails?.socialLinks || [],
        contactEmail: siteBranding?.websiteDetails?.contactEmail || '',
        logoCandidates: siteBranding?.websiteDetails?.logoCandidates || [],
        competitorProfiles: siteBranding?.websiteDetails?.competitorProfiles || [],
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
    const isDbProject = Boolean(projectId && !projectId.startsWith('tc_proj_'));
    if (isDbProject) {
      const ownership = await requireProjectOwnership(projectId, auth.user.id);
      if (ownership.errorResponse) return ownership.errorResponse;
    }

    const updates: Record<string, any> = { updated_at: new Date().toISOString() };

    if (body.refreshFromDomain && body.domain) {
      const cleanDomain = normalizeCleanDomain(String(body.domain));
      const siteBranding = await analyzePageGeo(cleanDomain, [], [], 3);
      updates.brand_name = siteBranding.brandName;
      updates.name = siteBranding.brandName;
      updates.brand_tagline = siteBranding.brandTagline || siteBranding.title;
      updates.brand_description = siteBranding.categoryDescription || siteBranding.description;
      updates.brand_logo_url = siteBranding.logoUrl || siteBranding.faviconUrl;
      updates.favicon_url = siteBranding.faviconUrl;
      updates.og_image_url = siteBranding.ogImageUrl || '';
      if (siteBranding.websiteDetails?.brandColors?.length) {
        updates.brand_colors = siteBranding.websiteDetails.brandColors;
      }
      if (siteBranding.autoDiscoveredKeywords?.length) {
        updates.target_keywords = siteBranding.autoDiscoveredKeywords;
      }
      if (siteBranding.autoDiscoveredCompetitors?.length) {
        updates.competitors = siteBranding.autoDiscoveredCompetitors;
      }
      updates.metadata = {
        ...(body.metadata && typeof body.metadata === 'object' ? body.metadata : {}),
        niche: siteBranding.niche || siteBranding.websiteDetails?.niche || '',
        businessModel: siteBranding.websiteDetails?.businessModel || '',
        targetAudience: siteBranding.websiteDetails?.targetAudience || '',
        primaryOfferings: siteBranding.websiteDetails?.primaryOfferings || [],
        marketRegion: siteBranding.websiteDetails?.marketRegion || '',
        socialLinks: siteBranding.websiteDetails?.socialLinks || [],
        contactEmail: siteBranding.websiteDetails?.contactEmail || '',
        logoCandidates: siteBranding.websiteDetails?.logoCandidates || [],
        competitorProfiles: siteBranding.websiteDetails?.competitorProfiles || [],
      };
    }

    if (body.brand_name !== undefined) updates.brand_name = sanitizeText(body.brand_name, 80);
    if (body.name !== undefined) updates.name = sanitizeText(body.name, 80);
    if (body.brand_tagline !== undefined) updates.brand_tagline = sanitizeText(body.brand_tagline, 180);
    if (body.brand_description !== undefined) updates.brand_description = sanitizeText(body.brand_description, 800);
    if (body.brand_voice !== undefined) updates.brand_voice = sanitizeText(body.brand_voice, 80);
    if (body.brand_logo_url !== undefined) updates.brand_logo_url = sanitizeText(body.brand_logo_url, 500);
    if (body.favicon_url !== undefined) updates.favicon_url = sanitizeText(body.favicon_url, 500);
    if (body.og_image_url !== undefined) updates.og_image_url = sanitizeText(body.og_image_url, 500);
    if (body.metadata && typeof body.metadata === 'object' && !body.refreshFromDomain) {
      updates.metadata = body.metadata;
    }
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

    if (!isDbProject) {
      return NextResponse.json({ project: { id: projectId, ...updates }, persisted: false });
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
