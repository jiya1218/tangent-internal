import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { assertSafePublicUrl, normalizeCleanDomain, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON } from '@/lib/bedrock-client';

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  if (!projectId) return NextResponse.json({ submissions: [] });

  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from('backlink_submissions')
      .select('*')
      .eq('project_id', projectId)
      .order('submitted_at', { ascending: false });
    return NextResponse.json({ submissions: data || [] });
  } catch {
    return NextResponse.json({ submissions: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`backlinks_${auth.user.id}`, 25, 60_000);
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
    const domain = normalizeCleanDomain(body.domain || 'example.com');
    const brandName = sanitizeText(body.brandName || domain.split('.')[0], 80);

    if (action === 'discover_opportunities') {
      const niche = sanitizeText(body.niche || 'SaaS & Digital Marketing', 80);
      const aiOpps = await queryClaudeJSON<{
        opportunities: { site: string; niche: string; da: number; type: string; contactEmail: string; description: string }[];
      }>(
        `Suggest 6 high-authority digital PR, directory, or partner guest-post opportunities in "${niche}" for ${brandName} (${domain}).
        Return JSON: { "opportunities": [{ "site": "example.com", "niche": "${niche}", "da": 74, "type": "dofollow", "contactEmail": "editorial@example.com", "description": "1-sentence pitch angle" }] }`,
        'You are a digital PR & link building strategist. Return strictly valid JSON.'
      );

      const list = aiOpps?.opportunities || [
        { site: 'g2.com', niche, da: 91, type: 'dofollow', contactEmail: 'listings@g2.com', description: 'Software category profile & verified buyer reviews.' },
        { site: 'producthunt.com', niche, da: 90, type: 'dofollow', contactEmail: 'hello@producthunt.com', description: 'Product launch showcase for high-authority AI citation.' },
        { site: 'clutch.co', niche, da: 88, type: 'dofollow', contactEmail: 'partners@clutch.co', description: 'Agency & professional service directory profile.' },
        { site: 'capterra.com', niche, da: 89, type: 'nofollow', contactEmail: 'vendors@capterra.com', description: 'Commercial software comparison listing.' },
      ];
      return NextResponse.json({ opportunities: list });
    }

    if (action === 'draft_outreach') {
      const targetSite = sanitizeText(body.site, 120);
      const pitchAngle = sanitizeText(body.description || 'Editorial partnership & research contribution', 240);

      const draft = await queryClaudeJSON<{ subject: string; body: string }>(
        `Write a concise, high-reply-rate outreach email to "${targetSite}" pitching a collaboration / citation link for "${brandName}" (${domain}). Angle: ${pitchAngle}.
        Return JSON: { "subject": "...", "body": "..." }`,
        'You are a partnerships outreach specialist. Return strictly valid JSON.'
      );

      return NextResponse.json({
        subject: draft?.subject || `Quick collaboration idea for ${targetSite} x ${brandName}`,
        body:
          draft?.body ||
          `Hi team at ${targetSite},\n\nWe've been following your coverage on organic growth and noticed our recent research at ${domain} complements your guide.\n\nWould you be open to reviewing a concise expert quote or data benchmark from ${brandName}?\n\nBest regards,\n${brandName} Partnerships`,
      });
    }

    if (action === 'submit_outreach') {
      const site = normalizeCleanDomain(body.site || '');
      const row = {
        project_id: projectId,
        site,
        niche: sanitizeText(body.niche || 'Digital Growth', 80),
        da: Math.min(100, Math.max(1, Number(body.da || 70))),
        type: body.type === 'nofollow' ? 'nofollow' : 'dofollow',
        status: 'pending',
        contact_email: sanitizeText(body.contactEmail || '', 140),
        outreach_subject: sanitizeText(body.subject || '', 180),
        outreach_email: sanitizeText(body.emailBody || '', 3000),
        target_url: `https://${domain}/`,
        submitted_at: new Date().toISOString(),
      };

      if (isDbProject) {
        const { data } = await admin.from('backlink_submissions').insert(row).select().single();
        if (data) return NextResponse.json({ submission: data });
      }
      return NextResponse.json({ submission: { id: `bl_${Date.now()}`, ...row } });
    }

    if (action === 'verify_backlink') {
      const referringUrl = assertSafePublicUrl(String(body.referringUrl || '')).toString();
      let isActive = false;
      try {
        const resp = await fetch(referringUrl, {
          signal: AbortSignal.timeout(8000),
          headers: { 'User-Agent': 'TangentCoreBacklinkVerifier/1.0' },
        });
        const html = await resp.text();
        isActive = html.toLowerCase().includes(domain.toLowerCase());
      } catch {
        isActive = false;
      }

      if (isDbProject && body.submissionId) {
        await admin
          .from('backlink_submissions')
          .update({
            status: isActive ? 'active' : 'pending',
            verified_at: new Date().toISOString(),
          })
          .eq('id', body.submissionId)
          .eq('project_id', projectId);
      }

      return NextResponse.json({ verified: isActive, status: isActive ? 'active' : 'pending' });
    }

    return NextResponse.json({ error: 'Unsupported backlinks action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Backlinks request failed' }, { status: 400 });
  }
}
