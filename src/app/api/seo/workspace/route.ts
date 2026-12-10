import { NextResponse } from 'next/server';
import * as cheerio from 'cheerio';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { assertSafePublicUrl, normalizeCleanDomain, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON } from '@/lib/bedrock-client';

export interface SeoIssueItem {
  id: string;
  title: string;
  severity: 'Critical' | 'Important' | 'Minor' | 'Passed';
  description: string;
  recommendation: string;
  explanation: string;
  affectedCount: number;
  affectedUrls: string[];
}

interface CrawledRawPage {
  url: string;
  path: string;
  status_code: number;
  response_ms: number;
  title: string;
  meta_desc: string;
  h1: string;
  canonical: string;
  has_viewport: boolean;
  has_noindex: boolean;
  missing_alt_count: number;
  word_count: number;
  schema_types: string[];
  has_faq_schema: boolean;
  has_howto: boolean;
  links: string[];
}

async function fetchHtmlWithFallback(url: string): Promise<{ html: string; status: number; responseMs: number }> {
  const start = Date.now();
  const uas = [
    'Mozilla/5.0 (compatible; TangentCoreBot/1.0; +https://tangentcore.in)',
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
  ];
  for (const ua of uas) {
    try {
      const resp = await fetch(url, {
        signal: AbortSignal.timeout(9000),
        headers: {
          'User-Agent': ua,
          Accept: 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
        },
        redirect: 'follow',
      });
      const html = await resp.text();
      if (html && !html.includes('Just a moment...') && !html.includes('Attention Required!')) {
        return { html, status: resp.status, responseMs: Date.now() - start };
      }
    } catch {
      // try next UA
    }
  }
  return { html: '', status: 0, responseMs: Date.now() - start };
}

function inspectHtmlPage(url: string, domain: string, html: string, status: number, responseMs: number): CrawledRawPage {
  const path = (() => {
    try {
      const u = new URL(url);
      return u.pathname || '/';
    } catch {
      return '/';
    }
  })();

  if (!html) {
    return {
      url,
      path,
      status_code: status,
      response_ms: responseMs,
      title: '',
      meta_desc: '',
      h1: '',
      canonical: '',
      has_viewport: false,
      has_noindex: false,
      missing_alt_count: 0,
      word_count: 0,
      schema_types: [],
      has_faq_schema: false,
      has_howto: false,
      links: [],
    };
  }

  const $ = cheerio.load(html);
  const title = $('title').first().text().trim() || '';
  const meta_desc = $('meta[name="description"]').attr('content')?.trim() || '';
  const h1 = $('h1').first().text().trim() || '';
  const canonical = $('link[rel="canonical"]').attr('href')?.trim() || '';
  const has_viewport = $('meta[name="viewport"]').length > 0;
  const robotsMeta = $('meta[name="robots"]').attr('content') || '';
  const has_noindex = /noindex/i.test(robotsMeta);

  let missing_alt_count = 0;
  $('img').each((_, el) => {
    const alt = $(el).attr('alt');
    if (alt === undefined || alt.trim() === '') missing_alt_count++;
  });

  const schema_types: string[] = [];
  let has_faq_schema = false;
  let has_howto = false;
  const recordType = (t: string) => {
    const clean = String(t).trim();
    if (!clean) return;
    if (!schema_types.includes(clean)) schema_types.push(clean);
    if (/faq/i.test(clean)) has_faq_schema = true;
    if (/howto/i.test(clean)) has_howto = true;
  };
  const walkLd = (obj: any) => {
    if (!obj) return;
    if (Array.isArray(obj)) return obj.forEach(walkLd);
    if (typeof obj !== 'object') return;
    if (obj['@type']) (Array.isArray(obj['@type']) ? obj['@type'] : [obj['@type']]).forEach(recordType);
    if (Array.isArray(obj['@graph'])) obj['@graph'].forEach(walkLd);
  };
  $('script[type*="ld+json" i]').each((_, el) => {
    try {
      walkLd(JSON.parse(($(el).html() || '').trim()));
    } catch {}
  });

  const links: string[] = [];
  $('a[href]').each((_, el) => {
    const href = ($(el).attr('href') || '').trim();
    if (!href || href.startsWith('#') || href.startsWith('mailto:') || href.startsWith('tel:') || href.startsWith('javascript:')) return;
    try {
      const parsed = new URL(href, `https://${domain}`);
      const host = parsed.hostname.replace(/^www\./, '').toLowerCase();
      if (host === domain && !/\.(png|jpe?g|gif|svg|webp|pdf|css|js|ico|woff2?)$/i.test(parsed.pathname)) {
        const cleanHref = `${parsed.origin}${parsed.pathname}`.replace(/\/+$/, '') || parsed.origin;
        if (!links.includes(cleanHref) && links.length < 60) links.push(cleanHref);
      }
    } catch {}
  });

  $('script, style, noscript, svg').remove();
  const bodyText = $('body').text().replace(/\s+/g, ' ').trim();
  const word_count = bodyText ? bodyText.split(/\s+/).length : 0;

  return {
    url,
    path,
    status_code: status,
    response_ms: responseMs,
    title,
    meta_desc,
    h1,
    canonical,
    has_viewport,
    has_noindex,
    missing_alt_count,
    word_count,
    schema_types,
    has_faq_schema,
    has_howto,
    links,
  };
}

