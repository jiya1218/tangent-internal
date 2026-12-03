export type PlanTier = 'free' | 'starter' | 'growth' | 'enterprise';

export interface AgencyProject {
  id: string;
  user_id: string | null;
  domain: string;
  name: string;
  brand_name: string | null;
  brand_tagline: string | null;
  brand_description: string | null;
  brand_voice: string | null;
  brand_colors: string[];
  brand_logo_url: string | null;
  og_image_url: string | null;
  favicon_url: string | null;
  target_keywords: string[];
  competitors: string[];
  metadata: Record<string, any>;
  created_at: string;
  updated_at: string;
}

export interface WorkspaceCredits {
  user_id: string;
  total_credits: number;
  used_credits: number;
  locked_credits: number;
  remaining_credits: number;
}

export interface AeoPromptItem {
  id: string;
  project_id: string;
  prompt: string;
  topic: string;
  is_active: boolean;
  created_at: string;
}

export interface ContentItemRecord {
  id: string;
  project_id: string;
  main_keyword: string;
  secondary_keywords: string[];
  word_count_target: number;
  tone: string;
  target_country: string;
  icp?: string | null;
  h1: string;
  generated_title: string | null;
  meta_description: string | null;
  generated_content: string | null;
  featured_image_url: string | null;
  status: string;
  published_url?: string | null;
  cms_target?: string | null;
  scheduled_date?: string | null;
  created_at: string;
}

export interface SocialAccountRecord {
  id: string;
  project_id: string;
  platform: 'linkedin' | 'twitter' | 'instagram' | 'facebook' | 'pinterest';
  handle: string;
  connection_status: string;
  last_publish_at?: string | null;
  last_publish_status?: string | null;
  created_at: string;
}

export interface SocialPostRecord {
  id: string;
  project_id: string;
  platform: string;
  caption: string;
  hashtags: string[];
  image_url: string | null;
  status: 'draft' | 'scheduled' | 'published' | 'failed';
  scheduled_at: string | null;
  published_at: string | null;
  publish_error?: string | null;
  created_at: string;
}

export interface BacklinkRecord {
  id: string;
  project_id: string;
  site: string;
  niche: string;
  da: number;
  type: string;
  status: string;
  contact_email?: string | null;
  outreach_subject?: string | null;
  outreach_email?: string | null;
  target_url?: string | null;
  verified_at?: string | null;
  submitted_at: string;
}

export interface MediaAssetRecord {
  id: string;
  project_id: string;
  format: string;
  prompt: string | null;
  caption: string | null;
  hashtags: string | null;
  image_url: string;
  created_at: string;
}

export interface TrackedKeywordRecord {
  id: string;
  project_id: string;
  phrase: string;
  position: number;
  prev_position: number;
  search_volume: number;
  difficulty: number;
  target_url: string | null;
  last_checked: string;
}

export const PLAN_LIMITS: Record<PlanTier, { label: string; maxProjects: number; monthlyCredits: number; maxPrompts: number }> = {
  free: { label: 'Free Trial', maxProjects: 2, monthlyCredits: 100, maxPrompts: 15 },
  starter: { label: 'Agency Starter', maxProjects: 3, monthlyCredits: 300, maxPrompts: 25 },
  growth: { label: 'Agency Growth', maxProjects: 15, monthlyCredits: 1500, maxPrompts: 150 },
  enterprise: { label: 'Agency Scale', maxProjects: 100, monthlyCredits: 10000, maxPrompts: 1000 },
};
