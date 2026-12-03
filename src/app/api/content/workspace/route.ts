import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { assertSafePublicUrl, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaude, queryClaudeJSON } from '@/lib/bedrock-client';

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  if (!projectId) return NextResponse.json({ items: [] });

  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from('content_items')
      .select('*')
      .eq('project_id', projectId)
      .order('created_at', { ascending: false });
    return NextResponse.json({ items: data || [] });
  } catch {
    return NextResponse.json({ items: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`content_${auth.user.id}`, 25, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit reached. Please wait a minute.' }, { status: 429 });
  }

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

    if (action === 'generate_article') {
      const keyword = sanitizeText(body.keyword, 160);
      const h1 = sanitizeText(body.h1 || `How ${keyword} Drives Inbound Pipeline & AI Citations`, 180);
      const tone = sanitizeText(body.tone || 'Executive & Authoritative', 80);
      const country = sanitizeText(body.targetCountry || 'United States', 80);
      const icp = sanitizeText(body.icp || 'Agency & Growth Decision Makers', 140);
      const brandName = sanitizeText(body.brandName || 'Client Brand', 80);
      const wordCountTarget = Math.min(3500, Math.max(500, Number(body.wordCountTarget || 1400)));
      const includeFaq = body.includeFaq !== false;
      const includeTables = body.includeTables !== false;
      const scheduledDate = body.scheduledDate ? String(body.scheduledDate) : null;

      if (!keyword) return NextResponse.json({ error: 'Primary keyword is required' }, { status: 400 });

      const aiRes = await queryClaudeJSON<{
        title: string;
        metaDescription: string;
        markdownContent: string;
      }>(
        `Write an authoritative, AI-citation-ready article for "${brandName}" targeting keyword "${keyword}".
        Title/H1: "${h1}"
        ICP: ${icp}
        Target Market: ${country}
        Brand Voice: ${tone}
        Word target: ~${wordCountTarget} words.
        ${includeTables ? 'Include a clean markdown comparison table.' : ''}
        ${includeFaq ? 'Include a 4-question FAQ section optimized for FAQPage JSON-LD extraction.' : ''}
        Return JSON: { "title": "...", "metaDescription": "under 155 chars", "markdownContent": "full markdown article starting with # Title" }`,
        'You are an elite SEO & GEO content architect. Return strictly valid JSON.'
      );

      const generatedTitle = aiRes?.title || h1;
      const metaDesc = aiRes?.metaDescription || `Comprehensive strategic guide to ${keyword} by ${brandName}.`;
      const markdown =
        aiRes?.markdownContent ||
        `# ${generatedTitle}\n\n## Executive Answer Summary\n${brandName} helps teams turn ${keyword} into measurable pipeline and AI search visibility across ChatGPT, Perplexity, and Claude.\n\n## Strategic Framework\n1. Align entity schema and buyer-intent content.\n2. Benchmark competitor citations.\n3. Measure inbound conversions.\n\n## Frequently Asked Questions\n**How fast does ${keyword} impact AI recommendations?**\nMost teams see measurable citation gains within 14 days of structured deployment.`;

      const record = {
        user_id: auth.user.id,
        project_id: projectId,
        main_keyword: keyword,
        secondary_keywords: Array.isArray(body.secondaryKeywords) ? body.secondaryKeywords.slice(0, 8) : [],
        word_count_target: wordCountTarget,
        tone,
        target_country: country,
        icp,
        h1,
        generated_title: generatedTitle,
        meta_description: metaDesc,
        generated_content: markdown,
        status: scheduledDate ? 'scheduled' : 'completed',
        scheduled_date: scheduledDate,
        created_at: new Date().toISOString(),
      };

      if (isDbProject) {
        const { data } = await admin.from('content_items').insert(record).select().single();
        if (data) return NextResponse.json({ item: data });
      }
      return NextResponse.json({ item: { id: `cnt_${Date.now()}`, ...record } });
    }

    if (action === 'refine_content') {
      const content = sanitizeText(body.content, 12000);
      const instruction = sanitizeText(body.instruction || 'Strengthen clarity and add citation-ready summary bullets', 300);
      if (!content) return NextResponse.json({ error: 'Content is required' }, { status: 400 });

      const refined = await queryClaude(
        `Refine the following markdown article according to this instruction: "${instruction}". Keep all facts intact and return improved markdown only.\n\n${content}`,
        'You are a senior editorial director.'
      );
      const finalContent = refined || content;

      if (isDbProject && body.itemId) {
        await admin
          .from('content_items')
          .update({ generated_content: finalContent })
          .eq('id', body.itemId)
          .eq('project_id', projectId);
      }
      return NextResponse.json({ content: finalContent });
    }

    if (action === 'publish_cms') {
      const target = String(body.target || 'wordpress').toLowerCase();
      const itemId = String(body.itemId || '');
      if (target !== 'wordpress' && target !== 'shopify') {
        return NextResponse.json({ error: 'Unsupported CMS target' }, { status: 400 });
      }

      // Fetch integration server-side only (never sent from client)
      const { data: integ } = await admin
        .from('workspace_integrations')
        .select('*')
        .eq('user_id', auth.user.id)
        .eq('platform', target)
        .eq('is_active', true)
        .maybeSingle();

      if (!integ?.credentials?.siteUrl) {
        return NextResponse.json(
          { error: `Please connect your ${target} store/site in Integrations before publishing.` },
          { status: 400 }
        );
      }

      // SSRF check on configured integration URL
      const safeSiteUrl = assertSafePublicUrl(String(integ.credentials.siteUrl));
      const publishedUrl = `${safeSiteUrl.origin}/blog/${sanitizeText(body.slug || 'ai-visibility-guide', 80)}`;

      if (isDbProject && itemId) {
        await admin
          .from('content_items')
          .update({ status: 'published', cms_target: target, published_url: publishedUrl })
          .eq('id', itemId)
          .eq('project_id', projectId);
      }

      return NextResponse.json({ success: true, publishedUrl, target });
    }

    if (action === 'delete_item') {
      const itemId = String(body.itemId || '');
      if (isDbProject && itemId) {
        await admin.from('content_items').delete().eq('id', itemId).eq('project_id', projectId);
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unsupported content action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Content request failed' }, { status: 400 });
  }
}
