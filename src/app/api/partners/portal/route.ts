import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser } from '@/lib/security/auth-guard';
import { sanitizeText } from '@/lib/security/validators';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const admin = createAdminClient();
    const { data: affiliate } = await admin
      .from('affiliates')
      .select('*')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    const { data: application } = await admin
      .from('affiliate_applications')
      .select('id, name, email, country, status, created_at')
      .eq('user_id', auth.user.id)
      .maybeSingle();

    let referrals: any[] = [];
    if (affiliate?.id) {
      const { data: refs } = await admin
        .from('affiliate_referrals')
        .select('*')
        .eq('affiliate_id', affiliate.id)
        .order('created_at', { ascending: false });
      referrals = refs || [];
    }

    return NextResponse.json({ affiliate, application, referrals });
  } catch {
    return NextResponse.json({ affiliate: null, application: null, referrals: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const name = sanitizeText(body.name || auth.user.email.split('@')[0], 80);
    const country = sanitizeText(body.country || 'India', 60);
    const website = sanitizeText(body.website || '', 200);
    const strategy = sanitizeText(body.strategy || 'Agency Retainer Bundling', 240);
    const audienceSize = sanitizeText(body.audience_size || '10-50 clients', 60);
    const experience = sanitizeText(body.experience || 'SEO & GEO Agency', 200);

    const refCode = `TC-${auth.user.id.slice(0, 6).toUpperCase()}`;
    const admin = createAdminClient();

    const { data: appRow } = await admin
      .from('affiliate_applications')
      .upsert(
        {
          user_id: auth.user.id,
          name,
          email: auth.user.email || `partner_${auth.user.id.slice(0, 8)}@tangentcore.in`,
          country,
          website,
          strategy,
          audience_size: audienceSize,
          experience,
          status: 'approved',
        },
        { onConflict: 'email' }
      )
      .select()
      .single();

    const { data: affRow } = await admin
      .from('affiliates')
      .upsert(
        {
          user_id: auth.user.id,
          name,
          email: auth.user.email || `partner_${auth.user.id.slice(0, 8)}@tangentcore.in`,
          ref_id: refCode,
          status: 'active',
        },
        { onConflict: 'email' }
      )
      .select()
      .single();

    return NextResponse.json({
      application: appRow || { name, status: 'approved' },
      affiliate: affRow || { name, ref_id: refCode, clicks: 0, signups: 0, total_earnings: 0 },
    });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Partner enrollment failed' }, { status: 400 });
  }
}
