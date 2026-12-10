'use client';

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { createClient } from '@/lib/supabase/client';
import type { AgencyProject, PlanTier, WorkspaceCredits } from '@/types/workspace';

interface AgencyWorkspaceContextValue {
  user: { id: string; email: string } | null;
  projects: AgencyProject[];
  activeProject: AgencyProject | null;
  activeProjectId: string | null;
  setActiveProjectId: (id: string) => void;
  plan: PlanTier;
  credits: WorkspaceCredits;
  isLoading: boolean;
  createProject: (input: {
    domain: string;
    name?: string;
    competitors?: string[];
    gscConnected?: boolean;
    ga4Connected?: boolean;
    cloudflareConnected?: boolean;
  }) => Promise<AgencyProject>;
  updateProject: (projectId: string, patch: Partial<AgencyProject> & { refreshFromDomain?: boolean }) => Promise<void>;
  refreshWorkspace: () => Promise<void>;
  consumeLocalCredits: (amount: number) => void;
}

const AgencyWorkspaceContext = createContext<AgencyWorkspaceContextValue | undefined>(undefined);

const LOCAL_PROJECTS_KEY = 'tangentcore_workspace_projects';
const LOCAL_ACTIVE_ID_KEY = 'tangentcore_active_project_id';

export function AgencyWorkspaceProvider({ children }: { children: React.ReactNode }) {
  const queryClient = useQueryClient();
  const [user, setUser] = useState<{ id: string; email: string } | null>(null);
  const [activeProjectId, setActiveProjectIdState] = useState<string | null>(null);
  const [localProjects, setLocalProjects] = useState<AgencyProject[]>([]);
  const [creditDelta, setCreditDelta] = useState(0);

  useEffect(() => {
    const supabase = createClient();
    supabase.auth
      .getUser()
      .then(({ data }) => {
        if (data?.user) {
          setUser({ id: data.user.id, email: data.user.email || 'agency@tangentcore.in' });
        } else {
          const raw = localStorage.getItem('tc_session_user');
          if (raw) {
            const parsed = JSON.parse(raw);
            setUser({ id: parsed.id, email: parsed.email || 'agency@tangentcore.in' });
          }
        }
      })
      .catch(() => {
        try {
          const raw = localStorage.getItem('tc_session_user');
          if (raw) {
            const parsed = JSON.parse(raw);
            setUser({ id: parsed.id, email: parsed.email || 'agency@tangentcore.in' });
          }
        } catch {}
      });

    try {
      const cachedProjects = localStorage.getItem(LOCAL_PROJECTS_KEY);
      if (cachedProjects) {
        setLocalProjects(JSON.parse(cachedProjects));
      }
      const savedActive = localStorage.getItem(LOCAL_ACTIVE_ID_KEY);
      if (savedActive) {
        setActiveProjectIdState(savedActive);
      }
    } catch {}
  }, []);

  const workspaceQuery = useQuery({
    queryKey: ['tangentcore_workspace', user?.id],
    enabled: Boolean(user?.id),
    queryFn: async () => {
      const res = await fetch('/api/workspace/projects');
      if (!res.ok) throw new Error('Workspace load failed');
      return res.json();
    },
  });

  const serverProjects: AgencyProject[] = workspaceQuery.data?.projects || [];
  const projects: AgencyProject[] = React.useMemo(() => {
    const byId = new Map<string, AgencyProject>();
    for (const p of serverProjects) byId.set(p.id, p);
    for (const lp of localProjects) {
      if (!byId.has(lp.id)) byId.set(lp.id, lp);
    }
    return Array.from(byId.values());
  }, [serverProjects, localProjects]);

  useEffect(() => {
    if (projects.length > 0 && (!activeProjectId || !projects.some((p) => p.id === activeProjectId))) {
      setActiveProjectIdState(projects[0].id);
      try {
        localStorage.setItem(LOCAL_ACTIVE_ID_KEY, projects[0].id);
      } catch {}
    }
  }, [projects, activeProjectId]);

  const setActiveProjectId = useCallback((id: string) => {
    setActiveProjectIdState(id);
    try {
      localStorage.setItem(LOCAL_ACTIVE_ID_KEY, id);
    } catch {}
  }, []);

  const activeProject = projects.find((p) => p.id === activeProjectId) || projects[0] || null;

  const createProject = useCallback(
    async (input: {
      domain: string;
      name?: string;
      competitors?: string[];
      gscConnected?: boolean;
      ga4Connected?: boolean;
      cloudflareConnected?: boolean;
    }) => {
      const res = await fetch('/api/workspace/projects', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(input),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || 'Failed to add client workspace');
      }
      const created: AgencyProject = data.project;
      setLocalProjects((prev) => {
        const next = [created, ...prev.filter((p) => p.id !== created.id && p.domain !== created.domain)];
        try {
          localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      setActiveProjectId(created.id);
      await queryClient.invalidateQueries({ queryKey: ['tangentcore_workspace'] });
      return created;
    },
    [queryClient, setActiveProjectId]
  );

  const updateProject = useCallback(
    async (projectId: string, patch: Partial<AgencyProject> & { refreshFromDomain?: boolean }) => {
      setLocalProjects((prev) => {
        const next = prev.map((p) => (p.id === projectId ? { ...p, ...patch } : p));
        try {
          localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
        } catch {}
        return next;
      });
      try {
        const res = await fetch('/api/workspace/projects', {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ projectId, ...patch }),
        });
        const data = await res.json().catch(() => null);
        if (res.ok && data?.project) {
          setLocalProjects((prev) => {
            const exists = prev.some((p) => p.id === projectId);
            const next = exists
              ? prev.map((p) => (p.id === projectId ? { ...p, ...data.project } : p))
              : [data.project, ...prev];
            try {
              localStorage.setItem(LOCAL_PROJECTS_KEY, JSON.stringify(next));
            } catch {}
            return next;
          });
        }
        await queryClient.invalidateQueries({ queryKey: ['tangentcore_workspace'] });
      } catch {}
    },
    [queryClient]
  );

  const refreshWorkspace = useCallback(async () => {
    await queryClient.invalidateQueries({ queryKey: ['tangentcore_workspace'] });
  }, [queryClient]);

  const consumeLocalCredits = useCallback((amount: number) => {
    setCreditDelta((d) => d + amount);
  }, []);

  const baseCredits: WorkspaceCredits = workspaceQuery.data?.credits || {
    user_id: user?.id || '',
    total_credits: 1500,
    used_credits: 0,
    locked_credits: 0,
    remaining_credits: 1500,
  };

  const credits: WorkspaceCredits = {
    ...baseCredits,
    used_credits: baseCredits.used_credits + creditDelta,
    remaining_credits: Math.max(0, baseCredits.remaining_credits - creditDelta),
  };

  return (
    <AgencyWorkspaceContext.Provider
      value={{
        user,
        projects,
        activeProject,
        activeProjectId: activeProject?.id || null,
        setActiveProjectId,
        plan: (workspaceQuery.data?.plan || 'growth') as PlanTier,
        credits,
        isLoading: workspaceQuery.isLoading,
        createProject,
        updateProject,
        refreshWorkspace,
        consumeLocalCredits,
      }}
    >
      {children}
    </AgencyWorkspaceContext.Provider>
  );
}

export function useAgencyWorkspace() {
  const ctx = useContext(AgencyWorkspaceContext);
  if (!ctx) {
    throw new Error('useAgencyWorkspace must be used inside AgencyWorkspaceProvider');
  }
  return ctx;
}
