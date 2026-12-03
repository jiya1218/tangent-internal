'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { Twitter, Github, Linkedin, Sparkles, CheckCircle2, ChevronDown } from 'lucide-react';
import { BrandLogo } from '@/components/ui/brand-logo';

interface FooterProps {
  isDark?: boolean;
}

export function Footer({ isDark = false }: FooterProps) {
  const [email, setEmail] = useState('');
  const [subscribed, setSubscribed] = useState(false);
  const [openSection, setOpenSection] = useState<string | null>(null);

  const toggleSection = (section: string) => {
    setOpenSection((prev) => (prev === section ? null : section));
  };

  const handleSubscribe = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email) return;
    setSubscribed(true);
    setEmail('');
  };

  const platformLinks = [
    { label: 'Home', href: '/' },
    { label: 'Features', href: '/features' },
    { label: 'Solutions', href: '/tools' },
    { label: 'Pricing', href: '/pricing' },
    { label: 'AI Visibility Audit', href: '/dashboard' },
    { label: 'Integrations', href: '/docs' },
  ];

  const resourceLinks = [
    { label: 'Blog', href: '/blog' },
    { label: 'Case Studies', href: '/case-studies' },
    { label: 'Documentation', href: '/docs' },
    { label: 'API Reference', href: '/api-reference' },
    { label: 'Changelog', href: '/changelog' },
    { label: 'Help Center', href: '/help' },
  ];

  const companyLinks = [
    { label: 'About', href: '/about' },
    { label: 'Careers', href: '/careers' },
    { label: 'Contact', href: '/contact' },
    { label: 'Scalezix.com ↗', href: 'https://scalezix.com' },
    { label: 'Partners', href: '/partners' },
    { label: 'Press Kit', href: '/press-kit' },
  ];

  const legalLinks = [
    { label: 'Privacy Policy', href: '/privacy' },
    { label: 'Terms of Service', href: '/terms' },
    { label: 'Cookie Policy', href: '/cookie-policy' },
    { label: 'Security', href: '/security' },
    { label: 'Responsible AI', href: '/responsible-ai' },
    { label: 'Status', href: '/status' },
  ];

  return (
    <footer
      className={`border-t ${
        isDark
          ? 'bg-[#040405] border-[#C7A15A]/30 text-[#A0A0A5] shadow-[0_-20px_50px_rgba(0,0,0,0.9)]'
          : 'bg-[#121315] border-[#B87333]/40 text-[#E5E3DF] shadow-2xl'
      } pt-16 sm:pt-20 pb-12 transition-colors duration-500 relative z-20`}
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Main 5-Column Layout Matching Reference Image */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-10 lg:gap-8 pb-12 border-b border-white/10">
          
          {/* Col 1: Brand Column (lg:col-span-4) */}
          <div className="lg:col-span-4 space-y-5">
            {/* Brand Logo & Venture Badge */}
            <div className="space-y-3">
              <BrandLogo isDark={true} size="lg" subtitle="AI SEARCH & GROWTH OS" />
              <a
                href="https://scalezix.com"
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#C7A15A]/10 border border-[#C7A15A]/30 text-xs font-mono font-bold text-[#C7A15A] hover:bg-[#C7A15A]/20 transition-all cursor-pointer group"
                title="A Scalezix Venture Entity - scalezix.com"
              >
                <Sparkles className="w-3.5 h-3.5 text-[#C7A15A] group-hover:rotate-12 transition-transform" />
                <span>A Scalezix Venture Entity • scalezix.com</span>
              </a>
            </div>
            
            <p className={`text-sm ${isDark ? 'text-[#B7B7B5]' : 'text-[#A0A0A5]'} leading-relaxed max-w-sm`}>
              The AI Search Intelligence &amp; Agency Growth OS by Scalezix Ventures. Built under{' '}
              <a
                href="https://scalezix.com"
                target="_blank"
                rel="noopener noreferrer"
                className="text-[#C7A15A] font-semibold underline hover:text-white transition-colors"
              >
                scalezix.com
              </a>{' '}
              to help digital teams measure AI visibility, ship citation-ready content, and scale client revenue.
            </p>

            {/* Newsletter Inline Subscription Box */}
            <div className="pt-2 max-w-sm">
              {subscribed ? (
                <div className="p-3.5 rounded-xl bg-[#C7A15A]/15 text-[#C7A15A] text-sm font-mono font-bold border border-[#C7A15A]/30 flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 shrink-0" />
                  <span>Subscribed to TangentCore Insider!</span>
                </div>
              ) : (
                <form onSubmit={handleSubscribe} className="relative">
                  <input
                    suppressHydrationWarning
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter your work email"
                    className="w-full text-sm pl-4 pr-28 py-3 rounded-xl bg-[#0F1014] border border-white/15 text-white placeholder-[#85858A] focus:border-[#C7A15A] focus:outline-none transition-all"
                  />
                  <button
                    suppressHydrationWarning
                    type="submit"
                    className="absolute right-1.5 top-1.5 bottom-1.5 px-4 rounded-lg luxury-btn-primary text-xs sm:text-sm font-bold shadow-xs"
                  >
                    Get Updates
                  </button>
                </form>
              )}
            </div>

            {/* Social Links */}
            <div className="flex items-center gap-3 pt-1">
              <a href="#" className="p-2.5 rounded-xl bg-[#0F1014] border border-white/10 text-[#A0A0A5] hover:text-white hover:border-white/30 transition-colors" aria-label="LinkedIn">
                <Linkedin className="w-4 h-4" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[#0F1014] border border-white/10 text-[#A0A0A5] hover:text-white hover:border-white/30 transition-colors" aria-label="GitHub">
                <Github className="w-4 h-4" />
              </a>
              <a href="#" className="p-2.5 rounded-xl bg-[#0F1014] border border-white/10 text-[#A0A0A5] hover:text-white hover:border-white/30 transition-colors" aria-label="X (Twitter)">
                <Twitter className="w-4 h-4" />
              </a>
            </div>
          </div>

          {/* Right Columns: PLATFORM, RESOURCES, COMPANY, LEGAL with Mobile Accordion Dropdowns */}
          {[
            { id: 'platform', title: 'PLATFORM', links: platformLinks, isExternal: false },
            { id: 'resources', title: 'RESOURCES', links: resourceLinks, isExternal: false },
            { id: 'company', title: 'COMPANY', links: companyLinks, isExternal: false },
            { id: 'legal', title: 'LEGAL', links: legalLinks, isExternal: false },
          ].map((sec) => {
            const isOpen = openSection === sec.id;
            return (
              <div 
                key={sec.id} 
                className="lg:col-span-2 border-b md:border-b-0 border-white/10 pb-3 md:pb-0 space-y-2 md:space-y-4"
              >
                <button
                  type="button"
                  onClick={() => toggleSection(sec.id)}
                  className="w-full flex items-center justify-between text-xs sm:text-sm font-mono font-bold uppercase tracking-wider text-white md:cursor-default py-1 md:py-0"
                >
                  <span>{sec.title}</span>
                  <ChevronDown 
                    className={`w-4 h-4 md:hidden transition-transform duration-200 ${
                      isOpen ? 'rotate-180 text-[#C7A15A]' : 'text-[#85858A]'
                    }`} 
                  />
                </button>

                <ul className={`space-y-2.5 text-xs sm:text-sm font-medium pt-1 md:pt-0 ${
                  isOpen ? 'block animate-in fade-in duration-200' : 'hidden md:block'
                }`}>
                  {sec.links.map((item) => (
                    <li key={item.label}>
                      {item.href.startsWith('http') ? (
                        <a
                          href={item.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="text-[#A0A0A5] hover:text-[#C7A15A] transition-colors block py-0.5"
                        >
                          {item.label}
                        </a>
                      ) : (
                        <Link
                          href={item.href}
                          className="text-[#A0A0A5] hover:text-[#C7A15A] transition-colors block py-0.5"
                        >
                          {item.label}
                        </Link>
                      )}
                    </li>
                  ))}
                </ul>
              </div>
            );
          })}

        </div>

        {/* Bottom Bar Matching Reference Image */}
        <div className="pt-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs sm:text-sm font-mono text-[#85858A]">
          <div className="flex items-center gap-2 flex-wrap">
            <Sparkles className="w-4 h-4 text-[#C7A15A]" />
            <span>© 2025 TangentCore. All rights reserved.</span>
            <span className="text-[#C7A15A] font-semibold">
              • A Scalezix Venture Entity | A product under{' '}
              <a
                href="https://scalezix.com"
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-white transition-colors"
              >
                scalezix.com
              </a>
            </span>
          </div>
          
          <div className="flex items-center gap-2">
            <span className="text-[#B7B7B5]">AI Search Visibility, Content Automation &amp; Client Growth OS.</span>
          </div>
        </div>

      </div>
    </footer>
  );
}