function buildDiagnosticsFromPages(pages: Array<Partial<CrawledRawPage> & { url: string }>): {
  issues: SeoIssueItem[];
  seoScore: number;
  avgResponseMs: number;
  errorCount: number;
} {
  if (!pages.length) {
    return { issues: [], seoScore: 0, avgResponseMs: 0, errorCount: 0 };
  }

  const issues: SeoIssueItem[] = [];
  const total = pages.length;

  const noindexPages = pages.filter((p) => p.has_noindex).map((p) => p.url);
  if (noindexPages.length > 0) {
    issues.push({
      id: 'noindex',
      title: `${noindexPages.length} page${noindexPages.length > 1 ? 's' : ''} have a 'noindex' directive blocking search engines`,
      severity: 'Critical',
      description: 'The robots meta tag instructs Google, Bing, and AI crawlers not to index these pages.',
      recommendation: 'Remove the "noindex" attribute from <meta name="robots"> if these pages should rank publicly.',
      explanation: 'Pages marked noindex cannot appear in search results or AI citations.',
      affectedCount: noindexPages.length,
      affectedUrls: noindexPages,
    });
  }

  const errorPages = pages.filter((p) => (p.status_code ?? 200) >= 400 || p.status_code === 0).map((p) => p.url);
  if (errorPages.length > 0) {
    issues.push({
      id: 'http-errors',
      title: `${errorPages.length} page${errorPages.length > 1 ? 's' : ''} returned HTTP errors or failed to respond`,
      severity: 'Critical',
      description: 'Broken URLs waste crawl budget and prevent search bots from indexing linked content.',
      recommendation: 'Fix server routing or update internal links pointing to broken URLs.',
      explanation: ' crawlers drop broken endpoints from index.',
      affectedCount: errorPages.length,
      affectedUrls: errorPages,
    });
  }

  const titleCounts = new Map<string, string[]>();
  pages.forEach((p) => {
    const t = (p.title || '').trim().toLowerCase();
    if (t) titleCounts.set(t, [...(titleCounts.get(t) || []), p.url]);
  });
  const dupTitleUrls = Array.from(titleCounts.values()).filter((urls) => urls.length > 1).flat();
  if (dupTitleUrls.length > 0) {
    issues.push({
      id: 'dup-titles',
      title: `${dupTitleUrls.length} pages share duplicate title tags`,
      severity: 'Important',
      description: 'Duplicate title tags cause search engines to cannibalize keywords between identical pages.',
      recommendation: 'Assign distinct, descriptive <title> tags to each page reflecting its specific topic.',
      explanation: 'Unique titles clarify primary intent per URL for search and AI ranking.',
      affectedCount: dupTitleUrls.length,
      affectedUrls: dupTitleUrls,
    });
  }

  const shortTitles = pages.filter((p) => !p.title || p.title.length < 25).map((p) => p.url);
  if (shortTitles.length > 0) {
    issues.push({
      id: 'short-titles',
      title: `${shortTitles.length} page${shortTitles.length > 1 ? 's have' : ' has'} missing or short title tags (<25 chars)`,
      severity: 'Minor',
      description: 'Short or missing title tags miss primary keyword relevance and weaken SERP CTR.',
      recommendation: 'Write concise 45–60 character title tags incorporating primary keywords and brand name.',
      explanation: 'Title tags remain the strongest on-page topical signal.',
      affectedCount: shortTitles.length,
      affectedUrls: shortTitles,
    });
  }

  const missingMeta = pages.filter((p) => !p.meta_desc || p.meta_desc.trim().length === 0).map((p) => p.url);
  if (missingMeta.length > 0) {
    issues.push({
      id: 'missing-meta',
      title: `${missingMeta.length} page${missingMeta.length > 1 ? 's are' : ' is'} missing meta descriptions`,
      severity: 'Important',
      description: 'Search engines and AI snippet extractors rely on meta descriptions for page summaries.',
      recommendation: 'Add unique 130–160 character <meta name="description"> tags per page.',
      explanation: 'Clear meta descriptions improve CTR and declarative answer extraction.',
      affectedCount: missingMeta.length,
      affectedUrls: missingMeta,
    });
  }

  const missingH1 = pages.filter((p) => !p.h1 || p.h1.trim().length === 0).map((p) => p.url);
  if (missingH1.length > 0) {
    issues.push({
      id: 'missing-h1',
      title: `${missingH1.length} page${missingH1.length > 1 ? 's lack' : ' lacks'} a primary H1 heading`,
      severity: 'Important',
      description: 'Pages without an H1 tag lack primary semantic hierarchy for search and LLM chunking.',
      recommendation: 'Ensure each indexable page contains a single clear <h1> heading at the top of the main content.',
      explanation: 'Headings structure content sections for answer engines.',
      affectedCount: missingH1.length,
      affectedUrls: missingH1,
    });
  }

  const thinPages = pages.filter((p) => (p.word_count ?? 0) > 0 && (p.word_count ?? 0) < 300).map((p) => p.url);
  if (thinPages.length > 0) {
    issues.push({
      id: 'thin-content',
      title: `${thinPages.length} page${thinPages.length > 1 ? 's have' : ' has'} thin copy (under 300 words)`,
      severity: 'Minor',
      description: 'Thin pages struggle to rank competitively or provide enough context for AI citations.',
      recommendation: 'Expand thin landing pages with clear specifications, buyer FAQs, and authoritative copy.',
      explanation: 'Substantive page content improves topical authority.',
      affectedCount: thinPages.length,
      affectedUrls: thinPages,
    });
  }

  const missingSchema = pages.filter((p) => !p.schema_types || p.schema_types.length === 0).map((p) => p.url);
  if (missingSchema.length > 0) {
    issues.push({
      id: 'missing-schema',
      title: `${missingSchema.length} page${missingSchema.length > 1 ? 's lack' : ' lacks'} structured JSON-LD schema`,
      severity: 'Important',
      description: 'Structured JSON-LD entities power rich results and factual brand citations across AI search.',
      recommendation: 'Inject Schema.org JSON-LD (Organization, WebSite, Product/Service, FAQPage) into <head>.',
      explanation: 'JSON-LD removes entity ambiguity for crawlers and LLMs.',
      affectedCount: missingSchema.length,
      affectedUrls: missingSchema,
    });
  }

  const totalMissingAlt = pages.reduce((acc, p) => acc + (p.missing_alt_count || 0), 0);
  if (totalMissingAlt > 0) {
    issues.push({
      id: 'missing-alt',
      title: `${totalMissingAlt} image${totalMissingAlt > 1 ? 's are' : ' is'} missing alt attributes across crawled pages`,
      severity: 'Minor',
      description: 'Missing alt text hurts screen-reader accessibility and Google Image search visibility.',
      recommendation: 'Add descriptive alt attributes to product and editorial images.',
      explanation: 'Alt text describes visual assets for accessibility and multimodal bots.',
      affectedCount: totalMissingAlt,
      affectedUrls: pages.filter((p) => (p.missing_alt_count || 0) > 0).map((p) => p.url),
    });
  }

  const httpsCount = pages.filter((p) => p.url.startsWith('https://')).length;
  if (httpsCount === total) {
    issues.push({
      id: 'https-ok',
      title: 'Valid SSL / HTTPS encryption active across all crawled URLs',
      severity: 'Passed',
      description: 'All audited pages serve over secure HTTPS.',
      recommendation: 'Maintain automated TLS certificate renewals.',
      explanation: 'HTTPS is a baseline ranking and trust requirement.',
      affectedCount: total,
      affectedUrls: [],
    });
  }

  const healthyCount = total - errorPages.length;
  if (healthyCount === total) {
    issues.push({
      id: 'http-200-ok',
      title: `${healthyCount} of ${total} crawled pages verified with HTTP 200 OK`,
      severity: 'Passed',
      description: 'Origin server responded cleanly across every crawled URL.',
      recommendation: 'Continue monitoring uptime and response latency.',
      explanation: 'Clean HTTP status codes ensure uninterrupted indexing.',
      affectedCount: total,
      affectedUrls: [],
    });
  }

  if (missingSchema.length === 0) {
    issues.push({
      id: 'schema-ok',
      title: 'JSON-LD structured data verified across audited pages',
      severity: 'Passed',
      description: 'Every audited URL exposes structured Schema.org JSON-LD blocks.',
      recommendation: 'Expand with FAQPage and Product/Offer markup where applicable.',
      explanation: 'Structured data supports rich SERP and LLM citations.',
      affectedCount: total,
      affectedUrls: [],
    });
  }

  // Real score computed directly from issue ratio
  const criticalPenalty = issues.filter((i) => i.severity === 'Critical').length * 16;
  const importantPenalty = issues.filter((i) => i.severity === 'Important').length * 9;
  const minorPenalty = issues.filter((i) => i.severity === 'Minor').length * 4;
  const seoScore = Math.max(15, Math.min(100, 100 - criticalPenalty - importantPenalty - minorPenalty));

  const validLatencies = pages.map((p) => p.response_ms || 0).filter((ms) => ms > 0);
  const avgResponseMs = validLatencies.length
    ? Math.round(validLatencies.reduce((a, b) => a + b, 0) / validLatencies.length)
    : 0;

  return { issues, seoScore, avgResponseMs, errorCount: errorPages.length };
}

