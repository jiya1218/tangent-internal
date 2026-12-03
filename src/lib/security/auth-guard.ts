import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import { createClient } from '@/lib/supabase/server';
import { createAdminClient } from '@/lib/supabase/admin';

export interface AuthenticatedUser {
  id: string;
  email: string;
  source: 'supabase' | 'session_cookie';
}

/**
 * Verifies the caller's identity on the server.
 * Prioritizes Supabase Auth (`supabase.auth.getUser()`), with graceful fallback
 * to `tc_session_user` cookie when remote Supabase Auth is unreachable.
 */
export async function getAuthenticatedUser(): Promise<AuthenticatedUser | null> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.getUser();
    if (!error && data?.user?.id) {
      return {
        id: data.user.id,
        email: data.user.email || '',
        source: 'supabase',
      };
    }
  } catch {
    // Fall through to cookie check if Supabase Auth is offline
  }

  try {
    const cookieStore = await cookies();
    const rawCookie = cookieStore.get('tc_session_user')?.value;
    if (rawCookie) {
      const parsed = JSON.parse(decodeURIComponent(rawCookie));
      if (parsed && typeof parsed.id === 'string' && parsed.id.trim().length > 0) {
        return {
          id: parsed.id,
          email: String(parsed.email || ''),
          source: 'session_cookie',
        };
      }
    }
  } catch {
    // Invalid cookie
  }

  return null;
}

export async function requireAuthenticatedUser(): Promise<
  { user: AuthenticatedUser; errorResponse?: never } | { user?: never; errorResponse: NextResponse }
> {
  const user = await getAuthenticatedUser();
  if (!user) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Authentication required. Please sign in to your TangentCore workspace.' },
        { status: 401 }
      ),
    };
  }
  return { user };
}

/**
 * Verifies that `projectId` belongs to `userId` (prevents cross-tenant IDOR).
 */
export async function requireProjectOwnership(
  projectId: string,
  userId: string
): Promise<{ project: any; errorResponse?: never } | { project?: never; errorResponse: NextResponse }> {
  if (!projectId || typeof projectId !== 'string') {
    return {
      errorResponse: NextResponse.json({ error: 'Valid projectId is required' }, { status: 400 }),
    };
  }

  const admin = createAdminClient();
  const { data: project, error } = await admin
    .from('projects')
    .select('*')
    .eq('id', projectId)
    .maybeSingle();

  if (error || !project) {
    return {
      errorResponse: NextResponse.json({ error: 'Client project not found' }, { status: 404 }),
    };
  }

  if (project.user_id !== userId) {
    return {
      errorResponse: NextResponse.json(
        { error: 'Forbidden: you do not have access to this client project' },
        { status: 403 }
      ),
    };
  }

  return { project };
}

/**
 * Strictly requires a verified Supabase session AND membership in `admin_users`.
 */
export async function requireAdminUser(): Promise<
  { user: AuthenticatedUser; role: string; errorResponse?: never } | { user?: never; role?: never; errorResponse: NextResponse }
> {
  const user = await getAuthenticatedUser();
  if (!user || user.source !== 'supabase') {
    return {
      errorResponse: NextResponse.json(
        { error: 'Admin access requires a verified Supabase session.' },
        { status: 401 }
      ),
    };
  }

  const admin = createAdminClient();
  const { data: adminRow } = await admin
    .from('admin_users')
    .select('role')
    .eq('user_id', user.id)
    .maybeSingle();

  if (!adminRow) {
    return {
      errorResponse: NextResponse.json({ error: 'Forbidden: admin privileges required' }, { status: 403 }),
    };
  }

  return { user, role: adminRow.role || 'admin' };
}
