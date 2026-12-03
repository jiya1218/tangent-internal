'use client';

import React from 'react';
import { ColdEmailCrowdHero } from '@/components/ui/cold-email-crowd-hero';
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
      className={`relative w-full h-[calc(100dvh-5rem)] min-h-[640px] max-h-[900px] border-b transition-colors duration-300 ${
        dark ? 'border-white/10 bg-[#090A0D]' : 'border-[#E5E3DF] bg-[#FBF8F2]'
      }`}
    >
      <ColdEmailCrowdHero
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
        className="h-full w-full"
      />
    </section>
  );
}
