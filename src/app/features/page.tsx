'use client';

import React from 'react';
import Link from 'next/link';
import { 
  Sparkles, CheckCircle2, ArrowRight, ShieldCheck, Layers, Bot, Cpu, BarChart3, 
  Search, Lock, Zap, FileText, Globe, RefreshCw, Terminal, Eye, Award
} from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { Navbar } from '@/components/navbar';
import { Footer } from '@/components/footer';
import { AiBackground } from '@/components/ui/ai-background';
import { ScrollProgress } from '@/components/ui/scroll-progress';

export default function FeaturesPage() {
  const { isDark } = useTheme();

  const featureModules = [
    {
      icon: Eye,
      title: 'Multi-Client AI Visibility Dashboard',
      subtitle: 'Audit Prospects & Monitor Client Accounts in One Place',
      desc: 'Give your agency a unified command center across every major Large Language Model. Benchmark how often prospects and clients appear in AI-generated buyer answers and track monthly retainer progress.',
      features: ['Client AI Visibility Score', 'Prospect Pitch Snapshots', '6-LLM Performance Matrix', 'Historical Retainer Trends', 'Executive Client Views', '9-Section PDF Exports'],
    },
    {
      icon: Sparkles,
      title: 'AI Citation & Lead Intelligence',
      subtitle: 'Turn AI Mentions Into Qualified Pipeline',
      desc: 'Understand when, where, and why AI engines cite your clients—or their competitors. Pinpoint high-converting buyer prompts so your agency can capture direct inbound leads from ChatGPT and Perplexity.',
      features: ['Citation Frequency Tracking', 'Source Attribution Analysis', 'Buyer-Intent Prompt Discovery', 'Lead Funnel Mapping', 'Authority Signal Checks', 'Citation Growth Reports'],
    },
    {
      icon: BarChart3,
      title: 'Competitor Displacement Briefs',
      subtitle: 'Close Retainers by Exposing Competitor Wins',
      desc: 'Show prospects exactly which rivals are winning ChatGPT recommendations in their niche. Deliver data-backed displacement roadmaps that make signing your agency retainer an obvious ROI decision.',
      features: ['4-Competitor Benchmarking', 'Share of Voice Comparison', 'Citation Gap Exposure', 'Recommendation Tracking', 'Sales Pitch Evidence', 'Opportunity Scoring'],
    },
    {
      icon: Bot,
      title: 'Automated GEO Execution',
      subtitle: 'Deliver Technical Optimization Without Extra Headcount',
      desc: 'Receive prioritized, ready-to-deploy GEO fixes for every client domain—from JSON-LD schema auto-repair to entity optimization—so small agency teams deliver enterprise-grade results.',
      features: ['JSON-LD Auto-Repair', 'Entity Mapping Fixes', 'llms.txt Generation', 'Semantic Gap Detection', 'Priority Action Queue', 'Client Readiness Scores'],
    },
    {
      icon: Layers,
      title: 'Answer Engine Optimisation (AEO)',
      subtitle: 'Win High-Intent Conversational Buyer Queries',
      desc: 'Structure client landing pages, comparison tables, and FAQ schemas to match the exact synthesis patterns used by ChatGPT, Gemini, Perplexity, and Claude.',
      features: ['Buyer-Question Structuring', 'AI Answer Readiness', 'FAQPage Schema Studio', 'Conversational Copy Briefs', 'Query Fan-Out Simulation', 'Authority Reinforcement'],
    },
    {
      icon: ShieldCheck,
      title: 'Prospect & Brand Audit Matrix',
      subtitle: 'Generate 60-Second Audits That Win Sales Calls',
      desc: 'Run an instant 106-signal audit on any prospect domain before a pitch call. Extract logos, executive summaries, competitor snapshots, and E-E-A-T gaps to prove immediate value.',
      features: ['60-Second Prospect Scan', 'Real Logo & Entity Extraction', 'E-E-A-T Trust Scorecard', 'Knowledge Graph Check', 'AI Trust Signals', 'Pitch-Ready Action Plan'],
    },
    {
      icon: FileText,
      title: 'AI Context & Content Intelligence',
      subtitle: 'Make Client Pages Effortless for LLMs to Cite',
      desc: 'Strip DOM clutter into clean LLM-ready markdown, optimize conversational meta tags, and fill semantic topic gaps so answer engines cite your clients accurately.',
      features: ['Clean Markdown Extraction', 'LLM Meta Optimization', 'Topic Coverage Audits', 'Semantic Gap Detection', 'AI Readability Scoring', 'Content Recommendations'],
    },
    {
      icon: RefreshCw,
      title: 'Client Pipeline & ROI Estimator',
      subtitle: 'Quantify Lead & Revenue Lift Before They Sign',
      desc: 'Project the exact traffic, qualified lead growth, and revenue multiplier your client gains by capturing AI search citations—making retainer pricing easy to justify.',
      features: ['Pipeline ROI Forecasting', 'Retainer Value Justification', 'Lead Growth Projections', 'Citation Revenue Estimator', 'Traffic Lift Modeling', 'Sales-Ready Business Cases'],
    },
    {
      icon: Zap,
      title: 'Continuous Multi-Model Monitoring',
      subtitle: 'Never Get Blindsided by Competitor Shifts',
      desc: 'AI answers change weekly. TangentCore monitors your client domains across 6 AI engines, surfacing citation drops, new competitor threats, and fresh lead opportunities automatically.',
      features: ['24/7 Engine Tracking', 'Citation Shift Alerts', 'Weekly Client Digests', 'Competitor Threat Detection', 'Share of Voice Trends', 'Automated Notifications'],
    },
    {
      icon: Award,
      title: 'Client-Ready Executive Reporting',
      subtitle: 'Prove Retainer Value & Maximize Account Retention',
      desc: 'Deliver sleek 9-section PDF executive reports via email or WhatsApp that clearly prove AI visibility gains, competitor wins, and inbound pipeline impact every month.',
      features: ['9-Section Executive PDF', 'WhatsApp & Email Delivery', 'Multi-Client Dashboards', 'Scheduled Summaries', 'Retainer KPI Tracking', 'Executive Presentation Ready'],
    },
  ];

  const integrations = [
    'Google Search Console', 'Google Analytics 4', 'Ahrefs', 'Semrush', 'Slack', 'Zapier', 'REST API', 'Webhooks'
  ];

  const securityFeatures = [
    'End-to-End Encryption', 'Role-Based Access Control', 'Secure Authentication', 'Audit Logs', 'Enterprise Infrastructure', 'Privacy by Design'
  ];

  return (
    <div className={`min-h-screen flex flex-col font-sans relative transition-colors duration-500 ${
      isDark ? 'bg-[#0B0B0C] text-[#F6F6F4]' : 'bg-[#FCFCFB] text-[#181818]'
    }`}>
      <ScrollProgress />
      <AiBackground isDark={isDark} />
      <Navbar ctaText="Book a Demo" ctaHref="/contact" />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-16 sm:py-24 relative z-10 space-y-20">
        
        {/* Hero Section */}
        <div className="text-center space-y-6 max-w-4xl mx-auto">
          <div className={`inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full border text-xs font-mono font-bold ${
            isDark ? 'bg-[#121315] border-white/10 text-[#C7A15A]' : 'bg-[#F6F5F3] border-[#E5E3DF] text-[#B87333]'
          } shadow-sm`}>
            <Cpu className="w-3.5 h-3.5 text-[#C7A15A]" />
            <span className="uppercase tracking-wider">AGENCY PLATFORM CAPABILITIES</span>
          </div>

          <h1 className={`text-4xl sm:text-6xl font-extrabold tracking-tight ${isDark ? 'text-white' : 'text-[#181818]'}`}>
            The AI Visibility &amp; Growth OS Built for Agencies
          </h1>

          <p className={`text-lg sm:text-xl leading-relaxed ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
            Win bigger retainers, prove undeniable ROI, and capture high-intent leads across ChatGPT, Google AI, Gemini, Claude, Perplexity, DeepSeek, and Grok.
          </p>

          <p className={`text-sm sm:text-base leading-relaxed ${isDark ? 'text-[#B7B7B5]/80' : 'text-[#5C5C5C]/80'} max-w-3xl mx-auto`}>
            TangentCore combines 60-second prospect audits, citation intelligence, competitor displacement playbooks, and automated schema repair into one unified agency platform—turning AI search into your highest-margin service line.
          </p>

          <div className="pt-4 flex flex-wrap items-center justify-center gap-4">
            <Link
              href="/contact"
              className="px-8 py-4 rounded-2xl luxury-btn-primary font-bold text-sm shadow-xl hover:scale-105 transition-transform flex items-center gap-2"
            >
              <span>Book Agency Demo</span>
              <ArrowRight className="w-4 h-4" />
            </Link>
            <Link
              href="/tools/brand-auditor"
              className={`px-8 py-4 rounded-2xl border text-sm font-bold ${
                isDark ? 'bg-[#121315] border-white/10 text-white hover:border-[#C7A15A]' : 'bg-white border-[#E5E3DF] text-[#181818] hover:border-[#B87333]'
              } transition-all`}
            >
              Run Free Prospect Audit
            </Link>
          </div>
        </div>

        {/* Feature Grid */}
        <div className="space-y-12">
          <div className="text-center space-y-3">
            <h2 className="text-3xl font-extrabold">Agency Platform Capabilities</h2>
            <p className={`text-sm ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'} max-w-2xl mx-auto`}>
              Everything your agency needs to pitch prospects with live AI data, automate technical GEO fulfillment, and scale client lead generation.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            {featureModules.map((mod, idx) => {
              const Icon = mod.icon;
              return (
                <div
                  key={idx}
                  className={`p-8 rounded-3xl border ${
                    isDark ? 'bg-[#121315] border-white/10 hover:border-[#C7A15A]/40' : 'bg-white border-[#E5E3DF] hover:border-[#B87333]/40'
                  } space-y-6 shadow-xl transition-all hover:scale-[1.01]`}
                >
                  <div className="flex items-center gap-3">
                    <div className="p-3 rounded-2xl bg-[#C7A15A]/20 border border-[#C7A15A]/30 text-[#C7A15A]">
                      <Icon className="w-6 h-6" />
                    </div>
                    <div>
                      <h3 className="text-xl font-bold">{mod.title}</h3>
                      <span className="text-xs font-mono text-[#C7A15A] block">{mod.subtitle}</span>
                    </div>
                  </div>

                  <p className={`text-sm ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'} leading-relaxed`}>
                    {mod.desc}
                  </p>

                  <div className="grid grid-cols-2 gap-2 pt-2 border-t border-white/10">
                    {mod.features.map((feat, fIdx) => (
                      <div key={fIdx} className="flex items-center gap-2 text-xs font-medium">
                        <CheckCircle2 className="w-3.5 h-3.5 text-[#C7A15A] shrink-0" />
                        <span>{feat}</span>
                      </div>
                    ))}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* API & Integrations Section */}
        <div className={`p-10 rounded-3xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-white border-[#E5E3DF]'} space-y-8 shadow-2xl`}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-mono font-bold text-[#C7A15A] uppercase">
                <Terminal className="w-4 h-4" />
                <span>API & Integrations</span>
              </div>
              <h3 className="text-2xl font-bold">Connect With Your Existing Marketing Stack</h3>
              <p className={`text-sm ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'} leading-relaxed`}>
                Integrate TangentCore into your workflow and centralise AI visibility data alongside your existing analytics and reporting tools.
              </p>
              <div className="flex flex-wrap gap-2 pt-2">
                {integrations.map((item) => (
                  <span key={item} className="px-3 py-1.5 rounded-xl bg-[#C7A15A]/15 border border-[#C7A15A]/30 text-[#C7A15A] text-xs font-mono font-bold">
                    {item}
                  </span>
                ))}
              </div>
            </div>

            <div className="space-y-4">
              <div className="flex items-center gap-2.5 text-xs font-mono font-bold text-[#C7A15A] uppercase">
                <Lock className="w-4 h-4" />
                <span>Enterprise Security</span>
              </div>
              <h3 className="text-2xl font-bold">Security Built for Enterprise Teams</h3>
              <p className={`text-sm ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'} leading-relaxed`}>
                Protect your organisation with enterprise-grade infrastructure, secure authentication, encrypted communication, and privacy-first architecture.
              </p>
              <div className="grid grid-cols-2 gap-2 pt-2">
                {securityFeatures.map((sec) => (
                  <div key={sec} className="flex items-center gap-2 text-xs font-medium">
                    <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" />
                    <span>{sec}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        {/* Why TangentCore? */}
        <div className={`rounded-3xl p-10 sm:p-12 text-center space-y-6 shadow-2xl border ${
          isDark 
            ? 'luxury-gradient-card border-[#C7A15A]/40' 
            : 'bg-white border-[#E5E3DF]'
        }`}>
          <h2 className={`text-3xl font-extrabold ${isDark ? 'text-white' : 'text-[#181818]'}`}>Why Agencies Standardize on TangentCore</h2>
          <p className={`text-base max-w-2xl mx-auto leading-relaxed ${isDark ? 'text-[#E5E3DF]/80' : 'text-[#5C5C5C]'}`}>
            Traditional SEO tools only track blue links. <br />
            <strong>TangentCore helps your agency win accounts by showing clients how AI systems recommend them—and turning those recommendations into qualified pipeline.</strong>
          </p>
          <div className="pt-4 flex justify-center gap-4">
            <Link
              href="/contact"
              className="px-8 py-4 rounded-2xl luxury-btn-primary font-bold text-sm shadow-xl hover:scale-105 transition-transform"
            >
              Book Agency Demo
            </Link>
          </div>
        </div>

      </main>

      <Footer isDark={isDark} />
    </div>
  );
}
