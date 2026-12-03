import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser } from '@/lib/security/auth-guard';
import {
  assertSafePublicUrl,
  sanitizeCredentialsForClient,
  sanitizeText,
} from '@/lib/security/validators';

const ALLOWED_PLATFORMS = new Set([
  'wordpress',
  'shopify',
  'magento',
  'gsc',
  'ga4',
  'cloudflare',
  'google_ads',
  'meta_ads',
]);

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const admin = createAdminClient();
    const { data } = await admin
      .from('workspace_integrations')
      .select('id, project_id, platform, label, credentials, is_active, created_at')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });

    const sanitized = (data || []).map((row: any) => ({
      id: row.id,
      project_id: row.project_id,
      platform: row.platform,
      label: row.label,
      is_active: row.is_active,
      created_at: row.created_at,
      credentials: sanitizeCredentialsForClient(row.credentials),
    }));

    return NextResponse.json({ integrations: sanitized });
  } catch {
    return NextResponse.json({ integrations: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const platform = String(body.platform || '').toLowerCase();
    if (!ALLOWED_PLATFORMS.has(platform)) {
      return NextResponse.json({ error: 'Unsupported integration platform' }, { status: 400 });
    }

    const rawCreds = (body.credentials && typeof body.credentials === 'object' ? body.credentials : {}) as Record<string, unknown>;
    const cleanCreds: Record<string, string> = {};

    if (rawCreds.siteUrl) {
      cleanCreds.siteUrl = assertSafePublicUrl(String(rawCreds.siteUrl)).toString();
    }
    if (rawCreds.username) cleanCreds.username = sanitizeText(rawCreds.username, 120);
    if (rawCreds.apiKey) cleanCreds.apiKey = sanitizeText(rawCreds.apiKey, 500);
    if (rawCreds.accessToken) cleanCreds.accessToken = sanitizeText(rawCreds.accessToken, 500);
    if (rawCreds.zoneId) cleanCreds.zoneId = sanitizeText(rawCreds.zoneId, 120);
    if (rawCreds.propertyId) cleanCreds.propertyId = sanitizeText(rawCreds.propertyId, 120);

    const row = {
      user_id: auth.user.id,
      project_id: body.projectId && !String(body.projectId).startsWith('tc_proj_') ? String(body.projectId) : null,
      platform,
      label: sanitizeText(body.label || platform.toUpperCase(), 80),
      credentials: cleanCreds,
      is_active: true,
      created_at: new Date().toISOString(),
    };

    const admin = createAdminClient();
    const { data, error } = await admin.from('workspace_integrations').insert(row).select().single();

    const safeRecord = {
      id: data?.id || `int_${Date.now()}`,
      platform: row.platform,
      label: row.label,
      is_active: true,
      created_at: row.created_at,
      credentials: sanitizeCredentialsForClient(cleanCreds),
    };

    if (error) {
      return NextResponse.json({ integration: safeRecord, persisted: false });
    }
    return NextResponse.json({ integration: safeRecord, persisted: true });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Integration save failed' }, { status: 400 });
  }
}

export async function DELETE(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  const { searchParams } = new URL(req.url);
  const id = searchParams.get('id') || '';
  if (!id) return NextResponse.json({ error: 'Integration id required' }, { status: 400 });

  const admin = createAdminClient();
  await admin.from('workspace_integrations').delete().eq('id', id).eq('user_id', auth.user.id);
  return NextResponse.json({ success: true });
}
