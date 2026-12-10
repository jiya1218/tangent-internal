'use client';

import { useState } from 'react';
import { ShieldCheck, Award, Zap, Layers, Sparkles, X, CheckCircle2, AlertCircle, Info, ArrowRight } from 'lucide-react';
import { ScrollReveal } from '@/components/ui/scroll-reveal';

interface ScoreProps {
  overallGeoScore?: number;
  schemaScore?: number;
  citationScore?: number;
  entityScore?: number;
  readabilityScore?: number;
  shareOfVoice?: number;
  modelSummary?: Array<{ modelLabel: string; mentionedCount: number; totalCount: number }>;
  isDark?: boolean;
}

export function AeoScoreCard({
  overallGeoScore = 0,
  schemaScore = 0,
  citationScore = 0,
  entityScore = 0,
  readabilityScore = 0,
  shareOfVoice = 0,
  modelSummary = [],
  isDark = false,
}: ScoreProps) {
  const [activeMetricModal, setActiveMetricModal] = useState<string | null>(null);

  const safeOverallGeo = overallGeoScore ?? 0;
  const safeSchema = schemaScore ?? 0;
  const safeCitation = citationScore ?? 0;
  const safeEntity = entityScore ?? 0;
  const safeReadability = readabilityScore ?? 0;
  const safeSoV = shareOfVoice ?? 0;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'from-emerald-500 to-teal-400 text-emerald-500';
    if (score >= 50) return 'from-[#B9732F] to-[#E5A956] text-[#B9732F]';
    return 'from-red-500 to-amber-500 text-red-500';
  };

  const metricDetails: Record<string, any> = {
    overall: {
      title: 'Overall GEO Score',
      score: safeOverallGeo,
      icon: Award,
      color: 'cyan',
      description: 'Audit score evaluating site health across Technical SEO, Content Quality, Structured Data, and AI Readability.',
      breakdown: [
        { label: 'Structured Data Health', value: `${safeSchema}/100`, status: safeSchema >= 50 ? 'passed' : 'failed' },
        { label: 'Content Quality & Headings', value: `${safeReadability}/100`, status: safeReadability >= 50 ? 'passed' : 'failed' },
        { label: 'Entity Disambiguation & Keyphrases', value: `${safeEntity}/100`, status: safeEntity >= 50 ? 'passed' : 'failed' },
        { label: 'AI Search Visibility (Share of Voice)', value: `${safeSoV}%`, status: safeSoV > 0 ? 'passed' : 'failed' },
      ],
      recommendations: [
        'Implement FAQPage JSON-LD schema markup to directly target AI snippet answer boxes.',
        'Increase entity density in subheadings to improve vector embedding similarity scores.',
      ]
    },
    sov: {
      title: 'AI Share of Voice (SOV)',
      score: `${safeSoV}%`,
      icon: Zap,
      color: 'blue',
      description: 'Percentage of unbranded buyer intent queries where your brand is organically cited across live AI & Web engines.',
      breakdown: modelSummary.length > 0
        ? modelSummary.map((ms) => ({
            label: ms.modelLabel,
            value: ms.mentionedCount > 0 ? `${ms.mentionedCount}/${ms.totalCount} Cited` : 'Unranked',
            status: ms.mentionedCount > 0 ? 'passed' : 'failed',
          }))
        : [
            { label: 'Claude Sonnet 4.5', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
            { label: 'ChatGPT / OpenAI GPT', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
            { label: 'Perplexity Web Sonar', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
            { label: 'Google Gemma 3', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
            { label: 'DeepSeek V3', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
            { label: 'Amazon Nova Pro', value: safeSoV > 0 ? 'Cited' : 'Unranked', status: safeSoV > 0 ? 'passed' : 'failed' },
          ],
      recommendations: [
        'Publish direct-answer summaries and comparison tables at the top of key product pages.',
        'Build authoritative entity citations across Wikidata, Wikipedia, Reddit, and industry directories.',
      ]
    },
    schema: {
      title: 'JSON-LD Schema Score',
      score: safeSchema,
      icon: Layers,
      color: 'purple',
      description: 'Structural JSON-LD schema validation measuring machine-readable structured data.',
      breakdown: [
        { label: 'Organization / WebSite Schema', value: safeSchema >= 30 ? 'Detected' : 'Missing', status: safeSchema >= 30 ? 'passed' : 'failed' },
        { label: 'FAQPage Structured Data', value: safeSchema >= 60 ? 'Implemented' : 'Missing', status: safeSchema >= 60 ? 'passed' : 'failed' },
        { label: 'Product / SoftwareApp Schema', value: safeSchema >= 80 ? 'Implemented' : 'Missing', status: safeSchema >= 80 ? 'passed' : 'failed' },
      ],
      recommendations: [
        'Add FAQPage JSON-LD schema containing Q&A pairs directly matching buyer questions.',
        'Add sameAs attributes linking your official social profiles and Wikipedia/Wikidata entities.',
      ]
    },
    entity: {
      title: 'Entity & Readability Score',
      score: safeEntity,
      icon: ShieldCheck,
      color: 'emerald',
      description: 'Entity keyphrases density, structural H1/H2 header formatting, and NLP readability index.',
      breakdown: [
        { label: 'Single <h1> Tag Validation', value: safeReadability >= 40 ? 'Valid' : 'Warning', status: safeReadability >= 40 ? 'passed' : 'failed' },
        { label: 'Q&A <h2> Subheading Structure', value: safeReadability >= 60 ? 'Good' : 'Needs Work', status: safeReadability >= 60 ? 'passed' : 'failed' },
        { label: 'Core Entity Word Frequency Density', value: safeEntity >= 50 ? 'High' : 'Low', status: safeEntity >= 50 ? 'passed' : 'failed' },
      ],
      recommendations: [
        'Ensure exactly one <h1> heading per page containing primary industry keywords.',
        'Format <h2> tags as direct questions that LLMs parse for answer snippets.',
      ]
    }
  };

  const selectedData = activeMetricModal ? metricDetails[activeMetricModal] : null;

  return (
    <>
      <ScrollReveal variant="fadeUp" duration={0.55} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Overall GEO Score Card */}
        <div
          onClick={() => setActiveMetricModal('overall')}
          className={`p-4 sm:p-5 rounded-2xl border ${
            isDark ? 'bg-[#13151A] border-white/10 hover:border-[#C88339]/50' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)] hover:border-[#C88339]'
          } relative overflow-hidden cursor-pointer transition-all duration-300 group`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} uppercase tracking-wider`}>Overall GEO Score</span>
            <Award className={`w-4 h-4 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} group-hover:scale-110 transition-transform`} />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className={`text-2xl font-extrabold ${isDark ? 'champagne-gradient-text' : 'text-[#17181C]'}`}>
              {safeOverallGeo}
            </span>
            <span className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-xs font-semibold`}>/ 100</span>
          </div>
          <div className={`mt-2.5 w-full ${isDark ? 'bg-[#0C0E12]' : 'bg-[#EFE9DC]'} h-1.5 rounded-full overflow-hidden`}>
            <div
              className="h-full bg-gradient-to-r from-[#B26C26] to-[#E5A956] transition-all duration-1000"
              style={{ width: `${safeOverallGeo}%` }}
            />
          </div>
          <p className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-[11px] font-medium mt-2.5 flex items-center justify-between`}>
            <span>Direct Answer Readiness</span>
            <span className={`${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} font-semibold group-hover:underline`}>Breakdown →</span>
          </p>
        </div>

        {/* Share of Voice Card */}
        <div
          onClick={() => setActiveMetricModal('sov')}
          className={`p-4 sm:p-5 rounded-2xl border ${
            isDark ? 'bg-[#13151A] border-white/10 hover:border-[#C88339]/50' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)] hover:border-[#C88339]'
          } relative overflow-hidden cursor-pointer transition-all duration-300 group`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} uppercase tracking-wider`}>AI Share of Voice</span>
            <Zap className={`w-4 h-4 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} group-hover:scale-110 transition-transform`} />
          </div>
          <div className="mt-2.5 flex items-baseline gap-2">
            <span className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-[#17181C]'}`}>{safeSoV}%</span>
            <span className={`text-[11px] font-semibold ${safeSoV > 0 ? (isDark ? 'text-[#E5A956]' : 'text-[#B9732F]') : 'text-[#8C8A84]'}`}>
              {safeSoV > 0 ? 'Organic Citations' : '0% Mentions'}
            </span>
          </div>
          <div className={`mt-2.5 w-full ${isDark ? 'bg-[#0C0E12]' : 'bg-[#EFE9DC]'} h-1.5 rounded-full overflow-hidden`}>
            <div
              className="h-full bg-gradient-to-r from-[#B26C26] to-[#E5A956] transition-all duration-1000"
              style={{ width: `${safeSoV}%` }}
            />
          </div>
          <p className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-[11px] font-medium mt-2.5 flex items-center justify-between`}>
            <span>Prompts citing brand</span>
            <span className={`${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} font-semibold group-hover:underline`}>Breakdown →</span>
          </p>
        </div>

        {/* Schema Score Card */}
        <div
          onClick={() => setActiveMetricModal('schema')}
          className={`p-4 sm:p-5 rounded-2xl border ${
            isDark ? 'bg-[#13151A] border-white/10 hover:border-[#C88339]/50' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)] hover:border-[#C88339]'
          } relative overflow-hidden cursor-pointer transition-all duration-300 group`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} uppercase tracking-wider`}>Schema Markup</span>
            <Layers className={`w-4 h-4 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} group-hover:scale-110 transition-transform`} />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-[#17181C]'}`}>{safeSchema}</span>
            <span className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-xs font-semibold`}>/ 100</span>
          </div>
          <div className={`mt-2.5 w-full ${isDark ? 'bg-[#0C0E12]' : 'bg-[#EFE9DC]'} h-1.5 rounded-full overflow-hidden`}>
            <div
              className="h-full bg-[#B87333] transition-all duration-1000"
              style={{ width: `${safeSchema}%` }}
            />
          </div>
          <p className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-[11px] font-medium mt-2.5 flex items-center justify-between`}>
            <span>Structured Data Coverage</span>
            <span className={`${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} font-semibold group-hover:underline`}>Breakdown →</span>
          </p>
        </div>

        {/* Entity Score Card */}
        <div
          onClick={() => setActiveMetricModal('entity')}
          className={`p-4 sm:p-5 rounded-2xl border ${
            isDark ? 'bg-[#13151A] border-white/10 hover:border-[#C88339]/50' : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)] hover:border-[#C88339]'
          } relative overflow-hidden cursor-pointer transition-all duration-300 group`}
        >
          <div className="flex items-center justify-between">
            <span className={`text-[11px] font-semibold ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} uppercase tracking-wider`}>Entity &amp; Structure</span>
            <ShieldCheck className={`w-4 h-4 ${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} group-hover:scale-110 transition-transform`} />
          </div>
          <div className="mt-2.5 flex items-baseline gap-1.5">
            <span className={`text-2xl font-extrabold ${isDark ? 'text-white' : 'text-[#17181C]'}`}>{safeEntity}</span>
            <span className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-xs font-semibold`}>/ 100</span>
          </div>
          <div className={`mt-2.5 w-full ${isDark ? 'bg-[#0C0E12]' : 'bg-[#EFE9DC]'} h-1.5 rounded-full overflow-hidden`}>
            <div
              className="h-full bg-[#C7A15A] transition-all duration-1000"
              style={{ width: `${safeEntity}%` }}
            />
          </div>
          <p className={`${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'} text-[11px] font-medium mt-2.5 flex items-center justify-between`}>
            <span>Vector Entity Density</span>
            <span className={`${isDark ? 'text-[#E5A956]' : 'text-[#B9732F]'} font-semibold group-hover:underline`}>Breakdown →</span>
          </p>
        </div>
      </ScrollReveal>

      {/* METRIC DETAIL BREAKDOWN MODAL */}
      {selectedData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-md animate-fade-in">
          <div className={`w-full max-w-lg rounded-2xl border p-5 shadow-2xl ${
            isDark ? 'bg-[#121419] border-white/10 text-white' : 'bg-white border-[#E4E5E9] text-[#181818]'
          } relative space-y-4`}>
            
            {/* Modal Header */}
            <div className={`flex items-center justify-between border-b pb-3 ${isDark ? 'border-white/10' : 'border-[#E4E5E9]'}`}>
              <div className="flex items-center gap-3">
                <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${
                  isDark ? 'bg-[#181A22] text-[#E5A956] border border-white/10' : 'bg-[#F7F7F9] text-[#B9732F] border border-[#E4E5E9]'
                }`}>
                  <selectedData.icon className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="text-base font-extrabold">{selectedData.title}</h3>
                  <p className={`text-xs ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'} font-medium`}>Metric Score: {selectedData.score}</p>
                </div>
              </div>
              <button
                onClick={() => setActiveMetricModal(null)}
                className={`p-1.5 rounded-xl border ${isDark ? 'border-white/10 hover:bg-white/5 text-[#9CA3AF] hover:text-white' : 'border-[#E4E5E9] hover:bg-[#F7F7F9]'} transition-all`}
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Description */}
            <p className={`text-xs ${isDark ? 'text-[#CFCFCF]' : 'text-slate-700'} font-medium leading-relaxed`}>
              {selectedData.description}
            </p>

            {/* Detailed Checks Breakdown */}
            <div className="space-y-2">
              <h4 className={`text-xs font-extrabold uppercase tracking-wider ${isDark ? 'text-[#9E9E9E]' : 'text-slate-500'}`}>Evaluation Checks:</h4>
              <div className="space-y-2">
                {selectedData.breakdown.map((item: any, idx: number) => (
                  <div key={idx} className={`p-3 rounded-xl border flex items-center justify-between text-xs ${
                    isDark ? 'bg-[#0A0A0A] border-[#2A2A2A]' : 'bg-slate-50 border-slate-200'
                  }`}>
                    <div className="flex items-center gap-2">
                      {item.status === 'passed' ? (
                        <CheckCircle2 className={`w-4 h-4 ${isDark ? 'text-[#D4AF37]' : 'text-emerald-500'} shrink-0`} />
                      ) : (
                        <AlertCircle className="w-4 h-4 text-amber-500 shrink-0" />
                      )}
                      <span className="font-semibold">{item.label}</span>
                    </div>
                    <span className={`px-2 py-0.5 rounded text-[11px] font-bold ${
                      item.status === 'passed'
                        ? (isDark ? 'bg-[#D4AF37]/10 text-[#D4AF37] border border-[#D4AF37]/30' : 'bg-emerald-500/10 text-emerald-600 border border-emerald-500/20')
                        : 'bg-amber-500/10 text-amber-600 border border-amber-500/20'
                    }`}>
                      {item.value}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Actionable Fixes */}
            <div className={`p-4 rounded-2xl border ${
              isDark ? 'bg-[#1A1815] border-[#E5A956]/30' : 'bg-[#FBF3E4] border-[#E5A956]/40'
            } space-y-2`}>
              <h4 className={`text-xs font-black ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'} uppercase tracking-wider flex items-center gap-1.5`}>
                <Sparkles className="w-3.5 h-3.5" /> Actionable Optimization Advice
              </h4>
              <ul className="space-y-1.5 text-xs">
                {selectedData.recommendations.map((rec: string, rIdx: number) => (
                  <li key={rIdx} className="flex items-start gap-2">
                    <ArrowRight className={`w-3.5 h-3.5 ${isDark ? 'text-[#E5A956]' : 'text-[#9E5D1D]'} shrink-0 mt-0.5`} />
                    <span className={isDark ? 'text-[#CFCFCF]' : ''}>{rec}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Modal Footer */}
            <div className="pt-2 text-right">
              <button
                onClick={() => setActiveMetricModal(null)}
                className="px-5 py-2.5 rounded-xl luxury-btn-primary text-xs font-bold transition-all"
              >
                Close Breakdown
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
