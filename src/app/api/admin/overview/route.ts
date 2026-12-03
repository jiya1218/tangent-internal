import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAdminUser } from '@/lib/security/auth-guard';

export async function GET() {
  const adminAuth = await requireAdminUser();
  if (adminAuth.errorResponse) return adminAuth.errorResponse;

  const admin = createAdminClient();
  const [projectsCount, leadsCount, ticketsRes, appsRes, logsRes] = await Promise.all([
    admin.from('projects').select('id', { count: 'exact', head: true }),
    admin.from('audit_leads').select('id', { count: 'exact', head: true }),
    admin.from('support_tickets').select('id, subject, category, priority, status, created_at').order('created_at', { ascending: false }).limit(20),
    admin.from('affiliate_applications').select('id, name, email, country, status, created_at').order('created_at', { ascending: false }).limit(20),
    admin.from('admin_audit_log').select('*').order('created_at', { ascending: false }).limit(20),
  ]);

  return NextResponse.json({
    role: adminAuth.role,
    metrics: {
      totalProjects: projectsCount.count || 0,
      totalAuditLeads: leadsCount.count || 0,
    },
    tickets: ticketsRes.data || [],
    partnerApplications: appsRes.data || [],
    auditLogs: logsRes.data || [],
  });
}
