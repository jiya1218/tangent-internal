'use client';

import { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import {
  Brain, Sparkles, ArrowRight, Bot, Zap, Layers, Sun, Moon, Search, Globe, ShieldCheck,
  CheckCircle2, TrendingUp, Building2, Cpu, Tag, Key, Star, ChevronRight, Check, Lock,
  BarChart3, Users, Sliders, Clock, ShoppingCart, HeartPulse, Landmark
} from 'lucide-react';
import { AiBackground } from '@/components/ui/ai-background';
import { ScrollProgress } from '@/components/ui/scroll-progress';
import { HeroAmbientCanvas } from '@/components/ui/hero-ambient-canvas';
import { AgencyPipelineDiagram } from '@/components/ui/agency-pipeline-diagram';
import { Footer } from '@/components/footer';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/ui/scroll-reveal';

import { useTheme } from '@/components/theme-provider';
import { Navbar } from '@/components/navbar';
import { BrandLogo } from '@/components/ui/brand-logo';
import { LeadCaptureModal } from '@/components/dashboard/lead-capture-modal';

export default function HomePage() {
  const { isDark, setIsDark } = useTheme();
  const [searchUrl, setSearchUrl] = useState('');
  const [isLeadModalOpen, setIsLeadModalOpen] = useState(false);
  const [pendingDomain, setPendingDomain] = useState('');
  const [activeIndustryTab, setActiveIndustryTab] = useState(0);
  const [activeFaq, setActiveFaq] = useState<number | null>(null);
  const router = useRouter();

  const handleHeroSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchUrl) {
      const clean = searchUrl.trim().toLowerCase().replace(/^(https?:\/\/)?(www\.)?/, '').replace(/\/$/, '');
      setPendingDomain(clean);
      setIsLeadModalOpen(true);
    }
  };

  const handleLeadSubmit = (leadData: {
    name: string;
    email: string;
    phone: string;
    sendEmail: boolean;
    sendWhatsapp: boolean;
  }) => {
    if (typeof window !== 'undefined') {
      sessionStorage.setItem('pendingScanUrl', pendingDomain);
      sessionStorage.setItem('pendingLeadName', leadData.name);
      sessionStorage.setItem('pendingLeadEmail', leadData.email);
      sessionStorage.setItem('pendingLeadPhone', leadData.phone);
      sessionStorage.setItem('pendingSendEmail', leadData.sendEmail ? '1' : '0');
      sessionStorage.setItem('pendingSendWhatsapp', leadData.sendWhatsapp ? '1' : '0');
    }
    setIsLeadModalOpen(false);
    router.push('/dashboard/aeo');
  };

  const industries = [
    {
      title: 'SEO & Performance Agencies',
      metrics: '3.8x Average Retainer Expansion',
      description: 'Add measurable AI Search & GEO intelligence to your core SEO service—expanding account value and elevating monthly client reporting.',
      features: ['60-second prospect pitch decks for discovery calls', 'Live citation tracking across 6 AI engines', 'Automated JSON-LD & entity gap remediation'],
      icon: Layers,
    },
    {
      title: 'Demand & Pipeline Teams',
      metrics: '4.5x Qualified Inbound Pipeline',
      description: 'Capture high-intent buyers asking ChatGPT and Perplexity who to shortlist—turning conversational discovery into warm pipeline for every client.',
      features: ['Commercial prompt & shortlist tracking', 'Competitor displacement content briefs', 'Interactive AI visibility audit lead funnels'],
      icon: TrendingUp,
    },
    {
      title: 'E-Commerce & D2C Studios',
      metrics: '94.2% AI Product Citation Share',
      description: 'Put your clients’ hero products and buying guides at the center of ChatGPT Shopping and Perplexity category answers.',
      features: ['Product & FAQPage schema automation', 'Agentic commerce & UCP readiness checks', 'Category recommendation share benchmarking'],
      icon: ShoppingCart,
    },
    {
      title: 'PR, Brand & Web Studios',
      metrics: '100% Executive Client Reporting',
      description: 'Prove the tangible search impact of every PR sprint, site launch, and editorial push with polished 9-section executive reports.',
      features: ['E-E-A-T & knowledge graph authority scoring', '1-click executive PDF & stakeholder export', 'Multi-domain portfolio health monitoring'],
      icon: Building2,
    },
  ];

  const faqs = [
    {
      q: 'How does TangentCore help agencies attract and retain clients?',
      a: 'Walk into any sales conversation with proof instead of promises. Run a 60-second scan on a prospect domain to show exactly where rivals get recommended in ChatGPT, Gemini, and Perplexity—then package ongoing GEO execution, schema repair, and monthly reporting into a recurring client program.',
    },
    {
      q: 'What is Generative Engine Optimization (GEO) and why do clients invest in it?',
      a: 'Classic SEO competes for ten links on a results page. Today, buyers ask AI assistants directly for recommendations, comparisons, and shortlists. GEO aligns a brand’s structured data, entity authority, and source citations so answer engines cite and recommend them first.',
    },
    {
      q: 'Which AI engines does TangentCore monitor across client workspaces?',
      a: 'TangentCore continuously benchmarks 6 leading generative AI platforms: ChatGPT-4o (OpenAI), Google Gemini, Perplexity Pro, Claude Sonnet (Anthropic), DeepSeek R1, and xAI Grok.',
    },
    {
      q: 'How quickly can an agency deliver measurable improvements for a client?',
      a: 'Full 106-signal baseline diagnostics finish in under two minutes. With automated JSON-LD generation, llms.txt configuration, and direct WordPress or Shopify publishing, teams regularly surface measurable citation gains within 7 to 14 days.',
    },
    {
      q: 'Can we evaluate TangentCore across our team before committing long term?',
      a: 'Yes. Agency Growth includes a 14-day 100% money-back guarantee so your strategists can audit domains, test workflows, and present client reports risk-free.',
    },
  ];

  return (
    <div className={`min-h-screen flex flex-col font-sans relative transition-colors duration-500 ${
      isDark ? 'bg-[#0B0B0C] text-[#F6F6F4]' : 'bg-[#FCFCFB] text-[#181818]'
    }`}>
      {/* Top Fixed Champagne & Bronze Scroll Progress Bar */}
      <ScrollProgress />

      {/* Luxury Ambient Studio Lighting Reflections */}
      <AiBackground isDark={isDark} />

      {/* Navigation Header */}
      <Navbar ctaText="Audit a Domain" ctaHref="/dashboard/aeo" />

      {/* Main Content Sections */}
      <main className="flex-1">

        {/* SECTION 1: CENTERED EDITORIAL HERO SECTION WITH ANIMATED AMBIENT BACKDROP */}
        <section className="relative overflow-hidden pt-14 sm:pt-20 pb-20 sm:pb-24">
          <HeroAmbientCanvas isDark={isDark} />

          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
            <ScrollReveal variant="fadeUp" duration={0.75} className="space-y-6">
              {/* Centered Eyebrow Pill */}
              <div className="flex justify-center">
                <div
                  className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-[10px] font-mono font-bold uppercase tracking-[0.2em] ${
                    isDark
                      ? 'bg-[#121315]/90 border-[#C7A15A]/30 text-[#C7A15A]'
                      : 'bg-white/90 border-[#B87333]/30 text-[#B87333]'
                  } backdrop-blur-md shadow-sm`}
                >
                  <Sparkles className="w-3.5 h-3.5 text-[#C7A15A] animate-pulse" />
                  <span>AI Search &amp; Agency Growth OS</span>
                </div>
              </div>

              {/* Balanced, Crisp Centered Headline */}
              <h1
                className={`text-3xl sm:text-5xl lg:text-[3.35rem] font-extrabold tracking-tight leading-[1.12] max-w-3xl mx-auto ${
                  isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
                }`}
              >
                Command AI Answers.
                <br />
                <span className={isDark ? 'champagne-gradient-text' : 'bronze-gradient-text'}>
                  Multiply Client Growth.
                </span>
              </h1>

              {/* Short, High-Impact 2-Line Subtitle */}
              <p
                className={`text-sm sm:text-base leading-relaxed max-w-2xl mx-auto ${
                  isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'
                }`}
              >
                Benchmark any domain across 6 frontier AI engines in seconds, deploy citation-ready content and schema, and turn visibility gains into qualified pipeline across every client workspace.
              </p>

              {/* Centered Unified Command Input Bar */}
              <form onSubmit={handleHeroSearch} className="max-w-2xl mx-auto pt-2 space-y-4">
                <div
                  className={`p-1.5 rounded-2xl border flex flex-col sm:flex-row items-stretch sm:items-center gap-2 backdrop-blur-xl transition-all ${
                    isDark
                      ? 'bg-[#121315]/95 border-[#C7A15A]/30 shadow-2xl shadow-black/70 focus-within:border-[#C7A15A]'
                      : 'bg-white/95 border-[#E5E3DF] shadow-xl focus-within:border-[#B87333]'
                  }`}
                >
                  <div className="relative flex-1 flex items-center">
                    <Globe className={`absolute left-3.5 h-4 w-4 ${isDark ? 'text-[#C7A15A]' : 'text-[#B87333]'}`} />
                    <input
                      suppressHydrationWarning
                      type="text"
                      value={searchUrl}
                      onChange={(e) => setSearchUrl(e.target.value)}
                      placeholder="Enter a client or prospect domain (e.g. acme.com)"
                      className={`w-full bg-transparent pl-10 pr-3 py-3 text-xs sm:text-sm focus:outline-none ${
                        isDark ? 'text-white placeholder-[#B7B7B5]/60' : 'text-[#181818] placeholder-[#5C5C5C]/60'
                      }`}
                    />
                  </div>
                  <button
                    suppressHydrationWarning
                    type="submit"
                    className="px-6 py-3 rounded-xl luxury-btn-primary text-xs font-bold flex items-center justify-center gap-2 shrink-0 shadow-md"
                  >
                    <span>Analyze Domain</span>
                    <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {/* Secondary Action + Trust Micro-Strip */}
                <div className="flex flex-wrap items-center justify-center gap-4 text-[11px]">
                  <Link
                    href="/contact"
                    className={`font-bold underline underline-offset-4 transition-colors ${
                      isDark ? 'text-[#C7A15A] hover:text-white' : 'text-[#B87333] hover:text-[#181818]'
                    }`}
                  >
                    Book a Walkthrough →
                  </Link>
                  <span className="opacity-30">|</span>
                  <span className={`flex items-center gap-1 ${isDark ? 'text-[#B7B7B5]/85' : 'text-[#5C5C5C]'}`}>
                    <CheckCircle2 className="w-3.5 h-3.5 text-[#C7A15A]" /> 9-Section Executive PDF
                  </span>
                  <span className={`flex items-center gap-1 ${isDark ? 'text-[#B7B7B5]/85' : 'text-[#5C5C5C]'}`}>
                    <ShieldCheck className="w-3.5 h-3.5 text-[#B87333]" /> Multi-Client Workspaces
                  </span>
                </div>
              </form>

              {/* Centered Agency Trust Strip */}
              <div className="pt-6">
                <p
                  className={`text-[10px] uppercase tracking-[0.22em] font-mono font-bold mb-3 ${
                    isDark ? 'text-[#B7B7B5]/60' : 'text-[#5C5C5C]/70'
                  }`}
                >
                  Trusted by high-growth agencies &amp; digital teams
                </p>
                <div className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2 opacity-80">
                  {['Apex Digital Partners', 'Vanguard Growth', 'Northstar Studio', 'Krypton Demand', 'Aura Performance'].map(
                    (client, idx) => (
                      <span
                        key={idx}
                        className={`text-xs font-bold tracking-wider ${
                          isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'
                        }`}
                      >
                        • {client}
                      </span>
                    )
                  )}
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>


        {/* SECTION 2: LIVE SCANNED ENGINE STRIP & TICKER */}
        <section className={`py-8 border-y ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col xl:flex-row items-center justify-between gap-5">
              
              {/* Status Indicator Badge */}
              <div className="flex items-center gap-3 shrink-0">
                <div className="relative flex h-3 w-3">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-[#C7A15A] opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-3 w-3 bg-[#C7A15A]"></span>
                </div>
                <span className={`text-xs font-mono font-bold uppercase tracking-widest ${
                  isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
                }`}>
                  Live Prospect &amp; Client Matrix Scanning Across 6 AI Engines:
                </span>
              </div>

              {/* 6 AI Engine Badges - Perfectly Grid & Flex Aligned */}
              <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-2.5 sm:gap-3 w-full xl:w-auto">
                {['ChatGPT-4o', 'Google Gemini', 'Perplexity Pro', 'Claude 3.5', 'DeepSeek R1', 'xAI Grok 2'].map((engine) => (
                  <div
                    key={engine}
                    className={`px-3 py-2 rounded-xl border text-xs font-bold flex items-center justify-center gap-2 whitespace-nowrap ${
                      isDark ? 'bg-[#1B1C1F] border-white/10 text-[#F6F6F4]' : 'bg-white border-[#E5E3DF] text-[#181818]'
                    } shadow-xs transition-transform hover:scale-105`}
                  >
                    <Bot className="w-3.5 h-3.5 text-[#C7A15A] shrink-0" />
                    <span>{engine}</span>
                  </div>
                ))}
              </div>

            </div>
          </div>
        </section>


        {/* SECTION 3: CAPABILITIES & SERVICES (Bespoke Alternating Editorial Blocks) */}
        <section id="capabilities" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36">
          <div className="space-y-28">

            {/* Block 1 */}
            <ScrollReveal variant="fadeUp" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
              <div className="lg:col-span-5 space-y-6">
                <span className="text-xs font-mono text-[#B87333] font-bold uppercase tracking-widest">
                  01 // LIVE VISIBILITY &amp; PITCH INTELLIGENCE
                </span>
                <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                  isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
                }`}>
                  Win Clients With Live AI Proof
                </h2>
                <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                  Replace static slide decks with live evidence. Scan any prospect domain across 6 answer engines in real time, uncover who ChatGPT and Perplexity recommend today, and turn clear citation gaps into signed growth retainers.
                </p>
                <ul className="space-y-3 text-xs font-bold">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Turn cold domains into instant discovery-call audits</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Benchmark brand citations against top 4 market rivals</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Capture inbound buyers asking AI who to hire</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Export 9-section executive PDFs built for stakeholders</span>
                  </li>
                </ul>
              </div>

              <div className="lg:col-span-7">
                <div className={`p-8 rounded-3xl border ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
                } space-y-4 hover-luxury-lift`}>
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <span className="text-xs font-mono text-[#C7A15A] font-bold">PROSPECT &amp; CLIENT AI OVERVIEW</span>
                    <span className="px-3 py-1 rounded-full bg-[#C7A15A]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase">
                      CLIENT-READY AUDIT
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-3 text-xs font-mono">
                    <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
                      <span className="block text-[10px] text-[#B7B7B5]">Models Monitored</span>
                      <span className="text-base sm:text-lg font-bold text-[#C7A15A]">6 Active</span>
                    </div>
                    <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
                      <span className="block text-[10px] text-[#B7B7B5]">Citation Coverage</span>
                      <span className="text-base sm:text-lg font-bold text-[#C7A15A]">94%</span>
                    </div>
                    <div className={`p-4 rounded-2xl border ${isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'}`}>
                      <span className="block text-[10px] text-[#B7B7B5]">Average Position</span>
                      <span className="text-base sm:text-lg font-bold text-[#B87333]">#1.8</span>
                    </div>
                  </div>

                  {/* Thin Divider & Status List */}
                  <div className="border-t border-white/10 pt-4">
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2.5 text-xs font-mono font-medium">
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>ChatGPT — Referenced</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Gemini — Referenced</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Claude — Referenced</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Perplexity — Position #2</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-emerald-400">
                        <CheckCircle2 className="w-3.5 h-3.5 shrink-0" />
                        <span>Grok — Position #1</span>
                      </div>
                      <div className="flex items-center gap-1.5 text-amber-400">
                        <span className="font-bold shrink-0">⚠️</span>
                        <span>DeepSeek — Limited Coverage</span>
                      </div>
                    </div>
                  </div>

                </div>
              </div>
            </ScrollReveal>

            {/* Block 2 */}
            <ScrollReveal variant="fadeUp" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center lg:flex-row-reverse">
              <div className="lg:col-span-7 lg:order-1">
                <div className={`p-8 rounded-3xl border ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
                } space-y-4 hover-luxury-lift`}>
                  <div className="flex items-center justify-between pb-4 border-b border-white/10">
                    <span className="text-xs font-mono text-[#B87333] font-bold uppercase">AI SCHEMA INTELLIGENCE</span>
                    <span className="px-3 py-1 rounded-full bg-[#C7A15A]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase">
                      AI OPTIMIZED
                    </span>
                  </div>
                  <div className={`p-4 rounded-2xl border font-mono text-xs ${
                    isDark ? 'bg-[#0B0B0C] border-white/10 text-[#C7A15A]' : 'bg-[#F6F5F3] border-[#E5E3DF] text-[#B87333]'
                  }`}>
                    <pre><code>{`{
  "@context": "https://schema.org",
  "@type": "Organization",
  "name": "TangentCore",
  "sameAs": [
    "https://linkedin.com/company/tangentcore"
  ],
  "url": "https://tangentcore.in"
}`}</code></pre>
                  </div>
                </div>
              </div>

              <div className="lg:col-span-5 space-y-6 lg:order-2">
                <span className="text-xs font-mono text-[#B87333] font-bold uppercase tracking-widest">
                  02 // SCALABLE AGENCY DELIVERY
                </span>
                <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                  isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
                }`}>
                  Deliver GEO &amp; Schema Fixes at Agency Scale
                </h2>
                <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                  Scale client fulfillment without expanding your engineering payroll. Automatically validate JSON-LD schemas, repair broken entity markup, and generate AI-ready structured data across dozens of client domains so every client earns faster AI recommendations and measurable lead flow.
                </p>
                <ul className="space-y-3 text-xs font-bold">
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>1-click JSON-LD schema validation &amp; auto-repair</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Client entity relationship &amp; Knowledge Graph mapping</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>Automated llms.txt &amp; AI crawler access audits</span>
                  </li>
                  <li className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-[#C7A15A]" />
                    <span>High-margin recurring fulfillment in minutes, not weeks</span>
                  </li>
                </ul>
              </div>
            </ScrollReveal>

          </div>
        </section>


        {/* SECTION 4: SOLUTIONS & ENTERPRISE PLATFORM PANELS */}
        <section id="solutions" className={`py-28 sm:py-36 border-y ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4">
              <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase tracking-widest">
                Full-Stack Growth Operating System
              </span>
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
              }`}>
                Designed for Modern Agency Scale
              </h2>
              <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                Unify AI search diagnostics, content creation, digital PR, and client reporting under one workspace—built to drive lead flow and expand account margins.
              </p>
            </ScrollReveal>

            {/* Asymmetric Solution Panels */}
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {[
                {
                  title: 'Live Prospect Audit Engine',
                  desc: 'Run 60-second visibility checks during sales calls to show prospects exact competitor citation gaps and convert them fast.',
                  icon: TrendingUp,
                  metric: '3.4x Higher Close Rate',
                  href: '/tools/brand-auditor',
                },
                {
                  title: 'Competitor Displacement Briefs',
                  desc: 'Pinpoint the exact buyer-intent prompts where competitors rank in ChatGPT & Perplexity—and publish content built to overtake them.',
                  icon: Zap,
                  metric: '4.2x Client Lead Lift',
                  href: '/tools/prompt-research',
                },
                {
                  title: 'Multi-Client Schema & Share of Voice',
                  desc: 'Deploy validated JSON-LD schemas and track Share of Voice across every workspace to prove monthly ROI effortlessly.',
                  icon: Cpu,
                  metric: '10x Faster Delivery',
                  href: '/tools/citation-sov',
                },
              ].map((solution, idx) => (
                <ScrollReveal key={idx} variant="fadeUp" delay={idx * 0.15}>
                  <Link href={solution.href} className="block h-full">
                    <div className={`p-8 rounded-3xl border ${
                      isDark ? 'bg-[#1B1C1F] border-white/10 hover:border-[#C7A15A]/40' : 'bg-white border-[#E5E3DF] hover:border-[#B87333]/40 shadow-lg'
                    } space-y-6 hover-luxury-lift h-full flex flex-col justify-between cursor-pointer group transition-all`}>
                      <div className="space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center group-hover:scale-110 transition-transform">
                          <solution.icon className="w-6 h-6" />
                        </div>
                        <h3 className={`text-xl font-bold ${isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'} group-hover:text-[#C7A15A] transition-colors`}>
                          {solution.title}
                        </h3>
                        <p className={`text-xs leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                          {solution.desc}
                        </p>
                      </div>

                      <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs font-mono font-bold text-[#C7A15A]">
                        <span>{solution.metric}</span>
                        <ChevronRight className="w-4 h-4 text-[#B87333] group-hover:translate-x-1 transition-transform" />
                      </div>
                    </div>
                  </Link>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>


        {/* SECTION 5: INTERACTIVE 6-LLM ARCHITECTURE DIAGRAM */}
        <section id="architecture" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36">
          <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-mono text-[#B87333] font-bold uppercase tracking-widest">
              Agency Revenue Architecture
            </span>
            <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
              isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
            }`}>
              How Agencies Turn AI Search Into Pipeline
            </h2>
            <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
              TangentCore connects your clients&apos; web infrastructure directly to real-time AI citation diagnostics—giving your agency repeatable lead-gen proof and scalable execution.
            </p>
          </ScrollReveal>

          {/* Interactive Flow Diagram */}
          <AgencyPipelineDiagram isDark={isDark} />

          {/* Complete 12-Module Agency Bento Grid */}
          <div className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { title: 'AEO / GEO Suite', desc: '6-LLM Citations & Fan-Outs', href: '/dashboard/aeo' },
              { title: 'SEO & Rank Tracker', desc: 'Vitals, Fixes & Keywords', href: '/dashboard/seo' },
              { title: 'Brand & Competitors', desc: 'Voice & Rivals Matrix', href: '/dashboard/brand' },
              { title: 'Claude Content Studio', desc: 'Articles + WP/Shopify Push', href: '/dashboard/content' },
              { title: 'PR Outreach & Links', desc: 'Pitch Automation & Verifier', href: '/dashboard/backlinks' },
              { title: 'Social, Media & Ads', desc: 'Calendar, Visuals & ROAS', href: '/dashboard/social' },
            ].map((mod) => (
              <Link
                key={mod.href}
                href={mod.href}
                className={`p-4 rounded-2xl border transition-all hover:-translate-y-1 ${
                  isDark
                    ? 'bg-[#15171C]/90 border-white/10 hover:border-[#C7A15A]/50'
                    : 'bg-white border-[#E5E3DF] hover:border-[#B87333]/50 shadow-sm'
                }`}
              >
                <div className="text-xs font-extrabold text-[#C7A15A]">{mod.title}</div>
                <div className={`text-[11px] mt-1 ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>{mod.desc}</div>
              </Link>
            ))}
          </div>
        </section>


        {/* SECTION 6: INDUSTRIES SHOWCASE (Tabbed Luxury Showcase) */}
        <section className={`py-28 sm:py-36 border-y ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4">
              <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase tracking-widest">
                Tailored for Every Agency Model
              </span>
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
              }`}>
                Built for Agencies Driving Client Revenue
              </h2>
            </ScrollReveal>

            {/* Tabs */}
            <div className="flex flex-wrap justify-center gap-3">
              {industries.map((ind, idx) => (
                <button
                  suppressHydrationWarning
                  key={idx}
                  onClick={() => setActiveIndustryTab(idx)}
                  className={`px-6 py-3 rounded-2xl text-xs font-bold transition-all border ${
                    activeIndustryTab === idx
                      ? 'bg-[#C7A15A] text-[#111111] border-[#C7A15A] shadow-md'
                      : isDark
                      ? 'bg-[#1B1C1F] border-white/10 text-[#B7B7B5] hover:text-white'
                      : 'bg-white border-[#E5E3DF] text-[#5C5C5C] hover:text-[#181818]'
                  }`}
                >
                  {ind.title}
                </button>
              ))}
            </div>

            {/* Active Tab Panel */}
            <div className={`p-8 sm:p-12 rounded-3xl border ${
              isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
            } grid grid-cols-1 lg:grid-cols-12 gap-8 items-center`}>
              <div className="lg:col-span-7 space-y-4">
                <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase">
                  {industries[activeIndustryTab].metrics}
                </span>
                <h3 className="text-2xl font-extrabold">
                  {industries[activeIndustryTab].title}
                </h3>
                <p className={`text-sm leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                  {industries[activeIndustryTab].description}
                </p>
                <div className="pt-4 space-y-2">
                  {industries[activeIndustryTab].features.map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-[#B87333]" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="lg:col-span-5 flex justify-center">
                <div className="w-32 h-32 rounded-3xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center border border-[#B87333]/30 shadow-inner transition-all">
                  {(() => {
                    const ActiveIcon = industries[activeIndustryTab].icon;
                    return <ActiveIcon className="w-16 h-16" />;
                  })()}
                </div>
              </div>
            </div>
          </div>
        </section>


        {/* SECTION 7: VERTICAL ANIMATED TIMELINE (Process) */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36">
          <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4 mb-16">
            <span className="text-xs font-mono text-[#B87333] font-bold uppercase tracking-widest">
              Execution Workflow
            </span>
            <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
              isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
            }`}>
              From First Audit to Compounding Growth
            </h2>
            <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
              Use TangentCore as both your front-end sales diagnostic and your automated delivery engine—turning AI search visibility into recurring account revenue.
            </p>
          </ScrollReveal>

          <div className="space-y-8 max-w-3xl mx-auto">
            {[
              {
                step: '01',
                title: 'Benchmark Domains in Seconds',
                desc: 'Run a 106-signal scan on any client or prospect site before your call. Pinpoint exactly where they drop out of ChatGPT, Gemini, Claude, Perplexity, Grok & DeepSeek answers.',
                badge: 'Lead Discovery',
              },
              {
                step: '02',
                title: 'Surface Competitor Shortlist Gaps',
                desc: 'Compare visibility side by side against up to 4 rivals and isolate high-intent commercial queries where competitors get cited instead.',
                badge: 'Sales Proof',
              },
              {
                step: '03',
                title: 'Automate Technical GEO & Content',
                desc: 'Ship validated JSON-LD schemas, llms.txt files, AI-ready editorial drafts, and one-click WordPress or Shopify updates in minutes.',
                badge: 'Rapid Fulfillment',
              },
              {
                step: '04',
                title: 'Deliver Executive ROI Reporting',
                desc: 'Send client-ready 9-section executive PDFs showing citation growth, Share of Voice lifts, and qualified inbound pipeline impact.',
                badge: 'Client Retention',
              },
            ].map((st, idx) => (
              <ScrollReveal key={idx} variant="fadeUp" delay={idx * 0.1} className="flex gap-6 items-start">
                <div className="w-12 h-12 mt-1 rounded-2xl bg-[#C7A15A] text-[#111111] flex items-center justify-center shrink-0 font-mono font-extrabold text-sm shadow-md">
                  {st.step}
                </div>
                <div className={`p-6 rounded-2xl border flex-1 ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-md'
                }`}>
                  <div className="flex items-center gap-3 mb-1 flex-wrap">
                    <h3 className="text-lg font-bold">{st.title}</h3>
                    <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#B87333]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase tracking-wide">
                      {st.badge}
                    </span>
                  </div>
                  <p className={`text-xs leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                    {st.desc}
                  </p>
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>


        {/* SECTION 8: OVERSIZED ANIMATED NUMBERS & STATISTICS */}
        <section className={`py-28 sm:py-36 border-y ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 lg:grid-cols-4 gap-8 text-center">
              {[
                { number: '6', label: 'AI Engines Audited' },
                { number: '106+', label: 'Client Audit Signals' },
                { number: '12', label: 'Free Agency Lead Tools' },
                { number: '99.9%', label: 'Agency Platform Uptime' },
              ].map((stat, idx) => (
                <ScrollReveal key={idx} variant="scaleUp" delay={idx * 0.1} className="space-y-2">
                  <span className="text-4xl sm:text-6xl font-black champagne-gradient-text block">
                    {stat.number}
                  </span>
                  <span className={`text-xs font-mono font-bold uppercase tracking-wider ${
                    isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'
                  }`}>
                    {stat.label}
                  </span>
                </ScrollReveal>
              ))}
            </div>
          </div>
        </section>


        {/* SECTION 9: WHY TANGENTCORE */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36 space-y-16">
          <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4">
            <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase tracking-widest">
              Why Teams Choose TangentCore
            </span>
            <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
              isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
            }`}>
              Higher Close Rates. Stronger Margins.
            </h2>
            <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
              Everything your agency needs to win ambitious clients, automate AI visibility execution, and demonstrate clear revenue lift without growing headcount.
            </p>
          </ScrollReveal>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
            {/* Card 1: Win & Retain Clients */}
            <ScrollReveal variant="fadeUp">
              <div className={`p-8 sm:p-10 rounded-3xl border ${
                isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
              } space-y-6 hover-luxury-lift h-full flex flex-col`}>
                <div className="w-12 h-12 rounded-2xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center border border-[#B87333]/30">
                  <BarChart3 className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold">Built to Win &amp; Retain High-Value Accounts</h3>
                  <p className={`text-sm leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                    Turn AI search audits into your team&apos;s sharpest sales asset. Show decision-makers how buyers discover vendors inside ChatGPT, Gemini, Claude, Perplexity, Grok, and DeepSeek—and prove progress every month.
                  </p>
                </div>
                <div className="pt-4 space-y-2.5 flex-1">
                  {['Instant prospect pitch & gap audits', 'Cross-LLM Share of Voice benchmarking', 'Client-ready 9-section executive PDFs', 'Clear lead & inbound pipeline attribution'].map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-[#B87333] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-white/10">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#B87333]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase tracking-wide">
                    New Client Acquisition
                  </span>
                </div>
              </div>
            </ScrollReveal>

            {/* Card 2: Scale Agency Margins */}
            <ScrollReveal variant="fadeUp" delay={0.15}>
              <div className={`p-8 sm:p-10 rounded-3xl border ${
                isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
              } space-y-6 hover-luxury-lift h-full flex flex-col`}>
                <div className="w-12 h-12 rounded-2xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center border border-[#B87333]/30">
                  <Cpu className="w-6 h-6" />
                </div>
                <div className="space-y-2">
                  <h3 className="text-xl font-extrabold">Automated Delivery at Agency Margins</h3>
                  <p className={`text-sm leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                    Deliver technical GEO engineering across multiple client domains in minutes—with automated JSON-LD repair, llms.txt creation, E-E-A-T scoring, and competitor displacement briefs.
                  </p>
                </div>
                <div className="pt-4 space-y-2.5 flex-1">
                  {['Automated JSON-LD schema auto-repair', '12 free interactive client audit tools', 'Knowledge graph & entity gap detection', 'Fast multi-domain agency execution'].map((feat, fIdx) => (
                    <div key={fIdx} className="flex items-center gap-2 text-xs font-semibold">
                      <CheckCircle2 className="w-4 h-4 text-[#B87333] shrink-0" />
                      <span>{feat}</span>
                    </div>
                  ))}
                </div>
                <div className="pt-4 border-t border-white/10">
                  <span className="inline-block px-3 py-1 rounded-full bg-[#B87333]/15 text-[#C7A15A] text-[10px] font-mono font-bold uppercase tracking-wide">
                    High-Margin Fulfillment
                  </span>
                </div>
              </div>
            </ScrollReveal>
          </div>
        </section>


        {/* SECTION 11: PRICING COMPARISON */}
        <section id="pricing" className={`py-28 sm:py-36 border-y ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-16">
            <ScrollReveal variant="fadeUp" className="text-center max-w-3xl mx-auto space-y-4">
              <span className="text-xs font-mono text-[#B87333] font-bold uppercase tracking-widest">
                Agency Plans &amp; Pricing
              </span>
              <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
                isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
              }`}>
                Scale Your Agency&apos;s AI Growth Revenue
              </h2>
              <p className={`text-base leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                Win one new client engagement and TangentCore pays for itself many times over. Start auditing today and expand smoothly as your client portfolio grows.
              </p>
            </ScrollReveal>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
              {/* Agency Starter Plan */}
              <ScrollReveal variant="fadeUp">
                <div className={`p-8 rounded-3xl border ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-lg'
                } space-y-6 hover-luxury-lift flex flex-col justify-between h-full`}>
                  <div className="space-y-4">
                    <span className="text-xs font-mono text-[#B7B7B5] font-bold uppercase">Boutique &amp; Consultants</span>
                    <h3 className="text-2xl font-extrabold">Agency Starter</h3>
                    <div className="text-3xl font-black text-[#C7A15A]">$39 <span className="text-xs text-[#B7B7B5] font-normal">/mo</span></div>
                    <ul className="space-y-2.5 text-xs font-medium pt-4 border-t border-white/10">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Monitor 2 AI Search Platforms</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> 15 Buyer-Intent Prospect Prompts</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Live Client Visibility Dashboard</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> JSON-LD Schema Validation</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Monthly Client Summary Report</li>
                    </ul>
                  </div>
                  <Link href="/pricing" className="w-full py-3.5 rounded-2xl luxury-btn-secondary text-center text-xs font-bold block">
                    Start Prospect Audits
                  </Link>
                </div>
              </ScrollReveal>

              {/* Agency Growth Plan */}
              <ScrollReveal variant="fadeUp" delay={0.15}>
                <div className={`p-8 rounded-3xl border-2 border-[#C7A15A] ${
                  isDark ? 'bg-[#242529] shadow-2xl shadow-[#C7A15A]/15' : 'bg-white shadow-2xl'
                } space-y-6 hover-luxury-lift relative overflow-hidden flex flex-col justify-between h-full`}>
                  <div className="absolute top-0 inset-x-0 h-1.5 bg-gradient-to-r from-[#B87333] via-[#C7A15A] to-[#F5E8C7]" />
                  <div className="space-y-4">
                    <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase flex items-center gap-1">
                      <Star className="w-3.5 h-3.5 fill-[#C7A15A]" /> Most Popular for Agencies
                    </span>
                    <h3 className="text-2xl font-extrabold">Agency Growth</h3>
                    <div className="text-4xl font-black champagne-gradient-text">$149 <span className="text-xs text-[#B7B7B5] font-normal">/mo</span></div>
                    <ul className="space-y-2.5 text-xs font-medium pt-4 border-t border-white/10">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Monitor All 6 AI Platforms</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> 100 Client &amp; Prospect Prompts</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Competitor Displacement Pitch Briefs</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Automated JSON-LD Schema Auto-Repair</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Share of Voice (SoV) Client Analytics</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> 14-Day 100% Money-Back Guarantee</li>
                    </ul>
                  </div>
                  <Link href="/pricing" className="w-full py-3.5 rounded-2xl luxury-btn-primary text-center text-xs font-bold block shadow-md">
                    Launch Agency Growth
                  </Link>
                </div>
              </ScrollReveal>

              {/* Agency Scale Plan */}
              <ScrollReveal variant="fadeUp" delay={0.3}>
                <div className={`p-8 rounded-3xl border ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-lg'
                } space-y-6 hover-luxury-lift flex flex-col justify-between h-full`}>
                  <div className="space-y-4">
                    <span className="text-xs font-mono text-[#B7B7B5] font-bold uppercase">Multi-Client Portfolio</span>
                    <h3 className="text-2xl font-extrabold">Agency Scale</h3>
                    <div className="text-3xl font-black text-[#C7A15A]">$399 <span className="text-xs text-[#B7B7B5] font-normal">/mo</span></div>
                    <ul className="space-y-2.5 text-xs font-medium pt-4 border-t border-white/10">
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Multi-Client Domain Portfolio (5+ Brands)</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Unlimited Prospect &amp; Client Prompts</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> API Access &amp; Schema Webhooks</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Custom Agency Workflow Integrations</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Dedicated Senior GEO Partner Strategist</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Priority Slack &amp; Onboarding Support</li>
                      <li className="flex items-center gap-2"><Check className="w-4 h-4 text-[#C7A15A]" /> Enterprise SLA</li>
                    </ul>
                  </div>
                  <Link href="/pricing" className="w-full py-3.5 rounded-2xl luxury-btn-secondary text-center text-xs font-bold block">
                    Scale Your Agency
                  </Link>
                </div>
              </ScrollReveal>
            </div>

            {/* Bottom Note */}
            <ScrollReveal variant="fadeUp" className="text-center max-w-2xl mx-auto space-y-4 pt-4">
              <p className={`text-sm leading-[1.7] ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>
                Managing 10+ client workspaces or looking for custom volume terms? Connect with our partnerships team for tailored licensing.
              </p>
              <Link
                href="/contact"
                className="inline-block px-8 py-3.5 rounded-2xl luxury-btn-secondary text-xs font-bold"
              >
                Talk to Partnerships
              </Link>
            </ScrollReveal>
          </div>
        </section>


        {/* SECTION 12: ELEGANT ACCORDION FAQ */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-28 sm:py-36 space-y-12">
          <ScrollReveal variant="fadeUp" className="text-center space-y-4">
            <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase tracking-widest">
              Questions &amp; Answers
            </span>
            <h2 className={`text-3xl sm:text-5xl font-extrabold tracking-tight ${
              isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
            }`}>
              Everything Agencies Need to Know
            </h2>
          </ScrollReveal>

          <div className="space-y-4">
            {faqs.map((faq, idx) => (
              <ScrollReveal key={idx} variant="fadeUp" delay={idx * 0.08}>
                <div className={`rounded-2xl border ${
                  isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF]'
                } overflow-hidden`}>
                  <button
                    suppressHydrationWarning
                    onClick={() => setActiveFaq(activeFaq === idx ? null : idx)}
                    className="w-full p-6 text-left font-bold text-sm sm:text-base flex justify-between items-center gap-4"
                  >
                    <span>{faq.q}</span>
                    <span className="text-[#C7A15A] font-mono text-xl">{activeFaq === idx ? '−' : '+'}</span>
                  </button>
                  {activeFaq === idx && (
                    <div className={`px-6 pb-6 text-xs sm:text-sm leading-[1.7] ${
                      isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'
                    } border-t border-white/10 pt-4`}>
                      {faq.a}
                    </div>
                  )}
                </div>
              </ScrollReveal>
            ))}
          </div>
        </section>


        {/* SECTION 13: FULL-WIDTH LUXURY CTA */}
        <section className={`py-24 sm:py-32 relative overflow-hidden border-t ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center space-y-8 relative z-10">
            <ScrollReveal variant="fadeUp" className="space-y-4">
              <span className="text-xs font-mono text-[#C7A15A] font-bold uppercase tracking-widest">
                Turn AI Search Into Retainer Revenue
              </span>
              <h2 className={`text-4xl sm:text-6xl font-extrabold tracking-tight ${
                isDark ? 'text-[#F6F6F4]' : 'text-[#181818]'
              }`}>
                See How AI Engines Rank Any Domain
              </h2>
              <p className={`text-base leading-[1.7] max-w-xl mx-auto ${
                isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'
              }`}>
                Run a free 6-LLM prospect audit across ChatGPT, Gemini, Claude, Perplexity, DeepSeek, and Grok in under 2 minutes—and download a pitch-ready executive report.
              </p>
            </ScrollReveal>

            <ScrollReveal variant="scaleUp" delay={0.2} className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link
                href="/dashboard"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl luxury-btn-primary text-sm font-bold shadow-xl shadow-[#C7A15A]/30 flex items-center justify-center gap-2"
              >
                <span>Run Free Prospect Audit</span>
                <ArrowRight className="w-4 h-4" />
              </Link>
              <Link
                href="/pricing"
                className="w-full sm:w-auto px-8 py-4 rounded-2xl luxury-btn-secondary text-sm font-bold flex items-center justify-center gap-2"
              >
                <span>View Agency Plans</span>
              </Link>
            </ScrollReveal>
          </div>
        </section>

      </main>

      {/* Luxury Footer */}
      <Footer isDark={isDark} />

      {/* GEO Studio Lead Capture Modal */}
      <LeadCaptureModal
        isOpen={isLeadModalOpen}
        domain={pendingDomain}
        onClose={() => setIsLeadModalOpen(false)}
        onSubmit={handleLeadSubmit}
        isDark={isDark}
      />
    </div>
  );
}
