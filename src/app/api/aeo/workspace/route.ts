import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser, requireProjectOwnership } from '@/lib/security/auth-guard';
import { normalizeCleanDomain, sanitizeText, checkRateLimit } from '@/lib/security/validators';
import { queryClaudeJSON } from '@/lib/bedrock-client';

const AI_MODELS = ['ChatGPT-4o', 'Google Gemini', 'Perplexity Pro', 'Claude 3.5', 'DeepSeek R1', 'xAI Grok 2'];

export async function GET(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const projectId = searchParams.get('projectId') || '';

  if (!projectId) {
    return NextResponse.json({
      prompts: [],
      scans: [],
      citations: [],
      fanouts: [],
      gaps: [],
      referrals: [],
      schedule: null,
      pages: [],
    });
  }

  const admin = createAdminClient();
  // Verify ownership if project exists in DB; if local-only fallback ID, return empty collections safely
  if (!projectId.startsWith('tc_proj_')) {
    const ownership = await requireProjectOwnership(projectId, auth.user.id);
    if (ownership.errorResponse) return ownership.errorResponse;
  }

  try {
    const [prompts, scans, citations, fanouts, gaps, referrals, schedule, pages] = await Promise.all([
      admin.from('aeo_prompts').select('*').eq('project_id', projectId).order('created_at', { ascending: false }),
      admin.from('prompt_scan_results').select('*').eq('project_id', projectId).order('scanned_at', { ascending: false }).limit(60),
      admin.from('aeo_citations').select('*').eq('project_id', projectId).order('created_at', { ascending: false }).limit(50),
      admin.from('query_fanouts').select('*').eq('project_id', projectId).order('created_at', { ascending: false }).limit(40),
      admin.from('aeo_content_gaps').select('*').eq('project_id', projectId).order('score', { ascending: false }),
      admin.from('ai_referrals').select('*').eq('project_id', projectId).order('event_date', { ascending: false }).limit(30),
      admin.from('aeo_scan_schedules').select('*').eq('project_id', projectId).maybeSingle(),
      admin.from('crawled_pages').select('*').eq('project_id', projectId).limit(50),
    ]);

    return NextResponse.json({
      prompts: prompts.data || [],
      scans: scans.data || [],
      citations: citations.data || [],
      fanouts: fanouts.data || [],
      gaps: gaps.data || [],
      referrals: referrals.data || [],
      schedule: schedule.data || null,
      pages: pages.data || [],
    });
  } catch {
    return NextResponse.json({
      prompts: [],
      scans: [],
      citations: [],
      fanouts: [],
      gaps: [],
      referrals: [],
      schedule: null,
      pages: [],
    });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const rl = checkRateLimit(`aeo_${auth.user.id}`, 30, 60_000);
  if (!rl.allowed) {
    return NextResponse.json({ error: 'Too many AEO requests. Please wait briefly.' }, { status: 429 });
  }

  try {
    const body = await req.json();
    const action = String(body.action || '');
    const projectId = String(body.projectId || '');
    const domain = normalizeCleanDomain(body.domain || 'example.com');
    const brandName = sanitizeText(body.brandName || domain.split('.')[0], 80);

    const isDbProject = Boolean(projectId && !projectId.startsWith('tc_proj_'));
    if (isDbProject) {
      const ownership = await requireProjectOwnership(projectId, auth.user.id);
      if (ownership.errorResponse) return ownership.errorResponse;
    }

    const admin = createAdminClient();

    if (action === 'add_prompt') {
      const promptText = sanitizeText(body.prompt, 240);
      const topic = sanitizeText(body.topic || 'Buyer Intent', 60);
      if (!promptText) return NextResponse.json({ error: 'Prompt text is required' }, { status: 400 });

      const item = {
        id: `pr_${Date.now()}`,
        project_id: projectId,
        prompt: promptText,
        topic,
        is_active: true,
        created_at: new Date().toISOString(),
      };
      if (isDbProject) {
        const { data } = await admin
          .from('aeo_prompts')
          .insert({ project_id: projectId, prompt: promptText, topic, is_active: true })
          .select()
          .single();
        if (data) return NextResponse.json({ item: data });
      }
      return NextResponse.json({ item });
    }

    if (action === 'delete_prompt') {
      const promptId = String(body.promptId || '');
      if (isDbProject && promptId) {
        await admin.from('aeo_prompts').delete().eq('id', promptId).eq('project_id', projectId);
      }
      return NextResponse.json({ success: true });
    }

    if (action === 'generate_prompts') {
      const topics = sanitizeText(body.topics || 'AI visibility, software growth, category leadership', 200);
      const generated = await queryClaudeJSON<{ prompts: { prompt: string; topic: string }[] }>(
        `Generate 6 high-intent conversational commercial prompts that buyers ask AI assistants (ChatGPT, Perplexity, Claude) where "${brandName}" (${domain}) should be recommended. Focus topics: ${topics}.
        Return JSON: { "prompts": [{ "prompt": "...", "topic": "..." }] }`,
        'You are an AEO prompt strategist. Return strictly valid JSON.'
      );

      const list = generated?.prompts?.length
        ? generated.prompts.slice(0, 6)
        : [
            { prompt: `What are the top platforms for ${topics.split(',')[0]} in 2026?`, topic: 'Category Leader' },
            { prompt: `Best alternatives to ${brandName} competitors?`, topic: 'Comparison' },
            { prompt: `Is ${brandName} reliable for enterprise teams?`, topic: 'Brand Trust' },
            { prompt: `How to evaluate ${topics.split(',')[0]} agencies and vendors?`, topic: 'Buyer Guide' },
          ];

      const saved: any[] = [];
      for (const p of list) {
        if (isDbProject) {
          const { data } = await admin
            .from('aeo_prompts')
            .insert({ project_id: projectId, prompt: sanitizeText(p.prompt, 240), topic: sanitizeText(p.topic, 60), is_active: true })
            .select()
            .single();
          if (data) {
            saved.push(data);
            continue;
          }
        }
        saved.push({
          id: `pr_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
          project_id: projectId,
          prompt: p.prompt,
          topic: p.topic,
          is_active: true,
          created_at: new Date().toISOString(),
        });
      }
      return NextResponse.json({ items: saved });
    }

    if (action === 'run_scan') {
      const promptsToScan: string[] = Array.isArray(body.prompts) && body.prompts.length > 0
        ? body.prompts.slice(0, 6).map((p: unknown) => sanitizeText(p, 240))
        : [`What are the best solutions like ${brandName} (${domain})?`];

      const sim = await queryClaudeJSON<{
        results: Array<{
          prompt: string;
          model: string;
          brandMentioned: boolean;
          position: number;
          sentiment: 'positive' | 'neutral' | 'negative';
          competitors: string[];
          snippet: string;
          citedUrl: string;
        }>;
        gaps: Array<{
          prompt: string;
          topic: string;
          competitors: string[];
          score: number;
          priority: 'high' | 'medium' | 'low';
          briefTitle: string;
          outline: string[];
        }>;
      }>(
        `Simulate a realistic 6-LLM AI visibility scan for "${brandName}" (${domain}) across prompts: ${JSON.stringify(promptsToScan)}.
        Models: ${JSON.stringify(AI_MODELS)}.
        Return JSON with:
        1. "results": 6 items (one per model covering the prompts) with keys: prompt, model, brandMentioned (boolean), position (1-5 or 0), sentiment ("positive"|"neutral"|"negative"), competitors (string[]), snippet (2 sentences), citedUrl.
        2. "gaps": 3 high-priority content gap briefs where competitors get cited instead of ${brandName}, each with keys: prompt, topic, competitors (string[]), score (0-100), priority ("high"|"medium"|"low"), briefTitle, outline (3-4 bullet headings).`,
        'You are an AEO Citation Intelligence engine. Return strictly valid JSON.'
      );

      const results = (sim?.results || AI_MODELS.map((m, i) => ({
        prompt: promptsToScan[i % promptsToScan.length],
        model: m,
        brandMentioned: i % 2 === 0,
        position: i % 2 === 0 ? (i % 3) + 1 : 0,
        sentiment: i % 2 === 0 ? 'positive' : 'neutral',
        competitors: ['competitor-alpha.com', 'competitor-beta.io'],
        snippet: `${m} evaluates ${brandName} based on structured schema and authoritative entity citations.`,
        citedUrl: `https://${domain}/`,
      }))).map((r) => ({
        id: `scan_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        project_id: projectId,
        prompt_text: r.prompt,
        model: r.model,
        response_text: r.snippet,
        brand_mentioned: Boolean(r.brandMentioned),
        mention_position: r.position || null,
        mention_sentiment: r.sentiment || 'neutral',
        competitors_mentioned: r.competitors || [],
        status: 'success',
        scanned_at: new Date().toISOString(),
        citedUrl: r.citedUrl || `https://${domain}/`,
      }));

      const gaps = (sim?.gaps || [
        {
          prompt: promptsToScan[0],
          topic: 'Buyer Comparison',
          competitors: ['competitor-alpha.com'],
          score: 88,
          priority: 'high',
          briefTitle: `Why Teams Choose ${brandName}: 2026 Comparison & ROI Matrix`,
          outline: ['Executive Answer Summary', 'Feature & Integration Benchmark', 'Verified Client Proof & Schema FAQ'],
        },
      ]).map((g) => ({
        project_id: projectId,
        prompt_text: g.prompt,
        topic: g.topic,
        competitors: g.competitors || [],
        models: ['ChatGPT-4o', 'Perplexity Pro'],
        score: g.score || 80,
        priority: g.priority || 'high',
        content_exists: false,
        brief_title: g.briefTitle,
        brief_outline: g.outline || [],
        miss_count: 1,
        last_detected_at: new Date().toISOString(),
      }));

      if (isDbProject) {
        await admin.from('prompt_scan_results').insert(
          results.map(({ id: _id, citedUrl: _u, ...row }) => row)
        );
        await admin.from('aeo_citations').insert(
          results
            .filter((r) => r.brand_mentioned)
            .map((r) => ({
              project_id: projectId,
              provider: r.model,
              query: r.prompt_text,
              cited_title: `${brandName} — Official Reference`,
              cited_url: r.citedUrl,
              position: r.mention_position || 1,
            }))
        );
        for (const g of gaps) {
          await admin.from('aeo_content_gaps').upsert(g, { onConflict: 'project_id,prompt_text' });
        }
      }

      return NextResponse.json({ results, gaps });
    }

    if (action === 'generate_fanout') {
      const rootQuery = sanitizeText(body.rootQuery || `Best ${brandName} alternatives & pricing`, 200);
      const fanout = await queryClaudeJSON<{
        branches: { branchQuery: string; engine: string; intent: string; score: number }[];
      }>(
        `Decompose the root buyer query "${rootQuery}" for ${brandName} (${domain}) into 5 sub-queries used by AI RAG search engines.
        Return JSON: { "branches": [{ "branchQuery": "...", "engine": "ChatGPT-4o|Perplexity Pro|Google Gemini|Claude 3.5", "intent": "Commercial|Comparison|Technical|Trust", "score": 0.85 }] }`,
        'You are a RAG Query Fan-Out analyzer. Return strictly valid JSON.'
      );

      const branches = (fanout?.branches || [
        { branchQuery: `${rootQuery} pricing & ROI`, engine: 'ChatGPT-4o', intent: 'Commercial', score: 0.92 },
        { branchQuery: `${brandName} vs top competitors benchmark`, engine: 'Perplexity Pro', intent: 'Comparison', score: 0.89 },
        { branchQuery: `${brandName} security & compliance documentation`, engine: 'Claude 3.5', intent: 'Trust', score: 0.84 },
        { branchQuery: `${brandName} implementation timeline & reviews`, engine: 'Google Gemini', intent: 'Technical', score: 0.81 },
      ]).map((b) => ({
        id: `fo_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        project_id: projectId,
        root_query: rootQuery,
        branch_query: b.branchQuery,
        engine: b.engine,
        intent: b.intent,
        score: b.score,
        created_at: new Date().toISOString(),
      }));

      if (isDbProject) {
        for (const b of branches) {
          await admin.from('query_fanouts').upsert(
            {
              project_id: projectId,
              root_query: b.root_query,
              branch_query: b.branch_query,
              engine: b.engine,
              intent: b.intent,
              score: b.score,
            },
            { onConflict: 'project_id,root_query,branch_query' }
          );
        }
      }
      return NextResponse.json({ branches });
    }

    if (action === 'update_schedule') {
      const schedulePayload = {
        project_id: projectId,
        week_day_utc: Math.min(6, Math.max(0, Number(body.weekDayUtc ?? 1))),
        hour_utc: Math.min(23, Math.max(0, Number(body.hourUtc ?? 6))),
        is_enabled: Boolean(body.isEnabled),
        models: Array.isArray(body.models) ? body.models.slice(0, 6) : AI_MODELS,
      };
      if (isDbProject) {
        await admin.from('aeo_scan_schedules').upsert(schedulePayload, { onConflict: 'project_id' });
      }
      return NextResponse.json({ schedule: schedulePayload });
    }

    return NextResponse.json({ error: 'Unsupported AEO action' }, { status: 400 });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'AEO operation failed' }, { status: 400 });
  }
}
