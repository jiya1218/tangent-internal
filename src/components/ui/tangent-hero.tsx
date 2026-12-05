'use client';

import React from 'react';
import CoreHero from '@/components/ui/syntra-hero';
import { useTheme } from '@/components/theme-provider';

interface TangentHeroProps {
  isDark?: boolean;
  searchUrl?: string;
  onSearchUrlChange?: (val: string) => void;
  onSubmitDomain?: (e: React.FormEvent) => void;
  onAuditDomain?: (domain: string) => void;
}

export function TangentHero({
  isDark: propDark,
  searchUrl,
  onSearchUrlChange,
  onAuditDomain,
}: TangentHeroProps) {
  const { isDark: ctxDark } = useTheme();
  const dark = propDark ?? ctxDark;

  return (
    <section
      id="hero"
      aria-label="TangentCore AI Search Visibility Hero"
      className={`relative w-full min-h-[calc(100dvh-5rem)] border-b transition-colors duration-300 ${
        dark ? 'border-white/10 bg-[#090A0D]' : 'border-[#E5E3DF] bg-[#FBF8F2]'
      }`}
    >
      <CoreHero
        mode={dark ? 'dark' : 'light'}
        domainValue={searchUrl}
        onDomainChange={onSearchUrlChange}
        onDomainAudit={(domain) => {
          const clean = domain
            .trim()
            .toLowerCase()
            .replace(/^(https?:\/\/)?(www\.)?/, '')
            .replace(/\/$/, '');
          onSearchUrlChange?.(clean);
          onAuditDomain?.(clean);
        }}
        className="w-full"
      />
    </section>
  );
}
