'use client';

import React, { useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { LifeBuoy, Send, MessageSquare } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function SupportCenterPage() {
  const { isDark } = useTheme();
  const qc = useQueryClient();

  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('technical');
  const [priority, setPriority] = useState('medium');
  const [message, setMessage] = useState('');
  const [localTickets, setLocalTickets] = useState<any[]>([]);

  const ticketQuery = useQuery({
    queryKey: ['support_tickets'],
    queryFn: async () => {
      const res = await fetch('/api/support/tickets');
      if (!res.ok) throw new Error('Failed');
      return res.json();
    },
  });

  const tickets = [...localTickets, ...(ticketQuery.data?.tickets || [])];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!subject.trim() || !message.trim()) return;
    const res = await fetch('/api/support/tickets', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ subject, category, priority, message }),
    });
    const data = await res.json();
    if (res.ok && data.ticket) {
      setLocalTickets((prev) => [data.ticket, ...prev]);
      await qc.invalidateQueries({ queryKey: ['support_tickets'] });
      toast.success('Support ticket created. Our agency success team will respond shortly.');
      setSubject('');
      setMessage('');
    } else {
      toast.error(data.error || 'Could not submit ticket');
    }
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Agency Support Center"
        title="Priority Support Tickets & Onboarding Help"
        subtitle="Submit technical, billing, or client onboarding requests directly to TangentCore’s engineering & partner success team."
        icon={LifeBuoy}
      />

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form
          onSubmit={handleSubmit}
          className={`lg:col-span-5 p-6 rounded-3xl border space-y-4 ${
            isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'
          }`}
        >
          <h3 className="text-lg font-bold">Open New Ticket</h3>
          <input
            type="text"
            required
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            placeholder="Ticket subject..."
            className={`w-full px-4 py-2.5 rounded-xl border text-xs ${
              isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}
          />
          <div className="grid grid-cols-2 gap-3">
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            >
              <option value="technical">Technical</option>
              <option value="billing">Billing &amp; Plan</option>
              <option value="feature_request">Feature Request</option>
              <option value="account">Account</option>
            </select>
            <select
              value={priority}
              onChange={(e) => setPriority(e.target.value)}
              className={`px-3 py-2.5 rounded-xl border text-xs ${
                isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
              }`}
            >
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="urgent">Urgent</option>
            </select>
          </div>
          <textarea
            rows={5}
            required
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            placeholder="Describe your question or client domain issue..."
            className={`w-full p-4 rounded-xl border text-xs ${
              isDark ? 'bg-[#0B0C10] border-white/10 text-white' : 'bg-[#F7F7F9] border-[#E4E5E9]'
            }`}
          />
          <button type="submit" className="w-full py-3 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-2">
            <Send className="w-3.5 h-3.5" /> Submit Ticket
          </button>
        </form>

        <div className={`lg:col-span-7 p-6 rounded-3xl border space-y-4 ${isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9]'}`}>
          <h3 className="text-lg font-bold">Your Agency Tickets ({tickets.length})</h3>
          <div className="space-y-3">
            {tickets.length === 0 ? (
              <p className="text-xs opacity-70">No open support tickets.</p>
            ) : (
              tickets.map((t) => (
                <div key={t.id} className={`p-4 rounded-2xl border flex items-center justify-between ${isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'}`}>
                  <div>
                    <div className="text-xs font-bold">{t.subject}</div>
                    <div className="text-[10px] font-mono text-[#E5A956] uppercase">
                      {t.category} • {t.priority} • {t.status}
                    </div>
                  </div>
                  <MessageSquare className="w-4 h-4 text-[#E5A956]" />
                </div>
              ))
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
