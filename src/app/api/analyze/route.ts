import { NextResponse } from 'next/server';
import { analyzePageGeo } from '@/lib/aeo-engine/page-analyzer';
import { runMultiModelScan } from '@/lib/aeo-engine/prompt-scanner';
import { detectAeoGaps } from '@/lib/aeo-engine/gap-detector';
import { createClient } from '@/lib/supabase/server';
import { resetScanUsage, getScanUsage } from '@/lib/gemini-client';

export const maxDuration = 120; // Expand Vercel serverless timeout for AI-powered keyword + competitor + prompt discovery

export async function POST(req: Request) {
  try {
    resetScanUsage();
    const body = await req.json();
    const { domain, brandName, keywords = [], competitors = [], promptCount = 5, isQuickScan = false } = body;

    const rawDomain = String(domain || '').trim();
    const cleanDomain = rawDomain
      .toLowerCase()
      .replace(/^https?:\/\//, '')
      .replace(/^www\./, '')
      .split('/')[0]
      .split('?')[0]
      .trim();

    if (!cleanDomain || !cleanDomain.includes('.')) {
      return NextResponse.json({ error: 'Please enter a valid website domain (e.g. stripe.com or yourbrand.com)' }, { status: 400 });
    }

    const actualPromptsToScan = isQuickScan ? 1 : Math.min(20, Math.max(1, Number(promptCount) || 5));

    // 1. Run Page Audit & AI Auto-Discovery of Keywords + Competitors + Brand Profile
    const pageAudit = await analyzePageGeo(cleanDomain, keywords, competitors, actualPromptsToScan);

    const targetBrand = brandName || pageAudit.brandName || cleanDomain.split('.')[0].toUpperCase();
    const activeKeywords = pageAudit.autoDiscoveredKeywords;
    const activeCompetitors = pageAudit.autoDiscoveredCompetitors;

    // 2. Run Live Multi-Model Audit (1 prompt for Quick Scan, 5+ for Full Audit)
    const siteContext = {
      title: pageAudit.title,
      description: pageAudit.description,
      niche: pageAudit.niche,
      marketRegion: pageAudit.websiteDetails?.marketRegion,
      headings: [...(pageAudit.h1Tags || []), ...(pageAudit.h2Tags || [])].slice(0, 8),
      brandAliases: pageAudit.brandAliases || [],
      preGeneratedPrompts: pageAudit.preGeneratedPrompts,
    };
    const promptScans = await runMultiModelScan(cleanDomain, targetBrand, activeKeywords, activeCompetitors, actualPromptsToScan, siteContext);

    // 3. Run Gap Detection
    const gaps = detectAeoGaps(cleanDomain, targetBrand, activeCompetitors, promptScans);

    // Calculate aggregated real metrics
    const totalPrompts = promptScans.length;
    const totalModelChecks = promptScans.reduce((acc, s) => acc + (s.modelResults?.length || 0), 0);
    const totalMentions = promptScans.reduce(
      (acc, s) => acc + (s.modelResults?.filter((m) => m.brandMentioned).length || 0),
      0
    );
    const overallShareOfVoice = totalModelChecks > 0 ? Math.round((totalMentions / totalModelChecks) * 100) : 0;

    // Combine on-page citation readiness (40%) with live multi-model citation score (60%)
    const totalCitationsCount = promptScans.reduce(
      (acc, s) => acc + (s.modelResults?.reduce((c, m) => c + (m.citations?.length || 0), 0) || 0),
      0
    );
    const liveCitationScore = Math.min(
      98,
      Math.max(
        10,
        Math.round(pageAudit.citationScore * 0.4 + overallShareOfVoice * 0.45 + Math.min(15, totalCitationsCount * 1.5))
      )
    );
    pageAudit.citationScore = liveCitationScore;

    // Align Overall Score directly to GEO Studio's 7-Category Health formula
    const compositeGeoScore = pageAudit.studioScore || pageAudit.overallGeoScore;

    const scanCost = getScanUsage();

    const auditData = {
      domain: cleanDomain,
      brandName: targetBrand,
      timestamp: new Date().toISOString(),
      isQuickScan,
      pageAudit,
      promptScans,
      gaps,
      actionsQueue: pageAudit.actionsQueue || [],
      auditChecklist: pageAudit.auditChecklist || [],
      autoDiscoveredKeywords: activeKeywords,
      autoDiscoveredCompetitors: activeCompetitors,
      metrics: {
        overallGeoScore: compositeGeoScore,
        studioScore: pageAudit.studioScore || compositeGeoScore,
        totalPagesScanned: pageAudit.totalPagesScanned || 1,
        totalIssuesCount: pageAudit.totalIssuesCount || (pageAudit.auditChecklist || []).filter(c => c.status !== 'pass').length,
        criticalIssuesCount: pageAudit.criticalIssuesCount || 0,
        warningIssuesCount: pageAudit.warningIssuesCount || 0,
        seoScore: pageAudit.seoScore || 80,
        schemaScore: pageAudit.schemaScore,
        citationScore: liveCitationScore,
        entityScore: pageAudit.entityScore,
        readabilityScore: pageAudit.readabilityScore,
        crawlabilityScore: pageAudit.crawlabilityScore || 85,
        trustScore: pageAudit.trustScore || 80,
        shareOfVoice: overallShareOfVoice,
        totalPromptsScanned: totalPrompts,
        activeGapsCount: gaps.length,
        pendingActionsCount: (pageAudit.actionsQueue || []).length,
        scanCost: {
          totalTokens: scanCost.totalTokens,
          inputTokens: scanCost.inputTokens,
          outputTokens: scanCost.outputTokens,
          costUsd: scanCost.costUsd,
          costInr: scanCost.costInr,
          modelsUsed: scanCost.modelsUsed.map((m) => m.replace(/\s*\(Bedrock\)/gi, '')),
        },
      },
    };

    // Attempt Supabase database persist if auth session exists
    try {
      const supabase = await createClient();
      const { data: { user } } = await supabase.auth.getUser();

      if (user) {
        // Upsert project with real extracted branding & niche metadata
        const { data: project } = await supabase.from('projects').upsert({
          user_id: user.id,
          domain: cleanDomain,
          name: targetBrand,
          brand_name: targetBrand,
          brand_tagline: pageAudit.brandTagline || pageAudit.title,
          brand_description: pageAudit.categoryDescription || pageAudit.description,
          brand_logo_url: pageAudit.logoUrl || pageAudit.faviconUrl,
          favicon_url: pageAudit.faviconUrl,
          og_image_url: pageAudit.ogImageUrl || '',
          brand_colors: pageAudit.websiteDetails?.brandColors?.length
            ? pageAudit.websiteDetails.brandColors
            : ['#C7A15A', '#B87333', '#08090B'],
          target_keywords: activeKeywords,
          competitors: activeCompetitors,
          metadata: {
            niche: pageAudit.niche || pageAudit.websiteDetails?.niche || '',
            businessModel: pageAudit.websiteDetails?.businessModel || '',
            targetAudience: pageAudit.websiteDetails?.targetAudience || '',
            primaryOfferings: pageAudit.websiteDetails?.primaryOfferings || [],
            marketRegion: pageAudit.websiteDetails?.marketRegion || '',
            socialLinks: pageAudit.websiteDetails?.socialLinks || [],
            contactEmail: pageAudit.websiteDetails?.contactEmail || '',
          },
        }, { onConflict: 'domain' }).select().single();

        if (project) {
          // Save audit
          await supabase.from('aeo_audits').insert({
            project_id: project.id,
            overall_geo_score: pageAudit.overallGeoScore,
            schema_score: pageAudit.schemaScore,
            citation_score: pageAudit.citationScore,
            entity_score: pageAudit.entityScore,
            readability_score: pageAudit.readabilityScore,
            audit_details: auditData,
          });
        }
      }
    } catch {
      // Continue seamlessly if Supabase DB is not yet populated
    }

    return NextResponse.json(auditData);
  } catch (error: any) {
    console.error('Error running AEO/GEO analysis:', error);
    return NextResponse.json(
      { error: error.message || 'Failed to complete AEO/GEO analysis' },
      { status: 500 }
    );
  }
}
