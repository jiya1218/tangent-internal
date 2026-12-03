'use client';

import React from 'react';
import { motion } from 'framer-motion';
import { Sparkles, Globe, type LucideIcon } from 'lucide-react';
import { useTheme } from '@/components/theme-provider';
import { useAgencyWorkspace } from '@/hooks/use-agency-workspace';

interface WorkspaceHeaderProps {
  badge: string;
  title: string;
  subtitle: string;
  icon?: LucideIcon;
  actions?: React.ReactNode;
}

export function WorkspaceHeader({
  badge,
  title,
  subtitle,
  icon: Icon = Sparkles,
  actions,
}: WorkspaceHeaderProps) {
  const { isDark } = useTheme();
  const { activeProject } = useAgencyWorkspace();

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className={`relative overflow-hidden rounded-2xl border p-4 sm:p-5 ${
        isDark
          ? 'bg-[#121419] border-white/[0.08] shadow-lg shadow-black/40'
          : 'bg-white border-[#E4E5E9] shadow-2xs'
      }`}
    >
      {/* Top logo-aligned carbon-to-gold hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[2px]"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, rgba(229,169,86,0.15), #E5A956 45%, #B9732F 100%)'
            : 'linear-gradient(90deg, #17181C 0%, #B9732F 55%, #E5A956 100%)',
        }}
      />
      <div className="absolute -right-20 -top-20 w-44 h-44 rounded-full bg-[#E5A956]/10 blur-3xl pointer-events-none" />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-bold uppercase tracking-wider border ${
              isDark
                ? 'bg-[#E5A956]/15 text-[#E5A956] border-[#E5A956]/30'
                : 'bg-[#17181C] text-[#E5A956] border-[#17181C]'
            }`}>
              <Icon className="w-3 h-3" />
              <span>{badge}</span>
            </span>

            {activeProject && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[10px] font-mono font-semibold border ${
                  isDark ? 'bg-[#0B0C10] border-white/10 text-[#9CA3AF]' : 'bg-[#F3F4F6] border-[#E4E5E9] text-[#52565E]'
                }`}
              >
                <Globe className="w-3 h-3 text-[#C88339]" />
                <span>{activeProject.domain}</span>
              </span>
            )}
          </div>

          <h1 className="text-lg sm:text-xl font-extrabold tracking-tight leading-snug">
            {title}
          </h1>
          <p className={`text-xs leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#52565E]'}`}>
            {subtitle}
          </p>
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </motion.div>
  );
}
