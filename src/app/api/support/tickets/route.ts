import { NextResponse } from 'next/server';
import { createAdminClient } from '@/lib/supabase/admin';
import { requireAuthenticatedUser } from '@/lib/security/auth-guard';
import { sanitizeText } from '@/lib/security/validators';

export async function GET() {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const admin = createAdminClient();
    const { data: tickets } = await admin
      .from('support_tickets')
      .select('*')
      .eq('user_id', auth.user.id)
      .order('created_at', { ascending: false });

    const ticketIds = (tickets || []).map((t: any) => t.id);
    let messages: any[] = [];
    if (ticketIds.length > 0) {
      const { data: msgs } = await admin
        .from('ticket_messages')
        .select('*')
        .in('ticket_id', ticketIds)
        .eq('is_internal_note', false)
        .order('created_at', { ascending: true });
      messages = msgs || [];
    }

    return NextResponse.json({ tickets: tickets || [], messages });
  } catch {
    return NextResponse.json({ tickets: [], messages: [] });
  }
}

export async function POST(req: Request) {
  const auth = await requireAuthenticatedUser();
  if (auth.errorResponse) return auth.errorResponse;

  try {
    const body = await req.json();
    const admin = createAdminClient();

    if (body.action === 'reply') {
      const ticketId = String(body.ticketId || '');
      const message = sanitizeText(body.message, 2000);
      if (!ticketId || !message) {
        return NextResponse.json({ error: 'Ticket and message are required' }, { status: 400 });
      }

      const { data: ticket } = await admin
        .from('support_tickets')
        .select('id, user_id')
        .eq('id', ticketId)
        .maybeSingle();

      if (!ticket || ticket.user_id !== auth.user.id) {
        return NextResponse.json({ error: 'Forbidden' }, { status: 403 });
      }

      const { data: msg } = await admin
        .from('ticket_messages')
        .insert({
          ticket_id: ticketId,
          sender_id: auth.user.id,
          message,
          is_internal_note: false,
        })
        .select()
        .single();

      return NextResponse.json({ message: msg });
    }

    const subject = sanitizeText(body.subject, 160);
    const category = sanitizeText(body.category || 'technical', 40);
    const priority = ['low', 'medium', 'high', 'urgent'].includes(String(body.priority))
      ? String(body.priority)
      : 'medium';
    const message = sanitizeText(body.message, 2000);

    if (!subject || !message) {
      return NextResponse.json({ error: 'Subject and message are required' }, { status: 400 });
    }

    const fallbackTicket = {
      id: `tkt_${Date.now()}`,
      user_id: auth.user.id,
      subject,
      category,
      priority,
      status: 'open',
      created_at: new Date().toISOString(),
    };

    const { data: created, error } = await admin
      .from('support_tickets')
      .insert({ user_id: auth.user.id, subject, category, priority, status: 'open' })
      .select()
      .single();

    if (!error && created) {
      await admin.from('ticket_messages').insert({
        ticket_id: created.id,
        sender_id: auth.user.id,
        message,
        is_internal_note: false,
      });
      return NextResponse.json({ ticket: created, persisted: true });
    }

    return NextResponse.json({ ticket: fallbackTicket, persisted: false });
  } catch (err: any) {
    return NextResponse.json({ error: err?.message || 'Support request failed' }, { status: 400 });
  }
}
