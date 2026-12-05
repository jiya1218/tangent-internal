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
import { TangentHero } from '@/components/ui/tangent-hero';
import { AgencyPipelineDiagram } from '@/components/ui/agency-pipeline-diagram';
import { Footer } from '@/components/footer';
import { ScrollReveal, StaggerContainer, StaggerItem } from '@/components/ui/scroll-reveal';
import { AnimatedCounter, LiveEngineStrip, LiveOverviewCard, LiveSchemaCard } from '@/components/ui/section-animations';
import { motion, AnimatePresence } from 'framer-motion';
import { soundEngine } from '@/lib/sound-engine';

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

        {/* SECTION 1: LIVING MEMBRANE PROMPT-BOND HERO SECTION */}
        <TangentHero
          isDark={isDark}
          searchUrl={searchUrl}
          onSearchUrlChange={setSearchUrl}
          onAuditDomain={(cleanDomain) => {
            setPendingDomain(cleanDomain);
            setIsLeadModalOpen(true);
          }}
        />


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

              {/* 6 AI Engine Badges - Live Scanning Cycle */}
              <LiveEngineStrip isDark={isDark} />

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
                <LiveOverviewCard isDark={isDark} />
              </div>
            </ScrollReveal>

            {/* Block 2 */}
            <ScrollReveal variant="fadeUp" className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-center lg:flex-row-reverse">
              <div className="lg:col-span-7 lg:order-1">
                <LiveSchemaCard isDark={isDark} />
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
                <ScrollReveal key={idx} variant="fadeUp" delay={idx * 0.12}>
                  <Link
                    href={solution.href}
                    onClick={() => soundEngine.playUiTick()}
                    className="block h-full"
                  >
                    <motion.div
                      whileHover={{ y: -6 }}
                      transition={{ type: 'spring', stiffness: 320, damping: 22 }}
                      className={`relative p-8 rounded-3xl border overflow-hidden ${
                        isDark ? 'bg-[#1B1C1F] border-white/10 hover:border-[#C7A15A]/50' : 'bg-white border-[#E5E3DF] hover:border-[#B87333]/50 shadow-lg'
                      } space-y-6 h-full flex flex-col justify-between cursor-pointer group transition-colors`}
                    >
                      <span
                        aria-hidden="true"
                        className="absolute top-0 inset-x-0 h-[2px] bg-gradient-to-r from-transparent via-[#E5A956] to-transparent scale-x-0 group-hover:scale-x-100 transition-transform duration-500"
                      />
                      <div className="space-y-4">
                        <div className="w-12 h-12 rounded-2xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center group-hover:scale-110 group-hover:rotate-3 transition-transform duration-300">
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
                        <ChevronRight className="w-4 h-4 text-[#B87333] group-hover:translate-x-1.5 transition-transform" />
                      </div>
                    </motion.div>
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
          <StaggerContainer stagger={0.07} className="mt-12 grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-3.5">
            {[
              { title: 'AEO / GEO Suite', desc: '6-LLM Citations & Fan-Outs', href: '/dashboard/aeo' },
              { title: 'SEO & Rank Tracker', desc: 'Vitals, Fixes & Keywords', href: '/dashboard/seo' },
              { title: 'Brand & Competitors', desc: 'Voice & Rivals Matrix', href: '/dashboard/brand' },
              { title: 'Claude Content Studio', desc: 'Articles + WP/Shopify Push', href: '/dashboard/content' },
              { title: 'PR Outreach & Links', desc: 'Pitch Automation & Verifier', href: '/dashboard/backlinks' },
              { title: 'Social, Media & Ads', desc: 'Calendar, Visuals & ROAS', href: '/dashboard/social' },
            ].map((mod) => (
              <StaggerItem key={mod.href} variant="scaleUp">
                <Link
                  href={mod.href}
                  onClick={() => soundEngine.playUiTick()}
                  className={`block h-full p-4 rounded-2xl border transition-all hover:-translate-y-1.5 group ${
                    isDark
                      ? 'bg-[#15171C]/90 border-white/10 hover:border-[#C7A15A]/60'
                      : 'bg-white border-[#E5E3DF] hover:border-[#B87333]/60 shadow-sm hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-xs font-extrabold text-[#C7A15A] group-hover:translate-x-0.5 transition-transform">
                      {mod.title}
                    </span>
                    <span className="h-1.5 w-1.5 rounded-full bg-[#C7A15A]/45 group-hover:bg-[#E5A956] transition-colors shrink-0" />
                  </div>
                  <div className={`text-[11px] mt-1 ${isDark ? 'text-[#B7B7B5]' : 'text-[#5C5C5C]'}`}>{mod.desc}</div>
                </Link>
              </StaggerItem>
            ))}
          </StaggerContainer>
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

            {/* Sliding Pill Tabs */}
            <div className="flex flex-wrap justify-center gap-3">
              {industries.map((ind, idx) => {
                const isSelected = activeIndustryTab === idx;
                return (
                  <button
                    suppressHydrationWarning
                    key={idx}
                    onClick={() => {
                      soundEngine.playUiTick();
                      setActiveIndustryTab(idx);
                    }}
                    className={`relative px-6 py-3 rounded-2xl text-xs font-bold transition-colors border cursor-pointer ${
                      isSelected
                        ? 'text-[#111111] border-[#C7A15A]'
                        : isDark
                        ? 'bg-[#1B1C1F] border-white/10 text-[#B7B7B5] hover:text-white'
                        : 'bg-white border-[#E5E3DF] text-[#5C5C5C] hover:text-[#181818]'
                    }`}
                  >
                    {isSelected && (
                      <motion.span
                        layoutId="industry-active-pill"
                        transition={{ type: 'spring', stiffness: 380, damping: 30 }}
                        className="absolute inset-0 rounded-2xl bg-[#C7A15A] shadow-md pointer-events-none"
                      />
                    )}
                    <span className="relative z-10">{ind.title}</span>
                  </button>
                );
              })}
            </div>

            {/* Active Tab Panel with Smooth Cross-Fade */}
            <div className={`p-8 sm:p-12 rounded-3xl border overflow-hidden ${
              isDark ? 'bg-[#1B1C1F] border-white/10' : 'bg-white border-[#E5E3DF] shadow-xl'
            }`}>
              <AnimatePresence mode="wait">
                <motion.div
                  key={activeIndustryTab}
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -10 }}
                  transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
                  className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center"
                >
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
                        <motion.div
                          key={feat}
                          initial={{ opacity: 0, x: -8 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ duration: 0.28, delay: fIdx * 0.06 }}
                          className="flex items-center gap-2 text-xs font-semibold"
                        >
                          <CheckCircle2 className="w-4 h-4 text-[#B87333]" />
                          <span>{feat}</span>
                        </motion.div>
                      ))}
                    </div>
                  </div>

                  <div className="lg:col-span-5 flex justify-center">
                    <motion.div
                      initial={{ scale: 0.85, rotate: -6, opacity: 0 }}
                      animate={{ scale: 1, rotate: 0, opacity: 1 }}
                      transition={{ type: 'spring', stiffness: 280, damping: 20 }}
                      className="w-32 h-32 rounded-3xl bg-[#B87333]/15 text-[#C7A15A] flex items-center justify-center border border-[#B87333]/30 shadow-inner"
                    >
                      {(() => {
                        const ActiveIcon = industries[activeIndustryTab].icon;
                        return <ActiveIcon className="w-16 h-16" />;
                      })()}
                    </motion.div>
                  </div>
                </motion.div>
              </AnimatePresence>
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

          <div className="relative space-y-8 max-w-3xl mx-auto">
            {/* Animated Vertical Golden Connector Spine */}
            <motion.div
              aria-hidden="true"
              initial={{ scaleY: 0 }}
              whileInView={{ scaleY: 1 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
              style={{ originY: 0 }}
              className="absolute left-6 top-6 bottom-6 w-[2px] bg-gradient-to-b from-[#E5A956] via-[#B87333]/60 to-transparent pointer-events-none"
            />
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
              <ScrollReveal key={idx} variant="fadeLeft" delay={idx * 0.1} className="relative z-10 flex gap-6 items-start group">
                <div className="w-12 h-12 mt-1 rounded-2xl bg-[#C7A15A] text-[#111111] flex items-center justify-center shrink-0 font-mono font-extrabold text-sm shadow-md group-hover:scale-110 group-hover:shadow-[#E5A956]/40 transition-all duration-300">
                  {st.step}
                </div>
                <div className={`p-6 rounded-2xl border flex-1 transition-all duration-300 group-hover:translate-x-1 ${
                  isDark ? 'bg-[#1B1C1F] border-white/10 group-hover:border-[#E5A956]/40' : 'bg-white border-[#E5E3DF] shadow-md group-hover:border-[#B9732F]/40'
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
                { target: 6, suffix: '', decimals: 0, label: 'AI Engines Audited' },
                { target: 106, suffix: '+', decimals: 0, label: 'Client Audit Signals' },
                { target: 12, suffix: '', decimals: 0, label: 'Free Agency Lead Tools' },
                { target: 99.9, suffix: '%', decimals: 1, label: 'Agency Platform Uptime' },
              ].map((stat, idx) => (
                <ScrollReveal key={idx} variant="scaleUp" delay={idx * 0.1} className="space-y-2">
                  <span className="text-4xl sm:text-6xl font-black champagne-gradient-text block">
                    <AnimatedCounter
                      target={stat.target}
                      suffix={stat.suffix}
                      decimals={stat.decimals}
                      duration={1.3 + idx * 0.15}
                    />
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
            {faqs.map((faq, idx) => {
              const isOpen = activeFaq === idx;
              return (
                <ScrollReveal key={idx} variant="fadeUp" delay={idx * 0.08}>
                  <div className={`rounded-2xl border transition-colors duration-200 ${
                    isDark
                      ? isOpen ? 'bg-[#1B1C1F] border-[#E5A956]/40' : 'bg-[#1B1C1F] border-white/10'
                      : isOpen ? 'bg-white border-[#B9732F]/40 shadow-md' : 'bg-white border-[#E5E3DF]'
                  } overflow-hidden`}>
                    <button
                      suppressHydrationWarning
                      onClick={() => {
                        soundEngine.playUiTick();
                        setActiveFaq(isOpen ? null : idx);
                      }}
                      className="w-full p-6 text-left font-bold text-sm sm:text-base flex justify-between items-center gap-4 cursor-pointer"
                    >
                      <span>{faq.q}</span>
                      <motion.span
                        animate={{ rotate: isOpen ? 45 : 0 }}
                        transition={{ duration: 0.2 }}
                        className="text-[#C7A15A] font-mono text-2xl leading-none shrink-0"
                      >
                        +
                      </motion.span>
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen && (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.26, ease: [0.22, 1, 0.36, 1] }}
                          className="overflow-hidden"
                        >
                          <div className={`px-6 pb-6 text-xs sm:text-sm leading-[1.7] ${
                            isDark ? 'text-[#B7B7B5] border-white/10' : 'text-[#5C5C5C] border-[#E5E3DF]'
                          } border-t pt-4`}>
                            {faq.a}
                          </div>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>
                </ScrollReveal>
              );
            })}
          </div>
        </section>


        {/* SECTION 13: FULL-WIDTH LUXURY CTA */}
        <section className={`py-24 sm:py-32 relative overflow-hidden border-t ${
          isDark ? 'bg-[#121315] border-white/10' : 'bg-[#F6F5F3] border-[#E5E3DF]'
        }`}>
          <motion.div
            aria-hidden="true"
            animate={{ scale: [1, 1.08, 1], opacity: [0.35, 0.55, 0.35] }}
            transition={{ duration: 7, repeat: Infinity, ease: 'easeInOut' }}
            className="absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 w-[540px] h-[280px] rounded-full blur-3xl pointer-events-none bg-gradient-to-r from-[#E5A956]/25 via-[#B9732F]/20 to-[#E5A956]/25"
          />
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
