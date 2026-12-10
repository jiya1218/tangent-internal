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
      initial={{ opacity: 0, y: 8 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.25 }}
      className={`relative overflow-hidden rounded-2xl border p-5 ${
        isDark
          ? 'bg-[#13151A] border-white/[0.08] shadow-lg shadow-black/25'
          : 'bg-[#FDFBF7] border-[#E6DFD3] shadow-[0_1px_2px_rgba(23,24,28,0.04)]'
      }`}
    >
      {/* Subtle Top Warm Gold Hairline */}
      <div
        className="absolute top-0 inset-x-0 h-[1.5px]"
        style={{
          background: isDark
            ? 'linear-gradient(90deg, rgba(229,169,86,0.12), rgba(229,169,86,0.65) 50%, rgba(185,115,47,0.2) 100%)'
            : 'linear-gradient(90deg, rgba(200,131,57,0.12), rgba(200,131,57,0.55) 50%, rgba(229,169,86,0.18) 100%)',
        }}
      />

      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 relative z-10">
        <div className="space-y-1.5 max-w-3xl">
          <div className="flex flex-wrap items-center gap-2">
            <span className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-semibold tracking-wide border ${
              isDark
                ? 'bg-[#E5A956]/12 text-[#E5A956] border-[#E5A956]/25'
                : 'bg-[#F4ECE0] text-[#8E531A] border-[#E2D4BC]'
            }`}>
              <Icon className="w-3 h-3" />
              <span>{badge}</span>
            </span>

            {activeProject && (
              <span
                className={`inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-[11px] font-mono font-medium border ${
                  isDark ? 'bg-[#0C0E12] border-white/10 text-[#9CA3AF]' : 'bg-[#F5F1E8] border-[#E2DDD2] text-[#5C5852]'
                }`}
              >
                <Globe className="w-3 h-3 text-[#C88339]" />
                <span>{activeProject.domain}</span>
              </span>
            )}
          </div>

          <h1 className={`text-lg sm:text-xl font-bold tracking-tight ${isDark ? 'text-[#F6F6F4]' : 'text-[#17181C]'}`}>
            {title}
          </h1>
          <p className={`text-xs sm:text-[13px] leading-relaxed ${isDark ? 'text-[#9CA3AF]' : 'text-[#5C5852]'}`}>
            {subtitle}
          </p>
        </div>

        {actions && <div className="flex flex-wrap items-center gap-2.5 shrink-0">{actions}</div>}
      </div>
    </motion.div>
  );
}
