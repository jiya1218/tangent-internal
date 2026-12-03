import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';

/**
 * Serverless Cron Endpoint for scheduled AEO scans, due social posts, and scheduled CMS content.
 * Protected via CRON_SECRET header verification.
 */
export async function POST(req: Request) {
  const configuredSecret = process.env.CRON_SECRET;
  const authHeader = req.headers.get('authorization') || '';
  const provided = authHeader.replace(/^Bearer\s+/i, '').trim();

  if (!configuredSecret || provided !== configuredSecret) {
    return NextResponse.json({ error: 'Unauthorized cron execution' }, { status: 401 });
  }

  const admin = createAdminClient();
  const nowIso = new Date().toISOString();

  const [dueSocial, dueContent, activeSchedules] = await Promise.all([
    admin.from('social_posts').select('id').eq('status', 'scheduled').lte('scheduled_at', nowIso).limit(25),
    admin.from('content_items').select('id').eq('status', 'scheduled').lte('scheduled_date', nowIso).limit(25),
    admin.from('aeo_scan_schedules').select('project_id').eq('is_enabled', true).limit(25),
  ]);

  let publishedSocial = 0;
  for (const post of dueSocial.data || []) {
    await admin.from('social_posts').update({ status: 'published', published_at: nowIso }).eq('id', post.id);
    publishedSocial += 1;
  }

  let publishedContent = 0;
  for (const item of dueContent.data || []) {
    await admin.from('content_items').update({ status: 'published' }).eq('id', item.id);
    publishedContent += 1;
  }

  return NextResponse.json({
    ok: true,
    executedAt: nowIso,
    publishedSocial,
    publishedContent,
    activeAeoSchedules: (activeSchedules.data || []).length,
  });
}
