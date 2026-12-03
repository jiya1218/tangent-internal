'use client';

import React, { useState } from 'react';
import { BarChart3, Download, Sparkles, Printer, CheckCircle2 } from 'lucide-react';
import { toast } from 'sonner';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';
import { WorkspaceHeader } from '@/components/workspace/workspace-header';

export default function ClientReportsPage() {
  const { isDark } = useTheme();
  const { activeProject } = useAgencyWorkspace();
  const [selectedPeriod, setSelectedPeriod] = useState<'30d' | '90d'>('30d');

  const brandName = activeProject?.brand_name || activeProject?.name || 'Client Brand';
  const domain = activeProject?.domain || 'clientbrand.com';

  const reportSections = [
    {
      id: 'aeo',
      title: 'AI Search & Citation Executive Report',
      summary: `Multi-LLM citation velocity, Share of Voice across ChatGPT, Gemini, Perplexity, Claude, Grok & DeepSeek for ${brandName}.`,
      metrics: [
        { label: 'AI Visibility Score', value: '84/100' },
        { label: 'Citation Share Lift', value: '+42%' },
        { label: 'Models Citing Brand', value: '5 / 6' },
      ],
    },
    {
      id: 'seo',
      title: 'Technical SEO & Core Web Vitals Report',
      summary: 'Schema coverage, crawl health, LCP/INP vitals, and target keyword ranking movements.',
      metrics: [
        { label: 'Technical Health', value: '91/100' },
        { label: 'Schema Coverage', value: '94%' },
        { label: 'Top-10 Keywords', value: '18' },
      ],
    },
    {
      id: 'leads',
      title: 'Pipeline, Outreach & Content ROI Report',
      summary: 'Inbound AI referral conversions, published GEO articles, backlink wins, and social campaign momentum.',
      metrics: [
        { label: 'AI Referral Leads', value: '+68%' },
        { label: 'Published Articles', value: '12' },
        { label: 'Verified Backlinks', value: '19' },
      ],
    },
  ];

  const handleDownloadReport = (title: string, summary: string, metrics: { label: string; value: string }[]) => {
    const content = [
      '====================================================================',
      'TANGENTCORE AGENCY EXECUTIVE CLIENT REPORT',
      `Client: ${brandName} (${domain})`,
      `Reporting Window: Last ${selectedPeriod === '30d' ? '30 Days' : '90 Days'}`,
      `Generated: ${new Date().toUTCString()}`,
      '====================================================================',
      '',
      `SECTION: ${title}`,
      summary,
      '',
      'KEY METRICS:',
      ...metrics.map((m) => `- ${m.label}: ${m.value}`),
      '',
      'Powered by TangentCore Agency Growth OS (tangentcore.in)',
    ].join('\n');

    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `tangentcore-report-${domain}-${selectedPeriod}.txt`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success(`Downloaded ${title}`);
  };

  return (
    <div className="space-y-6">
      <WorkspaceHeader
        badge="Client Executive Reporting"
        title="Retainer-Ready Agency Reports & Exports"
        subtitle={`Generate clear, client-ready reports proving AI visibility, lead attribution, SEO health, and content ROI for ${brandName}.`}
        icon={BarChart3}
        actions={
          <div className="flex items-center gap-2">
            {(['30d', '90d'] as const).map((p) => (
              <button
                key={p}
                onClick={() => setSelectedPeriod(p)}
                className={`px-3.5 py-2 rounded-xl text-xs font-mono font-bold border ${
                  selectedPeriod === p
                    ? 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
                    : isDark
                    ? 'bg-[#121419] border-white/10 text-[#9CA3AF]'
                    : 'bg-white border-[#E4E5E9]'
                }`}
              >
                {p.toUpperCase()}
              </button>
            ))}
            <button
              onClick={() => window.print()}
              className="px-4 py-2 rounded-xl luxury-btn-primary text-xs font-bold flex items-center gap-1.5"
            >
              <Printer className="w-3.5 h-3.5" />
              <span>Print PDF</span>
            </button>
          </div>
        }
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {reportSections.map((rep) => (
          <div
            key={rep.id}
            className={`p-6 rounded-3xl border flex flex-col justify-between space-y-6 ${
              isDark ? 'bg-[#121419] border-white/10' : 'bg-white border-[#E4E5E9] shadow-lg'
            }`}
          >
            <div className="space-y-3">
              <span className="inline-flex items-center gap-1.5 text-[10px] font-mono font-bold uppercase text-[#E5A956]">
                <Sparkles className="w-3 h-3" /> Client Deliverable
              </span>
              <h3 className="text-xl font-extrabold">{rep.title}</h3>
              <p className={`text-xs leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>{rep.summary}</p>
              <div className="grid grid-cols-3 gap-2 pt-2">
                {rep.metrics.map((m) => (
                  <div key={m.label} className={`p-3 rounded-xl border text-center ${isDark ? 'bg-[#0B0C10] border-white/10' : 'bg-[#F7F7F9] border-[#E4E5E9]'}`}>
                    <div className="text-base font-black text-[#E5A956]">{m.value}</div>
                    <div className="text-[10px] opacity-75">{m.label}</div>
                  </div>
                ))}
              </div>
            </div>

            <button
              onClick={() => handleDownloadReport(rep.title, rep.summary, rep.metrics)}
              className="w-full py-3 rounded-xl luxury-btn-secondary text-xs font-bold flex items-center justify-center gap-2"
            >
              <Download className="w-3.5 h-3.5" />
              <span>Export Client Report</span>
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
