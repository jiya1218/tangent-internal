import React from 'react';
import { AgencyWorkspaceProvider } from '@/hooks/use-agency-workspace';
import { AgencyShell } from '@/components/workspace/agency-shell';

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <AgencyWorkspaceProvider>
      <AgencyShell>{children}</AgencyShell>
    </AgencyWorkspaceProvider>
  );
}