/**
 * Live SERP position check against DuckDuckGo HTML organic results for a domain & keyword phrase.
 */
async function checkLiveSerpRank(phrase: string, domain: string): Promise<{ position: number | null; topUrl: string | null }> {
  try {
    const res = await fetch(`https://html.duckduckgo.com/html/?q=${encodeURIComponent(phrase)}`, {
      method: 'GET',
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/126.0.0.0 Safari/537.36',
        Accept: 'text/html',
      },
      signal: AbortSignal.timeout(5000),
    });
    if (res.ok) {
      const html = await res.text();
      const matches = [...html.matchAll(/<a[^>]+class="result__a"[^>]+href="([^"]+)"/gi)].slice(0, 20);
      for (let i = 0; i < matches.length; i++) {
        let rawUrl = matches[i][1] || '';
        const uddg = rawUrl.match(/[?&]uddg=([^&]+)/);
        if (uddg?.[1]) {
          try {
            rawUrl = decodeURIComponent(uddg[1]);
          } catch {}
        }
        if (rawUrl.toLowerCase().includes(domain.toLowerCase())) {
          return { position: i + 1, topUrl: rawUrl };
        }
      }
    }
  } catch {}
  return { position: null, topUrl: null };
}

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';
  if (!projectId) {
    return NextResponse.json({ pages: [], keywords: [], issues: [], summary: null });
  }

  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const admin = createAdminClient();
    const [pagesRes, kwRes] = await Promise.all([
      admin.from('crawled_pages').select('*').eq('project_id', projectId).order('crawled_at', { ascending: false }).limit(50),
      admin.from('tracked_keywords').select('*').eq('project_id', projectId).order('created_at', { ascending: false }).limit(50),
    ]);

    const pages = pagesRes.data || [];
    const diagnostics = buildDiagnosticsFromPages(pages);

    return NextResponse.json({
      pages,
      keywords: kwRes.data || [],
      issues: diagnostics.issues,
      summary: pages.length
        ? {
            seoScore: diagnostics.seoScore,
            pagesCount: pages.length,
            avgResponseMs: diagnostics.avgResponseMs,
            errorCount: diagnostics.errorCount,
            issuesCount: diagnostics.issues.filter((i) => i.severity !== 'Passed').length,
          }
        : null,
    });
  } catch {
    return NextResponse.json({ pages: [], keywords: [], issues: [], summary: null });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`seo_${auth.user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Rate limit reached. Please wait briefly.' }, { status: 429 });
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

    if (action === 'run_crawl') {
      const domain = normalizeCleanDomain(body.domain || '');
      const rootUrl = assertSafePublicUrl(`https://${domain}`).toString().replace(/\/+$/, '');
      const maxPages = Math.min(50, Math.max(1, Number(body.maxPages) || 10));

      const rootFetch = await fetchHtmlWithFallback(rootUrl);
      const rootParsed = inspectHtmlPage(rootUrl, domain, rootFetch.html, rootFetch.status, rootFetch.responseMs);

      const crawled: CrawledRawPage[] = [rootParsed];
      const visited = new Set<string>([rootUrl, `${rootUrl}/`]);
      const queue = rootParsed.links.filter((l) => !visited.has(l)).slice(0, maxPages - 1);

      // Crawl discovered internal subpages concurrently in small batches
      const BATCH = 6;
      for (let i = 0; i < queue.length && crawled.length < maxPages; i += BATCH) {
        const batchUrls = queue.slice(i, i + BATCH);
        const batchRes = await Promise.all(
          batchUrls.map(async (u) => {
            visited.add(u);
            const f = await fetchHtmlWithFallback(u);
            return inspectHtmlPage(u, domain, f.html, f.status, f.responseMs);
          })
        );
        crawled.push(...batchRes);
      }

      const diagnostics = buildDiagnosticsFromPages(crawled);

      const dbRows = crawled.map((p) => ({
        project_id: projectId,
        url: p.url,
        title: p.title || p.url,
        meta_desc: p.meta_desc || null,
        h1: p.h1 || null,
        word_count: p.word_count,
        status_code: p.status_code,
        source: 'live-crawl',
        has_faq_schema: p.has_faq_schema,
        has_howto: p.has_howto,
        schema_types: p.schema_types,
        crawled_at: new Date().toISOString(),
      }));

      if (isDbProject && dbRows.length > 0) {
        await admin.from('crawled_pages').upsert(dbRows, { onConflict: 'project_id,url' });
      }

      return NextResponse.json({
        pages: crawled,
        issues: diagnostics.issues,
        vitals: {
          seoScore: diagnostics.seoScore,
          avgResponseMs: diagnostics.avgResponseMs,
          pagesCrawled: crawled.length,
          errorCount: diagnostics.errorCount,
          issuesCount: diagnostics.issues.filter((i) => i.severity !== 'Passed').length,
        },
      });
    }

    if (action === 'analyze_issue' || action === 'apply_fix') {
      const issueTitle = sanitizeText(body.issueTitle || 'Missing Schema & Meta Optimization', 140);
      const domain = normalizeCleanDomain(body.domain || 'example.com');
      const pageUrl = assertSafePublicUrl(body.pageUrl || `https://${domain}`).toString();

      const fix = await queryClaudeJSON<{
        explanation: string;
        impact: string;
        codePatch: string;
        steps: string[];
      }>(
        `For domain "${domain}" (${pageUrl}), diagnose and generate a production-ready technical SEO/AEO fix for issue: "${issueTitle}".
        Return JSON: {
          "explanation": "2-sentence root cause and AI search impact",
          "impact": "High|Medium",
          "codePatch": "Copy-ready JSON-LD or HTML meta snippet",
          "steps": ["step 1", "step 2", "step 3"]
        }`,
        'You are a Senior Technical SEO & GEO Architect. Return strictly valid JSON.'
      );

      return NextResponse.json({
        fix: fix || {
          explanation: `${issueTitle} reduces structured entity comprehension for LLM crawlers and search snippets.`,
          impact: 'High',
          codePatch: `<script type="application/ld+json">\n{\n  "@context": "https://schema.org",\n  "@type": "Organization",\n  "name": "${domain}",\n  "url": "${pageUrl}"\n}\n</script>`,
          steps: ['Add validated JSON-LD into <head>', 'Ensure canonical & meta description are unique', 'Re-crawl inside TangentCore SEO workspace'],
        },
      });
    }

    if (action === 'add_keyword') {
      const phrase = sanitizeText(body.phrase, 140);
      if (!phrase) return NextResponse.json({ error: 'Keyword phrase required' }, { status: 400 });
      const domain = normalizeCleanDomain(body.domain || 'example.com');
      const liveSerp = await checkLiveSerpRank(phrase, domain);

      const kwRecord = {
        id: `kw_${Date.now()}`,
        project_id: projectId,
        phrase,
        position: liveSerp.position,
        prev_position: null,
        search_volume: null,
        difficulty: null,
        target_url: liveSerp.topUrl || `https://${domain}/`,
        last_checked: new Date().toISOString(),
      };

      if (isDbProject) {
        const { id: _id, ...insertRow } = kwRecord;
        const { data } = await admin.from('tracked_keywords').insert(insertRow).select().single();
        if (data) return NextResponse.json({ keyword: data });
      }
      return NextResponse.json({ keyword: kwRecord });
    }

    if (action === 'delete_keyword') {
      const keywordId = String(body.keywordId || '');
      if (isDbProject && keywordId) {
        await admin.from('tracked_keywords').delete().eq('id', keywordId).eq('project_id', projectId);
      }
      return NextResponse.json({ success: true });
    }

    return NextResponse.json({ error: 'Unsupported SEO action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'SEO operation failed' }, { status: 400 });
  }
}
